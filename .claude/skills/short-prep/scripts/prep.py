#!/usr/bin/env python3
"""Prepare a Defend positioning Short for one Cashout Station: what's there to use, frames to scout,
and the draft Short idea for the positioning-short skill.

  prep.py station MAP N               the station, its reviewed Defends, and what's left to review
  prep.py context KEY T               one Defend's match and events (T: its start, s or h:mm:ss)
  prep.py frames KEY A B [--every S] [--out DIR]   frames A..B (VOD s) every S s + a numbered sheet
  prep.py grid2frame MAP X Y          grid coords -> frame px (the Short idea's map marks)
  prep.py build PLAN.json [--replace IDEA]   write the draft Short idea (grabs the screenshots)
  prep.py diff IDEA                   the user's edits since the draft (its snapshot in shorts/prep/)

MAP: part of a map id (e.g. "Skyway"). N: the app's station number ("Cashout Station 6").
Only Defends the user linked to the station are reviewed; the rest are listed for them to review in
the Stations tab.

PLAN.json: { map, poi, title, description?, music?, items: [ item ] }, items in the Short's order:
  { kind: 'scene', text, say? }
  { kind: 'clip', file, t, end, text, say?, skip? }            (t/end: VOD seconds, the app's clock)
  { kind: 'shot', file, t, text, say?, marks?, crop? }         (marks in the frame's px, 1920x1080)
  { kind: 'map', text, say?, marks, grid? }                    (grid: true = marks in grid coords)
Marks as the app's (app.js "markBackdrop"): ring { c, rx, ry }, arrow { from, to }, box { a, b },
poly { pts }, cone { c, to }, route { pts }, each with a color. Ids are added.
"""
import argparse, copy, datetime, json, math, os, random, string, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'tag-vod', 'scripts'))
import vod as vodlib  # noqa: E402
import station as stlib  # noqa: E402

ROOT = vodlib.ROOT
PHOTOS = os.path.join(ROOT, 'app', 'data', 'photos')
SNAP = os.path.join(ROOT, 'shorts', 'prep')
hms = stlib.hms
secs = stlib.secs


def new_id():
    # as app.js's newId: base-36 ms + 5 random characters
    n, s = int(time.time() * 1000), ''
    while n:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    time.sleep(0.002)
    return s + ''.join(random.choice(string.ascii_lowercase + string.digits) for _ in range(5))


def find_map(data, q):
    ms = [m for m in data['maps'] if q.lower() in m.lower()]
    if len(ms) != 1:
        sys.exit(f'map "{q}": {ms or "none"}')
    return ms[0]


def geometry(m):
    W, H = m['imageSize']['width'], m['imageSize']['height']
    r = math.radians(m.get('rotation') or 0)
    c, s = abs(math.cos(r)), abs(math.sin(r))
    return W * c + H * s, W * s + H * c


def grid2frame(m, x, y):
    gw, gh = geometry(m)
    return [round(x - gw / 2, 1), round(gh / 2 - y, 1)]


def zone_of(m, p):
    u, v = p['imagePos']['x'], p['imagePos']['y']
    for z in m.get('zones', []):
        for poly in z['polygons']:
            inside = False
            for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
                if (y1 > v) != (y2 > v) and u < x1 + (v - y1) * (x2 - x1) / (y2 - y1):
                    inside = not inside
            if inside:
                return z['name']
    return None


def defends(data):
    """(key, vod, Start, defend) for every Cashout Defend, with its match's Start."""
    for key, v in data['vods'].items():
        start = None
        for x in sorted(v.get('timestamps', []), key=lambda x: x['t']):
            if x.get('text') == 'Start':
                start = x
            if x.get('tag') == 'cashout_defend':
                yield key, v, start or {}, x


def match_map(start, x):
    return x.get('map') or (x.get('link') or {}).get('map') or start.get('map') or (start.get('match') or {}).get('map')


def cmd_station(q, n):
    data = vodlib.load_data()
    mid = find_map(data, q)
    m = data['maps'][mid]
    sts = [p for p in m['pois'] if p['type'] == 'cashout_station']
    p = sts[n - 1]
    gx, gy = p['gridPos']['x'], p['gridPos']['y']
    print(f'{mid} Cashout Station {n}: {p["id"]}  grid ({gx}, {gy})  frame {grid2frame(m, gx, gy)}  '
          f'zone {zone_of(m, p)}  variant {p.get("variant") or "all"}')
    reviewed, todo, unpredicted = [], [], 0
    for key, v, start, x in defends(data):
        if match_map(start, x) != mid:
            continue
        pr = x.get('predicted') or {}
        mt = start.get('match') or {}
        row = (v.get('creator') or v.get('author'), key, x['t'], x.get('end') or x['t'], mt.get('variant'), mt.get('round'))
        if (x.get('link') or {}).get('poi') == p['id']:
            reviewed.append(row + ('video' if stlib.video_of(key) else 'NO VIDEO',))
        elif x.get('link'):
            continue
        elif pr.get('poi') == p['id']:
            todo.append(row + ('predicted here',))
        elif pr.get('runnerUp') == p['id']:
            todo.append(row + ('runner-up here',))
        elif pr.get('at') and pr.get('poi') is None and math.dist((pr['at']['x'], pr['at']['y']), (gx, gy)) < 250:
            todo.append(row + ('"none", spot %.0f away' % math.dist((pr['at']['x'], pr['at']['y']), (gx, gy)),))
        elif not pr:
            unpredicted += 1
    creators = sorted({r[0] for r in reviewed})
    print(f'\nReviewed Defends: {len(reviewed)} from {len(creators)} creators ({", ".join(creators)})')
    for r in sorted(reviewed):
        print(f'  {r[0]:<12} {r[1]:<36} {hms(r[2])}-{hms(r[3])}  {r[4] or "?":<20} {r[5] or "?":<8} {r[6]}')
    print(f'\nTo review in the Stations tab: {len(todo)}')
    for r in sorted(todo):
        print(f'  {r[0]:<12} {r[1]:<36} {hms(r[2])}-{hms(r[3])}  {r[4] or "?":<20} {r[5] or "?":<8} {r[6]}')
    if unpredicted:
        print(f'\nUnpredicted Defends on this map (could be here; not in the Stations tab): {unpredicted}')


EVENTS = ('Start', 'Finish', 'Spawn', 'team_wipe_enemy', 'team_wipe_ours', 'team_started_cashout', 'cashout_complete',
          'team_stole_cashout', 'team_opened_vault', 'cashout_defend', 'cashout_attack')


def cmd_context(key, t):
    data = vodlib.load_data()
    v = data['vods'][key]
    t = secs(t)
    ts = sorted(v['timestamps'], key=lambda x: x['t'])
    start = [x for x in ts if x.get('text') == 'Start' and x['t'] <= t][-1]
    fin = next((x for x in ts if x.get('text') == 'Finish' and x['t'] > start['t']), None)
    d = next(x for x in ts if x.get('tag') == 'cashout_defend' and abs(x['t'] - t) < 1)
    mt = start.get('match') or {}
    print(f'{v.get("creator")} {key}  video {stlib.video_of(key)}')
    print(f'match {hms(start["t"])}-{hms(fin["t"]) if fin else "?"}  {start.get("map") or mt.get("map")}  {mt.get("variant")}  {mt.get("round")}  '
          f'{mt.get("mode", "")} result {mt.get("result", "?")}  loadout {mt.get("loadout", "?")}')
    print(f'Defend {hms(d["t"])}-{hms(d.get("end") or d["t"])}  linked {d.get("link")}  howFound {d.get("howFound", "")}')
    lo, hi = d['t'] - 90, (d.get('end') or d['t']) + 20
    for x in ts:
        kind = x.get('tag') or x.get('text')
        if lo <= x['t'] <= hi and kind in EVENTS:
            print(f'  {hms(x["t"])} ({x["t"] - d["t"]:+6.1f}) {kind:<22} {x.get("end") and "to " + hms(x["end"]) or ""} '
                  f'{(x.get("link") or {}).get("poi", "")} {x.get("note", "")}')


def cmd_frames(key, a, b, every, out):
    video = stlib.video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    a, b = secs(a), secs(b)
    out = out or os.path.join('/tmp/short-prep/frames', key.split('.')[0], f'{int(a)}-{int(b)}')
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        os.remove(os.path.join(out, f))
    # frames named by their VOD second (<k>_<s>.jpg), then sheets of 6x4 in that order
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', video,
                    '-vf', f'fps=1/{every},scale=960:-2', '-q:v', '4', os.path.join(out, 'f%03d.jpg')], check=True)
    frames = sorted(f for f in os.listdir(out) if f.startswith('f'))
    for i, f in enumerate(frames):
        os.rename(os.path.join(out, f), os.path.join(out, f'{i:03d}_{a + i * every:.1f}.jpg'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', os.path.join(out, '[0-9][0-9][0-9]_*.jpg'),
                    '-vf', 'scale=400:-2,tile=6x4', os.path.join(out, 'sheet%d.jpg')], check=False)
    print(out)
    print(f'{len(frames)} frames, <k>_<VOD second>.jpg, every {every} s from {a:.1f}; sheet<n>.jpg (from sheet1): '
          f'24 frames each, 6 across, left to right and top to bottom: sheet n, cell c (0-based) = frame (n-1)*24 + c')


def arrow_ends(mk):
    # The app (and the Shorts preview) draw an arrow from `from` to `to`; a plan's { a, b } would
    # break the idea's rough cut (2026-12-22, Skyway S6).
    if mk.get('type') == 'arrow' and 'a' in mk:
        mk = {k: v for k, v in mk.items() if k not in ('a', 'b')} | {'from': mk['a'], 'to': mk['b']}
    return mk


def mark_to_frame(m, mk):
    mk = copy.deepcopy(mk)
    for k in ('c', 'to', 'from', 'a', 'b'):
        if k in mk:
            mk[k] = grid2frame(m, *mk[k])
    if 'pts' in mk:
        mk['pts'] = [grid2frame(m, *q) for q in mk['pts']]
    return mk


def grab(key, t):
    video = stlib.video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    os.makedirs(PHOTOS, exist_ok=True)
    f = new_id() + '.jpg'
    subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', video, '-frames:v', '1', '-q:v', '2', '-y',
                    os.path.join(PHOTOS, f)], check=True)
    wh = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                         '-of', 'csv=p=0', os.path.join(PHOTOS, f)], capture_output=True, text=True).stdout.strip()
    return f, [int(x) for x in wh.split(',')[:2]]


def cmd_build(plan_file, replace):
    plan = json.load(open(plan_file))
    data = vodlib.load_data()
    mid = find_map(data, plan['map'])
    m = data['maps'][mid]
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
    items = []
    for it in plan['items']:
        grid = it.get('grid')
        it = {k: v for k, v in it.items() if k != 'grid'} | {'id': new_id()}
        if it['kind'] == 'shot':
            it['photo'], it['size'] = grab(it['file'], it['t'])
        if it.get('marks'):
            it['marks'] = [(mark_to_frame(m, arrow_ends(mk)) if grid else arrow_ends(mk)) | {'id': new_id()} for mk in it['marks']]
        it.setdefault('text', '')
        items.append(it)
    idea = {'id': replace or new_id(), 'title': plan['title'], 'map': mid, 'poi': plan['poi'],
            'made': datetime.date.today().isoformat(), 'by': 'claude', 'drafted': now}
    for k in ('description', 'music'):
        if plan.get(k):
            idea[k] = plan[k]
    idea['items'] = items
    shorts = data.setdefault('shorts', [])
    old = next((i for i, s in enumerate(shorts) if s['id'] == replace), None) if replace else None
    if replace and old is None:
        sys.exit('no idea ' + replace)
    if old is None:
        shorts.append(idea)
    else:
        shorts[old] = idea
    vodlib.write_data(data)
    os.makedirs(SNAP, exist_ok=True)
    snap = os.path.join(SNAP, idea['id'] + '.draft.json')
    json.dump(idea, open(snap, 'w'), indent=2, ensure_ascii=False)
    print(f'idea {idea["id"]} "{idea["title"]}": {len(items)} items ({sum(1 for i in items if i.get("skip"))} skipped); snapshot {snap}')


def cmd_diff(idea_id):
    data = vodlib.load_data()
    now = next((s for s in data.get('shorts', []) if s['id'] == idea_id), None)
    snap = os.path.join(SNAP, idea_id + '.draft.json')
    if not now or not os.path.exists(snap):
        sys.exit('no idea or no snapshot for ' + idea_id)
    was = json.load(open(snap))
    old = {i['id']: (n, i) for n, i in enumerate(was['items'])}
    new = {i['id']: (n, i) for n, i in enumerate(now['items'])}
    keys = ('t', 'end', 'text', 'say', 'skip', 'file', 'crop')
    for k in ('title', 'description', 'music'):
        if was.get(k) != now.get(k):
            print(f'{k}: {was.get(k)!r} -> {now.get(k)!r}')

    def label(i):
        return f'{i["kind"]} {(i.get("file") or "")[:30]} {hms(i["t"]) if "t" in i else ""}'.strip()
    print(f'draft {len(was["items"])} items, now {len(now["items"])}')
    for n, i in enumerate(now['items']):
        if i['id'] not in old:
            print(f'+ #{n + 1} ADDED {label(i)}  {i.get("text", "")!r}  say={i.get("say", "")!r}  marks={len(i.get("marks", []))}')
            continue
        o_n, o = old[i['id']]
        ch = [f'{k}: {o.get(k)!r} -> {i.get(k)!r}' for k in keys if o.get(k) != i.get(k)]
        if json.dumps(o.get('marks', [])) != json.dumps(i.get('marks', [])):
            ch.append(f'marks: {[(x["type"], x.get("color")) for x in o.get("marks", [])]} -> '
                      f'{[(x["type"], x.get("color")) for x in i.get("marks", [])]}')
        if o_n != n:
            ch.insert(0, f'moved #{o_n + 1} -> #{n + 1}')
        if ch:
            print(f'~ #{n + 1} {label(i)}\n    ' + '\n    '.join(ch))
    for iid, (n, o) in old.items():
        if iid not in new:
            print(f'- #{n + 1} DELETED {label(o)}  {o.get("text", "")!r}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['station', 'context', 'frames', 'grid2frame', 'build', 'diff'])
    ap.add_argument('args', nargs='*')
    ap.add_argument('--every', type=float, default=1)
    ap.add_argument('--out')
    ap.add_argument('--replace')
    a = ap.parse_args()
    if a.cmd == 'station':
        cmd_station(a.args[0], int(a.args[1]))
    elif a.cmd == 'context':
        cmd_context(a.args[0], a.args[1])
    elif a.cmd == 'frames':
        cmd_frames(a.args[0], a.args[1], a.args[2], a.every, a.out)
    elif a.cmd == 'grid2frame':
        data = vodlib.load_data()
        print(grid2frame(data['maps'][find_map(data, a.args[0])], float(a.args[1]), float(a.args[2])))
    elif a.cmd == 'build':
        cmd_build(a.args[0], a.replace)
    elif a.cmd == 'diff':
        cmd_diff(a.args[0])


if __name__ == '__main__':
    main()
