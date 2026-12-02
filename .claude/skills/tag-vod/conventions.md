# Tagging conventions (THE FINALS creator VODs)

Every agent that tags a VOD follows this file. It replaces the per-run briefs used before; see
`VOD_TAGGING.md` in the repo root for why each rule is the way it is.

## What gets tagged

Only **Cashout** and **Ranked Cashout** matches. Every other mode is skipped completely (Point
Break, Quick Cash, Bank It, Power Shift, Terminal Attack, Head2Head, limited-time modes such as
"Orbital Hitters", the practice range, custom games).

- **Ranked or not:** read the mode from the round/lineup card or scoreboard header.
  `KNOCKOUT ROUND 1 RANKED CASHOUT` = "Ranked Cashout". `KNOCKOUT ROUND 1 CASHOUT`,
  `FINAL ROUND CASHOUT`, or an unranked tournament = "Cashout".
- **Still unclear:** pick the best guess and put `gameMode` in `unsure`.
- Each round of a tournament (Round 1, Round 2, Final) is its own match.

## Per match

- **start:** when the match begins, i.e. the deploy just before the first spawn. Use the round
  timer (9:00 for a round, 20:00 for a final; `events.py` back-calculates it) or the first second
  the in-game HUD appears.
- **finish:** the `QUALIFIED`, `TEAM ELIMINATED`/`KNOCKED OUT` or `TOURNAMENT WINNERS` banner. If
  the VOD ends partway through, use the last gameplay second and say so in `note`.
- **map:** an app map id: `Bernal.webp`, `Fangwai City.webp`, `Fortune Stadium.webp`,
  `Las Vegas.webp` (Las Vegas Stadium), `Nozomi-Citadel.webp`, `SYS-HORIZON.webp`,
  `Skyway Stadium.webp`, `Seoul.webp`, `Galaxy Estates.webp`, `Monaco.webp`, `Kyoto.webp`.
  Read it from the intro or lineup card, not from what the map looks like.
- **match** (the loadout, for the `Start` timestamp):
  `{ gameMode, class, specialization, weapon, gadgets: [3], unsure?: [...], note? }`.
  - **Source:** the **in-match HUD** (bottom-right icons, and the item names its text shows).
    The pre-match loadout screen sometimes still shows the previous loadout.
  - **Names:** exact thefinals.wiki names, as in
    `tools/loadout-icons/{specializations,weapons,gadgets}/` (icons) and
    `tools/loadout-icons/index.json` (class per item).
  - **Class** follows from the specialization.
  - **Guesses:** if the specialization never shows by name (common for Light), infer it from the
    kit and add it to `unsure`. Same for any other field you couldn't read.
  - **Weapon change mid-match:** record the starting weapon; put the switch in `note`.
  - **note:** round and result, e.g. "Tournament 3, Final. Won (The Retros)."

## Events (`type`, `t` in seconds of the video, at most 1 decimal)

- **`spawn`:** the match start, plus every **team-wipe respawn**. The team-wipe respawn's time is
  the second the bottom bar's `TEAM RESPAWNING IN n` countdown reaches zero, not when the team
  lands. `RESPAWN AVAILABLE IN n` is a single player's death: don't tag it.
- **`vault`:** the vault object itself is on screen (or the player is right at it as it opens).
  One per distinct encounter.
  - The big yellow `VAULT` objective banner doesn't count on its own.
  - `VAULT OPENED` / `OPENED VAULT` pop-ups and the `VAULT` marker at 15 m or less are
    candidates: confirm with a frame.
- **`cashout_station`:** a cashout station itself is on screen. One per visit; a new visit after
  leaving is a new event.
  - Candidates: the `CASHOUT STARTED` / `COMPLETE` / `STOLE A CASHOUT` / `HOLD TO STEAL` pop-ups
    and the `CASHOUT` marker at 20 m or less.
  - The objective list on the right edge also says CASHOUT and isn't a sighting.
- **Optional `why`** on an event, e.g. `"seen"`, `"popup"`, `"marker 9m"`, saying how you know.
  Prefer events you confirmed by seeing the object; drop candidates you can't confirm.

## Output file

```json
{ "matches": [ { "start": 236.5, "finish": 862, "map": "Kyoto.webp",
    "match": { "gameMode": "Ranked Cashout", "class": "Heavy", "specialization": "Mesh Shield",
               "weapon": "KS-23", "gadgets": ["Dome Shield", "RPG-7", "Healing Emitter"],
               "note": "Ranked Tournament, Knockout Round 1. Qualified." },
    "events": [ { "t": 238, "type": "spawn" }, { "t": 249, "type": "vault", "why": "seen" } ] } ] }
```

Write it after every match, so nothing is lost if you're stopped.

## Tools: `.claude/skills/tag-vod/scripts/`

| Script | Use |
|---|---|
| `ocr-scan.py VIDEO FROM TO OUT.tsv` | Reads the screen as text at 1 fps (macOS Vision). About 80 s per 10 min of video. Resumable. **Start here.** |
| `events.py OCR.tsv FROM TO [--json]` | Mode cards, timer and start, team respawns, finish banners, vault/cashout candidates, loadout names. |
| `frames.py VIDEO OUT.png T1 T2 … [--crop w:h:x:y]` | Exact frames, tiled; for confirming candidates and reading the HUD. |
| `sheets.py VIDEO FROM TO PREFIX [--every S]` | Keyframe contact sheets, for a quick look at a long stretch. |

Useful crops (in 1920×1080 pixels):
- bottom-right HUD: `560:300:1360:780`
- centre: `960:540:480:270`
- bottom bar: `1920:120:0:960`

## Limits (you'll be stopped otherwise)

- **900 s with no output kills you.** Keep every command well under ~5 min, and never decode a
  whole multi-hour file in one command. `ocr-scan.py` works in 120 s chunks. Scan one match or
  about an hour per call.
- **Images use up your context.** Read the text first; look only at small crops of the
  candidates you need to confirm, plus the mode/lineup card and a HUD crop per match. Don't open
  full 1080p frames unless you have to.
- **Scratch files** go in your own directory under `/tmp/tag-vod/<vod>/`. Don't edit the app or
  `app/data/map-data.json`.
