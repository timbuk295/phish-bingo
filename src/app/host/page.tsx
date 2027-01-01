import type { Metadata } from 'next';
import { isHost, loadState } from '../../server/game';
import { Host } from './host';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Host | phish.bingo', robots: { index: false } };

export default async function HostPage() {
  const signedIn = await isHost();
  return <Host initial={signedIn ? await loadState(null) : null} signedIn={signedIn} />;
}
