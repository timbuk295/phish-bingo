import { redirect } from 'next/navigation';
import { pastShows } from '../../data/shows';

export default function PastPage() {
  redirect(`/past/${pastShows.at(-1)!.date}`);
}
