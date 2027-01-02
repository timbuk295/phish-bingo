'use client';

import { useState } from 'react';
import { send, titleOf } from '../game/client';
import styles from './game.module.css';

type Play = { id: number; set: string | null; players: number };

// Finished shows already know the names. During a show they are fetched when someone taps.
function Song({ play, known }: { play: Play; known?: string[] }) {
  const [names, setNames] = useState<string[] | null>(known ?? null);
  const [problem, setProblem] = useState(false);
  if (!play.players) return <>{titleOf(play.id)}</>;

  async function load() {
    try {
      setNames((await send<{ names: string[] }>(`/api/live/song?id=${play.id}`))?.names ?? []);
      setProblem(false);
    } catch {
      setProblem(true);
    }
  }

  const more = names ? play.players - names.length : 0;
  return (
    <details onToggle={(event) => { if (event.currentTarget.open && !known) void load(); }}>
      <summary><span>{titleOf(play.id)}</span><small>{play.players} {play.players === 1 ? 'player' : 'players'}</small></summary>
      <p>{names ? <>{names.join(', ')}{more > 0 && ` and ${more} more`}</> : problem ? 'Couldn’t load the names. Tap again to retry.' : 'Loading…'}</p>
    </details>
  );
}

export function Setlist({ plays, namesFor }: { plays: Play[]; namesFor?: (id: number) => string[] }) {
  return (
    <ol className={styles.setlist}>
      {plays.map((play, index) => (
        <li key={play.id}>
          {play.set && play.set !== plays[index - 1]?.set && <b>{play.set}</b>}
          <Song play={play} known={namesFor?.(play.id)} />
        </li>
      ))}
    </ol>
  );
}
