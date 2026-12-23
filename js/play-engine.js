// 새 이야기의 놀이판: 칸 연출, 소리, 갈림길, 상태와 저장. 장면은 play-ch*.js에 있다.
// 줄거리와 규칙은 docs/story-plan.md에 있다.
// 잘못 골라도 끝나지 않는다: 다른 길로 이어지고 상처와 경계도가 남는다.
import { PANELS, PLACES, imageOf, imagesOf } from './play-pages.js';
import { bring, lifeOf, warm } from './play-motion.js';
import { bubblesOf, hang, place } from './play-bubbles.js';

const json = (f) => fetch(`text/${f}.json?v=4`).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
const [layout, ko] = await Promise.all([json('layout'), json('ko')]);

// 원작은 독자를 '당신'이라 부르지만 새 이야기는 이사무가 직접 말한다. 남의 대사에 나오는 '당신'은 그대로 둔다.
const mine = (t) => t.replace(/당신이라면/g, '나라면').replace(/당신은/g, '난').replace(/당신이/g, '내가').replace(/당신의/g, '나의').replace(/당신을/g, '나를').replace(/당신/g, '나');
for (const p of [17, 18, 19, 20, 23, 26, 27, 28, 32, 33, 39, 40, 41, 42, 44, 45, 46, 48, 51, 54, 56, 57, 61, 68, 71, 75, 76, 77, 78, 79, 88, 89, 95, 97, 99, 100, 111, 112]) {
  ko.pages[p] = ko.pages[p].map(mine);
  if (ko.questions[p]) ko.questions[p] = mine(ko.questions[p]);
}

const $ = (id) => document.getElementById(id);
export const stage = $('stage'), ui = $('ui');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** 메뉴가 열려 있는 동안은 그 자리에서 기다린다. */
export const wait = async (ms) => { do await new Promise((r) => setTimeout(r, ms)); while (run.paused && (ms = 80)); };
export const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 이야기의 상태. 장이 바뀌어도 이어지고, 갈림길마다 저장된다. */
const FRESH = { alert: 0, wound: 0, ally: true, clues: [], path: '', flags: {} };
export const run = { ...structuredClone(FRESH), time: 0, timed: true, paused: false, back: '', saved: null, view: null, first: '', begin: null };
export const CLUES = {
  lady: '형사가 말한 "그 부인"', envelope: '호머 미술관 문장이 찍힌 돈봉투',
  photo: '청부업자가 지닌 내 사진', ledger: '병동 장부의 "섬으로 이송, 8호"',
  call: '다이애나와 소장의 통화', confess: '가브리엘의 고백: 아버지는 비행기에 타지 않았다',
  father: '아버지의 증언', book: '흙인형 속 장부',
};
export const ENDINGS = {
  1: '여덟 번째 아침', 2: '상속자', 3: '바다 위의 세 사람', 4: '이름 없는 발굴자', 5: '열린 문', 6: '다이애나의 제안', 7: '자리를 바꾼 사람',
};
/** 여러 번 하며 찾아낸 길과 단서 */
const KEY = 'hell-play-v1';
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
const SET = 'hell-play-set-v1';
/** speed: 글이 찍히는 빠르기. 0이면 한꺼번에 나온다. */
export const set = (() => { const d = { timed: true, muted: false, speed: 1 }; try { return { ...d, ...JSON.parse(localStorage.getItem(SET)) }; } catch { return d; } })();
export function change(v) {
  Object.assign(set, v); run.timed = set.timed; if (out) out.gain.value = set.muted ? 0 : 0.7;
  try { localStorage.setItem(SET, JSON.stringify(set)); } catch { /* 저장하지 못해도 할 수 있다 */ }
}

/* ---------- 저장 ---------- */
const SAVE = 'hell-play-save-v1';
const copy = () => structuredClone(Object.fromEntries(Object.keys(FRESH).map((k) => [k, run[k]])));
const put = (state) => { Object.assign(run, structuredClone({ ...FRESH, ...state })); alertBy(0); drawWound(); };
/** 갈림길 앞의 상태와 보던 칸을 적어 둔다. '마지막 갈림길로'와 '이어서 한다'가 여기로 돌아온다. */
export function keep(scene) {
  run.back = scene; run.saved = copy(); run.view = shot?.view ?? null;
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
  $('wound').replaceChildren(make('span', '', '상처'), ...[0, 1, 2].map((i) => make('i', i < run.wound ? 'on' : '')));
  $('wound').setAttribute('aria-label', `상처 ${run.wound}`);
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

/* ---------- 칸 ---------- */
export let shot = null; // 지금 보고 있는 칸
export function clear() { stage.replaceChildren(); shot = null; }
/** 페이지 그림에서 rect 부분만 보이도록 el 안의 .leafin을 놓는다. */
function frame(el, [x0, y0, x1, y1], s) {
  const leaf = el.querySelector('.leafin');
  Object.assign(el.style, { width: `${(x1 - x0) * s}px`, height: `${(y1 - y0) * s}px` });
  Object.assign(leaf.style, { width: `${640 * s}px`, height: `${938 * s}px`, left: `${-x0 * s - 4}px`, top: `${-y0 * s - 4}px` });
  leaf.style.setProperty('--ox', `${((x0 + x1) / 2) * s}px`);
  leaf.style.setProperty('--oy', `${((y0 + y1) / 2) * s}px`);
}
/** 화면보다 넓은 칸의 자리. 글이 있으면 글이 모두 보이면서 가까운 얼굴도 되도록 보이는 자리에 멈추고, 없으면 천천히 옆으로 훑는다. */
function settle(s, W) {
  const { leaf, over, scale, rect: [x0], text } = s;
  s.sweep?.cancel();
  let x = 0;
  if (over && text) {
    const mid = (text[0] + text[1]) / 2, wide = (W - 8) / scale;
    const face = (lifeOf(s.view[0] + s.view[1])?.eyes ?? []).map(([a, , b]) => x0 + (a + b) / 4).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ?? mid;
    x = clamp((x0 - clamp(face - wide / 2, text[1] + 6 - wide, text[0] - 6)) * scale, over, 0);
  }
  leaf.style.translate = x ? `${x}px` : '';
  s.dx = x;
  s.sweep = over && !text ? leaf.animate([0, over, 0].map((to) => ({ translate: `${to}px`, easing: 'ease-in-out' })), { duration: 11000, delay: 700, iterations: Infinity }) : null;
}
function fit() {
  const W = stage.clientWidth - 34, H = stage.clientHeight - 26;
  if (shot) {
    const was = shot.seen;
    const [x0, y0, x1, y1] = shot.rect;
    const w = x1 - x0, h = y1 - y0;
    shot.scale = Math.min(W / w, H / h);
    // 세로 화면에서 납작한 칸은 크게 보여준다. 글이 있으면 글이 잘리지 않는 데까지만 키운다
    const big = Math.min((H * 0.55) / h, shot.scale * 1.8, shot.text ? (W - 8) / (shot.text[1] - shot.text[0] + 12) : Infinity);
    const pan = !calm.matches && h * shot.scale < H * 0.45 && big > shot.scale * 1.05;
    if (pan) shot.scale = big;
    frame(shot.el, shot.rect, shot.scale);
    if (pan) shot.el.style.width = `${W}px`;
    shot.el.classList.toggle('pan', pan);
    shot.seen = { W, H, scale: shot.scale };
    if (!was || was.W !== W || was.scale !== shot.scale) { shot.over = pan ? W - w * shot.scale : 0; settle(shot, W); }
    if (shot.hung) place(shot.lines, { W: shot.el.clientWidth, H: shot.el.clientHeight, scale: shot.scale, dx: shot.dx - 4, faces: facesOf(shot.view) });
    // 아래 칸의 높이가 달라지면 그림이 튀지 않고 미끄러지듯 자리를 옮긴다
    if (was && was.W === W && was.H !== H && !calm.matches) {
      shot.el.animate([{ translate: `-50% calc(-50% + ${(was.H - H) / 2}px)`, scale: was.scale / shot.scale }, { translate: '-50% -50%', scale: 1 }], { duration: 280, easing: 'ease-out' });
    }
  }
  const doors = [...stage.querySelectorAll('.door')];
  if (doors.length) {
    // 세로로 긴 그림은 좁은 화면에서도 나란히 놓아야 크게 보인다
    const tall = doors.every((d) => d.rect[3] - d.rect[1] > (d.rect[2] - d.rect[0]) * 1.4);
    const col = innerWidth <= innerHeight && !tall;
    stage.querySelector('.doors').style.flexDirection = col ? 'column' : 'row';
    for (const d of doors) {
      const [x0, y0, x1, y1] = d.rect;
      frame(d, d.rect, Math.min((col ? W : W / 2 - 14) / (x1 - x0), (col ? H / 2 - 18 : H) / (y1 - y0)));
    }
  }
}
new ResizeObserver(fit).observe(stage);

export function show(p, k, { from = 'slam', tint = 'day', say } = {}, onFrame) {
  const all = [...stage.querySelectorAll('.shot')];
  all.slice(0, -1).forEach((e) => e.remove());
  if (shot) {
    shot.el.classList.add('old');
    const side = from === 'left' ? 1 : -1;
    shot.el.style.transform = `translate(${side * 14}%, -8%) rotate(${side * 4}deg) scale(.86)`;
  }
  const el = make('div', `shot push in-${from}`);
  const leaf = make('div', 'leafin'), img = new Image(), over = make('div', 'bubbles');
  img.src = imageOf(p, k); img.alt = '';
  const words = make('div', 'words halo'), dye = make('div', `tint ${tint}`);
  leaf.append(img, words); el.append(leaf, over, dye);
  stage.append(el);
  shot = { el, leaf, words, over: 0, layer: over, p, rect: PANELS[p][k], view: [p, k, tint], talk: -1 };
  fit();
  if (say) write(say);
  const me = shot, move = calm.matches ? null : bring(p, k, leaf, img, (i) => {
    if (shot !== me) return;
    onFrame?.(i);
    if (i === Infinity && move?.again) el.append(replay(move.again));
  });
  if (!move) onFrame?.(Infinity);
  if (move) loop((dt) => { if (shot !== me) return true; move(dt, me.talk); return false; });
}

/** 동작이 끝난 칸에 놓는 단추. 누르면 사라지고 같은 동작이 처음부터 다시 나온다. */
function replay(again) {
  const b = make('button', 'replay', '다시 보기'); b.type = 'button';
  b.onclick = () => { b.remove(); again(); };
  return b;
}

/** 화면을 누르거나 스페이스, 엔터, → 를 누를 때까지 */
const press = () => new Promise((done) => {
  const off = () => { $('play').removeEventListener('click', tap); removeEventListener('keydown', key); };
  const tap = (e) => { if (!run.paused && !e.target.closest('.hud, .menu, .replay')) { off(); done(); } };
  const key = (e) => { if (!run.paused && !e.repeat && [' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.target.closest?.('.hud, .replay')) { e.preventDefault(); off(); done(); } };
  $('play').addEventListener('click', tap); addEventListener('keydown', key);
});

/** 말풍선이 가리면 안 되는 눈과 입의 자리 */
const facesOf = ([p, k]) => { const m = lifeOf(p + k); return [...(m?.eyes ?? []), ...(m?.mouths ?? []).map((o) => o.at)]; };

const LEAST = 12; // 말풍선 글씨가 이보다 작아 보이면 키운다. 화면 화소
/** 말풍선 글을 자리에 놓고(아직 비어 있다) 칸을 글에 맞춘다. 글이 칸 밖으로 나가 잘리지 않게 안쪽으로 당긴다.
 *  says: 원문 순번, 또는 그 자리에 새 글을 넣을 때 [순번, 글]. 단위는 640×938 기준 */
function write(says) {
  const { p, words, layer, rect: [x0, y0, x1, y1] } = shot, id = p + shot.view[1], spots = bubblesOf(id);
  if (spots) {
    shot.lines = hang(layer, id, says.map((x) => (Array.isArray(x) ? { i: x[0], text: x[1] } : { i: x, text: ko.pages[p][x] })));
    // 넓은 칸에서는 말하는 사람과, 폭을 정해 둔 해설 자리가 모두 보여야 한다
    const need = shot.lines.flatMap((l) => (l.tail ? [[l.tail[0], 60]] : l.wide < Infinity ? [[l.at[0], l.wide / 2 + 20]] : []));
    if (!need.length) need.push([x1 - x0, 0]);
    shot.text = [Math.min(...need.map(([x, r]) => x - r)), Math.max(...need.map(([x, r]) => x + r))].map((v) => x0 + v / 2);
    shot.hung = true; shot.seen = null;
    fit();
    return;
  }
  const gap = 7, moved = PLACES[id];
  shot.el.classList.remove('push'); // 천천히 커지는 동안 가장자리의 글이 밀려 잘리지 않게
  shot.lines = says.map((x) => {
    const [i, text] = Array.isArray(x) ? x : [x, ko.pages[p][x]], o = { ...layout[p][i], ...moved?.[i] }, e = make('p', `${o.inv ? 'inv ' : ''}${o.b ? 'big' : ''}`, text);
    words.append(e);
    return { i, o, e, text, put: (n) => { e.textContent = text.slice(0, n); } };
  });
  const place = (grow) => {
    shot.text = [Infinity, -Infinity]; // 글이 놓인 자리의 왼쪽 끝과 오른쪽 끝
    for (const { o, e } of shot.lines) {
      const size = (by) => { Object.assign(e.style, { fontSize: `${(o.s * by) / 6.4}cqw`, lineHeight: `${(o.l * by) / 6.4}cqw` }); const k = 640 / words.clientWidth; return [e.offsetWidth * k, e.offsetHeight * k]; };
      let [w, h] = size(grow);
      const by = Math.min(1, (x1 - x0 - gap * 2) / w, (y1 - y0 - gap * 2) / h), off = (1 - 1 / grow) / 2;
      if (by < 1) [w, h] = size(grow * by);
      const left = clamp(o.x - w * off, x0 + gap, x1 - gap - w), lead = ((o.l - o.s) * grow * by) / 2; // 글자 위아래에 남는 줄 간격
      e.style.left = `${left / 6.4}%`; e.style.top = `${clamp(o.y - h * off, y0 + gap - lead, y1 - gap - h + lead) / 9.38}%`;
      shot.text = [Math.min(shot.text[0], left), Math.max(shot.text[1], left + w)];
    }
    shot.seen = null; // 칸을 처음 놓는 것처럼 다시 맞춘다
    fit();
  };
  place(1);
  const least = Math.min(...shot.lines.map((l) => l.o.s)) * shot.scale;
  if (least < LEAST) place(Math.min(1.25, LEAST / least));
  for (const l of shot.lines) l.put(0);
}

/** 말풍선 글을 한 자씩 찍는다. 도중에 누르면 한꺼번에 나온다. show에 say를 넘기지 않은 칸이면 여기서 자리를 잡는다. */
export async function speak(says) {
  if (!shot.lines) write(says);
  let hurry = false;
  const skip = press().then(() => { hurry = true; }), me = shot;
  $('say').textContent = me.lines.map((l) => l.text).join(' ');
  for (const { i, put, text } of me.lines) {
    me.talk = i;
    for (let c = 1; c <= text.length; c++) {
      if (!hurry && set.speed) await wait(30 / set.speed);
      put(c);
    }
  }
  me.talk = -1;
  return { skip, hurry };
}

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

/** 한 칸: 그림이 들어오고, 소리와 흔들림이 터지고, 글이 찍힌 뒤 누르면 넘어간다.
 *  hit: 움직이는 칸에서 몇 번째 동작 그림(0부터)에 sound2, 번쩍임, 흔들림을 맞출지 */
export async function beat(p, k, o = {}) {
  document.querySelector('.toast')?.remove(); // 지난 단서 알림이 새 칸의 글을 가리지 않게
  const box = o.tell && tellBox(o.tell), first = o.say || !box ? nextButton() : null;
  const foot = make('div', 'foot');
  foot.append(...[box?.el, first].filter(Boolean)); ui.replaceChildren(foot);
  const burst = () => { if (o.flash) flash(o.flash === 'red'); if (o.shake) again(stage, 'shake'); };
  let struck = false;
  show(p, k, o, (i) => { if (i === 0) struck = false; if (o.hit && !struck && i >= o.hit) { struck = true; if (o.sound2) play(o.sound2); burst(); } });
  play(o.sound ?? 'swish');
  if (!o.hit) burst();
  if (o.alert) alertBy(o.alert);
  await wait(o.from === 'slam' || !o.from ? 260 : 380);
  if (o.sound2 && !o.hit) play(o.sound2);
  // 글을 다 읽기 전에 누르지 않았다면 speak와 narrate가 기다리던 누름을 그대로 쓴다
  const read = async (next, said) => { next.classList.remove('veil'); await (said && !said.hurry ? said.skip : press()); };
  if (first) {
    await read(first, o.say && await speak(o.say));
    first.remove();
  }
  if (box) { // 말풍선이 없는 칸은 곧바로 이야기가 나온다
    const said = await narrate(box);
    if (o.clue) gain(o.clue);
    await read(box.next, said);
  }
}

/* ---------- 갈림길 ---------- */
const FUSE = 10; // 초
const ARROW = '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 5h9V0l9 8-9 8v-5H1z" fill="currentColor"/></svg>';
/** text: 물음. names: 보기. late: 시간이 다 되면 고른 것으로 칠 번호. doors: 그림으로 고를 때 [페이지, 칸].
 *  calmly: 서두를 까닭이 없는 갈림길은 시간을 재지 않는다. */
export async function ask({ text, names: labels, late = 0, doors, calmly }) {
  if (!shot && run.view && PANELS[run.view[0]]?.[run.view[1]]) show(run.view[0], run.view[1], { tint: run.view[2] }); // 갈림길에서 바로 이어 할 때
  let pick = -1;
  const timed = run.timed && !calmly;
  const ask = make('p', 'sub', text);
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  ui.replaceChildren(ask);
  if (timed) ui.append(fuse);
  if (doors) {
    clear();
    const row = make('div', 'doors');
    doors.forEach(([dp, dk], i) => {
      const b = make('button', 'door'), leaf = make('div', 'leafin'), img = new Image();
      img.src = imageOf(dp, dk); img.alt = '';
      leaf.append(img); b.append(leaf, make('div', 'tint'), make('span', '', `${'ABC'[i]}. ${labels[i]}`));
      b.rect = PANELS[dp][dk]; b.onclick = () => { pick = i; };
      row.append(b);
    });
    stage.append(row); fit();
  } else {
    const row = make('div', `opts${labels.length > 2 ? ' three' : ''}${labels.some((l) => l.length > 9) ? ' long' : ''}`);
    labels.forEach((t, i) => {
      const b = make('button', 'ribbon');
      b.innerHTML = `<span class="rb-key">${'ABC'[i]}</span><span class="rb-text">${t}</span><span class="rb-arrow">${ARROW}</span>`;
      b.onclick = () => { pick = i; };
      row.append(b);
    });
    ui.append(row);
  }
  $('say').textContent = `${ask.textContent} ${labels.map((t, i) => `${'ABC'[i]} ${t}`).join(', ')}`;
  const key = (e) => { if (run.paused) return; const i = 'abc'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0 && i < labels.length) pick = i; };
  addEventListener('keydown', key);
  let t = 0, sec = 0;
  await loop((dt) => {
    t += dt;
    if (timed) {
      fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / FUSE, 0, 1)})`;
      fuse.classList.toggle('hot', t > FUSE * 0.65);
      if (Math.floor(t) > sec) { sec = Math.floor(t); play(t > FUSE * 0.65 ? 'beat' : 'tick'); }
      if (pick < 0 && t >= FUSE) pick = late;
    }
    return pick >= 0;
  });
  removeEventListener('keydown', key);
  if (timed) alertBy(Math.min(t, FUSE)); // 망설인 시간만큼 경계가 오른다
  stage.querySelector('.doors')?.remove();
  play('thud');
  return pick;
}
/** 원작의 갈림길: p쪽 q번째 글로 묻는다. names는 원문 대신 쓸 보기. */
export const choose = (p, q, late, doors, names) => ask({
  text: ko.pages[p][q].replace(/\n/g, ' ') + (doors && !names ? ` ${ko.questions[p] ?? ''}` : ''), names: names ?? ko.choices[p], late, doors,
});
export const hint = (t) => { const e = make('p', 'sub', t); $('say').textContent = t; return e; };
export const pic = (src) => { const i = new Image(); i.dataset.src = src; return i; };
/** 미니게임에 쓸 그림을 그때 받는다. 못 받아도 놀이는 이어진다. */
export const ready = (...imgs) => Promise.all(imgs.map((i) => { i.src ||= i.dataset.src; return i.decode().catch(() => {}); }));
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
/** 칸처럼 테를 두른 캔버스. 가로세로 비율(ratio)을 지키며 무대에 맞춘다. */
export function board(ratio, label) {
  clear();
  const c = make('canvas', 'gaze'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
  stage.append(c);
  const size = () => {
    const w = Math.min(stage.clientWidth - 34, (stage.clientHeight - 26) * ratio), dpr = Math.min(2, devicePixelRatio || 1);
    Object.assign(c.style, { width: `${w}px`, height: `${w / ratio}px` });
    c.width = Math.round(w * dpr); c.height = Math.round((w / ratio) * dpr);
  };
  const eye = new ResizeObserver(size); eye.observe(stage); size();
  return { c, g: c.getContext('2d'), end: () => { eye.disconnect(); clear(); } };
}
/** 만화 칸에서 얼굴을 도려낸 말. at: 640 기준 [왼쪽, 위, 너비] */
export function disc(g, { img, at: [a, b, w] }, x, y, r, edge) {
  const k = img.naturalWidth / 640;
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fill();
  if (k) g.drawImage(img, a * k, b * k, w * k, w * k, x - r, y - r, r * 2, r * 2);
  g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = r * 0.13; g.strokeStyle = edge; g.stroke();
}
/** 마야 숫자. 점은 1, 막대는 5. */
export function maya(n) {
  const dots = n % 5, bars = Math.floor(n / 5), h = (dots ? 14 : 0) + bars * 13 || 14;
  return `<svg class="maya" viewBox="0 0 60 ${h}" aria-hidden="true">${n ? '' : '<ellipse cx="30" cy="7" rx="13" ry="4.5" fill="none" stroke="currentColor" stroke-width="2"/>'}${Array.from({ length: dots }, (_, i) => `<circle cx="${30 + (i - (dots - 1) / 2) * 14}" cy="6" r="5" fill="currentColor"/>`).join('')}${Array.from({ length: bars }, (_, i) => `<rect x="3" y="${(dots ? 14 : 0) + i * 13 + 1}" width="54" height="9" rx="2" fill="currentColor"/>`).join('')}</svg>`;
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
const stats = (rows) => { const dl = make('dl', 'stats'); for (const [k, v] of rows) dl.append(make('dt', '', k), make('dd', '', v)); return dl; };
const clueCount = () => `${run.clues.length}/${Object.keys(CLUES).length}`;
/** 장을 마친 화면. next: 다음 장 단추(onward). more: 덧붙일 단추 [문구, 할 일] */
export async function report(title, rows, lines, routes, clues, next, ...more) {
  ui.replaceChildren(); play('win');
  const s = Math.round((performance.now() - run.time) / 1000);
  const dl = stats([...rows, ['상처', run.wound ? `${run.wound}개` : '없음'], ['단서', clueCount()], ['걸린 시간', `${Math.floor(s / 60)}분 ${s % 60}초`]]);
  const n = (kind, ids) => `${ids.filter((i) => found[kind].includes(i)).length}/${ids.length}`;
  const go = await card(title, [dl, ...lines.map((l) => make('p', '', l)),
    make('p', 'dimmed', `이 장에서 찾은 길 ${n('routes', routes)}${clues.length ? `, 단서 ${n('clues', clues)}` : ''}`)],
  [next, ['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume], ...more]);
  clear();
  return go();
}

/** 엔딩 화면. n: 엔딩 번호 */
export async function finale(n, rows, line) {
  mark('routes', `end${n}`); ui.replaceChildren(); play('win');
  const go = await card(ENDINGS[n], [make('p', 'kicker', `엔딩 ${n}`), stats([...rows, ['단서', clueCount()]]), make('p', '', line), make('p', 'dimmed', `모은 엔딩 ${endings()}`)],
    [['마지막 갈림길로', resume], ['이 장을 다시 한다', startOver], ['첫 화면으로', leave]], 'finale');
  clear();
  return go();
}
/** 놀이를 멈추고 다른 곳에서 다시 시작한다. to: 'title'이나 'fork' */
export function leave(to) {
  try { sessionStorage.setItem('hell-go', to === 'fork' ? 'fork' : 'title'); } catch { /* 저장하지 못하면 첫 화면으로 간다 */ }
  location.reload();
  return new Promise(() => {});
}

/** 앞으로 나올 쪽의 그림을 나오는 차례로 두 장씩 미리 받는다. 장이 바뀌면 앞 장의 것은 그만 받는다. */
let queue = [];
export function preload(pages) {
  const mine = queue = imagesOf(pages);
  if (!calm.matches) warm(pages);
  const next = () => { if (mine !== queue || !mine.length) return; const i = new Image(); i.fetchPriority = 'low'; i.onload = i.onerror = next; i.src = mine.shift(); };
  next(); next();
}
alertBy(0); drawWound();
