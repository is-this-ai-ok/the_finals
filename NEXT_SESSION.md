# Next session: where batch 4 stopped (2026-12-21)

Uncommitted handoff note. Delete it once the work below is done.

## Done this session

- **3 new links** in `screen_recording/twitch_youtube_links.csv` (rows 14–16) were downloaded, mapped,
  tagged, combined (no errors) and merged into `app/data/map-data.json`. Then `vod.py variants` and
  `attack.py split` were run. Copies are in `vod_review/<key>.tags.json`.

  | VOD key | Creator | Matches | Defends |
  |---|---|---|---|
  | `2026-12-19_twitch_2963423345.mp4` | splashhh006 (new logo) | 24 (20 Cashout, 4 Ranked) | 59 |
  | `2026-12-19_twitch_2963350704.mp4` | mrllamacr (new logo) | 22 Ranked | 64 |
  | `2026-12-16_twitch_2959963210.mp4` | aztracttv | 37 Ranked | 97 |

- **Defend station predictions** (the user asked for all 3 VODs, no review gate):
  - aztracttv: **all 37 matches / 97 Defends applied**.
  - splashhh006: **7 of 23 matches / 15 of 59 Defends applied**.
  - mrllamacr: **not started (0 of 22 / 0 of 64)**.
- I stopped every running predictor when this note was written. None of them had written a file, so
  nothing is half-done.
- `conventions.md`: added the `"Abandoned"` result for a creator who leaves mid-match
  (splashhh006 T1R1, Bernal 0:05:52; `combine` warns about it, which is fine).

## To do next

### 1. Finish the Defend predictions (splashhh006, then mrllamacr)

The queues are `vod_review/station-predictions/queue-2026-12-21-{splashhh006,mrllamacr}.json`.
An entry is done when its `out` file exists. Every applied match has its `out` file; none of the
others do.

```sh
# what's left
python3 - <<'EOF'
import json,os
for cr in ['splashhh006','mrllamacr']:
    q=json.load(open(f'vod_review/station-predictions/queue-2026-12-21-{cr}.json'))
    left=[e for e in q if not os.path.exists(e['out'])]
    print(cr,len(left),'left'); [print(' ',json.dumps(e)) for e in left]
EOF
```

- **Agents:** one `station-predictor` agent per entry, at most **6 at a time**. With 7, an agent hit
  an ACC proxy timeout.
- **Prompt:** give it the VOD key, map, variant, round (and mode), match Start, Defend start times
  and the output file, plus "Don't run station.py apply; the main session does that."
- **Stream notes for the prompt:**
  - **splashhh006:** a facecam sits top-right and a stream banner covers parts of the HUD. Some
    frames are facecam-only. The video is heavily compressed, so marker digits are often blurred.
    The compass is faint and best cropped from the top centre of the 1080p frame.
  - **mrllamacr:** a browser party game covers the screen at times (e.g. ~2150–2385 s, ~4500–4576 s,
    6760–8200 s), and a performance overlay covers the kill feed in T7R1.
- **When each one finishes:**
  `python3 .claude/skills/tag-vod/scripts/station.py apply <KEY> <out file>`
- **splashhh006 left (16):** Kyoto T5R2 (7232), Fortune T6R1 (8650), Monaco T7R1 (9427),
  SYS-HORIZON T8R1/R2/F (10282, 11001, 11659), Las Vegas T9 (12931, 13599, 14275),
  Monaco T10R1, SYS-HORIZON T11R1/R2, Bernal T12R1/R2/F. Monaco T3R2 (4338) is also not done:
  its agent never reported back, so it's still in the queue.
- **After all of them:** update the CSV status for the 3 rows ("all N Defends predicted"), the
  "Batch 4" section of `screen_recording/twitch_youtube_links_progress.md`, and the memory file
  `tag-vod-batch-2026-12-21.md`.

### 2. Questions for the user (add to `app/data/questions.json`, with `points` and timestamps)

The predictors raised these (details are in each `vod_review/station-predictions/*.notes.md`):
- **Kyoto, a Cliffside station with no icon:** aztracttv 5:55:32 was predicted "none" near
  (1150, 900), a bamboo walkway by the red two-tier pagoda. splashhh006 1:58:59
  (`ya_2963423345_6552`) was a steal at a red tiered tower in Cliffside, put at S5 only as the
  nearest icon (it's ~70 m off).
- **Kyoto, splashhh006 1:56:12:** S8 or S3, or a ground station under S15 (a Moving Platforms icon)
  near (815, 485)?
- **SYS-HORIZON, `map.md`/`stations.jpg` are missing S18** (3158, 2542, Work Space, linked 5×) **and
  S19** (1434, 4037, Campus, linked 2×). Add their rows and redraw `stations.jpg`.
- **SYS-HORIZON, look-alike pairs** to check first: S2 vs S9 (Library south corridors) and S7 vs S18
  (Work Space).
- **Fortune Stadium, a possible second jump pad** on Sector 5's north edge: the pad readings for
  aztracttv 6:49:03 and uni_ 3:10:27 don't fit S2/S9 from the user's pad spot (1906, 3632).
- **Fortune Stadium, aztracttv 3:30:53:** the bearing points at east Sector 2, which has no icon.
- **Las Vegas, aztracttv 0:08:17 / 0:09:07:** S21, or the Parking garage S5 (both answers move
  together).
- **Bernal, aztracttv 7:19:51:** S20 only fits at ~10.5 u/m (the script says 13.1, `map.md` ~12).
- **Bernal, aztracttv 3:03:18:** S22 (bell tower) in Standard Issue. It was only known from
  Suspended Structures before.

### 3. Not done for these 3 VODs (only if the user asks)

- **Attack and Spawn predictions:** `attack.py chain` and the attack-predictor. The user only asked
  for stations.
- **`spawn.py coins`** for coin-in spawns.
- **Enemy Appears:** still paused.

### 4. From before this session

The attack batch for maps with fewer than 20 reviewed Attacks (36 matches, plan in
`/tmp/tag-vod/plan.json`, see the memory file `attack-predictions.md`) wasn't touched this session.
Ask the user whether it's still wanted.

## Uncommitted changes

The batch 4 work hasn't been committed: `app/data/map-data.json`, the CSV, the progress file,
`conventions.md`, the new `vod_review/*.tags.json` and logos, and the
`vod_review/station-predictions/*` files. The working tree also had other edits before this
session (see `git status`). Commit only when the user asks.
