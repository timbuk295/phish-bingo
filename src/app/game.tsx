'use client';

import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type GameState, RequestError, formatDate, formatDuration, searchSongs, send, songById, titleOf } from '../game/client';
import { scoreBoard } from '../game/scoring';
import { cardPositions, freePosition, songPositions } from './card-positions';
import styles from './game.module.css';

const pollMs = 30_000;
const savedKey = 'pb-state';
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function Board({ songs, plays, onPick }: { songs: number[]; plays: number[]; onPick?: (position: number) => void }) {
  const played = new Set(plays);
  const { winning } = scoreBoard(songs, plays);
  return (
    <div className={styles.board}>
      {cardPositions.map((position) => {
        if (position === freePosition) {
          return <div key={position} className={`${styles.square} ${styles.center}`}>phish<br />.bingo</div>;
        }
        const id = songs[songPositions.indexOf(position)];
        const title = titleOf(id);
        const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
        const className = [
          styles.square, played.has(id) && styles.played, winning.has(position) && styles.winning,
          (longest > 8 || title.length > 22) && styles.small,
        ].filter(Boolean).join(' ');
        const song = songById.get(id);
        const mark = song?.unlikely ? { symbol: '⚠️', text: song.unlikely } : song?.bustout ? { symbol: '💥', text: song.bustout } : null;
        const label = <><span>{title}</span>{mark && <span className={styles.mark} role="img" aria-label={mark.text} title={mark.text}>{mark.symbol}</span>}</>;
        return onPick && !played.has(id)
          ? <button key={position} type="button" className={className} aria-label={`Change ${title}${mark ? `. ${mark.text}` : ''}`} onClick={() => onPick(position)}>{label}</button>
          : <div key={position} className={className}>{label}{played.has(id) && <span className="visually-hidden"> played</span>}</div>;
      })}
    </div>
  );
}

function CloseToBingo({ score }: { score: ReturnType<typeof scoreBoard> }) {
  if (score.toGo < 1 || score.toGo > 2) return null;
  return (
    <div className={styles.close}>
      <strong>{score.toGo === 1 ? 'One song' : 'Two songs'} from Bingo{score.needs.length > 1 && `, ${score.needs.length} ways to get there`}</strong>
      <ul>{score.needs.map((line) => <li key={line.join()}>{line.map(titleOf).join(' + ')}</li>)}</ul>
    </div>
  );
}

function Join({ onJoined }: { onJoined: (state: GameState) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const state = await send<GameState>('/api/game/join', { nickname: form.get('nickname'), email: form.get('email') });
      if (state) onJoined(state);
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
  }

  return (
    <form className={styles.panel} onSubmit={submit}>
      <h2>Get your board</h2>
      <label>Nickname<input name="nickname" required minLength={2} maxLength={20} autoComplete="nickname" /></label>
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <p className={styles.note}>Other players see your nickname and board. Your email stays private and is only for getting back into your board.</p>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Making your board…' : 'Play'}</button>
    </form>
  );
}

function SongPicker({ current, taken, played, onChoose, onClose }: {
  current: number; taken: Set<number>; played: Set<number>; onChoose: (id: number) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const results = searchSongs(query);
  return (
    <dialog ref={dialog} className={styles.picker} onClose={onClose} aria-labelledby="picker-title">
      <div className={styles.pickerHead}>
        <h2 id="picker-title">Replace {titleOf(current)}</h2>
        <button type="button" className={styles.plain} onClick={() => dialog.current?.close()}>Cancel</button>
      </div>
      <label>Search songs<input type="search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title or abbreviation, like YEM" /></label>
      <ul className={styles.results}>
        {results.map((song) => {
          const reason = played.has(song.id) ? 'Already played' : taken.has(song.id) ? 'On your board' : null;
          const note = song.unlikely ? `⚠️ ${song.unlikely}` : song.bustout ? `💥 ${song.bustout}` : null;
          return (
            <li key={song.id}>
              <button type="button" disabled={Boolean(reason)} onClick={() => { onChoose(song.id); dialog.current?.close(); }}>
                <span>{song.title}{song.artist && <small> {song.artist}</small>}</span>
                {(reason ?? note) && <small>{reason ?? note}</small>}
              </button>
            </li>
          );
        })}
      </ul>
      {query.trim() && !results.length && <p>No songs match that.</p>}
    </dialog>
  );
}

export function Game({ initial }: { initial: GameState | null }) {
  const [state, setState] = useState(initial);
  const [offset, setOffset] = useState(0);
  const [clock, setClock] = useState<number | null>(null);
  const [online, setOnline] = useState(true);
  const [picking, setPicking] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  // Song changes the server has not confirmed yet, by square.
  const [pending, setPending] = useState<Record<number, number>>({});
  const version = useRef(initial?.version ?? 0);
  const sending = useRef(false);

  const accept = useCallback((next: GameState | null) => {
    setOnline(true);
    if (!next || next.version < version.current) return;
    version.current = next.version;
    setOffset(next.now - Date.now());
    setState(next);
    try { localStorage.setItem(savedKey, JSON.stringify(next)); } catch { /* Private browsing can block storage. */ }
  }, []);

  const refresh = useCallback(async () => {
    try {
      accept(await send<GameState>(`/api/game?v=${version.current}`));
    } catch (problem) {
      if (problem instanceof RequestError && !problem.answered) setOnline(false);
    }
  }, [accept]);

  useEffect(() => {
    if (initial) setOffset(initial.now - Date.now());
    setClock(Date.now());
    const tick = setInterval(() => setClock(Date.now()), 1000);
    const poll = setInterval(() => { if (!document.hidden) void refresh(); }, pollMs);
    const wake = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
    };
  }, [initial, refresh]);

  // Send one waiting change at a time, and keep retrying while the connection is down.
  useEffect(() => {
    const [entry] = Object.entries(pending);
    if (!entry || sending.current) return;
    const [position, songId] = [Number(entry[0]), entry[1]];
    const settle = () => setPending((all) => {
      if (all[position] !== songId) return { ...all };
      const rest = { ...all };
      delete rest[position];
      return rest;
    });
    sending.current = true;
    void (async () => {
      try {
        accept(await send<GameState>('/api/game/square', { position, songId }));
        sending.current = false;
        settle();
      } catch (problem) {
        if (problem instanceof RequestError && problem.answered) {
          setMessage(`${titleOf(songId)} wasn’t saved. ${problem.message}`);
          sending.current = false;
          settle();
        } else {
          setOnline(false);
          setTimeout(() => { sending.current = false; setPending((all) => ({ ...all })); }, 4000);
        }
      }
    })();
  }, [pending, accept]);

  const plays = useMemo(() => state?.plays.map((play) => play.id) ?? [], [state]);
  const standings = useMemo(() => (state?.players ?? [])
    .map((player) => ({ ...player, score: scoreBoard(player.songs, plays) }))
    .sort((a, b) => b.score.points - a.score.points || a.score.toGo - b.score.toGo || a.name.localeCompare(b.name)), [state, plays]);

  if (!state) return <main className={styles.shell}><h1>phish.bingo</h1><p>The next game isn’t open yet. Check back soon.</p></main>;

  const { game } = state;
  const now = clock === null ? null : clock + offset;
  const locked = (now ?? state.now) >= game.lockAt;
  const me = standings.find((player) => player.id === state.me);
  const mySongs = me?.songs.map((id, index) => pending[songPositions[index]] ?? id) ?? [];
  const firstAt = Math.min(...standings.map((player) => player.score.bingoAt ?? Infinity));
  const firstBingo = standings.filter((player) => player.score.bingoAt === firstAt);
  const unsaved = Object.keys(pending).length;

  return (
    <main className={styles.shell}>
      <header>
        <h1>phish.bingo</h1>
        <p>{formatDate(game.date)}<br />{game.venue}, {game.city}</p>
      </header>

      <section className={styles.clock} aria-label="Show status">
        {!locked ? <><span>Boards lock in</span><strong>{now === null ? '--:--:--' : formatDuration(game.lockAt - now)}</strong></>
          : game.set && game.setStartedAt ? <><span>{game.set}</span>{game.set !== 'Show over' && <strong>{now === null ? '--:--:--' : formatDuration(now - game.setStartedAt)}</strong>}</>
            : <span>Boards are locked. Waiting for Set 1.</span>}
      </section>
      {!online && <p role="status" className={styles.offline}>No connection. Showing the last update, and still trying.</p>}

      {!me && (locked ? <p className={styles.panel}>Boards are locked for tonight, but you can follow along below.</p> : <Join onJoined={accept} />)}

      {me && (
        <section aria-labelledby="my-board">
          <div className={styles.boardHead}>
            <h2 id="my-board">{me.name}</h2>
            <p><strong>{me.score.points.toLocaleString('en-US')}</strong> points</p>
          </div>
          <Board songs={mySongs} plays={plays} onPick={locked ? undefined : setPicking} />
          <p aria-live="polite">
            {unsaved ? `Saving ${plural(unsaved, 'change')}…`
              : !locked ? 'Tap any song to change it.'
                : me.score.bingos ? `Bingo! ${plural(me.score.hits, 'song')}, ${plural(me.score.bingos, 'line')}.`
                  : `${plural(me.score.hits, 'song')}. ${me.score.toGo} to fastest bingo.`}
          </p>
          <CloseToBingo score={me.score} />
          <p className={styles.note}>⚠️ Unlikely, 200 points: played earlier this run. 💥 Bust-out, 300 points: not played in 75 or more shows.</p>
          {message && <p role="alert" className={styles.error}>{message}</p>}
        </section>
      )}

      <section aria-labelledby="scores">
        <h2 id="scores">Scores</h2>
        {firstBingo.length > 0 && firstAt !== Infinity && <p>First Bingo: <strong>{firstBingo.map((p) => p.name).join(', ')}</strong></p>}
        {!standings.length && <p>No players yet. Be the first.</p>}
        <ol className={styles.scores}>
          {standings.map((player) => (
            <li key={player.id}>
              <details>
                <summary>
                  <span className={styles.name}>{player.name}{player.id === state.me && ' (you)'}</span>
                  <span className={styles.detail}>{player.score.bingos ? 'Bingo' : `${player.score.toGo} to fastest bingo`}</span>
                  <strong>{player.score.points.toLocaleString('en-US')}</strong>
                </summary>
                <Board songs={player.songs} plays={plays} />
                <CloseToBingo score={player.score} />
              </details>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="setlist">
        <h2 id="setlist">Songs played</h2>
        {!plays.length && <p>Nothing yet.</p>}
        <ol className={styles.setlist}>
          {state.plays.map((play, index) => (
            <li key={play.id}>{play.set && play.set !== state.plays[index - 1]?.set && <b>{play.set}</b>}{titleOf(play.id)}</li>
          ))}
        </ol>
        <p className={styles.note}>100 points per song, 200 for an unlikely one, 300 for a bust-out. 1,000 for your first Bingo, 500 for each one after that. The center square is free.</p>
      </section>

      <footer className={styles.note}>
        Unofficial fan project. Not affiliated with or endorsed by Phish. Song data from <a href="https://phish.net/">Phish.net</a>. <a href="mailto:info@phish.bingo">info@phish.bingo</a>
      </footer>

      {picking !== null && me && !locked && (
        <SongPicker current={mySongs[songPositions.indexOf(picking)]} taken={new Set(mySongs)} played={new Set(plays)}
          onChoose={(id) => { setMessage(''); setPending((all) => ({ ...all, [picking]: id })); }} onClose={() => setPicking(null)} />
      )}
    </main>
  );
}
