import { currentGame, fail, isHost } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

export const dynamic = 'force-dynamic';

// How many songs each player has changed, by when they changed them.
export async function GET() {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  const players = await prisma.player.findMany({
    where: { gameId: game.id }, orderBy: { createdAt: 'asc' }, select: { nickname: true, changes: { select: { stage: true } } },
  });
  const count = (stages: { stage: string }[], stage: string) => stages.filter((change) => change.stage === stage).length;
  return Response.json(players.map(({ nickname, changes }) => ({
    name: nickname,
    beforeLock: count(changes, 'Before lock'),
    setbreak: count(changes, 'Waiting for Set 2 to start'),
    encore: count(changes, 'Waiting for encore'),
  })));
}
