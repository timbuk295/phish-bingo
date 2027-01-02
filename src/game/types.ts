export type Marks = { unlikely?: string; bustout?: string };
export type Song = { id: number; title: string; abbr?: string; artist?: string; weight: number } & Marks;

// A finished show. It keeps its own marks, because what counts as unlikely changes every night.
export type PastShow = {
  date: string; venue: string; city: string;
  plays: { id: number; set: string | null }[];
  players: { name: string; late: boolean; songs: number[] }[];
  marks: Record<string, Marks>;
};

export type Standing = { id: string; name: string; late: boolean; points: number; hits: number; bingos: number; toGo: number };

// The same for everyone, and small, because every open page asks for it every few seconds.
export type Live = {
  version: number;
  now: number;
  game: { date: string; venue: string; city: string; lockAt: number; set: string | null; setStartedAt: number | null };
  plays: { id: number; set: string | null; players: number }[];
  top: Standing[];
  total: number;
  firstBingo: string[];
  // How many players have each score, so a page can work out its own rank.
  scores: Record<string, number>;
};

// Only for the person asking. Songs are in square order, skipping the center.
export type Me = {
  now: number;
  status: 'out' | 'needs-name' | 'in';
  username: string | null;
  player: { id: string; name: string; late: boolean; songs: number[] } | null;
};

export type HostStatus = {
  now: number; lockAt: number; stage: string | null; stageAt: number | null; players: number;
  auto: boolean; checkedAt: number | null; problem: string | null; ignored: number[];
  plays: { id: number; set: string | null; auto: boolean; at: number; listedAt: number | null; missing: boolean }[];
};

export type HostPlayer = { id: string; name: string; joined: number; beforeLock: number; setbreak: number; encore: number };
