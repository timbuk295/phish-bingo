import { currentGame, fail, loadState } from '../../../server/game';

export const dynamic = 'force-dynamic';

// The same answer goes to every player, so Netlify can reuse it for a few seconds.
const headers = { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'public, s-maxage=5', 'Netlify-Vary': 'query=v' };

export async function GET(request: Request) {
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  // Nothing changed since the phone last asked, so send nothing back.
  if (new URL(request.url).searchParams.get('v') === String(game.version)) return new Response(null, { status: 204, headers });
  return Response.json(await loadState(null), { headers });
}
