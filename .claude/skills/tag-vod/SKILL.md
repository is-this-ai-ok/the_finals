---
name: tag-vod
description: Pre-tag another creator's THE FINALS VOD from a YouTube or Twitch link for VOD review in the map tool — download it, find its Cashout / Ranked Cashout matches, and add Start/Finish (with game mode and loadout), Spawn, Vault and Cashout Station timestamps whose map location the user sets later. Use when the user gives YouTube/Twitch VOD links to tag or "do what we did with lamp's video", or invokes /tag-vod.
---

# Tag a creator's VOD

The user gives one or more YouTube or Twitch VOD links. For each one, this produces a VOD in the
map tool (`app/`) with:

- A **`Start` and `Finish` for every Cashout and Ranked Cashout match** (nothing for other
  modes). Each `Start` carries the match's map and
  `match: { gameMode, class, specialization, weapon, gadgets, unsure?, note? }`.
- **`Spawn`, `Vault` and `Cashout Station` timestamps** with `pending: <type>` and no link. The
  app shows them as "location not set". The user places or links each icon while reviewing.

The rules for what counts as each event are in `conventions.md` (next to this file). Read it
before checking agents' results. `VOD_TAGGING.md` in the repo root explains how the process came
about and what went wrong before. You (the main session) run the steps below. Subagents can't
start their own subagents, so you launch the `vod-mapper` and `vod-tagger` agents yourself.

Scripts are in `.claude/skills/tag-vod/scripts/`. Run them from the repo root:
- `vod.py`: probe, download, avatar, combine, merge.
- `ocr-scan.py`, `events.py`, `structure.py`, `frames.py`, `sheets.py`: used by the agents.

## 1. Probe every link (one message to the user)

```sh
python3 .claude/skills/tag-vod/scripts/vod.py probe "<link>"
```

This prints the title, channel (`author`, `login`), length, `key` (the VOD's id in
`map-data.json`), `file` (where it'll be saved), `streamHosts`, `creator` and `hasLogo`.

- **Blocked host:** if the probe fails with a proxy 403, or a `streamHosts` entry has never been
  allowed (each Twitch VOD has its own `*.cloudfront.net` host), list every host the user has to
  add under **ACC Dashboard → Domains** in one message. Twitch metadata also needs `twitch.tv` and
  `ttvnw.net`, and avatars need `static-cdn.jtvnw.net`. YouTube's `googlevideo.com` already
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
  `.part`/`.temp` siblings, and that `ffprobe` gives the expected duration. A background wait
  loop (`run_in_background`) notifies you when it's done.
- **Close the tab** once its download is done.
- **Logo:** for Twitch, run `vod.py avatar "<link>"` (it needs `static-cdn.jtvnw.net`). For
  YouTube, ask the user for a logo, or reuse the existing `vod_review/logos/<creator>.png`. The
  app's creator picker only lists creators with a logo.

## 3. Find the matches: one `vod-mapper` agent per VOD

Give it the video `file`, its length, and `OUT=/tmp/tag-vod/<key>/`. It writes
`OUT/structure.json`, every match with `tag: true` for Cashout / Ranked Cashout. Several VODs can
be mapped in parallel. It takes about 10–20 min for an 8 h VOD.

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
  than Cashout / Ranked Cashout (errors), plus missing loadout fields, duplicate events and a
  missing first spawn (warnings). It also prints one summary line per match, and flags maps with
  no icons yet.
- **Fix every error before merging**, by editing `OUT/tags.json` or re-running a tagger for that
  match.
- **Then merge it:**
  ```sh
  cp OUT/tags.json vod_review/<key without .mp4>.tags.json   # keep a copy next to the VODs
  python3 .claude/skills/tag-vod/scripts/vod.py merge OUT/tags.json "<link>"
  ```
- **Open tabs are safe for a new VOD:** `merge` writes `app/data/map-data.json` directly. The
  server (`writeData`) keeps VODs that an open tab doesn't know about.
- **Changing an existing VOD's entry is not safe while a tab is open.** For example, removing a
  match: the tab's next autosave would undo it. Ask the user to close the tab first, or to reload
  right after.
- **Check the server serves it:** `curl -s localhost:5174/api/data` should include the key with
  the expected number of timestamps. If the server isn't running, start it in a Supacode tab
  (`node app/server.js`).

## 6. Report

For each VOD:
- one table row per match: time, map, mode, loadout, spawn/vault/cashout counts;
- what was skipped (other modes);
- what's uncertain (`unsure` fields; vault and cashout tags from pop-ups or markers rather than
  sightings);
- maps with no icons yet.

Then tell the user to reload the app tab and pick the VOD in VOD Review. Twitch VODs play from
the file; YouTube ones play in the embed.

Add anything new you learn (another blocked host, new HUD text, a rule that needed changing) to
`conventions.md` or `VOD_TAGGING.md`.
