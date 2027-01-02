import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { imageBoardShow, pastShows } from '../../../data/shows';
import { formatDate } from '../../../game/client';
import { myNames } from '../../../server/game';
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

  const { byDate, latest } = await myNames();
  const imageBoardName = imageBoardShow.players.find((player) => player.name.toLowerCase() === latest?.toLowerCase())?.name;
  return (
    <PastShowPage show={pastShows[index]} previous={pastShows[index - 1]?.date} next={pastShows[index + 1]?.date}
      mine={date === imageBoardShow.date ? imageBoardName : byDate[date]} latest={latest} />
  );
}
