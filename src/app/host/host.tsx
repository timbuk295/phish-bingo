'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { type GameState, formatDuration, searchSongs, send, titleOf } from '../../game/client';
import { stages } from '../../game/sets';
import styles from '../game.module.css';

export function Host({ initial, signedIn }: { initial: GameState | null; signedIn: boolean }) {
  const [state, setState] = useState(initial);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [suggested, setSuggested] = useState<number[]>([]);
  const [ignored, setIgnored] = useState<number[]>([]);
  const [changes, setChanges] = useState<{ name: string; beforeLock: number; setbreak: number; encore: number }[] | null>(null);
  const [source, setSource] = useState('Checking Phish.net…');

  const check = useCallback(async () => {
    try {
      const result = await send<{ songs: number[] }>('/api/host/suggestions');
      setSuggested(result?.songs ?? []);
      setSource(`Checked at ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}`);
    } catch (problem) {
      setSource((problem as Error).message);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    void check();
    const timer = setInterval(() => { if (!document.hidden) void check(); }, 30_000);
    return () => clearInterval(timer);
  }, [signedIn, check]);

  async function act(body: object) {
    setBusy(true);
    setError('');
    try {
      setState(await send<GameState>('/api/host/action', body));
      setQuery('');
    } catch (problem) {
      setError(`${(problem as Error).message} Nothing was changed.`);
    }
    setBusy(false);
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = new FormData(event.currentTarget).get('key');
    try {
      await send('/api/host/login', { key });
      window.location.reload();
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  if (!signedIn) {
    return (
      <main className={styles.shell}>
        <h1>Host</h1>
        <form className={styles.panel} onSubmit={signIn}>
          <label>Host key<input name="key" type="password" required autoComplete="current-password" /></label>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <button type="submit">Sign in</button>
        </form>
      </main>
    );
  }
  if (!state) return <main className={styles.shell}><h1>Host</h1><p>No game is set up yet.</p></main>;

  const played = new Set(state.plays.map((play) => play.id));
  const waiting = suggested.filter((id) => !played.has(id) && !ignored.includes(id));
  // The best match sits at the bottom of the list, right above the search box.
  const results = searchSongs(query, 8);
  const before = state.now < state.game.lockAt;

  return (
    <main className={`${styles.shell} ${styles.host}`}>
      <header><h1>Host</h1><p>Players: {state.players.length}. Songs: {state.plays.length}.</p></header>
      {before && <p className={styles.offline}>Boards were still open at the last update ({formatDuration(state.game.lockAt - state.now)} left).</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}

      <section aria-labelledby="set-heading">
        <h2 id="set-heading">Now: {state.game.set ?? 'Not started'}</h2>
        <p className={styles.note}>Choosing one restarts the clock everyone sees.</p>
        <div className={styles.sets}>
          {stages.map((label) => (
            <button key={label} type="button" disabled={busy} aria-pressed={state.game.set === label}
              onClick={() => { if (window.confirm(`Change to "${label}" now?`)) void act({ type: 'set', label }); }}>{label}</button>
          ))}
        </div>
      </section>

      <section aria-labelledby="suggested">
        <h2 id="suggested">From Phish.net</h2>
        <p className={styles.note}>{source}</p>
        {!waiting.length && <p>No new songs.</p>}
        <ul className={styles.results}>
          {waiting.map((id) => (
            <li key={id} className={styles.row}>
              <span>{titleOf(id)}</span>
              <button type="button" className={styles.plain} onClick={() => setIgnored((all) => [...all, id])}>Ignore</button>
              <button type="button" disabled={busy} onClick={() => void act({ type: 'play', songId: id })}>Played</button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="entered">
        <h2 id="entered">Played tonight</h2>
        <ul className={styles.results}>
          {state.plays.map((play) => (
            <li key={play.id} className={styles.row}>
              <span>{titleOf(play.id)} <small>{play.set}</small></span>
              <button type="button" className={styles.plain} disabled={busy}
                onClick={() => { if (window.confirm(`Remove ${titleOf(play.id)}?`)) void act({ type: 'undo', songId: play.id }); }}>Undo</button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="enter">
        <h2 id="enter">Enter a song</h2>
        <div className={styles.entry}>
          {results.length > 0 && (
            <ul className={styles.entryResults}>
              {results.map((song) => (
                <li key={song.id} className={styles.row}>
                  <button type="button" disabled={busy || played.has(song.id)} onClick={() => void act({ type: 'play', songId: song.id })}>{played.has(song.id) ? 'Entered' : 'Played'}</button>
                  <span>{song.title}</span>
                </li>
              ))}
            </ul>
          )}
          <label>Search songs<input type="search" value={query} autoComplete="off" autoCorrect="off" onChange={(event) => setQuery(event.target.value)} /></label>
        </div>
      </section>

      <section aria-labelledby="changes">
        <h2 id="changes">Songs changed</h2>
        <button type="button" className={styles.plain} onClick={() => void send<typeof changes>('/api/host/changes').then(setChanges).catch((problem) => setError((problem as Error).message))}>{changes ? 'Refresh' : 'Show'}</button>
        {changes && (
          <table className={styles.changes}>
            <thead><tr><th scope="col">Player</th><th scope="col">Before lock</th><th scope="col">Setbreak</th><th scope="col">Encore</th></tr></thead>
            <tbody>{changes.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.beforeLock}</td><td>{row.setbreak}</td><td>{row.encore}</td></tr>)}</tbody>
          </table>
        )}
      </section>
    </main>
  );
}
