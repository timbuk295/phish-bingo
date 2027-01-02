import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { songPositions } from '../../../card-positions';
import { canChange } from '../../../../game/sets';
import { currentGame, fail, loadMe, songById } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { currentAccount } from '../../../../server/session';

const input = z.object({
  position: z.number().int().refine((p) => songPositions.includes(p)),
  songId: z.number().int().refine((id) => songById.has(id)),
});

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Choose a song from the list.');
  const [game, account] = await Promise.all([currentGame(), currentAccount()]);
  const player = game && account && await prisma.player.findUnique({ where: { gameId_accountId: { gameId: game.id, accountId: account.id } } });
  if (!player) return fail('Join the game first.', 401);
  if (!canChange(game.lockAt.getTime(), game.setLabel, Date.now())) return fail('Boards are locked.', 403);

  const { position, songId } = parsed.data;
  const where = { playerId_position: { playerId: player.id, position } };
  const current = await prisma.playerSquare.findUnique({ where });
  if (!current) return fail('Choose a square on your board.');
  if (current.songId === songId) return Response.json(await loadMe());
  const played = await prisma.play.findMany({ where: { gameId: game.id, songId: { in: [songId, current.songId] } } });
  if (played.some((play) => play.songId === songId)) return fail('That song has already been played.', 409);
  if (played.length) return fail('The song in that square was already played, so it has to stay.', 409);
  try {
    // Unplayed songs are worth nothing yet, so nobody's score changes and other pages need no update.
    await prisma.$transaction([
      prisma.playerSquare.update({ where, data: { songId } }),
      prisma.boardChange.create({
        data: {
          playerId: player.id, position, fromSongId: current.songId, toSongId: songId,
          stage: Date.now() < game.lockAt.getTime() ? 'Before lock' : game.setLabel ?? 'Before lock',
        },
      }),
    ]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That song is already on your board.', 409);
    throw error;
  }
  return Response.json(await loadMe());
}
