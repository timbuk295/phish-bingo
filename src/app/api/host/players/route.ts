import type { HostPlayer } from '../../../../game/types';
import { currentGame, fail, isHost } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

export const dynamic = 'force-dynamic';

// Everyone in the game, newest first, with how many songs they have changed and when.
export async function GET() {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  const players = await prisma.player.findMany({
    where: { gameId: game.id }, orderBy: { createdAt: 'desc' },
    select: { id: true, nickname: true, createdAt: true, changes: { select: { stage: true } } },
  });
  return Response.json(players.map(({ id, nickname, createdAt, changes }): HostPlayer => {
    const count = (stage: string) => changes.filter((change) => change.stage === stage).length;
    return { id, name: nickname, joined: createdAt.getTime(), beforeLock: count('Before lock'), setbreak: count('Waiting for Set 2 to start'), encore: count('Waiting for encore') };
  }));
}
