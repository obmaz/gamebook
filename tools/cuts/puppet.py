"""종이 인형 부품을 만드는 도구. 저장소 맨 위에서 부른다. puppet.html(종이 인형극 시험판)의 그림이 여기서 나온다.

  python3 tools/cuts/puppet.py draw   부품 그림을 초록 바탕에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/cuts/puppet.py cut    부품을 오려 흰 종이 테두리를 두르고 images/puppet/에 넣는다

작업 파일은 .cuts/에 생긴다. cut이 찍는 pad는 테두리 너비다. js/puppet.js의 PAD에 옮겨 적는다.
부품 번호: 0 머리, 1 몸통, 2 위팔, 3 아래팔, 4 허벅지, 5 종아리. 머리 뒤의 a, b는 뒤집어 바꾸는 표정이다.
관절 자리는 js/puppet.js의 RIG에 부품 크기에 대한 비율로 적는다.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image
from cuts import ROOT, WORK, paint, prep

OUT = ROOT / 'images/puppet'
INK = (' Black-and-white manga ink line art with flat grey screentone, exactly the drawing style and face of the references. '
       'Background is one perfectly flat pure green (#00ff00) with no shadows, no grid lines, no labels, no text.')
EDIT = ' Keep the same framing, perspective, line art and screentones. Complete what was hidden in the same clean ink style. No text, no speech balloons, no colour.'


def body(who, way):
    return (f'A cut-out paper puppet parts sheet for a jointed 2D animation of {who}, side view facing {way}, wearing a plain grey short-sleeved prison shirt '
            'and plain grey trousers with black shoes. Landscape 3:2 picture, exactly SIX separate parts, in a grid of three columns and two rows, one part centred '
            f'in each cell with wide green gaps, nothing touching. Top row: (1) head with hair and a short neck, in profile facing {way}; (2) torso only, from collar '
            'to hips, side view, with NO arms, NO head and NO legs, upright; (3) one upper arm in its short sleeve, bare elbow at the bottom, hanging straight down. '
            'Bottom row: (4) one bare forearm with a clenched fist, hanging straight down, elbow at the top; (5) one trouser thigh, hanging straight down, hip at the '
            f'top and knee at the bottom; (6) one trouser lower leg with a shoe, hanging straight down, toe pointing {way}, knee at the top. All parts drawn at the '
            'same scale as one body, limb ends rounded with a complete black outline.' + INK)


def heads(who, left, right, way):
    return (f'A cut-out paper puppet parts sheet: exactly TWO separate heads of the same man, {who}, the very same head as in the first reference (same hair, same '
            f'face, same size, same profile facing {way}, same short neck stump at the bottom), side by side with a wide green gap, landscape 3:2. '
            f'Left head: {left}. Right head: {right}. Only the expression changes.' + INK)


def draw():
    cast = json.loads((ROOT / 'tools/cuts/scenes.json').read_text())['cast']
    prep([cast['isamu'], cast['c_cell_boss']])
    fight = WORK / 'ref229A-1.png'
    Image.open(ROOT / 'images/anim/229A-1.webp').convert('RGB').save(fight)
    face = lambda name: WORK / f'{cast[name]}p.png'
    steps = [  # 뒤의 그림은 앞에서 그린 것을 본떠 그린다
        [('rig_isamu', body('the slim young man with black wavy hair in the references', 'right'), [face('isamu'), fight]),
         ('rig_boss', body('the burly prisoner with shaggy black hair and moustache in the references, teeth clenched in anger', 'left'), [face('c_cell_boss'), fight]),
         ('bg_cell', 'Edit the attached manga panel: remove the two fighting men in the foreground completely, leaving the prison cell with its barred door and the frightened prisoners in the background.' + EDIT, [fight])],
        [('toy_ih', heads('the young man with black wavy hair', 'shouting fiercely with the mouth wide open, brows down', 'hurt, eye squeezed shut, teeth clenched, a drop of sweat', 'right'), [WORK / 'rig_isamu.png']),
         ('toy_bh', heads('the burly man with shaggy black hair and moustache', 'taking a painful blow, eye squeezed shut, mouth open', 'knocked out and dizzy, eye drawn as a simple spiral, tongue hanging out', 'left'), [WORK / 'rig_boss.png']),
         ('toy_men', 'The two frightened prisoners standing in the background of the reference, as one cut-out group: two men in plain grey prison shirts and trousers huddled side by side, full figures from hair to shoes, hands raised, scared faces with clearly drawn eyes, looking to the right. Square picture, the group centred and filling most of the height, wide green margin all around.' + INK, [WORK / 'bg_cell.png']),
         ('toy_wall', 'Edit the attached picture: remove the two men completely, leaving the empty prison cell: wall, barred window and floor.' + EDIT, [WORK / 'bg_cell.png'])]]
    for step in steps:
        with ThreadPoolExecutor(4) as pool:
            for (name, *_), ok in zip(step, pool.map(lambda j: paint(WORK / f'{j[0]}.png', *j[1:]), step)):
                print(name, '그렸다' if ok else '못 그렸다')


def pieces(name, count, rows=1):
    """초록 바탕에서 큰 조각 count개를 오린다. 윗줄부터, 왼쪽부터 차례로 준다"""
    img = cv2.imread(str(WORK / f'{name}.png')).astype(np.float32)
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


def paper(name, part, scale, edge=11):
    """가위로 오린 흰 테두리를 두른다"""
    pad = edge + 3
    part = cv2.copyMakeBorder(part, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = part[..., 3].astype(np.float32) / 255
    out = cv2.dilate((a > .5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * edge + 1,) * 2))
    lines, _ = cv2.findContours(out, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = cv2.fillPoly(np.zeros_like(out), [cv2.approxPolyDP(c, 2.2, True) for c in lines], 1)
    out = np.maximum(cv2.GaussianBlur(out.astype(np.float32), (0, 0), .9), a)
    ink = part[..., :3].astype(np.float32) * (np.array([253, 250, 243]) / 255)
    rgb = np.array([250, 247, 238]) * (1 - a[..., None]) + ink * a[..., None]
    img = Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype(np.uint8))
    img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS).save(OUT / f'{name}.webp', quality=80, method=4)
    return name, round(pad * scale, 1)


def cut():
    OUT.mkdir(exist_ok=True)
    pads = []
    for who, sheet, faces in (('isamu', 'rig_isamu', 'toy_ih'), ('boss', 'rig_boss', 'toy_bh')):
        parts = pieces(sheet, 6, 2)
        pads += [paper(f'{who}{i}', p, .75) for i, p in enumerate(parts)]
        tall = parts[0].shape[0]
        pads += [paper(f'{who}0{k}', p, .75 * tall / p.shape[0], round(11 * p.shape[0] / tall)) for k, p in zip('ab', pieces(faces, 2))]
    men = pieces('toy_men', 1)[0]
    pads.append(paper('men', men, 560 / men.shape[0], 14))
    wall = cv2.cvtColor(cv2.imread(str(WORK / 'toy_wall.png')), cv2.COLOR_BGR2RGB) * np.array([1, .985, .945])
    Image.fromarray(wall.astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(OUT / 'wall.webp', quality=72, method=4)
    print('PAD', json.dumps({**dict(pads), 'wall': 0}))


if __name__ == '__main__':
    {'draw': draw, 'cut': cut}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
