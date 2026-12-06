// Builds a read-only static copy of the map tool for GitHub Pages.
//   node app/build-static.js            -> _site/
//   node app/build-static.js out/dir
// The app falls back to config.json / map-data.json / drills.json when there's no /api.
// Opened with ?edit and a GitHub token, it edits the data files in `github` instead.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { buildConfig, readDrills, PUBLIC_DIR, MAP_DIR, DATA_FILE, PHOTO_DIR, LOGO_DIR } = require('./server');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', '_site'));

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(PUBLIC_DIR, OUT, { recursive: true });

// "owner/repo": set in GitHub Actions, else from the origin remote.
function githubRepo() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: __dirname, encoding: 'utf8' });
    return /github\.com[:/]([^/]+\/[^/]+?)(\.git)?\s*$/.exec(url)?.[1] || null;
  } catch {
    return null;
  }
}

const repo = githubRepo();
const config = { ...buildConfig(), readOnly: true };
if (repo) config.github = { owner: repo.split('/')[0], repo: repo.split('/')[1], branch: 'main' };
const images = [
  ...config.maps.map((m) => m.file),
  ...[...config.poiTypes, ...config.secondaryTypes]
    .filter((t) => t.src.startsWith('images/'))
    .map((t) => decodeURIComponent(t.src.slice('images/'.length))),
];
fs.mkdirSync(path.join(OUT, 'images'));
for (const file of images) fs.copyFileSync(path.join(MAP_DIR, file), path.join(OUT, 'images', file));

fs.writeFileSync(path.join(OUT, 'config.json'), JSON.stringify(config));
fs.copyFileSync(DATA_FILE, path.join(OUT, 'map-data.json'));
fs.writeFileSync(path.join(OUT, 'drills.json'), JSON.stringify(readDrills()));
if (fs.existsSync(PHOTO_DIR)) fs.cpSync(PHOTO_DIR, path.join(OUT, 'photos'), { recursive: true });
if (fs.existsSync(LOGO_DIR)) fs.cpSync(LOGO_DIR, path.join(OUT, 'logos'), { recursive: true }); // the match picker's creators

console.log(`Built ${config.maps.length} maps, ${images.length} images -> ${OUT}`);
