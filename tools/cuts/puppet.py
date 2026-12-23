"""종이 인형 부품을 만드는 도구. 저장소 맨 위에서 부른다. puppet.html(종이 인형극)의 그림이 여기서 나온다.

  python3 tools/cuts/puppet.py draw   부품 그림을 초록 바탕에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/cuts/puppet.py cut    부품을 오려 흰 종이 테두리를 두르고 images/puppet/에 넣는다. 테두리 너비는 js/paper-pads.js에 적는다

작업 파일은 .cuts/에 생긴다.
부품 번호: 0 머리, 1 몸통, 2 위팔, 3 아래팔, 4 허벅지, 5 종아리. 머리 뒤의 a~d는 뒤집어 바꾸는 표정이다.
관절 자리는 js/paper-parts.js의 RIG에 부품 크기에 대한 비율로 적는다.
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

GREY = 'a plain grey short-sleeved prison shirt and plain grey trousers with black shoes'


def body(who, way):
    return (f'A cut-out paper puppet parts sheet for a jointed 2D animation of {who}, side view facing {way}, wearing '
            f'{GREY}. Landscape 3:2 picture, exactly SIX separate parts, in a grid of three columns and two rows, one part centred '
            f'in each cell with wide green gaps, nothing touching. Top row: (1) head with hair and a short neck, in profile facing {way}; (2) torso only, from collar '
            'to hips, side view, with NO arms, NO head and NO legs, upright; (3) one upper arm in its short sleeve, bare elbow at the bottom, hanging straight down. '
            'Bottom row: (4) one bare forearm with a clenched fist, hanging straight down, elbow at the top; (5) one trouser thigh, hanging straight down, hip at the '
            f'top and knee at the bottom; (6) one trouser lower leg with a shoe, hanging straight down, toe pointing {way}, knee at the top. All parts drawn at the '
            'same scale as one body, limb ends rounded with a complete black outline.' + INK)


def heads(who, left, right, way):
    return (f'A cut-out paper puppet parts sheet: exactly TWO separate heads of the same man, {who}, the very same head as in the first reference (same hair, same '
            f'face, same size, same profile facing {way}, same short neck stump at the bottom), side by side with a wide green gap, landscape 3:2. '
            f'Left head: {left}. Right head: {right}. Only the expression changes.' + INK)


def group(what):
    return f'Cut-out paper characters for a 2D animation. {what} Landscape 3:2 picture, wide green gaps, nothing touching the picture edge.' + INK


def things(what):
    return f'A sheet of separate cut-out paper props for a 2D animation, in one clean grid, one object centred per cell, wide green gaps, nothing touching. {what} Complete black outlines, simple shapes.' + INK


ROOM = (' as a clean background plate for a paper theatre, square picture, eye-level camera, straight-on flat back wall filling the picture, a narrow strip of floor along the '
        'bottom edge. Black-and-white manga ink line art with flat grey screentones like the reference: ruler-straight lines, few objects, calm empty wall space. No people, no text, no lettering, no colour.')


def draw():
    cast = json.loads((ROOT / 'tools/cuts/scenes.json').read_text())['cast']
    people = ('isamu', 'c_cell_boss', 'c_ally', 'c_guard_S', 'c_warden_R', 'c_assassin', 'c_riot_leader')
    prep([cast[p] for p in people] + ['41A', '42D', '45A', '43A', '48A'])
    fight = WORK / 'ref229A-1.png'
    Image.open(ROOT / 'images/anim/229A-1.webp').convert('RGB').save(fight)
    face = lambda name: WORK / f'{cast[name]}p.png'
    made = lambda name: WORK / f'{name}.png'
    style = made('rig_isamu')
    guard = 'dark prison guard uniform jacket with long sleeves, belt, dark trousers and black shoes'
    steps = [  # 뒤의 그림은 앞에서 그린 것을 본떠 그린다
        [('rig_isamu', body('the slim young man with black wavy hair in the references', 'right'), [face('isamu'), fight]),
         ('rig_boss', body('the burly prisoner with shaggy black hair and moustache in the references, teeth clenched in anger', 'left'), [face('c_cell_boss'), fight]),
         ('bg_cell', 'Edit the attached manga panel: remove the two fighting men in the foreground completely, leaving the prison cell with its barred door and the frightened prisoners in the background.' + EDIT, [fight])],
        [('toy_ih', heads('the young man with black wavy hair', 'shouting fiercely with the mouth wide open, brows down', 'hurt, eye squeezed shut, teeth clenched, a drop of sweat', 'right'), [style]),
         ('toy_ih2', heads('the young man with black wavy hair', 'a small warm smile, relaxed brow', 'startled, eye wide open, mouth slightly open, brow raised', 'right'), [style]),
         ('toy_bh', heads('the burly man with shaggy black hair and moustache', 'taking a painful blow, eye squeezed shut, mouth open', 'knocked out and dizzy, eye drawn as a simple spiral, tongue hanging out', 'left'), [made('rig_boss')]),
         ('toy_men', 'The two frightened prisoners standing in the background of the reference, as one cut-out group: two men in plain grey prison shirts and trousers huddled side by side, full figures from hair to shoes, hands raised, scared faces with clearly drawn eyes, looking to the right. Square picture, the group centred and filling most of the height, wide green margin all around.' + INK, [made('bg_cell')]),
         ('toy_wall', 'Edit the attached picture: remove the two men completely, leaving the empty prison cell: wall, barred window and floor.' + EDIT, [made('bg_cell')]),
         ('rig_gab', body('the dark-skinned young man with short curly black hair of the first reference, calm face, skin drawn with an even mid-grey screentone', 'left'), [face('c_ally'), style]),
         ('rig_guard', body('the prison guard of the first reference, wearing his peaked cap', 'left').replace(GREY, guard), [face('c_guard_S'), style]),
         ('rig_warden', body('the prison warden of the first reference, long slicked-back black hair and thick moustache', 'left').replace(GREY, 'a light dotted three-piece suit jacket with long sleeves, striped tie, light trousers and black shoes'), [face('c_warden_R'), style]),
         ('rig_thug', body('a tall mean prisoner with a shaved head, a scar over one brow and a broad jaw, smirking', 'left'), [made('rig_boss'), style]),
         ('toy_sit', group('Exactly TWO separate groups side by side. Left group: three tired prisoners in plain grey prison shirts and trousers crammed together sitting on the floor with drawn-up knees, facing and staring to the right. Right group: three other prisoners crammed together sitting on the floor, facing and staring to the left.'), [fight, style]),
         ('toy_laugh', group('Exactly TWO separate groups side by side. Left group: three standing prisoners in plain grey prison shirts and trousers, laughing out loud and pointing to the right. Right group: three other standing prisoners laughing out loud and pointing to the left.'), [fight, style]),
         ('toy_props', things('Exactly EIGHT objects, four columns and two rows. Top row: a round loaf of bread; one half of the same loaf, torn, showing the crumb; an empty tin bowl; a small wooden stool. Bottom row: an empty tall tin can; an open box of cigars; a banded bundle of banknotes; a short sharp strip of broken iron.'), [style]),
         ('toy_bed', things('Exactly THREE objects side by side. Left: a two-tier steel prison bunk bed seen straight from the long side, thin mattresses, one ladder. Middle: a messy pile of two folded blankets, low and wide. Right: a tall prison cell door made only of vertical steel bars in a steel frame with a big lock, straight front view, the green showing between the bars.'), [style]),
         ('toy_desk', things('Exactly TWO objects side by side. Left: a big buttoned leather office armchair, straight front view. Right: a long wide heavy wooden office desk, straight front view, flat top, panelled front.'), [WORK / '41Ap.png']),
         ('set_office', "The empty prison warden's office" + ROOM + ' The wall has simple white wainscot panelling on the lower half, one framed certificate with a blank page, one tall window with a blind at the right.', [WORK / '41Ap.png']),
         ('set_room', 'A comfortable single prison cell of the privileged block' + ROOM + ' A made-up single bed with a pillow along the wall on the left, a small shelf with two bottles, a barred window with a night sky on the right.', [made('toy_wall') if made('toy_wall').exists() else fight])],
        [('toy_turn', group('Exactly TWO separate full standing figures of the very same slim young man with black wavy hair from the references, side by side, same size, wearing a plain grey short-sleeved prison shirt, plain grey trousers and black shoes, arms hanging down. Left figure: seen straight from the FRONT, serious tense face, eyes clearly drawn. Right figure: seen straight from BEHIND, back of the head and back of the shirt.'), [style, face('isamu')]),
         ('toy_arms', things('Exactly FOUR arm parts for jointed paper puppets in one row, each hanging straight down, side view, limb ends rounded. (1) upper arm of the warden of the first reference in the LONG sleeve of his light suit jacket, sleeve covering everything from shoulder to elbow; (2) his forearm in the same LONG jacket sleeve from the elbow at the top to a white shirt cuff at the wrist, with his relaxed hand at the bottom; (3) upper arm of the prison guard of the second reference in the LONG sleeve of his dark uniform jacket, from shoulder to elbow; (4) his forearm in the same LONG dark sleeve from the elbow at the top to the wrist, with his hand at the bottom. All at the same scale.'), [made('rig_warden'), made('rig_guard')]),
         ('toy_gh', heads('the dark-skinned young man with short curly hair', 'shouting a warning, mouth wide open, brows down', 'a warm broad smile', 'left'), [made('rig_gab')]),
         ('toy_wh', heads('the warden with long slicked-back hair and thick moustache', 'a sly smirk with a lit cigar in the corner of the mouth', 'furious, shouting, veins on the temple', 'left'), [made('rig_warden')])]]
    steps += [  # 3장
        [('rig_crowd', 'Cut-out paper characters for a 2D animation: exactly SIX separate full figures of rioting prisoners in grey prison shirts and trousers, three columns and two rows, each running straight towards the viewer, shouting, some with a raised fist, all different men. Square picture, wide green gaps, nothing touching.' + INK, [WORK / f'{cast["c_riot_leader"]}p.png']),
         ('bg_corridor', 'A long prison corridor in one-point perspective' + ROOM + ' Barred cell doors standing open along both sides, ceiling lamps in a row.', [WORK / f'{cast["c_riot_leader"]}p.png']),
         ('rig_killer', body('the big heavy man of the first reference: short tightly curled black hair, thick black chinstrap beard without moustache, scarred brow, cold stare', 'left'), [face('c_assassin'), style]),
         ('rig_mate', body('an ordinary nervous thin prisoner with short straw-blond hair and round glasses', 'left'), [style]),
         ('toy_escape', group('Exactly TWO separate full standing figures side by side, front view, same size. Left: the balding riot leader with side hair and goatee of the first reference in grey prison shirt and trousers, shouting, one arm raised high holding a big ring of keys. Right: a tired middle-aged prison doctor in a white coat with glasses, holding a big old open ledger book in both hands, looking down at it.'), [WORK / f'{cast["c_riot_leader"]}p.png', style]),
         ('toy_suspects', group('Exactly TWO separate full standing figures side by side, front view, from hair to shoes, in grey prison shirts and trousers. Left: the thin gaunt man A of the reference with very short fair hair, hands in his pockets. Right: the big heavy man B of the reference with short black hair and black chinstrap beard, arms crossed. Leave out the letters.'), [WORK / '42Ds.png', face('c_assassin')]),
         ('toy_climb', things('Parts of ONE cut-out paper puppet of a slim muscular young man climbing a wall, seen straight from BEHIND, bare back, grey prison trousers. Exactly THREE objects side by side, all at the same scale. (1) the back of his black wavy-haired head, bare back and trouser hips in one piece, with NO arms and NO legs; (2) one bare LEFT arm stretched straight up, shoulder at the bottom, hand gripping at the top; (3) one LEFT leg in grey trousers seen from behind, bent at the knee outward to the left, with a black shoe, hip at the top.'), [style]),
         ('toy_tools', things('Exactly EIGHT objects, four columns and two rows. Top row: a rectangular metal canteen tray with compartments; a pointed knife; an instant photo with a small portrait of a young man with black wavy hair; an iron ring with four keys. Bottom row: a long wet grey short-sleeved prison shirt hanging straight down by its collar; a flat straight steel paper-binder strip with a row of fine saw teeth on one long edge, lying horizontally; a police baton; a searchlight lamp on a stand.'), [style]),
         ('toy_ward', things('Exactly TWO objects side by side. Left: an old iron hospital bed with white sheet, blanket and pillow, seen straight from the long side, pillow on the left. Right: a tall window grille only: a steel frame with five thick vertical bars, straight front view, the green showing between the bars.'), [style]),
         ('set_gate', 'The main gate of an old prison at night' + ROOM + ' High brick wall with one big closed iron-studded double gate in the middle, a small guard booth with a lit window at the right, dark night sky above the wall.', [WORK / '45As.png']),
         ('set_court', 'An empty prison exercise yard by day' + ROOM + ' A high plain concrete wall across the whole picture with barbed wire on top, pale sky, one watchtower far left behind the wall.', [WORK / '42Ds.png']),
         ('set_ward', 'An empty old prison infirmary room' + ROOM + ' Plaster wall with cracks, one barred window in the upper middle, a wall clock at the left, a plain door at the far right.', [WORK / '48As.png']),
         ('set_slum', 'A narrow street of a poor shanty town at night' + ROOM + ' Crooked shacks of boards and corrugated iron side by side across the whole width, dark doorways, electric poles with wires, dark night sky.', [WORK / '43As.png'])],
        [('toy_kh', heads('the big heavy man with short curly black hair and black chinstrap beard', 'an enraged snarl showing his teeth', 'taking a painful blow, eye squeezed shut, mouth open', 'left'), [made('rig_killer')]),
         ('toy_mh', heads('the thin prisoner with short straw-blond hair and round glasses', 'panicking, mouth wide open', 'relieved small smile', 'left'), [made('rig_mate')])]]
    for step in steps:
        with ThreadPoolExecutor(8) as pool:
            for (name, *_), ok in zip(step, pool.map(lambda j: paint(WORK / f'{j[0]}.png', *j[1:]), step)):
                print(name, '그렸다' if ok else '못 그렸다', flush=True)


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
    if name in OPEN:  # 사이가 뚫린 것은 안쪽도 오려 낸다
        inside = (cv2.fillPoly(np.zeros_like(out), cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], 1) > 0) & (a < .5)
        out[cv2.erode(inside.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
    out = np.maximum(cv2.GaussianBlur(out.astype(np.float32), (0, 0), .9), a)
    ink = part[..., :3].astype(np.float32) * (np.array([253, 250, 243]) / 255)
    rgb = np.array([250, 247, 238]) * (1 - a[..., None]) + ink * a[..., None]
    img = Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype(np.uint8))
    img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS).save(OUT / f'{name}.webp', quality=80, method=4)
    return name, round(pad * scale, 1)


# 인물마다: 부품 그림, 표정 그림(그림마다 둘), 긴소매 팔이 toy_arms의 몇 번째부터인지
PEOPLE = {'isamu': ('rig_isamu', ['toy_ih', 'toy_ih2']), 'boss': ('rig_boss', ['toy_bh']), 'gab': ('rig_gab', ['toy_gh']),
          'guard': ('rig_guard', [], 2), 'warden': ('rig_warden', ['toy_wh'], 0), 'thug': ('rig_thug', []),
          'killer': ('rig_killer', ['toy_kh']), 'mate': ('rig_mate', ['toy_mh'])}
# 한 장짜리 종이: 그림, 줄 수, [이름, 높이]. 이름이 없으면 쓰지 않는다
SINGLE = [('toy_men', 1, [('men', 560)]), ('toy_sit', 1, [('sitL', 400), ('sitR', 400)]), ('toy_laugh', 1, [('laughL', 640), ('laughR', 640)]),
          ('toy_props', 2, [('bread', 150), ('half', 150), ('bowl', 130), ('stool', 260), ('can', 330), ('cigars', 220), ('money', 160), ('iron', 150)]),
          ('toy_bed', 1, [('bunk', 560), ('blanket', 170), ('bars', 700)]), ('toy_desk', 1, [('chair', 560), ('desk', 370)]), ('toy_turn', 1, [('front', 700), ('back', 700)]),
          ('rig_crowd', 2, [(f'run{i}', 600) for i in range(1, 7)]), ('toy_escape', 1, [('leader', 770), ('doctor', 690)]), ('toy_suspects', 1, [('thin', 690), ('big', 700)]),
          ('toy_climb', 1, [('climbB', 420), ('climbA', 404), ('climbL', 404)]), ('toy_ward', 1, [('cot', 330), ('grille', 640)]),
          ('toy_tools', 2, [('tray', 170), ('knife', 200), ('photo', 170), ('keys', 170), ('shirt', 330), ('strip', 60), ('baton', 260), ('lamp', 230)])]
OPEN = ('bars', 'bunk', 'stool', 'cot', 'grille', 'keys')
WALLS = {'wall': 'toy_wall', 'office': 'set_office', 'room': 'set_room', 'corridor': 'bg_corridor', 'gate': 'set_gate', 'court': 'set_court', 'ward': 'set_ward', 'slum': 'set_slum', 'yard': ROOT / 'images/play/wall.webp'}


def cut():
    OUT.mkdir(exist_ok=True)
    pads = []
    for who, (sheet, faces, *long) in PEOPLE.items():
        parts = pieces(sheet, 6, 2)
        if long:
            arms = pieces('toy_arms', 4)[long[0]:long[0] + 2]
            for i, arm in zip((2, 3), arms):  # 원래 팔의 길이에 맞춘다
                k = parts[i].shape[0] / arm.shape[0]
                parts[i] = cv2.resize(arm, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        pads += [paper(f'{who}{i}', p, .75) for i, p in enumerate(parts)]
        tall = parts[0].shape[0]
        for n, sheet in enumerate(faces):
            pads += [paper(f'{who}0{k}', p, .75 * tall / p.shape[0], round(11 * p.shape[0] / tall)) for k, p in zip('ab' if n == 0 else 'cd', pieces(sheet, 2))]
    for sheet, rows, names in SINGLE:
        for (name, tall), p in zip(names, pieces(sheet, len(names), rows)):
            k = tall / p.shape[0]
            pads.append(paper(name, p, k, max(4, round(8 / k))))
    for name, sheet in WALLS.items():
        wall = cv2.imread(str(WORK / f'{sheet}.png' if isinstance(sheet, str) else sheet))
        wall = cv2.cvtColor(wall[:wall.shape[1]], cv2.COLOR_BGR2RGB) * np.array([1, .985, .945])
        Image.fromarray(wall.astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(OUT / f'{name}.webp', quality=72, method=4)
        pads.append((name, 0))
    rows = ',\n  '.join(', '.join(f'{n}: {p}' for n, p in pads[i:i + 8]) for i in range(0, len(pads), 8))
    (ROOT / 'js/paper-pads.js').write_text(f'// tools/cuts/puppet.py cut이 쓴다. 부품마다 흰 종이 테두리의 너비\nexport const PAD = {{\n  {rows},\n}};\n')
    print(len(pads), '장')


if __name__ == '__main__':
    {'draw': draw, 'cut': cut}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
