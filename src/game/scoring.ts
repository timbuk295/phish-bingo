import { bingoLines, freePosition, songPositions } from '../app/card-positions';
import { songById } from './client';
import type { Marks } from './types';

export const songPoints = 100;
export const unlikelyPoints = 200;
export const bustoutPoints = 300;
export const firstBingoPoints = 1000;
export const extraBingoPoints = 500;

export type MarksOf = (id: number) => Marks | undefined;
const tonight: MarksOf = (id) => songById.get(id);

export function pointsFor(id: number, marksOf = tonight) {
  const marks = marksOf(id);
  return marks?.bustout ? bustoutPoints : marks?.unlikely ? unlikelyPoints : songPoints;
}

// `plays` must be in the order the songs were played.
export function scoreBoard(songs: number[], plays: number[], marksOf = tonight) {
  const order = new Map(plays.map((id, index) => [id, index]));
  const playedAt = new Map<number, number>([[freePosition, -1]]);
  songPositions.forEach((position, index) => {
    const at = order.get(songs[index]);
    if (at !== undefined) playedAt.set(position, at);
  });

  const missing = bingoLines.map((line) => line.filter((position) => !playedAt.has(position)).length);
  const wins = bingoLines.filter((_, index) => missing[index] === 0);
  const hits = songs.filter((id) => order.has(id));
  const toGo = Math.min(...missing);
  return {
    hits: hits.length,
    bingos: wins.length,
    toGo,
    // The songs still needed on each line that is closest to a Bingo.
    needs: toGo === 0 ? [] : bingoLines.filter((_, index) => missing[index] === toGo).map((line) => line
      .filter((position) => !playedAt.has(position)).map((position) => songs[songPositions.indexOf(position)])),
    points: hits.reduce((sum, id) => sum + pointsFor(id, marksOf), 0) + (wins.length ? firstBingoPoints + (wins.length - 1) * extraBingoPoints : 0),
    bingoAt: wins.length ? Math.min(...wins.map((line) => Math.max(...line.map((p) => playedAt.get(p)!)))) : null,
    winning: new Set(wins.flat()),
  };
}
