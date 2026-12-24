"""그림 도구가 함께 쓰는 것. 책마다 다른 것은 books/책/art_*.py에 있고, 여기에는 어느 책이든 같은 일만 있다.
필요한 것: pip install opencv-python-headless pillow numpy, 그리고 그림을 새로 그릴 때는 codex 명령
"""
import importlib.util, json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / '.cuts'  # 작업 파일(저장소에는 올리지 않는다)


def load(name, part):
    """books/<name>/art_<part>.py를 읽는다"""
    file = ROOT / f'books/{name}/art_{part}.py'
    if not file.exists():
        sys.exit(f'{file.relative_to(ROOT)}가 없다')
    spec = importlib.util.spec_from_file_location(f'art_{part}', file)
    book = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(book)
    book.DESK.mkdir(parents=True, exist_ok=True)
    return book


def command(doc, part, acts):
    """python3 tools/art/<도구>.py <책> <할 일>. acts: 할 일 → 책을 받는 함수"""
    if len(sys.argv) != 3 or sys.argv[2] not in acts:
        sys.exit(doc)
    acts[sys.argv[2]](load(sys.argv[1], part))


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


def paint_all(desk, steps):
    """묶음마다 한꺼번에 desk에 그린다. 뒤의 묶음은 앞에서 그린 것을 본떠 그릴 수 있다. steps: [[(이름, 주문하는 글, 본뜰 그림들), ...], ...]"""
    for step in steps:
        with ThreadPoolExecutor(8) as pool:
            for (name, *_), ok in zip(step, pool.map(lambda j: paint(desk / f'{j[0]}.png', *j[1:]), step)):
                print(name, '그렸다' if ok else '그리지 못했다', flush=True)
