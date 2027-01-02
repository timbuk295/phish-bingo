'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RequestError, bingoFor, firstBingoFor, formatDate, formatDuration, searchSongs, send, songById, titleOf } from '../game/client';
import { type MarksOf, bustoutPoints, extraBingoPoints, firstBingoPoints, pointsFor, scoreBoard, songPoints, unlikelyPoints } from '../game/scoring';
import { canChange, changeMessage } from '../game/sets';
import type { Live, Me, Standing } from '../game/types';
import { cardPositions, freePosition, songPositions } from './card-positions';
import { HundredthNight } from './hundredth-night';
import { Login } from './login';
import { Setlist } from './setlist';
import styles from './game.module.css';

const pollMs = 15_000;
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

const tonightMarks: MarksOf = (id) => songById.get(id);

export function Board({ songs, plays, marksOf = tonightMarks, hundredth = false, onPick }: {
  songs: number[]; plays: number[]; marksOf?: MarksOf; hundredth?: boolean; onPick?: (position: number) => void;
}) {
  const played = new Set(plays);
  const { winning } = scoreBoard(songs, plays, marksOf);
  return (
    <div className={styles.board}>
      {cardPositions.map((position) => {
        if (position === freePosition) {
          return (
            <div key={position} className={`${styles.square} ${styles.center}`}>
              {hundredth ? <span><b className={styles.hundred}>100th</b>night at MSG<small>phish.bingo</small></span> : <>phish<br />.bingo</>}
            </div>
          );
        }
        const id = songs[songPositions.indexOf(position)];
        const title = titleOf(id);
        const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
        const className = [
          styles.square, played.has(id) && styles.played, winning.has(position) && styles.winning,
          (longest > 8 || title.length > 22) && styles.small, longest > 10 && styles.tiny,
        ].filter(Boolean).join(' ');
        const marks = marksOf(id);
        const mark = marks?.unlikely ? { symbol: '⚠️', text: marks.unlikely } : marks?.bustout ? { symbol: '💥', text: marks.bustout } : null;
        const label = <><span>{title}</span>{mark && <span className={styles.mark} role="img" aria-label={mark.text} title={mark.text}>{mark.symbol}</span>}</>;
        return onPick && !played.has(id)
          ? <button key={position} type="button" className={className} aria-label={`Change ${title}${mark ? `. ${mark.text}` : ''}`} onClick={() => onPick(position)}>{label}</button>
          : <div key={position} className={className}>{label}{played.has(id) && <span className="visually-hidden"> played</span>}</div>;
      })}
    </div>
  );
}

// Explains only the symbols that are on this board, song by song.
function MarkedSongs({ songs }: { songs: number[] }) {
  const marked = songs.filter((id) => songById.get(id)?.unlikely || songById.get(id)?.bustout);
  if (!marked.length) return null;
  return (
    <ul className={styles.marked}>
      {marked.map((id) => {
        const { unlikely, bustout } = songById.get(id)!;
        return <li key={id}>{unlikely ? '⚠️' : '💥'} <b>{titleOf(id)}</b>: {unlikely ?? bustout}. Worth {pointsFor(id)} points.</li>;
      })}
    </ul>
  );
}

function CloseToBingo({ score, name }: { score: ReturnType<typeof scoreBoard>; name: string }) {
  if (score.toGo < 1 || score.toGo > 2) return null;
  return (
    <div className={styles.close}>
      <strong>{score.toGo === 1 ? 'One song' : 'Two songs'} from {bingoFor(name)}{score.needs.length > 1 && `, ${score.needs.length} ways to get there`}</strong>
      <ul>{score.needs.map((line) => <li key={line.join()}>{line.map(titleOf).join(' + ')}</li>)}</ul>
    </div>
  );
}

const scoring = (bingo: string): [string, number][] => [
  ['Any song on your board', songPoints],
  ['⚠️ Unlikely: already played this run', unlikelyPoints],
  ['💥 Bust-out: not played in 75+ shows', bustoutPoints],
  [`Your first ${bingo}`, firstBingoPoints],
  [`Each ${bingo} after that`, extraBingoPoints],
];

function ScoringInfo({ bingo }: { bingo: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={styles.plain} onClick={() => dialog.current?.showModal()}>How scoring works</button>
      <dialog ref={dialog} className={styles.info} aria-labelledby="scoring-title"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div>
          <h2 id="scoring-title">How scoring works</h2>
          <table>
            <tbody>{scoring(bingo).map(([what, points]) => <tr key={what}><th scope="row">{what}</th><td>{points.toLocaleString('en-US')}</td></tr>)}</tbody>
          </table>
          <h3>Two ways to win</h3>
          <p>Get the first {bingo}, or have the most points when the show ends.</p>
          <h3>What counts</h3>
          <ul>
            <li>A {bingo} is five in a row: across, down, or diagonal. The center is free.</li>
            <li>Four corners doesn’t count.</li>
            <li>Teases don’t count.</li>
            <li>A song counts once, even if they play it twice.</li>
          </ul>
          <h3>Changing your board</h3>
          <p>Change any song until boards lock. Between sets and before the encore, you can change songs that haven’t been played.</p>
          <button type="button" onClick={() => dialog.current?.close()}>Got it</button>
        </div>
      </dialog>
    </>
  );
}

// Someone else's board, fetched when it is opened.
function OtherBoard({ id, name, plays, hundredth }: { id: string; name: string; plays: number[]; hundredth: boolean }) {
  const [songs, setSongs] = useState<number[] | null>(null);
  const [problem, setProblem] = useState(false);
  const load = useCallback(async () => {
    try {
      setSongs((await send<{ songs: number[] }>(`/api/live/board?id=${id}`))?.songs ?? null);
      setProblem(false);
    } catch {
      setProblem(true);
    }
  }, [id]);
  // A new song can follow a change to the board, so load it again.
  useEffect(() => { void load(); }, [load, plays.length]);
  if (!songs) return problem ? <button type="button" className={styles.plain} onClick={() => void load()}>Couldn’t load this board. Try again</button> : <p>Loading…</p>;
  return <><Board songs={songs} plays={plays} hundredth={hundredth} /><CloseToBingo score={scoreBoard(songs, plays)} name={name} /></>;
}

function PlayerRow({ player, you, over, plays, hundredth }: { player: Standing; you: boolean; over: boolean; plays: number[]; hundredth: boolean }) {
  const [open, setOpen] = useState(false);
  const bingo = bingoFor(player.name);
  return (
    <li>
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>
          <span className={styles.name}>{player.name}{you && ' (you)'}{player.late && <small> joined late</small>}</span>
          <span className={styles.detail}>{player.bingos ? bingo : `${player.toGo} ${over ? `short of ${bingo}` : `to fastest ${bingo.toLowerCase()}`}`}</span>
          <strong>{player.points.toLocaleString('en-US')}</strong>
        </summary>
        {open && <OtherBoard id={player.id} name={player.name} plays={plays} hundredth={hundredth} />}
      </details>
    </li>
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

export function Game({ initial, initialMe }: { initial: Live | null; initialMe: Me }) {
  const [state, setState] = useState(initial);
  const [me, setMe] = useState(initialMe);
  const [offset, setOffset] = useState(0);
  const [clock, setClock] = useState<number | null>(null);
  const [online, setOnline] = useState(true);
  const [picking, setPicking] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [joining, setJoining] = useState(false);
  // Song changes the server has not confirmed yet, by square.
  const [pending, setPending] = useState<Record<number, number>>({});
  const version = useRef(initial?.version ?? 0);
  const show = useRef(initial?.game.date);
  const sending = useRef(false);

  // Shared answers can be a few seconds old, so only direct ones set the clock.
  const acceptMe = useCallback((next: Me | null) => {
    setOnline(true);
    if (!next) return;
    setOffset(next.now - Date.now());
    setMe(next);
  }, []);

  const refresh = useCallback(async (fresh = false) => {
    try {
      const next = await send<Live>(`/api/live?v=${fresh ? `new-${Date.now()}` : version.current}`);
      setOnline(true);
      if (!next || (next.version < version.current && next.game.date === show.current)) return;
      const newShow = next.game.date !== show.current;
      version.current = next.version;
      show.current = next.game.date;
      setState(next);
      if (newShow) acceptMe(await send<Me>('/api/me'));
    } catch (problem) {
      if (problem instanceof RequestError && !problem.answered) setOnline(false);
    }
  }, [acceptMe]);

  const reload = useCallback(async () => {
    acceptMe(await send<Me>('/api/me'));
    await refresh(true);
  }, [acceptMe, refresh]);

  useEffect(() => {
    setOffset(initialMe.now - Date.now());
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
  }, [initialMe, refresh]);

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
        acceptMe(await send<Me>('/api/game/square', { position, songId }));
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
  }, [pending, acceptMe]);

  const plays = useMemo(() => state?.plays.map((play) => play.id) ?? [], [state]);
  if (!state) return <main className={styles.shell}><h1>phish.bingo</h1><p>The next game isn’t open yet. Check back soon.</p></main>;

  const { game } = state;
  const over = game.set === 'Show over';
  const hundredth = game.date === '2027-01-02';
  const now = clock === null ? null : clock + offset;
  const locked = (now ?? state.now) >= game.lockAt;
  const player = me.player;
  const bingo = bingoFor(player?.name);
  const mySongs = player?.songs.map((id, index) => pending[songPositions[index]] ?? id) ?? [];
  const score = scoreBoard(mySongs, plays);
  const rank = 1 + Object.entries(state.scores).reduce((ahead, [points, count]) => ahead + (Number(points) > score.points ? count : 0), 0);
  const listed = state.top.some((other) => other.id === player?.id);
  const unsaved = Object.keys(pending).length;
  const open = canChange(game.lockAt, game.set, now ?? state.now);
  const changes = locked ? changeMessage(game.set) : '';

  return (
    <main className={styles.shell}>
      <header>
        <h1>phish.bingo <small className={styles.beta}>beta</small></h1>
        {hundredth && <HundredthNight />}
        <nav className={styles.shows} aria-label="Shows">
          <Link href="/past">← Last show</Link>
          <span>{formatDate(game.date)}</span>
        </nav>
        <p>{game.venue}, {game.city}</p>
      </header>

      <section className={styles.clock} aria-label="Show status">
        {over ? <span>Tonight’s show is over</span>
          : !locked ? <><span>Boards lock in</span><strong>{now === null ? '--:--:--' : formatDuration(game.lockAt - now)}</strong></>
          : game.set && game.setStartedAt ? <><span>{game.set}</span><strong>{now === null ? '--:--:--' : formatDuration(now - game.setStartedAt)}</strong></>
            : <span>Boards are locked. Waiting for Set 1 to start.</span>}
      </section>
      {!online && <p role="status" className={styles.offline}>No connection. Showing the last update, and still trying.</p>}

      {me.status !== 'in' && (!over || me.status === 'needs-name') && (
        <Login needsName={me.status === 'needs-name'} onDone={reload}
          intro={locked ? <p>The show has started, but you can still play. You’ll get a random board, and songs already played count. You can change songs between sets and before the encore.</p>
            : <p>Get a board of 24 songs, change any you like, and watch it fill in live.</p>} />
      )}
      {me.status === 'in' && !player && !over && (
        <div className={styles.panel}>
          <h2>Welcome back, {me.username}!</h2>
          {message && <p role="alert" className={styles.error}>{message}</p>}
          <button type="button" disabled={joining} onClick={() => void (async () => {
            setJoining(true);
            setMessage('');
            try { acceptMe(await send<Me>('/api/me', {})); await refresh(true); } catch (problem) { setMessage((problem as Error).message); }
            setJoining(false);
          })()}>{joining ? 'Making your board…' : 'Get tonight’s board'}</button>
        </div>
      )}

      {player && (
        <section aria-labelledby="my-board">
          <div className={styles.boardHead}>
            <h2 id="my-board">{player.name}</h2>
            <p><strong>{score.points.toLocaleString('en-US')}</strong> points</p>
          </div>
          {changes && <p className={open ? styles.open : styles.locked}>{changes}</p>}
          <Board songs={mySongs} plays={plays} hundredth={hundredth} onPick={open ? setPicking : undefined} />
          <p aria-live="polite">
            {unsaved ? `Saving ${plural(unsaved, 'change')}…`
              : !locked ? 'Tap any song to change it.'
                : score.bingos ? `${bingo}! ${plural(score.hits, 'song')}, ${plural(score.bingos, 'line')}.`
                  : `${plural(score.hits, 'song')}. ${score.toGo} ${over ? `short of ${bingo}` : `to fastest ${bingo.toLowerCase()}`}.`}
          </p>
          <CloseToBingo score={score} name={player.name} />
          <MarkedSongs songs={mySongs} />
          {message && <p role="alert" className={styles.error}>{message}</p>}
        </section>
      )}

      <section aria-labelledby="scores">
        <div className={styles.scoresHead}><h2 id="scores">Scores</h2><ScoringInfo bingo={bingoFor(me.username)} /></div>
        {over && !state.firstBingo.length && state.total > 0 && <p>No Bingos</p>}
        {state.firstBingo.length > 0 && <p>First {firstBingoFor(state.firstBingo)}: <strong>{state.firstBingo.join(', ')}</strong></p>}
        {!state.total && <p>No players yet. Be the first.</p>}
        {state.total > state.top.length && <p>Top {state.top.length} of {state.total.toLocaleString('en-US')} players</p>}
        <ol className={styles.scores}>
          {state.top.map((other) => <PlayerRow key={other.id} player={other} you={other.id === player?.id} over={over} plays={plays} hundredth={hundredth} />)}
          {player && !listed && (
            <li className={styles.missed}>
              <span className={styles.name}>{player.name} (you)<small> {rank.toLocaleString('en-US')} of {Math.max(rank, state.total).toLocaleString('en-US')}</small></span>
              <span className={styles.detail}>{score.bingos ? bingo : `${score.toGo} ${over ? `short of ${bingo}` : `to fastest ${bingo.toLowerCase()}`}`}</span>
              <strong>{score.points.toLocaleString('en-US')}</strong>
            </li>
          )}
        </ol>
      </section>

      <section aria-labelledby="setlist">
        <h2 id="setlist">Songs played</h2>
        {!plays.length && <p>Nothing yet.</p>}
        <Setlist plays={state.plays} />
      </section>

      <footer className={styles.note}>
        Unofficial fan project. Not affiliated with or endorsed by Phish. Song data from <a href="https://phish.net/">Phish.net</a>. <a href="mailto:info@phish.bingo">info@phish.bingo</a>
        {me.status !== 'out' && <> <button type="button" className={styles.link} onClick={() => void send('/api/login/logout', {}).then(reload).catch((problem) => setMessage((problem as Error).message))}>Log out{me.username && ` ${me.username}`}</button></>}
      </footer>

      {picking !== null && player && open && (
        <SongPicker current={mySongs[songPositions.indexOf(picking)]} taken={new Set(mySongs)} played={new Set(plays)}
          onChoose={(id) => { setMessage(''); setPending((all) => ({ ...all, [picking]: id })); }} onClose={() => setPicking(null)} />
      )}
    </main>
  );
}
