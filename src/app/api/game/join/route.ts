import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { drawCardSongs } from '../../../card-song-selection';
import { currentGame, currentPlayer, fail, issuePlayerToken, loadState, songs } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

const input = z.object({
  nickname: z.string().transform((v) => v.replace(/\s+/g, ' ').trim()).pipe(z.string().min(2).max(20)),
  email: z.string().trim().toLowerCase().email().max(254),
});

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Enter a nickname (2 to 20 characters) and a valid email address.');
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  const existing = await currentPlayer(game.id);
  if (existing) return Response.json(await loadState(existing.id));
  if (Date.now() >= game.lockAt.getTime()) return fail('Boards are locked for tonight, but you can still watch.', 403);

  const played = new Set((await prisma.play.findMany({ where: { gameId: game.id } })).map((p) => p.songId));
  const pool = songs.filter((song) => song.weight >= 2 && !played.has(song.id));
  const board = drawCardSongs(
    new Map(pool.map((song) => [String(song.id), song.title])),
    new Map(pool.map((song) => [String(song.id), song.weight])),
  );
  const token = await issuePlayerToken();
  const { nickname, email } = parsed.data;
  try {
    const [player] = await prisma.$transaction([
      prisma.player.create({
        data: {
          gameId: game.id, nickname, nicknameKey: nickname.toLowerCase(), email, tokenHash: token.tokenHash,
          squares: { create: board.map(({ position, songId }) => ({ position, songId: Number(songId) })) },
        },
      }),
      prisma.game.update({ where: { id: game.id }, data: { version: { increment: 1 } } }),
    ]);
    await token.save();
    return Response.json(await loadState(player.id));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That nickname is taken. Try another.', 409);
    throw error;
  }
}
