import { currentGame, currentPlayer, loadState, returningPlayer } from '../server/game';
import { Game } from './game';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const game = await currentGame();
  const player = game && await currentPlayer(game.id);
  const returning = player ? null : await returningPlayer();
  return <Game initial={await loadState(player?.id ?? null)} returning={returning?.nickname ?? null} />;
}
