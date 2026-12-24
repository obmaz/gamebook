// 새 이야기의 장면을 글로 훑어, 화면에 나오지 않을 것이 있는지 살핀다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { PANELS, PAGES, imageOf } from '../js/play-pages.js';
import { MOTION } from '../js/play-motion.js';
import { FACES } from '../js/play-faces.js';
import { PART, POSE } from '../engine/poses.js';
import { RIG, WEAR, FACE } from '../books/hell/cast.js';
import { PAD } from '../books/hell/pads.js';
import { LIFE } from '../books/hell/scenery.js';
import { BUBBLES, outline, spread } from '../js/play-bubbles.js';

const js = new URL('../js/', import.meta.url), hell = new URL('../books/hell/', import.meta.url), engine = new URL('../engine/', import.meta.url);
const files = readdirSync(js).filter((f) => /^play-ch.*\.js$/.test(f));
const source = files.map((f) => [f, readFileSync(new URL(f, js), 'utf8')]);

test('쓰는 칸과 그림이 모두 있다', () => {
  for (const [f, s] of source) for (const [, p, k] of s.matchAll(/(?:beat|show)\((\d+), '([A-Z]\w*)'/g)) {
    assert.ok(PANELS[p]?.[k], `${f}: ${p}${k} 칸이 없다`);
    assert.ok(existsSync(new URL(`../${imageOf(+p, k)}`, import.meta.url)), `${imageOf(+p, k)} 그림이 없다`);
  }
});

test('쓰는 칸만 적혀 있고, 그림도 그만큼만 있다', () => {
  const used = new Set(source.flatMap(([, s]) => [...s.matchAll(/(?<!\d)(\d{1,3}), '([A-Z])'/g)].map((m) => m[1] + m[2]))), listed = Object.entries(PANELS).flatMap(([p, o]) => Object.keys(o).map((k) => p + k));
  assert.deepEqual(new Set(listed), used);
  assert.deepEqual(new Set(readdirSync(new URL('../images/play/', import.meta.url)).filter((f) => /^\d+[A-Z]\.webp$/.test(f)).map((f) => f.slice(0, -5))), used);
});

test('칸에 나오는 글마다 말풍선 자리가 있다', () => {
  const lost = [];
  for (const [f, s] of source) for (const [, p, k, rest] of s.matchAll(/(?:beat|show)\((\d+), '([A-Z]\w*)', \{([^\n]*)/g)) {
    const at = rest.search(/\bsay(: |[,} ])/); if (at < 0) continue;
    const spots = BUBBLES[p + k]; if (!spots) { lost.push(`${f} ${p}${k}`); continue; }
    if (!rest.startsWith('say: [', at)) continue;
    let depth = 0, end = at + 5; do { const c = rest[end++]; if (c === '[') depth++; if (c === ']') depth--; } while (depth && end < rest.length);
    for (const m of rest.slice(at + 5, end).matchAll(/(?:^\[|, )(\d+)(?=[,\]])|\[(\d+), /g)) if (!spots[m[1] ?? m[2]]) lost.push(`${f} ${p}${k} ${m[1] ?? m[2]}번`);
  }
  // 칸을 먼저 보여 주고 나중에 글을 찍는 곳
  for (const [f, s] of source) for (const m of s.matchAll(/await speak\((\[.*\])\);/g)) {
    const [, p, k] = [...s.slice(0, m.index).matchAll(/(?:beat|show)\((\d+), '([A-Z])'/g)].at(-1);
    for (const x of Function(`return ${m[1]}`)()) { const i = [x].flat()[0]; if (!BUBBLES[p + k]?.[i]) lost.push(`${f} ${p}${k} ${i}번`); }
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

test('코드로 그리는 말풍선의 자리와 꼬리가 칸 안에 있다', () => {
  for (const [id, spots] of Object.entries(BUBBLES)) {
    const [x0, y0, x1, y1] = PANELS[parseInt(id, 10)][id.at(-1)], inside = ([x, y]) => x >= 0 && y >= 0 && x <= (x1 - x0) * 2 && y <= (y1 - y0) * 2;
    for (const [i, o] of Object.entries(spots)) assert.ok(inside(o.at) && (!o.tail || inside(o.tail)), `${id} ${i}번`);
  }
});

test('말풍선이 서로, 그리고 얼굴과 떨어진다', () => {
  const items = [{ x: 100, y: 40, w: 60, h: 30 }, { x: 150, y: 50, w: 60, h: 30 }], face = [120, 120, 220, 200];
  assert.equal(spread(items, [face], 360, 240), 0);
  const [a, b] = items;
  assert.ok(Math.abs(a.x - b.x) >= a.w + b.w - 1 || Math.abs(a.y - b.y) >= a.h + b.h - 1);
  for (const o of items) assert.ok(o.x - o.w >= 0 && o.x + o.w <= 360 && o.y - o.h >= 0 && (o.y + o.h <= 121 || o.x + o.w <= 121 || o.x - o.w >= 219 || o.y - o.h >= 199));
  assert.ok(spread([{ x: 50, y: 50, w: 45, h: 45 }], [[0, 0, 100, 100]], 100, 100) > 0, '자리가 없으면 알려 준다');
  assert.match(outline('say', 50, 30, [0, 60]), /0\.0 60\.0/);
});

test('종이 인형의 부품, 자세, 표정, 물건이 모두 있다', () => {
  assert.deepEqual(readdirSync(new URL('../images/puppet/', import.meta.url)).map((f) => f.replace('.webp', '')).sort(), Object.keys(PAD).sort());
  for (const who of Object.keys(RIG)) for (const n of [...Object.values(PART), ...Object.values(FACE[who]).map((x) => `0${x}`)]) assert.ok(`${who}${n}` in PAD, `${who}${n} 부품이 없다`);
  const code = readdirSync(hell).filter((f) => /^(ch|games)/.test(f)).map((f) => readFileSync(new URL(f, hell), 'utf8')).join('\n'), names = (re) => [...code.matchAll(re)].flatMap((m) => m.slice(1).filter(Boolean));
  for (const n of names(/pose: (?:\w+ \? )?'(\w+)'(?: : '(\w+)')?/g)) assert.ok(POSE[n], `${n} 자세가 없다`);
  for (const [, who, rest] of code.matchAll(/\b(isamu|boss|gab|guard|warden|thug|killer|mate|det1|det2|alice|cort|luis|dad): \{([^{}]*)\}/g)) { const face = rest.match(/face: '(\w+)'/)?.[1]; if (face) assert.ok(FACE[who][face], `${who}에게 ${face} 표정이 없다`); }
  for (const n of names(/(\w+): \{[^{}]*k: 0\.\d+/g)) assert.ok(n.startsWith('lot') || n.replace(/_.*/, '') in PAD, `${n} 종이가 없다`);
  for (const f of ['1', '2', '3', '4a', '4b', '5', '6', '7', '8']) { // 크게 보여 주는 물건은 그 장에서 미리 받아 둔다
    const text = readFileSync(new URL(`ch${f}.js`, hell), 'utf8'), art = text.match(/ART = '([^']+)'/)[1].split(' ');
    for (const [, n] of text.matchAll(/show: \[?'(\w+)'/g)) assert.ok(n.startsWith('lot') || (n in PAD && art.includes(n)), `${f}장에 ${n} 그림이 없다`);
  }
});

for (const ch of [1, 2, 3, '4a', '4b', 5, 6, 7, 8]) test(`종이 인형극 ${ch}장은 인터랙티브 ${ch}장과 같은 갈림길과 값을 쓴다`, () => {
  const [old, now] = [[new URL(`play-ch${ch}.js`, js)], [new URL(`ch${ch}.js`, hell), ...(ch === 2 ? [new URL('games.js', hell)] : [])]].map((l) => l.map((f) => readFileSync(f, 'utf8')).join('\n').replace(/, doors: \[\[.*?\]\]/g, ''));
  for (const re of [/^  async (\w+)\(\)/gm, /keep\('(\w+)'\)/g, /route\('(\w+)'\)/g, /\bs\.(\w+) = /g, /run\.flags\.(\w+) = /g, /clue: '(\w+)'/g, /await choose\((\d+)/g, /return '(c[12]\w+|s\d+\w*|[d-i]\d\w*)'/g, /await ask\((\{ text: .*)/g, /(names: .*|names\.push.*)/g]) assert.deepEqual([...now.matchAll(re)].map((m) => m[1]).sort(), [...old.matchAll(re)].map((m) => m[1]).sort());
});

test('종이 인형극의 장마다 쓰는 그림이 목록에 모두 있다', () => {
  for (const ch of [1, 2, 3, '4a', '4b', 5, 6, 7, 8]) {
    const s = readFileSync(new URL(`ch${ch}.js`, hell), 'utf8'), art = new Set(s.match(/ART = '(.*)'/)[1].split(' '));
    for (const n of art) assert.ok(n in RIG || n in WEAR || n in PAD || existsSync(new URL(`../images/puppet/${n}.webp`, import.meta.url)), `${ch}장: ${n} 그림이 없다`);
    const used = [...s.matchAll(/\b(?:scene|night)\('(\w+)'/g), ...s.matchAll(/item: '(\w+)'/g), ...s.matchAll(/(\w+?)(?:_\d)?: \{[^{}]*\bk: [\d.]+/g), ...s.matchAll(new RegExp(`\\b(${Object.keys(RIG).join('|')}): \\{`, 'g'))].map((m) => m[1]);
    for (const n of new Set(used)) if (n in PAD || n in RIG) assert.ok(art.has(n), `${ch}장의 ART에 ${n}이 빠졌다`);
  }
});

test('엔진과 공용 도구에는 책의 내용이 섞이지 않는다', () => {
  const names = [...Object.keys(RIG), ...Object.keys(WEAR), ...Object.keys(LIFE)], root = new URL('../', import.meta.url);
  const shared = ['engine/', 'engine/games/', 'tools/art/'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => /\.(js|py)$/.test(f)).map((f) => d + f));
  for (const f of [...shared, 'tools/paper-check.mjs']) {
    const text = readFileSync(new URL(f, root), 'utf8');
    if (f.startsWith('engine/')) for (const [, from] of text.matchAll(/(?:from|import) '([^']+)'/g)) assert.ok(new URL(from, new URL(f, root)).href.startsWith(engine.href), `${f}가 엔진 밖의 ${from}을 불러온다`);
    for (const n of f.startsWith('tools/paper') ? Object.keys(RIG) : names) assert.ok(!new RegExp(`'${n}'`).test(text), `${f}에 책의 이름 '${n}'이 있다`);
    if (f.startsWith('engine/games/')) assert.ok(!text.includes('run.flags'), `${f}가 책의 값을 읽는다. 책의 games.js에서 넘겨야 한다`);
  }
});

test('놀이가 쓰는 글이 모두 적혀 있다', () => {
  for (const f of readdirSync(new URL('games/', engine))) for (const game of readFileSync(new URL(`games/${f}`, engine), 'utf8').split(/^export async function /m).slice(1)) {
    const [, needed, base = ''] = game.match(/words\(given, ['`](.*?)['`](?:, \{(.*?)\}\))?[,;)]/), name = game.match(/^\w+/)[0], has = new Set([...needed.matchAll(/\b[a-z]\w*/g), ...base.matchAll(/\b[a-z]\w*(?=:)/g)].map((m) => m[0]));
    for (const [, n] of game.matchAll(/\bsay\.(\w+)/g)) assert.ok(has.has(n), `${name}: say.${n}을 적어 달라고 하지 않는다`);
  }
});
