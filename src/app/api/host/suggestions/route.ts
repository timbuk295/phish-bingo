import { currentGame, fail, isHost, songById } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';

export const dynamic = 'force-dynamic';

// Songs Phish.net lists for tonight that the host has not entered yet.
export async function GET() {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const key = process.env.PHISH_NET_API_KEY?.trim();
  const game = await currentGame();
  if (!key || !game) return fail('Phish.net is not connected.', 503);
  try {
    const response = await fetch(`https://api.phish.net/v5/setlists/showid/${game.showId}.json`, {
      headers: { 'X-API-KEY': key }, cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (!response.ok || Number(result.error) || !Array.isArray(result.data)) throw new Error('Phish.net error');
    const entered = new Set((await prisma.play.findMany({ where: { gameId: game.id } })).map((p) => p.songId));
    const listed = (result.data as { songid: number | string; set: string }[])
      .filter((row) => row.set !== 'S').map((row) => Number(row.songid));
    return Response.json({ songs: [...new Set(listed)].filter((id) => songById.has(id) && !entered.has(id)) });
  } catch {
    return fail('Phish.net did not answer.', 502);
  }
}
