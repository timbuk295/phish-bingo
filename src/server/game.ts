import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import songData from '../data/songs.json';
import type { GameState, Song } from '../game/types';
import { prisma } from './prisma';

export const songs = songData as Song[];
export const songById = new Map(songs.map((song) => [song.id, song]));

const playerCookie = 'pb_player';
const hostCookie = 'pb_host';
const cookieOptions = {
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/',
} as const;
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export const currentGame = () => prisma.game.findFirst({ orderBy: { showDate: 'desc' } });

export async function currentPlayer(gameId: string) {
  const token = (await cookies()).get(playerCookie)?.value;
  return token ? prisma.player.findFirst({ where: { gameId, tokenHash: hash(token) } }) : null;
}

// Someone who played an earlier show on this phone.
export async function returningPlayer() {
  const token = (await cookies()).get(playerCookie)?.value;
  return token ? prisma.player.findFirst({ where: { tokenHash: hash(token) }, orderBy: { createdAt: 'desc' } }) : null;
}

// The names this phone has played under, by show date, and the most recent one.
export async function myNames(): Promise<{ byDate: Record<string, string>; latest: string | null }> {
  const token = (await cookies()).get(playerCookie)?.value;
  if (!token) return { byDate: {}, latest: null };
  const players = await prisma.player.findMany({ where: { tokenHash: hash(token) }, orderBy: { createdAt: 'desc' }, select: { nickname: true, game: { select: { showDate: true } } } });
  return {
    byDate: Object.fromEntries(players.map((player) => [player.game.showDate, player.nickname])),
    latest: players[0]?.nickname ?? null,
  };
}

export async function issuePlayerToken() {
  const known = await returningPlayer() && (await cookies()).get(playerCookie)?.value;
  const token = known || randomBytes(32).toString('base64url');
  return {
    tokenHash: hash(token),
    save: async () => (await cookies()).set(playerCookie, token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 90 }),
  };
}

const hostKey = () => process.env.HOST_KEY?.trim() || null;
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));

export async function isHost() {
  const key = hostKey();
  const cookie = (await cookies()).get(hostCookie)?.value;
  return Boolean(key && cookie && same(cookie, hash(`host:${key}`)));
}

export async function signInHost(attempt: string) {
  const key = hostKey();
  if (!key || !same(attempt, key)) return false;
  (await cookies()).set(hostCookie, hash(`host:${key}`), { ...cookieOptions, sameSite: 'strict', maxAge: 60 * 60 * 24 * 7 });
  return true;
}

// Emails are never part of this.
export async function loadState(me: string | null): Promise<GameState | null> {
  const game = await prisma.game.findFirst({
    orderBy: { showDate: 'desc' },
    include: {
      plays: { orderBy: { id: 'asc' } },
      players: { orderBy: { createdAt: 'asc' }, select: { id: true, nickname: true, createdAt: true, squares: { orderBy: { position: 'asc' } } } },
    },
  });
  if (!game) return null;
  return {
    version: game.version,
    now: Date.now(),
    game: {
      date: game.showDate, venue: game.venue, city: game.city, lockAt: game.lockAt.getTime(),
      set: game.setLabel, setStartedAt: game.setStartedAt?.getTime() ?? null,
    },
    plays: game.plays.map((play) => ({ id: play.songId, set: play.setLabel })),
    players: game.players.map((p) => ({ id: p.id, name: p.nickname, late: p.createdAt > game.lockAt, songs: p.squares.map((s) => s.songId) })),
    me,
  };
}

export const fail = (error: string, status = 400) => Response.json({ error }, { status });
