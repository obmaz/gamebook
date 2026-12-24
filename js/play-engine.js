// 인터랙티브의 만화 칸: 칸 연출, 말풍선, 원작 글로 묻는 갈림길. 상태와 저장, 소리는 engine/core.js에 있다. 장면은 play-ch*.js에 있다.
// 줄거리와 규칙은 docs/story-plan.md에 있다.
import '../books/hell/book.js';
import { PANELS, imageOf, imagesOf } from './play-pages.js';
import { bring, lifeOf, warm } from './play-motion.js';
import { hang, place } from './play-bubbles.js';
import { ko } from '../books/hell/text.js';
import { stage, calm, wait, make, clamp, loop, play, again, flash, alertBy, set, press, talk, replay, screen } from '../engine/core.js';
export * from '../engine/core.js';
export { choose } from '../books/hell/text.js';

const $ = (id) => document.getElementById(id);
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
    if (shot.lines) place(shot.lines, { W: shot.el.clientWidth, H: shot.el.clientHeight, scale: shot.scale, dx: shot.dx - 4, faces: facesOf(shot.view) });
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
  const words = make('div', 'words'), dye = make('div', `tint ${tint}`); // words: 놀이가 그림 위에 단추를 놓는 자리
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

/** 말풍선이 가리면 안 되는 눈과 입의 자리 */
const facesOf = ([p, k]) => { const m = lifeOf(p + k); return [...(m?.eyes ?? []), ...(m?.mouths ?? []).map((o) => o.at)]; };

/** 말풍선을 달고(글은 아직 비어 있다) 칸을 글에 맞춘다.
 *  says: 원문 순번, 또는 그 자리에 새 글을 넣을 때 [순번, 글] */
function write(says) {
  const { p, layer, rect: [x0, , x1] } = shot, id = p + shot.view[1];
  shot.lines = hang(layer, id, says.map((x) => (Array.isArray(x) ? { i: x[0], text: x[1] } : { i: x, text: ko.pages[p][x] })));
  // 넓은 칸에서는 말하는 사람과, 폭을 정해 둔 해설 자리가 모두 보여야 한다
  const need = shot.lines.flatMap((l) => (l.tail ? [[l.tail[0], 60]] : l.wide < Infinity ? [[l.at[0], l.wide / 2 + 20]] : []));
  if (!need.length) need.push([x1 - x0, 0]);
  shot.text = [Math.min(...need.map(([x, r]) => x - r)), Math.max(...need.map(([x, r]) => x + r))].map((v) => x0 + v / 2);
  shot.seen = null;
  fit();
  const me = shot;
  if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (shot === me) fit(); }); // 글꼴이 늦게 오면 글의 크기가 달라진다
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

/** 한 칸: 그림이 들어오고, 소리와 흔들림이 터지고, 글이 찍힌 뒤 누르면 넘어간다.
 *  hit: 움직이는 칸에서 몇 번째 동작 그림(0부터)에 sound2, 번쩍임, 흔들림을 맞출지 */
export const beat = (p, k, o = {}) => talk(o, () => speak(o.say), async () => {
  const burst = () => { if (o.flash) flash(o.flash === 'red'); if (o.shake) again(stage, 'shake'); };
  let struck = false;
  show(p, k, o, (i) => { if (i === 0) struck = false; if (o.hit && !struck && i >= o.hit) { struck = true; if (o.sound2) play(o.sound2); burst(); } });
  play(o.sound ?? 'swish');
  if (!o.hit) burst();
  if (o.alert) alertBy(o.alert);
  await wait(o.from === 'slam' || !o.from ? 260 : 380);
  if (o.sound2 && !o.hit) play(o.sound2);
});

/** 그림으로 고르는 보기 */
function doorway(doors, names, take) {
  clear();
  const row = make('div', 'doors');
  doors.forEach(([dp, dk], i) => {
    const b = make('button', 'door'), leaf = make('div', 'leafin'), img = new Image();
    img.src = imageOf(dp, dk); img.alt = '';
    leaf.append(img); b.append(leaf, make('div', 'tint'), make('span', '', `${'ABC'[i]}. ${names[i]}`));
    b.rect = PANELS[dp][dk]; b.onclick = () => take(i);
    row.append(b);
  });
  stage.append(row); fit();
}
Object.assign(screen, {
  clear, doors: doorway, view: () => shot?.view ?? null,
  back(v) { if (!shot && v && PANELS[v[0]]?.[v[1]]) show(v[0], v[1], { tint: v[2] }); },
});

/* ---------- 놀이에 쓰는 그림 ---------- */
export const pic = (src) => { const i = new Image(); i.dataset.src = src; return i; };
/** 미니게임에 쓸 그림을 그때 받는다. 못 받아도 놀이는 이어진다. */
export const ready = (...imgs) => Promise.all(imgs.map((i) => { i.src ||= i.dataset.src; return i.decode().catch(() => {}); }));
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

/** 앞으로 나올 쪽의 그림을 나오는 차례로 두 장씩 미리 받는다. 장이 바뀌면 앞 장의 것은 그만 받는다. */
let queue = [];
export function preload(pages) {
  const mine = queue = imagesOf(pages);
  if (!calm.matches) warm(pages);
  const next = () => { if (mine !== queue || !mine.length) return; const i = new Image(); i.fetchPriority = 'low'; i.onload = i.onerror = next; i.src = mine.shift(); };
  next(); next();
}
