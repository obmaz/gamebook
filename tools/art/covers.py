"""시작 화면 그림을 만드는 도구. 저장소 맨 위에서 부른다. 무엇을 그릴지는 books/<책>/art_covers.py에 적는다.

  python3 tools/art/covers.py hell draw   시안(mock_*.png)과 큰 그림(key_*.png), 단추의 재질을 작업 폴더에 그린다 (codex 명령이 있어야 한다. 있는 그림은 다시 그리지 않는다)
  python3 tools/art/covers.py hell put    줄여서 책의 그림 폴더에 넣는다. 이름 뒤의 -t는 세로 화면, -w는 가로 화면
"""
import numpy as np
from PIL import Image
from common import ROOT, command, paint_all

# 메뉴가 놓일 자리를 비운 구도
TALL = ' Tall portrait picture 2:3. The main subject sits in the UPPER HALF; the lower half falls into calm, {} with almost no detail, because menus will be placed there.'
WIDE = ' Wide landscape picture 3:2. The main subject sits in the RIGHT HALF; the left half is calm, {} with almost no detail, because menus will be placed there.'


def steps(book):
    """그릴 차례. 단추의 재질은 시안을 본떠 그린다"""
    known = book.refs()
    refs = lambda names: [known.get(n, book.DESK / f'{n}.png') for n in names]
    first = [(f'mock_{k}', t, refs(book.ART[k][1])) for k, t in book.MOCK.items()]
    first += [(f'key_{k}-{s}', t + shape.format(book.CALM), refs(r)) for k, (t, r) in book.ART.items() for s, shape in (('t', TALL), ('w', WIDE))]
    return [first, [(n, t, refs(r)) for n, (t, r) in book.PARTS.items()]]


def clear(im):
    """초록 바탕을 투명하게 하고 가장자리의 초록 물을 뺀다"""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    top = np.maximum(a[..., 0], a[..., 2])
    alpha = 1 - np.clip((a[..., 1] - top - 24) / 90, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(top, a[..., 1] - 255 * (1 - alpha)))
    return np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8)


def pieces(book, name):
    """그림에 든 물건을 위에서부터 하나씩"""
    rgba = clear(Image.open(book.DESK / f'{name}.png'))
    rows = (rgba[..., 3] > 128).sum(1) > 20
    edge = np.flatnonzero(np.diff(np.r_[0, rows.astype(int), 0]))
    for y0, y1 in zip(edge[::2], edge[1::2]):
        if y1 - y0 > 60:
            xs = np.flatnonzero((rgba[y0:y1, :, 3] > 128).any(0))
            yield Image.fromarray(rgba[max(0, y0 - 2):y1 + 2, max(0, xs[0] - 2):xs[-1] + 3])


def put(book):
    ui = ROOT / book.UI
    ui.mkdir(parents=True, exist_ok=True)
    def save(im, name, width, quality=82):
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(ui / f'{name}.webp', quality=quality, method=6)
        print(name, im.size)
    key = lambda name: Image.open(book.DESK / f'key_{name}.png').convert('RGB')
    for k in book.ART:
        for s, width in (('t', 1024), ('w', 1536)):
            save(key(f'{k}-{s}'), f'{k}-{s}', width, 80)
    for sheet, plates in book.PLATES.items():
        for (name, width, quality), im in zip(plates, pieces(book, sheet)):
            save(im, name, width, quality)
    for k, box in book.CARDS.items():
        im = key(f'{k}-t')
        save(im.crop(tuple(round(v * im.size[i % 2]) for i, v in enumerate(box))), f'mode-{k}', 560)


if __name__ == '__main__':
    command(__doc__, 'covers', {'draw': lambda book: paint_all(book.DESK, steps(book)), 'put': put})
