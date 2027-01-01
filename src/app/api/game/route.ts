import { currentGame, currentPlayer, fail, loadState } from '../../../server/game';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  // Nothing changed since the phone last asked, so send nothing back.
  if (new URL(request.url).searchParams.get('v') === String(game.version)) return new Response(null, { status: 204 });
  const player = await currentPlayer(game.id);
  return Response.json(await loadState(player?.id ?? null), { headers: { 'Cache-Control': 'no-store' } });
}
