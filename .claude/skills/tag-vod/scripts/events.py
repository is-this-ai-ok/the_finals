#!/usr/bin/env python3
"""Candidate events for one match, from an ocr-scan.py TSV.

  events.py OCR.tsv FROM TO [--json]

FROM / TO: a range that contains the match (structure ranges are fine). Prints what the
on-screen text says happened, for the tagger to confirm with a few cropped frames:
  mode      round / mode cards (KNOCKOUT ROUND 1 RANKED CASHOUT, FINAL ROUND, POINT BREAK, ...)
  timer     the round timer's first readings, and the start they imply
  spawn     team-wipe respawns: when "TEAM RESPAWNING IN n" reaches zero
  finish    QUALIFIED / TEAM ELIMINATED / WINNERS banners (ELIMINATED alone is a death); the first one
            after the start is the finish (later ones are the summary screen's column headers)
  vault     "VAULT OPENED" / "OPENED VAULT" pop-ups, VAULT markers at <= 15 m
  cashout   cashout started / complete / stolen / reclaimed pop-ups, the STEAL / ATTACH prompts at the
            station, CASHOUT markers at <= 20 m
Vault and cashout candidates are only kept between the start and the finish, so lobby cards of the
rounds before and after don't show up.
  loadout   weapon / gadget / specialization names read in the HUD, most frequent first
With --json, also prints a draft "events" list (spawn at the start + team respawns, one vault /
cashout_station per cluster). It's a draft: the text gives visits, not confirmed sightings.
"""
import collections, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
INDEX = os.path.join(ROOT, 'tools', 'loadout-icons', 'index.json')

DIST = re.compile(r'^(\d{1,3})\s?M$')
MODE = re.compile(r'KNOCKOUT ROUND \d|FINAL ROUND|RANKED|CASHOUT$|TOURNAMENT|POINT BREAK|QUICK CASH|BANK IT|'
                  r'POWER SHIFT|TERMINAL ATTACK|HEAD ?2 ?HEAD|WORLD TOUR|PRACTICE|ORBITAL')
TIMER = re.compile(r'^(\d{1,2}):(\d{2})$')
VAULT_POP = re.compile(r'VAULT OPENED|OPENED [VM]AULT')
# Pop-ups, plus the interaction prompts shown at the station itself (E STEAL / E ATTACH).
CASH_POP = re.compile(r'CASHOUT (STARTED|COMPLETE)|STARTED (A )?CASHOUT|STOLE|RECLAIMED CASHOUT|HOLD TO STEAL|'
                      r'HOLD TO DEPOSIT|DEPOSIT|^(E )?STEAL$|^(E )?ATTACH$')
FINISH = re.compile(r'^QUALIFIED|TEAM ELIMINATED|WINNERS|KNOCKED OUT')


def read(tsv, a, b):
    frames = collections.defaultdict(list)
    with open(tsv) as f:
        for line in f:
            p = line.rstrip('\n').split('\t')
            if len(p) < 6:
                continue
            t = float(p[0])
            if a <= t <= b:
                frames[t].append((float(p[1]), float(p[2]), float(p[3]), float(p[4]), p[5].strip().upper()))
    return dict(sorted(frames.items()))


def near_distance(boxes, box):
    """Distance (m) shown next to an objective marker: just above or below it."""
    x, y, w, h, _ = box
    best = None
    for x2, y2, w2, h2, s2 in boxes:
        m = DIST.match(s2)
        if m and abs((x2 + w2 / 2) - (x + w / 2)) < 0.05 and abs(y2 - y) < 0.07:
            d = int(m.group(1))
            best = d if best is None else min(best, d)
    return best


def clusters(items, gap):
    out = []
    for t, why in sorted(items):
        if out and t - out[-1][-1][0] <= gap:
            out[-1].append((t, why))
        else:
            out.append([(t, why)])
    return out


def runs(times, gap=3):
    out = []
    for t in sorted(times):
        if out and t - out[-1][1] <= gap:
            out[-1][1] = t
        else:
            out.append([t, t])
    return ' '.join(f'{a:.0f}' if a == b else f'{a:.0f}-{b:.0f}' for a, b in out)


def main():
    args = [x for x in sys.argv[1:] if x != '--json']
    tsv, a, b = args[0], float(args[1]), float(args[2])
    frames = read(tsv, a, b)

    modes = collections.OrderedDict()
    timers, respawn, solo, deaths, finish, vault, cash = [], [], [], [], collections.defaultdict(list), [], []
    for t, boxes in frames.items():
        for box in boxes:
            x, y, w, h, s = box
            m = MODE.search(s)
            if m and len(s) < 60:
                modes.setdefault(s, []).append(t)
            m = TIMER.match(s)
            if m and 0.35 < x < 0.65 and y < 0.15:
                timers.append((t, int(m.group(1)) * 60 + int(m.group(2))))
            m = re.search(r'TEAM RESPAWNING IN\s*(\d+)', s)
            if m:
                respawn.append((t, int(m.group(1))))
            if 'RESPAWN AVAILABLE' in s:
                solo.append(t)
            if s == 'ELIMINATED':
                deaths.append(t)
            m = FINISH.search(s)
            if m:
                finish[m.group(0)].append(t)
            if VAULT_POP.search(s):
                vault.append((t, 'popup'))
            if CASH_POP.search(s) and not re.match(r'^\S\. ', s):  # not the rules card ("2. DEPOSIT A CASHBOX")
                cash.append((t, 'popup:' + CASH_POP.search(s).group(0)))
            if s in ('VAULT', 'MAULT'):
                d = near_distance(boxes, box)
                if d is not None and d <= 15:
                    vault.append((t, f'marker {d}m'))
            # (x > 0.9: the objective list on the right, not a marker in the world)
            if s in ('CASHOUT', 'CASHOUR', 'CASHOD') and x < 0.9:
                d = near_distance(boxes, box)
                if d is not None and d <= 20:
                    cash.append((t, f'marker {d}m'))

    print(f'range {a:.0f}-{b:.0f}: {len(frames)} frames with text')
    print('mode:')
    for s, ts in modes.items():
        print(f'  {s!r}: {runs(ts, 10)}')
    start = None
    if timers:
        t0, v0 = timers[0]
        top = max(v for _, v in timers[:30])
        start = t0 - (top - v0)
        print(f'timer: first read {v0 // 60}:{v0 % 60:02d} at {t0:.0f}, highest early reading {top // 60}:{top % 60:02d}'
              f' -> the HUD (and the match) starts about {start:.0f}; the clock may have run a second or two before')
    else:
        print('timer: not read')
    end = min((t for v in finish.values() for t in v if start is None or t > start), default=None)
    if start is not None or end is not None:
        lo, hi = (start if start is not None else a) - 5, end if end is not None else b
        vault = [(t, w) for t, w in vault if lo <= t <= hi]
        cash = [(t, w) for t, w in cash if lo <= t <= hi]
    spawns = []
    for c in clusters(respawn, 20):
        t, n = c[-1]
        spawns.append(t + n)
    print('spawn (team respawn, countdown at zero): ' + (' '.join(f'{t:.0f}' for t in spawns) or 'none'))
    print(f'individual respawns ("RESPAWN AVAILABLE"): {runs(solo, 10) or "none"}')
    print(f'player deaths ("ELIMINATED"): {runs(deaths, 5) or "none"}')
    print(f'finish: {end:.0f}' if end is not None else 'finish: none read', end='')
    print(' (' + '; '.join(f'{k} {runs(v, 5)}' for k, v in finish.items()) + ')' if finish else '')
    vc = clusters(vault, 45)
    print('vault:')
    for c in vc:
        print(f'  {c[0][0]:.0f}-{c[-1][0]:.0f}: ' + ', '.join(sorted({w for _, w in c})))
    cc = clusters(cash, 40)
    print('cashout:')
    for c in cc:
        print(f'  {c[0][0]:.0f}-{c[-1][0]:.0f}: ' + ', '.join(sorted({w for _, w in c})))

    if os.path.exists(INDEX):
        idx = json.load(open(INDEX))
        names = {n.upper(): n for cat in ('specializations', 'weapons', 'gadgets') for n in idx[cat]}
        cnt = collections.Counter()
        for boxes in frames.values():
            seen = {s for *_, s in boxes}
            for k, n in names.items():
                if k in seen:
                    cnt[n] += 1
        print('loadout names in the HUD: ' + ', '.join(f'{n} ({c})' for n, c in cnt.most_common(12)))

    if '--json' in sys.argv:
        ev = []
        if start is not None:
            ev.append({'t': round(start, 1), 'type': 'spawn', 'why': 'match start (timer)'})
        ev += [{'t': t, 'type': 'spawn', 'why': 'team respawn'} for t in spawns]
        ev += [{'t': c[0][0], 'type': 'vault', 'why': c[0][1]} for c in vc]
        ev += [{'t': c[0][0], 'type': 'cashout_station', 'why': c[0][1]} for c in cc]
        print(json.dumps(sorted(ev, key=lambda e: e['t'])))


if __name__ == '__main__':
    main()
