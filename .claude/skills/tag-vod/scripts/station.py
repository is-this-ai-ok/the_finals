#!/usr/bin/env python3
"""Predicted / actual Cashout Station for each Cashout Defend, and what the user's answers teach.

  station.py predict KEY [--dry-run] [--k 3]
  station.py report KEY [--frames DIR]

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

Feature prints and reference frames are cached in ~/.cache/tag-vod/station/.
"""
import argparse, collections, concurrent.futures, json, math, os, subprocess, sys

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
    p = os.path.join(vodlib.VOD_DIR, key)
    return p if os.path.exists(p) else None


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
    data = json.load(open(vodlib.DATA))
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
    data = json.load(open(vodlib.DATA))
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


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=('predict', 'report'))
    ap.add_argument('key')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--k', type=int, default=3)
    ap.add_argument('--frames')
    a = ap.parse_args()
    if a.cmd == 'predict':
        cmd_predict(a.key, a.dry_run, a.k)
    else:
        cmd_report(a.key, a.frames)


if __name__ == '__main__':
    main()
