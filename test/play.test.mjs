// 새 이야기의 장면을 글로 훑어, 화면에 나오지 않을 것이 있는지 살핀다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { PANELS, PAGES, PLACES, REDRAWN, imageOf } from '../js/play-pages.js';
import { MOTION } from '../js/play-motion.js';
import { FACES } from '../js/play-faces.js';

const js = new URL('../js/', import.meta.url);
const layout = JSON.parse(readFileSync(new URL('../text/layout.json', import.meta.url), 'utf8'));
const files = readdirSync(js).filter((f) => /^play-ch.*\.js$/.test(f));
const source = files.map((f) => [f, readFileSync(new URL(f, js), 'utf8')]);

test('쓰는 칸과 그림이 모두 있다', () => {
  for (const [f, s] of source) for (const [, p, k] of s.matchAll(/(?:beat|show)\((\d+), '([A-Z]\w*)'/g)) {
    assert.ok(PANELS[p]?.[k], `${f}: ${p}${k} 칸이 없다`);
    assert.ok(existsSync(new URL(`../${imageOf(+p, k)}`, import.meta.url)), `${imageOf(+p, k)} 그림이 없다`);
  }
});

test('말풍선 글이 보이는 칸 안에서 시작한다', () => {
  const lost = [];
  for (const [f, s] of source) for (const [, p, k, rest] of s.matchAll(/beat\((\d+), '([A-Z]\w*)', \{([^\n]*)/g)) {
    const at = rest.indexOf('say: ['); if (at < 0) continue;
    let depth = 0, end = at + 5; do { const c = rest[end++]; if (c === '[') depth++; if (c === ']') depth--; } while (depth && end < rest.length);
    const list = rest.slice(at + 5, end), ids = [...list.matchAll(/(?:^\[|, )(\d+)(?=[,\]])|\[(\d+), /g)].map((m) => +(m[1] ?? m[2]));
    const [x0, y0, x1, y1] = PANELS[p][k];
    for (const i of ids) { const o = layout[p]?.[i] && { ...layout[p][i], ...PLACES[p + k]?.[i] }; if (!o || o.x < x0 - 6 || o.x > x1 - 20 || o.y < y0 - 12 || o.y > y1 - 8) lost.push(`${f} ${p}${k} ${i}번 ${o ? `(${o.x}, ${o.y})` : '없음'} 칸 [${PANELS[p][k]}]`); }
  }
  assert.deepEqual(lost, []);
});

test('다음 장면의 이름이 모두 있다', () => {
  const all = new Set(source.flatMap(([, s]) => [...s.matchAll(/^ {2}async (\w+)\(\)/gm)].map((m) => m[1])));
  for (const [f, s] of source) for (const [, id] of s.matchAll(/(?:return|start\(|keep\()\s*'([a-i]\d\w*|s\d+\w*)'/g)) assert.ok(all.has(id), `${f}: ${id} 장면이 없다`);
});

test('미리 받을 쪽이 장면에 나오는 쪽과 같다', () => {
  const uses = Object.fromEntries(source.map(([f, s]) => [f, new Set([...s.matchAll(/(?<!\d)(\d{1,3}), '[A-Z]'/g)].map((m) => +m[1]))]));
  for (const [i, [id, pages]] of Object.entries(PAGES).entries()) assert.deepEqual(new Set(pages), uses[files[i]], `${id} (${files[i]})`);
});

test('움직이는 칸의 눈과 입이 칸 안에 있고 얼굴 그림이 있다', () => {
  assert.deepEqual(Object.keys(MOTION).filter((id) => FACES[id]), [], '두 곳에 적힌 칸');
  for (const [id, m] of Object.entries({ ...FACES, ...MOTION })) {
    const [x0, y0, x1, y1] = PANELS[parseInt(id, 10)][id.at(-1)], spots = [...(m.eyes ?? []), ...(m.mouths ?? []).map((o) => o.at)];
    for (const [a, b, c, d] of spots) assert.ok(a >= 0 && b >= 0 && a < c && b < d && c <= (x1 - x0) * 2 && d <= (y1 - y0) * 2, `${id} [${a}, ${b}, ${c}, ${d}]`);
    if (spots.length) assert.ok(existsSync(new URL(`../images/anim/${id}.webp`, import.meta.url)), `images/anim/${id}.webp 그림이 없다`);
    for (let i = 1; i <= (m.play?.length ?? 0); i++) assert.ok(existsSync(new URL(`../images/anim/${id}-${i}.webp`, import.meta.url)), `images/anim/${id}-${i}.webp 그림이 없다`);
    assert.ok(spots.length <= 8 && (m.glass ?? []).length <= 2, `${id}: 움직이는 곳이 너무 많다`);
  }
});
