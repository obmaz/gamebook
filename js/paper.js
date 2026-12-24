// 종이 인형극의 시작점. 1장부터 8장까지 있다. 저장은 인터랙티브와 따로 한다(puppet.html의 data-slot).
import { run, stage, make, card, openSound, lastSave, resume, start, startFresh, change, set, ended, endings, ENDINGS } from './play-engine.js';
import { menu } from './play-menu.js';
import { raise, scene, stock } from './paper-stage.js';
import * as ch1 from './paper-ch1.js';
import * as ch2 from './paper-ch2.js';
import * as ch3 from './paper-ch3.js';
import * as ch4a from './paper-ch4a.js';
import * as ch4b from './paper-ch4b.js';
import * as ch5 from './paper-ch5.js';
import * as ch6 from './paper-ch6.js';
import * as ch7 from './paper-ch7.js';
import * as ch8 from './paper-ch8.js';

const SCENES = { ...ch1.scenes, ...ch2.scenes, ...ch3.scenes, ...ch4a.scenes, ...ch4b.scenes, ...ch5.scenes, ...ch6.scenes, ...ch7.scenes, ...ch8.scenes };
const CHAPTERS = { c1: ['1장 함정', ch1.ART], c2: ['2장 우리 속', ch2.ART], s28: ['3장 폭동의 밤', ch3.ART], e1: ['4장 여덟 밤', ch4a.ART], d1: ['4장 도망자', ch4b.ART], f1: ['5장 지옥섬', ch5.ART], g1: ['6장 여덟 번째 방', ch6.ART], h1: ['7장 바다', ch7.ART], i1: ['8장 호머 미술관', ch8.ART] };
/** 장 고르기: 첫 장면, 단추 글, 덧붙일 말. 뒤의 장부터 시작하면 앞에서 겪었을 법한 일(state)을 채워 준다. */
const NEW = { ally: true, wound: 0, clues: [], flags: {} };
const MID = { ...NEW, clues: ['envelope', 'ledger', 'confess'], flags: { doll: true, bond: 2, spot: 'exit', runway: true, pair: true } }, LATE = { ...MID, clues: [...MID.clues, 'father'], flags: { ...MID.flags, harbor: true, luis: 2, book: true } };
const PICK = [
  ['c1', '1장을 시작한다', '함정'], ['c2', '2장을 시작한다', '우리 속'], ['c2', '빈털터리로 시작한다', '2장. 1장에서 돈을 빼앗긴 이야기', { ...NEW, flags: { broke: true } }], ['s28', '3장을 시작한다', '폭동의 밤'],
  ['e1', '4장을 혼자 시작한다', '여덟 밤. 혼자 붙잡힌 길', { ...NEW, ally: false }], ['d1', '4장을 시작한다', '도망자. 가브리엘과 달아난 길', NEW],
  ['f1', '5장을 시작한다', '지옥섬', MID], ['g1', '6장을 시작한다', '여덟 번째 방', { ...MID, flags: { ...MID.flags, harbor: true, luis: 2 } }],
  ['h1', '7장을 시작한다', '바다', LATE], ['i1', '8장을 시작한다', '호머 미술관', { ...LATE, clues: [...LATE.clues, 'book'] }],
];
function shelf() { const list = make('ol', 'shelf'); for (const [n, name] of Object.entries(ENDINGS)) { const on = ended(n); list.append(make('li', on ? 'on' : '', on ? name : '아직 보지 못한 엔딩')); } return list; }

async function title() {
  await stock('isamu boss men wall');
  await scene('wall', { light: 'riot', isamu: { x: 280, pose: 'guard', dir: 1, z: 200 }, boss: { x: 730, pose: 'guard', dir: -1, z: 150 }, cards: { men: { x: 500, y: 950, k: 0.92, z: 30 } } });
  const save = lastSave(), can = save && SCENES[save.back] && CHAPTERS[save.first];
  const box = make('label'); box.innerHTML = '<input type="checkbox"> 시간제한 없이 하기';
  const input = box.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
  let go;
  while (typeof go !== 'function') {
    if (go === 'chapters') go = await card('장 고르기', [make('p', '', '뒤의 장부터 시작하면 앞에서 겪었을 법한 일이 채워진다.')], [...PICK.map(([id, text, note, state]) => [text, () => (state ? start(id, state) : startFresh(id)), note]), ['돌아간다', 'title']], 'chapters');
    else if (go === 'endings') go = await card('모은 엔딩', [shelf()], [['돌아간다', 'title']]);
    else go = await card('지옥섬 종이 인형극', [make('p', '', '노란 손잡이를 당겨 종이 인형을 움직인다. 무대를 옆으로 밀면 깊이가 보인다.')], [
      ...(can ? [['이어서 한다', () => resume(save), CHAPTERS[save.first][0]]] : []), ['처음부터 한다', () => startFresh('c1')], ['장 고르기', 'chapters'], ['모은 엔딩', 'endings', endings()],
    ], '', [box]);
  }
  openSound();
  return go();
}
/** 장의 그림을 받는다. 다 받으면 다음 장의 것을 미리 받는다. */
async function prepare(first) {
  const ids = Object.keys(CHAPTERS), late = make('p', 'loading', '무대를 꾸미는 중'), timer = setTimeout(() => stage.parentElement.append(late), 300);
  for (;;) try { await stock(CHAPTERS[first][1]); break; } catch { late.textContent = '그림을 받지 못했다. 다시 받는 중'; await new Promise((r) => { setTimeout(r, 2000); }); }
  clearTimeout(timer); late.remove();
  const next = CHAPTERS[ids[ids.indexOf(first) + 1]]; if (next) stock(next[1]).catch(() => {});
}

change({}); menu((first) => CHAPTERS[first]?.[0] ?? '');
raise();
let went = ''; try { went = sessionStorage.getItem('hell-go'); sessionStorage.removeItem('hell-go'); } catch { /* 첫 화면부터 */ }
const last = went === 'fork' && lastSave();
let s;
if (last && SCENES[last.back]) { for (const e of ['pointerdown', 'keydown']) addEventListener(e, openSound, { once: true }); s = resume(last); } else s = await title();
for (let ready = ''; s;) {
  if (ready !== run.first) await prepare(ready = run.first);
  s = await SCENES[s]();
}
