#!/usr/bin/env python3
"""Candidate events for one match, from an ocr-scan.py TSV (and scoreboard.py's TSV).

  events.py OCR.tsv FROM TO [--scoreboard SB.tsv] [--json]

FROM / TO: a range that contains the match (structure ranges are fine). Prints what the
on-screen text says happened, for the tagger to confirm with a few cropped frames:
  mode      round / mode cards (KNOCKOUT ROUND 1 RANKED CASHOUT, FINAL ROUND, POINT BREAK, ...),
            and the round they give (Round 1 / Round 2 / Final)
  timer     the round timer's first readings, and the start they imply
  spawn     team-wipe respawns: when "TEAM RESPAWNING IN n" reaches zero
  finish    QUALIFIED / TEAM ELIMINATED / WINNERS banners (ELIMINATED alone is a death); the first one
            after the start is the finish (later ones are the summary screen's column headers);
            plus the result they and any "3RD PLACE" text suggest
  team      our team's name (the squad panel, bottom left)
  banners   the centre pop-ups TEAM STARTED CASHOUT, CASHOUT COMPLETE, TEAM OPENED VAULT (or VAULT OPENED BONUS),
            TEAM STOLE A CASHOUT (first second of each); the announcer's subtitles further down
            and the objective list don't count
  wipes     team-wipe lines in the kill feed (top right; team names instead of players): our team
            on the left (the killer side) = an enemy team wiped, on the right = our team wiped.
            With --scoreboard, also: our tile's respawn countdown (our wipe), and another team's
            countdown starting with our own kill / assist pop-up (an enemy wipe, "check it")
  phases    with --scoreboard: Cashout Defend / Cashout Attack intervals (see conventions.md)
  loadout   weapon / gadget / specialization names read in the HUD, most frequent first
Everything is kept only between the start and the finish, so lobby cards of the rounds before
and after don't show up. With --json, also prints a draft "events" list.
"""
import collections, difflib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
INDEX = os.path.join(ROOT, 'tools', 'loadout-icons', 'index.json')

DIST = re.compile(r'^(\d{1,3})\s?M$')
MODE = re.compile(r'KNOCKOUT ROUND \d|FINAL ROUND|RANKED|CASHOUT$|TOURNAMENT|POINT BREAK|QUICK CASH|BANK IT|'
                  r'POWER SHIFT|TERMINAL ATTACK|HEAD ?2 ?HEAD|WORLD TOUR|PRACTICE|ORBITAL')
TIMER = re.compile(r'^(\d{1,2}):(\d{2})$')
FINISH = re.compile(r'^QUALIFIED|TEAM ELIMINATED|WINNERS|KNOCKED OUT')
PLACE = re.compile(r'\b([1-8])\s?(ST|ND|RD|TH)\s+PLACE')
# The centre pop-ups for our team (OCR often garbles a letter or two). When the creator does it
# themself, it reads CASHOUT STARTED / CASHOUT STOLEN / VAULT OPENED (… BONUS) instead of TEAM
# STARTED CASHOUT / TEAM STOLE A CASHOUT / TEAM OPENED VAULT.
BANNERS = {
    'team_started_cashout': re.compile(r'TEA\w{0,2}\s*STARTED\s*CASH|CASH\w{0,3}\s*STARTED'),
    'cashout_complete': re.compile(r'CASH\w{0,3}\s*COMPLET'),
    'team_opened_vault': re.compile(r'TEA\w{0,2}\s*OPENED\s*[VM]AULT|[VM]AULT\s*OPENED\s*BONUS'),
    'team_stole_cashout': re.compile(r'TEA\w{0,2}\s*STOLE\s*A?\s*CASH|CASH\w{0,3}\s*STOLEN'),
}
TEAM = re.compile(r'\bTHE\s?[A-Z][A-Z\']{2,}(?:\s[A-Z][A-Z\']{2,})?')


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


def near_distance(boxes, box, above=0.07):
    """Distance (m) shown next to an objective marker: just above or below it (a CASHOUT label has
    the station icon between it and the distance: above=0.12)."""
    x, y, w, h, _ = box
    best = None
    for x2, y2, w2, h2, s2 in boxes:
        m = DIST.match(s2)
        if m and abs((x2 + w2 / 2) - (x + w / 2)) < 0.05 and -above < y2 - y < 0.07:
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


def norm_team(s):
    m = TEAM.search(s.replace('0', 'O'))
    return m.group(0).replace('THE', 'THE ', 1).replace('  ', ' ') if m else None


def same_team(a, b):
    return difflib.SequenceMatcher(None, a, b).ratio() > 0.75


def read_scoreboard(path, a, b, countdowns):
    """{t: None (unreadable) or [(us, cash, amount)]} from scoreboard.py's TSV. Adds (t, us) to
    countdowns for each row showing a wiped team's respawn countdown of 20 s or more."""
    out = {}
    with open(path) as f:
        for line in f:
            t, _, rest = line.rstrip('\n').partition('\t')
            t = float(t)
            if not a <= t <= b:
                continue
            if rest.strip() == '?':
                out[t] = None
                continue
            rows = []
            for cell in rest.split():
                _, us, cash, _, amount, count = cell.split(':')
                rows.append((us == 'us', cash == '+', None if amount == '-' else int(amount)))
                if count != '-' and int(count) >= 20:
                    countdowns.append((t, us == 'us'))
            out[t] = rows
    return dict(sorted(out.items()))


def smooth(series, win=2):
    """Majority over t-win..t+win of the readable seconds (flicker, flashes, the steal blinking)."""
    keys = list(series)
    out = {}
    for i, t in enumerate(keys):
        vals = [series[k] for k in keys[max(0, i - win):i + win + 1] if series[k] is not None]
        out[t] = None if not vals else collections.Counter(vals).most_common(1)[0][0]
    return out


def phases(sb, banners, markers, final, start, end):
    """Cashout Defend and Cashout Attack intervals: [(t, end, type, why)]. See conventions.md."""
    ts = [t for t in sb if start <= t <= end]
    if not ts:
        return []
    raw = {t: None if sb[t] is None else any(u and c for u, c, _ in sb[t]) for t in ts}
    ours = smooth(raw)
    held = smooth(raw, 4)  # steadier, for Defends with no banner
    others = smooth({t: None if sb[t] is None else sum(1 for u, c, _ in sb[t] if c and not u) for t in ts})
    # The "+ $N" of the other teams' cashouts, and of ours, read in the last few seconds.
    amounts, mine = {}, {}
    for i, t in enumerate(ts):
        recent = [sb[k] for k in ts[max(0, i - 4):i + 1] if sb[k]]
        amounts[t] = {amt for rows in recent for u, c, amt in rows if c and not u and amt}
        mine[t] = {amt for rows in recent for u, c, amt in rows if c and u and amt}

    def lost(i):
        """Our "+ $N" is gone from ts[i] on: 5 readable seconds in a row without it."""
        n = 0
        for k in ts[i:]:
            if raw[k] is None:
                continue
            if raw[k]:
                return False
            n += 1
            if n >= 5:
                return True
        return n > 0

    out = []
    completes = banners.get('cashout_complete', [])
    stolen_at, no_banner_completes = [], []

    def defend(s0, why0):
        e, why, held_amt = None, None, set()
        for i, t in enumerate(ts):
            if t >= s0 + 2 and raw[t] is False and lost(i):
                e = t
                held_amt = mine[ts[i - 1]] if i else set()
                break
        c = next((c for c in completes if s0 < c <= (e if e is not None else end) + 3), None)
        if c is not None:
            e, why = c, 'complete'
        elif e is not None and held_amt and not any(held_amt & amounts[k] for k in ts if e <= k <= e + 6):
            # Gone, and no other row picked up its "+ $N": completed with no pop-up read (we were
            # often on the respawn screen).
            why = 'complete, no banner'
            no_banner_completes.append(e)
        elif e is not None:
            why = 'stolen'
            stolen_at.append(e)
        else:
            e, why = end, 'until finish'
        if sum(1 for t in ts if s0 <= t <= e and raw[t] is None) > (e - s0) / 2:
            why += ', scoreboard unreadable'
        out.append((s0, e, 'cashout_defend', why0 + why))
        return e

    # Defend: from our TEAM STARTED CASHOUT / TEAM STOLE A CASHOUT to CASHOUT COMPLETE, or the second
    # our row loses its "+ $N" for good (stolen).
    t_done = -1
    for s0 in sorted(banners.get('team_started_cashout', []) + banners.get('team_stole_cashout', [])):
        if s0 >= t_done:
            t_done = defend(s0, '')
    # Our "+ $N" with no banner read (overlay, missed text): still a Defend.
    covered = lambda t: any(a - 3 <= t <= b + 3 for a, b, typ, _ in out if typ == 'cashout_defend')
    for t in ts:
        if held[t] and raw[t] and not covered(t):
            run = [k for k in ts if t <= k <= t + 8]
            if sum(1 for k in run if held[k]) >= 7:
                defend(t, 'no banner, ')

    # Attack. Starts: our cashout was just stolen; enough other teams hold one (2 in Rounds 1 and 2,
    # 1 in the Final) while we don't; or one does and we're within 30 m of a station showing its amount.
    # Ends: TEAM STOLE A CASHOUT (or we hold the attacked cashout's amount: the banner was missed), the
    # attacked cashout's "+ $N" going (no target known: too few bars left), or the finish.
    need = 1 if final else 2
    stole = banners.get('team_stole_cashout', [])
    near = {}  # t -> the scoreboard amount shown on a CASHOUT marker within 30 m (or None: not read)
    for t, d, amt in markers:
        if d <= 30:
            known = {x for k in ts if abs(k - t) <= 5 for x in amounts.get(k, ())}
            hit = next((x for x in known if amt in (str(x), '5' + str(x))), None) if amt else None
            near.setdefault(t, set()).add(hit)
    i, n = 0, len(ts)
    while i < n:
        t = ts[i]
        why, target = None, set()
        if any(abs(t - x) <= 1 for x in stolen_at) and others[t]:
            why = 'after steal'
            target = set(amounts[t])
        elif others[t] is not None and others[t] >= need and ours[t] is False:
            why = '1 other bar (final)' if final else '2+ other bars'
        elif others[t] and ours[t] is False:
            hits = [k for k in ts[i:i + 15] if near.get(k) and (near[k] & amounts[k] or not amounts[k])]
            if len(hits) >= 3:
                why = 'near station'
                target = set().union(*(near[k] & amounts[k] for k in hits))
                t = hits[0]
                # Back to the first marker showing that cashout (its distance isn't always read),
                # while it's still the only one held and not by us.
                for k in reversed([k for k in ts if t - 40 <= k < t]):
                    if ours[k] is not False or not others[k]:
                        break
                    # (a marker within 30 m counts even when its amount wasn't read: it's often not)
                    if any(m[0] == k and (m[1] <= 30 or (m[2] and any(m[2] in (str(x), '5' + str(x)) for x in target)))
                           for m in markers):
                        t = k
                i = ts.index(t)
        if not why:
            i += 1
            continue
        e, low = None, 0
        for j in range(i + 1, n):
            k = ts[j]
            if any(t < x <= k for x in stole):
                e = next(x for x in stole if t < x <= k)
                break
            if target and target & mine[k] and ours[k]:
                e = k
                break
            for amt in near.get(k, ()):
                if amt in amounts[k]:
                    target.add(amt)
            if others[k] is None:
                continue
            alive = (target & amounts[k]) if target and amounts[k] else None
            ok = others[k] >= 1 if (alive or (target and not amounts[k])) else others[k] >= (need if why.startswith(('1', '2')) else 1)
            low = 0 if ok else low + 1
            if low >= 3:
                e = ts[j - 2]
                break
        e = e if e is not None else end
        if e - t >= 5:
            out.append((t, e, 'cashout_attack', why + (', single bar: check it' if why == 'near station' else '')))
        i = ts.index(e) + 1 if e in ts else n
    out += [(t, None, 'cashout_complete', 'scoreboard (no pop-up read)') for t in no_banner_completes]
    return sorted(out, key=lambda p: p[0])


def main():
    args = [x for x in sys.argv[1:] if x != '--json']
    sb_path = None
    if '--scoreboard' in args:
        k = args.index('--scoreboard')
        sb_path = args[k + 1]
        del args[k:k + 2]
    tsv, a, b = args[0], float(args[1]), float(args[2])
    frames = read(tsv, a, b)

    modes = collections.OrderedDict()
    timers, respawn, solo, deaths, ourkills, finish = [], [], [], [], [], collections.defaultdict(list)
    banners, places, squad, feed, markers = collections.defaultdict(list), [], collections.Counter(), [], []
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
            # Our own kill / assist pop-up ("ELIMINATED <name>", "ASSIST"; ELIMINATED alone is our death).
            if 0.25 < x < 0.75 and 0.6 < y < 0.78 and re.match(r'ELIMINATED\s+\S|ASSIST\b', s):
                ourkills.append(t)
            m = FINISH.search(s)
            if m:
                finish[m.group(0)].append(t)
            m = PLACE.search(s)
            if m:
                places.append((t, f'{m.group(1)}{ {"1": "st", "2": "nd", "3": "rd"}.get(m.group(1), "th")} place'))
            # Centre pop-ups (y 0.6-0.78); the announcer's subtitles are at y ~0.86.
            if 0.25 < x < 0.75 and 0.6 < y < 0.78:
                for typ, rx in BANNERS.items():
                    if rx.search(s):
                        banners[typ].append(t)
                # VAULT OPENED with its BONUS read as a separate box on the same line. (VAULT OPENED
                # with no BONUS is the score line under it, "+500": not a pop-up.)
                if re.search(r'[VM]AULT\s*OPENED$', s) and any(
                        'BONUS' in s2 and abs(y2 - y) < 0.015 and x2 > x for x2, y2, w2, h2, s2 in boxes):
                    banners['team_opened_vault'].append(t)
            if x < 0.15 and 0.64 < y < 0.73:
                team = norm_team(s)
                if team:
                    squad[team] += 1
            if x > 0.7 and y < 0.17:
                team = norm_team(s)
                if team:
                    feed.append((t, x, team, s))
            # (x > 0.9: the objective list on the right, not a marker in the world)
            if re.match(r'^CASH\w{2,4}$', s) and x < 0.9:
                d = near_distance(boxes, box, above=0.12)
                # The cashbox's value under the label; "$8000" is often read "58000".
                amt = next((re.sub(r'\D', '', s2) for x2, y2, w2, h2, s2 in boxes
                            if re.match(r'^[$S5]?\d{4,6}$', s2) and abs(x2 - x) < 0.04 and 0 < y2 - y < 0.05), None)
                if d is not None:
                    markers.append((t, d, amt))

    print(f'range {a:.0f}-{b:.0f}: {len(frames)} frames with text')
    print('mode:')
    for s, ts in modes.items():
        print(f'  {s!r}: {runs(ts, 10)}')
    # The round: the label at the very top left (before the match and on and off during it), or
    # the bracket's "TOURNAMENT/ FINAL ROUND" heading. Not the bracket itself: it lists every round.
    seen = collections.Counter()
    for t, boxes in frames.items():
        for x, y, w, h, s in boxes:
            if (x < 0.12 and y < 0.06) or s.startswith('TOURNAMENT/'):
                m = re.search(r'KNOCKOUT ROUND\W{0,2}(\d)|FINAL ROUND', s)
                if m:
                    seen[f'Round {m.group(1)}' if m.group(1) else 'Final'] += 1
    rnd = seen.most_common(1)[0][0] if seen else None
    print(f'round: {rnd or "not read"}' + (f'  (labels: {dict(seen)})' if len(seen) > 1 else ''))
    start = None
    # A round's clock starts at about 9:30 (it runs from the deploy, then sits at 9:00 a while); a
    # final's at 14:00, ranked or not. Anything higher is a misread, and so is a reading no
    # neighbour agrees with ("17:16" once in a 13:xx stretch): either would put the start late.
    timers = [(t, v) for t, v in timers if v <= (14 * 60 + 45 if rnd in ('Final', None) else 9 * 60 + 45)]
    timers = [(t, v) for t, v in timers
              if any(0 < abs(t2 - t) <= 5 and (abs((t2 + v2) - (t + v)) <= 2 or v2 == v) for t2, v2 in timers)]
    if timers:
        # A counting-down clock keeps t + v the same. Readings higher than the highest of the
        # biggest such group are misreads, even in pairs (11:50 11:49 read as 17:50 17:49 put an
        # Appoh final's start 2 min late and dropped its first vault). Readings while the clock
        # sits at its start value (lower t + v) stay.
        c = max(timers, key=lambda r: sum(abs((t + v) - (r[0] + r[1])) <= 2 for t, v in timers))
        ceiling = max(v for t, v in timers if abs((t + v) - (c[0] + c[1])) <= 2)
        timers = [(t, v) for t, v in timers if v <= ceiling]
        # From the first reading near the clock's highest value: a stray low one before the match
        # (the previous screen's 0:02) isn't the start.
        top = max(v for _, v in timers)
        t0, v0 = next((t, v) for t, v in timers if v >= top - 60)
        start = t0 - (top - v0)
        print(f'timer: first read {v0 // 60}:{v0 % 60:02d} at {t0:.0f}, highest early reading {top // 60}:{top % 60:02d}'
              f' -> the HUD (and the match) starts about {start:.0f}; the clock may have run a second or two before')
    else:
        print('timer: not read')
    end = min((t for v in finish.values() for t in v if start is None or t > start), default=None)
    lo, hi = (start if start is not None else a) - 5, end if end is not None else b
    spawns = []
    for c in clusters(respawn, 20):
        t, n = c[-1]
        spawns.append(t + n)
    print('spawn (team respawn, countdown at zero): ' + (' '.join(f'{t:.0f}' for t in spawns) or 'none'))
    print(f'individual respawns ("RESPAWN AVAILABLE"): {runs(solo, 10) or "none"}')
    print(f'player deaths ("ELIMINATED"): {runs(deaths, 5) or "none"}')
    print(f'finish: {end:.0f}' if end is not None else 'finish: none read', end='')
    print(' (' + '; '.join(f'{k} {runs(v, 5)}' for k, v in finish.items()) + ')' if finish else '')
    first = next((k for k, v in finish.items() if end in v), None)
    after = [p for t, p in places if end is not None and end - 5 <= t <= end + 60]
    result = ('Winner' if first == 'WINNERS' else 'Qualified' if first == 'QUALIFIED'
              else collections.Counter(after).most_common(1)[0][0] if after else None)
    print(f'result: {result or "not read (read the placement on the screen after the finish)"}'
          + (f'  (place text seen: {", ".join(sorted(set(after)))})' if after else ''))

    ours = squad.most_common(1)[0][0] if squad else None
    print(f'team: {ours or "not read"}')
    first_of = {typ: [c[0][0] for c in clusters([(t, '') for t in v if lo <= t <= hi], 12)] for typ, v in banners.items()}
    for typ in BANNERS:
        print(f'{typ}: ' + (' '.join(f'{t:.0f}' for t in first_of.get(typ, [])) or 'none'))
    # Pop-ups left out as before the start / after the finish: lobby cards of the next round, or a
    # start or finish read wrong. Moving the start or finish by hand doesn't bring these back.
    left_out = {typ: [c[0][0] for c in clusters([(t, '') for t in v if not lo <= t <= hi], 12)] for typ, v in banners.items()}
    for typ, v in left_out.items():
        if v:
            print(f'  left out (outside {lo:.0f}-{hi:.0f}): {typ} ' + ' '.join(f'{t:.0f}' for t in v))

    # Kill-feed team wipes: in one line the killer is left (x < ~0.86) and the wiped team right.
    wipes = []
    if ours:
        hits = collections.defaultdict(list)
        for t, x, team, s in feed:
            if not lo <= t <= hi:
                continue
            if same_team(team, ours):
                killer = x < 0.86 or s.rstrip().endswith(('>', '≥'))
                inline = [n for n in TEAM.findall(s.replace('0', 'O')) if not same_team(n, ours)]
                if inline and s.find(inline[0]) < s.upper().find(ours.split()[-1][:4]):
                    killer = False
                hits['team_wipe_enemy' if killer else 'team_wipe_ours'].append((t, ''))
        for typ, v in hits.items():
            wipes += [(c[0][0], typ, 'kill feed') for c in clusters(v, 15)]
    for t, typ, _ in sorted(wipes):
        print(f'{typ}: {t:.0f}')

    ph = []
    if sb_path:
        countdowns = []
        ph = phases(read_scoreboard(sb_path, a, b, countdowns), first_of, markers, rnd == 'Final',
                    start if start is not None else a, end if end is not None else b)
        # Our tile showing the respawn countdown: our wipe, if the kill feed didn't give it. (Other
        # teams' countdowns don't say who wiped them; the kill feed only shows our team's fights.)
        for typ, us in (('team_wipe_ours', True),):
            for c in clusters([(t, '') for t, u in countdowns if u == us and lo <= t <= hi], 20):
                t = c[0][0] - 1  # the countdown starts about a second after the wipe line
                # Without TEAM RESPAWNING after it, it's our tile's icon misread as a number.
                if not any(0 < sp - t <= 45 for sp in spawns):
                    print(f'{typ}: {t:.0f}? (scoreboard countdown, but no team respawn after it: dropped)')
                    continue
                if not any(w == typ and abs(t - x) <= 8 for x, w, _ in wipes):
                    wipes.append((t, typ, 'scoreboard countdown'))
                    print(f'{typ}: {t:.0f} (scoreboard countdown only, not in the kill feed)')
        # Another team's tile starting its countdown just as our own ELIMINATED <name> / ASSIST
        # pop-up shows: most likely we wiped them, where the kill feed can't be read (under a
        # stream overlay, or too blurred: Perzzon's VOD). A guess, so "check it".
        for c in clusters([(t, '') for t, u in countdowns if not u and lo <= t <= hi], 20):
            t = c[0][0] - 1
            if any(w == 'team_wipe_enemy' and abs(t - x) <= 10 for x, w, _ in wipes):
                continue
            if any(-4 <= k - t <= 3 for k in ourkills):
                wipes.append((t, 'team_wipe_enemy', 'scoreboard countdown + our kill, check it'))
                print(f'team_wipe_enemy: {t:.0f} (scoreboard countdown + our kill pop-up, not in the kill feed: check it)')
        print('phases:')
        for t, e, typ, why in ph:
            print(f'  {typ}: {t:.0f}' + (f'-{e:.0f}' if e is not None else '') + f' ({why})')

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
        ev += [{'t': t, 'type': typ, 'why': 'popup'} for typ, v in first_of.items() for t in v]
        ev += [{'t': t, 'type': typ, 'why': why} for t, typ, why in wipes]
        ev += [{'t': t, 'type': typ, 'why': why} if e is None else {'t': t, 'end': e, 'type': typ, 'why': why}
               for t, e, typ, why in ph]
        print(json.dumps({'round': rnd, 'result': result, 'team': ours, 'events': sorted(ev, key=lambda e: e['t'])}))


if __name__ == '__main__':
    main()
