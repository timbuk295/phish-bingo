import { fail } from '../../../../server/game';

export async function POST() {
  return fail('phish.bingo has been updated. Reload this page to play.', 410);
}
