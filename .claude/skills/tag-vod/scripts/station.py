#!/usr/bin/env python3
"""Predicted / actual Cashout Station for each Cashout Defend, and what the user's answers teach.

  station.py predict KEY [--dry-run] [--k 3]
  station.py report KEY [--frames DIR]
  station.py evidence [MAP ...] [--out DIR] [--photos]
  station.py todo KEY
  station.py frames KEY T [--out DIR]
  station.py set KEY T STATION --why TEXT [--runner-up N] [--at X,Y]
  station.py apply KEY FILE.json ...
  station.py scale [MAP ...]
  station.py stale [MAP ...]

KEY: a VOD in map-data.json (e.g. 2026-12-03_twitch_2948315636.mp4), its video in vod_review/.

predict: one guess per Cashout Defend that isn't linked yet, written as
  predicted: { map, poi, why }     (poi null: no guess, and `why` says why not)
  - The same cashout's other events (vod.py's chains) linked to a station: that station.
  - Otherwise by look: Vision feature prints (fprint.swift) of the Defend's first ~18 s against
    frames at every station event the user has linked on that map (any VOD with a local video,
    this one included). Each station scores the mean of its K nearest reference frames to any
    query frame; the lowest wins. Weak: right first about 1 time in 3 on Fangwai, and a station
    nobody has linked can never come out.
  A linked Defend's prediction is never changed (it's what the user was shown); an unlinked one's
  is replaced on every run. Nothing else is touched.

report: predicted vs actual for the linked Defends, the clues the user ticked in "How I found it",
their notes, and their clue moments. --frames DIR saves a full frame of every clue moment
(DIR/<t>_<station>.jpg) to see what the user saw.

evidence: what the user's answers say, per map, for building the knowledge (knowledge/README.md):
every Cashout Station (id, number, grid x/y, zone, variant) and every linked Defend in any VOD
(variant, actual vs predicted, clues, note, clue moments, and the match events around it: the
spawn before it, the cashout pop-ups, wipes, how it ended). Writes DIR/<Map>.md (default
/tmp/tag-vod/evidence); --photos also saves each clue moment's frame as a reference photo in
knowledge/maps/<Map>/photos/<vod>_<HHMMSS>.jpg.

The reasoning stage (knowledge/README.md): predict's guess by look is only one clue; Claude
reads the knowledge for the map and variant, looks at the frames and decides.
  todo: the unlinked Defends of a VOD: time, map, variant, round, the guess by look, the chain.
  frames: the Defend's approach and first seconds (T-40 to T+30 s, every 5 s) as frames and a
    contact sheet in DIR (default /tmp/tag-vod/station-frames/<vod>/<HHMMSS>/).
  set: write Claude's prediction on the Defend at T (seconds or H:MM:SS): STATION is the number
    the app shows ("14" = Cashout Station 14 on the Defend's map), the icon id, or "none" (no icon
    fits: a new station); --why says what it's based on (zone, landmark, the knowledge entry) and
    how sure; --runner-up the second choice; --at the station's estimated grid x,y. With --at the
    nearest icon is checked: a pick far from the spot, or "none" with an icon right there, gets a
    "[check: ...]" line in the why. Writes predicted { map, poi, runnerUp, at, why, by, made }.
    Refuses a linked Defend.
  apply: the same for many at once, from agents that can't write map-data.json at the same time:
    each FILE is [{"t": "1:55:59", "station": "21" | "none", "runner_up": "9", "at": [x, y],
    "player": {...}, "why": "..."}, ...] (runner_up, at and player optional).
  stale: unlinked Defends whose prediction is out of date: a "none" with an icon added since it
    was made within ~35 m of its estimated spot, or a pick with a newer icon nearer the spot than
    the pick. Run it before the user reviews old predictions, and re-predict what it lists.
  scale: grid units per HUD metre on each map, from the user's distanceRefs (app's Measure tool)
    and from their answers: the position in a Defend's note ("x 3926, y 1898") against the marker
    distances OCR reads in the clue photo, taking the reading that fits the linked station.

Feature prints and reference frames are cached in ~/.cache/tag-vod/station/.
"""
import argparse, collections, concurrent.futures, json, math, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vod as vodlib  # noqa: E402

CACHE = os.path.expanduser('~/.cache/tag-vod')
FPRINT = os.path.join(CACHE, 'fprint')
FRAMES = os.path.join(CACHE, 'station')
CROP = 'crop=960:620:560:100,scale=480:-2'  # the middle of the screen, clear of the HUD
QUERY = range(0, 20, 2)  # seconds into the Defend
# Where a linked event's frames are taken: before a complete (it's over at the banner), during
# a Defend, just after a start / steal. Attacks and wipes can be away from the station.
REF_OFFSETS = {'cashout_complete': (-6, -4, -2), 'cashout_defend': tuple(QUERY)}
REF_SKIP = ('cashout_attack', 'team_wipe_enemy', 'team_wipe_ours', 'enemy_appears')


def fmt(s):
    return f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'


def fprint_bin():
    src = os.path.join(HERE, 'fprint.swift')
    if not os.path.exists(FPRINT) or os.path.getmtime(FPRINT) < os.path.getmtime(src):
        os.makedirs(CACHE, exist_ok=True)
        subprocess.run(['swiftc', '-O', src, '-o', FPRINT], check=True)
    return FPRINT


def video_of(key):
    # A Twitch VOD is in vod_review/ under its key; a YouTube one (key ..._yt_<id>) in youtube/source/<id>.mp4.
    p = os.path.join(vodlib.VOD_DIR, key)
    yt = os.path.join(vodlib.VOD_DIR, 'youtube', 'source', key.split('_yt_')[-1] + '.mp4') if '_yt_' in key else None
    return next((x for x in (p, yt) if x and os.path.exists(x)), None)


def prints(key, times):
    """Feature print of the (cropped) frame at each time in `times`, cached per VOD."""
    folder = os.path.join(FRAMES, key)
    os.makedirs(folder, exist_ok=True)
    cache_file = os.path.join(folder, 'prints.tsv')
    cache = {}
    if os.path.exists(cache_file):
        for line in open(cache_file):
            f, v = line.rstrip('\n').split('\t')
            cache[f] = [float(x) for x in v.split(',')]
    name = lambda t: f'{round(t * 10):07d}.jpg'
    todo = sorted({name(t): t for t in times if name(t) not in cache}.items())
    if todo:
        new = os.path.join(folder, 'new')
        os.makedirs(new, exist_ok=True)
        video = video_of(key)

        def grab(item):
            f, t = item
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1',
                            '-vf', CROP, '-q:v', '4', os.path.join(new, f)], check=False)

        with concurrent.futures.ThreadPoolExecutor(8) as pool:
            list(pool.map(grab, todo))
        out = subprocess.run([fprint_bin(), new], capture_output=True, text=True, check=True).stdout
        with open(cache_file, 'a') as fh:
            for line in out.splitlines():
                f, v = line.split('\t')
                cache[f] = [float(x) for x in v.split(',')]
                fh.write(line + '\n')
        for f, _ in todo:
            if os.path.exists(os.path.join(new, f)):
                os.replace(os.path.join(new, f), os.path.join(folder, f))
    return {t: cache[name(t)] for t in times if name(t) in cache}


def station_index(data):
    """poi id -> (map, "Cashout Station N"), N as the app numbers unlabelled icons."""
    out = {}
    for m, mp in data['maps'].items():
        same = [p for p in mp.get('pois', []) if p['type'] == 'cashout_station']
        for i, p in enumerate(same):
            out[p['id']] = (m, p.get('label') or f'Cashout Station {i + 1}')
    return out


def references(data, stations, map_id, skip_ids):
    """(vod key, t, station) for every frame of a station event linked on this map."""
    out = []
    for key, v in (data.get('vods') or {}).items():
        if not video_of(key):
            continue
        for ts in v.get('timestamps', []):
            l = ts.get('link')
            if (not l or l.get('child') or l.get('map') != map_id or l.get('poi') not in stations
                    or ts.get('tag') in REF_SKIP or ts['id'] in skip_ids):
                continue
            for o in REF_OFFSETS.get(ts.get('tag'), (0, 2, 4, 6)):
                if ts.get('tag') == 'cashout_defend' and ts.get('end') is not None and ts['t'] + o > ts['end']:
                    break
                out.append((key, ts['t'] + o, l['poi']))
    return out


def by_look(data, stations, key, d, chain_ids, k):
    m = d.get('map')
    refs = references(data, stations, m, chain_ids)
    on_map = [p for p, (pm, _) in stations.items() if pm == m]
    if not on_map:
        return None, f'No Cashout Stations on {map_label(m)} yet: nothing to guess from.'
    if not refs:
        return None, f'No station on {map_label(m)} is linked in any VOD yet: nothing to compare with.'
    end = d.get('end') if d.get('end') is not None else d['t'] + max(QUERY)
    qt = [d['t'] + o for o in QUERY if d['t'] + o <= end] or [d['t']]
    q = list(prints(key, qt).values())
    ref_vec = {}
    for rk in {r[0] for r in refs}:
        ref_vec[rk] = prints(rk, [r[1] for r in refs if r[0] == rk])
    best = collections.defaultdict(list)
    for rk, t, s in refs:
        v = ref_vec[rk].get(t)
        if v and q:
            best[s].append(min(math.dist(a, v) for a in q))
    if not best:
        return None, 'No frames could be read for this Defend.'
    if len(best) == 1:
        only = stations[next(iter(best))][1]
        return None, (f'Only {only} is linked on {map_label(m)} in any VOD, so a guess by look would always '
                      f'be {only}: no guess.')
    score = {s: sum(sorted(x)[:k]) / min(k, len(x)) for s, x in best.items()}
    order = sorted(score, key=score.get)
    win = order[0]
    gap = score[order[1]] - score[win] if len(order) > 1 else None
    # Scores run ~0.55-0.75 and the top two are usually within 0.02; even a clear lead was right
    # only sometimes on Fangwai, so nothing by look is called sure.
    sure = 'a weak guess' if gap is None or gap < 0.05 else 'a guess, with a clear lead'
    why = (f'By look: the first {qt[-1] - qt[0]:.0f} s look most like the {len(best[win])} linked frames of '
           f'{stations[win][1]} ({score[win]:.2f})')
    if len(order) > 1:
        why += f'; next {stations[order[1]][1]} ({score[order[1]]:.2f})'
    why += f'. {sure.capitalize()}.'
    if len(best) < len(on_map):
        why += f' Only {len(best)} of the map\'s {len(on_map)} stations are linked anywhere; the rest can\'t be guessed.'
    return win, why


def map_label(m):
    return (m or '?').rsplit('.', 1)[0]


def cmd_predict(key, dry, k):
    data = vodlib.load_data()
    v = (data.get('vods') or {}).get(key)
    if not v:
        sys.exit(key + ' is not in map-data.json')
    if not video_of(key):
        sys.exit('no video for ' + key + ' in vod_review/')
    stations = station_index(data)
    chain_of = {}
    for g in vodlib.chains(v['timestamps']):
        for x in g:
            chain_of[x['id']] = g
    n = 0
    for d in v['timestamps']:
        if d.get('tag') != 'cashout_defend' or d.get('link'):
            continue
        g = chain_of.get(d['id'], [d])
        linked = [x for x in g if x.get('link') and not x['link'].get('child') and x['link'].get('poi') in stations]
        if len({x['link']['poi'] for x in linked}) == 1:
            x = linked[0]
            poi, why = x['link']['poi'], (f'Same cashout as the {vodlib.TAGS[x["tag"]]} at {fmt(x["t"])}, '
                                          f'which you linked to {stations[x["link"]["poi"]][1]}. Sure.')
        else:
            poi, why = by_look(data, stations, key, d, {x['id'] for x in g}, k)
        d['predicted'] = {'map': d.get('map'), 'poi': poi, 'why': why}
        n += 1
        print(f'{fmt(d["t"])} {map_label(d.get("map")):<16} {stations[poi][1] if poi else "—":<20} {why}')
    print(f'{key}: {n} predictions' + (' (dry run, nothing written)' if dry else ''))
    if n and not dry:
        vodlib.write_data(data)


def cmd_report(key, frames_dir):
    data = vodlib.load_data()
    v = (data.get('vods') or {}).get(key)
    if not v:
        sys.exit(key + ' is not in map-data.json')
    stations = station_index(data)
    name = lambda p: stations[p][1] if p in stations else '—'
    hits = misses = none = 0
    clues = collections.Counter()
    clue_hits = collections.defaultdict(lambda: [0, 0])
    moments = []
    for d in v['timestamps']:
        if d.get('tag') != 'cashout_defend':
            continue
        p, l, h = d.get('predicted') or {}, d.get('link'), d.get('howFound') or {}
        if not l:
            continue
        actual = l.get('poi')
        if not p.get('poi'):
            none += 1
            res = 'no guess'
        elif p['poi'] == actual:
            hits += 1
            res = 'HIT'
        else:
            misses += 1
            res = 'miss'
        for c in h.get('clues', []):
            clues[c] += 1
            if p.get('poi'):
                clue_hits[c][p['poi'] == actual] += 1
        print(f'{fmt(d["t"])} {map_label(d.get("map")):<16} actual {name(actual):<20} guessed {name(p.get("poi")):<20} {res}')
        if h.get('clues'):
            print('    clues: ' + ', '.join(h['clues']))
        if h.get('note'):
            print('    note: ' + h['note'])
        for t in h.get('moments', []):
            print(f'    clue moment {fmt(t)} ({t - d["t"]:+.0f} s from the Defend start)')
            moments.append((t, actual))
    total = hits + misses + none
    print(f'\n{total} linked Defends: {hits} guessed right, {misses} wrong, {none} with no guess')
    for c, n in clues.most_common():
        wrong, right = clue_hits[c]
        print(f'  {c}: used {n} times (my guess was right on {right} of {right + wrong} of those)')
    if frames_dir and moments:
        video = video_of(key)
        if not video:
            sys.exit('no video for ' + key + ' in vod_review/')
        os.makedirs(frames_dir, exist_ok=True)
        for t, actual in moments:
            out = os.path.join(frames_dir, f'{t:.1f}_{name(actual).replace(" ", "-")}.jpg')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1',
                            '-q:v', '3', out], check=False)
        print(f'{len(moments)} clue-moment frames in {frames_dir}')


KNOWLEDGE = os.path.join(HERE, '..', 'knowledge')


def inside(pt, poly):
    x, y = pt
    c = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def zone_of(mp, p):
    pt = (p['imagePos']['x'], p['imagePos']['y'])
    return next((z['name'] for z in mp.get('zones') or [] if any(inside(pt, poly) for poly in z['polygons'])), '—')


def hms(t):
    return f'{int(t) // 3600:02d}:{int(t) % 3600 // 60:02d}:{int(t) % 60:02d}'


def cmd_evidence(maps, out, photos):
    data = vodlib.load_data()
    stations = station_index(data)
    os.makedirs(out, exist_ok=True)
    by_map = collections.defaultdict(list)
    for key, v in (data.get('vods') or {}).items():
        ts = sorted(v.get('timestamps', []), key=lambda x: x['t'])
        start = None
        for i, x in enumerate(ts):
            if x.get('text') == 'Start':
                start = x
            l = x.get('link')
            if x.get('tag') != 'cashout_defend' or not l or l.get('child') or l.get('poi') not in stations:
                continue
            by_map[l['map']].append((key, v, ts, i, start))
    for m, items in sorted(by_map.items()):
        if maps and map_label(m) not in maps and m not in maps:
            continue
        mp = data['maps'][m]
        pois = {p['id']: p for p in mp['pois']}
        lines = [f'# Evidence: {map_label(m)}', '',
                 'Grid x/y as the app shows them (SW = 0, 0). Zones from the zone map.', '',
                 '## Cashout Stations', '', '| Station | id | x, y | zone | variant | Defends linked |', '|---|---|---|---|---|---|']
        count = collections.Counter(it[2][it[3]]['link']['poi'] for it in items)
        for pid, (pm, name) in stations.items():
            if pm != m:
                continue
            p = pois[pid]
            g = p['gridPos']
            lines.append(f'| {name} | `{pid}` | {g["x"]:.0f}, {g["y"]:.0f} | {zone_of(mp, p)} | {p.get("variant", "")} | {count[pid]} |')
        lines += ['', '## Linked Defends', '']
        for key, v, ts, i, start in sorted(items, key=lambda it: (it[0], it[2][it[3]]['t'])):
            d = ts[i]
            a, b = d['t'], d.get('end') or d['t']
            mt = (start or {}).get('match') or {}
            actual = d['link']['poi']
            p = d.get('predicted') or {}
            h = d.get('howFound') or {}
            res = 'no guess' if not p.get('poi') else 'RIGHT' if p['poi'] == actual else 'wrong'
            ap = pois.get(actual)
            lines.append(f'### {v.get("creator") or key} {hms(a)}–{hms(b)} · {mt.get("variant", "variant ?")} · '
                         f'{mt.get("round", "")} · actual **{stations[actual][1]}** '
                         f'({ap["gridPos"]["x"]:.0f}, {ap["gridPos"]["y"]:.0f}, {zone_of(mp, ap)})')
            lines.append(f'- VOD `{key}`; predicted: {stations[p["poi"]][1] if p.get("poi") in stations else "—"} ({res})'
                         + (f'; why: {p["why"]}' if p.get('why') else ''))
            if h.get('clues'):
                lines.append('- clues ticked: ' + ', '.join(h['clues']))
            if h.get('note'):
                lines.append('- note: ' + h['note'].replace('\n', '\n  '))
            for t in h.get('moments', []):
                ph = f'maps/{map_label(m)}/photos/{key.split("_")[-1].split(".")[0]}_{hms(t).replace(":", "")}.jpg'
                lines.append(f'- clue moment {hms(t)} ({t - a:+.0f} s): `{ph}`')
                if photos and video_of(key):
                    dest = os.path.join(KNOWLEDGE, ph)
                    os.makedirs(os.path.dirname(dest), exist_ok=True)
                    if not os.path.exists(dest):
                        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video_of(key), '-frames:v', '1',
                                        '-vf', 'scale=1280:-2', '-q:v', '4', dest], check=False)
            # The match around it: from the last Spawn before it to the next Defend / Finish.
            ctx = []
            sp = next((x for x in reversed(ts[:i]) if x.get('text') == 'Spawn' or x.get('pending') == 'spawn'), None)
            if sp:
                sl = sp.get('link')
                where = (f'{poiName_(data, sl)}' if sl else 'not linked')
                ctx.append(f'spawn {hms(sp["t"])} ({sp["t"] - a:+.0f} s, {where})')
            for x in ts:
                if x is d or not x.get('tag') or x['tag'] == 'enemy_appears' or not a - 90 <= x['t'] <= b + 30:
                    continue
                xl = x.get('link')
                at = f' @ {stations[xl["poi"]][1]}' if xl and xl.get('poi') in stations and not xl.get('child') else ''
                ctx.append(f'{vodlib.TAGS[x["tag"]]} {hms(x["t"])} ({x["t"] - a:+.0f} s){at}'
                           + (f' [{x["why"]}]' if x.get('why') else ''))
            if d.get('why'):
                ctx.append(f'defend why: {d["why"]}')
            lines.append('- around it: ' + '; '.join(ctx))
            lines.append('')
        path = os.path.join(out, map_label(m) + '.md')
        open(path, 'w').write('\n'.join(lines))
        print(f'{path}: {len(items)} Defends')


def poiName_(data, link):
    mp = data['maps'].get(link.get('map'), {})
    p = next((q for q in mp.get('pois', []) if q['id'] == link.get('poi')), None)
    if not p:
        return 'deleted icon'
    same = [q for q in mp['pois'] if q['type'] == p['type']]
    name = p.get('label') or f'{p["type"].replace("_", " ").title()} {same.index(p) + 1}'
    return f'{name} ({p["gridPos"]["x"]:.0f}, {p["gridPos"]["y"]:.0f}, {zone_of(mp, p)})'


def secs(t):
    if ':' in str(t):
        x = 0
        for part in str(t).split(':'):
            x = x * 60 + float(part)
        return x
    return float(t)


def defend_at(v, t):
    ds = [x for x in v['timestamps'] if x.get('tag') == 'cashout_defend']
    d = min(ds, key=lambda x: abs(x['t'] - t), default=None)
    if not d or abs(d['t'] - t) > 2:
        sys.exit(f'no Cashout Defend at {hms(t)}')
    return d


def cmd_todo(key):
    data = vodlib.load_data()
    v = data['vods'][key]
    stations = station_index(data)
    ts = sorted(v['timestamps'], key=lambda x: x['t'])
    start = None
    for x in ts:
        if x.get('text') == 'Start':
            start = x
        if x.get('tag') != 'cashout_defend' or x.get('link'):
            continue
        m = (start or {}).get('match') or {}
        p = x.get('predicted') or {}
        guess = stations[p['poi']][1] if p.get('poi') in stations else '—'
        print(f'{hms(x["t"])}-{hms(x.get("end") or x["t"])} {map_label(x.get("map")):<16} {m.get("variant", "?"):<20} '
              f'{m.get("round", "?"):<8} guess {guess:<20} [{x.get("why", "")}]')


def cmd_frames(key, t, out):
    t = secs(t)
    video = video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    out = out or os.path.join('/tmp/tag-vod/station-frames', key.split('.')[0], hms(t).replace(':', ''))
    os.makedirs(out, exist_ok=True)
    offsets = [*range(-40, 31, 5), *range(40, 91, 10)]  # the user's clue moments: -58 to +92 s
    times = [t + o for o in offsets if t + o >= 0]
    for i, x in enumerate(times):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.2f}', '-i', video, '-frames:v', '1', '-vf', 'scale=960:-2',
                        '-q:v', '4', os.path.join(out, f'{i:02d}_{hms(x).replace(":", "")}.jpg')], check=False)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', os.path.join(out, '[0-9][0-9]_*.jpg'),
                    '-vf', 'scale=400:-2,tile=6x4', '-frames:v', '1', os.path.join(out, 'sheet.jpg')], check=False)
    print(out)
    print('sheet.jpg, left to right, top to bottom: ' + ' '.join(f'{o:+d}' for o in offsets if t + o >= 0) + ' s')


def grid_xy(p):
    return (p['gridPos']['x'], p['gridPos']['y'])


def parse_xy(at):
    """[x, y], {x, y} or "x,y" -> (x, y), or None."""
    if at in (None, '', []):
        return None
    if isinstance(at, dict):
        return float(at['x']), float(at['y'])
    if isinstance(at, str):
        at = at.replace('(', '').replace(')', '').split(',')
    return float(at[0]), float(at[1])


def map_scale(data, map_id):
    """Grid units per HUD metre on a map from the user's distanceRefs, or None."""
    mp = data['maps'].get(map_id) or {}
    pois = {p['id']: p for p in mp.get('pois', [])}
    r = [math.dist(grid_xy(pois[x['a']]), grid_xy(pois[x['b']])) / x['meters']
         for x in mp.get('distanceRefs') or [] if x['a'] in pois and x['b'] in pois and x['meters']]
    return sum(r) / len(r) if r else None


CHECK_M = 15  # an estimated spot this far (HUD metres) from the picked icon is worth a second look
# Grid units per HUD metre from `station.py scale` and the score log (knowledge/README.md), for
# maps with no distanceRefs: the old flat 12 made a 155 m pick on Kyoto (2.9) look like 38 m.
KNOWN_UPM = {'Kyoto.webp': 2.9, 'Fortune Stadium.webp': 16.1, 'Las Vegas.webp': 13.1, 'SYS-HORIZON.webp': 15.3,
             'Nozomi-Citadel.webp': 14, 'Seoul.webp': 12, 'Bernal.webp': 12}


def cmd_set(key, t, station, why, data=None, runner_up=None, at=None):
    write = data is None
    data = data or vodlib.load_data()
    v = data['vods'][key]
    d = defend_at(v, secs(t))
    if d.get('link'):
        sys.exit('that Defend is linked already: its prediction stays as it was')
    stations = station_index(data)
    on_map = {n.split()[-1]: pid for pid, (m, n) in stations.items() if m == d.get('map')}

    def resolve(st):
        st = str(st).strip().removeprefix('S')
        pid = st if st in stations else on_map.get(st)
        if not pid or stations[pid][0] != d.get('map'):
            sys.exit(f'no station {st} on {map_label(d.get("map"))}')
        return pid

    none = str(station).strip().lower() in ('none', '')
    poi = None if none else resolve(station)
    runner = resolve(runner_up) if runner_up not in (None, '', 'none') else None
    xy = parse_xy(at)
    if none and not xy:
        sys.exit('"none" needs the estimated spot (--at X,Y / "at"): the app draws it, and `stale` checks it')
    if xy:
        # The nearest icon to the estimated spot: a pick far from it (or "none" right by one) is suspect.
        mp = data['maps'][d['map']]
        icons = [p for p in mp.get('pois', []) if p['type'] == 'cashout_station']
        upm = map_scale(data, d['map']) or KNOWN_UPM.get(d['map'], 12)
        near = min(icons, key=lambda p: math.dist(grid_xy(p), xy), default=None)
        if near:
            near_m = math.dist(grid_xy(near), xy) / upm
            if none and near_m < CHECK_M / 2:
                why += f' [check: "none", but {stations[near["id"]][1]} is ~{near_m:.0f} m from the estimated spot]'
            if poi:
                pick_m = math.dist(grid_xy(next(p for p in icons if p['id'] == poi)), xy) / upm
                if pick_m > CHECK_M:
                    why += (f' [check: the pick is ~{pick_m:.0f} m from the estimated spot; nearest icon '
                            f'{stations[near["id"]][1]} ~{near_m:.0f} m{"" if near_m < CHECK_M else ": maybe a new station"}]')
    d['predicted'] = {'map': d.get('map'), 'poi': poi, 'why': why, 'by': 'claude',
                      'made': int(time.time() * 1000)}
    if runner:
        d['predicted']['runnerUp'] = runner
    if xy:
        d['predicted']['at'] = {'x': round(xy[0]), 'y': round(xy[1])}
    if write:
        vodlib.write_data(data)
    print(f'{hms(d["t"])} {map_label(d.get("map"))} -> {stations[poi][1] if poi else "none (new station?)"}'
          + (f', runner-up {stations[runner][1]}' if runner else '') + (f', at {xy}' if xy else ''))


def cmd_apply(key, files):
    data = vodlib.load_data()
    n = 0
    for f in files:
        for x in json.load(open(f)):
            # "none" from an assumed anchor: the rule broken in all 6 misses of 2026-12-15, unless
            # checks that don't lean on the anchor rule the icons out (all 4 misses of 2026-12-16
            # were a right "none" forced onto an icon 28-155 m off).
            player = x.get('player') or {}
            checks = player.get('independent_checks') or []
            if x.get('station', 'none') == 'none' and player.get('anchor_kind') != 'confirmed':
                if not checks:
                    print(f'{x["t"]}: skipped ("none" needs player.anchor_kind "confirmed" or '
                          'player.independent_checks; else pick the nearest fitting icon, "none" as runner-up)')
                    continue
                x = {**x, 'why': x['why'] + ' [none from an assumed anchor: ' + '; '.join(map(str, checks)) + ']'}
            try:
                cmd_set(key, x['t'], x.get('station', 'none'), x['why'], data, x.get('runner_up'), x.get('at'))
                n += 1
            except SystemExit as e:
                print(f'{x["t"]}: skipped ({e})')
    vodlib.write_data(data)
    print(f'{n} predictions written')


STALE_M = 35  # a new icon this close to a "none"'s spot: likely the station it meant


def cmd_stale(maps):
    data = vodlib.load_data()
    stations = station_index(data)
    born = lambda pid: int(pid[:8], 36)  # ids start with the time they were made (the app's newId)
    n = 0
    for key, v in data['vods'].items():
        variant = None
        for d in sorted(v.get('timestamps', []), key=lambda x: x['t']):
            if d.get('text') == 'Start':
                variant = ((d.get('match') or {}).get('variant') or '').lower().replace(' ', '_')
            p = d.get('predicted') or {}
            if d.get('tag') != 'cashout_defend' or d.get('link') or p.get('by') != 'claude' or not p.get('at'):
                continue
            mp = data['maps'].get(p.get('map')) or {}
            if maps and map_label(p.get('map')) not in maps:
                continue
            upm = map_scale(data, p['map']) or 12
            xy = (p['at']['x'], p['at']['y'])
            dist = lambda q: math.dist(grid_xy(q), xy) / upm
            # a variant's icon (moving platform, suspended structure) only exists in that variant
            newer = [q for q in mp.get('pois', []) if q['type'] == 'cashout_station' and born(q['id']) > (p.get('made') or 0)
                     and q.get('variant') in (None, variant)]
            near = min(newer, key=dist, default=None)
            if not near:
                continue
            pick = next((q for q in mp.get('pois', []) if q['id'] == p.get('poi')), None)
            if (pick is None and dist(near) < STALE_M) or (pick is not None and dist(near) < dist(pick)):
                n += 1
                was = stations[pick['id']][1] if pick else 'none'
                print(f'{key} {hms(d["t"])} {map_label(p["map"])}: predicted {was}; {stations[near["id"]][1]} '
                      f'(added since) is ~{dist(near):.0f} m from its spot' + (f', the pick ~{dist(pick):.0f} m' if pick else ''))
    print(f'{n} stale predictions')


def cmd_scale(maps):
    """Grid units per HUD metre, per map: the user's distanceRefs and their Defend answers."""
    import re
    data = vodlib.load_data()
    stations = station_index(data)
    pos_re = re.compile(r'x\s*(\d{2,4})\s*,?\s*y\s*(\d{2,4})', re.I)
    for map_id in sorted(data['maps']):
        name = map_id.rsplit('.', 1)[0]
        if maps and name not in maps:
            continue
        refs = map_scale(data, map_id)
        pois = {p['id']: p for p in data['maps'][map_id].get('pois', [])}
        photos = os.path.join(KNOWLEDGE, 'maps', name, 'photos')
        cands = []  # per answer: every units/m ratio its photo's metre readings give
        for key, v in data['vods'].items():
            vid = key.replace('.mp4', '').split('_')[-1]
            for x in v.get('timestamps', []):
                link = x.get('link') or {}
                if x.get('tag') != 'cashout_defend' or link.get('map') != map_id or link.get('poi') not in pois:
                    continue
                hf = x.get('howFound') or {}
                m = pos_re.search(hf.get('note') or '')
                moments = hf.get('moments') or []
                if not m or not moments:
                    continue
                photo = os.path.join(photos, f'{vid}_{hms(moments[0]).replace(":", "")}.jpg')
                if not os.path.exists(photo):
                    continue
                cands.append((photo, math.dist((float(m[1]), float(m[2])), grid_xy(pois[link['poi']]))))
        ratios = []
        if cands:
            spec = __import__('importlib.util').util.spec_from_file_location('ocrscan', os.path.join(HERE, 'ocr-scan.py'))
            mod = __import__('importlib.util').util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            binary = mod.ocr_binary()
            with __import__('tempfile').TemporaryDirectory() as tmp:
                for i, (photo, _) in enumerate(cands):
                    os.symlink(photo, os.path.join(tmp, f'{i:03d}.jpg'))
                out = subprocess.run([binary, tmp], capture_output=True, text=True).stdout
            reads = collections.defaultdict(list)
            for line in out.splitlines():
                f, *_, text = line.split('\t')
                for mm in re.findall(r'(?<![\d.])(\d{1,3})\s?[mM](?![a-zA-Z])', text):
                    if 3 <= int(mm) <= 400:
                        reads[int(f[:3])].append(int(mm))
            per = [[units / mm for mm in reads[i]] for i, (_, units) in enumerate(cands) if reads[i]]
            # Several markers are on screen: per answer, the reading closest to the consensus. The
            # first guess is the densest cluster (most readings within ±25 %), not a fixed range:
            # units/m follow the image's resolution (Kyoto ~2.7, most maps 8-19).
            flat = sorted(r for rs in per for r in rs if 1 <= r <= 40)
            dense = max(flat, key=lambda r: sum(abs(math.log(s / r)) < math.log(1.25) for s in flat), default=None)
            guess = refs or dense
            per = per if guess else []
            for _ in range(3):
                if not per:
                    break
                ratios = sorted(min(rs, key=lambda r: abs(math.log(r / guess))) for rs in per)
                ratios = [r for r in ratios if 0.6 < r / guess < 1.6]
                guess = ratios[len(ratios) // 2] if ratios else guess
        q = (lambda a, k: a[min(len(a) - 1, int(len(a) * k))])
        ans = f'answers {q(ratios, .5):.1f} (middle half {q(ratios, .25):.1f}–{q(ratios, .75):.1f}, n={len(ratios)} of {len(cands)})' if ratios else f'answers — ({len(cands)} with a position and photo)'
        print(f'{name:<16} refs {f"{refs:.1f}" if refs else "—":>5}   {ans}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=('predict', 'report', 'evidence', 'todo', 'frames', 'set', 'apply', 'scale', 'stale'))
    ap.add_argument('--why')
    ap.add_argument('--runner-up')
    ap.add_argument('--at')
    ap.add_argument('key', nargs='*')
    ap.add_argument('--out', default='/tmp/tag-vod/evidence')
    ap.add_argument('--photos', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--k', type=int, default=3)
    ap.add_argument('--frames')
    a = ap.parse_args()
    if a.cmd == 'evidence':
        return cmd_evidence(a.key, a.out, a.photos)
    if a.cmd == 'frames':
        return cmd_frames(a.key[0], a.key[1], None if a.out == '/tmp/tag-vod/evidence' else a.out)
    if a.cmd == 'set':
        if len(a.key) != 3 or not a.why:
            sys.exit('set KEY T STATION --why TEXT')
        return cmd_set(a.key[0], a.key[1], a.key[2], a.why, runner_up=a.runner_up, at=a.at)
    if a.cmd == 'apply':
        return cmd_apply(a.key[0], a.key[1:])
    if a.cmd == 'todo':
        return cmd_todo(a.key[0])
    if a.cmd == 'stale':
        return cmd_stale(a.key)
    if a.cmd == 'scale':
        return cmd_scale(a.key)
    if len(a.key) != 1:
        sys.exit('one KEY')
    if a.cmd == 'predict':
        cmd_predict(a.key[0], a.dry_run, a.k)
    else:
        cmd_report(a.key[0], a.frames)


if __name__ == '__main__':
    main()
