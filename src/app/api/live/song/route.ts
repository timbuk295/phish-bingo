import { currentGame, fail } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

export const dynamic = 'force-dynamic';
const most = 100;

export async function GET(request: Request) {
  const songId = Number(new URL(request.url).searchParams.get('id'));
  const game = await currentGame();
  if (!game || !Number.isInteger(songId)) return fail('That song isn’t available.', 404);
  const players = await prisma.player.findMany({
    where: { gameId: game.id, squares: { some: { songId } } }, orderBy: { nicknameKey: 'asc' }, take: most, select: { nickname: true },
  });
  return Response.json({ names: players.map((player) => player.nickname) }, {
    headers: { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'public, s-maxage=10', 'Netlify-Vary': 'query=id' },
  });
}
