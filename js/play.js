// 새 이야기의 시작점: 첫 화면과 메뉴를 보이고 장면을 차례로 잇는다.
import {
  run, stage, make, card, openSound, lastSave, resume, start, startFresh, preload, leave, change, set, ended, endings, CLUES, ENDINGS,
} from './play-engine.js';
import { PAGES } from './play-pages.js';
import { scenes as ch1 } from './play-ch1.js';
import { scenes as ch2 } from './play-ch2.js';
import { scenes as ch3 } from './play-ch3.js';
import { scenes as ch4a } from './play-ch4a.js';
import { scenes as ch4b } from './play-ch4b.js';
import { scenes as ch5 } from './play-ch5.js';
import { scenes as ch6 } from './play-ch6.js';
import { scenes as ch7 } from './play-ch7.js';
import { scenes as ch8 } from './play-ch8.js';

const SCENES = { ...ch1, ...ch2, ...ch3, ...ch4a, ...ch4b, ...ch5, ...ch6, ...ch7, ...ch8 };

/** 장의 첫 장면, 이름, 덧붙일 말. 뒤의 장부터 시작하면 앞에서 겪었을 법한 일(state)을 채워 준다. */
const MID = { ally: true, clues: ['envelope', 'ledger', 'confess'], flags: { doll: true, bond: 2, spot: 'exit', runway: true, pair: true } };
const LATE = { ...MID, clues: [...MID.clues, 'father'], flags: { ...MID.flags, harbor: true, luis: 2, book: true } };
const CHAPTERS = [
  ['c1', '1장 함정'], ['c2', '2장 우리 속'], ['s28', '3장 폭동의 밤'],
  ['e1', '4장 여덟 밤', '혼자 붙잡힌 길'], ['d1', '4장 도망자', '가브리엘과 달아난 길'],
  ['f1', '5장 지옥섬', '', MID], ['g1', '6장 여덟 번째 방', '', { ...MID, flags: { ...MID.flags, harbor: true, luis: 2 } }],
  ['h1', '7장 바다', '', LATE], ['i1', '8장 호머 미술관', '', { ...LATE, clues: [...LATE.clues, 'book'] }],
];
const nameOf = (scene) => CHAPTERS.find(([id]) => id === scene)?.[1] ?? '';

/* ---------- 첫 화면 ---------- */
async function title() {
  const bg = new Image(); bg.src = 'images/modern/cover.jpg'; bg.alt = ''; bg.className = 'bg';
  stage.append(bg); document.body.classList.add('at-title');
  const save = lastSave(), can = save && SCENES[save.back] && SCENES[save.first];
  let go;
  while (typeof go !== 'function') {
    if (go === 'chapters') {
      go = await card('장 고르기', [make('p', '', '뒤의 장부터 시작하면 앞에서 겪었을 법한 일이 채워진다.')],
        [...CHAPTERS.map(([id, name, note, state]) => [name, () => (state ? start(id, state) : startFresh(id)), note]), ['돌아간다', 'title']], 'chapters');
    } else if (go === 'endings') {
      go = await card('모은 엔딩', [shelf()], [['돌아간다', 'title']]);
    } else {
      const box = make('label'); box.innerHTML = '<input type="checkbox"> 시간제한 없이 하기';
      const input = box.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
      const home = make('a', 'link', '게임북으로 읽기'); home.href = './';
      go = await card('지옥섬 대탈출', [make('p', '', '2달러에 산 흙인형 하나가 모든 것을 빼앗아 갔다. 잘못 골라도 끝나지 않지만, 상처와 경계도가 따라다닌다.')], [
        ...(can ? [['이어서 한다', () => resume(save), nameOf(save.first)]] : []),
        ['처음부터 한다', () => startFresh('c1')], ['장 고르기', 'chapters'], ['모은 엔딩', 'endings', endings()],
      ], '', [box, home]);
    }
  }
  bg.remove(); document.body.classList.remove('at-title'); openSound();
  return go();
}
function shelf() {
  const list = make('ol', 'shelf');
  for (const [n, name] of Object.entries(ENDINGS)) { const on = ended(n), li = make('li', on ? 'on' : '', on ? name : '아직 보지 못한 엔딩'); list.append(li); }
  return list;
}

/* ---------- 메뉴: 놀이를 잠깐 멈춘다 ---------- */
const menu = document.getElementById('menu');
menu.onclick = () => {
  if (run.paused) return;
  run.paused = true;
  const before = document.activeElement;
  const box = make('div', 'menu'), pane = make('div', 'pane'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '메뉴');
  const close = () => { box.remove(); removeEventListener('keydown', key, true); run.paused = false; if (before !== menu && before?.isConnected) before.focus({ preventScroll: true }); else menu.blur(); };
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    if (e.key === 'Tab') { // 메뉴 밖으로 나가지 않게
      const all = [...box.querySelectorAll('button')], at = all.indexOf(document.activeElement), to = e.shiftKey ? at - 1 : at + 1;
      if (to < 0 || to >= all.length) { e.preventDefault(); all.at(to < 0 ? -1 : 0).focus(); }
    }
  };
  const item = (text, act) => { const b = make('button', 'line', text); b.onclick = act; return b; };
  const pickRow = (name, options, now, act) => {
    const row = make('div', 'pick'); row.append(make('span', '', name)); row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
    for (const [text, v] of options) { const b = make('button', '', text); b.setAttribute('aria-pressed', v === now); b.onclick = () => { act(v); row.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b)); }; row.append(b); }
    return row;
  };
  const clues = make('div', 'clues'); clues.append(make('h3', '', `단서 ${run.clues.length}/${Object.keys(CLUES).length}`));
  const ul = make('ul'); for (const c of run.clues) ul.append(make('li', '', CLUES[c])); if (!run.clues.length) ul.append(make('li', 'dimmed', '아직 찾지 못했다'));
  clues.append(ul);
  pane.append(make('h2', '', nameOf(run.first) || '메뉴'), item('계속한다', close),
    ...(run.saved ? [item('마지막 갈림길로', () => leave('fork'))] : []), item('첫 화면으로', () => leave('title')),
    pickRow('소리', [['켜기', false], ['끄기', true]], set.muted, (muted) => change({ muted })),
    pickRow('글 빠르기', [['보통', 1], ['빠르게', 2.5], ['한꺼번에', 0]], set.speed, (speed) => change({ speed })),
    pickRow('시간제한', [['있음', true], ['없음', false]], set.timed, (timed) => change({ timed })), clues);
  box.onclick = (e) => { if (e.target === box) close(); };
  box.append(pane); document.getElementById('play').append(box); addEventListener('keydown', key, true);
  pane.querySelector('button').focus({ preventScroll: true });
};
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !run.paused && !document.body.classList.contains('at-title') && !document.querySelector('.card')) menu.click(); });

/* ---------- 시작 ---------- */
change({});
let went = ''; try { went = sessionStorage.getItem('hell-go'); sessionStorage.removeItem('hell-go'); } catch { /* 첫 화면부터 */ }
const last = went === 'fork' && lastSave();
let s;
if (last && SCENES[last.back]) { addEventListener('pointerdown', openSound, { once: true }); addEventListener('keydown', openSound, { once: true }); s = resume(last); } else s = await title();
for (let ready = ''; s;) {
  if (ready !== run.first) { // 지금 하는 장의 그림을 미리 받는다
    ready = run.first;
    preload(PAGES[ready] ?? []);
  }
  s = await SCENES[s]();
}
