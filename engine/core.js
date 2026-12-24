// 이야기의 바탕: 상태와 저장, 소리, 갈림길, 글 찍기, 장을 마친 화면. 어느 책에나 쓴다.
// 잘못 골라도 끝나지 않는다: 다른 길로 이어지고 상처와 경계도가 남는다.
import { book } from './book.js';

if (!book.id) throw new Error('책을 먼저 연다: 시작 파일의 첫 줄에서 books/책/book.js를 불러온다');
export const { clues: CLUES, endings: ENDINGS } = book;

const $ = (id) => document.getElementById(id);
export const stage = $('stage'), ui = $('ui');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** 메뉴가 열려 있는 동안은 그 자리에서 기다린다. */
export const wait = async (ms) => { do await new Promise((r) => setTimeout(r, ms)); while (run.paused && (ms = 80)); };
export const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 이야기의 상태. 장이 바뀌어도 이어지고, 갈림길마다 저장된다. */
const FRESH = { alert: 0, wound: 0, clues: [], path: '', flags: {}, ...book.state };
export const run = { ...structuredClone(FRESH), time: 0, timed: true, paused: false, back: '', saved: null, view: null, first: '', begin: null };
/** 한 책을 여러 방식으로 할 때, 방식마다 저장과 기록을 따로 둔다 (html의 data-slot) */
const SLOT = document.documentElement.dataset.slot ?? '';
const KEY = `${book.id}-play-v1${SLOT}`;
/** 여러 번 하며 찾아낸 길과 단서 */
export const found = (() => { try { const f = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(f?.routes) && Array.isArray(f?.clues)) return f; } catch { /* 기록이 없으면 새로 */ } return { routes: [], clues: [] }; })();
export function mark(kind, id) {
  if (!found[kind].includes(id)) found[kind].push(id);
  try { localStorage.setItem(KEY, JSON.stringify(found)); } catch { /* 저장하지 못해도 할 수 있다 */ }
}
export const route = (r) => { run.path = r; mark('routes', r); };
export const ended = (n) => found.routes.includes(`end${n}`);
export const endings = () => { const all = Object.keys(ENDINGS); return `${all.filter(ended).length}/${all.length}`; };

/** 매 프레임 step(초)를 부르고, 참을 돌려주면 끝난다. 탭이 가려지면 함께 멈춘다. */
export const loop = (step) => new Promise((done) => {
  let last = performance.now();
  const f = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const out = !run.paused && step(dt);
    if (out) done(out); else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
});

/* ---------- 설정 ---------- */
const SET = `${book.id}-play-set-v1`;
/** speed: 글이 찍히는 빠르기. 0이면 한꺼번에 나온다. */
export const set = (() => { const d = { timed: true, muted: false, speed: 1 }; try { return { ...d, ...JSON.parse(localStorage.getItem(SET)) }; } catch { return d; } })();
export function change(v) {
  Object.assign(set, v); run.timed = set.timed; if (out) out.gain.value = set.muted ? 0 : 0.7;
  try { localStorage.setItem(SET, JSON.stringify(set)); } catch { /* 저장하지 못해도 할 수 있다 */ }
}

/* ---------- 저장 ---------- */
const SAVE = `${book.id}-play-save-v1${SLOT}`;
const copy = () => structuredClone(Object.fromEntries(Object.keys(FRESH).map((k) => [k, run[k]])));
const put = (state) => { Object.assign(run, structuredClone({ ...FRESH, ...state })); alertBy(0); drawWound(); };
/** 갈림길 앞의 상태와 보던 칸을 적어 둔다. '마지막 갈림길로'와 '이어서 한다'가 여기로 돌아온다. */
export function keep(scene) {
  run.back = scene; run.saved = copy(); run.view = screen.view();
  try { localStorage.setItem(SAVE, JSON.stringify({ back: scene, view: run.view, saved: run.saved, first: run.first, begin: run.begin })); } catch { /* 저장하지 못해도 할 수 있다 */ }
}
export function lastSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE)); return s?.back && s.saved && s.begin && Array.isArray(s.saved.clues) ? s : null; } catch { return null; }
}
/** 장의 첫머리. 경계도는 장마다 새로 시작하고 상처와 단서는 이어진다. */
export function start(scene, state = copy()) {
  put({ ...state, alert: 0, path: '' });
  Object.assign(run, { first: scene, begin: copy(), time: performance.now() });
  return scene;
}
export const startFresh = (scene) => start(scene, FRESH);
export const startOver = () => start(run.first, run.begin);
export function resume(s = run) {
  put(s.saved);
  if (s !== run) Object.assign(run, { first: s.first, begin: s.begin, back: s.back, saved: s.saved, view: s.view, time: performance.now() });
  return s.back;
}

/* ---------- 소리: 파일 없이 만들어 낸다 ---------- */
let ac, out, noise, rainGain;
export function openSound() {
  if (ac) { ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  out = ac.createGain(); out.gain.value = set.muted ? 0 : 0.7; out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  rainGain = ac.createGain(); rainGain.gain.value = 0;
  src.connect(lp).connect(rainGain).connect(out); src.start();
}
export function hiss({ at = 0, len = 0.2, vol = 0.5, freq = 1000, type = 'lowpass' }) {
  if (!ac) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
}
export function tone({ at = 0, len = 0.2, vol = 0.3, from = 440, to = from, type = 'sine' }) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
const SOUND = {
  crash: () => { hiss({ len: 0.7, vol: 0.9, freq: 700 }); tone({ len: 0.5, vol: 0.8, from: 120, to: 35 }); },
  thud: () => { hiss({ len: 0.15, vol: 0.5, freq: 400 }); tone({ len: 0.22, vol: 0.7, from: 110, to: 45 }); },
  keys: () => [0, 0.07, 0.16, 0.3].forEach((at) => tone({ at, len: 0.12, vol: 0.12, from: 2600 + Math.random() * 1600, type: 'triangle' })),
  steps: () => [0, 0.19, 0.38, 0.57].forEach((at) => hiss({ at, len: 0.08, vol: 0.6, freq: 500 })),
  gun: () => { hiss({ len: 0.5, vol: 1, freq: 3500 }); tone({ len: 0.25, vol: 0.9, from: 200, to: 40, type: 'square' }); },
  siren: () => [0, 0.5].forEach((at) => { tone({ at, len: 0.26, vol: 0.14, from: 520, to: 880, type: 'sawtooth' }); tone({ at: at + 0.24, len: 0.26, vol: 0.14, from: 880, to: 520, type: 'sawtooth' }); }),
  slap: () => hiss({ len: 0.18, vol: 0.9, freq: 1500 }),
  swish: () => hiss({ len: 0.2, vol: 0.25, freq: 1800, type: 'bandpass' }),
  thunder: () => { hiss({ len: 1.8, vol: 0.8, freq: 220 }); },
  tick: () => tone({ len: 0.05, vol: 0.16, from: 1200, type: 'square' }),
  beat: () => { tone({ len: 0.12, vol: 0.6, from: 70, to: 45 }); tone({ at: 0.18, len: 0.12, vol: 0.4, from: 60, to: 40 }); },
  win: () => [392, 523, 659, 784].forEach((from, i) => tone({ at: i * 0.13, len: 0.4, vol: 0.2, from, type: 'triangle' })),
};
export const play = (n) => SOUND[n]?.();
/* ---------- 비 ---------- */
let raining = false;
export function rain(on) {
  $('rain').classList.toggle('on', on);
  if (rainGain) rainGain.gain.linearRampToValueAtTime(on ? 0.16 : 0, ac.currentTime + 1);
  if (raining || !on) { raining = on; return; }
  raining = true;
  const c = $('rain'), g = c.getContext('2d');
  const drops = Array.from({ length: 130 }, () => [Math.random(), Math.random(), 0.5 + Math.random()]);
  loop((dt) => {
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgb(235 243 255 / .5)'; g.lineWidth = 1.3; g.beginPath();
    for (const d of drops) {
      if (!calm.matches) { d[1] += dt * 1.9 * d[2]; if (d[1] > 1) { d[1] = -0.08; d[0] = Math.random() * 1.2; } }
      const x = d[0] * w - d[1] * h * 0.2, y = d[1] * h, l = 34 * d[2];
      g.moveTo(x, y); g.lineTo(x - l * 0.2, y + l);
    }
    g.stroke();
    return !raining;
  });
}

/* ---------- 화면 효과 ---------- */
export function again(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
export function flash(red) {
  if (calm.matches) return;
  const f = make('div', `flash${red ? ' red' : ''}`);
  f.onanimationend = () => f.remove();
  $('play').append(f);
}
export function alertBy(n) {
  run.alert = clamp(run.alert + n, 0, 100);
  const m = $('alert');
  m.querySelector('b').style.width = `${run.alert}%`;
  m.classList.toggle('hot', run.alert >= 65);
  m.setAttribute('aria-valuenow', Math.round(run.alert));
  if (n >= 5) again(m, 'up');
}

export function drawWound() {
  $('wound').replaceChildren(make('span', '', book.words.wound), ...[0, 1, 2].map((i) => make('i', i < run.wound ? 'on' : '')));
  $('wound').setAttribute('aria-label', `${book.words.wound} ${run.wound}`);
}
/** 대가: 다치면 미니게임이 조금 어려워질 뿐, 이야기는 이어진다. */
export function hurt() {
  run.wound = Math.min(3, run.wound + 1);
  drawWound(); flash(true); again($('wound'), 'up');
}
/** 장과 장 사이에 상처 하나가 아문다. */
export function heal() { run.wound = Math.max(0, run.wound - 1); drawWound(); }
/** 다음 장으로 이어 가는 단추 */
export const onward = (n, scene) => [`${n}장으로 이어간다`, () => { heal(); return start(scene); }];
export function gain(id) {
  if (run.clues.includes(id)) return;
  run.clues.push(id); mark('clues', id); play('win');
  const t = make('div', 'toast'); t.setAttribute('role', 'status');
  t.append(make('b', '', '단서 발견'), make('span', '', CLUES[id]));
  $('play').append(t); setTimeout(() => t.remove(), 4200);
}

/* ---------- 화면 ---------- */
/** 무엇으로 장면을 보여 주는가. 만화 칸을 쓰는 쪽(js/play-engine.js)은 제 것으로 바꿔 넣는다.
 *  view: 갈림길에 적어 둘 보던 자리. back: 적어 둔 자리를 다시 보인다. clear: 비운다. doors: 그림으로 고르는 보기를 놓는다 */
export const screen = { view: () => null, back() {}, clear() { stage.replaceChildren(); }, doors: null };

/** 동작이 끝난 칸에 놓는 단추. 누르면 사라지고 같은 동작이 처음부터 다시 나온다. */
export function replay(again) {
  const b = make('button', 'replay'); b.type = 'button'; b.title = '다시 보기'; b.setAttribute('aria-label', '다시 보기');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 9.2A7.6 7.6 0 1 1 4.6 14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M4 3.6v6.6h6.6z" fill="currentColor"/></svg>';
  b.onclick = () => { b.remove(); again(); };
  return b;
}

/** 화면을 누르거나 스페이스, 엔터, → 를 누를 때까지 */
export const press = () => new Promise((done) => {
  const off = () => { $('play').removeEventListener('click', tap); removeEventListener('keydown', key); };
  const tap = (e) => { if (!run.paused && !e.target.closest('.hud, .menu, .replay')) { off(); done(); } };
  const key = (e) => { if (!run.paused && !e.repeat && [' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.target.closest?.('.hud, .replay')) { e.preventDefault(); off(); done(); } };
  $('play').addEventListener('click', tap); addEventListener('keydown', key);
});

const nextButton = () => { const b = make('button', 'next veil', '계속'); b.type = 'button'; return b; };
/** 칸 아래의 이야기 상자. 글과 단추가 들어갈 자리를 처음부터 잡아 두어, 나중에 나타나도 화면이 움직이지 않는다. */
function tellBox(text) {
  const el = make('p', 'sub tell veil'), ink = make('span'), ghost = make('span', 'ghost', text), next = nextButton();
  el.append(ink, ghost, ' ', next);
  return { el, ink, ghost, next, text };
}
/** 이야기 상자에 글을 한 자씩 찍는다. */
async function narrate({ el, ink, ghost, text }) {
  let hurry = false;
  el.classList.remove('veil');
  $('say').textContent = text;
  const skip = press().then(() => { hurry = true; });
  for (let c = 1; c <= text.length; c++) { if (!hurry && set.speed) await wait(26 / set.speed); ink.textContent = text.slice(0, c); ghost.textContent = text.slice(c); }
  return { skip, hurry };
}

/** 말과 이야기를 차례로 보여 주고 누르기를 기다린다. enter: 글보다 먼저 할 일. speak: 말풍선을 찍는 일. */
export async function talk({ say, tell, clue }, speak, enter) {
  document.querySelector('.toast')?.remove(); // 지난 단서 알림이 새 칸의 글을 가리지 않게
  const box = tell && tellBox(tell), first = say || !box ? nextButton() : null;
  const foot = make('div', 'foot');
  foot.append(...[box?.el, first].filter(Boolean)); ui.replaceChildren(foot);
  await enter?.();
  // 글을 다 읽기 전에 누르지 않았다면 speak와 narrate가 기다리던 누름을 그대로 쓴다
  const read = async (next, said) => { next.classList.remove('veil'); await (said && !said.hurry ? said.skip : press()); };
  if (first) {
    await read(first, say && await speak());
    first.remove();
  }
  if (box) { // 말풍선이 없는 칸은 곧바로 이야기가 나온다
    const said = await narrate(box);
    if (clue) gain(clue);
    await read(box.next, said);
  }
}
/** 글을 한 자씩 찍는다. put(몇 자)를 부른다. 도중에 누르면 한꺼번에 나온다. */
export async function typing(length, put) {
  let hurry = false;
  const skip = press().then(() => { hurry = true; });
  for (let c = 1; c <= length; c++) { if (!hurry && set.speed) await wait(30 / set.speed); put(c); }
  return { skip, hurry };
}

/* ---------- 갈림길 ---------- */
const FUSE = 10; // 초
const ARROW = '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 5h9V0l9 8-9 8v-5H1z" fill="currentColor"/></svg>';
/** text: 물음. names: 보기. late: 시간이 다 되면 고른 것으로 칠 번호. doors: 그림으로 고를 때 [페이지, 칸].
 *  calmly: 서두를 까닭이 없는 갈림길은 시간을 재지 않는다. */
export async function ask({ text, names: labels, late = 0, doors, calmly }) {
  screen.back(run.view); // 갈림길에서 바로 이어 할 때
  let pick = -1, past = 0; // 앞의 단추를 누른 손가락이 떨어지면서 새 보기를 누르지 않게, 나온 직후의 누름은 받지 않는다
  const timed = run.timed && !calmly;
  const ask = make('p', 'sub', text);
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  ui.replaceChildren(ask);
  if (timed) ui.append(fuse);
  if (doors) {
    screen.doors(doors, labels, (i) => { if (past > 0.25) pick = i; });
  } else {
    const row = make('div', `opts${labels.length > 2 ? ' three' : ''}${labels.some((l) => l.length > 9) ? ' long' : ''}`);
    labels.forEach((t, i) => {
      const b = make('button', 'ribbon');
      b.innerHTML = `<span class="rb-key">${'ABC'[i]}</span><span class="rb-text">${t}</span><span class="rb-arrow">${ARROW}</span>`;
      b.onclick = () => { if (past > 0.25) pick = i; };
      row.append(b);
    });
    ui.append(row);
  }
  $('say').textContent = `${ask.textContent} ${labels.map((t, i) => `${'ABC'[i]} ${t}`).join(', ')}`;
  const key = (e) => { if (run.paused) return; const i = 'abc'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0 && i < labels.length) pick = i; };
  addEventListener('keydown', key);
  let sec = 0;
  await loop((dt) => {
    past += dt;
    if (timed) {
      fuse.firstChild.style.transform = `scaleX(${clamp(1 - past / FUSE, 0, 1)})`;
      fuse.classList.toggle('hot', past > FUSE * 0.65);
      if (Math.floor(past) > sec) { sec = Math.floor(past); play(past > FUSE * 0.65 ? 'beat' : 'tick'); }
      if (pick < 0 && past >= FUSE) pick = late;
    }
    return pick >= 0;
  });
  removeEventListener('keydown', key);
  if (timed) alertBy(Math.min(past, FUSE)); // 망설인 시간만큼 경계가 오른다
  stage.querySelector('.doors')?.remove();
  play('thud');
  return pick;
}
/** 놀이의 설명. 글이 바뀌어도 무대가 밀리지 않게 줄 자리를 미리 잡아 둔다(.hint) */
/** 화면을 읽어 주는 이에게만 들리는 글 */
export const aloud = (t) => { $('say').textContent = t; };
export const hint = (t) => { aloud(t); return make('p', 'sub hint', t); };
/** 무대 둘레의 빈 곳에 붙는 소지품 꼬리표. kinds: [[이름, 그림(svg 안쪽)], ...]. 자리는 처음부터 잡혀 있고, own(이름)이면 채워진다 */
export function pouch(kinds) {
  const box = make('ul', 'pouch'); box.setAttribute('aria-label', '손에 든 것');
  const each = new Map(kinds.map(([name, art]) => { const li = make('li'); li.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg><span>${name}</span>`; li.setAttribute('aria-hidden', 'true'); box.append(li); return [name, li]; }));
  stage.append(box);
  return { own(name) { const li = each.get(name); if (li.classList.contains('own')) return; li.classList.add('own'); li.removeAttribute('aria-hidden'); }, remove: () => box.remove() };
}
/** 미니게임의 큰 단추 */
export function button(text, act) {
  const b = make('button', 'act', text);
  b.onpointerdown = (e) => { e.preventDefault(); act(); };
  b.onkeydown = (e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) act(); } };
  return b;
}

/* ---------- 미니게임 도구 ---------- */
/** 글쇠를 받는다. 누르고 있는 동안은 한 번만 부르고, up은 뗄 때 부른다. 돌려준 함수를 부르면 그만 받는다. */
export function keys(down, up = {}) {
  const d = (e) => { const f = down[e.key]; if (f && !e.repeat && !e.defaultPrevented && !run.paused) { e.preventDefault(); f(); } }, u = (e) => up[e.key]?.();
  addEventListener('keydown', d); addEventListener('keyup', u);
  return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); };
}
/** 누르고 있는 단추. 눌린 동안 on이 참이다. 손가락과 글쇠(names)를 따로 세어, 다른 손가락을 떼어도 풀리지 않는다.
 *  drop: 손을 놓친 것으로 친다. end: 그만 받는다. el: 단추처럼 누를 다른 그림 */
export function hold(b, names, el) {
  const down = new Set(), h = { on: false, drop: () => { down.clear(); sync(); }, end };
  const sync = () => { h.on = down.size > 0; b.classList.toggle('on', h.on); };
  const press = (e) => { e.preventDefault(); if (!run.paused) { down.add(e.pointerId); sync(); } };
  const lift = (e) => { if (down.delete(e.pointerId)) sync(); };
  for (const x of [b, el]) if (x) { x.onpointerdown = press; x.oncontextmenu = (e) => e.preventDefault(); }
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('blur', h.drop);
  const each = (act) => Object.fromEntries(names.map((k) => [k, () => { down[act](k); sync(); }]));
  const off = keys(each('add'), each('delete'));
  function end() { off(); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); removeEventListener('blur', h.drop); }
  return h;
}
/* ---------- 카드 ---------- */
const ribbon = (t, note) => { const b = make('button', 'ribbon'); b.innerHTML = `<span class="rb-text">${t}${note ? `<small>${note}</small>` : ''}</span><span class="rb-arrow">${ARROW}</span>`; return b; };
/** buttons: [문구, 돌려줄 값, 덧붙일 말]. foot: 단추 아래에 놓을 것 */
export function card(title, body, buttons, cls = '', foot = []) {
  const el = make('div', `card ${cls}`);
  el.append(make('h1', '', title), ...body);
  const row = make('div', 'ribbons');
  el.append(row, ...foot);
  $('play').append(el);
  return new Promise((done) => {
    for (const [t, v, note] of buttons) {
      const b = ribbon(t, note);
      b.onclick = () => { el.remove(); done(v); };
      row.append(b);
    }
    row.firstChild.focus({ preventScroll: true });
  });
}
/** 끝낸 장이나 엔딩의 그림 */
const photo = (name = `${SLOT ? 'paper' : 'play'}-${run.first || Object.keys(book.chapters)[0]}`) => { const i = make('img', 'card-pic'); i.src = `${book.ui}${name}.webp`; i.alt = ''; return i; };
const stats = (rows) => { const dl = make('dl', 'stats'); for (const [k, v] of rows) dl.append(make('dt', '', k), make('dd', '', v)); return dl; };
const clueCount = () => `${run.clues.length}/${Object.keys(CLUES).length}`;
/** 장을 마친 화면. next: 다음 장 단추(onward). more: 덧붙일 단추 [문구, 할 일] */
export async function report(title, rows, lines, routes, clues, next, ...more) {
  ui.replaceChildren(); play('win');
  const s = Math.round((performance.now() - run.time) / 1000);
  const dl = stats([...rows, [book.words.wound, run.wound ? `${run.wound}개` : '없음'], ['단서', clueCount()], ['걸린 시간', `${Math.floor(s / 60)}분 ${s % 60}초`]]);
  const n = (kind, ids) => `${ids.filter((i) => found[kind].includes(i)).length}/${ids.length}`;
  const go = await card(title, [dl, ...lines.map((l) => make('p', '', l)),
    make('p', 'dimmed', `이 장에서 찾은 길 ${n('routes', routes)}${clues.length ? `, 단서 ${n('clues', clues)}` : ''}`)],
  [next, ['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume], ...more], 'report', [photo()]);
  screen.clear();
  return go();
}

/** 엔딩 화면. n: 엔딩 번호 */
export async function finale(n, rows, line) {
  mark('routes', `end${n}`); ui.replaceChildren(); play('win');
  const go = await card(ENDINGS[n], [make('p', 'kicker', `엔딩 ${n}`), stats([...rows, ['단서', clueCount()]]), make('p', '', line), make('p', 'dimmed', `모은 엔딩 ${endings()}`)],
    [['마지막 갈림길로', resume], ['이 장을 다시 한다', startOver], ['첫 화면으로', leave]], 'finale', [photo(`end-${n}`)]);
  screen.clear();
  return go();
}
/** 놀이를 멈추고 다른 곳에서 다시 시작한다. to: 'title'이나 'fork' */
export function leave(to) {
  try { sessionStorage.setItem(`${book.id}-go`, to === 'fork' ? 'fork' : 'title'); } catch { /* 저장하지 못하면 첫 화면으로 간다 */ }
  location.reload();
  return new Promise(() => {});
}

alertBy(0); drawWound();
