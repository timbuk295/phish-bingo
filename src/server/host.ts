import 'server-only';
import type { HostStatus } from '../game/types';
import { currentGame } from './game';
import { prisma } from './prisma';

export async function loadStatus(): Promise<HostStatus | null> {
  const game = await currentGame();
  if (!game) return null;
  const [plays, players] = await Promise.all([
    prisma.play.findMany({ where: { gameId: game.id }, orderBy: { id: 'asc' } }),
    prisma.player.count({ where: { gameId: game.id } }),
  ]);
  return {
    now: Date.now(), lockAt: game.lockAt.getTime(), stage: game.setLabel, stageAt: game.setStartedAt?.getTime() ?? null, players,
    auto: game.autoSongs, checkedAt: game.feedCheckedAt?.getTime() ?? null, problem: game.feedError, ignored: game.ignoredSongIds,
    plays: plays.map((play) => ({
      id: play.songId, set: play.setLabel, auto: play.source === 'auto', at: play.createdAt.getTime(), listedAt: play.listedAt?.getTime() ?? null,
      missing: game.feedSongIds.length > 0 && !game.feedSongIds.includes(play.songId),
    })),
  };
}
