"""종이 인형극의 그림을 만드는 도구. 저장소 맨 위에서 부른다. 무엇을 그리고 어떻게 오릴지는 books/<책>/art_puppet.py에 적는다.

  python3 tools/art/puppet.py hell draw     부품 그림을 초록 바탕에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/art/puppet.py hell cut      부품을 오려 흰 종이 테두리를 두르고 그림 폴더에 넣는다. 테두리 너비는 books/<책>/pads.js에 적는다
  python3 tools/art/puppet.py hell people   관절 인형의 부품만 다시 오린다

부품 번호: 0 머리, 1 몸통, 2 위팔, 3 아래팔, 4 허벅지, 5 종아리. 머리 뒤의 a~d는 뒤집어 바꾸는 표정이다.
관절 자리는 books/<책>/cast.js의 RIG에 부품 크기에 대한 비율로 적는다.
"""
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image
from common import ROOT, command, paint_all


def pieces(book, name, count, rows=1):
    """초록 바탕에서 큰 조각 count개를 오린다. 윗줄부터, 왼쪽부터 차례로 준다"""
    img = cv2.imread(str(book.DESK / f'{name}.png')).astype(np.float32)
    b, g, r = img[..., 0], img[..., 1], img[..., 2]
    alpha = 1 - np.clip((g - np.maximum(b, r)) / 200, 0, 1)
    grey = np.where(alpha > .02, np.minimum(np.minimum(b, r), g) / np.maximum(alpha, .3), 0).clip(0, 255)
    n, label, stat, mid = cv2.connectedComponentsWithStats((alpha > .5).astype(np.uint8))
    big = sorted(range(1, n), key=lambda i: -stat[i][4])[:count]
    out = []
    for i in sorted(big, key=lambda i: (int(mid[i][1] * rows / img.shape[0]), mid[i][0])):
        x, y, w, h, _ = stat[i]
        mask = cv2.dilate((label == i).astype(np.uint8), np.ones((5, 5), np.uint8))
        at = np.s_[max(0, y - 3):y + h + 3, max(0, x - 3):x + w + 3]
        out.append(np.dstack([grey[at]] * 3 + [(alpha * mask * 255)[at]]).astype(np.uint8))
    return out


def paper(book, name, part, scale, edge=11, neck=None):
    """가위로 오린 흰 테두리를 두른다. neck: (가운데, 반너비). 깃이 열린 곳에는 테두리를 두르지 않아 목이 옷깃 속으로 곧장 이어진다"""
    pad = edge + 3
    part = cv2.copyMakeBorder(part, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = part[..., 3].astype(np.float32) / 255
    out = cv2.dilate((a > .5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * edge + 1,) * 2))
    lines, _ = cv2.findContours(out, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = cv2.fillPoly(np.zeros_like(out), [cv2.approxPolyDP(c, 2.2, True) for c in lines], 1)
    if name in book.OPEN:  # 사이가 뚫린 것은 안쪽도 오려 낸다
        inside = (cv2.fillPoly(np.zeros_like(out), cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], 1) > 0) & (a < .5)
        out[cv2.erode(inside.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
    if neck:
        w = part.shape[1] - 2 * pad; x0, x1 = (int(pad + w * (neck[0] + s * neck[1])) for s in (-1, 1)); y1 = int(pad + w * .3)
        first = np.argmax(a[:y1] > .5, 0)  # 세로줄마다 깃이 시작되는 높이
        for x in range(x0, x1): out[:first[x] + 1, x] = 0
    out = np.maximum(cv2.GaussianBlur(out.astype(np.float32), (0, 0), .9), a)
    ink = part[..., :3].astype(np.float32) * (np.array([253, 250, 243]) / 255)
    rgb = np.array([250, 247, 238]) * (1 - a[..., None]) + ink * a[..., None]
    img = Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype(np.uint8))
    img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS).save(ROOT / book.OUT / f'{name}.webp', quality=80, method=4)
    return name, round(pad * scale, 1)


def register(first, other):
    """동작이 바뀌어도 몸이 튀지 않게, other를 first와 가장 잘 겹치는 자리로 옮길 거리"""
    m = 60
    flat = lambda p: 255 - ((255 - p[..., :3].mean(2)) * (p[..., 3] / 255) + p[..., 3] * .4).clip(0, 255)
    h, w = max(first.shape[0], other.shape[0]), max(first.shape[1], other.shape[1])
    a, b = np.full((h + 4 * m, w + 4 * m), 255, np.float32), np.full((h + 2 * m, w + 2 * m), 255, np.float32)
    a[2 * m:2 * m + first.shape[0], 2 * m:2 * m + first.shape[1]] = flat(first)
    b[m:m + other.shape[0], m:m + other.shape[1]] = flat(other)
    a, b = (cv2.GaussianBlur(v, (0, 0), 5)[::2, ::2] for v in (a, b))
    x, y = cv2.minMaxLoc(cv2.matchTemplate(a, b, cv2.TM_SQDIFF))[2]
    return x * 2 - m, y * 2 - m


def together(parts, low=False):
    """여러 동작을 같은 크기의 판에 맞춰 얹는다. low: 첫 그림은 그대로 두고 아래 가운데를 맞춘다"""
    at = [(0, 0)] + [register(parts[0], p) for p in parts[1:]]
    if low:  # 발은 늘 바닥에 닿는다
        at = [(x, parts[0].shape[0] - p.shape[0]) for (x, _), p in zip(at, parts)]
    x0, y0 = min(x for x, _ in at), min(y for _, y in at)
    x1, y1 = max(x + p.shape[1] for (x, _), p in zip(at, parts)), max(y + p.shape[0] for (_, y), p in zip(at, parts))
    if low:
        mid = parts[0].shape[1] / 2; r = int(np.ceil(max(mid - x0, x1 - mid))); x0, x1 = int(mid) - r, int(mid) + r
    out = []
    for (x, y), p in zip(at, parts):
        o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[y - y0:y - y0 + p.shape[0], x - x0:x - x0 + p.shape[1]] = p; out.append(o)
    return out


def save(book, jobs):
    """한꺼번에 오려 테두리의 너비를 차례대로 돌려준다. jobs: [(이름, 조각, 배율[, 테두리, 목]), ...]"""
    with ThreadPoolExecutor(8) as pool:
        return list(pool.map(lambda j: paper(book, *j), jobs))


def people(book):
    """관절 인형의 부품을 오린다"""
    jobs = []
    for who, o in book.PEOPLE.items():
        parts = pieces(book, o['sheet'], 6, 2)
        if 'arms' in o:  # 다른 그림에 있는 팔을 원래 팔의 길이에 맞춘다
            sheet, count, first = o['arms']
            for i, arm in zip((2, 3), pieces(book, sheet, count)[first:first + 2]):
                k = parts[i].shape[0] / arm.shape[0]
                parts[i] = cv2.resize(arm, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        if 'torso' in o:
            parts[1] = pieces(book, o['torso'], 6, 2)[1]
        if o.get('turned'):
            parts[1] = parts[1][:, ::-1].copy()
        jobs += [(f'{who}{i}', p, .75, 11, o['neck'] if i == 1 else None) for i, p in enumerate(parts)]
        tall = parts[0].shape[0]
        for n, sheet in enumerate(o.get('faces', ())):
            jobs += [(f'{who}0{k}', p, .75 * tall / p.shape[0], round(11 * p.shape[0] / tall)) for k, p in zip('ab' if n == 0 else 'cd', pieces(book, sheet, 2))]
    for wear, o in book.DRESS.items():
        parts = pieces(book, o['sheet'], 6, 2)
        parts[1] = parts[1][round(o.get('trim', 0) * parts[1].shape[0]):]
        jobs += [(f'{wear}{i}', p, .75, 11, o['neck'] if i == 1 else None) for i, p in enumerate(parts) if i]
    return save(book, jobs)


def singles(book):
    """한 장짜리 종이와 그 두 번째 동작을 오린다"""
    jobs = []
    for sheet, rows, names in book.SINGLE:
        found = pieces(book, sheet, len(names), rows)
        for (name, tall), p in zip(names, found):
            if name:
                k = tall / p.shape[0]
                jobs.append((name, p, k, max(4, round(8 / k))))
        if sheet in book.SECOND:
            for (name, tall), p, q in zip(names, found, pieces(book, book.SECOND[sheet], len(names), rows)):
                if name:
                    k = tall / p.shape[0]
                    jobs.append((f'{name}_2', together([p, q], True)[1], k, max(4, round(8 / k))))
    return save(book, jobs)


def loose(part, top):
    """위의 top만큼을 지워 매달린 틀에서 떼어 내고, 가운데의 큰 조각만 남긴다"""
    part[:int(part.shape[0] * top)] = 0
    n, label, stat, _ = cv2.connectedComponentsWithStats((part[..., 3] > 128).astype(np.uint8))
    i = min(range(1, n), key=lambda i: abs(stat[i][0] + stat[i][2] / 2 - part.shape[1] / 2) - stat[i][4] / 1e3)
    x, y, w, h, _ = stat[i]
    part[label != i] = 0
    return part[y:y + h, x:x + w]


def lives(book):
    """살아 움직이는 배경의 조각을 오린다. 같은 것의 여러 동작은 자리를 맞춘다"""
    jobs = []
    for sheet, rows, count, groups, *more in book.LIVES:
        found = pieces(book, sheet, count, rows)
        for i, top in (more[0] if more else {}).items():
            found[i] = loose(found[i], top)
        for names, which, tall in groups:
            parts = [found[i] for i in which]
            k = tall / parts[0].shape[0] if tall > 0 else -tall / parts[0].shape[1]
            for name, p in zip(names, together(parts, tall > 0) if len(parts) > 1 else parts):
                jobs.append((name, p, k, max(4, round(7 / k))))
    return save(book, jobs)


def walls(book):
    """무대 뒤의 벽은 오리지 않고 정사각형으로 줄인다"""
    for name, sheet in book.WALLS.items():
        wall = cv2.imread(str(book.DESK / f'{sheet}.png' if isinstance(sheet, str) else sheet))
        wall = cv2.cvtColor(wall[:wall.shape[1]], cv2.COLOR_BGR2RGB) * np.array([1, .985, .945])
        Image.fromarray(wall.astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(ROOT / book.OUT / f'{name}.webp', quality=72, method=4)
    return [(name, 0) for name in book.WALLS]


def cut(book):
    (ROOT / book.OUT).mkdir(parents=True, exist_ok=True)
    pads = people(book) + singles(book) + lives(book) + walls(book)
    rows = ',\n  '.join(', '.join(f'{n}: {p}' for n, p in pads[i:i + 8]) for i in range(0, len(pads), 8))
    (ROOT / book.PADS).write_text(f'// tools/art/puppet.py cut이 쓴다. 부품마다 흰 종이 테두리의 너비\nexport const PAD = {{\n  {rows},\n}};\n')
    print(len(pads), '장')


if __name__ == '__main__':
    command(__doc__, 'puppet', {'draw': lambda book: paint_all(book.DESK, book.steps()), 'cut': cut, 'people': people})
