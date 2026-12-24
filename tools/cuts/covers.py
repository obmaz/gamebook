"""시작 화면 그림을 만드는 도구. 저장소 맨 위에서 부른다.

  python3 tools/cuts/covers.py draw   시안(.cuts/mock_*.png)과 큰 그림(.cuts/key_*.png)을 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/cuts/covers.py put    큰 그림을 줄여 images/ui/에 넣는다. 이름 뒤의 -t는 세로 화면, -w는 가로 화면
"""
import sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from cuts import ROOT, WORK, paint

MAN = 'the same young man as in the first reference (black wavy hair, sharp brows, blue prison shirt, grey trousers), identical face'
INK = ' Full-colour 1990s Japanese adventure manga cover illustration: bold black ink outlines, cel shading, deep navy night, one strong pale-yellow searchlight colour, exactly the style of the first reference. No text, no letters, no logo, no border, no speech balloons.'
TALL = ' Tall portrait picture 2:3. The main subject sits in the UPPER HALF; the lower half falls into calm, very dark navy with almost no detail, because menus will be placed there.'
WIDE = ' Wide landscape picture 3:2. The main subject sits in the RIGHT HALF; the left half is calm, very dark navy with almost no detail, because menus will be placed there.'
ART = {
    'home': (f'A walled prison island at night in a stormy sea, seen from the wall top: {MAN}, leaping off the high stone wall straight towards the viewer, watchtower with searchlight behind him, guards as small black silhouettes, waves far below.' + INK, ['cover']),
    'play': (f'A tense close shot: {MAN}, gripping two cell bars and looking past the viewer with determination, half of the face lit by a passing yellow searchlight, long prison corridor behind him with a guard silhouette and a ring of keys.' + INK, ['cover']),
    'paper': ('A real handmade paper pop-up theatre standing on a dark wooden desk at night, lit by one warm desk lamp, photographed with shallow depth of field: layered cut-out paper prison island, stone walls, a watchtower with a yellow paper searchlight beam, paper waves, '
              'and three black-and-white manga cut-out paper puppets with thick cream paper edges standing on the stage, the young man with black wavy hair in front, arms ready to fight, like the paper figures in the references. Thin strings hang from above. No brass pins or round joints on the puppets. Tactile paper fibres, soft shadows, deep navy darkness around. No text, no letters.', ['stage', 'cover']),
    'book': ('A 1990s Korean childhood desk at night seen from a high angle: an old worn paperback comic gamebook lying open, both pages showing black-and-white manga panels like the second reference, page edges yellowed, one red pencil, two worn white dice, a small brown clay figurine, warm lamp light from one side, deep navy darkness around. '
             'Painted in the illustration style of the first reference: bold ink outlines, cel shading. The manga pages show only pictures, no readable text anywhere, no letters, no logo.', ['cover', 'page']),
}
UI = (' High-fidelity mobile game title-screen design, tall portrait 9:19 phone screen filling the whole picture, no phone frame. Polished commercial adventure-game interface, not a web page. Palette: deep navy, pale searchlight yellow, warm paper white, ink black. '
      'Heavy condensed Korean display lettering. Integrated diegetic buttons, clear hierarchy, generous spacing, no gradients of purple, no rounded pastel cards. ')
MOCK = {
    'home': UI + 'Title 지옥섬 대탈출 in cracked yellow letters like the first reference, key art of the man leaping from the prison wall, and three large choices: 오리지널, 인터랙티브, 종이 인형극, each with its own picture and texture (old printed book page, inked animated panel, cut-out paper stage).',
    'play': UI + 'Start screen of the 인터랙티브 mode: key art of the man behind bars crossed by a searchlight, title 지옥섬 대탈출, one big main button 이어서 한다 and small secondary choices 처음부터, 장 고르기, 모은 엔딩.',
    'paper': UI + 'Start screen of the 종이 인형극 mode: a pop-up paper theatre with cut-out puppets under a lamp, the buttons are torn or cut paper tags hanging on strings: 이어서 한다, 처음부터, 장 고르기, 모은 엔딩.',
    'book': UI + 'Start screen of the 오리지널 mode: an open worn 1990s comic gamebook with dice and a pencil on a desk, two picture-style choices 새 그림 and 원본, one big main button 이어서 읽는다, and 처음부터 다시.',
}

PLATE = (' Every object is BLANK: no text, no letters, no icons. Perfectly straight-on front view, exactly horizontal, no perspective, no drop shadows. Bold black ink outlines, cel-shaded 1990s manga illustration, like the buttons in the first reference. '
         'Background is one perfectly flat pure green (#00ff00). Wide green gaps, nothing touching the picture edge.')
PARTS = {
    'title': ('Only the Korean comic title lettering 지옥섬 대탈출 (exactly these six syllables with one gap after the third, on ONE line), redrawn from the first reference as a crisp game logo: very thick angular hand-cut letters with small cracks, solid bright yellow (#f8e11e) fill, a heavy black outline around every letter and a slightly offset black block shadow down-right, slight dynamic slant. Letters are large and fill the width of a wide 3:1 picture with a margin. Background is one perfectly flat pure green (#00ff00), nothing else in the picture.', ['cover', 'mock_play']),
    'plate_a': ('A sheet of exactly THREE wide horizontal blank game-menu buttons stacked in one column, each about 5 times as wide as tall. Top: a pale-yellow worn enamel metal plate with chipped rusty edges and small rivets only in the corners. Middle: a pale-yellow old raffle ticket with notched corners and faint paper wrinkles. Bottom: a pale-yellow strip of torn craft paper with ragged edges and one brass eyelet hole near each end.' + PLATE, ['mock_play', 'mock_book', 'mock_paper']),
    'plate_b': ('A sheet of exactly THREE wide horizontal blank cards stacked in one column. Top: a cream strip of torn craft paper with ragged edges and one brass eyelet hole near each end, about 5 times as wide as tall. Middle: a cream sheet of old yellowed book paper with slightly curled worn corners, about 4 times as wide as tall. Bottom: a sheet of cream cardboard with an irregular hand-cut edge and visible layered thickness, about 4 times as wide as tall.' + PLATE, ['mock_paper', 'mock_home']),
}


def refs(names):
    out = {'cover': WORK / 'ref_cover.png', 'stage': WORK / 'ref_stage.png', 'page': WORK / 'ref_page.png'}
    Image.open(ROOT / 'images/modern/cover.jpg').save(out['cover'])
    Image.open(ROOT / 'images/modern/028.webp').convert('RGB').save(out['page'])
    Image.open(ROOT / 'images/ui/mode-paper.webp').convert('RGB').save(out['stage'])
    return [out.get(n, WORK / f'{n}.png') for n in names]


def draw():
    jobs = [(f'mock_{k}', t, refs(ART[k][1])) for k, t in MOCK.items()]
    jobs += [(f'key_{k}-{s}', t + shape, refs(r)) for k, (t, r) in ART.items() for s, shape in (('t', TALL), ('w', WIDE))]
    for batch in (jobs, [(n, t, refs(r)) for n, (t, r) in PARTS.items()]):  # 재질은 시안을 본떠 그린다
        run(batch)


def run(jobs):
    with ThreadPoolExecutor(6) as pool:
        for (name, *_), ok in zip(jobs, pool.map(lambda j: paint(WORK / f'{j[0]}.png', j[1], j[2]), jobs)):
            print(name, '그렸다' if ok else '그리지 못했다', flush=True)


def clear(im):
    """초록 바탕을 투명하게 하고 가장자리의 초록 물을 뺀다"""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    top = np.maximum(a[..., 0], a[..., 2])
    alpha = 1 - np.clip((a[..., 1] - top - 24) / 90, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(top, a[..., 1] - 255 * (1 - alpha)))
    return np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8)


def pieces(name):
    """그림에 든 물건을 위에서부터 하나씩"""
    rgba = clear(Image.open(WORK / f'{name}.png'))
    rows = (rgba[..., 3] > 128).sum(1) > 20
    edge = np.flatnonzero(np.diff(np.r_[0, rows.astype(int), 0]))
    for y0, y1 in zip(edge[::2], edge[1::2]):
        if y1 - y0 > 60:
            xs = np.flatnonzero((rgba[y0:y1, :, 3] > 128).any(0))
            yield Image.fromarray(rgba[max(0, y0 - 2):y1 + 2, max(0, xs[0] - 2):xs[-1] + 3])


def put():
    ui = ROOT / 'images/ui'
    def save(im, name, width, quality=82):
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(ui / f'{name}.webp', quality=quality, method=6)
        print(name, im.size)
    for k in ART:
        for s, width in (('t', 1024), ('w', 1536)):
            save(Image.open(WORK / f'key_{k}-{s}.png').convert('RGB'), f'{k}-{s}', width, 80)
    for name, names in (('plate_a', ('metal', 'ticket', 'tag-y')), ('plate_b', ('tag', 'page', 'board'))):
        for n, im in zip(names, pieces(name), strict=True):
            save(im, f'plate-{n}', 860)
    save(next(pieces('title')), 'logo', 1100, 88)
    # 첫 화면의 카드 그림은 그 방식의 시작 화면에서 오린다. 비율은 [왼쪽, 위, 오른쪽, 아래]
    for k, box in (('book', (0.02, 0.0, 0.98, 0.43)), ('play', (0.0, 0.0, 1.0, 0.45)), ('paper', (0.04, 0.02, 0.96, 0.54))):
        im = Image.open(WORK / f'key_{k}-t.png').convert('RGB')
        save(im.crop(tuple(round(v * im.size[i % 2]) for i, v in enumerate(box))), f'mode-{k}', 560)


if __name__ == '__main__':
    {'draw': draw, 'put': put}[sys.argv[1]]()
