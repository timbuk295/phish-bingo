import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { songPositions } from '../../../card-positions';
import { currentGame, currentPlayer, fail, loadState, songById } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { canChange } from '../../../../game/sets';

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
  if (!canChange(game.lockAt.getTime(), game.setLabel, Date.now())) return fail('Boards are locked.', 403);

  const { position, songId } = parsed.data;
  const current = await prisma.playerSquare.findUnique({ where: { playerId_position: { playerId: player.id, position } } });
  if (!current) return fail('Choose a square on your board.');
  if (current.songId === songId) return Response.json(await loadState(player.id));
  const played = await prisma.play.findMany({ where: { gameId: game.id, songId: { in: [songId, current.songId] } } });
  if (played.some((play) => play.songId === songId)) return fail('That song has already been played.', 409);
  if (played.length) return fail('The song in that square was already played, so it has to stay.', 409);
  try {
    await prisma.$transaction([
      prisma.playerSquare.update({ where: { playerId_position: { playerId: player.id, position } }, data: { songId } }),
      prisma.boardChange.create({
        data: {
          playerId: player.id, position, fromSongId: current.songId, toSongId: songId,
          stage: Date.now() < game.lockAt.getTime() ? 'Before lock' : game.setLabel ?? 'Before lock',
        },
      }),
      prisma.game.update({ where: { id: game.id }, data: { version: { increment: 1 } } }),
    ]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That song is already on your board.', 409);
    throw error;
  }
  return Response.json(await loadState(player.id));
}
