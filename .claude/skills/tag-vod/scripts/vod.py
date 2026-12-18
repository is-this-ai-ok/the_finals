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
  vod.py merge TAGS.json FILE [CREATOR]
                               the same for the user's own screen recording, a video in vod_review/
                               (source 'recording', key = its file name; CREATOR: a logo's name)
  vod.py update TAGS.json KEY [--dry-run]
                               add a tagging pass to a VOD that's already in map-data.json (KEY:
                               its id there): each match is found by its existing Start, which
                               gets the round; its Finish gets the result (Start and Finish take
                               the tagger's times on this first pass: no round / result yet); new events are added and nothing else
                               is changed or removed (spawns within 15 s of an existing Spawn and
                               events already there are skipped)
  vod.py propagate KEY [--dry-run]
                               link the rest of each cashout's events to the Cashout Station one
                               of them is linked to: a Defend, the Team Started Cashout / Team
                               Stole a Cashout at its start, the Cashout Complete at its end, and
                               the "after steal" Attack when it was stolen

  vod.py variants [KEY ...] [--dry-run]
                               read each match's arena variant off the HUD (a few frames, Vision
                               OCR) into its Start's match.variant; one already set is kept, one
                               read only once is marked unsure

  vod.py zero FILE              make a downloaded video's timeline start at 0 (download does it
                               itself)
  vod.py check [KEY ...]       do the tags line up with the clock the app plays them on? (the
                               video starts at 0, no tag after its end; `duration` set to the
                               file's length). merge and update refuse a video that fails it

URL: a twitch.tv/videos/<id> or YouTube (watch / live / youtu.be) link.
Twitch VODs are saved as vod_review/<upload date>_twitch_<id>.mp4 and reviewed from that file
(source 'twitch'). YouTube VODs go to vod_review/youtube/source/<id>.mp4 (only for tagging; the
app plays the YouTube embed) and get the key <date added>_yt_<id> (source 'youtube').
The user's own recordings are linked into vod_review/ as <date>_rec_<time>.mp4 (source 'recording').
"""
import collections, contextlib, datetime, json, os, re, subprocess, sys, time, urllib.request

import datamerge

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
    'enemy_appears': 'Enemy Appears',  # second pass (enemy-appears.py); links to an Enemy icon
}
INTERVALS = ('cashout_defend', 'cashout_attack')
STATION_TAGS = ('team_started_cashout', 'team_stole_cashout', 'cashout_complete', 'cashout_defend', 'cashout_attack')
TYPES = {**LABEL, **TAGS}
MODES = ('Cashout', 'Ranked Cashout')
# The arena variants (thefinals.wiki's names; the app has their icons). The HUD shows the match's at
# the top right in capitals ("SUSPENDED STRUCTURES"), and the loading screen shows it too.
VARIANTS = ('Standard Issue', 'Duck and Cover', 'Suspended Structures', 'Moving Platforms',
            'Under Construction', 'High Rise', 'Up Down Left Right', 'Sandstorm')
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


# YouTube: a live archive's HLS 1080p60 (312+234) first. Its DASH formats (299+140) need yt-dlp to
# solve the "n challenge", and when that fails (2026-12-16) they 403 a few MB in.
FORMAT = {'twitch': '1080p60/1080p/best',
          'youtube': '312+234/299+140/bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a]/b'}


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
    code = subprocess.run(args).returncode
    if not code and os.path.exists(i['file']):
        zero(i['file'])
    sys.exit(code)


def video_file(key, vod):
    """The local video the tags were made from: the Twitch download (what the app plays), or a YouTube
    VOD's source download (the app plays the embed, whose clock is the same when this starts at 0)."""
    if vod.get('source') == 'youtube':
        m = re.search(r'_yt_([\w-]{11})$', key)
        return m and os.path.join(VOD_DIR, 'youtube', 'source', m.group(1) + '.mp4')
    return os.path.join(VOD_DIR, key)


def file_length(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def timeline_problems(path, times, exit_on_error=True):
    """The tags are times in `path` as ffmpeg counts them (from its first frame); the app shows them on
    the browser's clock (from the file's internal 0). They agree only when the file starts at 0, so
    a file that doesn't stops here. Returns the file's length (the VOD's `duration`)."""
    if not path or not os.path.exists(path):
        msg = f'no local video ({path}) to check the tags against'
        if exit_on_error:
            sys.exit(msg)
        return print('  ' + msg)
    off, length = start_offset(path), file_length(path)
    errs = []
    if off >= 0.1:
        errs.append(f'{path} starts at {off:.1f} s, not 0: the app would show every tag {off:.1f} s early. '
                    f'Run `vod.py zero {path}` (the tags stay as they are).')
    late = [t for t in times if t > length - off + 1]
    if late:
        errs.append(f'{len(late)} tags are after the end of the video ({length - off:.0f} s), e.g. {late[0]}')
    if errs and exit_on_error:
        sys.exit('\n'.join(errs))
    for e in errs:
        print('  ' + e)
    return length


def cmd_check(keys):
    """Every VOD tagged from a local file (or the ones given): do its tags line up with the app's clock?"""
    data = load_data()
    vods = data.get('vods') or {}
    changed = False
    for key in keys or [k for k, v in vods.items() if v.get('source') in ('twitch', 'youtube', 'recording')]:
        v = vods.get(key)
        if not v:
            sys.exit(key + ' is not in map-data.json')
        path = video_file(key, v)
        if not path or not os.path.exists(path):
            continue  # an older YouTube VOD tagged by hand, with no local copy
        times = [x.get('end') or x['t'] for x in v.get('timestamps', [])]
        print(key)
        length = timeline_problems(path, times, exit_on_error=False)
        if length and abs((v.get('duration') or 0) - length) > 1:
            print(f'  duration {v.get("duration")} -> {r1(length)} (the file\'s)')
            v['duration'] = r1(length)
            changed = True
    if changed:
        write_data(data)


def read_variant(path, a, b):
    """The arena variant of the match starting at a (its Start) and ending at b: (name, frames it was
    read in, frames looked at). The loading / intro screen shows it from ~70 s to ~20 s before the
    Start (earlier can still be the last match's); the HUD only now and then, so it's the fallback."""
    import importlib.util, tempfile
    spec = importlib.util.spec_from_file_location('ocr_scan', os.path.join(HERE, 'ocr-scan.py'))
    ocr_scan = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ocr_scan)
    # Letters only, in order, with room for one more word: Bernal's is SUSPENDED SPONSOR STRUCTURES.
    keys = {re.compile('[A-Z]{0,10}'.join(re.sub('[^A-Z]', '', w) for w in v.upper().split())): v for v in VARIANTS}

    def look(times, vf='scale=1280:720'):
        seen = collections.Counter()
        with tempfile.TemporaryDirectory() as d:
            for i, t in enumerate(times):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', path, '-frames:v', '1',
                                '-vf', vf, '-q:v', '3', os.path.join(d, f'{i:05d}.jpg')], check=True)
            out = subprocess.run([ocr_scan.ocr_binary(), d], capture_output=True, text=True, check=True).stdout
        by_frame = collections.defaultdict(set)
        for line in out.splitlines():
            name, *rest = line.split('\t')
            text = re.sub('[^A-Z]', '', (rest[-1] if rest else '').upper())
            by_frame[name].update(v for k, v in keys.items() if k.search(text))
        for vs in by_frame.values():
            seen.update(vs)
        return seen

    # The pre-match line is faint over a bright background: second try, its corner zoomed, grey, contrasty.
    corner = 'crop=iw/2:ih*0.075:iw/2:ih*0.037,scale=1920:-2,eq=contrast=1.8:brightness=0.05,hue=s=0'
    looked = 0
    for times, vf in (([t for t in (a - 55, a - 45, a - 35, a - 25) if t >= 0], 'scale=1280:720'),
                      ([t for t in range(int(a) - 70, int(a) - 14, 5) if t >= 0], corner),
                      ([t for t in range(int(a) + 20, int(b), 30)][:6], 'scale=1280:720')):
        looked += len(times)
        seen = look(times, vf) if times else None
        if seen:
            v, n = seen.most_common(1)[0]
            return v, n, len(times)
    return None, 0, looked


def cmd_variants(keys, dry):
    data = load_data()
    vods = data.get('vods') or {}
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    n = 0
    for key in keys or [k for k, v in vods.items() if v.get('source') in ('twitch', 'youtube', 'recording')]:
        v = vods.get(key)
        if not v:
            sys.exit(key + ' is not in map-data.json')
        path = video_file(key, v)
        if not path or not os.path.exists(path):
            print(f'{key}: no local video, skipped')
            continue
        ts = sorted(v.get('timestamps', []), key=lambda x: x['t'])
        print(key, flush=True)
        for i, s in enumerate(ts):
            if s.get('text') != 'Start':
                continue
            lo = s.setdefault('match', {})
            if lo.get('variant'):
                continue
            fin = next((x for x in ts[i + 1:] if x.get('text') in ('Start', 'Finish')), None)
            name, hits, looked = read_variant(path, s['t'], fin['t'] if fin else s['t'] + 600)
            print(f'  {fmt(s["t"])} {s.get("map", "?"):<22} {name or "—":<22} read in {hits} of {looked} frames', flush=True)
            if not name:
                continue
            lo['variant'] = name
            if hits < 2:
                lo['unsure'] = sorted(set(lo.get('unsure', [])) | {'variant'})
            n += 1
    print(f'{n} variants' + (' (dry run, nothing written)' if dry else ''))
    if n and not dry:
        write_data(data)


def start_offset(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=start_time', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def zero(path):
    """Make the video's timeline start at 0. A Twitch download can start at e.g. 62 s: ffmpeg (all the
    tagging scripts) counts from the first frame, the browser from 0, so every tag would show up
    62 s early in the app. A stream copy, a few seconds even for a 3 h VOD."""
    off = start_offset(path)
    if off < 0.1:
        return
    tmp = path + '.zero.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-map', '0', '-c', 'copy', '-avoid_negative_ts',
                    'make_zero', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, path)
    print(f'{path}: its timeline started at {off:.3f} s, now at 0')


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
        if lo.get('variant') and lo['variant'] not in VARIANTS:
            errs.append(f'{where}: arena variant {lo["variant"]!r} (one of {", ".join(VARIANTS)})')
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
    data = load_data()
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
                                                  'cashout_defend', 'cashout_attack', 'enemy_appears') if n[k])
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


_loaded = {}  # DATA -> its text as load_data read it


def load_data():
    with open(DATA) as f:
        text = f.read()
    _loaded[DATA] = text
    return json.loads(text)


@contextlib.contextmanager
def data_lock():
    """The lock server.js takes too (withLock), so the app and a script never write map-data.json at once."""
    lock, until = DATA + '.lock', time.time() + 10
    while True:
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
            break
        except FileExistsError:
            try:
                if time.time() - os.stat(lock).st_mtime > 10:  # left by a process that died
                    os.remove(lock)
                    continue
            except FileNotFoundError:
                continue
            if time.time() > until:
                sys.exit(lock + ' is held (the app saving?): remove it if nothing is writing')
            time.sleep(0.02)
    try:
        yield
    finally:
        try:
            os.remove(lock)
        except FileNotFoundError:
            pass


def write_data(data):
    """Write map-data.json. If it changed since load_data (the app saved an edit, another script wrote),
    only this script's changes go in, onto the file as it is now (datamerge.py), and `data` becomes that.
    Where both changed the same thing the file's stays (the user's edit in the app wins), reported."""
    with data_lock():
        with open(DATA) as f:
            now = f.read()
        base = _loaded.get(DATA)
        if base is not None and now != base:
            edits = datamerge.diff(json.loads(base), data)
            merged = json.loads(now)
            for c in datamerge.apply(merged, edits, ours=False):
                print('map-data.json changed meanwhile (an edit in the app?): kept its value at', c, file=sys.stderr)
            data.clear()
            data.update(merged)
        text = json.dumps(data, indent=2, ensure_ascii=False)  # as server.js writes it
        tmp = DATA + '.tmp'
        with open(tmp, 'w') as f:
            f.write(text)
        os.replace(tmp, DATA)
        _loaded[DATA] = text


def recording_info(path, creator):
    """merge's info() for the user's own screen recording, already in vod_review/."""
    path = os.path.abspath(path)
    if os.path.dirname(path) != VOD_DIR:
        sys.exit('put the recording in vod_review/ first (a hard link is enough): ' + path)
    key = os.path.basename(path)
    return {'source': 'recording', 'url': None, 'title': os.path.splitext(key)[0], 'author': creator,
            'login': creator, 'authorUrl': None, 'key': key, 'file': path}


def cmd_merge(tags_file, url, creator=None):
    i = recording_info(url, creator or '') if os.path.isfile(url) else info(url)
    tags = json.load(open(tags_file))
    data = load_data()
    errs, _ = check(tags['matches'], data['maps'])
    if errs:
        sys.exit('fix these first (vod.py combine shows them):\n' + '\n'.join(errs))
    if (data.get('vods', {}).get(i['key']) or {}).get('timestamps'):
        sys.exit(i['key'] + ' already has timestamps in map-data.json')
    length = timeline_problems(i['file'], [m['finish'] for m in tags['matches']])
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
                if e['type'] == 'enemy_appears':
                    x['predicted'] = {'t': x['t']}  # the detected time, if the user moves it
                ts.append(x)
        fin = {'id': new_id(), 't': r1(m['finish']), 'text': 'Finish'}
        if m.get('result'):
            fin['result'] = m['result']
        ts.append(fin)
    ts.sort(key=lambda x: x['t'])
    entry = {'source': i['source'], 'name': i['title'], 'author': i['author'],
             'authorUrl': i['authorUrl'], 'creator': creator_id(i), 'map': tags['matches'][0]['map'] if tags['matches'] else None,
             'duration': r1(length), 'timestamps': ts}
    if i['url']:
        entry[i['source']] = i['url']
    entry = {k: x for k, x in entry.items() if x is not None}
    data.setdefault('vods', {})[i['key']] = entry
    write_data(data)
    print(f'{i["key"]}: {len(tags["matches"])} matches, {len(ts)} timestamps -> {os.path.relpath(DATA, ROOT)}')


def cmd_update(tags_file, key, dry):
    tags = json.load(open(tags_file))
    data = load_data()
    vod = (data.get('vods') or {}).get(key)
    if not vod or not vod.get('timestamps'):
        sys.exit(key + ' has no timestamps in map-data.json: use merge for a new VOD')
    errs, _ = check(tags['matches'], data['maps'])
    if errs:
        sys.exit('fix these first (vod.py combine shows them):\n' + '\n'.join(errs))
    timeline_problems(video_file(key, vod), [m['finish'] for m in tags['matches']])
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
        if (m.get('match') or {}).get('variant') and not lo.get('variant'):
            lo['variant'] = m['match']['variant']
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
                # (an Enemy Appears the user moved is still there at its detected time)
                if any(x.get('tag') == e['type'] and min(abs(x['t'] - t), abs((x.get('predicted') or {}).get('t', x['t']) - t)) < 3
                       for x in ts):
                    n['already there'] += 1
                    continue
                x = {'id': new_id(), 't': t, 'text': TAGS[e['type']], 'tag': e['type'], 'map': mp}
                if e['type'] in INTERVALS:
                    x['end'] = min(r1(e['end']), b)
                if e.get('why'):
                    x['why'] = e['why']
                if e['type'] == 'enemy_appears':
                    x['predicted'] = {'t': t}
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


def chains(ts):
    """Groups of tagged events at one cashout station (one cashout's story), 2+ events each."""
    ev = sorted((x for x in ts if x.get('tag') in STATION_TAGS), key=lambda x: x['t'])
    group = {x['id']: x['id'] for x in ev}

    def root(a):
        while group[a] != a:
            a = group[a]
        return a

    def join(a, b):
        group[root(a['id'])] = root(b['id'])

    near = lambda a, b: a is not None and abs(a - b) <= 2
    for d in (x for x in ev if x['tag'] == 'cashout_defend'):
        why = d.get('why') or ''
        for x in ev:
            if x['tag'] in ('team_started_cashout', 'team_stole_cashout') and near(x['t'], d['t']):
                join(x, d)
            elif x['tag'] == 'cashout_complete' and near(x['t'], d.get('end')) and 'complete' in why:
                join(x, d)
            # Our cashout stolen: the Attack right after is on the team that took it, same station.
            # (Not the other way: an Attack can end in our steal of another station's cashout.)
            elif (x['tag'] == 'cashout_attack' and near(x['t'], d.get('end')) and 'stolen' in why
                  and 'after steal' in (x.get('why') or '')):
                join(x, d)
    out = collections.defaultdict(list)
    for x in ev:
        out[root(x['id'])].append(x)
    return [g for g in out.values() if len(g) > 1]


def cmd_propagate(key, dry):
    data = load_data()
    vod = (data.get('vods') or {}).get(key)
    if not vod:
        sys.exit(key + ' is not in map-data.json')
    station = {p['id']: m for m, mp in data['maps'].items() for p in mp.get('pois', []) if p['type'] == 'cashout_station'}
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    n = 0
    for g in chains(vod['timestamps']):
        links = {(x['link']['map'], x['link']['poi']) for x in g
                 if x.get('link') and not x['link'].get('child') and x['link'].get('poi') in station}
        if len(links) != 1:
            if len(links) > 1:
                print(f'{fmt(g[0]["t"])}: linked to {len(links)} different stations, left alone')
            continue
        mp, poi = links.pop()
        for x in g:
            if not x.get('link'):
                x['link'] = {'map': mp, 'poi': poi}
                n += 1
                print(f'{fmt(x["t"])} {TAGS[x["tag"]]:<20} -> the station of the {fmt(g[0]["t"])} cashout')
    print(f'{key}: {n} timestamps linked' + (' (dry run, nothing written)' if dry else ''))
    if n and not dry:
        write_data(data)


def main():
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 1 else (None, [])
    if cmd in ('probe', 'download', 'avatar') and len(args) == 1:
        {'probe': cmd_probe, 'download': cmd_download, 'avatar': cmd_avatar}[cmd](args[0])
    elif cmd == 'combine' and len(args) >= 2:
        cmd_combine(args[0], args[1:])
    elif cmd == 'merge' and len(args) in (2, 3):
        cmd_merge(*args)
    elif cmd == 'update' and len(args) in (2, 3):
        cmd_update(args[0], args[1], '--dry-run' in args[2:])
    elif cmd == 'check':
        cmd_check(args)
    elif cmd == 'variants':
        cmd_variants([a for a in args if a != '--dry-run'], '--dry-run' in args)
    elif cmd == 'zero' and len(args) == 1:
        zero(args[0])
    elif cmd == 'propagate' and len(args) in (1, 2):
        cmd_propagate(args[0], '--dry-run' in args[1:])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
