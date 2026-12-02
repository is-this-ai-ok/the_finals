// Picks the soundtrack for the next Short: a random song from shorts/music/
// (NNN-<title>.mp3, the playlist in order) that no Short's spec has used yet this
// round. Once every song has been used, a new round starts and they're picked
// at random again until all are used once more.
//
//   node tools/shorts/pick-music.mjs                # lists the songs in use, prints a pick
//   node tools/shorts/pick-music.mjs NNN_...        # the same, leaving out that Short's own spec,
//                                                   # and says whether its song is still free
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SHORTS = path.join(ROOT, 'shorts');
const skip = process.argv[2] && path.basename(process.argv[2]);
// 001 and 002 used these copies from before the playlist download.
const ALIAS = { 'the-finals.mp3': '082', 'here-we-go.mp3': '081' };

// A Short's soundtrack file name, if its folder has a spec with one.
function readMusic(d) {
  const f = path.join(SHORTS, d, `${d}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).music?.split('/').pop() : undefined;
}
const songKey = (m) => m && (ALIAS[m] || m.slice(0, 3));

const songs = fs.readdirSync(path.join(SHORTS, 'music')).filter((f) => /^\d{3}-.*\.mp3$/.test(f)).sort();
const uses = Object.fromEntries(songs.map((f) => [f.slice(0, 3), 0]));
for (const d of fs.readdirSync(SHORTS).sort()) {
  if (d === skip) continue;
  const m = readMusic(d);
  const k = songKey(m);
  if (k in uses) {
    uses[k]++;
    console.log(`${d}: ${m}`);
  }
}
// Songs used the fewest times are the ones left this round.
const min = Math.min(...Object.values(uses));
if (skip) {
  const own = readMusic(skip), k = songKey(own);
  console.log(k in uses && uses[k] === min ? `${skip}: ${own} is free this round` : `${skip}: ${own} is NOT free this round`);
}
const free = songs.filter((f) => uses[f.slice(0, 3)] === min);
console.log(`round ${min + 1}: ${free.length} of ${songs.length} songs left`);
console.log(`pick: shorts/music/${free[Math.floor(Math.random() * free.length)]}`);
