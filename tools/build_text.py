"""원본 그림에서 글자를 지운 그림(images/clean)과 배치(text/layout.json), 한국어 원문(text/ko.json의 pages)을 만든다.
필요: pip install opencv-python-headless numpy pillow   실행: python3 tools/build_text.py"""
import json, re, statistics as st
from pathlib import Path
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image

R = Path(__file__).resolve().parent.parent
PROSE = {'before_001','before_002','012','013','062','063','066','067','114','115','118','119','172','173','174'}
PITCH, EM = 26.7, 14.7
CHOICES = {k: len(v) for k, v in json.loads((R/'text/ko.json').read_text())['choices'].items()} | {'107': 1, '148': 2, '131': 2, '159': 2}

def cut(p):  # js/app.js의 cut()과 같다: 아래쪽에 인쇄된 선택지는 화면에서 잘려나간다
    if not p.isdigit() or p in ('132', '174'): return 938
    return 879 if p == '144' else 874-37.8*(CHOICES.get(str(int(p)), 1)-1)

def em(s):  # 고정폭 글꼴 기준 폭: 한글·한자 1, 나머지 0.5
    return sum(1 if ord(c) > 0x2E80 or c in '①②③④⑤⑥⑦⑧⑨⚀⚃●※…' else .5 for c in s)

def load_fixes():
    d, k = {}, None
    for l in (R/'tools/fixes.txt').read_text().split('\n'):
        if not l or l.startswith('#'): continue
        if l[0] == '[' and l[-1] == ']' and '=>' not in l: k = l[1:-1]; d.setdefault(k, [])
        else: d[k].append(l)
    return d
FX = load_fixes()

def tidy(t):
    t = re.sub(r'\s+', ' ', t).replace('/', '').strip("|[]_ '`~")
    t = re.sub(r'\s*\.\s*\.\s*\.?$', '...', t) if re.search(r'\.\s*\.$', t) else t
    t = re.sub(r' ([!?.,])', r'\1', t)
    return t.replace('탈목','탈옥').replace('탈육','탈옥').replace('감목','감옥').replace(' 줌 ',' 중 ').replace('갖은 것이라고도','갚은 것이라고도')

def lines(p, raw):
    L = []
    for x, y, w, h, inv, t, q in raw:
        t = tidy(t); hg = len(re.findall('[가-힣]', t))
        if y+h/2 > cut(p): continue
        if not hg or (h > 17 and hg < 2) or (hg == 1 and w < 20 and p not in ('024',)): continue
        L.append(dict(x=x, y=y, w=w, h=h, i=inv, t=t))
    M, gap = [], 95 if p in PROSE else 22
    for l in sorted(L, key=lambda l: l['x']):
        for m in M:
            if m['i'] == l['i'] and abs(m['y']+m['h']/2-l['y']-l['h']/2) < 5 and -3 <= l['x']-m['x']-m['w'] <= gap and l['x'] > m['x']:
                b = max(m['y']+m['h'], l['y']+l['h']); m['y'] = min(m['y'], l['y'])
                m.update(h=b-m['y'], w=l['x']+l['w']-m['x'], t=m['t']+' '+l['t']); break
        else: M.append(dict(l))
    unused = []
    def has(l, k): return l['t'].startswith(k[1:]) if k[0] == '^' and len(k) > 1 and k[1] != ',' else k in l['t']
    for f in FX['*'] + sorted(FX.get(p, []), key=lambda f: f[:2] in ('= ', '& ')):   # =, &는 글이 다 고쳐진 뒤에
        g = f in FX['*']; hit = 0
        if m := re.match(r'\+([v~]?) (\d+),(\d+)(?:,(\d+),(\d+))?(\*?) (.*)', f):
            v, x, y, w, h, inv, t = m.groups()
            M.append(dict(x=int(x), y=int(y), w=int(w or em(t)*EM), h=int(h or 13), i=int(bool(inv)), t=t, v=v == 'v', big=bool(w) and not v, fixed=bool(w))); continue
        if f[:2] in ('= ', '& '):
            for l in M:
                if f[2:] in l['t']: l['force' if f[0] == '=' else 'join'] = 1; hit = 1
        elif f.startswith('-- '):
            n = len(M); M = [l for l in M if l['t'] != f[3:]]; hit = n-len(M)
        elif f.startswith('- '):
            n = len(M); M = [l for l in M if not has(l, f[2:])]; hit = n-len(M)
        elif ' >> ' in f or ' << ' in f:
            s = 1 if ' >> ' in f else -1; a, t = re.split(' >> | << ', f)
            for l in list(M):
                if a in l['t']: M.append(dict(x=l['x'], y=round(l['y']+s*PITCH*(1.41 if p == '110' else 1)), w=round(em(t)*EM), h=13, i=l['i'], t=t)); hit = 1; break
        else:
            a, b = f.split('=>', 1) if not f.endswith('==>'+f.split('==>')[-1]) or '==>' not in f else (f.split('==>')[0]+'=', f.split('==>')[1])
            for l in M:
                if has(l, a):
                    hit = 1; k = a.lstrip('^')
                    if b.endswith(k) and len(b) > len(k) and l['t'].startswith(k) and l['h'] < 18: d = round(em(b[:-len(k)])*EM); l['x'] -= d; l['w'] += d   # 앞 글자를 되살린 만큼 왼쪽으로
                    l['t'] = b+l['t'][len(a)-1:] if a[0] == '^' and a[1] != ',' else l['t'].replace(a, b)
        if not hit and not g: unused.append(f)
    for l in M:
        l['t'] = l['t'].strip()
        e = em(l['t'])*EM
        if not l.get('v') and not l.get('fixed') and l['h'] <= 17 and e-l['w'] > 9:   # 앞뒤 글자를 놓친 줄: 고정폭으로 실제 폭을 복원
            others = [o['x'] for o in M if o is not l and abs(o['y']-l['y']) < 60 and o['x'] < l['x']-6 and l['x']-o['x'] < e-l['w']+8]
            if others: l['x'] = min(others, key=lambda x: abs(x-(l['x']+l['w']-e)))
            l['w'] = round(e)
        elif not l.get('v') and not l.get('fixed') and p not in ('174', '109', '111', 'before_001', 'before_002') and 9 < l['w']-e < 170:   # 그림 선까지 물린 줄
            l['box'] = l['x'], l['w']   # 지울 때는 원래 상자로
            near = [o['x'] for o in M if o is not l and 15 < abs(o['y']-l['y']) < 34 and l['x']-5 <= o['x'] <= l['x']+l['w']-e+6]
            if near: l['x'] = min(near, key=lambda x: abs(x-l['x']))
            l['w'] = round(e)
    return M, unused

def blocks(M):
    B = []
    for l in sorted(M, key=lambda l: (l['y'], l['x'])):
        c, best = l['y']+l['h']/2, None
        if not l.get('v'):
            for b in B:
                k = b[-1]; d = c-k['y']-k['h']/2
                if k.get('v') or k['i'] != l['i'] or not 20 <= d <= (40 if abs(k['x']-l['x']) < 5 else 33): continue
                if abs(k['w']/em(k['t'])-l['w']/em(l['t'])) > 3.5: continue
                if min(k['x']+k['w'], l['x']+l['w'])-max(k['x'], l['x']) > .3*min(k['w'], l['w']) and abs(k['x']-l['x']) < 40: best = b
        if l.get('join'): best = min(B, key=lambda b: abs(c-PITCH-b[-1]['y']-b[-1]['h']/2)+abs(b[-1]['x']-l['x'])/9)
        best.append(l) if best else B.append([l])
    return B

def erase(g, l):
    """글자 자리를 주변 바탕색으로 메운다. 큰 그림 선에 이어진 획은 남긴다."""
    H, W = g.shape; P = 3
    lx, lw = l.get('box') or (l['x'], l['w'])
    x0, y0, x1, y1 = max(lx-P, 0), max(l['y']-P, 0), min(lx+lw+P+2, W), min(l['y']+l['h']+P, H)
    a = 255-g if l['i'] else g
    roi = a[y0:y1, x0:x1]
    light = roi[roi > np.percentile(roi, 55)-12]
    bg = float(np.median(light))
    m = 48; wx0, wy0, wx1, wy1 = max(x0-m, 0), max(y0-m, 0), min(x1+m, W), min(y1+m, H)
    ink = (a[wy0:wy1, wx0:wx1] < bg-55).astype('uint8')
    n, lab, s, _ = cv2.connectedComponentsWithStats(ink, connectivity=8)
    lim = max(26, l['h']*1.5)
    small = np.array([i > 0 and s[i][2] <= lim and s[i][3] <= lim for i in range(n)])
    art = np.array([i > 0 and not small[i] for i in range(n)])
    in_roi = np.zeros(ink.shape, bool); in_roi[y0-wy0:y1-wy0, x0-wx0:x1-wx0] = True
    keep = cv2.dilate((art[lab]).astype('uint8'), np.ones((3, 3), 'uint8')).astype(bool)
    mask = in_roi & ~keep
    sub = a[wy0:wy1, wx0:wx1]; sub[mask] = bg
    # 자리 밖으로 살짝 삐져나온 같은 획까지
    ids = np.unique(lab[in_roi]); ids = [i for i in ids if i and small[i]]
    tail = cv2.dilate(np.isin(lab, ids).astype('uint8'), np.ones((3, 3), 'uint8')).astype(bool) & ~keep
    sub[tail] = bg
    for i in range(1, n):   # 줄 끝에 홀로 남은 마침표
        X, Y, w, h, _ = s[i]; X += wx0; Y += wy0
        if w <= 4 and h <= 4 and x1-3 <= X <= x1+12 and l['y']+l['h']/2 <= Y <= y1 and not l.get('v'): sub[max(Y-1-wy0, 0):Y+h+1-wy0, X-1-wx0:X+w+1-wx0] = bg
    if l.get('force'): sub[max(l['y']-1-wy0, 0):l['y']+l['h']+1-wy0, l['x']-wx0:l['x']+l['w']+1-wx0] = bg
    if l['i']: g[wy0:wy1, wx0:wx1] = 255-sub

def room(g, box, others, inv):
    """번역문이 길어질 때 쓸 수 있는 빈 자리: 바탕이 깨끗한 동안 상자를 넓힌다."""
    a = 255-g if inv else g; H, W = g.shape; b = list(map(int, box)); base = np.median(a[b[1]:b[3], b[0]:b[2]])
    ok = lambda r: r.size and (np.abs(r.astype(int)-base) < 60).mean() > .995
    free = lambda c: all(c[2] <= o[0]-4 or c[0] >= o[2]+4 or c[3] <= o[1]-4 or c[1] >= o[3]+4 for o in others)
    live = [1]*4
    for _ in range(60):
        for s, d in enumerate((-2, -2, 2, 2)):
            if not live[s]: continue
            c = b[:]; c[s] += d
            if c[0] < 6 or c[1] < 6 or c[2] > W-6 or c[3] > H-6: live[s] = 0; continue
            strip = {0: a[c[1]:c[3], c[0]-3:b[0]], 1: a[c[1]-3:b[1], c[0]:c[2]], 2: a[c[1]:c[3], b[2]:c[2]+3], 3: a[b[3]:c[3]+3, c[0]:c[2]]}[s]
            if ok(strip) and free(c): b = c
            else: live[s] = 0
    return b

def page(a):
    p, raw = a
    g = cv2.imread(str(R/f'images/hell/hell_{p}.webp'), 0)
    M, unused = lines(p, raw); B = blocks(M)
    for l in M: erase(g, l)
    if p == '132': g[874:918, 400:590] = 255
    Image.fromarray(g).save(R/f'images/clean/{p}.webp', quality=88, method=4)
    boxes = [[min(l['x'] for l in b), min(l['y'] for l in b), max(l['x']+l['w'] for l in b), max(l['y']+l['h'] for l in b)] for b in B]
    lay, txt = [], []
    for n, b in enumerate(B):
        x0, y0, x1, y1 = boxes[n]; f = b[0]
        if f.get('v'): size = f['h']/max(em(f['t'])*1.0, 1); size = min(size, 12)
        else: size = st.median(l['w']/em(l['t']) for l in b)
        if not f.get('v') and 13 < size < 16.6: size = EM
        pitch = (b[-1]['y']-f['y'])/(len(b)-1) if len(b) > 1 else size*1.8
        cy = f['y']+f['h']/2
        o = dict(x=x0, y=round(cy-pitch/2, 1), s=round(size, 1), l=round(pitch, 1), r=[round(v) for v in room(g, boxes[n], boxes[:n]+boxes[n+1:], f['i'])])
        r = o['r']; o['r'] = [r[0], r[1], r[2]-r[0], r[3]-r[1]]
        if f['i']: o['inv'] = 1
        if f.get('v'): o['v'] = 1; o['y'] = f['y']; o['h'] = f['h']
        if f.get('big'): o['b'] = 1
        lay.append(o); txt.append('\n'.join(' '*max(0, round((l['x']-x0)/(size/2)-.25))+l['t'] for l in b))
    return p, lay, txt, unused

if __name__ == '__main__':
    raw = json.loads((R/'tools/ocr.json').read_text()); (R/'images/clean').mkdir(exist_ok=True)
    with Pool() as po: out = po.map(page, raw.items())
    key = lambda p: {'before_001': 'b1', 'before_002': 'b2', 'prologue': 'pro'}.get(p) or str(int(p))
    (R/'text/layout.json').write_text('{\n'+',\n'.join(f'{json.dumps(key(p))}:{json.dumps(l, separators=(",", ":"))}' for p, l, *_ in out)+'\n}\n')
    ko = json.loads((R/'text/ko.json').read_text()); ko['pages'] = {key(p): t for p, _, t, _ in out}
    (R/'text/ko.json').write_text(json.dumps(ko, ensure_ascii=False, indent=1)+'\n')
    for p, _, _, u in out:
        if u: print('쓰이지 않은 교정', p, u)
    print(sum(len(l) for _, l, *_ in out), '개 글상자')
