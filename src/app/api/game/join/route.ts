import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { drawCardSongs } from '../../../card-song-selection';
import { currentGame, currentPlayer, fail, issuePlayerToken, loadState, returningPlayer, songs } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { scoreBoard } from '../../../../game/scoring';

const pool = songs.filter((song) => song.weight >= 2);
const titles = new Map(pool.map((song) => [String(song.id), song.title]));
const weights = new Map(pool.map((song) => [String(song.id), song.weight]));
const lateToGo = 3;

// Songs already played stay in the mix, so late boards are as good as everyone else's, but each
// one starts at least three songs from a Bingo.
function drawBoard(plays: number[]) {
  const draw = () => {
    const squares = drawCardSongs(titles, weights).map(({ position, songId }) => ({ position, songId: Number(songId) }));
    return { squares, toGo: scoreBoard(squares.map((square) => square.songId), plays).toGo };
  };
  let best = draw();
  for (let tries = 0; best.toGo < lateToGo && tries < 500; tries++) {
    const next = draw();
    if (next.toGo > best.toGo) best = next;
  }
  return best.squares;
}

const input = z.object({
  nickname: z.string().transform((v) => v.replace(/\s+/g, ' ').trim()).pipe(z.string().min(2).max(20)),
  email: z.string().trim().toLowerCase().email().max(254),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const returning = body?.returning === true ? await returningPlayer() : null;
  const parsed = input.safeParse(returning ? { nickname: returning.nickname, email: returning.email } : body);
  if (!parsed.success) return fail('Enter a nickname (2 to 20 characters) and a valid email address.');
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  const existing = await currentPlayer(game.id);
  if (existing) return Response.json(await loadState(existing.id));
  if (game.setLabel === 'Show over') return fail('Tonight’s show is over.', 403);

  const plays = await prisma.play.findMany({ where: { gameId: game.id }, orderBy: { id: 'asc' } });
  const board = drawBoard(plays.map((play) => play.songId));
  const token = await issuePlayerToken();
  const { nickname, email } = parsed.data;
  try {
    const [player] = await prisma.$transaction([
      prisma.player.create({
        data: {
          gameId: game.id, nickname, nicknameKey: nickname.toLowerCase(), email, tokenHash: token.tokenHash,
          squares: { create: board },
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
