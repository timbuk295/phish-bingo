import { fail } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const player = await prisma.player.findUnique({ where: { id }, select: { squares: { orderBy: { position: 'asc' }, select: { songId: true } } } });
  if (!player) return fail('That board isn’t available.', 404);
  return Response.json({ songs: player.squares.map((square) => square.songId) }, {
    headers: { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'public, s-maxage=10', 'Netlify-Vary': 'query=id' },
  });
}
