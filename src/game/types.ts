export type Marks = { unlikely?: string; bustout?: string };
export type Song = { id: number; title: string; abbr?: string; artist?: string; weight: number } & Marks;

// A finished show. It keeps its own marks, because what counts as unlikely changes every night.
export type PastShow = {
  date: string; venue: string; city: string;
  plays: { id: number; set: string | null }[];
  players: { name: string; late: boolean; songs: number[] }[];
  marks: Record<string, Marks>;
};

export type GameState = {
  version: number;
  now: number;
  game: { date: string; venue: string; city: string; lockAt: number; set: string | null; setStartedAt: number | null };
  plays: { id: number; set: string | null }[];
  // Songs in square order, skipping the center.
  players: { id: string; name: string; late: boolean; songs: number[] }[];
  me: string | null;
};
