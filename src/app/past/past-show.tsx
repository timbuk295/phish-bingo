'use client';

import Link from 'next/link';
import { bingoFor, firstBingoFor, formatDate } from '../../game/client';
import { scoreBoard } from '../../game/scoring';
import type { PastShow } from '../../game/types';
import { Board } from '../game';
import { Setlist } from '../setlist';
import styles from '../game.module.css';

export function PastShowPage({ show, previous, next, mine, latest }: {
  show: PastShow; previous?: string; next?: string; mine?: string; latest: string | null;
}) {
  const plays = show.plays.map((play) => play.id);
  const namesFor = (id: number) => show.players.filter((player) => player.songs.includes(id)).map((player) => player.name);
  const marksOf = (id: number) => show.marks[id];
  const standings = show.players.map((player) => ({ ...player, score: scoreBoard(player.songs, plays, marksOf) }))
    .sort((a, b) => b.score.points - a.score.points || a.score.toGo - b.score.toGo || a.name.localeCompare(b.name));
  const firstAt = Math.min(...standings.map((player) => player.score.bingoAt ?? Infinity));
  const first = standings.filter((player) => player.score.bingoAt !== null && player.score.bingoAt === firstAt);
  const winners = standings.filter((player) => player.score.points === standings[0]?.score.points);

  return (
    <main className={styles.shell}>
      <header>
        <h1>phish.bingo</h1>
        <nav className={styles.shows} aria-label="Shows">
          {previous ? <Link href={`/past/${previous}`}>← Previous show</Link> : <span />}
          <Link href={next ? `/past/${next}` : '/'}>{next ? 'Next show' : 'Current show'} →</Link>
        </nav>
        <h2>{formatDate(show.date)}</h2>
        <p>{show.venue}, {show.city}</p>
        {next && <p><Link href="/">Go to current show</Link></p>}
      </header>
      <section aria-label="Results">
      {standings.length > 0 ? (
        <p>Most points: <strong>{winners.map((player) => player.name).join(', ')}</strong><br />
          {first.length ? <>First {firstBingoFor(first.map((player) => player.name))}: <strong>{first.map((player) => player.name).join(', ')}</strong></> : 'No Bingos'}</p>
      ) : <p>No players. No Bingos.</p>}
      <ol className={styles.scores}>
        {standings.map((player) => (
          <li key={player.name}>
            <details>
              <summary>
                <span className={styles.name}>{player.name}{player.name === mine && ' (you)'}{player.late && <small> joined late</small>}</span>
                <span className={styles.detail}>{player.score.bingos ? bingoFor(player.name) : `${player.score.toGo} short of ${bingoFor(player.name)}`}</span>
                <strong>{player.score.points.toLocaleString('en-US')}</strong>
              </summary>
              <Board songs={player.songs} plays={plays} marksOf={marksOf} />
            </details>
          </li>
        ))}
        {latest && !mine && standings.length > 0 && (
          <li className={styles.missed}>
            <span className={styles.name}>{latest} (you)</span>
            <span className={styles.detail}>didn’t play</span>
            <strong>0</strong>
          </li>
        )}
      </ol>
      </section>
      <section aria-labelledby="setlist">
        <h2 id="setlist">Setlist</h2>
        <Setlist plays={show.plays.map((play) => ({ ...play, players: namesFor(play.id).length }))} namesFor={namesFor} />
      </section>
      <footer className={styles.note}>Unofficial fan project. Not affiliated with or endorsed by Phish. Song data from <a href="https://phish.net/">Phish.net</a>.</footer>
    </main>
  );
}
