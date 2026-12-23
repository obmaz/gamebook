"""움직이는 컷과 눈·입 그림을 만드는 도구. 저장소 맨 위에서 부른다. 작업 파일은 .cuts/에 생긴다.

사람이 움직이는 컷 (동작 그림 열 장 + 마지막 그림)
  1. tools/cuts/scenes.json의 scenes에 여섯 자세를 적는다. refs는 사람 이름(cast에 얼굴 칸을 적어 둔다)이나 칸
  python3 tools/cuts/motion.py act 232A       여섯 자세와 그 사이 자세를 그린다
  python3 tools/cuts/motion.py build 232A     열한 장으로 자르고, 카메라를 맞추고, 가만히 있는 배경을 한 장으로 고정한다
  python3 tools/cuts/motion.py look 232A      훑어볼 그림 .cuts/look.png
  python3 tools/cuts/motion.py blink 232A     마지막 그림의 눈 감은 얼굴을 그린다. 눈을 깜빡일 컷만
  python3 tools/cuts/motion.py install 232A   images에 넣고 PANELS와 MOTION에 적을 줄을 보여 준다

가만히 있는 컷 (눈 깜빡임과 말할 때의 입)
  python3 tools/cuts/motion.py face 41B       눈을 감고 입 모양이 바뀐 그림을 그려 맞추고, 눈과 입의 자리를 찾는다. look으로 살핀다
  python3 tools/cuts/motion.py face-install 41B  images/anim에 넣고 FACES에 적을 줄을 보여 준다

자리는 자동으로 찾은 것이라 눈으로 살펴야 한다. 사람이 아닌 것(액자 속 초상화, 조각상)의 자리는 FACES에 적지 않는다.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image
from cuts import ROOT, WORK, frame, js, paint, prep

SCENES = json.loads((ROOT / 'tools/cuts/scenes.json').read_text())
WIDTH, GRAY = 1048, cv2.IMREAD_GRAYSCALE  # 동작 컷의 너비. 640 기준 524
STYLE = '''Black-and-white modern Japanese seinen manga ink style: clean confident pen lines, solid blacks, smooth flat screentones, white highlights in hair. The attached images are character design references: keep each face, hair and build exactly. The BACKGROUND must be clean and tidy: ruler-straight perspective lines, few well-chosen objects, flat even tones, plenty of empty space, no scratchy hatching, no noise, no dirt texture. No colour, no text, no lettering, no speech bubbles, no sound effects, no numbers, no arrows.
Output one landscape image: an animation key-pose sheet, a strict 3 columns x 2 rows grid of six equal landscape cells separated by thin white gutters, read left to right then top to bottom. Every cell shows the SAME locked camera, the SAME background, the SAME characters at the same scale (unless told otherwise), same hair and clothes; only the poses change, by even steps, so that flipping the six cells plays as one continuous smooth movement, like consecutive key drawings by an animator. Exactly the named people, correct anatomy, two arms each.
Scene: '''
BETWEEN = '''This is an animator's key-pose sheet (3 columns x 2 rows, read left to right, top to bottom). Draw the matching IN-BETWEEN sheet: same size, same strict 3x2 grid with thin white gutters, same black-and-white manga ink style, and in every cell the same locked camera, identical background, identical character design, size, hair and clothes. New cell 1 = the pose exactly halfway between key cells 1 and 2. New cell 2 = halfway between key cells 2 and 3. New cell 3 = halfway between 3 and 4. New cell 4 = halfway between 4 and 5. New cell 5 = halfway between 5 and 6. New cell 6 = identical to key cell 6. Interleaved with the keys these must play as one smooth movement, so positions of head, shoulders, arms, hands, props and hair must be true midpoints. No colour, no text, no numbers.'''
SHUT = '''Edit the attached black-and-white manga panel to make the next animation frame of the same drawing. Output the same framing, aspect ratio, scale, line art, screentone and shading. The ONLY change: every person's eyes are fully closed as in a natural blink: upper eyelid lowered to a single clean dark lash line resting where the lower lid is, no iris or pupil visible, eyebrows and glasses unchanged. Everything else must stay pixel-aligned with the reference so the two frames can be flipped back and forth. No colour, no text, no border.'''
TALK = SHUT.replace('The ONLY change: every', 'Make ONLY these two changes. 1. Every').replace('eyebrows and glasses unchanged.', 'eyebrows and glasses unchanged. 2. Every visible human mouth changes to the opposite talking position: a closed mouth becomes slightly open as in mid-speech; an open mouth becomes closed. Moustaches and jaw outline unchanged. Statues and framed portraits stay untouched. A plain flat grey margin around the panel, if there is one, stays exactly as it is.')

soft = lambda i, s: cv2.GaussianBlur(i.astype(np.float32), (0, 0), s)
round_ = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
read = lambda name: cv2.imread(str(WORK / name), GRAY)
write = lambda name, i: cv2.imwrite(str(WORK / name), i)


def box(cut):
    return [round(v * 2) for v in js('play-pages.js', 'PANELS')[cut[:-1]][cut[-1]]]


def panel(cut):
    """저장소에 있는 칸을 잘라 .cuts/칸p.png로 둔다."""
    x0, y0, x1, y1 = box(cut)
    out = WORK / f'{cut}p.png'
    write(out.name, np.array(Image.open(ROOT / f'images/play/{cut}.webp').convert('L'))[y0:y1, x0:x1])
    return out


def turn(new, move, w, h):
    return cv2.warpAffine(new, move, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)


def align(old, new, mask=None, model=cv2.MOTION_AFFINE, far=22, blur=3, ease=5):
    """new를 old에 맞춘다. 너무 많이 옮겨야 하면 맞춤이 틀린 것이니 그대로 둔다."""
    h, w = old.shape
    move, corner = np.eye(2, 3, dtype=np.float32), np.float32([[[0, 0], [w, 0], [0, h], [w, h]]])
    try:
        match, move = cv2.findTransformECC(soft(old, blur) / 255, soft(new, blur) / 255, move, model, (3, 120, 1e-5), mask, ease)
    except cv2.error:
        return new, 0
    return (turn(new, move, w, h), match) if np.abs(cv2.transform(corner, move) - corner).max() <= far else (new, 0)


# ---------- 동작 ----------
def act(cut):
    scene = SCENES['scenes'][cut]
    refs = [panel(SCENES['cast'].get(r, r)) for r in scene['refs']]
    keys, between = WORK / f'{cut}k.png', WORK / f'{cut}m.png'
    return cut, paint(keys, STYLE + scene['text'], refs) and paint(between, BETWEEN, [keys])


def cells(name):
    """3×2로 그린 한 장을 흰 틈에서 여섯 칸으로 자른다."""
    a = read(name)
    def cuts(axis, n):
        white = (a > 225).mean(axis=axis)
        edge = []
        for k in range(n + 1):
            c = round(k * len(white) / n)
            gap = [i for i in range(max(0, c - 26), min(len(white), c + 26)) if white[i] > .97]
            edge.append((min(gap), max(gap)) if gap else (c, c))
        return [(edge[k][1] + 1, edge[k + 1][0]) for k in range(n)]
    out = [a[y0 + 5:y1 - 5, x0 + 5:x1 - 5] for y0, y1 in cuts(1, 2) for x0, x1 in cuts(0, 3)]
    h, w = min(c.shape[0] for c in out), min(c.shape[1] for c in out)
    return [c[:h, :w] for c in out]


def ink(c):
    c = c + .7 * (c - soft(c, 1.6))
    return np.clip((c - 14) * 255 / (243 - 14), 0, 255).astype(np.uint8)


def build(cut):
    keys, between = cells(f'{cut}k.png'), cells(f'{cut}m.png')
    high = round(WIDTH * keys[0].shape[0] / keys[0].shape[1] / 2) * 2
    order = [c for pair in zip(keys[:5], between[:5]) for c in pair] + [keys[5]]
    all_ = [cv2.resize(c, (WIDTH, high), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) for c in order]
    last, lost = all_[-1], 0
    for i, c in enumerate(all_[:-1]):  # 사람이 움직인 데를 빼고 배경끼리 맞춘다
        far = soft(np.abs(soft(c, 3) - soft(last, 3)), 12)
        all_[i], match = align(last, c, (far < np.percentile(far, 55)).astype(np.uint8))
        lost += not match
    plate = np.median(np.stack(all_), 0)  # 움직이지 않는 곳은 모두 이 한 장을 쓴다
    for i, c in enumerate(all_):
        m = (soft(np.abs(soft(c, 2.5) - soft(plate, 2.5)), 5) > 11).astype(np.uint8)
        m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7))), cv2.MORPH_CLOSE, round_(61))
        m = soft(cv2.dilate(m, round_(35)), 5)
        write(f'{cut}f{i}.png', ink(c * m + plate * (1 - m)))
    return cut, f'{WIDTH}×{high}' + (f', 맞추지 못한 그림 {lost}장(눈으로 살핀다)' if lost else '')


def blink(cut):
    if not paint(WORK / f'{cut}b.png', SHUT, [WORK / f'{cut}f10.png']):
        return cut, False
    old = read(f'{cut}f10.png')
    new, match = align(old, cv2.resize(read(f'{cut}b.png'), old.shape[::-1], interpolation=cv2.INTER_AREA))
    write(f'{cut}fb.png', new)
    return cut, f'맞은 정도 {match:.3f}'


def eyes_of(cut):
    if not (WORK / f'{cut}fb.png').exists():
        return []
    d = soft(np.abs(soft(read(f'{cut}f10.png'), 2) - soft(read(f'{cut}fb.png'), 2)) > 38, 6)
    m = cv2.morphologyEx((d > .22).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 75), np.uint8))
    h, w = m.shape
    found = sorted((s for s in cv2.connectedComponentsWithStats(m)[2][1:].tolist() if s[4] > 700), key=lambda s: -s[4])[:3]
    return [[max(0, x - 10), max(0, y - 8), min(w, x + a + 10), min(h, y + b + 8)] for x, y, a, b, _ in found]


def save(i, name, quality):
    Image.fromarray(i).convert('RGB').save(ROOT / 'images' / name, quality=quality, method=6)


def only(i, spots, edge=8):
    """눈과 입의 자리만 남긴다."""
    out = np.full_like(i, 255)
    for a, b, c, d in spots:
        s = np.s_[max(0, b - edge):d + edge, max(0, a - edge):c + edge]
        out[s] = i[s]
    return out


def install(cut):
    last = read(f'{cut}f10.png')
    high = last.shape[0]
    page = np.full((1876, 1280), 255, np.uint8)
    page[60:60 + high, 116:116 + WIDTH] = last
    save(page, f'play/{cut}.webp', 80)
    for i in range(10):
        save(read(f'{cut}f{i}.png'), f'anim/{cut}-{i + 1}.webp', 68)
    eyes = eyes_of(cut)
    if eyes:
        save(only(read(f'{cut}fb.png'), eyes), f'anim/{cut}.webp', 88)
    play = [.6] + [.18] * 8 + [.25]
    return cut, f"\n  PANELS  {cut[-1]}: [58, 30, 582, {30 + high // 2}]\n  MOTION  '{cut}': {{ play: {play}{f', eyes: {eyes}' if eyes else ''} }},"


# ---------- 가만히 있는 얼굴 ----------
def faces_of(old, new):
    """달라진 자리를 얼굴마다 모아 눈(위)과 입(아래)으로 나눈다."""
    d = np.abs(soft(old, 2) - soft(new, 2))
    m = cv2.dilate((soft(d, 2) > 26).astype(np.uint8), round_(9))
    h, w = old.shape
    _, label, stat, _ = cv2.connectedComponentsWithStats(m)
    b = [[x, y, x + a, y + c, float(d[label == i].sum())] for i, (x, y, a, c, n) in enumerate(stat.tolist()) if i and n >= 260 and x > 1 and y > 1 and x + a < w - 1]
    b = sorted(b, key=lambda q: -q[4])[:14]
    b = [q for q in b if q[4] >= max(6000, b[0][4] * .03)]
    group = list(range(len(b)))
    for i, p in enumerate(b):
        for j, q in enumerate(b[:i]):
            gap = max(0, p[0] - q[2], q[0] - p[2], p[1] - q[3], q[1] - p[3])
            if gap < .95 * max(max(r[2] - r[0], r[3] - r[1]) for r in (p, q)):
                group = [group[j] if g == group[i] else g for g in group]
    around = lambda l: [min(q[0] for q in l), min(q[1] for q in l), max(q[2] for q in l), max(q[3] for q in l)]
    wide = lambda q: [max(0, q[0] - 7), max(0, q[1] - 5), min(w, q[2] + 7), min(h, q[3] + 5)]
    out = []
    for g in dict.fromkeys(group):
        one = sorted((q for q, k in zip(b, group) if k == g), key=lambda q: q[1] + q[3])
        one = [q for q in one if q[4] >= .08 * max(r[4] for r in one)]
        x0, y0, x1, y1 = around(one)
        if x1 - x0 < 34 or y1 - y0 < 14:
            continue
        mid = [(q[1] + q[3]) / 2 for q in one]
        step = [v - u for u, v in zip(mid, mid[1:])]
        if step and max(step) >= .22 * (x1 - x0):
            k = step.index(max(step)) + 1
            out.append((wide(around(one[:k])), wide(around(one[k:]))))
        elif not step and y1 - y0 > .75 * (x1 - x0):  # 눈과 입이 한 덩어리
            cut = y1 - y0
            out.append((wide([x0, y0, x1, y0 + int(cut * .48)]), wide([x0, y0 + int(cut * .55), x1, y1])))
        else:
            out.append((wide([x0, y0, x1, y1]), None))
    return out


def face(cut):
    prep([cut])
    if not paint(WORK / f'{cut}t.png', TALK, [WORK / f'{cut}i.png']):
        return cut, False
    old = read(f'{cut}s.png')
    h, w = old.shape
    x, y, a, b, wide, high = frame(cut)
    new = cv2.resize(read(f'{cut}t.png'), (wide, high), interpolation=cv2.INTER_AREA)[y:y + b, x:x + a]
    new, match = align(old, cv2.resize(new, (w, h), interpolation=cv2.INTER_CUBIC), far=45)
    out, found = np.full_like(old, 255), faces_of(old, new)
    for spots in found:  # 얼굴마다 다시 한번 맞추고 밝기도 맞춘다
        spots = [s for s in spots if s]
        l, t, r, d = max(0, min(s[0] for s in spots) - 48), max(0, min(s[1] for s in spots) - 48), min(w, max(s[2] for s in spots) + 48), min(h, max(s[3] for s in spots) + 48)
        was, now, ring = old[t:d, l:r], new[t:d, l:r], np.ones((d - t, r - l), np.uint8)
        for s in spots:
            ring[s[1] - t:s[3] - t, s[0] - l:s[2] - l] = 0
        now, _ = align(was, now, ring, cv2.MOTION_TRANSLATION, 14, 1.5, 3)
        (lo, hi), (low, top) = (np.percentile(i[ring > 0].astype(float), (8, 85)) for i in (now, was))
        if hi - lo > 60:
            now = np.clip((now - lo) * (top - low) / (hi - lo) + low, 0, 255).astype(np.uint8)
        whole = out.copy()
        whole[t:d, l:r] = now
        out = np.where(only(np.zeros_like(old), spots, 6) == 0, whole, out)
    write(f'{cut}e.png', out)
    (WORK / f'{cut}e.json').write_text(json.dumps(found))
    shown = old.copy()
    for spots in found:
        for s in spots:
            if s:
                shown[s[1]:s[3], s[0]:s[2]] = out[s[1]:s[3], s[0]:s[2]]
    write(f'{cut}f0.png', old), write(f'{cut}f10.png', shown)
    return cut, f'맞은 정도 {match:.3f}, 얼굴 {len(found)}개'


def face_install(cut):
    save(read(f'{cut}e.png'), f'anim/{cut}.webp', 84)
    found = json.loads((WORK / f'{cut}e.json').read_text())
    mouths = ', '.join(f'{{ at: {m} }}' for _, m in found if m)
    return cut, f"\n  FACES  '{cut}': {{ eyes: {[e for e, _ in found]}{f', mouths: [{mouths}]' if mouths else ''} }},"


def look(cuts, width=330):
    rows = []
    for cut in cuts:
        row = [read(f'{cut}f{i}.png') for i in (0, 2, 4, 6, 8, 10) if (WORK / f'{cut}f{i}.png').exists()]
        row = np.hstack([cv2.resize(i, (width, round(width * i.shape[0] / i.shape[1])), interpolation=cv2.INTER_AREA) for i in row])
        rows.append(cv2.copyMakeBorder(row, 0, 6, 0, width * 6 - row.shape[1], cv2.BORDER_CONSTANT, value=128))
    write('look.png', np.vstack(rows))


STEPS = {'act': (act, ThreadPoolExecutor), 'blink': (blink, ThreadPoolExecutor), 'face': (face, ThreadPoolExecutor), 'build': (build, ProcessPoolExecutor), 'install': (install, ProcessPoolExecutor), 'face-install': (face_install, ProcessPoolExecutor)}
if __name__ == '__main__':
    step, cuts = sys.argv[1] if len(sys.argv) > 1 else '', sys.argv[2:]
    if not cuts or step not in {*STEPS, 'look'}:
        sys.exit(__doc__)
    WORK.mkdir(exist_ok=True)
    if step == 'look':
        look(cuts)
    else:
        run, pool = STEPS[step]
        with pool(6) as p:
            for cut, said in p.map(run, cuts):
                print(cut, said if isinstance(said, str) else "그렸다" if said else "그리지 못했다", flush=True)
