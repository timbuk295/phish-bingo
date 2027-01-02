import { giveBoard } from '../../../server/board';
import { currentGame, fail, loadMe } from '../../../server/game';
import { currentAccount } from '../../../server/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(await loadMe(), { headers: { 'Cache-Control': 'no-store' } });
}

// Gets a board for the current show.
export async function POST() {
  const [game, account] = await Promise.all([currentGame(), currentAccount()]);
  if (!account) return fail('Log in first.', 401);
  if (!game) return fail('No game is set up yet.', 404);
  await giveBoard(game, account);
  return Response.json(await loadMe());
}
