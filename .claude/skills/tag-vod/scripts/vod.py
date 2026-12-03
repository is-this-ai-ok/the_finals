#!/usr/bin/env python3
"""Download, check and merge a creator's VOD for the map tool's VOD review.

  vod.py probe URL             title, channel, length, where it'll be saved, and the hosts the
                               sandbox must allow (`allow`; prints JSON)
  vod.py download URL          download at 1080p60 (long: run it in its own Supacode tab)
  vod.py avatar URL            the channel's Twitch avatar -> vod_review/logos/<login>.png
  vod.py combine OUT.json PART.json ...
                               join the taggers' part files, sort, check them, print a summary;
                               exits 1 if a check fails
  vod.py merge TAGS.json URL   add the VOD to app/data/map-data.json (refuses if it already has
                               timestamps)
  vod.py update TAGS.json KEY [--dry-run]
                               add a tagging pass to a VOD that's already in map-data.json (KEY:
                               its id there): each match is found by its existing Start, which
                               gets the round; its Finish gets the result (Start and Finish take
                               the tagger's times on this first pass: no round / result yet); new events are added and nothing else
                               is changed or removed (spawns within 15 s of an existing Spawn and
                               events already there are skipped)

URL: a twitch.tv/videos/<id> or YouTube (watch / live / youtu.be) link.
Twitch VODs are saved as vod_review/<upload date>_twitch_<id>.mp4 and reviewed from that file
(source 'twitch'). YouTube VODs go to vod_review/youtube/source/<id>.mp4 (only for tagging; the
app plays the YouTube embed) and get the key <date added>_yt_<id> (source 'youtube').
"""
import collections, datetime, json, os, re, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DATA = os.environ.get('MAP_DATA') or os.path.join(ROOT, 'app', 'data', 'map-data.json')  # MAP_DATA: test on a copy
VOD_DIR = os.path.join(ROOT, 'vod_review')
LOGO_DIR = os.path.join(VOD_DIR, 'logos')
TWITCH_CLIENT_ID = 'ue6666qo983tsx6so1t0vnawi233wa'  # Twitch's public web client id (as yt-dlp uses)
# Spawns wait for their place on the map (`pending`); the match events (as the app's TAGS) also
# wait for the user to choose their icon (`tag`). The phases are intervals with an `end`.
LABEL = {'spawn': 'Spawn'}
TAGS = {
    'team_wipe_enemy': 'Enemy Team Wiped', 'team_wipe_ours': 'Our Team Wiped',
    'team_started_cashout': 'Team Started Cashout', 'cashout_complete': 'Cashout Complete',
    'team_opened_vault': 'Team Opened Vault', 'team_stole_cashout': 'Team Stole a Cashout',
    'cashout_defend': 'Cashout Defend', 'cashout_attack': 'Cashout Attack',
}
INTERVALS = ('cashout_defend', 'cashout_attack')
TYPES = {**LABEL, **TAGS}
MODES = ('Cashout', 'Ranked Cashout')
ROUNDS = ('Round 1', 'Round 2', 'Final')
RESULT = re.compile(r'^(Qualified|Winner|[2-8](st|nd|rd|th) place)$')
CLASSES = ('Light', 'Medium', 'Heavy')


def parse_url(url):
    m = re.search(r'twitch\.tv/videos/(\d+)', url)
    if m:
        return 'twitch', m.group(1)
    m = re.search(r'(?:youtu\.be/|[?&]v=|/(?:live|shorts|embed)/)([\w-]{11})', url)
    if m:
        return 'youtube', m.group(1)
    sys.exit('not a Twitch VOD or YouTube link: ' + url)


def canonical(source, vid):
    return f'https://www.twitch.tv/videos/{vid}' if source == 'twitch' else f'https://www.youtube.com/watch?v={vid}'


FORMAT = {'twitch': '1080p60/1080p/best', 'youtube': '299+140/bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a]/b'}


def info(url):
    source, vid = parse_url(url)
    out = subprocess.run(['yt-dlp', '-J', '--no-warnings', canonical(source, vid)], capture_output=True, text=True)
    if out.returncode:
        sys.exit(out.stderr.strip().splitlines()[-1] if out.stderr.strip() else 'yt-dlp failed')
    j = json.loads(out.stdout)
    date = j.get('upload_date') or ''
    date = f'{date[:4]}-{date[4:6]}-{date[6:]}' if len(date) == 8 else datetime.date.today().isoformat()
    if source == 'twitch':
        file = os.path.join(VOD_DIR, f'{date}_twitch_{vid}.mp4')
        key = os.path.basename(file)
        login = j.get('uploader_id') or j.get('uploader')
        author_url = f'https://www.twitch.tv/{login}'
    else:
        file = os.path.join(VOD_DIR, 'youtube', 'source', f'{vid}.mp4')
        key = f'{datetime.date.today().isoformat()}_yt_{vid}'
        login = j.get('uploader_id') or ''
        author_url = j.get('uploader_url') or j.get('channel_url')
    return {
        'source': source, 'id': vid, 'url': canonical(source, vid), 'title': j.get('title'),
        'author': j.get('uploader') or j.get('channel'), 'login': login, 'authorUrl': author_url,
        'duration': j.get('duration'), 'uploadDate': date, 'key': key, 'file': file,
    }


def stream_host(i):
    out = subprocess.run(['yt-dlp', '-f', FORMAT[i['source']], '--get-url', '--no-warnings', i['url']],
                         capture_output=True, text=True)
    hosts = sorted({re.sub(r'^(https?://[^/]+).*', r'\1', u).split('//')[-1] for u in out.stdout.split()})
    return hosts


def creator_id(i):
    """The app's creator id: an existing logo's name if one matches the channel, else the login."""
    norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
    if os.path.isdir(LOGO_DIR):
        for f in os.listdir(LOGO_DIR):
            n = os.path.splitext(f)[0]
            if f.endswith('.png') and norm(n) in (norm(i['login']), norm(i['author'])):
                return n
    return (i['login'] or i['author'] or '').lstrip('@').lower()


def cmd_probe(url):
    i = info(url)
    i['streamHosts'] = stream_host(i)
    # Every host the download (and, for Twitch, the avatar) needs: the one message to the user.
    i['allow'] = i['streamHosts'] + (['twitch.tv', 'ttvnw.net', 'static-cdn.jtvnw.net'] if i['source'] == 'twitch' else [])
    i['creator'] = creator_id(i)
    i['hasLogo'] = os.path.exists(os.path.join(LOGO_DIR, i['creator'] + '.png'))
    i['downloaded'] = os.path.exists(i['file'])
    print(json.dumps(i, indent=1))


def cmd_download(url):
    i = info(url)
    os.makedirs(os.path.dirname(i['file']), exist_ok=True)
    out = os.path.splitext(i['file'])[0] + '.%(ext)s'
    args = ['yt-dlp', '-f', FORMAT[i['source']], '-N', '8', '-o', out, i['url']]
    if i['source'] == 'youtube':
        args[1:1] = ['--merge-output-format', 'mp4']
    print(' '.join(args), flush=True)
    sys.exit(subprocess.run(args).returncode)


def cmd_avatar(url):
    i = info(url)
    if i['source'] != 'twitch':
        sys.exit('only Twitch avatars are fetched; save a YouTube logo by hand as vod_review/logos/<creator>.png')
    q = json.dumps({'query': '{ user(login:"%s") { profileImageURL(width:600) } }' % i['login']}).encode()
    req = urllib.request.Request('https://gql.twitch.tv/gql', data=q, headers={'Client-ID': TWITCH_CLIENT_ID})
    user = json.load(urllib.request.urlopen(req, timeout=30))['data']['user']
    if not user:
        sys.exit('no Twitch user ' + i['login'])
    os.makedirs(LOGO_DIR, exist_ok=True)
    out = os.path.join(LOGO_DIR, creator_id(i) + '.png')
    urllib.request.urlretrieve(user['profileImageURL'], out)
    print(out)


def check(matches, maps):
    errs, warns = [], []
    prev = None
    for k, m in enumerate(matches, 1):
        where = f'match {k} ({m.get("start")}-{m.get("finish")})'
        if not (isinstance(m.get('start'), (int, float)) and isinstance(m.get('finish'), (int, float))) or m['finish'] <= m['start']:
            errs.append(f'{where}: start/finish missing or out of order')
            continue
        if prev and m['start'] < prev['finish']:
            errs.append(f'{where}: overlaps the previous match ({prev["start"]}-{prev["finish"]})')
        if m.get('map') not in maps:
            errs.append(f'{where}: unknown map {m.get("map")!r}')
        lo = m.get('match') or {}
        if lo.get('gameMode') not in MODES:
            errs.append(f'{where}: game mode {lo.get("gameMode")!r} (only {", ".join(MODES)} are tagged)')
        if lo.get('class') not in CLASSES:
            warns.append(f'{where}: class {lo.get("class")!r}')
        for f in ('specialization', 'weapon'):
            if not lo.get(f):
                warns.append(f'{where}: no {f}')
        if len([g for g in lo.get('gadgets') or [] if g]) != 3:
            warns.append(f'{where}: {len(lo.get("gadgets") or [])} gadgets')
        if lo.get('round') not in ROUNDS:
            warns.append(f'{where}: round {lo.get("round")!r} (one of {", ".join(ROUNDS)})')
        if not RESULT.match(m.get('result') or ''):
            warns.append(f'{where}: result {m.get("result")!r} (Qualified, Winner or "3rd place")')
        last = {}
        for e in m.get('events') or []:
            if e.get('type') not in TYPES:
                errs.append(f'{where}: event type {e.get("type")!r}')
                continue
            if not m['start'] <= e['t'] <= m['finish']:
                errs.append(f'{where}: {e["type"]} at {e["t"]} is outside the match')
            if e['type'] in INTERVALS:
                if not isinstance(e.get('end'), (int, float)) or not e['t'] < e['end'] <= m['finish']:
                    errs.append(f'{where}: {e["type"]} at {e["t"]} needs an end after it, within the match ({e.get("end")})')
            elif 'end' in e:
                errs.append(f'{where}: {e["type"]} at {e["t"]} is a moment, not an interval (has an end)')
            if e['t'] - last.get(e['type'], -1e9) < 5:
                warns.append(f'{where}: two {e["type"]} events within 5 s ({last[e["type"]]}, {e["t"]})')
            last[e['type']] = e['t']
        if not any(e['type'] == 'spawn' and e['t'] - m['start'] < 30 for e in m.get('events') or []):
            warns.append(f'{where}: no spawn near the start')
        prev = m
    return errs, warns


def cmd_combine(out, parts):
    data = json.load(open(DATA))
    maps = data['maps']
    matches = []
    for p in parts:
        matches += json.load(open(p))['matches']
    for m in matches:
        m['events'] = sorted(m.get('events') or [], key=lambda e: e['t'])
        if not (m.get('match') or {}).get('unsure'):
            (m.get('match') or {}).pop('unsure', None)
    matches.sort(key=lambda m: m.get('start') or 0)
    errs, warns = check(matches, maps)
    json.dump({'matches': matches}, open(out, 'w'), indent=1)
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    print(f'{len(matches)} matches -> {out}')
    for m in matches:
        lo = m.get('match') or {}
        n = collections.Counter(e['type'] for e in m['events'])
        icons = sum(p['type'] in ('spawn', 'vault', 'cashout_station') for p in maps.get(m.get('map'), {}).get('pois', []))
        counts = ' '.join(f'{k}:{n[k]}' for k in ('spawn', 'team_wipe_enemy', 'team_wipe_ours', 'team_started_cashout',
                                                  'cashout_complete', 'team_opened_vault', 'team_stole_cashout',
                                                  'cashout_defend', 'cashout_attack') if n[k])
        print(f'{fmt(m["start"])}-{fmt(m["finish"])} {m.get("map", "?"):<22} {lo.get("round", "?")} '
              f'{lo.get("gameMode", "?"):<15} -> {m.get("result", "?")}\n    '
              f'{lo.get("class", "?")} · {lo.get("specialization", "?")} · {lo.get("weapon", "?")} · '
              f'{" / ".join(lo.get("gadgets") or [])}\n    {counts}'
              + (f'  unsure: {",".join(lo["unsure"])}' if lo.get('unsure') else '')
              + ('  (map has no icons yet)' if not icons else ''))
    for w in warns:
        print('warning: ' + w)
    for e in errs:
        print('ERROR: ' + e)
    sys.exit(1 if errs else 0)


def id_maker():
    stamp = int(datetime.datetime.now().timestamp() * 1000)
    n = [0]

    def new_id():  # like the app's newId(): base-36 time + random-ish suffix
        n[0] += 1
        v, s = stamp, ''
        while v:
            v, r = divmod(v, 36)
            s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        return s + format(n[0], '03d') + os.urandom(2).hex()
    return new_id


r1 = lambda x: round(float(x), 1)


def write_data(data):
    tmp = DATA + '.tmp'
    with open(tmp, 'w') as f:
        f.write(json.dumps(data, indent=2, ensure_ascii=False))  # as server.js writes it
    os.replace(tmp, DATA)


def cmd_merge(tags_file, url):
    i = info(url)
    tags = json.load(open(tags_file))
    data = json.load(open(DATA))
    errs, _ = check(tags['matches'], data['maps'])
    if errs:
        sys.exit('fix these first (vod.py combine shows them):\n' + '\n'.join(errs))
    if (data.get('vods', {}).get(i['key']) or {}).get('timestamps'):
        sys.exit(i['key'] + ' already has timestamps in map-data.json')
    new_id = id_maker()
    ts = []
    for m in tags['matches']:
        ts.append({'id': new_id(), 't': r1(m['start']), 'text': 'Start', 'map': m['map'], 'match': m['match']})
        for e in m['events']:
            if e['type'] in LABEL:
                ts.append({'id': new_id(), 't': r1(e['t']), 'text': LABEL[e['type']], 'pending': e['type'], 'map': m['map']})
            else:
                x = {'id': new_id(), 't': r1(e['t']), 'text': TAGS[e['type']], 'tag': e['type'], 'map': m['map']}
                if e['type'] in INTERVALS:
                    x['end'] = r1(e['end'])
                if e.get('why'):
                    x['why'] = e['why']  # the app shows it, and asks for a check on the doubtful ones
                ts.append(x)
        fin = {'id': new_id(), 't': r1(m['finish']), 'text': 'Finish'}
        if m.get('result'):
            fin['result'] = m['result']
        ts.append(fin)
    ts.sort(key=lambda x: x['t'])
    entry = {'source': i['source'], i['source']: i['url'], 'name': i['title'], 'author': i['author'],
             'authorUrl': i['authorUrl'], 'creator': creator_id(i), 'map': tags['matches'][0]['map'] if tags['matches'] else None,
             'duration': r1(i['duration'] or 0), 'timestamps': ts}
    data.setdefault('vods', {})[i['key']] = entry
    write_data(data)
    print(f'{i["key"]}: {len(tags["matches"])} matches, {len(ts)} timestamps -> {os.path.relpath(DATA, ROOT)}')


def cmd_update(tags_file, key, dry):
    tags = json.load(open(tags_file))
    data = json.load(open(DATA))
    vod = (data.get('vods') or {}).get(key)
    if not vod or not vod.get('timestamps'):
        sys.exit(key + ' has no timestamps in map-data.json: use merge for a new VOD')
    errs, _ = check(tags['matches'], data['maps'])
    if errs:
        sys.exit('fix these first (vod.py combine shows them):\n' + '\n'.join(errs))
    ts = vod['timestamps']
    starts = sorted((x for x in ts if x.get('text') == 'Start'), key=lambda x: x['t'])
    finishes = sorted((x for x in ts if x.get('text') == 'Finish'), key=lambda x: x['t'])
    new_id = id_maker()
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    added, notes = [], []
    for m in tags['matches']:
        start = min(starts, key=lambda x: abs(x['t'] - m['start']), default=None)
        if not start or abs(start['t'] - m['start']) > 60:
            notes.append(f'{fmt(m["start"])}: no existing Start within 60 s, match skipped')
            continue
        fin = next((x for x in finishes if x['t'] > start['t']), None)
        lo = start.setdefault('match', {})
        if not lo.get('round') and abs(start['t'] - m['start']) > 3:  # first pass: the tagger's start
            notes.append(f'{fmt(start["t"])}: Start moved -> {fmt(m["start"])}')
            start['t'] = r1(m['start'])
        if (m.get('match') or {}).get('round') and not lo.get('round'):  # what the user set stays
            lo['round'] = m['match']['round']
        if (m.get('match') or {}).get('gameMode', lo.get('gameMode')) != lo.get('gameMode'):
            notes.append(f'{fmt(a)}: tagged as {m["match"]["gameMode"]}, existing {lo.get("gameMode")} kept')
        if fin is not None and not fin.get('result') and abs(fin['t'] - m['finish']) > 3 and not fin.get('link'):
            # The tagger found the finish banner elsewhere, and the user hasn't touched this one.
            notes.append(f'{fmt(start["t"])}: Finish moved {fmt(fin["t"])} -> {fmt(m["finish"])}')
            fin['t'] = r1(m['finish'])
        if fin is not None and m.get('result') and not fin.get('result'):
            fin['result'] = m['result']
        a, b = start['t'], fin['t'] if fin else m['finish']
        if abs(a - m['start']) > 15 or abs(b - m['finish']) > 15:
            notes.append(f'{fmt(a)}: tagged {fmt(m["start"])}-{fmt(m["finish"])}, existing {fmt(a)}-{fmt(b)} kept')
        mp = start.get('map') or m['map']  # the user may have changed it
        n = collections.Counter()
        for e in m['events']:
            t = r1(e['t'])
            if not a <= t <= b:
                n['outside'] += 1
                continue
            if e['type'] in LABEL:
                if any(x.get('text') == LABEL[e['type']] and abs(x['t'] - t) <= 15 for x in ts):
                    n['spawn kept'] += 1
                    continue
                x = {'id': new_id(), 't': t, 'text': LABEL[e['type']], 'pending': e['type'], 'map': mp}
            else:
                if any(x.get('tag') == e['type'] and abs(x['t'] - t) < 3 for x in ts):
                    n['already there'] += 1
                    continue
                x = {'id': new_id(), 't': t, 'text': TAGS[e['type']], 'tag': e['type'], 'map': mp}
                if e['type'] in INTERVALS:
                    x['end'] = min(r1(e['end']), b)
                if e.get('why'):
                    x['why'] = e['why']
            ts.append(x)
            added.append(x)
            n[e['type']] += 1
        print(f'{fmt(a)} {mp:<22} {lo.get("round", "?"):<8} -> {(fin or {}).get("result", "?"):<10} '
              + ' '.join(f'{k}:{v}' for k, v in n.items()))
    ts.sort(key=lambda x: x['t'])
    for x in notes:
        print('note: ' + x)
    print(f'{key}: {len(added)} timestamps added' + (' (dry run, nothing written)' if dry else ''))
    if not dry:
        write_data(data)


def main():
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 2 else (None, [])
    if cmd in ('probe', 'download', 'avatar'):
        {'probe': cmd_probe, 'download': cmd_download, 'avatar': cmd_avatar}[cmd](args[0])
    elif cmd == 'combine' and len(args) >= 2:
        cmd_combine(args[0], args[1:])
    elif cmd == 'merge' and len(args) == 2:
        cmd_merge(args[0], args[1])
    elif cmd == 'update' and len(args) in (2, 3):
        cmd_update(args[0], args[1], '--dry-run' in args[2:])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
