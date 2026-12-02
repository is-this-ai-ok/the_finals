#!/usr/bin/env python3
"""Find the matches in a VOD from a quick text pass (ocr-scan.py --every 10).

  structure.py QUICK.tsv [--json OUT.json]

A match is a stretch of gameplay HUD (round timer at the top centre, team cash at the top left,
"KNOCKOUT ZONE", the mode label at the top left), split where a result banner appears. For each it
prints the time range, the round/mode cards read in the 3 minutes before it and during it, the
result banners just after it, the map names it saw, and a guess at the game mode
(Cashout / Ranked Cashout / other). It's a draft for the structure agent to check: confirm the
mode and map on the cards with frames.py, especially for "?" rows.
"""
import json, re, sys

MAPS = {
    'BERNAL': 'Bernal.webp', 'FANGWAI': 'Fangwai City.webp', 'FORTUNE': 'Fortune Stadium.webp',
    'LAS VEGAS': 'Las Vegas.webp', 'NOZOMI': 'Nozomi-Citadel.webp', 'HORIZON': 'SYS-HORIZON.webp',
    'SKYWAY': 'Skyway Stadium.webp', 'SEOUL': 'Seoul.webp', 'GALAXY': 'Galaxy Estates.webp',
    'MONACO': 'Monaco.webp', 'KYOTO': 'Kyoto.webp',
}
OTHER = re.compile(r'POINT BREAK|QUICK CASH|BANK IT|POWER SHIFT|TERMINAL ATTACK|HEAD ?2 ?HEAD|PRACTICE|ORBITAL|'
                   r'WORLD TOUR|TEAM DEATHMATCH|GAME SHOW')
CARD = re.compile(r'KNOCKOUT ROUND|FINAL ROUND|TOURNAMENT|RANKED|CASHOUT|' + OTHER.pattern)
RESULT = re.compile(r'^(QUALIFIED|WINNERS|DEFEATED|KNOCKED OUT|TEAM ELIMINATED|VICTORY)|\b\d(ST|ND|RD|TH) PLACE')
TIMER = re.compile(r'^(\d{1,2}):(\d{2})$')


def main():
    tsv = sys.argv[1]
    rows = []
    with open(tsv) as f:
        for line in f:
            p = line.rstrip('\n').split('\t')
            if len(p) >= 6:
                rows.append((float(p[0]), float(p[1]), float(p[2]), re.sub(r'\s+', ' ', p[5].strip().upper())))
    rows.sort()
    def gameplay(x, y, s):
        return ((TIMER.match(s) and 0.35 < x < 0.65 and y < 0.15) or (re.match(r'^\$\d', s) and x < 0.15 and y < 0.2)
                or 'KNOCKOUT ZONE' in s or (x < 0.15 and y < 0.06 and (CARD.search(s) or OTHER.search(s))))
    play = sorted({t for t, x, y, s in rows if gameplay(x, y, s)})
    ends = sorted({t for t, x, y, s in rows if RESULT.search(s) and len(s) < 40})
    segs = []
    for t in play:
        ended = segs and any(segs[-1][1] < e <= t for e in ends)
        if segs and t - segs[-1][1] <= 150 and not ended:
            segs[-1][1] = t
        else:
            segs.append([t, t])
    segs = [s for s in segs if s[1] - s[0] >= 120]  # a real match, not a stray frame

    out = []
    for k, (a, b) in enumerate(segs, 1):
        cards = [(t, s) for t, x, y, s in rows if a - 180 <= t <= b and CARD.search(s) and len(s) < 45]
        results = [(t, s) for t, x, y, s in rows if b <= t <= b + 90 and RESULT.search(s) and len(s) < 45]
        texts = ' '.join(s for t, x, y, s in rows if a - 180 <= t <= b + 90)
        maps = sorted({v for k2, v in MAPS.items() if k2 in texts})
        card_text = ' '.join(s for _, s in cards)
        if OTHER.search(card_text) and not re.search(r'CASHOUT', card_text):
            mode = 'other: ' + OTHER.search(card_text).group(0).title()
        elif 'RANKED' in card_text and 'CASHOUT' in card_text:
            mode = 'Ranked Cashout'
        elif 'CASHOUT' in card_text or 'KNOCKOUT ROUND' in card_text or 'FINAL ROUND' in card_text:
            mode = 'Cashout' if 'RANKED' not in card_text else 'Ranked Cashout?'
        else:
            mode = '?'
        rnd = re.search(r'KNOCKOUT ROUND \d|FINAL ROUND', card_text)
        seen = []
        for _, s in cards + results:
            if s not in seen:
                seen.append(s)
        out.append({'n': k, 'from': a - 60, 'to': b + 60, 'timer': [a, b], 'mode': mode,
                    'round': rnd.group(0).title() if rnd else None, 'maps': maps, 'texts': seen[:12]})
        fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
        print(f'M{k:<3} timer {fmt(a)}-{fmt(b)}  range {a - 60:.0f}-{b + 60:.0f}  {mode:<16} '
              f'{(rnd.group(0).title() if rnd else ""):<17} maps {",".join(maps) or "?"}')
        print('       ' + ' | '.join(seen[:8]))
    if '--json' in sys.argv:
        json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)


if __name__ == '__main__':
    main()
