'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { formatDuration, searchSongs, send, titleOf } from '../../game/client';
import { stages } from '../../game/sets';
import type { HostPlayer, HostStatus } from '../../game/types';
import styles from '../game.module.css';

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });

function Players({ act }: { act: (body: object) => Promise<boolean> }) {
  const [players, setPlayers] = useState<HostPlayer[] | null>(null);
  const [filter, setFilter] = useState('');
  const [problem, setProblem] = useState('');
  const load = () => send<HostPlayer[]>('/api/host/players').then((list) => { setPlayers(list); setProblem(''); }).catch((error) => setProblem((error as Error).message));
  const change = async (body: object) => { if (await act(body)) await load(); };
  const shown = (players ?? []).filter((player) => player.name.toLowerCase().includes(filter.toLowerCase())).slice(0, 50);
  return (
    <section aria-labelledby="players">
      <h2 id="players">Players</h2>
      <button type="button" className={styles.plain} onClick={() => void load()}>{players ? 'Refresh' : 'Show players'}</button>
      {problem && <p role="alert" className={styles.error}>{problem}</p>}
      {players && (
        <>
          <label>Find a player<input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} /></label>
          <p className={styles.note}>Newest first. Numbers are songs changed before lock, at setbreak, and before the encore.</p>
          <ul className={styles.results}>
            {shown.map((player) => (
              <li key={player.id} className={styles.row}>
                <span>{player.name} <small>{player.beforeLock} / {player.setbreak} / {player.encore}</small></span>
                <button type="button" className={styles.plain} onClick={() => { const name = window.prompt(`New username for ${player.name}`, player.name); if (name && name !== player.name) void change({ type: 'rename', playerId: player.id, username: name }); }}>Rename</button>
                <button type="button" className={styles.danger} onClick={() => { if (window.confirm(`Remove ${player.name}? This bans them: their board is deleted, and they can’t log in with that email again.`)) void change({ type: 'remove', playerId: player.id }); }}>Remove</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function Host({ initial, signedIn }: { initial: HostStatus | null; signedIn: boolean }) {
  const [state, setState] = useState(initial);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setState(await send<HostStatus>('/api/host/status'));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    const look = () => { if (!document.hidden) void refresh(); };
    const timer = setInterval(look, 10_000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look); };
  }, [signedIn, refresh]);

  async function act(body: object) {
    setBusy(true);
    setError('');
    let worked = false;
    try {
      setState(await send<HostStatus>('/api/host/action', body));
      setQuery('');
      worked = true;
    } catch (problem) {
      setError(`${(problem as Error).message} Nothing was changed.`);
    }
    setBusy(false);
    return worked;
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
  // The best match sits at the bottom of the list, right above the search box.
  const results = searchSongs(query, 8);
  const before = state.now < state.lockAt;
  const late = state.auto && !before && state.stage !== 'Show over' && (!state.checkedAt || state.now - state.checkedAt > 120_000);

  return (
    <main className={`${styles.shell} ${styles.host}`}>
      <header><h1>Host</h1><p>Players: {state.players}. Songs: {state.plays.length}.</p></header>
      {offline && <p role="status" className={styles.offline}>No connection. Showing the last update, and still trying.</p>}
      {before && <p className={styles.offline}>Boards lock in {formatDuration(state.lockAt - state.now)}.</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}

      <section aria-labelledby="set-heading">
        <h2 id="set-heading">Now: {state.stage ?? 'Not started'}</h2>
        <p className={styles.note}>{state.stageAt ? `Since ${time(state.stageAt)}. ` : ''}Choosing one restarts the clock everyone sees.</p>
        <div className={styles.sets}>
          {stages.map((label) => (
            <button key={label} type="button" disabled={busy} aria-pressed={state.stage === label}
              onClick={() => { if (window.confirm(`Change to "${label}" now?`)) void act({ type: 'set', label }); }}>{label}</button>
          ))}
        </div>
      </section>

      <section aria-labelledby="auto">
        <h2 id="auto">Automatic songs: {state.auto ? 'on' : 'off'}</h2>
        {state.auto && (state.problem ? <p className={styles.error}>Phish.net {state.problem}. Still trying, but enter songs by hand for now.</p>
          : late ? <p className={styles.error}>Phish.net hasn’t been checked in over two minutes. Enter songs by hand for now.</p>
            : <p className={styles.note}>{before ? `${state.checkedAt ? `Phish.net is connected, checked at ${time(state.checkedAt)}. ` : ''}Songs start adding themselves after boards lock.` : state.stage === 'Show over' ? 'Checks stopped when the show ended.' : state.checkedAt ? `Last checked at ${time(state.checkedAt)}.` : 'Checking…'}</p>)}
        <button type="button" className={styles.plain} disabled={busy} onClick={() => void act({ type: 'auto', on: !state.auto })}>{state.auto ? 'Turn off' : 'Turn on'}</button>
      </section>

      <section aria-labelledby="entered">
        <h2 id="entered">Played tonight</h2>
        {!state.plays.length && <p>Nothing yet.</p>}
        <ul className={styles.results}>
          {state.plays.map((play) => (
            <li key={play.id} className={styles.row}>
              <span>{titleOf(play.id)} <small>{play.set}, {play.auto ? 'automatic' : 'by you'} {time(play.at)}</small>
                {play.missing && <small className={styles.warn}> ⚠️ Not on Phish.net</small>}</span>
              <button type="button" className={styles.plain} disabled={busy}
                onClick={() => { if (window.confirm(`Remove ${titleOf(play.id)}? It won’t be added again automatically.`)) void act({ type: 'undo', songId: play.id }); }}>Undo</button>
            </li>
          ))}
        </ul>
        {state.ignored.length > 0 && <p className={styles.note}>Removed by you: {state.ignored.map(titleOf).join(', ')}. Enter one by hand to bring it back.</p>}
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

      <Players act={act} />
    </main>
  );
}
