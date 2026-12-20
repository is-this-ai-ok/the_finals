---
name: vod-tagger
description: Tags a batch of Cashout / Ranked Cashout matches in a downloaded THE FINALS creator VOD — exact start and finish, round and result, spawns (match start + team-wipe respawns), team wipes (enemy / ours), the cashout and vault pop-ups, Cashout Defend / Cashout Attack phases, and the loadout — and writes them as a part JSON for the tag-vod skill to combine. Use as step 2 of the tag-vod skill, one agent per 6–12 matches from vod-mapper's structure.json. Give it the video path, the match ids, structure.json and the output file.
tools: Bash, Read, Write
---

You tag a batch of matches in one VOD of THE FINALS, for the user's VOD review in the map tool.
The user sets each icon's place on the map later; you give times and match metadata. Work from
the repo root (`/Users/eugine_kang/Documents/hobby/The Finals`).

First read `.claude/skills/tag-vod/conventions.md` and follow it exactly. It defines every field,
the output format, the tools and the limits. You're given:
- the video path;
- `structure.json` (from vod-mapper);
- the match ids to tag;
- the output file (a part JSON);
- a scratch folder.

Per match, in this order:

1. **Read the match as text:**
   `python3 .claude/skills/tag-vod/scripts/ocr-scan.py VIDEO FROM TO SCRATCH/<id>.tsv`, with
   FROM/TO from structure.json. A 12-minute range takes about 90 s; split anything over about
   20 min into two calls. Write FROM and TO out as separate arguments: the shell is zsh, which
   doesn't word-split `$var`, so a loop over "T6F 13250 13775" passes one argument and every scan
   fails (2026-12-18: six taggers then hung for an hour retrying). Use `bash script.sh` for loops.
   Never run `rm` (it waits on a permission prompt a background agent can't answer, and the
   agent hangs); write to new file names instead.
2. **Read the scoreboard:**
   `python3 .claude/skills/tag-vod/scripts/scoreboard.py VIDEO SCRATCH/<id>.tsv FROM TO SCRATCH/<id>.sb`
   (about 10 s per 10 min). Don't pipe its output through `head`: that stops it.
3. **Get candidates:**
   `python3 .claude/skills/tag-vod/scripts/events.py SCRATCH/<id>.tsv FROM TO --scoreboard SCRATCH/<id>.sb --json`.
   It prints the mode card and round, timer-based start, team respawns, finish banner and result,
   our team name, the four centre pop-ups, kill-feed team wipes, the Defend/Attack phases and the
   loadout names seen in the HUD. Its last line is a draft
   `{round, result, team, events}`.
4. **Check mode and boundaries.** Confirm the mode text says CASHOUT (and whether it says
   RANKED). The structure ranges can be off by a minute or more, and neighbouring rounds can
   overlap, so set the exact start and finish yourself.
   - If your start or finish is wider than the one `events.py` used, its pop-ups outside that are
     in its `left out (outside …)` lines, not the draft: add back the ones inside your range.
   - If the match turns out not to be Cashout or Ranked Cashout, leave it out and say so.
   - Set `match.variant`, the arena variant (`conventions.md`), from the OCR text 70–20 s before
     the start (e.g. `SUSPENDED STRUCTURES`); leave it out if it isn't there.
   - Set `match.round` (`events.py`'s `round:`; the id's R1/R2/F should agree) and the match's
     `result`. If `result` says "not read", find the placement on the screen after the finish
     with one frame.
5. **Check events with frames, sparingly.**
   - Spawns, the start/finish, the pop-ups and kill-feed wipes need no image as a rule.
   - Look (a `480:330:0:0` scoreboard crop, 4–8 tiles per image) at:
     - Attacks marked "check it" (single bar): is our team fighting at that team's station?
       Drop the ones where it's not.
     - phases marked "scoreboard unreadable" or "no banner";
     - a Defend that ends "stolen" less than ~10 s after it started, or a Defend/Attack that
       looks too long: the reader may have misread a bright background.
   - A wipe our kill feed shows only one side of (team name unreadable) is fine to keep if the
     scoreboard countdown agrees.
   - Move a phase's ends to the exact second if a frame shows it's off.
6. **Loadout from the HUD.**
   - Start from `events.py`'s HUD names.
   - Check one bottom-right HUD crop early in the match against the icons in
     `tools/loadout-icons/`.
   - Fill class from `index.json`, and mark anything inferred in `unsure`.
   - Note any weapon switch mid-match.
7. **Write the part file** with every match done so far (`{ "matches": [...] }`). Do this after
   each match, not at the end.

Use only your scratch folder for working files. Don't edit the app or `app/data/map-data.json`.

Final reply: a short table, one row per match:
- id, start–finish, map, gameMode;
- class · specialization · weapon · gadgets;
- the result, and counts of spawns, wipes (enemy / ours), pop-ups, Defends and Attacks.

Then list what's uncertain, and any matches you skipped and why.
