// node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { choices, imageOf, marksIn, verdict, SHEET, WORST, LAST, HAPPY, FAILED, SHED } from '../js/book.js';

// 상태(그 뒤 진행에 영향을 주는 기억)까지 포함해 모든 길을 탐색한다.
const seen = new Map();
const edges = (path) => {
  const { p } = path.at(-1);
  if (SHEET[p]?.safe) return [1, 2, 3, 4].flatMap((d) => {
    const q = [...path.slice(0, -1), { p, pick: d }];
    return choices(q).filter((c) => !c.off).map((c) => [...q, { p: c.to }]);
  });
  return choices(path).filter((c) => !c.off).map((c) => [...path.slice(0, -1), { p, pick: c.pick }, { p: c.to }]);
};
function best(path) { // 현재 이후 얻을 수 있는 최대 배드 마크
  const { p } = path.at(-1);
  const key = `${p}|${path.some((e) => e.p === SHED)}|${p === 90 ? path.at(-2).pick : ''}`;
  if (seen.has(key)) { assert.notEqual(seen.get(key), null, `무한 루프: ${p}`); return seen.get(key); }
  seen.set(key, null);
  const next = edges(path);
  if (p !== LAST) assert.ok(next.length, `막다른 길: ${p}`);
  const v = marksIn([{ p }]) + Math.max(0, ...next.map(best));
  seen.set(key, v);
  return v;
}

test('막다른 길·무한 루프가 없고 최악의 코스는 책에 적힌 대로 32개', () => {
  assert.equal(best([{ p: 'b1' }]), WORST);
});
test('1~174페이지 전부에 도달할 수 있고 그림이 있다', () => {
  const pages = new Set([...seen.keys()].map((k) => k.split('|')[0]));
  for (let i = 1; i <= LAST; i++) assert.ok(pages.has(String(i)), `도달 불가: ${i}`);
  for (const p of pages) for (const original of [true, false]) assert.ok(existsSync(new URL(`../${imageOf(p > 0 ? +p : p, original)}`, import.meta.url)), p);
});
test('오두막 창고에 들렀을 때만 162페이지로 직행', () => {
  const on = (path) => choices(path).filter((c) => !c.off).map((c) => c.to);
  assert.deepEqual(on([{ p: 166 }, { p: 148 }]), [162]);
  assert.deepEqual(on([{ p: 135 }, { p: 148 }]), [124, 163]);
});
test('판정', () => {
  assert.equal(verdict([{ p: 103 }, { p: HAPPY }]).perfect, true);
  assert.equal(verdict([{ p: HAPPY }]).perfect, false);
  assert.equal(verdict([{ p: 103 }, { p: FAILED }]).perfect, false);
});

test('언어 파일은 글상자 배치, 한국어 원문과 짝이 맞는다', () => {
  const read = (f) => JSON.parse(readFileSync(new URL(`../text/${f}`, import.meta.url)));
  const layout = read('layout.json'), ko = read('ko.json');
  for (const f of readdirSync(new URL('../text', import.meta.url)).filter((n) => n !== 'layout.json')) {
    const t = read(f);
    for (const k of Object.keys(t.ui ?? {})) assert.ok(k in ko.ui, `${f} ui.${k}`);
    for (const [p, list] of Object.entries(t.choices ?? {})) assert.equal(list.length, ko.choices[p]?.length, `${f} choices.${p}`);
    for (const [p, list] of Object.entries(t.pages)) assert.equal(list.length, layout[p]?.length, `${f} pages.${p}`);
  }
});
