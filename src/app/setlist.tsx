import { titleOf } from '../game/client';
import styles from './game.module.css';

// Each song shows how many players had it. Tapping it lists who.
export function Setlist({ plays, players }: {
  plays: { id: number; set: string | null }[];
  players: { name: string; songs: number[] }[];
}) {
  return (
    <ol className={styles.setlist}>
      {plays.map((play, index) => {
        const names = players.filter((player) => player.songs.includes(play.id)).map((player) => player.name);
        return (
          <li key={play.id}>
            {play.set && play.set !== plays[index - 1]?.set && <b>{play.set}</b>}
            {names.length ? (
              <details>
                <summary><span>{titleOf(play.id)}</span><small>{names.length} {names.length === 1 ? 'player' : 'players'}</small></summary>
                <p>{names.join(', ')}</p>
              </details>
            ) : titleOf(play.id)}
          </li>
        );
      })}
    </ol>
  );
}
