"""말풍선이 그려진 옛 칸을, 말풍선 없는 그림으로 바꾸는 도구. 저장소 맨 위에서 부른다.

  python3 tools/cuts/cuts.py prep 24C 28A     칸을 잘라 그림 생성기에 넣을 크기로 만든다
  python3 tools/cuts/cuts.py draw 24C 28A     말풍선을 뺀 그림을 만든다 (codex 명령이 있어야 한다)
  python3 tools/cuts/cuts.py fit 24C 28A      옛 그림에 맞춰 놓고 말풍선 자리만 새 그림으로 바꾼다. --whole이면 전부 새 그림
  python3 tools/cuts/cuts.py install 24C 28A  images/play/에 넣는다

작업 파일은 .cuts/에 생긴다(저장소에는 올리지 않는다). fit이 만든 칸r.png를 눈으로 보고 나서 install한다.
먼저 js/play-pages.js의 PANELS에 칸의 자리를, js/play-bubbles.js에 그 칸의 말풍선 자리(at)를 적어 두어야 fit이 옛 말풍선을 찾는다.
install한 뒤에는 tools/cuts/check.mjs와 npm test를 돌린다.
필요한 것: pip install opencv-python-headless pillow numpy, 그리고 node
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / '.cuts'
SIZES = [(1536, 1024), (1024, 1024), (1024, 1536)]  # 생성기가 그리는 크기


def js(file, name):
    code = f"import({json.dumps((ROOT / 'js' / file).as_uri())}).then((m) => console.log(JSON.stringify(m.{name})))"
    return json.loads(subprocess.check_output(['node', '-e', code]))


def frame(cut):
    """그림을 놓을 크기 (왼쪽, 위, 너비, 높이, 전체 너비, 전체 높이)"""
    h, w = cv2.imread(str(WORK / f'{cut}s.png'), 0).shape
    W, H = max(SIZES, key=lambda c: w * h * min(c[0] / w, c[1] / h) ** 2 / (c[0] * c[1]))
    k = min(W / w, H / h)
    a, b = round(w * k), round(h * k)
    return (W - a) // 2, (H - b) // 2, a, b, W, H


def prep(cuts):
    panels = js('play-pages.js', 'PANELS')
    for cut in cuts:
        x0, y0, x1, y1 = (round(v * 2) for v in panels[cut[:-1]][cut[-1]])
        made = ROOT / f'images/play/{cut}.webp'  # 아직 없는 칸은 책의 쪽에서 자른다
        page = Image.open(made if made.exists() else ROOT / f'images/modern/{int(cut[:-1]):03}.webp').convert('L').resize((1280, 1876))
        old = np.array(page)[y0:y1, x0:x1]
        cv2.imwrite(str(WORK / f'{cut}s.png'), old)
        x, y, a, b, W, H = frame(cut)
        sheet = np.full((H, W), 150, np.uint8)
        sheet[y:y + b, x:x + a] = cv2.resize(old, (a, b), interpolation=cv2.INTER_CUBIC)
        cv2.imwrite(str(WORK / f'{cut}i.png'), sheet)


def paint(out, prompt, refs):
    """그림 한 장을 codex의 그림 생성기로 그린다. 이미 있으면 그대로 둔다. 다시 그리려면 그 파일을 지운다."""
    if out.exists():
        return True
    ask = 'Use the built-in image_gen tool exactly once, with the attached images as references. Do not use shell commands, do not edit any files. After the image is generated, reply only DONE.\n\n' + prompt
    for _ in range(2):
        try:
            log = subprocess.run(['codex', 'exec', '-c', 'model_reasoning_effort="low"', '--skip-git-repo-check', '-s', 'read-only', '--json', *(a for r in refs for a in ('-i', str(r))), '-'], input=ask, capture_output=True, text=True, timeout=420).stdout
        except subprocess.TimeoutExpired:
            continue
        thread = next((json.loads(l)['thread_id'] for l in log.splitlines() if '"thread_id"' in l), None)
        made = [p for p in (Path.home() / '.codex/generated_images' / thread).glob('**/*') if p.is_file()] if thread else []
        if made:
            out.write_bytes(made[0].read_bytes())
            return True
    return False


def draw(cuts):
    prompt = (Path(__file__).parent / 'prompt.txt').read_text()
    with ThreadPoolExecutor(8) as pool:
        for cut, done in zip(cuts, pool.map(lambda c: paint(WORK / f'{c}o.png', prompt, [WORK / f'{c}i.png']), cuts)):
            print(cut, '그렸다' if done else '그리지 못했다', flush=True)


def fit(cuts, whole):
    bubbles = js('play-bubbles.js', 'BUBBLES')
    for cut in cuts:
        old, new = (cv2.imread(str(WORK / f'{cut}{c}.png'), 0) for c in 'so')
        h, w = old.shape
        x, y, a, b, W, H = frame(cut)
        new = cv2.resize(cv2.resize(new, (W, H), interpolation=cv2.INTER_AREA)[y:y + b, x:x + a], (w, h), interpolation=cv2.INTER_AREA)
        white, mask = (old > 235).astype(np.uint8), np.zeros((h + 2, w + 2), np.uint8)
        for o in bubbles.get(cut, {}).values():  # 말풍선 안쪽의 흰 자리
            sx, sy = int(np.clip(o['at'][0], 6, w - 7)), int(np.clip(o['at'][1], 6, h - 7))
            if white[sy, sx] and not mask[sy + 1, sx + 1]:
                cv2.floodFill(white.copy(), mask, (sx, sy), 1, flags=4 | (1 << 8) | cv2.FLOODFILL_MASK_ONLY)
        mask = cv2.dilate(mask[1:-1, 1:-1], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
        soft = lambda g: cv2.GaussianBlur(g, (0, 0), 2.5).astype(np.float32)
        keep, turn, match = (mask == 0).astype(np.uint8) * 255, np.eye(2, 3, dtype=np.float32), 0
        try:
            match, turn = cv2.findTransformECC(soft(old), soft(new), turn, cv2.MOTION_AFFINE, (3, 80, 1e-5), keep, 5)
        except cv2.error:
            pass
        new = cv2.warpAffine(new, turn, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
        low, high = np.percentile(new, .5), np.percentile(new[keep > 0], 97)  # 바탕을 흰색으로
        new = np.clip((new.astype(np.float32) - low) * 255 / max(high - low, 1), 0, 255)
        # 꼬리 끝처럼 옛 그림에만 있는 작은 자국도 새 그림으로 바꾼다
        n, label, stat, _ = cv2.connectedComponentsWithStats(((old < 170) & (mask == 0) & (cv2.erode(new, np.ones((11, 11))) > 165)).astype(np.uint8))
        near, dots = cv2.dilate(mask, np.ones((71, 71), np.uint8)), np.zeros_like(mask)
        for i in range(1, n):
            if 3 < stat[i, cv2.CC_STAT_AREA] < 700 and near[label == i].any():
                dots[label == i] = 1
        mask = np.maximum(mask, cv2.dilate(dots, np.ones((11, 11), np.uint8)))
        k = np.clip(soft(mask.astype(np.float32)) * 2 - .5, 0, 1)
        cv2.imwrite(str(WORK / f'{cut}r.png'), (new if whole else old * (1 - k) + new * k).astype(np.uint8))
        print(cut, f'맞은 정도 {match:.3f}', '(0.98보다 낮으면 눈으로 살핀다)' if match < .98 else '')


def install(cuts):
    panels = js('play-pages.js', 'PANELS')
    for cut in cuts:
        x0, y0, x1, y1 = (round(v * 2) for v in panels[cut[:-1]][cut[-1]])
        page = np.full((1876, 1280), 255, np.uint8)
        page[y0:y1, x0:x1] = cv2.imread(str(WORK / f'{cut}r.png'), 0)
        Image.fromarray(page).convert('RGB').save(ROOT / f'images/play/{cut}.webp', quality=80, method=6)


if __name__ == '__main__':
    steps = {'prep': prep, 'draw': draw, 'fit': fit, 'install': install}
    whole, args = '--whole' in sys.argv, [a for a in sys.argv[1:] if a != '--whole']
    if len(args) < 2 or args[0] not in steps:
        sys.exit(__doc__)
    WORK.mkdir(exist_ok=True)
    steps[args[0]](args[1:], *([whole] if args[0] == 'fit' else []))
