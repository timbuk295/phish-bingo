// Writes src/data/songs.json from Phish.net. Run after each show: npm run songs
// Weight is how often a song was played in the last 40 shows. Songs from the last show, or from
// earlier in the same run at that venue, are marked as unlikely and left off starting boards.
// Two versions of one song share that mark: if either was played, both are unlikely.
// A song not played in 75 or more shows is marked as a bust-out.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file);
const key = process.env.PHISH_NET_API_KEY?.trim()
  || (existsSync('.env') && readFileSync('.env', 'utf8').match(/^PHISH_NET_API_KEY="?([^"\n]+)/m)?.[1]);
if (!key) throw new Error('Set PHISH_NET_API_KEY in .env');

async function get(path) {
  const response = await fetch(`https://api.phish.net/v5/${path}`, { headers: { 'X-API-KEY': key } });
  const result = await response.json();
  if (!response.ok || Number(result.error)) throw new Error(`Phish.net failed for ${path}`);
  return result.data;
}

const year = new Date().getFullYear();
const [songs, ...years] = await Promise.all([
  get('songs.json?order_by=song'),
  ...[year, year - 1, year - 2].map((y) => get(`setlists/showyear/${y}.json`)),
]);
const shows = new Map();
for (const row of years.flat()) {
  if (row.artist_name !== 'Phish' || row.set === 'S' || Number(row.exclude)) continue;
  if (!shows.has(row.showdate)) shows.set(row.showdate, { date: row.showdate, venue: row.venue, ids: new Set() });
  shows.get(row.showdate).ids.add(row.songid);
}
const recent = [...shows.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40);
const run = [recent[0]];
for (const show of recent.slice(1)) {
  const daysApart = (Date.parse(run.at(-1).date) - Date.parse(show.date)) / 86_400_000;
  if (show.venue !== recent[0].venue || daysApart > 3) break;
  run.push(show);
}
const monthDay = (date) => date.slice(5).split('-').map(Number).join('/');
// Axilla and Axilla (Part II), The Curtain and The Curtain With. Glide and Glide II, and Tweezer
// and Tweezer Reprise, are different songs, so they are not here.
const versions = [[37, 38], [575, 576]];
function marks(song) {
  const other = versions.find((pair) => pair.includes(song.songid))?.find((id) => id !== song.songid);
  const show = run.find(({ ids }) => ids.has(song.songid) || ids.has(other));
  if (show) {
    const as = show.ids.has(song.songid) ? '' : ` as ${songs.find(({ songid }) => songid === other).song.trim()}`;
    return { weight: 0, unlikely: `Played ${show === run[0] ? 'last show' : 'this run'} (${monthDay(show.date)})${as}` };
  }
  const weight = recent.filter(({ ids }) => ids.has(song.songid)).length;
  const bustout = Number(song.times_played) > 0 && Number(song.gap) >= 75;
  return { weight, ...(bustout && { bustout: `Bust-out: ${song.gap} shows since ${song.last_played.slice(0, 4)}` }) };
}
// Phish.net repeats a few songs, so keep one of each.
const unique = [...new Map(songs.map((song) => [song.songid, song])).values()];
const list = unique.map((song) => ({
  id: song.songid,
  title: song.song.trim(),
  ...(song.abbr && { abbr: song.abbr }),
  ...(song.artist && song.artist !== 'Phish' && { artist: song.artist }),
  ...marks(song),
}));
writeFileSync('src/data/songs.json', JSON.stringify(list));
console.log(`${list.length} songs, ${list.filter((s) => s.weight >= 2).length} in the starting pool, run so far: ${run.map((show) => `${show.date} (${show.ids.size} songs)`).join(', ')}`);
