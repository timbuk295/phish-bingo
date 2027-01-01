import { bingoLines, freePosition, songPositions } from '../app/card-positions';

export const songPoints = 100;
export const firstBingoPoints = 1000;
export const extraBingoPoints = 500;

// `plays` must be in the order the songs were played.
export function scoreBoard(songs: number[], plays: number[]) {
  const order = new Map(plays.map((id, index) => [id, index]));
  const playedAt = new Map<number, number>([[freePosition, -1]]);
  songPositions.forEach((position, index) => {
    const at = order.get(songs[index]);
    if (at !== undefined) playedAt.set(position, at);
  });

  const missing = bingoLines.map((line) => line.filter((position) => !playedAt.has(position)).length);
  const wins = bingoLines.filter((_, index) => missing[index] === 0);
  const hits = playedAt.size - 1;
  return {
    hits,
    bingos: wins.length,
    toGo: Math.min(...missing),
    points: hits * songPoints + (wins.length ? firstBingoPoints + (wins.length - 1) * extraBingoPoints : 0),
    bingoAt: wins.length ? Math.min(...wins.map((line) => Math.max(...line.map((p) => playedAt.get(p)!)))) : null,
    winning: new Set(wins.flat()),
  };
}
