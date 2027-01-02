import { loadLive, loadMe } from '../server/game';
import { Game } from './game';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [live, me] = await Promise.all([loadLive(), loadMe()]);
  return <Game initial={live} initialMe={me} />;
}
