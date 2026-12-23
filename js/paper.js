// 종이 인형극의 시작점. 지금은 2장과 3장만 있다. 저장은 인터랙티브와 따로 한다(puppet.html의 data-slot).
import { run, stage, make, card, openSound, lastSave, resume, start, startFresh, change, set } from './play-engine.js';
import { menu } from './play-menu.js';
import { raise, scene, stock } from './paper-stage.js';
import * as ch2 from './paper-ch2.js';
import * as ch3 from './paper-ch3.js';

const SCENES = { ...ch2.scenes, ...ch3.scenes };
const CHAPTERS = { c2: ['2장 우리 속', ch2.ART], s28: ['3장 폭동의 밤', ch3.ART] };

async function title() {
  await stock('isamu boss men wall');
  await scene('wall', { light: 'riot', isamu: { x: 280, pose: 'guard', dir: 1, z: 200 }, boss: { x: 730, pose: 'guard', dir: -1, z: 150 }, cards: { men: { x: 500, y: 950, k: 0.92, z: 30 } } });
  const save = lastSave(), can = save && SCENES[save.back] && CHAPTERS[save.first];
  const box = make('label'); box.innerHTML = '<input type="checkbox"> 시간제한 없이 하기';
  const input = box.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
  const go = await card('지옥섬 종이 인형극', [make('p', '', '노란 손잡이를 당겨 종이 인형을 움직인다. 무대를 옆으로 밀면 깊이가 보인다.')], [
    ...(can ? [['이어서 한다', () => resume(save), CHAPTERS[save.first][0]]] : []),
    ['2장을 시작한다', () => startFresh('c2'), '우리 속'], ['빈털터리로 시작한다', () => start('c2', { ally: true, wound: 0, clues: [], flags: { broke: true } }), '2장. 1장에서 돈을 빼앗긴 이야기'],
    ['3장을 시작한다', () => startFresh('s28'), '폭동의 밤'],
  ], '', [box]);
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
