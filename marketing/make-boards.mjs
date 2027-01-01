// Renders shareable bingo board images with headless Chrome.
// Usage: node marketing/make-boards.mjs [number of boards]
//    or: node marketing/make-boards.mjs --one <file name> <label> <color> "Song|Song|..."
//        makes a single board that includes every listed song, even unlikely ones
//        (list all 24 songs to keep them in that exact order)
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "boards");
const ONE = process.argv[2] === "--one" ? process.argv.slice(3) : null;
const COUNT = Number(process.argv[2] ?? 8);
const SHOW = "Madison Square Garden · Dec 31, 2026";

// Songs already played tonight. Add to this list and re-run to refresh the boards.
const PLAYED = ["Punch You in the Eye", "Back on the Train", "Theme from the Bottom"];

// Played last night (12/30), so unlikely tonight.
const LAST_SHOW = [
  "Stash", "Buried Alive", "AC/DC Bag", "Dinner and a Movie", "Fuego", "Letting Go",
  "Divided Sky", "Wolfman's Brother", "Sigma Oasis", "Simple", "Ruby Waves", "Pillow Jets",
  "Tube", "What's the Use?", "Split Open and Melt", "The Moma Dance", "Prince Caspian",
];

// Hand-picked from 2026 setlists on Phish.net. Likely songs are drawn 3x as often.
const LIKELY = [
  "Auld Lang Syne", "Chalk Dust Torture", "Tweezer", "Tweezer Reprise", "Harry Hood", "Carini",
  "Ghost", "Possum", "Sand", "Down with Disease", "Character Zero", "Mike's Song",
  "Weekapaug Groove", "You Enjoy Myself", "Run Like an Antelope", "Everything's Right",
  "Blaze On", "Bathtub Gin", "Free", "Light", "No Men In No Man's Land", "Loving Cup",
  "First Tube", "Backwards Down the Number Line", "Slave to the Traffic Light",
  "Kill Devil Falls", "46 Days", "Back on the Train", "A Wave of Hope",
  "What's Going Through Your Mind", "Oblivion",
];
const POSSIBLE = [
  "Reba", "Piper", "Twist", "Golden Age", "David Bowie", "Maze", "Theme from the Bottom",
  "Crosseyed and Painless", "Also Sprach Zarathustra", "Suzy Greenberg", "Julius", "The Lizards",
  "Fluffhead", "Birds of a Feather", "Taste", "Wilson", "Halley's Comet", "Rift", "Gumbo",
  "Llama", "Roggae", "It's Ice", "Runaway Jim", "Axilla (Part II)", "My Friend, My Friend",
  "The Curtain With", "Meatstick", "Waste", "Say It To Me S.A.N.T.O.S.", "Mercury",
  "Life Saving Gun", "Plasma", "Monsters", "Lonely Trip", "Most Events Aren't Planned",
  "The Wedge", "Hey Stranger", "Steam", "Ya Mar", "Scent of a Mule", "NICU", "Funky Bitch",
  "The Squirming Coil", "Guyute", "Stealing Time From the Faulty Plan", "Seven Below",
  "Sugar Shack", "Party Time",
];

// A board gets at most one song from each pair.
const PAIRS = [["Mike's Song", "Weekapaug Groove"], ["Tweezer", "Tweezer Reprise"]];
const ACCENTS = ["#ff5a4f", "#ffb52e", "#35c9a5", "#4fb3ff", "#ff7ac0", "#b6e04a", "#ff8a3c", "#a58bff"];

const excluded = new Set([...PLAYED, ...LAST_SHOW]);
const pool = [...LIKELY.map((s) => [s, 3]), ...POSSIBLE.map((s) => [s, 1])].filter(([s]) => !excluded.has(s));

function pickSongs(required = []) {
  if (required.length === 24) return required;
  const blocked = new Set(required.flatMap((song) => [song, ...(PAIRS.find((pair) => pair.includes(song)) ?? [])]));
  let left = pool.filter(([s]) => !blocked.has(s));
  const picked = [...required];
  while (picked.length < 24) {
    let roll = Math.random() * left.reduce((sum, [, weight]) => sum + weight, 0);
    const [song] = left.find(([, weight]) => (roll -= weight) < 0) ?? left.at(-1);
    const partner = PAIRS.find((pair) => pair.includes(song))?.find((s) => s !== song);
    picked.push(song);
    left = left.filter(([s]) => s !== song && s !== partner);
  }
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

function page(songs, label, accent) {
  const cells = songs.map((song) => `<div class="sq"><span>${song}</span></div>`);
  cells.splice(12, 0, `<div class="sq center"><em>coming soon</em><b>phish<br>.bingo</b></div>`);
  return `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:2100px;padding:64px 44px 52px;background:#17153a;color:#fff8e7;
  font-family:"Avenir Next Condensed","Arial Narrow",sans-serif;display:flex;flex-direction:column}
header{display:flex;justify-content:space-between;align-items:flex-end}
h1{font-size:150px;line-height:.85;font-weight:900;color:${accent}}
.no{font-size:40px;font-weight:700}
.show{font-size:46px;font-weight:600;margin:26px 0 30px}
.grid{flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);gap:12px}
.sq{background:#fff8e7;color:#17153a;border-radius:14px;display:flex;flex-direction:column;align-items:center;
  justify-content:center;text-align:center;padding:10px;min-width:0;overflow:hidden}
.sq span{font-size:50px;line-height:1.02;font-weight:700}
.center{background:${accent}}
.center em{font-size:38px;font-style:normal;font-weight:700}
.center b{font-size:68px;line-height:.95;font-weight:900;margin-top:10px}
.how{font-size:38px;line-height:1.25;font-weight:500;margin-top:34px}
.soon{display:flex;justify-content:space-between;align-items:baseline;margin-top:26px}
.soon strong{font-size:78px;line-height:1;font-weight:900;color:${accent}}
.soon span{font-size:44px;font-weight:700}
.fine{font-size:26px;opacity:.75;margin-top:18px}
</style>
<header><h1>BINGO</h1><div class="no">${label}</div></header>
<div class="show">${SHOW}</div>
<div class="grid">${cells.join("")}</div>
<div class="how">Cross off songs as you hear them: Photos > Edit > Markup. Five in a row wins.</div>
<div class="soon"><strong>phish.bingo</strong><span>Live game coming soon</span></div>
<div class="fine">Unofficial fan project. Not affiliated with or endorsed by Phish.</div>
<script>
for (const s of document.querySelectorAll(".sq span")) {
  const box = s.parentElement; let size = 50;
  while (size > 24 && (box.scrollWidth > box.clientWidth || s.offsetWidth > box.clientWidth - 20 || s.offsetHeight > box.clientHeight - 20))
    s.style.fontSize = --size + "px";
}
</script>`;
}

mkdirSync(OUT, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "boards-"));
function render(name, label, accent, songs) {
  const html = join(temp, `${name}.html`);
  const png = join(OUT, `${name}.png`);
  writeFileSync(html, page(songs, label, accent));
  execFileSync(CHROME, [
    "--headless=new", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${join(temp, "chrome")}`,
    "--window-size=1200,2100", `--screenshot=${png}`, `file://${html}`,
  ], { stdio: "ignore", timeout: 60000 });
  console.log(png);
}

if (ONE) {
  const [name, label, accent, songs] = ONE;
  render(name, label, accent, pickSongs(songs.split("|")));
} else {
  for (let n = 1; n <= COUNT; n++)
    render(`board-${String(n).padStart(2, "0")}`, `Board ${n}`, ACCENTS[(n - 1) % ACCENTS.length], pickSongs());
}
