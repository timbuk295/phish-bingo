import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pastShows } from '../../../data/shows';
import { formatDate } from '../../../game/client';
import { currentAccount } from '../../../server/session';
import { PastShowPage } from '../past-show';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  return { title: pastShows.some((show) => show.date === date) ? `${formatDate(date)} | phish.bingo` : 'phish.bingo' };
}

export default async function Page({ params }: Props) {
  const { date } = await params;
  const index = pastShows.findIndex((show) => show.date === date);
  if (index < 0) notFound();

  // Usernames are permanent, so the name alone says which results are yours.
  const name = (await currentAccount())?.username ?? null;
  const show = pastShows[index];
  return (
    <PastShowPage show={show} previous={pastShows[index - 1]?.date} next={pastShows[index + 1]?.date}
      mine={show.players.find((player) => player.name.toLowerCase() === name?.toLowerCase())?.name} latest={name} />
  );
}
