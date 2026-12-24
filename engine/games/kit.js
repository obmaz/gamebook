// 놀이들이 함께 쓰는 것. 놀이는 모두 글쇠나 숨은 단추(.aid)로도 할 수 있다.
import { run, ui, make, button, clamp, play, flash, alertBy, hold, keys } from '../core.js';
import { cv, scene, hands, shake, COLOR } from '../stage.js';

export const RED = '#ff5340';
export const aid = (text, act) => { const b = make('button', 'aid', text); b.type = 'button'; if (act) b.onclick = act; return b; };
export const aids = (...all) => { const row = make('div', 'aids'); row.append(...all); return row; };
/** 지금 해야 할 손짓을 적어 둔다. 점검 도구(tools/paper-check.mjs)가 이것을 보고 논다 */
export const expect = (what = '') => { cv.dataset.cue = what; };
/** 무대를 차린다. set: scene에 넘길 [곳, 인형과 종이], 또는 무대를 차리는 함수 */
export const stand = (set) => (typeof set === 'function' ? set() : scene(...set));
/** 놀이의 글. needed: 책이 꼭 적어야 하는 것의 이름들. base: 책이 적지 않으면 쓰는 글 */
export function words(given = {}, needed = '', base = {}) {
  const miss = needed.split(' ').filter((n) => n && !(n in given));
  if (miss.length) throw new Error(`놀이의 say에 ${miss.join(', ')}이(가) 빠졌다`);
  return { ...base, ...given };
}
/** 큰 단추 하나를 놓고 누를 때까지 기다린다 */
export const tapped = (text) => new Promise((done) => { const b = button(text, done); ui.append(b); b.focus({ preventScroll: true }); });
/** 들켰을 때의 소리와 빛. 경계도가 n만큼 오른다 */
export const nabbed = (n, sound = 'siren') => { alertBy(n); play(sound); flash(true); shake(); };

/* ---------- 손짓 ---------- */
/** 단추 b나 무대를 누르고 있는 동안 on이 참. up: 무대에서 손을 뗄 때. drop: 단추를 놓은 것으로 친다. end: 단추를, free: 무대를 돌려준다 */
export function squeeze(b, names, up) {
  const h = hold(b, names); let touch = false;
  const free = hands({ down: () => (touch = true), up: () => { touch = false; up?.(); } });
  return { get on() { return h.on || touch; }, get touch() { return touch; }, drop: h.drop, end: h.end, free };
}
/** 무대를 잡고 위로 거듭 당긴다. 당긴 만큼 k를 곱해 pull에 넘긴다. tap: 글쇠를 한 번 누를 때. on: 잡고 있는지. off: 글쇠를, free: 무대를 돌려준다 */
export function heave(k, pull, tap) {
  let on = false, last = 0;
  const free = hands({ down: () => { last = 0; return (on = true); }, move: (dx, dy) => { const up = last - dy; if (up > 0) pull(up * k); last = dy; }, up: () => { on = false; } });
  return { get on() { return on; }, off: keys({ ' ': tap, Enter: tap, ArrowUp: tap }), free };
}
/** 타들어 가는 시간 띠. row: 화면에 넣을 것(시간 제한이 없으면 비어 있다). burn(남은 비율, 급한지) */
export function fuse() {
  const el = make('div', 'fuse'); el.innerHTML = '<b></b>';
  return { row: run.timed ? [el] : [], burn(left, hot = false) { el.firstChild.style.transform = `scaleX(${clamp(left, 0, 1)})`; el.classList.toggle('hot', hot); } };
}

/* ---------- 무대에 덧그리는 것 ---------- */
/** 잡을 곳을 알리는 노란 고리 */
export function ring(c, x, y, r) {
  c.beginPath(); c.arc(x, y, r, 0, 7);
  for (const [w, col] of [[13, COLOR.INK], [7, COLOR.BEAM]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
}
/** 테두리를 두른 빈 종이 띠 */
export function frame(c, x, y, w, h) { c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); }
/** 테두리 안쪽이 v(0~1)만큼 차는 종이 띠. gaugeUp은 아래에서 위로 찬다 */
export function gauge(c, x, y, w, h, v, col = COLOR.BEAM) {
  frame(c, x, y, w, h); c.fillStyle = col; c.fillRect(x + 4, y + 4, (w - 8) * v, h - 8);
}
export function gaugeUp(c, x, y, w, h, v, col = COLOR.BEAM) {
  frame(c, x, y, w, h); c.fillStyle = col; c.fillRect(x + 4, y + h - 4 - (h - 8) * v, w - 8, (h - 8) * v);
}
/** 끝까지 차는 종이 띠. name: 왼쪽에 적을 이름 */
export function strip(c, x, y, w, h, v, col = COLOR.BEAM, name = '') {
  c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * v, h); c.strokeRect(x, y, w, h);
  if (name) { c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(name, x - 18, y + 16); }
}
/** 아래에서 위로 끝까지 차는 종이 띠 */
export function stripUp(c, x, y, w, h, v) {
  c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(x, y, w, h); c.fillStyle = COLOR.BEAM; c.fillRect(x, y + h - h * v, w, h * v); c.strokeRect(x, y, w, h);
}
/** 점과 막대로 쓰는 수: 막대는 5, 점은 1 */
export function tally(c, n, x, y, k, col) {
  const dots = n % 5, bars = Math.floor(n / 5); c.fillStyle = c.strokeStyle = col; c.lineWidth = 5 * k; let top = y - ((dots ? 42 : 0) + bars * 34) * k / 2;
  if (!n) { c.beginPath(); c.ellipse(x, y, 40 * k, 14 * k, 0, 0, 7); c.stroke(); return; }
  for (let i = 0; i < dots; i++) { c.beginPath(); c.arc(x + (i - (dots - 1) / 2) * 42 * k, top + 16 * k, 15 * k, 0, 7); c.fill(); }
  if (dots) top += 42 * k; for (let i = 0; i < bars; i++) c.fillRect(x - 82 * k, top + i * 34 * k, 164 * k, 24 * k);
}
