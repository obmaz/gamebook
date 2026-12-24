// 『지옥섬 대탈출』 종이 인형극의 시작점(puppet.html). 1장부터 8장까지 있다.
import './kit.js'; // 책을 먼저 연다
import { perform } from '../../engine/theatre.js';
import * as ch1 from './ch1.js';
import * as ch2 from './ch2.js';
import * as ch3 from './ch3.js';
import * as ch4a from './ch4a.js';
import * as ch4b from './ch4b.js';
import * as ch5 from './ch5.js';
import * as ch6 from './ch6.js';
import * as ch7 from './ch7.js';
import * as ch8 from './ch8.js';

perform({
  kind: '종이 인형극', line: '노란 손잡이를 당겨 종이 인형을 움직인다. 무대를 옆으로 밀면 깊이가 보인다.',
  chapters: { c1: ch1, c2: ch2, s28: ch3, e1: ch4a, d1: ch4b, f1: ch5, g1: ch6, h1: ch7, i1: ch8 },
});
