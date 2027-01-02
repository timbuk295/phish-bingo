import songData from '../data/songs.json';
import type { Song } from './types';

export const songs = songData as Song[];
export const songById = new Map(songs.map((song) => [song.id, song]));
export const titleOf = (id: number) => songById.get(id)?.title ?? `Song #${id}`;

// Dr. Dringus gets Bringos.
export const bingoFor = (name?: string | null) => name?.toLowerCase() === 'dr. dringus' ? 'Bringo' : 'Bingo';
// A tie with anyone else is still a Bingo.
export const firstBingoFor = (names: string[]) => names.length === 1 ? bingoFor(names[0]) : 'Bingo';

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '');

export function searchSongs(query: string, limit = 30) {
  const wanted = plain(query).trim();
  if (!wanted) return [];
  const rank = (song: Song) => {
    const title = plain(song.title);
    const abbr = plain(song.abbr ?? '');
    if (title === wanted || abbr === wanted) return 0;
    if (title.startsWith(wanted)) return 1;
    return title.includes(wanted) || abbr.includes(wanted) ? 2 : 3;
  };
  return songs.map((song) => ({ song, rank: rank(song) })).filter((r) => r.rank < 3)
    .sort((a, b) => a.rank - b.rank || b.song.weight - a.song.weight || a.song.title.localeCompare(b.song.title))
    .slice(0, limit).map((r) => r.song);
}

export class RequestError extends Error {
  // False when the phone could not reach the server, so trying again may work.
  constructor(message: string, readonly answered: boolean) { super(message); }
}

export async function send<T>(url: string, body?: unknown): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...(body !== undefined && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
      cache: 'no-store', signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new RequestError('No connection right now.', false);
  }
  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new RequestError(result?.error ?? 'Something went wrong. Try again.', response.status < 500);
  return result as T;
}

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map((n) => String(n).padStart(2, '0'));
  return `${h}:${m}:${s}`;
}

export const formatDate = (date: string) => new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
}).format(new Date(date));
