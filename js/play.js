// 새 이야기의 시작점: 첫 화면을 보이고 장면을 차례로 잇는다.
import { run, stage, make, card, openSound, lastSave, resume, startFresh, preload, PANELS } from './play-engine.js';
import { scenes as ch1 } from './play-ch1.js';
import { scenes as ch2 } from './play-ch2.js';
import { scenes as ch3 } from './play-ch3.js';
import { scenes as ch4a } from './play-ch4a.js';
import { scenes as ch4b } from './play-ch4b.js';

const SCENES = { ...ch1, ...ch2, ...ch3, ...ch4a, ...ch4b };

async function title() {
  const bg = new Image(); bg.src = 'images/modern/cover.jpg'; bg.alt = ''; bg.className = 'bg';
  stage.append(bg);
  const box = make('label'); box.innerHTML = '<input type="checkbox"> 시간제한 없이 하기';
  const save = lastSave();
  const buttons = [['처음부터 한다', () => startFresh('c1')], ['2장 「우리 속」부터 한다', () => startFresh('c2')], ['3장 「폭동의 밤」부터 한다', () => startFresh('s28')], ['4장 「도망자」부터 한다', () => startFresh('d1')], ['4장 「여덟 밤」부터 한다', () => startFresh('e1')]];
  if (save && SCENES[save.back] && SCENES[save.first]) buttons.unshift(['이어서 한다', () => resume(save)]);
  const go = await card('지옥섬', [make('p', '', '2달러에 산 흙인형 하나가 모든 것을 빼앗아 갔다. 잘못 골라도 끝나지 않지만, 상처와 경계도가 따라다닌다.'), box], buttons);
  run.timed = !box.querySelector('input').checked;
  bg.remove(); openSound();
  return go();
}

const next = title();
for (let s = await next; s;) {
  // 지금 하는 장의 그림을 미리 받는다
  if (['c1', 'c2', 's28', 'd1', 'e1'].includes(s)) preload(Object.keys(PANELS).map(Number));
  s = await SCENES[s]();
}
