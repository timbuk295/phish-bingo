import { after } from 'next/server';
import { checkFeed } from '../../../../server/feed';
import { currentGame, fail, isHost } from '../../../../server/game';
import { loadStatus } from '../../../../server/host';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);
  after(() => checkFeed(game));
  return Response.json(await loadStatus());
}
