import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import type { Game } from '@prisma/client';
import { cookies } from 'next/headers';
import songData from '../data/songs.json';
import { scoreBoard } from '../game/scoring';
import type { Live, Me, Song, Standing } from '../game/types';
import { prisma } from './prisma';
import { currentSession, hash } from './session';

export const songs = songData as Song[];
export const songById = new Map(songs.map((song) => [song.id, song]));
const listed = 25;

export const currentGame = () => prisma.game.findFirst({ orderBy: { showDate: 'desc' } });
export const bump = { version: { increment: 1 } } as const;
export const fail = (error: string, status = 400) => Response.json({ error }, { status });

// Scoring everyone takes the most work, so each server keeps its last result until something changes.
// Requests that arrive meanwhile wait for the same answer.
let saved: { gameId: string; version: number; live: Promise<Live> } | null = null;

export async function loadLive(): Promise<Live | null> {
  const current = await currentGame();
  if (!current) return null;
  if (saved?.gameId !== current.id || saved.version !== current.version) {
    const entry = { gameId: current.id, version: current.version, live: score(current) };
    entry.live.catch(() => { if (saved === entry) saved = null; });
    saved = entry;
  }
  return { ...await saved.live, now: Date.now() };
}

async function score(current: Game): Promise<Live> {
  const [plays, players] = await Promise.all([
    prisma.play.findMany({ where: { gameId: current.id }, orderBy: { id: 'asc' } }),
    prisma.player.findMany({
      where: { gameId: current.id }, orderBy: { createdAt: 'asc' },
      select: { id: true, nickname: true, createdAt: true, squares: { orderBy: { position: 'asc' }, select: { songId: true } } },
    }),
  ]);
  const order = plays.map((play) => play.songId);
  const had = new Map<number, number>();
  const scores: Record<string, number> = {};
  let firstAt = Infinity;
  let firstBingo: string[] = [];
  const standings = players.map((player): Standing => {
    const board = player.squares.map((square) => square.songId);
    for (const id of board) had.set(id, (had.get(id) ?? 0) + 1);
    const { points, hits, bingos, toGo, bingoAt } = scoreBoard(board, order);
    scores[points] = (scores[points] ?? 0) + 1;
    if (bingoAt !== null && bingoAt < firstAt) [firstAt, firstBingo] = [bingoAt, []];
    if (bingoAt !== null && bingoAt === firstAt) firstBingo.push(player.nickname);
    return { id: player.id, name: player.nickname, late: player.createdAt > current.lockAt, points, hits, bingos, toGo };
  }).sort((a, b) => b.points - a.points || a.toGo - b.toGo || a.name.localeCompare(b.name));

  return {
    version: current.version,
    now: Date.now(),
    game: {
      date: current.showDate, venue: current.venue, city: current.city, lockAt: current.lockAt.getTime(),
      set: current.setLabel, setStartedAt: current.setStartedAt?.getTime() ?? null,
    },
    plays: plays.map((play) => ({ id: play.songId, set: play.setLabel, players: had.get(play.songId) ?? 0 })),
    top: standings.slice(0, listed),
    total: standings.length,
    firstBingo: firstBingo.slice(0, 20),
    scores,
  };
}

export async function loadMe(): Promise<Me> {
  const session = await currentSession();
  if (!session || session.account?.blocked) return { now: Date.now(), status: 'out', username: null, player: null };
  if (!session.account) return { now: Date.now(), status: 'needs-name', username: null, player: null };
  const game = await currentGame();
  const player = game && await prisma.player.findUnique({
    where: { gameId_accountId: { gameId: game.id, accountId: session.account.id } },
    include: { squares: { orderBy: { position: 'asc' } } },
  });
  return {
    now: Date.now(),
    status: 'in',
    username: session.account.username,
    player: player && {
      id: player.id, name: player.nickname, late: player.createdAt > game.lockAt, songs: player.squares.map((square) => square.songId),
    },
  };
}

const hostCookie = 'pb_host';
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
  (await cookies()).set(hostCookie, hash(`host:${key}`), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 7,
  });
  return true;
}
