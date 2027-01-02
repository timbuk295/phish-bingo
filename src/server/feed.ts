import 'server-only';
import type { Game } from '@prisma/client';
import { stages } from '../game/sets';
import { bump, songById } from './game';
import { prisma } from './prisma';

// Tests point this at a stand-in.
const source = process.env.PHISH_NET_URL || 'https://api.phish.net/v5';
const hour = 60 * 60_000;
// Phish.net can disable keys that ask too often. Raise FEED_SECONDS to slow this down.
const seconds = Math.max(10, Number(process.env.FEED_SECONDS) || 15);
const setNames: Record<string, string> = { 1: 'Set 1', 2: 'Set 2', 3: 'Set 3', e: 'Encore', e2: 'Encore', e3: 'Encore' };

// Before lock, an occasional check only proves the connection works. Nothing is added.
const isOpen = (game: Game) => Date.now() < game.lockAt.getTime();
const wait = (game: Game) => (isOpen(game) ? 300 : seconds) * 1000;

function isDue(game: Game) {
  const now = Date.now();
  return game.autoSongs && game.setLabel !== 'Show over' && now < game.lockAt.getTime() + 7 * hour
    && (!game.feedCheckedAt || now - game.feedCheckedAt.getTime() >= wait(game));
}

// Runs after answering a player, whenever a check is due. Only one server at a time does it.
export async function checkFeed(game: Game) {
  const key = process.env.PHISH_NET_API_KEY?.trim();
  if (!key || !isDue(game)) return;
  const claimed = await prisma.game.updateMany({
    where: { id: game.id, autoSongs: true, OR: [{ feedCheckedAt: null }, { feedCheckedAt: { lte: new Date(Date.now() - wait(game)) } }] },
    data: { feedCheckedAt: new Date() },
  });
  if (!claimed.count) return;

  let rows: { songid: number | string; set: string; position: number | string }[];
  try {
    const response = await fetch(`${source}/setlists/showid/${game.showId}.json`, {
      headers: { 'X-API-KEY': key }, cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (!response.ok || Number(result.error) || !Array.isArray(result.data)) throw new Error(`answered with an error (${response.status})`);
    rows = result.data;
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'did not answer';
    await prisma.game.update({ where: { id: game.id }, data: { feedError: reason.slice(0, 200) } });
    return;
  }

  if (isOpen(game)) {
    await prisma.game.update({ where: { id: game.id }, data: { feedError: null } });
    return;
  }

  const feed = rows.filter((row) => row.set.toLowerCase() in setNames && songById.has(Number(row.songid)))
    .sort((a, b) => Number(a.position) - Number(b.position))
    .map((row) => ({ songId: Number(row.songid), set: setNames[row.set.toLowerCase()] }));
  const ids = [...new Set(feed.map((row) => row.songId))];

  await prisma.$transaction(async (tx) => {
    const latest = await tx.game.findUniqueOrThrow({ where: { id: game.id }, include: { plays: true } });
    const known = new Set([...latest.plays.map((play) => play.songId), ...latest.ignoredSongIds]);
    const fresh = feed.filter((row, index) => !known.has(row.songId) && feed.findIndex((other) => other.songId === row.songId) === index);
    const now = new Date();
    await tx.play.updateMany({ where: { gameId: game.id, listedAt: null, songId: { in: ids } }, data: { listedAt: now } });
    for (const row of fresh) {
      await tx.play.createMany({
        data: [{ gameId: game.id, songId: row.songId, setLabel: row.set, source: 'auto', listedAt: now }], skipDuplicates: true,
      });
    }
    // If the host has not started the set yet, a song from it does, so boards never stay open during a set.
    const at = (stage: string | null) => stages.findIndex((name) => name === stage);
    const reached = fresh.map((row) => row.set).filter((set) => at(set) > at(latest.setLabel)).at(-1);
    await tx.game.update({
      where: { id: game.id },
      data: {
        feedError: null, feedSongIds: ids, ...(fresh.length && bump),
        ...(reached && latest.setLabel !== 'Show over' && { setLabel: reached, setStartedAt: now }),
      },
    });
  });
}
