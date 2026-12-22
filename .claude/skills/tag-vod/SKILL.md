---
name: tag-vod
description: Pre-tag another creator's THE FINALS VOD from a YouTube or Twitch link for VOD review in the map tool — download it, find its Cashout / Ranked Cashout matches, and add Start/Finish (with map, round, game mode, loadout and result), Spawn timestamps, and match events — team wipes (enemy / ours), Team Started Cashout, Cashout Complete, Team Opened Vault, Team Stole a Cashout, and Cashout Defend / Cashout Attack intervals — whose icon and map location the user sets later. Use when the user gives YouTube/Twitch VOD links to tag or "do what we did with lamp's video", or invokes /tag-vod.
---

# Tag a creator's VOD

The user gives one or more YouTube or Twitch VOD links. For each one, this produces a VOD in the
map tool (`app/`) with:

- A **`Start` and `Finish` for every Cashout and Ranked Cashout match** (nothing for other
  modes). Each `Start` carries the match's map and
  `match: { gameMode, class, specialization, weapon, gadgets, round, unsure?, note? }`;
  each `Finish` its `result` ("Qualified", "Winner", "3rd place", …).
- **`Spawn` timestamps** with `pending: 'spawn'` and no link: "location not set" in the app.
- **Match events** with `tag: <type>` and no link: "icon not set" in the app. Enemy Team Wiped,
  Our Team Wiped, Team Started Cashout, Cashout Complete, Team Opened Vault, Team Stole a Cashout
  (moments), and Cashout Defend, Cashout Attack (intervals, with `end`). The user picks the icon
  and places or links it while reviewing.
- **No Vault / Cashout Station sightings:** the user marks those.

The rules for what counts as each event are in `conventions.md` (next to this file). Read it
before checking agents' results. `VOD_TAGGING.md` in the repo root explains how the process came
about and what went wrong before. You (the main session) run the steps below. Subagents can't
start their own subagents, so you launch the `vod-mapper` and `vod-tagger` agents yourself.

Scripts are in `.claude/skills/tag-vod/scripts/`. Run them from the repo root:
- `vod.py`: probe, download, avatar, combine, merge.
- `ocr-scan.py`, `scoreboard.py`, `events.py`, `structure.py`, `frames.py`, `sheets.py`: used by
  the agents.

**The user's own screen recordings** (a long OBS session in `screen_recording/`, 4K30) are tagged
the same way, without steps 1–2: hard-link each into `vod_review/<date>_rec_<HH-MM-SS>.mp4`
(`ln`, no extra space; the original stays for `edit-match-recordings`), check it starts at 0, and
merge with `vod.py merge OUT/tags.json vod_review/<key> is-this-ai-ok` (source `recording`; the
user's logo is `vod_review/logos/is-this-ai-ok.png`). Tell the agents the frames are 4K, so they
scale them down.

## 1. Probe every link (one message to the user)

```sh
python3 .claude/skills/tag-vod/scripts/vod.py probe "<link>"
```

This prints the title, channel (`author`, `login`), length, `key` (the VOD's id in
`map-data.json`), `file` (where it'll be saved), `streamHosts`, `allow`, `creator` and `hasLogo`.

- **Hosts, before any download:** `allow` lists every host this VOD needs: its stream host
  (each Twitch VOD has its own `*.cloudfront.net` host) plus, for Twitch, `twitch.tv`,
  `ttvnw.net` and `static-cdn.jtvnw.net` (avatars). Probe every link first, then send the user
  the hosts that have never been allowed, for all the links, in one message: they add them under
  **ACC Dashboard → Domains**. If the probe itself fails with a proxy 403, Twitch's metadata
  hosts aren't allowed yet; ask for those three first. YouTube's `googlevideo.com` already
  works. Never edit the allowlist yourself; the `acc-guide` skill explains it.
- **Name the channel from `login`/`uploader_id`, not the title.** Titles contain emote names
  ("lampischiller").
- **Already tagged:** if `map-data.json` already has `vods[key]` with timestamps, say so and ask
  before redoing it.
- **Size and time:** about 2.5 GB and 2 min of download per hour of 1080p60. Check
  `df -h` against the total.

## 2. Download (one Supacode tab per VOD)

```sh
TAB=$(supacode tab new --background --title "download <creator> <id>" \
  -i "mkdir -p /tmp/tag-vod && cd '/Users/eugine_kang/Documents/hobby/The Finals' && python3 .claude/skills/tag-vod/scripts/vod.py download '<link>' 2>&1 | tee /tmp/tag-vod/dl_<id>.log")
```

- **Separate commands:** write each tab's command out in full. Don't build them in a zsh loop with
  word splitting; that broke two downloads before.
- **Checking for completion:** `ps` is blocked, so check that the `file` exists, has no
  `.part`/`.temp` siblings, and that `ffprobe` gives about the probe's length (yt-dlp's Twitch
  length can be a minute too long; `merge` stores the file's). A background wait
  loop (`run_in_background`) notifies you when it's done.
- **Twitch fixup:** after `100%`, yt-dlp logs `[FixupM3u8]` and remuxes into `<file>.temp.mp4`
  (a few minutes for 25 GB). The `.mp4` already probes fine then, so also wait until the
  `.temp.mp4` is gone. Closing the tab earlier kills the remux; if that happens, delete the temp
  file and run `ffmpeg -i X.mp4 -map 0 -dn -ignore_unknown -c copy -bsf:a aac_adtstoasc -f mp4
  X.temp.mp4 && mv X.temp.mp4 X.mp4` in a tab.
- **Timeline at 0:** `vod.py download` rewrites the file to start at 0 when it doesn't (MatoTM's
  started at 62 s, which put every tag 62 s early in the app). After a hand remux, or if the tab
  died, check `ffprobe -show_entries format=start_time` and run `vod.py zero <file>` if it isn't 0.
- **Close the tab** once its download is done.
- **Logo:** for Twitch, run `vod.py avatar "<link>"` (it needs `static-cdn.jtvnw.net`). For
  YouTube, ask the user for a logo, or reuse the existing `vod_review/logos/<creator>.png`. The
  app's creator picker only lists creators with a logo.

## 3. Find the matches: one `vod-mapper` agent per VOD

Give it the video `file`, its length, and `OUT=/tmp/tag-vod/<key>/`. It writes
`OUT/structure.json`, every match with `tag: true` for Cashout / Ranked Cashout. Several VODs can
be mapped in parallel. It takes about 10–20 min for an 8 h VOD.

Before tagging, tell the user which of the tagged matches' maps have no Spawn / Vault / Cashout
Station icons yet (`vod.py combine` flags them too): everything there will be "place new".

## 4. Tag the matches: `vod-tagger` agents in parallel

- **Batches:** split the `tag: true` matches into batches of **6–12 matches**, whole tournaments
  together (about 3–4 tournaments), and start one `vod-tagger` per batch in a single message.
- **What each gets:** the video file, `OUT/structure.json`, its match ids, the output
  `OUT/part<N>.json` and a scratch folder `OUT/tagger<N>/`.
- **Don't give one agent a whole long VOD.** Agents that look at many images run out of
  context. Use fresh agents with these instructions; don't fork the main session, which would
  bring this conversation's context along.
- **If an agent stops early:** its part file holds the matches it finished. Start a new
  `vod-tagger` for the rest.

## 5. Combine, check and merge

```sh
python3 .claude/skills/tag-vod/scripts/vod.py combine OUT/tags.json OUT/part*.json
```

- **What it checks:** overlapping matches, events outside their match, unknown maps, modes other
  than Cashout / Ranked Cashout, phases without a valid `end` (errors), plus missing loadout
  fields, round or result, duplicate events and a missing first spawn (warnings). It also prints one summary line per match, and flags maps with
  no icons yet.
- **Fix every error before merging**, by editing `OUT/tags.json` or re-running a tagger for that
  match.
- **Then merge it:**
  ```sh
  cp OUT/tags.json vod_review/<key without .mp4>.tags.json   # keep a copy next to the VODs
  python3 .claude/skills/tag-vod/scripts/vod.py merge OUT/tags.json "<link>"
  ```
- **Then fill the arena variants** the taggers left out (a few frames before each Start, about
  1 s a match; one read only once is marked unsure, one already set is kept):
  ```sh
  python3 .claude/skills/tag-vod/scripts/vod.py variants "<key>"
  ```
- **A VOD that's already in the app** (tagged before these events existed, or a re-run): use
  `update` instead of `merge`, with the VOD's key in `map-data.json`:
  ```sh
  python3 .claude/skills/tag-vod/scripts/vod.py update OUT/tags.json "<key>" --dry-run   # look first
  python3 .claude/skills/tag-vod/scripts/vod.py update OUT/tags.json "<key>"
  ```
  It finds each match by its existing `Start` and keeps that Start/Finish and everything the user
  linked. It adds the round and result where they're missing, and the events that aren't there yet.
  A spawn within 15 s of an existing Spawn isn't added again. Running it twice adds nothing.
  The structure for such a VOD can come straight from its Start/Finish pairs, so there's no
  `vod-mapper` pass.
- **The app's clock:** `merge` and `update` first run the check behind `vod.py check`, and refuse
  if the video doesn't start at 0 (every tag would show up early in the app) or a tag is after its
  end. `merge` saves the file's real length as `duration` (yt-dlp's Twitch length can be wrong:
  62 s too long for MatoTM). Then seek the app's video (headless Chrome on a copy of the app) to
  one Spawn and one Finish and check they land on the drop-in and the banner.
- **Open tabs:** `merge` and `update` write `app/data/map-data.json` directly. The server notices
  (it compares the file with what it last wrote) and refuses the next save from a tab loaded
  before that ("Reload the page"), so a tab can't undo the change. Tell the user to reload the app
  tab after a merge or update; edits made in a stale tab since its last save are lost. The
  server has to be restarted once to get this check (it's from 2026-12-02).
- **Check the server serves it:** `curl -s localhost:5174/api/data` should include the key with
  the expected number of timestamps. If the server isn't running, start it in a Supacode tab
  (`node app/server.js`).

## 5b. Second pass: Enemy Appears (after the VOD is merged)

**Paused (the user, 2026-12-17): don't run this pass.** Focus is on Cashout Attack and Spawn
predictions; the unreviewed Enemy Appears were removed from `map-data.json` (their
`vod_review/<key>.enemy-appears.json` copies are kept). Ask the user before resuming it.

Needs the combined `OUT/tags.json` and the taggers' OCR TSVs (`OUT/tagger*/*.tsv`). Run it in a
Supacode tab (about 3 min per match):
```sh
python3 .claude/skills/tag-vod/scripts/enemy-appears.py <file> OUT/tags.json OUT/ea.json \
  --ids OUT/structure.json --ocr 'OUT/tagger*/*.tsv' --shots OUT/ea_shots
python3 .claude/skills/tag-vod/scripts/vod.py update OUT/ea.json "<key>" --dry-run   # then without
cp OUT/ea.json vod_review/<key without .mp4>.enemy-appears.json
```
It cuts every Cashout Defend at its enemy wipes and our wipes, and gives each stretch at most one
Enemy Appears (the rules are in `conventions.md`). Look at a few of `OUT/ea_shots` before the update.
`vod.py` keeps each one's detected time as `predicted: { t }`. In VOD Review the user marks it
✓ right, moves it to the real first sighting (`verdict: moved`) or marks ✗ no enemy (`false`), and
ticks "How I spotted it" (`howFound`). `enemy-appears.py report <key> --frames DIR` reads that
back: precision and timing per source (health bar / hit), clues, and the misses (the
user's own Enemy-linked timestamps in a Defend), with a frame of each wrong one and clue moment.

**Linking the rest of a cashout's events:** once the user has linked some events to stations,
`vod.py propagate <key> --dry-run` shows what else in each cashout's chain it would link to the same
station (ask before running it without `--dry-run`).

**Predicted stations** (`predicted: { map, poi | null, runnerUp, at: { x, y }, why, by: 'claude',
made }` on an unlinked Cashout Defend; `poi: null` = "none of the icons, a new station"). Done in
**rounds of 3 matches, all on the same map** (the user's rule), each reviewed and recorded before
the next starts, so every round
learns from the last (the 85-match batch of 2026-12-06 repeated the same mistakes everywhere):
1. **Pick the round:** 3 unpredicted matches on one map (never more, never mixed maps) (`station.py todo <key>` lists a VOD's
   unlinked Defends with their map, variant and round).
2. **Predict:** one `station-predictor` agent per match, in parallel, each given the key, map,
   variant, round, Start time, Defend times and an output file
   (`vod_review/station-predictions/r<round>_<vod id>_<start>.json`). They answer position
   first (the player, then the station's spot from the marker, then the icon or "none", plus a
   runner-up), using `station.py scale <Map>`.
3. **Apply:** `station.py apply <key> FILE.json ...` writes them. It checks each pick against its
   estimated spot and adds a "[check: …]" line when they're far apart. The user reloads the tab.
4. **Review:** before the user reviews predictions made a while ago, run `station.py stale`: a
   "none" (or a pick) that an icon added since may answer is re-predicted first. Then the user
   links the actual station in VOD Review (or "It's the runner-up", or a new
   icon at the ✕) and fills in "How I found it" (`howFound`), usually from the app's
   Predictions tab (what's left to review, by map and type). The Matches tab shows
   `◎ evaluated / made` per map.
5. **Record:** `station.py evidence <Map> --photos`, then a `station-recorder` agent for the map,
   then, in the main session:
   - merge its proposed `general.md` lines and score-log line (`knowledge/README.md`);
   - make its proposed changes to the predictor's steps (`.claude/agents/station-predictor.md`):
     what the predictors could do better, from the misses and the badly placed spots;
   - redraw the map's `stations.jpg` if any station was added or moved (`general.md` → "Tools");
   - tell the user what was learned and what changed in the predictor's steps; put what's
     unclear in the app's **Questions for you** tab (below), and record their answers in the
     map's `map.md`.
`station.py predict <key>` (the chain link, else a guess by look; 3 right in 37) is only a hint.

**Predicted spawns** (the same `predicted` fields on an unlinked `Spawn`; green in the app, and
the Matches tab's `⤓ evaluated / made`, with its own filters): `spawn.py todo / context / frames /
set / apply / report / evidence` (`knowledge/README.md` → "Spawns"). **One match at a time** for now
(2026-12-15): predict it, the user reviews, record what they taught, then the next.

**Predicted Attacks** (the same `predicted` fields on an unlinked Cashout Attack; the Matches tab's
`⚔ evaluated / made`): `attack.py split KEY` once after every merge or update (one Attack per
attempt: our team wipe ends one, the respawn starts the next; the user's rule, 2026-12-17), then
`spawn.py coins KEY START ...` for the round's matches and `split` again (the creator's coin-ins
start an attempt too; 2026-12-21), then
`attack.py chain` (from the Defends the user linked; rerun after
every Defend review), then rounds of 3–4 matches on one map (the user: 4 on 2026-12-18, 3 on 2026-12-19) with
`attack-predictor` agents, which also predict each attempt's spawn (`knowledge/README.md` →
"Attacks"). The user's priorities: the station, then the spawn.

## Questions for the user: the app's "Questions for you" tab

Don't list questions for the user in chat: they can't tell which VOD or moment one is about. Add
each to `app/data/questions.json` (one item per question), with the VOD moments to look at:
`{ id, title, body, map?, points?, timestamps: [{ id, vod: <VOD key>, t: <seconds>, label }],
predictions?, answer: '', status: 'open', created }` (ids unique, like the app's `newId`).

The tab is laid out like Stations: expanding a question shows its map on the left, zoomed to the
spots it's about, so give it what the map needs:
- `points: [{ x, y, label }]`: every spot you name, in grid coords, with a short label ("the box,
  from the marker readings"). Coordinates alone in `body` mean nothing to the user; a labelled
  target on the map does. (Without `points` the app falls back to "(x, y)" pairs in `body`.)
- `map`: the map id (e.g. `Kyoto.webp`), only when the moments' matches don't already say it.
- `predictions: [{ vod, t }]`: the Defend / Spawn predictions it's about, when a moment doesn't
  fall inside them. A moment inside a Defend (or up to a minute before it) is linked to that Defend
  automatically; a Spawn only when the question or the moment's label mentions a spawn.

The user plays each moment in the player, clicks Check on a linked prediction to review it in the
form (as in Stations), writes an `answer` and marks it `answered`. When they say they're done, read the
answered ones, act on them (knowledge, tags, predictions), and set `status: 'complete'` with a
short `resolution`, or set it back to `open` with a follow-up added to `body`. The server watches
the file, so open tabs pick up the changes.

## 6. Report

For each VOD:
- one table row per match: time, map, round, mode, loadout, result, and counts of
  spawns, wipes, pop-ups, Defends and Attacks;
- what was skipped (other modes);
- what's uncertain (`unsure` fields; single-bar Attacks; phases where the scoreboard was covered);
- maps with no icons yet.

Then tell the user to reload the app tab and pick the VOD in VOD Review. Twitch VODs play from
the file; YouTube ones play in the embed, or from the download when the VOD has `local` (a path
in `vod_review/`, e.g. `youtube/source/<id>.mp4`), which also allows screenshots.

Add anything new you learn (another blocked host, new HUD text, a rule that needed changing) to
`conventions.md` or `VOD_TAGGING.md`.
