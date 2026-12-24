// 새 이야기의 시작점: 첫 화면과 메뉴를 보이고 장면을 차례로 잇는다.
import { run, stage, openSound, lastSave, resume, preload, change } from './play-engine.js';
import { cover } from './cover.js';
import { nameOf } from './chapters.js';
import { menu } from './play-menu.js';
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

/* ---------- 첫 화면 ---------- */
async function title() {
  const bg = new Image(); bg.src = 'images/ui/hero.webp'; bg.alt = ''; bg.className = 'bg';
  stage.append(bg);
  const s = await cover({ kind: '인터랙티브', line: '2달러에 산 흙인형 하나가 모든 것을 빼앗아 갔다. 잘못 골라도 끝나지 않지만, 상처와 경계도가 따라다닌다.', scenes: SCENES, art: 'play' });
  bg.remove(); openSound();
  return s;
}

/* ---------- 시작 ---------- */
change({});
menu(nameOf);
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
