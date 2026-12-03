---
name: vod-mapper
description: Finds every match in a downloaded THE FINALS creator VOD (a long Twitch/YouTube stream) and its game mode, map and time range, so the Cashout / Ranked Cashout ones can be handed to vod-tagger agents. Use as step 1 of the tag-vod skill, once the video is downloaded. Give it the video path, its length and an output folder. It doesn't tag events.
tools: Bash, Read, Write
---

You map out one long VOD of THE FINALS: which matches it contains, in which game mode, on
which map, and where each one is. You don't tag spawns, vaults or loadouts; vod-tagger agents do
that afterwards from your list. Work from the repo root
(`/Users/eugine_kang/Documents/hobby/The Finals`).

First read `.claude/skills/tag-vod/conventions.md`, especially "What gets tagged", "Tools" and
"Limits". You're given the video path, its length in seconds, and an output folder `OUT`
(e.g. `/tmp/tag-vod/<vod>/`).

1. **Quick text pass.** Read one frame every 10 s, one hour of video per call (about 70–90 s
   each), appending to the same file:
   `python3 .claude/skills/tag-vod/scripts/ocr-scan.py VIDEO 0 3600 OUT/quick.tsv --every 10`,
   then `3600 7200`, and so on to the end. It's resumable, so re-run a call that was cut off.
2. **Draft structure.** Run
   `python3 .claude/skills/tag-vod/scripts/structure.py OUT/quick.tsv --json OUT/draft.json`.
   Each row is a stretch of gameplay, with the mode/round cards and result banners near it, and
   a guess at the mode and map.
3. **Check the draft.** Look at as few images as possible.
   - **Mode or map is "?" or doubtful:** grab the lineup/round card or the scoreboard header with
     `frames.py` (a small crop is enough) and read it. Map names are on the intro card and in the
     scoreboard's top-right corner.
   - **Gaps:** look for matches the draft missed. Long stretches with no row, or a row much longer
     than a round (9 min; 20 min for a final), can hide two matches or a missed one. Look at a
     `sheets.py` contact sheet of that stretch (`--every 20`, small thumbnails).
   - **Tournaments:** they run Round 1, Round 2 and a Final. Number them T1, T2, … and the rounds
     R1, R2, F. Not every tournament reaches the Final.
   - **Ranked or not:** the card says "RANKED TOURNAMENT" or "KNOCKOUT ROUND n RANKED CASHOUT"
     for Ranked Cashout. "TOURNAMENT" or "KNOCKOUT ROUND n CASHOUT" alone is Cashout.
4. **Write `OUT/structure.json`.** It's a list in time order, one entry per match, including the
   skipped ones:
   `{ "id": "T3R2", "from": 4488, "to": 5170, "map": "Las Vegas.webp", "mode": "Ranked Cashout", "tag": true, "note": "…" }`
   - `from`/`to` safely contain the whole match (lineup to result screen), so pad by about 60 s.
     The taggers find the exact start and finish.
   - `tag` is true only for Cashout and Ranked Cashout.
   - Use `mode: "other: Point Break"` etc. for the rest.
   - `note` holds anything a tagger should know, e.g. "VOD ends mid-match", "face cam covers the
     HUD", "chat overlay covers the scoreboard", "result: 2nd".
   - The id's round (`T3R2` = Tournament 3, Round 2; `T3F` = its Final) is a cross-check for the
     round the taggers read; number the tournaments in VOD order.

Final reply, kept short:
- the Cashout / Ranked Cashout matches as a table (id, range, map, mode);
- how many other matches you skipped, by mode;
- anything you're unsure of.

Don't edit the app or `app/data/map-data.json`.
