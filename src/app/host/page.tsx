import type { Metadata } from 'next';
import { isHost } from '../../server/game';
import { loadStatus } from '../../server/host';
import { Host } from './host';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Host | phish.bingo', robots: { index: false } };

export default async function HostPage() {
  return <Host initial={await isHost() ? await loadStatus() : null} signedIn={await isHost()} />;
}
