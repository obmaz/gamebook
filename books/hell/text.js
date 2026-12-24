// 원작의 글(text/ko.json)을 이사무의 말로 바꾸고, 그 글로 묻는 갈림길을 만든다.
import { ask } from '../../engine/core.js';

export const ko = await fetch('text/ko.json?v=4').then((r) => { if (!r.ok) throw new Error(`ko: ${r.status}`); return r.json(); });

// 원작은 독자를 '당신'이라 부르지만 새 이야기는 이사무가 직접 말한다. 남의 대사에 나오는 '당신'은 그대로 둔다.
const mine = (t) => t.replace(/당신이라면/g, '나라면').replace(/당신은/g, '난').replace(/당신이/g, '내가').replace(/당신의/g, '나의').replace(/당신을/g, '나를').replace(/당신/g, '나');
for (const p of [17, 18, 19, 20, 23, 26, 27, 28, 32, 33, 39, 40, 41, 42, 44, 45, 46, 48, 51, 54, 56, 57, 61, 68, 71, 75, 76, 77, 78, 79, 88, 89, 95, 97, 99, 100, 111, 112]) {
  ko.pages[p] = ko.pages[p].map(mine);
  if (ko.questions[p]) ko.questions[p] = mine(ko.questions[p]);
}

/** 원작의 갈림길: p쪽 q번째 글로 묻는다. names는 원문 대신 쓸 보기. */
export const choose = (p, q, late, doors, names) => ask({
  text: ko.pages[p][q].replace(/\n/g, ' ') + (doors && !names ? ` ${ko.questions[p] ?? ''}` : ''), names: names ?? ko.choices[p], late, doors,
});
