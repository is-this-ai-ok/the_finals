---
name: short-prep
description: Prepare a Defend positioning Short for one THE FINALS Cashout Station so the positioning-short skill can build it — check the station's coverage (reviewed Defends, 3+ Diamond/Ruby creators, what's left to review in the Stations tab), scout every reviewed Defend with defend-scout agents (each player's spot, the run-in, enemy appearances), and write a draft Short idea in the app (clips, screenshots with drawings, map drawings with view cones and enemy arrows, the players card, the outro, draft lines, alternates as skipped) in the user's 010–012 storyboard order. Use when the user asks for a Short / Defend guide for a station ("build me a short for Skyway station 6"), invokes /short-prep, or says a prepared Short is complete (then compare and learn).
---

# Short prep (Defend)

The user's slow part of a Short is the storyboard: checking a station has enough footage, finding
where each player stands, and cutting the moments enemies show up. This skill does that and leaves a
**Short idea in the app** (`map-data.json` `shorts[]`), the same thing the user builds by hand in the
Shorts tab. The user looks it over and tweaks it in the app; then `positioning-short` builds the spec,
script and render from it as usual. **One station at a time** (the user's rule, 2026-12-22).

Script: `P=.claude/skills/short-prep/scripts/prep.py` (`python3 $P -h`). Run from the repo root.

## What the user's Shorts use (010 Monaco S22, 011 Kyoto S15, 012 SYS-HORIZON S7)

The idea's items, in order (the draft follows it; numbers from 010–012):

| # | Item | What the user does |
|---|---|---|
| 1 | `scene` hook | "Show <map> map and zoom into station N". say: "How do top players defend this cashout? <Map>, <Zone>." |
| 2 | location: 1–3 `clip`s (1.5–8 s) + 1–2 `shot`s | Clips from just after the enemy wipe as the player runs in (2–9 s before the Defend). A shot at a clip's end with a drawing on what to recognise it by: purple polys/rings on columns and stairs, a yellow box/ring on the station, red on open space. One line split over clip + shot ("Noticeable features … are the open space..." / "with tall columns and wide stairs."). |
| 3 | `map` where it is | The landmark or space just shown, on the map: purple box/cone, red poly; the platform's route if the station moves. say: "this is how it looks on the map. …" |
| 4 | `scene` card | "show logo and name of players in this short". say: "Let's learn from A, B and C and see how they defend." |
| 5 | `clip` card background | Any clip of the station (the end of a setup clip); text says to use it behind the card. |
| 6 | setup `clip`s, one per player (6–14 s) | 0–25 s into the Defend, getting to the spot. The first clip of a lesson says it: "Lesson one: go to the highest ledge. Commit takes the stairs to …"; the others "<Name> goes to …". |
| 7 | `map` positions + routes | Purple view cones where the players stood and looked; 2–4 enemy arrows (yellow or pink). say: "All players went to … Enemies will come from north and south. Let's see how enemies come from the south." |
| 8 | enemy `clip`s (3–10 s) | 15–45 s into a Defend, ending on the kill. say `(silent)`, text "enemy from south / show kill feed at the end". |
| 9 | `map` again | "same as the previous map but highlight the arrow coming from the north" (marks empty). say: "Now from the north." → more enemy clips. |
| 10 | outro `clip` (11–20 s) | Late in a Defend. say: "Next match in <Map>, try these two lessons. One, … Two, …. Tell me in the comments which map you struggle to defend." |
| – | alternates | Every other usable clip, `skip: true`, after the outro (6–12 per Short). |

- 2–4 players. One player's Defend usually gives the location, setup and enemy clips; the others one
  setup and one enemy clip each.
- Not used since 010: the team-wipe HUD still (008) and the "what a low-rank player would do" still.
- Lines: plain words, the player's name as the subject, ~2.5 words/s of the clip, lessons numbered.
  Names as the creators style them (positioning-short step 7).

## Steps

1. **The station and its coverage.** `python3 $P station "<Map>" <N>` prints the station (id, grid,
   zone, variant), its **reviewed** Defends (the user linked them) with creator and video, and the
   ones **left to review**: predicted here, runner-up here, or "none" near here, plus the map's
   unpredicted Defends.
   - Use only reviewed Defends. If any are left to review, tell the user the list (VOD, time, why
     it's listed) and that they review them **in the Stations tab** (not the Questions tab: the
     user's rule). The Stations tab lists only top picks: say so for runner-ups and "none"s, which
     they find in VOD Review. Ask whether to wait for their review or go on with what's reviewed.
   - Coverage: **3+ unique creators**, and only **Diamond or Ruby** players (the user, 2026-12-22;
     the scouts read the rank badge). Fewer than 3: say so, and stop unless the user says go.
   - Mixed variants (Standard Issue / High Rise...): fine for the station, but a variant that changes
     the buildings around it changes the routes; prefer clips from one layout, and say which.
2. **Scout.** One `defend-scout` agent per reviewed Defend, all in one message (≤ 7 at once: the
   proxy), each given the key, Defend start, map, station (N, id, grid, zone) and its output file
   `shorts/prep/<map>_S<N>/scout_<creator>_<start>.json`.
3. **Pick the story.** Read every report. Find what most players did (the same roof, ledge, a
   scouting direction): that's the 1–2 lessons. Group enemy appearances by direction; keep the
   2 directions with the most (and best: ends on a kill) clips. Drop creators below Diamond.
   Choose the location player (the clearest run-in), the card background, one setup clip per
   player, 1–2 enemy clips per direction, the outro (a long late clip, ideally how it ended).
   Everything else usable goes in as `skip: true` alternates.
4. **Write the plan** (`shorts/prep/<map>_S<N>/plan.json`, format in `prep.py -h`) in the table's
   order. Every item gets `text` (the point it makes, as the user writes them: "location",
   "defend position", "enemy from south\nshow kill feed at the end") and a draft `say` (the lines
   above; `(silent)` on enemy clips). Map items use `grid: true` and grid coords: the station box
   (yellow), each player's cone from `position.grid` to `position.view` (purple), enemy arrows from
   `fromGrid` to the station (yellow; the second direction's map item has no marks and says
   "same as the previous map but highlight the arrow coming from the <dir>"). Shots take the
   scout's marks (VOD px). `description`: the lessons, the players and their ranks, the directions,
   anything unsure. Title: "Defensive position at <Map> Cashout Station <N>".
5. **Build:** `python3 $P build shorts/prep/<map>_S<N>/plan.json` writes the idea (grabs each shot's
   frame into `app/data/photos/`) and a snapshot of the draft in `shorts/prep/<idea id>.draft.json`.
   To redo it: `--replace <idea id>`. The app picks the idea up within a few seconds.
6. **Tell the user** in a short message: the players (rank, Defends used), the lessons, the
   directions and how many enemy clips each, what's unsure (a guessed spot, a short Defend), and
   that it's in the Shorts tab to tweak. No render, no spec: that's positioning-short, when they ask.

## When the user says it's complete: learn

`python3 $P diff <idea id>` lists what they changed against the draft: items added, deleted, moved,
retimed (`t`/`end`), lines rewritten (`say`), texts, skips, drawings. For each change, find the reason
(watch the frames if a trim moved: what did they cut to?) and sort it:
- **a preference** (they always cut enemy clips at the kill + 1 s; they rewrite "goes to" as
  "takes"): write it into "What the user's Shorts use" or the steps, with the date and their words;
- **a scouting miss** (a wrong spot, a missed enemy, a clip starting on a menu): put it in
  `.claude/agents/defend-scout.md` as a check;
- **a one-off** (this station's story): leave it.
Tell the user what changed in the skill and agent, briefly. Keep each station's folder in
`shorts/prep/` (the scout reports are the evidence).
