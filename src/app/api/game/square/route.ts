import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { songPositions } from '../../../card-positions';
import { currentGame, currentPlayer, fail, loadState, songById } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

const input = z.object({
  position: z.number().int().refine((p) => songPositions.includes(p)),
  songId: z.number().int().refine((id) => songById.has(id)),
});

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Choose a song from the list.');
  const game = await currentGame();
  const player = game && await currentPlayer(game.id);
  if (!game || !player) return fail('Join the game first.', 401);
  if (Date.now() >= game.lockAt.getTime()) return fail('Boards are locked.', 403);

  const { position, songId } = parsed.data;
  if (await prisma.play.findFirst({ where: { gameId: game.id, songId } })) return fail('That song has already been played.', 409);
  try {
    await prisma.$transaction([
      prisma.playerSquare.update({ where: { playerId_position: { playerId: player.id, position } }, data: { songId } }),
      prisma.game.update({ where: { id: game.id }, data: { version: { increment: 1 } } }),
    ]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That song is already on your board.', 409);
    throw error;
  }
  return Response.json(await loadState(player.id));
}
