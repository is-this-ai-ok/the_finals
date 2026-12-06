#!/usr/bin/env python3
"""Enemy Appears: the first enemy health bar in each stretch of a Cashout Defend (second pass).

  enemy-appears.py VIDEO TAGS.json OUT.json --ocr 'OUT/tagger*/*.tsv' [--ids structure.json]
                   [--fps 4] [--only T3R1,...] [--shots DIR]

TAGS.json: a tagged VOD (vod.py combine's output). Each `cashout_defend` is cut into stretches at
the match events already in it:
  Defend start | Enemy Team Wiped | (Our Team Wiped ... our next Spawn) | Defend end
and each stretch gets at most one `enemy_appears`: the first moment an enemy's health bar is on
screen, the first hit we take, or the first kill-feed line of a teammate's fight, whichever is
first. While we're wiped (until the respawn) nothing is looked for.

The hit we take: our health (bottom left, "119/175") going down, from the first pass's OCR text
(--ocr, the taggers' per-match TSVs). Only readings out of our own maximum count: while we're dead
the HUD shows a teammate's. A drop needs the next reading to stay down (or us to die), so one
misread doesn't count.

The kill feed (top right) only shows our team's fights: a line with one of our players' names (read
from the squad list, bottom left) that wasn't there in the 8 s before is a teammate's kill or
death, so enemies are there (`why`: kill feed). It's a few seconds late: the kill, not the first
sighting.

An enemy's bar is a thin solid strip in that team's colour, the colour of its tile on the
scoreboard (top left); our teammates' bars are green (a pre-made squad) or blue
(random teammates), and our tile is blue. bars.swift finds the
strips; a strip counts when its colour is within --dist of an enemy tile's colour and it's seen
again within 1.25 s (neon signs and HUD accents rarely match a team colour, and flashes don't
repeat).

OUT.json: {"matches": [...]} with the same matches and only the new events (`enemy_appears`, a
`why` with the bar's colour and place), for vod.py update. Also prints one line per stretch.
--shots DIR saves a zoomed crop of every hit (DIR/<t>.png) to check them by eye.

  enemy-appears.py report KEY [--frames DIR]

What the user said about them in VOD Review (KEY: a VOD in map-data.json). vod.py keeps the
detected time as `predicted: { t }`; the user marks each one ✓ right, moves it to the real first
sighting (`verdict: moved`), or marks it ✗ no enemy (`false`), and ticks "How I spotted it"
(`howFound: { clues, note, moments }`). Prints each checked one, precision and timing by source
(health bar / hit / kill feed), the clues, and the misses: timestamps the user made and linked to an
Enemy icon inside a Defend with no detection near them. --frames DIR saves a frame of every clue
moment and of every wrong detection (DIR/<t>_<what>.jpg).
"""
import argparse, collections, colorsys, difflib, glob, json, math, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vod as vodlib  # noqa: E402

CACHE = os.path.expanduser('~/.cache/tag-vod')
BARS = os.path.join(CACHE, 'bars')
W, H = 1920, 1080
SB = (0, 40, 240, 340)  # x, y, w, h of the scoreboard crop read for team colours


def bars_bin():
    src = os.path.join(HERE, 'bars.swift')
    if not os.path.exists(BARS) or os.path.getmtime(BARS) < os.path.getmtime(src):
        os.makedirs(CACHE, exist_ok=True)
        subprocess.run(['swiftc', '-O', src, '-o', BARS], check=True)
    return BARS


def frame(video, t, crop=None):
    vf = f'crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}' if crop else 'null'
    return subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', video, '-frames:v', '1', '-vf', vf,
                           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout


def team_colours(video, times):
    """The enemy teams' tile colours: tall runs of one saturated, non-blue colour in the tile column."""
    x0, y0, w, h = SB
    found = []
    for t in times:
        d = frame(video, t, SB)
        if len(d) < w * h * 3:
            continue
        for x in range(70, 140, 6):
            run = []
            for y in range(h + 1):
                c = None
                if y < h:
                    i = (y * w + x) * 3
                    r, g, b = d[i], d[i + 1], d[i + 2]
                    hh, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                    if s > .5 and v > .5 and not .45 < hh < .72:  # not cyan/blue: that's us
                        c = (r, g, b)
                if c and (not run or dist(c, run[-1]) < 60):
                    run.append(c)
                    continue
                if len(run) >= 20:
                    found.append(tuple(sorted(p[k] for p in run)[len(run) // 2] for k in range(3)))
                run = [c] if c else []
    teams = []  # cluster
    for c in found:
        for tm in teams:
            if dist(tm['c'], c) < 45:
                tm['n'] += 1
                break
        else:
            teams.append({'c': c, 'n': 1})
    return [tm['c'] for tm in teams if tm['n'] >= 2]


def dist(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def excluded(x, y, w, h):
    return ((x < 480 and y < 360)              # scoreboard
            or (x > 1350 and y < 170)          # kill feed
            or y > 1000 or y < 25)             # bottom HUD, stream stats


def scan(video, a, b, fps, colours, maxd):
    """First confirmed enemy bar in [a, b): (t, x, y, w, h, rgb) or None."""
    if b - a < 0.5:
        return None
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', video,
                           '-vf', f'fps={fps}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    br = subprocess.Popen([bars_bin(), str(fps), f'{a:.2f}'], stdin=ff.stdout, stdout=subprocess.PIPE, text=True)
    ff.stdout.close()
    pending = []  # hits waiting for a second sighting
    hit = None
    try:
        for line in br.stdout:
            p = line.rstrip('\n').split('\t')
            t = float(p[0])
            pending = [q for q in pending if t - q[0] <= 1.25]
            if len(p) < 8:
                continue
            x, y, w, h = map(int, p[1:5])
            rgb = tuple(map(int, p[5].split(',')))
            if excluded(x, y, w, h) or not colours or min(dist(rgb, c) for c in colours) > maxd:
                continue
            first = next((q for q in pending if q[0] < t and abs(q[1] - x) < 250 and abs(q[2] - y) < 200), None)
            if first:
                hit = first
                break
            pending.append((t, x, y, w, h, rgb))
    finally:
        br.kill()
        ff.kill()
        br.wait()
        ff.wait()
    return hit


HP = re.compile(r'^\D{0,2}(\d{1,3})\s?/\s?(\d{3})$')


SQUAD = re.compile(r'^[LMH]\s+(\S{3,})$')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('0', 'o'))


def read_ocr(pattern):
    """From the OCR TSVs: {t: (hp, max)} from the health box (bottom left), the teammates' names in
    the squad list [(t, name)], our own name under it (the commonest), and {t: [(y, x, text)]} for
    the kill feed (top right)."""
    hp, squad, me, feed = {}, [], collections.Counter(), collections.defaultdict(list)
    for f in glob.glob(pattern):
        for line in open(f):
            p = line.rstrip('\n').split('\t')
            if len(p) < 6:
                continue
            t, x, y, text = float(p[0]), float(p[1]), float(p[2]), p[5].strip()
            if x < .2 and y > .75:
                m = HP.match(text)
                if m and int(m.group(1)) <= int(m.group(2)):
                    hp[t] = (int(m.group(1)), int(m.group(2)))
                m = SQUAD.match(text)
                if m and y < .9:
                    squad.append((t, norm(m.group(1))))
                elif y > .9 and not m and len(text) > 3:  # our own name, after the class icon's junk
                    me[norm(text.split()[-1])] += 1
            if x > .7 and .02 < y < .17:
                feed[t].append((y, x, text))
    return hp, squad, me.most_common(1)[0][0] if me else None, feed


def feed_rows(feed, t, names):
    """The kill-feed lines at second t that have one of our players in them (normalised text)."""
    rows = []
    for y, x, text in sorted(feed.get(t, [])):
        if rows and abs(rows[-1][0] - y) < .012:
            rows[-1][1].append(text)
        else:
            rows.append((y, [text]))
    out = []
    for _, texts in rows:
        n = norm(' '.join(texts))
        if any(nm in n or difflib.SequenceMatcher(None, nm, w).ratio() > .8
               for nm in names for w in [norm(x) for x in ' '.join(texts).split()]):
            out.append(n)
    return out


def first_feed(feed, names, a, b):
    """The first second in [a, b) a new line with one of our players shows in the kill feed."""
    recent = collections.deque()
    for t in sorted(x for x in feed if a - 8 <= x < b):
        while recent and recent[0][0] < t - 8:
            recent.popleft()
        rows = feed_rows(feed, t, names)
        new = [r for r in rows if not any(difflib.SequenceMatcher(None, r, q).ratio() > .6 for _, q in recent)]
        recent.extend((t, r) for r in rows)
        if t >= a and new:
            return max(a, t - 0.5), new[0]
    return None


def first_hit(hp, a, b, top):
    """The first second in [a, b) our health went down (by 8+), or None."""
    ts = sorted(t for t in hp if a - 3 <= t < b and hp[t][1] == top)
    for i in range(1, len(ts)):
        t0, t1 = ts[i - 1], ts[i]
        if t1 < a or t1 - t0 > 3 or hp[t1][0] > hp[t0][0] - 8:
            continue
        nxt = ts[i + 1] if i + 1 < len(ts) else None
        if nxt is None or nxt - t1 > 3 or hp[nxt][0] <= hp[t1][0] + 5:
            return max(a, t1 - 0.5), hp[t0][0], hp[t1][0]
    return None


def stretches(defend, events):
    """Cut a Defend at the enemy wipes and our wipes (resuming at our next spawn)."""
    a, b = defend['t'], defend['end']
    inside = sorted((e for e in events if a < e['t'] < b and e['type'] in ('team_wipe_enemy', 'team_wipe_ours')),
                    key=lambda e: e['t'])
    out, cur, why = [], a, 'defend start'
    for e in inside:
        if cur is None or e['t'] <= cur:  # we're wiped: wait for the respawn
            continue
        out.append((cur, e['t'], why))
        if e['type'] == 'team_wipe_enemy':
            cur, why = e['t'] + 1, 'after enemy wipe'
        else:
            sp = next((s['t'] for s in events if s['type'] == 'spawn' and e['t'] < s['t'] < b), None)
            cur, why = (sp, 'after our respawn') if sp else (None, '')
    if cur is not None:
        out.append((cur, b, why))
    return out


def report(key, frames):
    data = json.load(open(vodlib.DATA))
    v = (data.get('vods') or {}).get(key)
    if not v:
        sys.exit(key + ' is not in map-data.json')
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    source = lambda why: next((k for k, w in (('health bar', 'health bar'), ('hit', 'we took a hit'), ('kill feed', 'kill feed'))
                               if (why or '').startswith(w)), '?')
    kids = {(m, p['id'], c['id']): c for m, mp in data['maps'].items() for p in mp.get('pois', [])
            for c in p.get('children', [])}
    is_enemy = lambda l: bool(l and l.get('child')) and (kids.get((l.get('map'), l.get('poi'), l['child'])) or {}).get('type') == 'enemy'
    ts = v['timestamps']
    det = [x for x in ts if x.get('tag') == 'enemy_appears' and (x.get('predicted') or {}).get('t') is not None]
    by = collections.defaultdict(collections.Counter)
    offs = collections.defaultdict(list)
    clues = collections.Counter()
    shots = []
    unchecked = 0
    for x in det:
        p, h, src = x['predicted']['t'], x.get('howFound') or {}, source(x.get('why'))
        off = round(p - x['t'], 1) if abs(p - x['t']) >= .5 else 0  # +: detected late
        verdict = 'moved' if off else x.get('verdict')
        if not verdict and not h and not x.get('link'):
            unchecked += 1
            continue
        verdict = verdict or 'right'  # linked or explained without moving it: the time was right
        by[src][verdict] += 1
        if verdict != 'false':
            offs[src].append(off)
        res = {'right': 'right', 'moved': f'{abs(off)} s {"late" if off > 0 else "early"}', 'false': 'NO ENEMY'}[verdict]
        print(f'{fmt(p)} {src:<10} {res:<12} {x.get("why", "")}')
        if h.get('clues'):
            print('    spotted by: ' + ', '.join(h['clues']))
            clues.update(h['clues'])
        if h.get('note'):
            print('    note: ' + h['note'])
        for t in h.get('moments', []):
            print(f'    clue moment {fmt(t)} ({t - p:+.1f} s from the detection)')
            shots.append((t, 'clue'))
        if verdict != 'right':
            shots.append((p, 'detected-' + verdict))
    # Misses: the user's own enemy timestamps in a Defend, more than 3 s from any detection.
    defends = [x for x in ts if x.get('tag') == 'cashout_defend' and x.get('end') is not None]
    near = [y for x in det for y in (x['t'], x['predicted']['t'])]
    misses = [x for x in ts if x not in det and is_enemy(x.get('link'))
              and any(d['t'] <= x['t'] <= d['end'] for d in defends) and not any(abs(x['t'] - y) <= 3 for y in near)]
    for x in misses:
        print(f'{fmt(x["t"])} MISSED     {x.get("text", "")}')
        shots.append((x['t'], 'missed'))
    print()
    n = sum(sum(c.values()) for c in by.values())
    print(f'{len(det)} detected, {n} checked, {unchecked} not checked yet, {len(misses)} missed')
    for src, c in sorted(by.items()):
        k = sum(c.values())
        o = sorted(offs[src])
        tm = (f'; time off by median {o[len(o) // 2]:+.1f} s, within 1 s on {sum(abs(y) <= 1 for y in o)} of {len(o)}'
              if o else '')
        print(f'  {src}: {k} checked, {k - c["false"]} real ({c["right"]} right, {c["moved"]} moved, {c["false"]} no enemy){tm}')
    for c, k in clues.most_common():
        print(f'  spotted by {c}: {k}')
    if frames and shots:
        video = os.path.join(vodlib.VOD_DIR, key)
        if not os.path.exists(video):
            sys.exit('no video for ' + key + ' in vod_review/')
        os.makedirs(frames, exist_ok=True)
        for t, what in shots:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', video, '-frames:v', '1', '-q:v', '3',
                            os.path.join(frames, f'{t:.1f}_{what}.jpg')], check=False)
        print(f'{len(shots)} frames in {frames}')


def main():
    if sys.argv[1:2] == ['report']:
        ap = argparse.ArgumentParser(prog='enemy-appears.py report')
        ap.add_argument('key')
        ap.add_argument('--frames')
        a = ap.parse_args(sys.argv[2:])
        return report(a.key, a.frames)
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('tags')
    ap.add_argument('out')
    ap.add_argument('--fps', type=float, default=4)
    ap.add_argument('--dist', type=float, default=50)
    ap.add_argument('--only')
    ap.add_argument('--ids', help='structure.json, to name matches by id for --only')
    ap.add_argument('--shots')
    ap.add_argument('--ocr', required=True, help="the taggers' OCR TSVs (a glob)")
    a = ap.parse_args()
    matches = json.load(open(a.tags))['matches']
    ids = {}
    if a.ids:
        for s in json.load(open(a.ids)):
            for m in matches:
                if s.get('tag') and s['from'] <= m['start'] <= s['to']:
                    ids.setdefault(id(m), s['id'])
    only = set(a.only.split(',')) if a.only else None
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    hp, squad, me, feed = read_ocr(a.ocr)
    out = []
    for m in matches:
        name = ids.get(id(m), fmt(m['start']))
        if only and name not in only:
            continue
        evs = m['events']
        defends = [e for e in evs if e['type'] == 'cashout_defend']
        colours = team_colours(a.video, [d['t'] + 2 for d in defends] + [m['start'] + 30])
        tops = collections.Counter(v[1] for t, v in hp.items() if m['start'] <= t <= m['finish'])
        top = tops.most_common(1)[0][0] if tops else None
        mates = collections.Counter(n for t, n in squad if m['start'] <= t <= m['finish'] and len(n) >= 3)
        names = [n for n, c in mates.items() if c >= 20] + ([me] if me else [])
        print(f'{name} {m["map"]} teams {colours} max hp {top} squad {names}', flush=True)
        new = []
        for d in defends:
            for s, e, why in stretches(d, evs):
                dmg = first_hit(hp, s, e, top) if top else None
                # After an enemy wipe, the kill that wiped them shows in the feed a moment later.
                kf = first_feed(feed, names, s + (4 if why == 'after enemy wipe' else 0), e) if names else None
                if kf and (not dmg or kf[0] < dmg[0]):
                    dmg = None
                else:
                    kf = None
                hit = scan(a.video, s, (dmg or kf or [e])[0], a.fps, colours, a.dist)
                if hit:
                    t, x, y, w, h, rgb = hit
                    ev = {'t': round(t, 1), 'type': 'enemy_appears',
                          'why': f'health bar ({why}): {rgb[0]},{rgb[1]},{rgb[2]} at {x},{y}'}
                    # The scan's frames run ~0.25 s behind its times.
                    shot = (t + .25, f'crop=320:180:{min(max(x + w // 2 - 160, 0), W - 320)}:{min(max(y - 80, 0), H - 180)},'
                                     'scale=640:-1')
                elif dmg:
                    ev = {'t': round(dmg[0], 1), 'type': 'enemy_appears',
                          'why': f'we took a hit ({why}): health {dmg[1]} -> {dmg[2]}'}
                    shot = (dmg[0] + .5, 'scale=640:-1')
                elif kf:
                    ev = {'t': round(kf[0], 1), 'type': 'enemy_appears', 'why': f'kill feed ({why}): {kf[1]}'}
                    shot = (kf[0] + .5, 'scale=640:-1')
                else:
                    ev = shot = None
                if ev:
                    new.append(ev)
                if ev and a.shots:
                    os.makedirs(a.shots, exist_ok=True)
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{shot[0]:.2f}', '-i', a.video, '-frames:v', '1',
                                    '-vf', shot[1], os.path.join(a.shots, f'{ev["t"]:.1f}.png')], check=True)
                res = (f'bar {fmt(hit[0])} ({hit[0]:.2f}) {hit[5]} at {hit[1]},{hit[2]}' if hit
                       else f'hit {fmt(dmg[0])} ({dmg[0]:.1f}) health {dmg[1]} -> {dmg[2]}' if dmg
                       else f'feed {fmt(kf[0])} ({kf[0]:.1f}) {kf[1]}' if kf else 'none')
                print(f'  {fmt(s)}-{fmt(e)} {why:<18} -> {res}', flush=True)
        out.append({**{k: v for k, v in m.items() if k != 'events'}, 'events': new})
    json.dump({'matches': out}, open(a.out, 'w'), indent=1)


if __name__ == '__main__':
    main()
