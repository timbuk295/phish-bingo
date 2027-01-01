import { z } from 'zod';
import { currentGame, fail, isHost, loadState, songById } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { setForSong, stages } from '../../../../game/sets';

const input = z.discriminatedUnion('type', [
  z.object({ type: z.literal('play'), songId: z.number().int().refine((id) => songById.has(id)) }),
  z.object({ type: z.literal('undo'), songId: z.number().int() }),
  z.object({ type: z.literal('set'), label: z.enum(stages) }),
]);

export async function POST(request: Request) {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('That did not work.');
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);

  const action = parsed.data;
  const gameId = game.id;
  await prisma.$transaction(async (tx) => {
    if (action.type === 'play') {
      await tx.play.createMany({ data: [{ gameId, songId: action.songId, setLabel: setForSong(game.setLabel) }], skipDuplicates: true });
    } else if (action.type === 'undo') {
      await tx.play.deleteMany({ where: { gameId, songId: action.songId } });
    }
    await tx.game.update({
      where: { id: gameId },
      data: { version: { increment: 1 }, ...(action.type === 'set' && { setLabel: action.label, setStartedAt: new Date() }) },
    });
  });
  return Response.json(await loadState(null));
}
