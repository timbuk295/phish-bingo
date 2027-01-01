// The host page shows these in order. Songs entered during a wait belong to the set before it.
export const stages = ['Set 1', 'Waiting for Set 2 to start', 'Set 2', 'Waiting for encore', 'Encore', 'Show over'] as const;

const setBefore: Record<string, string> = {
  'Waiting for Set 2 to start': 'Set 1',
  'Waiting for encore': 'Set 2',
  'Show over': 'Encore',
};

// Boards can be changed before the lock, and again between sets until the host starts the next one.
const breaks: Record<string, string> = { 'Waiting for Set 2 to start': 'Set 2', 'Waiting for encore': 'the encore' };
export const canChange = (lockAt: number, stage: string | null, now: number) => now < lockAt || (stage !== null && stage in breaks);

export function changeMessage(stage: string | null) {
  if (stage && stage in breaks) return `You can change your board now! Tap any song that hasn’t been played. Changes close when ${breaks[stage]} starts.`;
  if (stage === null || stage === 'Set 1') return 'Your board is locked for now. You can change songs that haven’t been played between sets and before the encore.';
  return stage === 'Set 2' ? 'Your board is locked for now. You can change songs that haven’t been played before the encore.' : '';
}

export const setForSong = (stage: string | null) => (stage ? setBefore[stage] ?? stage : null);
