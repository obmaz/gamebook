// 인터랙티브의 시작점: 장면을 모아 시작한다.
import { preload } from './play-engine.js';
import { start } from '../engine/start.js';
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

start({
  scenes: SCENES, art: 'play', kind: '인터랙티브', line: '2달러에 산 흙인형 하나가 모든 것을 빼앗아 갔다. 잘못 골라도 끝나지 않지만, 상처와 경계도가 따라다닌다.',
  prepare: (first) => preload(PAGES[first] ?? []), // 지금 하는 장의 그림을 미리 받는다
});
