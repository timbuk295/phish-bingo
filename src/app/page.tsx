import { currentGame, currentPlayer, loadState } from '../server/game';
import { Game } from './game';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const game = await currentGame();
  const player = game && await currentPlayer(game.id);
  return <Game initial={await loadState(player?.id ?? null)} />;
}
