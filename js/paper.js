// 종이 인형극의 시작점. 지금은 2장만 있다. 저장은 인터랙티브와 따로 한다(puppet.html의 data-slot).
import { run, make, card, openSound, lastSave, resume, start, startFresh, change, set } from './play-engine.js';
import { menu } from './play-menu.js';
import { raise, scene } from './paper-stage.js';
import { scenes as SCENES } from './paper-ch2.js';

async function title() {
  await scene('wall', { light: 'riot', isamu: { x: 280, pose: 'guard', dir: 1, z: 200 }, boss: { x: 730, pose: 'guard', dir: -1, z: 150 }, cards: { men: { x: 500, y: 950, k: 0.92, z: 30 } } });
  const save = lastSave(), can = save && SCENES[save.back];
  const box = make('label'); box.innerHTML = '<input type="checkbox"> 시간제한 없이 하기';
  const input = box.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
  const go = await card('지옥섬 종이 인형극', [make('p', '', '2장 「우리 속」. 노란 손잡이를 당겨 종이 인형을 움직인다. 무대를 옆으로 밀면 깊이가 보인다.')], [
    ...(can ? [['이어서 한다', () => resume(save)]] : []),
    ['2장을 시작한다', () => startFresh('c2')], ['빈털터리로 시작한다', () => start('c2', { ally: true, wound: 0, clues: [], flags: { broke: true } }), '1장에서 돈을 빼앗긴 이야기'],
  ], '', [box]);
  openSound();
  return go();
}

change({}); menu(() => '2장 우리 속');
await raise();
let went = ''; try { went = sessionStorage.getItem('hell-go'); sessionStorage.removeItem('hell-go'); } catch { /* 첫 화면부터 */ }
const last = went === 'fork' && lastSave();
let s;
if (last && SCENES[last.back]) { for (const e of ['pointerdown', 'keydown']) addEventListener(e, openSound, { once: true }); s = resume(last); } else s = await title();
while (s) s = await SCENES[s]();
