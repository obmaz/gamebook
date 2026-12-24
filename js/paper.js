// 종이 인형극의 시작점. 1장부터 8장까지 있다. 저장은 인터랙티브와 따로 한다(puppet.html의 data-slot).
import { run, stage, make, openSound, lastSave, resume, change } from './play-engine.js';
import { cover } from './cover.js';
import { nameOf } from './chapters.js';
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
/** 장마다 쓰는 그림 */
const ART = { c1: ch1.ART, c2: ch2.ART, s28: ch3.ART, e1: ch4a.ART, d1: ch4b.ART, f1: ch5.ART, g1: ch6.ART, h1: ch7.ART, i1: ch8.ART };

async function title() {
  await stock('isamu boss men wall');
  await scene('wall', { light: 'riot', isamu: { x: 280, pose: 'guard', dir: 1, z: 200 }, boss: { x: 730, pose: 'guard', dir: -1, z: 150 }, cards: { men: { x: 500, y: 950, k: 0.92, z: 30 } } });
  const s = await cover({ kind: '종이 인형극', line: '노란 손잡이를 당겨 종이 인형을 움직인다. 무대를 옆으로 밀면 깊이가 보인다.', scenes: SCENES, art: 'paper' });
  openSound();
  return s;
}
/** 장의 그림을 받는다. 다 받으면 다음 장의 것을 미리 받는다. */
async function prepare(first) {
  const ids = Object.keys(ART), late = make('p', 'loading', '무대를 꾸미는 중'), timer = setTimeout(() => stage.parentElement.append(late), 300);
  for (;;) try { await stock(ART[first]); break; } catch { late.textContent = '그림을 받지 못했다. 다시 받는 중'; await new Promise((r) => { setTimeout(r, 2000); }); }
  clearTimeout(timer); late.remove();
  const next = ART[ids[ids.indexOf(first) + 1]]; if (next) stock(next).catch(() => {});
}

change({}); menu(nameOf);
raise();
let went = ''; try { went = sessionStorage.getItem('hell-go'); sessionStorage.removeItem('hell-go'); } catch { /* 첫 화면부터 */ }
const last = went === 'fork' && lastSave();
let s;
if (last && SCENES[last.back]) { for (const e of ['pointerdown', 'keydown']) addEventListener(e, openSound, { once: true }); s = resume(last); } else s = await title();
for (let ready = ''; s;) {
  if (ready !== run.first) await prepare(ready = run.first);
  s = await SCENES[s]();
}
