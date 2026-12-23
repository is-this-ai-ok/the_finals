#!/usr/bin/env python3
"""Predicted Cashout Station of each Cashout Attack, and the spawns its attempts start from.

  attack.py split [KEY ...] [--dry-run]
  attack.py chain [KEY ...] [--dry-run]
  attack.py attempts KEY [T]
  attack.py todo KEY [MAP]
  attack.py backtest [KEY ...]
  attack.py frames KEY T [--out DIR]
  attack.py set KEY T STATION --why TEXT [--runner-up N] [--at X,Y]
  attack.py apply KEY FILE.json ... [--dry-run]

KEY: a VOD in map-data.json (none: every VOD). T: seconds or H:MM:SS.

What the user wants from an Attack (2026-12-17): first which station we attacked, then which spawn
the attack started from; the route and the staging spots are nice to have.

chain: the station from a Defend the user linked (never from a predicted one: that copies its
  errors), written as predicted { map, poi, runnerUp?, why, by: 'claude', made, chain } on the
  unlinked Attack, for the user to confirm with "Use prediction".
  - "after steal": the Attack starts as our Defend ends in a steal: the thief's box is at our
    Defend's station.
  - ends in our steal: a Defend starts with our Team Stole a Cashout as the Attack ends: we stole
    the box we were attacking.
  When both say something and disagree, the steal wins (Appoh 6:41:54: our box stolen at one
  station, then we stole another team's at another) and the other is the runner-up. Rerun after
  the user links Defends: chain predictions are refreshed (and dropped when their Defend is
  unlinked); any other prediction is left alone.

attempts: an Attack cut at our team wipes and the creator's coin-ins (`spawn.py coins`; the user,
  2026-12-21). Each attempt starts at the Attack's start or at the Spawn after a wipe or a coin-in;
  the one before a coin-in ends at the creator's death. The first one's spawn is the last Spawn up to SPAWN_BEFORE s before the
  start with no wipe of ours in between (we spawned and went for it; never the match's drop-in:
  we go for a vault first), else none (we were already
  out on the map), or the coin-in when the creator was dead as it started. Each ends in our wipe,
  the creator's death, our steal, or the Attack's end.

todo: the unlinked Attacks with no chain prediction: what's left for the attack-predictor.

backtest: what chain would say for every Attack the user linked, right or wrong per rule.

frames: per attempt, the drop-in (spawn -2 to +20 s every 2 s) or the Attack's start (-20 to
  +20 s every 5 s), then every 10 s to the attempt's end and its last 6 s every 2 s, with a contact
  sheet per attempt, in DIR (default /tmp/tag-vod/attack-frames/<vod>/<HHMMSS>/).
set / apply: Claude's prediction on the Attack at T, as station.py's (STATION "14" or "none",
  --runner-up, --at the station's estimated grid x,y; apply takes [{"t", "station", "runner_up",
  "at", "player", "why", "not_attack"}, ...] files; not_attack: predicted { notAttack: true }, for
  the app's "✗ Not an attack"). A chain prediction is replaced; a linked Attack is refused.
"""
import argparse, collections, json, math, os, subprocess, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vod as vodlib  # noqa: E402
import station as st  # noqa: E402
from station import station_index, hms, map_label, secs  # noqa: E402

NEAR = 3  # s between an Attack's start / end and the Defend's end / start in one chain
SPAWN_BEFORE = 90  # s: a Spawn this long before an Attack can be where it started from
MIN_PART = 5  # s: `split` drops shorter attempts
IN_DEFEND = 5  # s: a spawn during our Defend this close to the Attack's start is still its spawn


def is_spawn(x):
    return (x.get('text') or '').strip().lower() == 'spawn' and not x.get('tag')


def died(s):
    """A coin-in Spawn's death: the creator died at this time with a teammate alive."""
    return (s.get('coin') or {}).get('died') if s else None


def not_attack(x):
    """The user's verdict in VOD Review: this interval isn't a Cashout Attack (the tagging was wrong)."""
    return x.get('verdict') == 'not_attack'


def station_link(x, stations):
    l = x.get('link')
    return l['poi'] if l and not l.get('child') and l.get('poi') in stations else None


def chain_defends(ts, a):
    """(the Defend our box was stolen from just before, the Defend our steal starts as it ends)."""
    why = a.get('why') or ''
    defends = [x for x in ts if x.get('tag') == 'cashout_defend']
    # A first attempt cut by `split` starts at the respawn: the steal was at the Attack's original start.
    cut = a.get('cut') or {}
    t0 = cut['from'] if cut.get('n') == 1 else a['t']
    prev = next((d for d in defends if 'after steal' in why and d.get('end') is not None
                 and abs(d['end'] - t0) <= NEAR and 'stolen' in (d.get('why') or '')), None)
    steals = [x['t'] for x in ts if x.get('tag') == 'team_stole_cashout']
    nxt = next((d for d in defends if a.get('end') is not None and abs(d['t'] - a['end']) <= NEAR
                and any(abs(s - d['t']) <= NEAR for s in steals)), None)
    return prev, nxt


def chain_guess(ts, a, stations):
    """(poi, runner-up, defend id, why) from linked Defends, or None."""
    prev, nxt = chain_defends(ts, a)
    p, n = (station_link(d, stations) if d else None for d in (prev, nxt))
    name = lambda poi: stations[poi][1]
    wipes = [x['t'] for x in ts if x.get('tag') == 'team_wipe_ours']
    if n:
        why = f'Ends in our steal: the Defend at {hms(nxt["t"])}, which you linked to {name(n)}.'
        if p and p != n:
            why += (f' But our box was stolen at {name(p)} just before ({hms(prev["t"])} Defend): we may have gone for '
                    f'another team\'s cashout. Likely.')
            return n, p, nxt['id'], why
        why += ' The Defend before it (stolen) is there too.' if p else ''
        # Wiped during it: the attempt before the wipe was elsewhere in 3 of 12 (2026-12-17 review).
        w = next((w for w in wipes if a['t'] < w < (a.get('end') or a['t']) - NEAR), None)
        if w is not None:
            return n, None, nxt['id'], why + (f' But we were wiped at {hms(w)}: the attempt before it may have been '
                                              f'at another station. Likely; check the first attempt.')
        return n, None, nxt['id'], why + ' Sure.'
    if p:
        why = (f'After steal: our Defend at {hms(prev["t"])}, which you linked to {name(p)}, '
               'was stolen as this Attack starts: the thief\'s box is there.')
        # Wiped as our box was stolen: we went for another cashout after the respawn in 3 of 10 (2026-12-17 review).
        w = next((w for w in wipes if prev['t'] < w <= a['t'] + NEAR), None)
        if w is not None:
            return p, None, prev['id'], why + (f' But we were wiped at {hms(w)}: after the respawn we may have gone '
                                               f'for another cashout. Likely; check the first attempt.')
        return p, None, prev['id'], why + ' Sure.'
    return None


def needs_check(a):
    """A chain prediction the attack-predictor should check from the first attempt's frames."""
    p = a.get('predicted') or {}
    return bool(p.get('chain')) and 'check the first attempt' in (p.get('why') or '')


def attempts(ts, a):
    """[(start, end, spawn or None, how it ended)] for one Attack."""
    end = a.get('end') or a['t']
    wipes = sorted(x['t'] for x in ts if x.get('tag') == 'team_wipe_ours' and a['t'] - SPAWN_BEFORE <= x['t'] < end)
    spawns = sorted((x for x in ts if is_spawn(x) and a['t'] - SPAWN_BEFORE <= x['t'] < end), key=lambda x: x['t'])
    steal = next((x['t'] for x in ts if x.get('tag') == 'team_stole_cashout' and abs(x['t'] - end) <= NEAR), None)
    # A Spawn that another phase ended after was where that one started from, not this one.
    phase_ends = [x['end'] for x in ts if x is not a and x.get('tag') in vodlib.INTERVALS and x.get('end') is not None]
    # A spawn while our Defend runs was to defend it, not this Attack's, unless the box was being stolen
    # as we spawned (the user: carnifex 6:16:49 Galaxy "coming back" vs Appoh 6:18:22, 1 s before the steal).
    defends = [(x['t'], x['end']) for x in ts if x.get('tag') == 'cashout_defend' and x.get('end') is not None]
    # The match's first Spawn is the drop-in: we go for a vault first, so it's never an Attack's
    # (the user, 2026-12-22, luiboolin 3:43:15 Kyoto).
    match_t = max((x['t'] for x in ts if x.get('text') == 'Start' and x['t'] <= a['t']), default=None)
    drop_in = next((x for x in sorted(ts, key=lambda x: x['t']) if is_spawn(x) and match_t is not None and x['t'] >= match_t), None)
    first = None
    for s in spawns:
        if (s['t'] <= a['t'] and s is not drop_in and not any(s['t'] < w <= a['t'] for w in wipes)
                and not any(s['t'] < e < a['t'] - NEAR for e in phase_ends)
                and not (a['t'] - s['t'] > IN_DEFEND and any(d0 <= s['t'] < d1 for d0, d1 in defends))):
            first = s
    # Dead when the Attack starts (our wipe before it, the respawn after): the first attempt is that respawn.
    last_wipe = max((w for w in wipes if w <= a['t']), default=None)
    dead = last_wipe is not None and not any(last_wipe < s['t'] <= a['t'] for s in spawns)
    # The creator dead as it starts, coining in during it: the first attempt is the coin-in.
    dead = dead or any(died(s) is not None and died(s) <= a['t'] < s['t'] for s in spawns)
    starts = [(a['t'], first)] if not dead else []
    for s in spawns:
        if s['t'] > a['t']:
            starts.append((s['t'], s))
    out = []
    for i, (t0, s) in enumerate(starts):
        t1 = starts[i + 1][0] if i + 1 < len(starts) else end
        d = died(starts[i + 1][1]) if i + 1 < len(starts) else None
        w = next((w for w in wipes if t0 < w <= t1), None)
        if w is None and d is not None and t0 < d < t1:
            out.append((t0, d, s, 'the creator died'))
            continue
        how = 'our wipe' if w is not None else 'our steal' if steal is not None and i == len(starts) - 1 else 'attack ended'
        out.append((t0, w if w is not None else t1, s, how))
    return out


def map_of(x, start):
    # Older VODs' events have no map of their own: the match's Start has it.
    return x.get('map') or (start or {}).get('map')


def spawn_name(data, s):
    if not s:
        return '—'
    if s.get('link'):
        mp = data['maps'].get(s['link']['map'], {})
        same = [p for p in mp.get('pois', []) if p['type'] == 'spawn']
        p = next((q for q in same if q['id'] == s['link']['poi']), None)
        return f'Spawn {hms(s["t"])} = ' + (p.get('label') or f'Spawn {same.index(p) + 1}' if p else 'deleted icon')
    pr = s.get('predicted') or {}
    return f'Spawn {hms(s["t"])} ' + ('(predicted)' if pr.get('by') == 'claude' else '(not linked)')


def keys_of(data, keys):
    return keys or list(data['vods'])


def cmd_chain(keys, dry):
    data = vodlib.load_data()
    stations = station_index(data)
    n = dropped = 0
    for key in keys_of(data, keys):
        ts = sorted(data['vods'][key].get('timestamps', []), key=lambda x: x['t'])
        for a in ts:
            if a.get('tag') != 'cashout_attack' or a.get('link') or not_attack(a):
                continue
            old = a.get('predicted') or {}
            if old and not old.get('chain'):
                continue  # the attack-predictor's (or anyone's) own prediction: left alone
            g = chain_guess(ts, a, stations)
            if not g:
                if old:
                    del a['predicted']
                    dropped += 1
                continue
            poi, runner, did, why = g
            if old.get('poi') == poi and old.get('runnerUp') == runner and old.get('why') == why:
                continue
            a['predicted'] = {'map': stations[poi][0], 'poi': poi, 'why': why, 'by': 'claude',
                              'made': int(time.time() * 1000), 'chain': did}
            if runner:
                a['predicted']['runnerUp'] = runner
            n += 1
            print(f'{key[:30]:<30} {hms(a["t"])} {map_label(stations[poi][0]):<16} {stations[poi][1]:<20} {why}')
    print(f'{n} chain predictions written, {dropped} dropped' + (' (dry run, nothing written)' if dry else ''))
    if (n or dropped) and not dry:
        vodlib.write_data(data)


def cmd_attempts(key, t):
    data = vodlib.load_data()
    stations = station_index(data)
    ts = sorted(data['vods'][key]['timestamps'], key=lambda x: x['t'])
    start = None
    for a in ts:
        if a.get('text') == 'Start':
            start = a
        if a.get('tag') != 'cashout_attack' or (t is not None and abs(a['t'] - t) > 2):
            continue
        poi = station_link(a, stations) or (a.get('predicted') or {}).get('poi')
        where = ('' if not poi else stations[poi][1] + (' (linked)' if a.get('link') else ' (predicted)'))
        print(f'{hms(a["t"])}–{hms(a.get("end") or a["t"])} {map_label(map_of(a, start)):<16} {where:<34} [{a.get("why", "")}]')
        for i, (t0, t1, s, how) in enumerate(attempts(ts, a), 1):
            print(f'    attempt {i}: {hms(t0)}–{hms(t1)} from {spawn_name(data, s)}, ends: {how}')


def cmd_todo(key, only_map):
    data = vodlib.load_data()
    stations = station_index(data)
    ts = sorted(data['vods'][key]['timestamps'], key=lambda x: x['t'])
    start = None
    n = 0
    for a in ts:
        if a.get('text') == 'Start':
            start = a
        if a.get('tag') != 'cashout_attack' or a.get('link') or not_attack(a):
            continue
        check = needs_check(a)
        if (a.get('predicted') or {}).get('by') == 'claude' and not check:
            continue
        if only_map and map_label(map_of(a, start)) != only_map:
            continue
        prev, nxt = chain_defends(ts, a)
        waits = [f'{hms(d["t"])} Defend' for d in (prev, nxt) if d and not d.get('link')]
        linked = [f'{hms(d["t"])} Defend' for d in (prev, nxt) if d and d.get('link')]
        m = (start or {}).get('match') or {}
        n += 1
        if check:
            status = f'  chain says {stations[a["predicted"]["poi"]][1]} (Likely): check the first attempt'
        else:
            status = (f'  the {" / ".join(linked)} is linked: `attack.py chain` answers it' if linked
                      else f'  waits for the {" / ".join(waits)} to be linked' if waits else '  no chain')
        print(f'{hms(a["t"])}–{hms(a.get("end") or a["t"])} {map_label(map_of(a, start)):<16} {m.get("variant", "?"):<20} '
              f'{m.get("round", "?"):<8} [{a.get("why", "")}]' + status)
        for i, (t0, t1, s, how) in enumerate(attempts(ts, a), 1):
            print(f'    attempt {i}: {hms(t0)}–{hms(t1)} from {spawn_name(data, s)}, ends: {how}')
    print(f'{n} Attacks to predict')


def cmd_backtest(keys):
    data = vodlib.load_data()
    stations = station_index(data)
    score = collections.defaultdict(lambda: [0, 0])
    for key in keys_of(data, keys):
        ts = sorted(data['vods'][key].get('timestamps', []), key=lambda x: x['t'])
        for a in ts:
            actual = station_link(a, stations)
            if a.get('tag') != 'cashout_attack' or not actual:
                continue
            prev, nxt = chain_defends(ts, a)
            for rule, d in (('after steal', prev), ('ends in our steal', nxt)):
                got = station_link(d, stations) if d else None
                if got:
                    score[rule][got == actual] += 1
                    if got != actual:
                        print(f'miss: {key[:30]} {hms(a["t"])} {rule}: {stations[got][1]}, linked {stations[actual][1]}')
            g = chain_guess(ts, a, stations)
            if g:
                score['chain (both rules)'][g[0] == actual] += 1
                score['chain, Sure' if g[3].endswith('Sure.') else 'chain, Likely'][g[0] == actual] += 1
            else:
                score['no chain'][0] += 1
    for rule, (wrong, right) in score.items():
        print(f'{rule:<20} {right} right of {right + wrong}' if rule != 'no chain' else f'{rule:<20} {wrong} linked Attacks')
    print('Note: `vod.py propagate` links "after steal" Attacks from their Defend, so that rule can score itself.')


def cmd_split(keys, dry):
    """One Attack per attempt: cut at our team wipes, each respawn starting a new one (the user, 2026-12-17)."""
    data = vodlib.load_data()
    n_split = n_trim = 0
    for key in keys_of(data, keys):
        v = data['vods'][key]
        ts = sorted(v.get('timestamps', []), key=lambda x: x['t'])
        new_id = vodlib.id_maker()
        add = []
        for a in ts:
            if a.get('tag') != 'cashout_attack':
                continue
            parts = attempts(ts, a)
            # Under MIN_PART s isn't an attempt: we died as it started, or respawned as it ended.
            parts = [p for p in parts if p[1] - p[0] >= MIN_PART] or sorted(parts, key=lambda p: p[0] - p[1])[:1]
            if not parts or (len(parts) == 1 and parts[0][0] == a['t'] and parts[0][1] == (a.get('end') or a['t'])):
                continue
            # Cut again (a coin-in tagged later): its attempts keep the original start and are renumbered.
            orig, why = (a.get('cut') or {}).get('from', a['t']), a.get('why') or ''
            n0 = (a.get('cut') or {}).get('n', 1)
            for i, (t0, t1, s, how) in enumerate(parts, n0):
                # The first attempt keeps the Attack itself: its id, the user's link, notes and photos.
                x = a if i == n0 else {k: a[k] for k in ('tag', 'map', 'text') if k in a} | {'id': new_id()}
                x['t'], x['end'] = t0, t1
                x['cut'] = {'from': orig, 'n': i}
                if i > n0:
                    after = "the creator's coin-in" if died(s) is not None else 'our wipe'
                    base = why.split('; attempt ')[0]
                    x['why'] = f'{base}; attempt {i}, after {after}' if base else f'attempt {i}, after {after}'
                    add.append(x)
            if len(parts) > 1:
                n_split += 1
            else:
                n_trim += 1
            note = (a.get('howFound') or {}).get('note') or ''
            print(f'{key[:30]:<30} {hms(orig)} → ' + ', '.join(f'{hms(t0)}–{hms(t1)}' for t0, t1, *_ in parts)
                  + (' [linked: check its note]' if a.get('link') and len(parts) > 1 and note else ''))
        v['timestamps'] += add
        if add:
            # Number each Attack's attempts in time order again (a re-cut attempt's new parts come before later ones).
            groups = collections.defaultdict(list)
            for x in v['timestamps']:
                if x.get('tag') == 'cashout_attack' and x.get('cut'):
                    groups[x['cut']['from']].append(x)
            for xs in groups.values():
                for i, x in enumerate(sorted(xs, key=lambda x: x['t']), 1):
                    x['cut']['n'] = i
    print(f'{n_split} Attacks split into attempts, {n_trim} trimmed to their one attempt'
          + (' (dry run, nothing written)' if dry else ''))
    if (n_split or n_trim) and not dry:
        vodlib.write_data(data)


def attack_at(v, t):
    xs = [x for x in v['timestamps'] if x.get('tag') == 'cashout_attack']
    a = min(xs, key=lambda x: abs(x['t'] - t), default=None)
    if not a or abs(a['t'] - t) > 2:
        sys.exit(f'no Cashout Attack at {hms(t)}')
    return a


def cmd_frames(key, t, out):
    data = vodlib.load_data()
    ts = sorted(data['vods'][key]['timestamps'], key=lambda x: x['t'])
    a = attack_at(data['vods'][key], secs(t))
    video = st.video_of(key)
    if not video:
        sys.exit('no video for ' + key)
    out = out or os.path.join('/tmp/tag-vod/attack-frames', key.split('.')[0], hms(a['t']).replace(':', ''))
    for i, (t0, t1, s, how) in enumerate(attempts(ts, a), 1):
        times = ([s['t'] + o for o in range(-2, 21, 2)] if s else [a['t'] + o for o in range(-20, 21, 5)])
        times += list(range(int(times[-1]) + 10, int(t1) - 6, 10)) + [t1 - o for o in (6, 4, 2, 0)]
        times = sorted({round(x, 1) for x in times if x >= 0})
        d = os.path.join(out, f'attempt{i}')
        os.makedirs(d, exist_ok=True)
        for j, x in enumerate(times):
            # Full size: at 960 px the compass and the markers' metres misread (r2, 2026-12-18: 77 m read as 27).
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x:.2f}', '-i', video, '-frames:v', '1',
                            '-q:v', '3', os.path.join(d, f'{j:02d}_{hms(x).replace(":", "")}.jpg')], check=False)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', os.path.join(d, '[0-9][0-9]_*.jpg'),
                        '-vf', 'scale=400:-2,tile=6x4', '-frames:v', '1', os.path.join(d, 'sheet.jpg')], check=False)
        print(f'{d}: attempt {i} {hms(t0)}–{hms(t1)} from {spawn_name(data, s)}, ends: {how}')
        print('  frames: ' + ' '.join(hms(x) for x in times))


def cmd_set(key, t, station, why, data=None, runner_up=None, at=None, is_not_attack=False):
    write = data is None
    data = data or vodlib.load_data()
    v = data['vods'][key]
    a = attack_at(v, secs(t))
    if a.get('link'):
        sys.exit('that Attack is linked already')
    if not_attack(a):
        sys.exit('the user marked it as not a Cashout Attack')
    start = None
    for x in sorted(v['timestamps'], key=lambda x: x['t']):
        if x['t'] > a['t']:
            break
        if x.get('text') == 'Start':
            start = x
    m_id = map_of(a, start)
    if is_not_attack:
        # The predictor thinks it isn't an attack: shown in the app for the user's "✗ Not an attack".
        a['predicted'] = {'map': m_id, 'poi': None, 'why': why, 'by': 'claude', 'made': int(time.time() * 1000),
                          'notAttack': True}
        print(f'{hms(a["t"])} {map_label(m_id)} -> not an attack?')
        if write:
            vodlib.write_data(data)
        return
    stations = station_index(data)
    on_map = {n.split()[-1]: pid for pid, (m, n) in stations.items() if m == m_id}

    def resolve(x):
        x = str(x).strip().removeprefix('S')
        pid = x if x in stations else on_map.get(x)
        if not pid or stations[pid][0] != m_id:
            sys.exit(f'no station {x} on {map_label(m_id)}')
        return pid

    none = str(station).strip().lower() in ('none', '')
    poi = None if none else resolve(station)
    runner = resolve(runner_up) if runner_up not in (None, '', 'none') else None
    xy = st.parse_xy(at)
    if none and not xy:
        sys.exit('"none" needs the estimated spot (--at X,Y / "at")')
    if xy and poi:
        upm = st.map_scale(data, m_id) or st.KNOWN_UPM.get(m_id, 12)
        icons = [p for p in data['maps'][m_id]['pois'] if p['type'] == 'cashout_station']
        near = min(icons, key=lambda p: math.dist(st.grid_xy(p), xy))
        pick_m = math.dist(st.grid_xy(next(p for p in icons if p['id'] == poi)), xy) / upm
        if pick_m > st.CHECK_M:
            why += (f' [check: the pick is ~{pick_m:.0f} m from the estimated spot; nearest icon '
                    f'{stations[near["id"]][1]} ~{math.dist(st.grid_xy(near), xy) / upm:.0f} m]')
    a['predicted'] = {'map': m_id, 'poi': poi, 'why': why, 'by': 'claude', 'made': int(time.time() * 1000)}
    if runner:
        a['predicted']['runnerUp'] = runner
    if xy:
        a['predicted']['at'] = {'x': round(xy[0]), 'y': round(xy[1])}
    if write:
        vodlib.write_data(data)
    print(f'{hms(a["t"])} {map_label(m_id)} -> {stations[poi][1] if poi else "none (new station?)"}'
          + (f', runner-up {stations[runner][1]}' if runner else '') + (f', at {xy}' if xy else ''))


def cmd_apply(key, files, dry=False):
    data = vodlib.load_data()
    n = 0
    for f in files:
        for x in json.load(open(f)):
            try:
                cmd_set(key, x['t'], x.get('station', 'none'), x['why'], data, x.get('runner_up'), x.get('at'),
                        bool(x.get('not_attack')))
                n += 1
            except SystemExit as e:
                print(f'{x["t"]}: skipped ({e})')
    if not dry:
        vodlib.write_data(data)
    print(f'{n} predictions written' + (' (dry run, nothing written)' if dry else ''))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=('split', 'chain', 'attempts', 'todo', 'backtest', 'frames', 'set', 'apply'))
    ap.add_argument('key', nargs='*')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--why')
    ap.add_argument('--runner-up')
    ap.add_argument('--at')
    ap.add_argument('--out')
    a = ap.parse_args()
    if a.cmd == 'set':
        if len(a.key) != 3 or not a.why:
            sys.exit('set KEY T STATION --why TEXT')
        return cmd_set(a.key[0], a.key[1], a.key[2], a.why, runner_up=a.runner_up, at=a.at)
    if a.cmd == 'apply':
        return cmd_apply(a.key[0], a.key[1:], a.dry_run)
    if a.cmd == 'frames':
        return cmd_frames(a.key[0], a.key[1], a.out)
    if a.cmd == 'split':
        return cmd_split(a.key, a.dry_run)
    if a.cmd == 'chain':
        return cmd_chain(a.key, a.dry_run)
    if a.cmd == 'backtest':
        return cmd_backtest(a.key)
    if not a.key:
        sys.exit(a.cmd + ' KEY')
    if a.cmd == 'attempts':
        return cmd_attempts(a.key[0], secs(a.key[1]) if len(a.key) > 1 else None)
    return cmd_todo(a.key[0], a.key[1] if len(a.key) > 1 else None)


if __name__ == '__main__':
    main()
