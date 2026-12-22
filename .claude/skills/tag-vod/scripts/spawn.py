#!/usr/bin/env python3
"""Predicted / actual Spawn icon for each Spawn timestamp (match start, team-wipe respawns and the
creator's coin-ins), and
what the user's answers teach. The counterpart of station.py for spawns (knowledge/README.md →
"Spawns").

  spawn.py todo KEY [MAP]
  spawn.py context KEY T
  spawn.py frames KEY T [--out DIR]
  spawn.py set KEY T SPAWN --why TEXT [--runner-up N] [--at X,Y]
  spawn.py apply KEY FILE.json ...
  spawn.py report KEY
  spawn.py evidence [MAP ...] [--out DIR] [--photos]
  spawn.py coins KEY START ... [--dry-run]

KEY: a VOD in map-data.json; T: seconds or H:MM:SS (within 2 s of the Spawn).

todo: the unlinked Spawns of a VOD (or only those on MAP): time, map, variant, round, start /
  respawn, the prediction if any.
context: what the match says about a Spawn: the events from it to the next Spawn (the first
  linked Defend / station event after it, with seconds since the spawn), and every Spawn icon on
  the map with its zone and its distance (HUD metres, from station.py scale) to that station.
  The first station after a spawn is a hint, not the answer (teams don't always go to the nearest).
frames: the drop-in: T-5 to T+20 s every 2.5 s, then T+25 to T+60 every 5 s, as frames and a
  contact sheet in DIR (default /tmp/tag-vod/spawn-frames/<vod>/<HHMMSS>/).
set: write Claude's prediction on the Spawn at T: SPAWN is the number the app shows ("7" = Spawn 7
  on the map, `sp7` on stations.jpg), the icon id, or "none" (no icon fits: a new spawn, needs
  --at). Writes predicted { map, poi, runnerUp, at, why, by: 'claude', made }. Refuses a linked
  Spawn. With --at a pick far from the spot gets a "[check: ...]" line.
apply: the same for many at once: each FILE is [{"t": "0:42:14", "spawn": "7" | "none",
  "runner_up": "3", "at": [x, y], "why": "..."}, ...].
report: predicted vs actual for the VOD's linked Spawns that had a prediction, with the user's
  "How I found it" (clues, note, moments) and how far the estimated spot was.
evidence: per map, every Spawn icon (number, id, x/y, zone, how often linked) and every linked
  Spawn in any VOD (start / respawn, round, variant, actual vs predicted, the user's note and
  photos, the first station after it). Writes DIR/<Map>.md (default /tmp/tag-vod/spawn-evidence);
  --photos copies the user's photos of linked Spawns to knowledge/maps/<Map>/photos/spawns/.
coins: the creator's coin-ins in the matches starting at START (H:MM:SS): the creator died with a
  teammate still alive, `RESPAWN AVAILABLE IN n` ran to 0, the "PRESS START / CREDITS" screen, and
  they spawned alone (the user, 2026-12-21: link these to the Attack like a team respawn). OCRs
  the match (cached in /tmp/tag-vod/coin/) and adds a Spawn at the first second back in the world
  (no death screen) + 1 s, with why "coin-in" and coin { died }: the death screen's first second. A
  countdown cut short, or GETTING REVIVED under the credits prompt, is a teammate's revive (no spawn); one followed by TEAM RESPAWNING is a team
  wipe (its respawn is tagged already). Only a coin-in that starts one of an Attack's attempts is
  added (one in a Defend isn't wanted). Then run `attack.py split`: a coin-in starts a new attempt.
"""
import argparse, collections, json, math, os, shutil, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vod as vodlib  # noqa: E402
import station as st  # noqa: E402

PHOTOS = os.path.join(vodlib.ROOT, 'app', 'data', 'photos')
STATION_TAGS = ('cashout_defend', 'team_started_cashout', 'team_stole_cashout', 'cashout_complete', 'cashout_attack')
CHECK_M = 25  # an estimated spot this far (HUD metres) from the picked icon is worth a second look


def is_spawn(x):
    return not x.get('tag') and (x.get('text') or '').strip().lower() == 'spawn'


def spawn_index(data):
    """poi id -> (map, "Spawn N"), N as the app numbers unlabelled icons."""
    out = {}
    for m, mp in data['maps'].items():
        same = [p for p in mp.get('pois', []) if p['type'] == 'spawn']
        for i, p in enumerate(same):
            out[p['id']] = (m, p.get('label') or f'Spawn {i + 1}')
    return out


def matches(v):
    """[(start, [timestamps of the match, sorted])]: from each Start to its Finish."""
    ts = sorted(v.get('timestamps', []), key=lambda x: x['t'])
    out = []
    for i, x in enumerate(ts):
        if x.get('text') != 'Start':
            continue
        rest = []
        for y in ts[i + 1:]:
            if y.get('text') == 'Start':
                break
            rest.append(y)
            if y.get('text') == 'Finish':
                break
        out.append((x, rest))
    return out


def spawn_map(x, start):
    return (x.get('link') or {}).get('map') or x.get('map') or (start or {}).get('map')


def find(v, t):
    for start, rest in matches(v):
        for x in rest:
            if is_spawn(x) and abs(x['t'] - t) <= 2:
                return x, start, rest
    sys.exit(f'no Spawn at {st.hms(t)}')


def kind(x, start):
    return 'start' if abs(x['t'] - start['t']) <= 5 else 'respawn'


def first_station(data, rest, x):
    """The first event after the spawn (before the next one) linked to a Cashout Station, or None."""
    stations = st.station_index(data)
    for y in rest:
        if y['t'] <= x['t']:
            continue
        if is_spawn(y):
            return None
        l = y.get('link') or {}
        if y.get('tag') in STATION_TAGS and not l.get('child') and l.get('poi') in stations:
            return y
    return None


def cmd_todo(key, only_map):
    data = vodlib.load_data()
    v = data['vods'][key]
    spawns = spawn_index(data)
    for start, rest in matches(v):
        m = start.get('match') or {}
        for x in rest:
            mp = spawn_map(x, start)
            if not is_spawn(x) or x.get('link') or (only_map and st.map_label(mp) != only_map):
                continue
            p = x.get('predicted') or {}
            guess = spawns[p['poi']][1] if p.get('poi') in spawns else ('none' if p.get('by') else '—')
            print(f'{st.hms(x["t"])} {st.map_label(mp):<16} {m.get("variant", "?"):<20} {m.get("round", "?"):<8} '
                  f'{kind(x, start):<8} predicted {guess}')


def cmd_context(key, t):
    data = vodlib.load_data()
    v = data['vods'][key]
    x, start, rest = find(v, st.secs(t))
    m_id = spawn_map(x, start)
    mp = data['maps'][m_id]
    stations = st.station_index(data)
    spawns = spawn_index(data)
    m = start.get('match') or {}
    print(f'{st.hms(x["t"])} {st.map_label(m_id)} · {m.get("variant", "?")} · {m.get("round", "?")} · {kind(x, start)}')
    for y in rest:
        if y is x or y['t'] < x['t'] - 60 or y.get('tag') == 'enemy_appears':
            continue
        if y['t'] > x['t'] and is_spawn(y):
            print(f'  {st.hms(y["t"])} ({y["t"] - x["t"]:+.0f} s) next Spawn')
            break
        l = y.get('link') or {}
        at = f' @ {stations[l["poi"]][1]}' if l.get('poi') in stations and not l.get('child') else (
            f' @ {spawns[l["poi"]][1]}' if l.get('poi') in spawns else '')
        name = vodlib.TAGS.get(y.get('tag'), y.get('text'))
        print(f'  {st.hms(y["t"])} ({y["t"] - x["t"]:+.0f} s) {name}{at}' + (f' [{y["why"]}]' if y.get('why') else ''))
    upm = st.map_scale(data, m_id) or st.KNOWN_UPM.get(m_id, 12)
    fs = first_station(data, rest, x)
    target = None
    if fs:
        target = next(p for p in mp['pois'] if p['id'] == fs['link']['poi'])
        print(f'first station after it: {stations[target["id"]][1]} ({st.grid_xy(target)[0]:.0f}, {st.grid_xy(target)[1]:.0f}, '
              f'{st.zone_of(mp, target)}), {vodlib.TAGS[fs["tag"]]} {fs["t"] - x["t"]:+.0f} s after the spawn')
    print(f'Spawn icons ({upm:.1f} grid units per HUD metre)' + (', by distance to that station:' if target else ':'))
    icons = [p for p in mp['pois'] if p['type'] == 'spawn']
    if target:
        icons.sort(key=lambda p: math.dist(st.grid_xy(p), st.grid_xy(target)))
    for p in icons:
        gx, gy = st.grid_xy(p)
        extra = f' {math.dist((gx, gy), st.grid_xy(target)) / upm:4.0f} m' if target else ''
        var = f' variant {p["variant"]}' if p.get('variant') else ''
        print(f'  {spawns[p["id"]][1]:<10} sp{spawns[p["id"]][1].split()[-1]:<3} ({gx:4.0f}, {gy:4.0f}) {st.zone_of(mp, p):<14}{extra}{var}')


def cmd_frames(key, t, out):
    t = st.secs(t)
    video = st.video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    out = out or os.path.join('/tmp/tag-vod/spawn-frames', key.split('.')[0], st.hms(t).replace(':', ''))
    os.makedirs(out, exist_ok=True)
    offsets = [o / 2 for o in range(-10, 41, 5)] + list(range(25, 61, 5))
    times = [t + o for o in offsets if t + o >= 0]
    for i, x in enumerate(times):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.2f}', '-i', video, '-frames:v', '1', '-vf', 'scale=960:-2',
                        '-q:v', '4', os.path.join(out, f'{i:02d}_{st.hms(x).replace(":", "")}.jpg')], check=False)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', os.path.join(out, '[0-9][0-9]_*.jpg'),
                    '-vf', 'scale=400:-2,tile=5x4', '-frames:v', '1', os.path.join(out, 'sheet.jpg')], check=False)
    print(out)
    print('sheet.jpg, left to right, top to bottom: ' + ' '.join(f'{o:+g}' for o in offsets if t + o >= 0) + ' s')


def cmd_set(key, t, spawn, why, data=None, runner_up=None, at=None):
    write = data is None
    data = data or vodlib.load_data()
    v = data['vods'][key]
    x, start, _ = find(v, st.secs(t))
    if x.get('link'):
        sys.exit('that Spawn is linked already: its prediction stays as it was')
    m_id = spawn_map(x, start)
    spawns = spawn_index(data)
    on_map = {n.split()[-1]: pid for pid, (m, n) in spawns.items() if m == m_id}

    def resolve(s):
        s = str(s).strip().lower().removeprefix('sp').removeprefix('spawn').strip()
        pid = s if s in spawns else on_map.get(s)
        if not pid or spawns[pid][0] != m_id:
            sys.exit(f'no Spawn {s} on {st.map_label(m_id)}')
        return pid

    none = str(spawn).strip().lower() in ('none', '')
    poi = None if none else resolve(spawn)
    runner = resolve(runner_up) if runner_up not in (None, '', 'none') else None
    xy = st.parse_xy(at)
    if none and not xy:
        sys.exit('"none" needs the estimated spot (--at X,Y / "at"): the app draws it')
    if xy and poi:
        upm = st.map_scale(data, m_id) or st.KNOWN_UPM.get(m_id, 12)
        icons = [p for p in data['maps'][m_id]['pois'] if p['type'] == 'spawn']
        near = min(icons, key=lambda p: math.dist(st.grid_xy(p), xy))
        pick_m = math.dist(st.grid_xy(next(p for p in icons if p['id'] == poi)), xy) / upm
        if pick_m > CHECK_M:
            why += (f' [check: the pick is ~{pick_m:.0f} m from the estimated spot; nearest icon '
                    f'{spawns[near["id"]][1]} ~{math.dist(st.grid_xy(near), xy) / upm:.0f} m]')
    x['predicted'] = {'map': m_id, 'poi': poi, 'why': why, 'by': 'claude', 'made': int(time.time() * 1000)}
    if runner:
        x['predicted']['runnerUp'] = runner
    if xy:
        x['predicted']['at'] = {'x': round(xy[0]), 'y': round(xy[1])}
    if write:
        vodlib.write_data(data)
    print(f'{st.hms(x["t"])} {st.map_label(m_id)} -> {spawns[poi][1] if poi else "none (new spawn?)"}'
          + (f', runner-up {spawns[runner][1]}' if runner else '') + (f', at {xy}' if xy else ''))


def cmd_apply(key, files):
    data = vodlib.load_data()
    n = 0
    for f in files:
        for x in json.load(open(f)):
            try:
                cmd_set(key, x['t'], x.get('spawn', 'none'), x['why'], data, x.get('runner_up'), x.get('at'))
                n += 1
            except SystemExit as e:
                print(f'{x["t"]}: skipped ({e})')
    vodlib.write_data(data)
    print(f'{n} predictions written')


def verdict(data, x):
    """'right' / 'runner-up' / 'wrong' / 'new: right' / 'new: wrong', and metres from `at` to the actual icon."""
    p, l = x.get('predicted') or {}, x['link']
    mp = data['maps'].get(l['map']) or {}
    actual = next((q for q in mp.get('pois', []) if q['id'] == l.get('poi')), None)
    off = None
    if actual and p.get('at'):
        off = math.dist(st.grid_xy(actual), (p['at']['x'], p['at']['y'])) / (st.map_scale(data, l['map']) or st.KNOWN_UPM.get(l['map'], 12))
    if p.get('poi'):
        res = 'right' if p['poi'] == l.get('poi') else 'runner-up' if p.get('runnerUp') == l.get('poi') else 'wrong'
    else:
        res = 'new: right' if int(l['poi'][:8], 36) > (p.get('made') or 0) else 'new: wrong (an existing icon)'
    return res, off


def cmd_report(key):
    data = vodlib.load_data()
    v = data['vods'][key]
    spawns = spawn_index(data)
    tally = collections.Counter()
    for start, rest in matches(v):
        for x in rest:
            if not is_spawn(x) or not x.get('link') or (x.get('predicted') or {}).get('by') != 'claude':
                continue
            p = x['predicted']
            res, off = verdict(data, x)
            tally[res.split(':')[0] if res.startswith('new') else res] += 1
            tally['total'] += 1
            h = x.get('howFound') or {}
            print(f'{st.hms(x["t"])} {st.map_label(x["link"]["map"])} {kind(x, start)}: predicted '
                  f'{spawns.get(p.get("poi"), (0, "none"))[1]}, actual {spawns.get(x["link"]["poi"], (0, "?"))[1]} → {res}'
                  + (f', spot ✕ {off:.0f} m off' if off is not None else ''))
            if h.get('clues'):
                print('  clues: ' + ', '.join(h['clues']))
            if h.get('note'):
                print('  note: ' + h['note'].replace('\n', '\n        '))
            for m in h.get('moments', []):
                print(f'  clue moment {st.hms(m)} ({m - x["t"]:+.0f} s)')
    print(dict(tally))


def cmd_evidence(maps, out, photos):
    data = vodlib.load_data()
    spawns = spawn_index(data)
    stations = st.station_index(data)
    os.makedirs(out, exist_ok=True)
    by_map = collections.defaultdict(list)
    for key, v in (data.get('vods') or {}).items():
        for start, rest in matches(v):
            for x in rest:
                l = x.get('link') or {}
                if is_spawn(x) and l.get('poi') in spawns:
                    by_map[l['map']].append((key, v, start, rest, x))
    for m_id, mp in sorted(data['maps'].items()):
        name = st.map_label(m_id)
        if maps and name not in maps:
            continue
        items = by_map.get(m_id, [])
        pois = {p['id']: p for p in mp['pois']}
        upm = st.map_scale(data, m_id) or st.KNOWN_UPM.get(m_id, 12)
        count = collections.Counter(it[4]['link']['poi'] for it in items)
        lines = [f'# Spawn evidence: {name}', '', f'Grid x/y as the app shows them (SW = 0, 0). {upm:.1f} grid units per HUD metre.', '',
                 '## Spawn icons', '', '| Spawn | id | x, y | zone | variant | Spawns linked | photos on the icon |', '|---|---|---|---|---|---|---|']
        for pid, (pm, label) in spawns.items():
            if pm != m_id:
                continue
            p = pois[pid]
            g = p['gridPos']
            lines.append(f'| sp{label.split()[-1]} | `{pid}` | {g["x"]:.0f}, {g["y"]:.0f} | {st.zone_of(mp, p)} | {p.get("variant", "")} '
                         f'| {count[pid]} | {", ".join(p.get("photos") or [])} |')
        lines += ['', '## Linked Spawns', '']
        for key, v, start, rest, x in sorted(items, key=lambda it: (it[0], it[4]['t'])):
            m = start.get('match') or {}
            actual = pois.get(x['link']['poi'])
            ag = st.grid_xy(actual)
            lines.append(f'### {v.get("creator") or key} {st.hms(x["t"])} · {kind(x, start)} · {m.get("variant", "variant ?")} · '
                         f'{m.get("round", "")} · actual **sp{spawns[actual["id"]][1].split()[-1]}** ({ag[0]:.0f}, {ag[1]:.0f}, {st.zone_of(mp, actual)})')
            lines.append(f'- VOD `{key}`')
            p = x.get('predicted') or {}
            if p.get('by') == 'claude':
                res, off = verdict(data, x)
                lines.append(f'- predicted {spawns.get(p.get("poi"), (0, "none"))[1]} → {res}'
                             + (f' (spot ✕ {off:.0f} m off)' if off is not None else '') + f'; why: {p.get("why", "")}')
            h = x.get('howFound') or {}
            if h.get('clues'):
                lines.append('- clues ticked: ' + ', '.join(h['clues']))
            if h.get('note'):
                lines.append('- note: ' + h['note'].replace('\n', '\n  '))
            for f in x.get('photos') or []:
                ph = f'maps/{name}/photos/spawns/{f}'
                lines.append(f'- your photo: `{ph}`')
                if photos and os.path.exists(os.path.join(PHOTOS, f)):
                    dest = os.path.join(st.KNOWLEDGE, ph)
                    os.makedirs(os.path.dirname(dest), exist_ok=True)
                    if not os.path.exists(dest):
                        shutil.copy(os.path.join(PHOTOS, f), dest)
            fs = first_station(data, rest, x)
            if fs:
                sp = next(q for q in mp['pois'] if q['id'] == fs['link']['poi'])
                lines.append(f'- first station after it: {stations[sp["id"]][1]} ({st.zone_of(mp, sp)}), {vodlib.TAGS[fs["tag"]]} '
                             f'{fs["t"] - x["t"]:+.0f} s later, {math.dist(ag, st.grid_xy(sp)) / upm:.0f} m from the spawn')
            lines.append('')
        path = os.path.join(out, name + '.md')
        open(path, 'w').write('\n'.join(lines))
        print(f'{path}: {len(items)} linked Spawns')


COIN_DIR = '/tmp/tag-vod/coin'


def coin_ins(tsv, lo, hi):
    """[(died, coin-in, how)] from an ocr-scan TSV of one match; how is 'coin-in', 'revived' or 'team wipe'."""
    import re
    rows = collections.defaultdict(list)
    for line in open(tsv):
        t, x, y, w, h, text = line.rstrip('\n').split('\t', 5)
        if lo <= float(t) <= hi:
            rows[float(t)].append((float(x), float(y), text))
    solo, team, dead, revive, prompt = [], [], set(), set(), set()
    for t, boxes in rows.items():
        for x, y, text in boxes:
            # "AVAILABLE IN" alone: a controller overlay can hide the rest and the digits (aztract).
            m = re.search(r'AVAILABLE IN\s*(\d+)?', text)
            if m and y > 0.85 and 'TEAM' not in text:
                solo.append((t, int(m.group(1)) if m.group(1) else None))
            if 'TEAM RESPAWNING' in text:
                team.append(t)
            if 'GETTING REVIVED' in text:
                revive.add(t)
            if re.search(r'PRESS START|CREDITS', text) or (y > 0.9 and 0.25 < x < 0.6 and re.search(r'\bRespawn$', text)):
                prompt.add(t)
            # The death screen: its banner, the countdown, the credits prompt. ("Respawn Credit!" at
            # the left is a teammate's comms line, not ours.)
            if (re.search(r'ELIMINATED BY|AVAILABLE IN|PRESS START|CREDITS', text)
                    or (y > 0.9 and x > 0.25 and re.search(r'\bRespawn$', text))
                    or (y > 0.9 and x > 0.85 and re.search(r'PREV|NEXT', text))):  # the spectator bar
                dead.add(t)
    out, run = [], []
    for t, n in sorted(solo) + [(math.inf, 0)]:
        if run and t - run[-1][0] > 3:
            t0, t1 = run[0][0], run[-1][0]
            read = [(t, n) for t, n in run if n is not None]
            # What's left at the last reading, from the last one with digits (none read: unknown).
            n1 = max(read[-1][1] - (t1 - read[-1][0]), 0) if read else None
            zero = t1 + n1 if n1 is not None else t1 + 1
            died = min((d for d in dead if t0 - 6 <= d <= t0), default=t0)
            if any(t0 - 2 <= w <= zero + 20 for w in team):
                out.append((died, None, 'team wipe'))
            # Cut short with no credits prompt after it: a teammate's revive. (The countdown's last
            # seconds can go unread under other text: lamp 0:18:15 read to 6, then the prompt.)
            elif (n1 is None or n1 > 2) and not any(t1 < p <= zero + 3 for p in prompt):
                out.append((died, None, 'revived'))
            else:
                # Back in the world: the first second from the countdown's 0 with no death screen.
                # Three clear seconds in a row: the scoreboard (Tab) can hide the death screen for 2–3 s
                # (carnifex 2:43:16 / 2:43:19 Seoul, 2026-12-21).
                back = next((s for s in range(int(zero), int(zero) + 60)
                             if all(u not in dead and u in rows for u in (s, s + 1, s + 2))), None)
                if back is None:
                    out.append((died, None, 'no coin-in seen'))
                # GETTING REVIVED under the credits prompt: a teammate picked us up after all (Kyoto
                # carnifex 0:19:18, 2026-12-21).
                elif any(back - 6 <= r <= back for r in revive):
                    out.append((died, None, 'revived after the countdown'))
                else:
                    # The OCR frame is ~1 s early: the landing (the user's moment, Appoh 6:18:22) is the next second.
                    out.append((died, back + 1, 'coin-in'))
            run = []
        run.append((t, n))
    # One death read as two countdowns (a few readings lost): the same coin-in once, with the first death.
    seen, uniq = set(), []
    for died, back, how in out:
        if back is not None and back in seen:
            continue
        seen.add(back)
        uniq.append((died, back, how))
    return uniq


def cmd_coins(key, starts, dry):
    data = vodlib.load_data()
    v = data['vods'][key]
    video = st.video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    import attack
    new_id = vodlib.id_maker()
    os.makedirs(COIN_DIR, exist_ok=True)
    n = 0
    for start, rest in matches(v):
        if not any(abs(start['t'] - st.secs(s)) <= 2 for s in starts):
            continue
        fin = next((x['t'] for x in rest if x.get('text') == 'Finish'), rest[-1]['t'] if rest else start['t'])
        tsv = os.path.join(COIN_DIR, f'{key.split(".")[0]}_{int(start["t"])}.tsv')
        subprocess.run([sys.executable, os.path.join(HERE, 'ocr-scan.py'), video, str(int(start['t']) - 5),
                        str(int(fin) + 5), tsv], check=True, stdout=subprocess.DEVNULL)
        print(f'match {st.hms(start["t"])}–{st.hms(fin)} {st.map_label(start.get("map"))}:')
        for died, back, how in coin_ins(tsv, start['t'], fin):
            if back is None:
                print(f'  died {st.hms(died)}: {how}')
                continue
            near = next((x for x in v['timestamps'] if is_spawn(x) and abs(x['t'] - back) <= 3), None)
            if near:
                print(f'  died {st.hms(died)}, coin-in {st.hms(back)}: Spawn {st.hms(near["t"])} there already')
                continue
            x = {'id': new_id(), 't': float(back), 'text': 'Spawn', 'pending': 'spawn',
                 'map': start.get('map'), 'why': 'coin-in', 'coin': {'died': float(died)}}
            ts = sorted(v['timestamps'] + [x], key=lambda y: y['t'])
            if not any(p[2] is x for a in ts if a.get('tag') == 'cashout_attack' and not attack.not_attack(a)
                       for p in attack.attempts(ts, a)):
                print(f'  died {st.hms(died)}, coin-in {st.hms(back)}: no Attack starts from it, skipped')
                continue
            v['timestamps'].append(x)
            n += 1
            print(f'  died {st.hms(died)}, coin-in {st.hms(back)}: Spawn added')
    print(f'{n} coin-in Spawns added' + (' (dry run, nothing written)' if dry else ''))
    if n and not dry:
        vodlib.write_data(data)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=('todo', 'context', 'frames', 'set', 'apply', 'report', 'evidence', 'coins'))
    ap.add_argument('key', nargs='*')
    ap.add_argument('--why')
    ap.add_argument('--runner-up')
    ap.add_argument('--at')
    ap.add_argument('--out')
    ap.add_argument('--photos', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    if a.cmd == 'coins':
        return cmd_coins(a.key[0], a.key[1:], a.dry_run)
    if a.cmd == 'evidence':
        return cmd_evidence(a.key, a.out or '/tmp/tag-vod/spawn-evidence', a.photos)
    if a.cmd == 'todo':
        return cmd_todo(a.key[0], a.key[1] if len(a.key) > 1 else None)
    if a.cmd == 'context':
        return cmd_context(a.key[0], a.key[1])
    if a.cmd == 'frames':
        return cmd_frames(a.key[0], a.key[1], a.out)
    if a.cmd == 'set':
        if len(a.key) != 3 or not a.why:
            sys.exit('set KEY T SPAWN --why TEXT')
        return cmd_set(a.key[0], a.key[1], a.key[2], a.why, runner_up=a.runner_up, at=a.at)
    if a.cmd == 'apply':
        return cmd_apply(a.key[0], a.key[1:])
    return cmd_report(a.key[0])


if __name__ == '__main__':
    main()
