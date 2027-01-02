import 'server-only';
import { Prisma, type Account, type Game } from '@prisma/client';
import { drawCardSongs } from '../app/card-song-selection';
import { scoreBoard } from '../game/scoring';
import { bump, songs } from './game';
import { prisma } from './prisma';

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

export async function giveBoard(game: Game, account: Account) {
  if (game.setLabel === 'Show over') return;
  const where = { gameId_accountId: { gameId: game.id, accountId: account.id } };
  if (await prisma.player.findUnique({ where })) return;
  const plays = await prisma.play.findMany({ where: { gameId: game.id }, orderBy: { id: 'asc' } });
  try {
    await prisma.$transaction([
      prisma.player.create({
        data: {
          gameId: game.id, accountId: account.id, nickname: account.username, nicknameKey: account.usernameKey,
          squares: { create: drawBoard(plays.map((play) => play.songId)) },
        },
      }),
      prisma.game.update({ where: { id: game.id }, data: bump }),
    ]);
  } catch (error) {
    // Two taps at once: the first one already made the board.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error;
  }
}
