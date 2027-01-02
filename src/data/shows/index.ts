import type { PastShow } from '../../game/types';
import december30 from './2026-12-30.json';
import december31 from './2026-12-31.json';
import january1 from './2027-01-01.json';

// Oldest first. Each file is a finished game. Add tonight's here when it is over.
export const pastShows: PastShow[] = [december30, december31, january1];

// December 31 was played on image boards, so there is no phone to match, only a name.
export const imageBoardShow = december31;
