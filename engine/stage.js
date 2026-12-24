// 종이 인형극의 무대. 겹쳐 세운 종이, 그림자, 관절 인형, 종이 말풍선, 손잡이를 그린다.
// 인물, 소품, 장소는 책(books/)이 kit.js로 건네준다. 저장과 소리와 갈림길은 core.js에 있다.
import { run, stage, ui, make, clamp, loop, play, calm, wait, talk, typing, press, flash, alertBy, set, replay } from './core.js';
import { PART, POSE } from './poses.js';
import { alive, needs } from './life.js';
import { book } from './book.js';

const { RIG, WEAR, SKULL, FACE } = book.cast, { LIFE, CROWD, ACT, STRIDE, FLOAT, HANG, SMOKE } = book.scenery, PAD = { ...book.pads };

const INK = '#14120e', PAPER = '#faf7ee', EDGE = '#a89a7d', BEAM = '#ffe95c', FONT = '"Gothic A1", "Apple SD Gothic Neo", sans-serif', HEAD = '"Black Han Sans", "Apple SD Gothic Neo", sans-serif';
export const COLOR = { INK, PAPER, EDGE, BEAM };
const RAD = Math.PI / 180, FLOOR = 1000, SIZE = 0.54;
export const mix = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp(x, 0, 1); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/** 손끝에 오는 떨림. 안드로이드에서만 된다. */
export const buzz = (ms) => { if (!set.muted) navigator.vibrate?.(ms); };

export const cv = make('canvas', 'theatre');
cv.setAttribute('role', 'img');
const g = cv.getContext('2d'), art = {};

/* ---------- 자리: 가로 1000. 깊이 z가 클수록 앞에 있는 종이라 시점을 따라 더 많이 움직인다 ---------- */
let W = 1, H = 1, S = 1, OX = 0, OY = 0, dpr = 1, aim = null;
export const cam = { x: 0, y: 0, tx: 0, ty: 0, fx: 500, fy: 620, k: 1, to: [500, 620, 1] };
function fit() {
  W = stage.clientWidth || 1; H = stage.clientHeight || 1; dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  const s = Math.min(W / 1000, H / 1235), first = !aim || calm.matches;
  aim = [s, (W - 1000 * s) / 2, (H - 1235 * s) * 0.72]; // 선택지가 나와 무대가 좁아져도 부드럽게 옮겨 간다
  if (first) [S, OX, OY] = aim;
  render();
}
export const at = (x, y, z) => { const p = 1 + z * 0.00042; return [500 + (x - 500) * p + cam.x * z * 0.46, 620 + (y - 620) * p + cam.y * z * 0.28, p]; };
const layer = (c, z, f) => { const [a, b, p] = at(0, 0, z); c.save(); c.translate(a, b); c.scale(p, p); f(c); c.restore(); };
/** 무대의 점이 화면(캔버스의 px)에서 어디인지, 그리고 그 반대 */
export const spot = (x, y, z) => { const [a, b] = at(x, y, z); return [OX + (500 + (a - cam.fx) * cam.k) * S, OY + (620 + (b - cam.fy) * cam.k) * S]; };
export const unit = () => S * cam.k;

/* ---------- 종이 한 장에 색을 입힌 것과 그림자. 한 번 만들어 두고 다시 쓴다 ---------- */
const dyed = {};
function dye(n, col, key) {
  return dyed[n + key] ??= (() => {
    const o = make('canvas'), i = art[n]; o.width = i.width; o.height = i.height;
    const x = o.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height);
    return o;
  })();
}
function soft(n) {
  return dyed[`${n}*`] ??= (() => {
    const o = make('canvas'), i = art[n]; o.width = i.width + 60; o.height = i.height + 60;
    const x = o.getContext('2d'); x.shadowColor = 'rgba(20,14,6,.62)'; x.shadowBlur = 14; x.shadowOffsetX = 5000; x.drawImage(i, -4970, 30);
    return o;
  })();
}
const shade = (n) => dye(n, '#1a1206', 'k'), rim = (n) => dye(n, EDGE, 'e');

/* ---------- 관절 인형 ---------- */
const turn = ([a, b], w) => [a * Math.cos(w) - b * Math.sin(w), a * Math.sin(w) + b * Math.cos(w)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const inner = (n) => [art[n].width - 2 * PAD[n], art[n].height - 2 * PAD[n]];
const TEARS = [[10, -190, -0.5], [-20, -120, 0.35], [30, -255, 0.2], [0, -70, -0.15]];
class Doll {
  constructor(who, x) {
    Object.assign(this, { who, rig: RIG[who], face: '', last: '', faceT: 1, k: 90, damp: 14, tears: [], item: null, z: 150, dir: 1, headBack: false, gait: 0, yap: 0, nod: 0, home: x, clock: Math.random() * 6 });
    this.p = { x, size: SIZE, way: 1, look: 1, ...POSE.stand }; this.t = { ...this.p }; this.v = {};
  }
  /** 몸 부품의 그림 이름. 옷을 갈아입으면 몸만 바뀐다 */
  body(b) { return (b === 'head' ? this.who : this.wear || this.who) + PART[b]; }
  dress(w) { this.wear = w; this.rig = { ...RIG[this.who], ...WEAR[w] }; }
  to(t, k = 90, damp = 14) { Object.assign(this.t, t); this.k = k; this.damp = damp; }
  look(f = '') { this.wince = null; if (this.face !== f) { this.last = this.face; this.face = f; this.faceT = 0; } }
  /** 잠깐 짓는 표정. 그사이 표정을 새로 정했으면 건드리지 않는다 */
  flinch(f, ms) { this.look(f); const mine = this.wince = {}; setTimeout(() => { if (this.wince === mine) this.look(''); }, ms); }
  copy() { const { p, t, v, tears } = this; return Object.assign(Object.create(Doll.prototype), this, { p: { ...p }, t: { ...t }, v: { ...v }, tears: tears.map((r) => ({ ...r })) }); }
  /** 아직 갈 곳으로 가는 중인가 */
  get going() { return this.gone || this.got || this.shed || Math.abs(this.t.x - this.p.x) > 4 || this.gait > 0.02; }
  /** 물건을 새로 든다. from: 물건이 있던 자리(다른 이의 손, 놓인 자리). 없으면 품에서 꺼낸다 */
  take(name, from) { this.has = name; this.item = ITEM[name]; this.shed = null; this.got = calm.matches ? null : { u: 0, from }; }
  /** 물건을 놓는다. away: 남에게 가지 않고 품에 넣는다 */
  leave(away) { this.shed = away && !calm.matches && this.item ? { u: 0, item: this.item, name: this.has } : null; this.has = this.item = this.got = null; }
  step(dt) {
    if (this.got && (this.got.u += dt / (this.got.from ? 0.45 : 0.28)) >= 1) this.got = null;
    if (this.shed && (this.shed.u += dt / 0.28) >= 1) this.shed = null;
    this.clock += dt * (this.going ? 1 : stir);
    // 말하는 이는 고개를 까딱이고, 듣는 이는 말이 끝나면 한 번 끄덕이거나 큰 소리에 움찔한다
    const mine = bubble?.who === this.who, heard = bubble?.end && !mine ? clamp((bubble.t - bubble.end) / 0.55, 0, 1) : 0;
    this.yap += ((mine && !bubble.end ? 1 : 0) - this.yap) * Math.min(1, dt * 9);
    this.nod = calm.matches ? 0 : this.yap * (Math.sin(now * 11) * 2.6 + 2) + Math.sin(heard * Math.PI) * (bubble?.loud ? -8 : 7);
    this.t.way = this.dir * this.rig.d; this.t.look = this.headBack ? -1 : 1;
    const far = this.t.x - this.p.x, stride = this.pace && Math.abs(far) > this.pace * dt; // pace: 한결같은 빠르기로 걷거나 달린다
    if (stride) { this.v.x = Math.sign(far) * this.pace; this.p.x += this.v.x * dt; } else if (this.pace) { this.p.x = this.t.x; this.v.x = this.pace = 0; } // 다 왔으면 그 자리에 선다
    this.gait += (clamp(Math.max(Math.abs(this.v.x ?? 0) / 500, this.trot ?? 0), 0, 1) - this.gait) * Math.min(1, dt * 14); // 걸음은 서서히 멎는다
    const { p, t, v } = this;
    for (const q in t) {
      if (q === 'x' && stride) continue;
      const [k, d] = q === 'way' || q === 'look' ? [150, 21] : q === 'x' ? [Math.min(this.k, 60), this.k > 60 ? this.damp : 14] : [this.k, this.damp];
      v[q] = (v[q] ?? 0) + ((t[q] - p[q]) * k - (v[q] ?? 0) * d) * dt; p[q] += v[q] * dt;
    }
    this.faceT = Math.min(1, this.faceT + dt * 5);
    for (const r of this.tears) if (r.taped) r.tape = Math.min(1, r.tape + dt * 4);
  }
  vec(b, a, q) { const [w, h] = inner(this.body(b)), z = (this.rig[b][0] * this.s) / 0.75; return [(q[0] - a[0]) * w * z, (q[1] - a[1]) * h * z]; }
  /** 부품 자리를 셈한다. 그림자와 본 그림이 같은 자리를 쓴다. */
  lay() {
    const { p, rig: r } = this, d = r.d, s = this.s = p.size * r.k, L = [], walk = calm.matches ? 0 : this.gait * (p.lift < 20 ? 1 : 0);
    const leg = Math.sin(this.clock * (this.pose === 'run' ? 15 : 11)) * (this.pose === 'run' ? 52 : 26) * walk, l1 = p.l1 + leg, m1 = p.m1 - leg, lean = p.lean + (calm.matches ? 0 : Math.sin(this.clock * 2.1) * 0.9);
    const reach = (a, b) => turn(this.vec('th', r.th[1], r.th[2]), -d * a * RAD)[1] + turn(this.vec('sh', r.sh[1], r.sh[2]), -d * (a + b) * RAD)[1];
    const up = Math.max(40, reach(l1, p.l2), reach(m1, p.m2)), flat = Math.min(1, Math.abs(p.rot) / 90);
    const hip = [p.x, FLOOR - mix(up, 62, flat) - p.lift], T = d * lean * RAD;
    const sho = add(hip, turn(this.vec('torso', r.torso[1], r.torso[3]), T)), neck = add(hip, turn(this.vec('torso', r.torso[1], r.torso[2]), T));
    const limb = (b1, b2, a, b, j, z, back) => {
      const q = -d * a * RAD, q2 = -d * (a + b) * RAD, e = add(j, turn(this.vec(b1, r[b1][1], r[b1][2]), q));
      const one = { b: b1, q, at: j, z, back }, two = { b: b2, q: q2, at: e, z: z + (b1 === 'ua' ? 7 : -3), back };
      if (b1 === 'ua' && !back) { this.hand = add(e, turn(this.vec('fa', r.fa[1], r.fa[2]), q2)); this.wrist = q2; }
      L.push(...(b1 === 'th' ? [two, one] : [one, two]));
    };
    limb('ua', 'fa', p.b1, p.b2, [sho[0] + d * 34 * s, sho[1]], -24, true);
    limb('th', 'sh', m1, p.m2, [hip[0] + d * 14 * s, hip[1]], -16, true);
    L.push({ b: 'head', q: d * (p.head + this.nod + lean * 0.6) * RAD, at: neck, z: -4 });
    limb('th', 'sh', l1, p.l2, [hip[0] - d * 10 * s, hip[1]], -2, false);
    L.push({ b: 'torso', q: T, at: hip, z: 8 });
    limb('ua', 'fa', p.f1, p.f2, sho, 20, false);
    this.hip = hip; this.parts = L;
    this.fist = this.world(this.hand);
    const tall = inner(`${this.who}0`)[1] * r.head[0] * s / 0.75, q = d * (p.head + lean * 0.6) * RAD;
    this.crown = this.world(add(neck, turn([0, -tall * 0.92], q))); this.mouth = this.world(add(neck, turn([d * tall * 0.42 * Math.sign(p.look || 1), -tall * 0.3], q)));
    this.wide = tall * 0.62;
  }
  /** 뒤집기와 눕히기를 거친 자리 */
  world(pt) { const a = this.p.rot * this.rig.d * RAD, q = add(this.hip, turn([pt[0] - this.hip[0], pt[1] - this.hip[1]], a)); return [this.p.x + (q[0] - this.p.x) * this.p.way, q[1]]; }
  frame(c) {
    const { p, hip } = this, w = Math.abs(p.way) < 0.05 ? 0.05 : p.way;
    c.translate(p.x, 0); c.scale(w, 1); c.translate(-p.x, 0);
    if (p.rot) { c.translate(...hip); c.rotate(p.rot * this.rig.d * RAD); c.translate(-hip[0], -hip[1]); }
  }
  name(e) { return e.b === 'head' ? `${this.who}0${(FACE[this.who][this.faceT < 0.5 ? this.last : this.face]) ?? ''}` : this.body(e.b); }
  put(c, e, mode) {
    const n = this.name(e), r = this.rig[e.b], m = PAD[n], [w, h] = inner(n), head = e.b === 'head';
    const z = (r[0] * this.s) / 0.75 * (head ? inner(`${this.who}0`)[1] / h : 1), px = -(r[1][0] * w + m), py = -(r[1][1] * h + m);
    let flip = 1;
    if (head) { flip = Math.max(0.04, Math.abs(1 - 2 * ease(this.faceT))) * (this.p.look || 0.04); }
    c.save(); c.translate(...e.at); c.rotate(e.q); c.scale(z * flip, z);
    if (mode === 'soft') c.drawImage(soft(n), px - 30, py - 30);
    else c.drawImage(mode === 'flat' ? shade(n) : mode === 'edge' ? rim(n) : e.back ? dye(n, 'rgba(40,30,15,.2)', 's') : art[n], px, py);
    c.restore();
  }
  flat(c) { c.save(); this.frame(c); for (const e of this.parts) this.put(c, e, 'flat'); c.restore(); }
  draw(x) {
    const framed = (c, dx, dy, f) => { c.save(); c.translate(dx, dy); this.frame(c); f(c); c.restore(); };
    for (const e of this.parts) {
      const z = this.z + e.z * 1.6;
      layer(x, z, (c) => {
        framed(c, 9 + e.z * 0.12, 13 + e.z * 0.12, () => this.put(c, e, 'soft'));
        framed(c, 1.5 - cam.x * 5, 3.5, () => this.put(c, e, 'edge'));
        framed(c, 0, 0, () => { this.put(c, e); if (e.b === 'torso') this.tears.forEach((t, i) => tear(c, e, this.s, TEARS[i % TEARS.length], t.tape)); });
      });
      if ((this.item || this.shed) && e.b === 'fa' && !e.back) layer(x, z + 4, (c) => { c.save(); this.carry(c); c.restore(); });
    }
  }
}
/** 손에 든 물건. 건네받는 동안은 상대의 손에서 내 손까지 날아오고, 넣고 꺼낼 때는 품과 손 사이를 오간다 */
Doll.prototype.carry = function (c) {
  const { got, shed, fist: [x, y] } = this, bosom = [this.p.x, this.hip[1] - 150 * this.s], u = ease(got ? got.u : shed ? 1 - shed.u : 1);
  const [a, b] = got?.from ?? (HELD.has(this.has ?? shed?.name) ? [x, y] : bosom), k = got?.from ? 1 : 0.3 + 0.7 * u;
  c.translate(mix(a, x, u), mix(b, y, u) - (got?.from ? Math.sin(u * Math.PI) * 50 : 0)); c.scale(k, k); (this.item ?? shed.item)(c, this);
};
function tear(c, e, s, [x, y, a], tape) {
  c.save(); c.translate(...e.at); c.rotate(e.q); c.translate(x * s, y * s); c.rotate(a); c.lineJoin = 'miter';
  for (const [w, q] of [[13, INK], [7, PAPER]]) { c.beginPath(); c.moveTo(2, -58); for (let k = 1; k < 8; k++) c.lineTo(k % 2 ? -9 : 8, -58 + k * 16.5); c.lineWidth = w; c.strokeStyle = q; c.stroke(); }
  c.globalAlpha = clamp(tape, 0, 1); c.fillStyle = 'rgba(255,226,120,.86)'; c.strokeStyle = 'rgba(150,110,30,.5)'; c.lineWidth = 1.5; c.beginPath();
  for (let k = 0; k < 5; k++) c.lineTo(k % 2 ? -58 : -64, -15 + k * 7.5);
  for (let k = 0; k < 5; k++) c.lineTo(k % 2 ? 58 : 64, 15 - k * 7.5);
  c.closePath(); c.fill(); c.stroke(); c.restore();
}

/* ---------- 한 장짜리 종이: 구경꾼, 가구, 물건 ---------- */
class Card {
  constructor(o) { Object.assign(this, { x: 500, y: FLOOR - 10, k: 1, z: 60, flip: 1, up: 0, rot: 0, dx: 0, dy: 0, hop: 0, speed: 7, to: {}, clock: Math.random() * 6, seed: Math.random() * 6 }, o); }
  step(dt) {
    for (const q in this.to) {
      const far = this.to[q] - this[q], least = q === 'x' || q === 'y' ? 30 * dt : 0; // 느린 것도 끝에서 기어가지 않고 다다른다
      this[q] += Math.sign(far) * Math.min(Math.abs(far), Math.max(least, Math.abs(far) * Math.min(1, dt * this.speed)));
    }
    this.clock += dt * (CROWD[this.img] ? 1 : stir); this.up = clamp(this.up + (this.gone ? -dt : dt) * 2.6, 0, 1);
  }
  copy() { return Object.assign(Object.create(Card.prototype), this, { to: { ...this.to } }); }
  get going() { const { x = this.x, y = this.y } = this.to; return this.gone || this.up < 1 || Math.hypot(x - this.x, y - this.y) > 0.5; }
  /** 지금 보일 그림. 군중은 늘, 이름 있는 사람은 장면이 움직이는 동안만 두 동작을 오간다 */
  get pic() {
    const p = calm.matches ? 0 : CROWD[this.img] ?? (stir > 0.05 && ACT[this.img]) ?? 0, q = p || (this.going && STRIDE[this.img]) || 0;
    return q && art[`${this.img}_2`] && Math.floor((now + this.seed) / q) % 2 ? `${this.img}_2` : this.img;
  }
  get top() { return this.y - (art[this.img].height - PAD[this.img]) * this.k; }
  put(c, i, dx = 0, dy = 0) {
    const w = i.width * this.k, h = i.height * this.k, hop = calm.matches ? 0 : Math.abs(Math.sin(this.clock * 9)) * this.hop * (CROWD[this.img] ? 1 : stir);
    const [deg, up] = calm.matches ? [0, 0] : FLOAT[this.img] ?? [0, 0], u = now * 1.3 + this.seed; // 물에 뜨거나 바람을 받는 것
    c.save(); c.translate(this.x + this.dx + dx, this.y + this.dy + dy - hop + up * Math.sin(u * 1.2)); c.rotate(this.rot + deg * RAD * Math.sin(u)); c.scale(this.flip, Math.max(0.001, pop(this.up)));
    c.drawImage(i, -w / 2, -h, w, h); c.restore();
  }
  draw(x) {
    layer(x, this.z, (c) => {
      const pull = Math.hypot(this.dx, this.dy);
      const n = this.pic, w = art[this.img].width * this.k * this.flip, h = art[this.img].height * this.k;
      if (SMOKE[this.img] && !calm.matches && this.up === 1) for (let j = 0; j < 3; j++) { const q = (now / 2.4 + j / 3) % 1; stamp(c, { img: 'puff', x: this.x + SMOKE[this.img][0] * w - 90 * q * Math.sign(w), y: this.y - SMOKE[this.img][1] * h - 130 * q, k: 0.3 + q * 0.7, hold: 'mid', fade: Math.sin(Math.min(1, q * 1.15) * Math.PI) }); }
      c.save(); c.globalAlpha = 0.3; this.put(c, shade(n), 12 + pull * 0.12, 9 + pull * 0.16); c.restore();
      this.put(c, rim(n), 2 - cam.x * 4, 3); this.put(c, art[n]);
      if (this.up === 1) for (const [img, a, b, k, amp, ph] of HANG[this.img] ?? []) stamp(c, { img, x: this.x + a * w, y: this.y - b * h, k: k * this.k, hold: 'top', rot: calm.matches ? 0 : amp * RAD * Math.sin(now * 1.6 + ph) });
    });
  }
}

/** 살아 움직이는 배경의 조각 하나를 그림자, 테두리와 함께 놓는다 */
function stamp(c, { img, x, y, k, rot = 0, lean = 0, flip = 1, hold = 'low', dy = 0, fade = 1, cord }) {
  const i = art[img]; if (!i) return;
  const w = i.width * k, h = i.height * k, top = hold === 'top' ? 0 : hold === 'mid' ? -h / 2 : -h;
  const put = (pic, a, b, al) => { c.save(); c.globalAlpha *= al * fade; c.translate(x + a, y + dy + b); c.rotate(rot); if (lean) c.transform(1, 0, lean, 1, 0, 0); c.scale(flip, 1); c.drawImage(pic, -w / 2, top, w, h); c.restore(); };
  if (cord) { c.save(); c.strokeStyle = 'rgba(60,45,20,.35)'; c.lineWidth = 2; c.beginPath(); for (const s of [-0.2, 0.2]) { c.moveTo(x + s * w, 0); c.lineTo(x + s * w, y + dy); } c.stroke(); c.restore(); } // 구름은 실에 매달려 있다
  put(shade(img), 7, 9, 0.28); put(rim(img), 1.5, 2.5, 1); put(i, 0, 0, 1);
}
/** 벽 바로 앞의 조각들은 벽의 테두리 안에서만 보인다 */
function lively(list) {
  for (const o of list) layer(g, o.z, (c) => { c.beginPath(); c.rect(...(o.clip ?? [48, 48, 904, 868])); c.clip(); stamp(c, o); });
}

/* ---------- 지금 무대에 있는 것 ---------- */
export const dolls = new Map(), cards = new Map();
/** 놀이가 덧그리는 것. 되돌려준 함수를 부르면 걷는다. */
const overs = new Set();
export const over = (f) => { cut(); overs.add(f); return () => overs.delete(f); };
let place = null, light = '', open = 0, goal = 0, puffs = [], quake = 0, now = 0, bubble = null, beam = false, close = null;
const LIGHT = { dusk: ['#cfe3d9', '#86a69f'], riot: ['#ffe9d2', '#ef8a5f'], lamp: ['#fff6cf', '#a8976f'], night: ['#c3d6ec', '#7d97b8'], day: ['#fff', '#f1ead8'] };

export function burst(x, y, txt, r = 110) {
  puffs.push({ x, y, txt, r, t: 0, a: (Math.random() - 0.5) * 0.5 });
  if (r) for (let i = 0; i < 14; i++) puffs.push({ x, y, bit: true, t: 0, vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 700 - 80, w: 10 + Math.random() * 18, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, c: i % 3 ? PAPER : BEAM });
}
export function shake(n = 1) { if (!calm.matches) quake = n; buzz(n * 60); }

/** 인형 하나에게 시킨다. x, pose, face, dir(1 오른쪽, -1 왼쪽), back(고개만 뒤로), item, via(물건을 집는 자리 [x, y]), z, from(나오는 쪽), out(들어가는 쪽), fast, lift, at(바로 그 자리에) */
/** 이사무의 몸에는 지금까지 입은 상처만큼 테이프가 붙어 있다. */
function mend() { const d = dolls.get(book.hero); if (d) d.tears = Array.from({ length: run.wound }, (_, i) => d.tears[i] ?? { tape: 0 }).map((t) => Object.assign(t, { taped: true })); }
function direct(who, o) {
  if (o === null) { dolls.delete(who); return; }
  let d = dolls.get(who);
  if (!d) {
    d = new Doll(who, o.from === 'left' ? -300 : o.from === 'right' ? 1300 : o.x ?? 500); dolls.set(who, d);
    d.dir = o.dir ?? RIG[who].d; d.p.way = d.dir * d.rig.d;
    if (!o.from) { Object.assign(d.p, POSE[o.pose ?? 'stand'], { lift: o.lift ?? 0 }); }
  }
  if ('wear' in o) d.dress(o.wear);
  if (o.pose) { d.pose = o.pose; d.to({ ...POSE[o.pose], lift: o.lift ?? POSE[o.pose].lift }, o.fast ? 240 : 90, o.fast ? 18 : 14); }
  if (o.x != null) { d.t.x = o.x; d.pace = 0; }
  if (o.pace) d.pace = o.pace;
  if (o.outside) d.outside = true; // 창밖에 있는 사람: 놀이가 창 안에만 그린다
  if (o.size) d.t.size = o.size;
  if (o.out) { d.t.x = o.out === 'left' ? -320 : 1320; d.dir = o.out === 'left' ? -1 : 1; d.gone = true; }
  if (o.dir) d.dir = o.dir;
  if (o.z != null) d.z = o.z;
  if ('back' in o) d.headBack = o.back;
  if ('face' in o) d.look(o.face);
}
function lay(key, o) {
  if (o === null) { const c = cards.get(key); if (c) c.gone = true; return; }
  const c = cards.get(key);
  if (c && !c.gone) { const { x, y, k, rot, ...now } = o; Object.assign(c, now); for (const [q, v] of Object.entries({ x, y, k, rot })) if (v != null) c.to[q] = v; } else cards.set(key, new Card({ img: key.replace(/_.*/, ''), ...o })); // 'men_2'처럼 같은 그림을 여러 번 세울 수 있다
}
const NAMES = Object.keys(RIG);
/** 중요한 물건을 무대 한가운데 크게 매달아 보여 준다. n: 그림 이름, 또는 [그림 이름, 이름표]. null이면 걷는다 */
function reveal(n) {
  if (n) { const [img, name] = [n].flat(); close = { img: art[`${img}_l`] ? `${img}_l` : img, name, a: calm.matches ? 1 : 0 }; } else if (close) { if (calm.matches) close = null; else close.out = true; }
}
/** 인형, 종이(cards), 시점(view), 빛(light), 서치라이트(beam), 크게 보여 줄 물건(show)을 바꾼다 */
export function change(o) { flush(); if (take?.open) take.steps.push({ act: () => apply(o) }); else cut(); apply({ show: null, ...o }); }
function apply(o, still) {
  idle = 0;
  const had = new Map([...dolls].map(([n, d]) => [n, d.has])), lying = [...cards].filter(([, c]) => !c.gone);
  if (o.light) light = o.light;
  if ('show' in o) reveal(o.show);
  if ('beam' in o) beam = o.beam;
  for (const n of NAMES) if (n in o) direct(n, still && o[n] ? { size: SIZE, back: false, ...o[n] } : o[n]); // 새 장면이면 앞 장면의 크기와 고갯짓을 물려받지 않는다
  for (const [k, v] of Object.entries(o.cards ?? {})) lay(k, v); if (o.view !== undefined) cam.to = o.view ?? [500, 620, 1];
  hand(o, had, lying, still);
}
/** 들고 있는 물건을 바꾼다. 누구에게서 누구에게 갔는지 스스로 찾아 물건이 오가는 것을 보여 준다. still이면 처음부터 들고 있다 */
function hand(o, had, lying, still) {
  const moved = NAMES.filter((n) => o[n] && 'item' in o[n] && dolls.has(n) && (o[n].item ?? null) !== (dolls.get(n).has ?? null)), wants = new Set(moved.map((n) => o[n].item));
  for (const n of moved) {
    const d = dolls.get(n), name = o[n].item, old = d.has;
    if (old && !name) { // 내려놓았으면 그 종이가 손에서 떠난다
      const put = Object.entries(o.cards ?? {}).find(([k, v]) => v && cards.get(k)?.img === old && !lying.some(([q]) => q === k)), c = put && cards.get(put[0]);
      if (c && !put[1].to && d.fist && !still && !calm.matches) { const { x, y } = c; Object.assign(c, { x: d.fist[0], y: d.fist[1] + (art[old].height * c.k) / 2, up: 1, to: { x, y, ...c.to } }); }
      d.leave(!still && !c && !wants.has(old));
    } else if (name) {
      if (still || !d.parts) { Object.assign(d, { has: name, item: ITEM[name], got: null, shed: null }); continue; }
      const giver = [...had].filter(([q, h]) => q !== n && h === name && dolls.get(q)?.fist).sort(([a], [b]) => moved.includes(b) - moved.includes(a))[0], at = lying.find(([, c]) => c.img === name && c.gone);
      d.take(name, o[n].via ?? (giver ? [...dolls.get(giver[0]).fist] : at && [at[1].x, at[1].top + (at[1].y - at[1].top) / 2]));
      if (at && !giver) cards.delete(at[0]);
    }
  }
}

/* ---------- 다시 보기: 한 마디의 처음 모습을 적어 두었다가 같은 동작을 다시 시킨다 ---------- */
const HOLD = 1.4; // 마지막 동작을 시킨 뒤 이만큼(초)은 살아 움직인다
let stir = 1, idle = 0, drift = 0;
/** 지금 마디. from: 처음 모습, steps: 시킨 차례 { act, fx, gap(다음까지 ms) }, open: 아직 동작이 더 올 수 있다 */
let take = null, rerun = null, knob = null;
const save = () => ({ dolls: [...dolls].map(([k, d]) => [k, d.copy()]), cards: [...cards].map(([k, c]) => [k, c.copy()]), light, beam, view: cam.to, close: close && !close.out ? { ...close } : null });
function begin() { flush(); take = { from: save(), steps: [], open: true }; }
function step(act, fx, gap = 0) { take.steps.push({ act, fx, gap }); act(); fx?.(); }
/** 놀이가 시작되면 지난 마디는 다시 볼 수 없다 */
function cut() { flush(); take = null; }
/** 다시 보는 도중에 이야기가 넘어가면 남은 동작을 한꺼번에 마쳐 같은 모습에서 잇는다 */
function flush() { if (!rerun) return; const { rest } = rerun; rerun = null; for (const s of rest) s.act(); }
async function again() {
  flush();
  const { from } = take, mine = rerun = { rest: [...take.steps] };
  dolls.clear(); cards.clear();
  for (const [k, d] of from.dolls) dolls.set(k, d.copy()); for (const [k, c] of from.cards) cards.set(k, c.copy());
  ({ light, beam } = from); close = from.close && { ...from.close }; cam.to = from.view; idle = 0;
  await wait(180);
  while (rerun === mine && mine.rest.length) { const s = mine.rest.shift(); s.act(); s.fx?.(); if (s.gap) await wait(s.gap); }
  if (rerun === mine) rerun = null;
}
/** 다 멈춘 뒤에만 무대 바로 옆에 단추를 보인다 */
function offer() {
  const can = !calm.matches && !stir && !rerun && take?.steps.length && !document.querySelector('.card');
  if (can && !knob) { stage.append(knob = replay(again)); knob.style.right = `${Math.max(10, W - OX - 1000 * S - 56)}px`; } else if (!can && knob) { knob.remove(); knob = null; }
}

/** 무대를 바꾼다. 같은 곳이면 사람과 물건만 바꾼다. where: 벽 그림의 이름 */
export async function scene(where, o = {}) {
  if (!cv.isConnected) stage.replaceChildren(cv);
  hush(); ui.replaceChildren(); cut(); idle = 0; reveal(null);
  if (place && where !== place) { goal = 0; play('swish'); await wait(calm.matches ? 0 : 420); }
  const fresh = where !== place;
  if (fresh) open = calm.matches ? 1 : 0;
  place = where; light = o.light ?? 'dusk'; beam = false; goal = 1;
  const keepers = new Set(Object.keys(o)), kept = new Set(Object.keys(o.cards ?? {}));
  for (const [who, d] of dolls) if (fresh || !keepers.has(who)) { if (fresh) dolls.delete(who); else { d.t.x = d.p.x < 500 ? -320 : 1320; d.dir = d.p.x < 500 ? -1 : 1; d.gone = true; } }
  for (const [k, c] of cards) if (fresh || !kept.has(k)) { if (fresh) cards.delete(k); else c.gone = true; }
  for (const who of keepers) if (dolls.get(who)?.gone) dolls.get(who).gone = false;
  cam.to = o.view ?? [500, 620, 1];
  begin(); step(() => { apply(o, true); mend(); }, null, fresh ? 620 : 0);
  if (fresh) { play('swish'); await wait(calm.matches ? 60 : 620); }
}

/** 한 마디: 인형이 움직이고, 소리와 흔들림이 터지고, 글이 찍힌 뒤 누르면 넘어간다.
 *  show: 크게 보여 줄 물건. 이 마디가 끝나면 걷는다. stay이면 다음 마디까지 둔다.
 *  say: [[누가, 글, 'shout'], ...]. 누가: 인형 이름, 종이 이름, 또는 [x, y]. hit: 이만큼(ms) 뒤에 then의 동작과 sound2, 흔들림, 터짐이 나온다. then에 다시 hit과 then을 적으면 동작이 이어진다. */
export const cue = (o) => talk(o, () => speak(o.say), async () => {
  if (!take?.open) begin();
  step(() => { apply({ show: null, ...o }); mend(); }, () => play(o.sound ?? 'swish'), o.hit);
  if (o.alert) alertBy(o.alert);
  for (let s = o; s; s = s.then?.hit ? s.then : null) { // then이 또 hit과 then을 가지면 박자가 이어진다
    const { sound2, shake: jolt, flash: lit, pop: bang, then } = s;
    if (s.hit) await wait(s.hit);
    step(() => { if (then) apply(then); }, () => {
      if (sound2) play(sound2);
      if (jolt) shake(jolt === true ? 1 : jolt);
      if (lit) flash(lit === 'red');
      if (bang) burst(...bang);
    }, then?.hit ?? (close || then?.show ? 1800 : 0));
  }
  await wait(o.say ? 420 : 300);
}).finally(() => { hush(); if (close && !o.stay && take) { flush(); step(() => reveal(null)); } if (take) take.open = false; });
export function hush() { bubble = null; }

/* ---------- 종이 말풍선: 실 두 가닥에 매달려 내려온다 ---------- */
async function speak(list) {
  let said;
  for (const [i, [who, text, tone]] of list.entries()) {
    const lines = text.split('\n');
    bubble = { who, lines, loud: tone === 'shout', shown: 0, t: 0 };
    document.getElementById('say').textContent = text;
    if (dolls.has(who)) play('tick');
    said = await typing(text.length, (n) => { bubble.shown = n; }); bubble.end = bubble.t || 0.01;
    if (i < list.length - 1) { // 이어지는 말이 있으면 그 사이에도 '계속'을 보여 준다
      const next = document.querySelector('.foot > .next'); next.classList.remove('veil');
      await (said.hurry ? press() : said.skip); next.classList.add('veil');
    }
  }
  return said;
}
/** 말풍선의 크기와 자리. 무대 위쪽의 빈 곳에 놓고, 말하는 이의 머리를 가리지 않는다. 내려오는 동안은 인형도 자세를 바꾸는 중이라 계속 다시 잰다. */
function measure(c, b) {
  const U = unit(), size = clamp(15.5 / S, 36, 76) / cam.k, [x0, y0] = [cam.fx - (500 + OX / S) / cam.k, cam.fy - (620 + OY / S) / cam.k], x1 = x0 + W / U, y1 = y0 + H / U;
  c.font = `${b.loud ? 900 : 700} ${size * (b.loud ? 1.1 : 1)}px ${FONT}`;
  const step = size * (b.loud ? 1.5 : 1.4), w = Math.max(...b.lines.map((l) => c.measureText(l).width)) + size * (b.loud ? 2.6 : 1.9), h = b.lines.length * step + size * (b.loud ? 1.9 : 1.2);
  const heads = [...dolls.values()].filter((d) => d.parts).map((d) => { const [x, y] = at(...d.crown, d.z); return { d, who: d.who, x, y, r: d.wide, to: x + d.t.x - d.p.x }; });
  for (const [who, o] of cards) { const q = SKULL[o.img]; if (!q || o.gone) continue; const { x: X = o.x, y: Y = o.y, k = o.k } = o.to, h = art[o.img].height * k, [x, y] = at(X + q[0] * art[o.img].width * k * o.flip, Y - h * (1 - q[1]), o.z); heads.push({ who, x, y, r: h * q[2] * 0.62, to: x }); }
  if (close) heads.push({ who: '*', x: 500, y: 330, r: 340, to: 500 });
  const d = dolls.get(b.who), card = cards.get(b.who);
  let tip, from;
  if (d?.parts) { tip = at(...d.mouth, d.z); from = heads.find((q) => q.d === d); } else if (card && SKULL[card.img]) { from = heads.find((q) => q.who === b.who) ?? { x: card.x, y: card.top, r: 60 }; tip = [from.x, from.y + from.r * 0.9]; } else { const q = card ? [card.x, card.top + 40, card.z] : [...b.who, 200]; tip = at(...q); from = { x: tip[0], y: tip[1], r: 60 }; }
  // 자리는 0.4초에 굳는다. 말하는 동안 누가 움직여 얼굴이 가려지면 새 자리로 미끄러지듯 옮긴다
  const fixed = b.t > 0.4 && b.spot?.of === `${W}x${H}` ? b.spot : null, due = fixed && b.t > (b.look ?? 0) && hides(fixed, w, h, heads), was = due && { x: fixed.x, y: fixed.y };
  if (fixed && !due) { const u = b.was && !calm.matches ? ease((b.t - b.moved) / 0.35) : 1; return { x: mix(b.was?.x ?? fixed.x, fixed.x, u), y: mix(b.was?.y ?? fixed.y, fixed.y, u), w, h, tip, step, size, y0, y1, x0, x1, heads }; }
  if (due) Object.assign(b, { was, moved: b.t, look: b.t + 0.6 });
  const { x, y } = due && !calm.matches ? (seat(), was) : seat();
  function seat() { return (b.spot = { of: `${W}x${H}`, ...settle({ w, h, from, heads, x0: x0 + 14 / U, x1: x1 - 14 / U, y0: y0 + 14 / U, y1 }) }); }
  return { x, y, w, h, tip, step, size, y0, y1, x0, x1, heads };
}
/** 이 자리의 말풍선이 누군가의 눈과 입을 가리는가 */
const hides = (s, w, h, heads) => heads.some((q) => q.who !== '*' && Math.abs(q.x - s.x) - w / 2 < q.r * 0.5 && s.y < q.y + q.r * 1.65 && s.y + h > q.y + q.r * 0.35);
/** 빈자리를 훑어 얼굴을 덜 가리고 말하는 이의 머리 위에 가까운 곳을 고른다. */
function settle({ w, h, from, heads, x0, x1, y0, y1 }) {
  let best = { cost: Infinity };
  const face = heads.map((q) => { const { to } = q; return [to - q.r * 0.8, q.y + q.r * 0.15, to + q.r * 0.8, q.y + q.r * 1.7]; }), fx = from.to ?? from.x;
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 24; j++) {
    const x = mix(x0 + w / 2, Math.max(x0 + w / 2, x1 - w / 2), i / 24), y = mix(y0, Math.max(y0, Math.min(y1 - h, 700)), j / 24);
    let cost = Math.abs(x - fx) * 0.8 + Math.abs(y + h + 50 - from.y) * (y + h > from.y ? 2 : 1);
    for (const [a, b, c, d] of face) cost += (Math.max(0, Math.min(x + w / 2, c) - Math.max(x - w / 2, a)) * Math.max(0, Math.min(y + h, d) - Math.max(y, b))) * 1.2;
    if (cost < best.cost) best = { cost, x, y };
  }
  return best;
}
function drawBubble(c) {
  const b = bubble, q = measure(c, b), { x, y, w, h, tip, step, size } = q, drop = calm.matches ? 1 : pop(b.t / 0.32), sway = calm.matches ? 0 : Math.sin(b.t * 5) * 0.05 * Math.exp(-b.t * 2.2);
  b.box = q;
  c.save(); c.translate(x, q.y0); c.rotate(sway); c.translate(-x, -q.y0 - (1 - drop) * (y + h - q.y0));
  c.strokeStyle = 'rgba(250,247,238,.55)'; c.lineWidth = 3; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * w * 0.3, q.y0 - 40); c.lineTo(x + s * w * 0.3, y + 12); } c.stroke();
  const side = clamp(tip[0], x - w * 0.3, x + w * 0.3), low = tip[1] > y + h, dx = tip[0] - side, dy = tip[1] - (y + h), far = Math.hypot(dx, dy) || 1, len = Math.min(far * 0.62, 120);
  const shape = (o) => {
    c.beginPath();
    if (b.loud) { const n = 22; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, k = i % 2 ? 0.92 : 1.1 + (i % 4 ? 0.06 : 0); c.lineTo(x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55 * (w / 2 + o) * k, y + h / 2 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.55 * (h / 2 + o) * k); } c.closePath(); } else c.roundRect(x - w / 2 - o, y - o, w + 2 * o, h + 2 * o, Math.min(size * 1.1, h / 2) + o);
    if (low) { c.moveTo(side - 20 - o, y + h - 8); c.lineTo(side + (dx / far) * (len + o * 2), y + h + (dy / far) * (len + o * 2)); c.lineTo(side + 20 + o, y + h - 8); } else { const s = Math.sign(tip[0] - x) || 1, X = x + (s * w) / 2, Y = clamp(tip[1], y + h * 0.3, y + h * 0.75); c.moveTo(X - s * 8, Y - 18 - o); c.lineTo(X + s * (34 + o), Y + 8); c.lineTo(X - s * 8, Y + 18 + o); }
  };
  c.save(); c.translate(10, 15); c.fillStyle = 'rgba(20,14,6,.34)'; shape(6); c.fill(); c.restore();
  c.save(); c.translate(1.5, 4); c.fillStyle = EDGE; shape(7); c.fill(); c.restore();
  c.fillStyle = PAPER; shape(7); c.fill(); c.fillStyle = INK; shape(0); c.fill(); c.fillStyle = '#fff'; shape(-4.5); c.fill();
  c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; let left = b.shown;
  b.lines.forEach((l, i) => { c.fillText(l.slice(0, Math.max(0, left)), x - c.measureText(l).width / 2, y + h / 2 + (i - (b.lines.length - 1) / 2) * step); left -= l.length + 1; });
  c.restore();
}

/* ---------- 손에 드는 것 ---------- */
export function straw(c, x, y, a, len, black, w = 11) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
  for (const [k, col] of [[w + 9, black ? PAPER : EDGE], [w + 4, INK], [w, black ? '#2a2620' : '#fff6d2']]) { c.lineWidth = k; c.strokeStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke(); }
  c.restore();
}
/** 수화기: 귀에 대고 있는 손에 코드로 그린다 */
const handset = (c, d) => { c.scale(Math.sign(d.p.way * d.rig.d), 1); c.rotate(-0.25); c.lineJoin = 'round'; for (const [w, col] of [[20, PAPER], [13, INK]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(-26, -46); c.lineTo(-8, -46); c.lineTo(-8, 40); c.lineTo(-26, 40); c.stroke(); } };
const held = (n, k, dy = 0) => (c, d) => { const i = art[n]; c.scale(k, k); c.drawImage(rim(n), -i.width / 2 + 3, -i.height / 2 + dy + 6); c.drawImage(i, -i.width / 2, -i.height / 2 + dy); };
/** 손에 드는 것: 이름 → 그리는 함수(c, 인형). 책의 props.js가 적는다 */
export const ITEM = book.props.items({ held, straw, handset });
/** 품에서 꺼내지 않고 그 자리에 생기는 것 */
const HELD = new Set(book.props.worn ?? []);
// 그림 파일이 없는 종이는 책이 알려 준 대로 코드로 그려 둔다
for (const [n, { w, h, pad, draw }] of Object.entries(book.props.drawn({ straw }))) { const o = make('canvas'); o.width = w; o.height = h; draw(o.getContext('2d')); art[n] = o; PAD[n] = pad; }

/* ---------- 그리기 ---------- */
const low = make('canvas'); low.width = 250; low.height = 325;
function cast(z, dx, dy, a) {
  const l = low.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, 250, 325); l.scale(0.25, 0.25);
  for (const d of dolls.values()) if (!d.outside) d.flat(l);
  g.save(); g.globalAlpha = a; layer(g, z, (c) => c.drawImage(low, dx, dy, 1000, 1300)); g.restore();
}
function sheet(p, f) { g.beginPath(); p.forEach((q) => g.lineTo(q[0], q[1])); g.closePath(); g.fillStyle = f; g.fill(); }
const rise = (Y, u, f) => { g.save(); g.translate(0, Y); g.scale(1, Math.max(0.001, u)); g.translate(0, -Y); f(); g.restore(); };
function render() {
  if (!place) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  g.translate(OX + 500 * S, OY + 620 * S); g.scale(S * cam.k, S * cam.k); g.translate(-cam.fx, -cam.fy);
  if (quake > 0) g.translate(Math.sin(now * 90) * quake * 13, Math.cos(now * 77) * quake * 8);
  const wall = pop(open / 0.6), people = pop((open - 0.45) / 0.5);
  // 펼친 책: 무대 바닥
  const base = [at(28, 905, -30), at(972, 905, -30), at(985, 1075, 520), at(15, 1075, 520)];
  for (let i = 5; i >= 0; i--) sheet(base.map(([a, b], k) => [a + (k % 3 ? 1 : -1) * i * 2.5, b + i * 5 + 6]), i % 2 ? '#d8cfb8' : '#f1ead8');
  const fg = g.createLinearGradient(0, base[0][1], 0, base[2][1]); fg.addColorStop(0, '#d9d0ba'); fg.addColorStop(0.25, '#f3ecdb'); fg.addColorStop(1, '#fbf8ef'); sheet(base, fg);
  g.strokeStyle = 'rgba(60,45,20,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...at(500, 905, -30).slice(0, 2)); g.lineTo(...at(500, 1075, 520).slice(0, 2)); g.stroke();
  // 뒷벽: 종이 한 장이 일어선다
  layer(g, -30, (c) => rise(925, wall, () => { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(52, 62, 924, 868); c.fillStyle = EDGE; c.fillRect(38 - cam.x * 4, 40, 926, 890); c.fillStyle = PAPER; c.fillRect(34, 34, 932, 892); c.drawImage(art[place], 40, 60, 920, 900, 48, 48, 904, 866); }));
  const around = wall > 0.9 ? alive(place, light, now, calm.matches) : [];
  if (around.length) { g.save(); g.globalAlpha = clamp((open - 0.5) * 4, 0, 1); lively(around.filter((o) => o.z < 0)); g.restore(); }
  // 옆 날개: 앞으로 접힌 종이 기둥
  for (const [X, d] of [[36, 1], [964, -1]]) {
    const a = at(X, 40, -28), b = at(X, 926, -28), c = at(X - d * 52, -4, 150), e = at(X - d * 52, 985, 150), fold = (q, r) => r + (q - r) * wall, G = g.createLinearGradient(a[0], 0, c[0], 0);
    G.addColorStop(0, '#8f866f'); G.addColorStop(1, '#efe7d3'); sheet([[a[0], fold(a[1], b[1])], [c[0], fold(c[1], e[1])], e, b], G);
    g.strokeStyle = PAPER; g.lineWidth = 6; g.beginPath(); g.moveTo(c[0], fold(c[1], e[1])); g.lineTo(e[0], e[1]); g.stroke();
  }
  const [bright, dim] = LIGHT[light], lamp = g.createRadialGradient(500, 420, 80, 500, 500, 760); lamp.addColorStop(0, bright); lamp.addColorStop(1, dim);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lamp;
  const top = fy(wall); g.beginPath(); g.moveTo(-60, top); g.lineTo(1060, top); g.lineTo(1110, 1200); g.lineTo(-110, 1200); g.clip(); 
  sheet([[at(34, 34, -30)[0], top], [at(966, 34, -30)[0], top], at(966, 926, -30), base[1], base[2], base[3], base[0], at(34, 926, -30)], lamp); g.restore();
  if (beam && wall > 0.9) { // 벽을 훑는 서치라이트. beam이 숫자이면 그 자리를 비춘다
    const x = beam === true ? 500 + (calm.matches ? 200 : Math.sin(drift * 0.7) * 380) : beam;
    layer(g, -20, (c) => { c.save(); c.beginPath(); c.rect(36, 36, 928, 1000); c.clip(); lightAt(c, x, 640, 170, 220); c.restore(); });
  }
  // 그림자는 벽과 바닥에, 사람과 물건은 뒤에서부터
  if (people > 0.01) {
    for (const d of dolls.values()) d.lay();
    rise(1000, people, () => { cast(-22, 52 - cam.x * 14, 20, 0.36); });
    for (const d of dolls.values()) if (!d.outside && !(d.pose === 'lie' && d.p.lift > 40)) layer(g, d.z + 30, (c) => {
      const q = c.createRadialGradient(d.p.x, 0, 10, d.p.x, 0, 190); q.addColorStop(0, 'rgba(30,20,5,.42)'); q.addColorStop(1, 'rgba(30,20,5,0)');
      c.save(); c.translate(0, 1000); c.scale(1, 0.13); c.fillStyle = q; c.fillRect(d.p.x - 200, -200, 400, 400); c.restore();
    });
    g.save(); g.beginPath(); g.rect(-75, -900, 1150, 2400); g.clip(); // 무대 옆으로 나간 종이는 날개 뒤로 사라진다
    for (const o of [...dolls.values(), ...cards.values(), ...around.filter((q) => q.z >= 0)].sort((a, b) => a.z - b.z)) {
      if (o.hold) { layer(g, o.z, (c) => stamp(c, o)); continue; }
      if (o.outside) continue;
      if (o instanceof Doll) rise(at(500, 1000, o.z)[1], people, () => o.draw(g)); else if (open > 0.5) o.draw(g); }
    g.restore();
  }
  for (const f of overs) { g.save(); f(g); g.restore(); }
  puffs.forEach(drawPuff);
  if (close) drawClose(g);
  if (bubble && open > 0.8) drawBubble(g);
}
/** 둘레를 어둡게 하고, 천장 조명 아래에 물건을 두 가닥 실로 내려 단다 */
function drawClose(c) {
  const i = art[close.img]; if (!i) return;
  const u = ease(close.a), k = Math.min(640 / i.width, 560 / i.height, 2.4), y = 640 - (1 - pop(close.a)) * 1000, w = i.width * k, h = i.height * k;
  c.save(); c.globalAlpha = u; c.fillStyle = 'rgba(12,10,6,.62)'; c.fillRect(-3000, -3000, 7000, 7000);
  const cone = c.createLinearGradient(0, -700, 0, 1010); cone.addColorStop(0, 'rgba(255,244,205,0)'); cone.addColorStop(1, 'rgba(255,244,205,.3)'); // 천장에서 내려오는 조명 한 줄기. 사방으로 퍼지는 빛살은 욱일기로 보이므로 쓰지 않는다
  c.fillStyle = cone; c.beginPath(); c.moveTo(440, -700); c.lineTo(560, -700); c.lineTo(860, 1000); c.ellipse(500, 1000, 360, 60, 0, 0, Math.PI); c.closePath(); c.fill();
  const glow = c.createRadialGradient(500, 640, 60, 500, 640, 470); glow.addColorStop(0, 'rgba(255,246,214,.6)'); glow.addColorStop(1, 'rgba(255,246,214,0)');
  c.fillStyle = glow; c.fillRect(0, 140, 1000, 1000);
  c.restore();
  c.save(); c.strokeStyle = 'rgba(250,247,238,.6)'; c.lineWidth = 3; c.beginPath(); for (const s of [-0.22, 0.22]) { c.moveTo(500 + s * w, y - 1600); c.lineTo(500 + s * w, y - h * 0.3); } c.stroke();
  stamp(c, { img: close.img, x: 500, y, k, hold: 'mid', rot: calm.matches ? 0 : Math.sin(drift * 1.4) * 0.025 });
  if (close.name) { c.font = `${Math.max(50, 18 / S)}px ${HEAD}`; tab(c, 500, y + h / 2 + 50, c.measureText(close.name).width + 60, Math.max(84, 32 / S), close.name, true, Math.max(50, 18 / S)); }
  c.restore();
}
/** 노란 종이 같은 불빛: 오른쪽 위에서 내려와 (x, y)를 비춘다 */
export function lightAt(c, x, y, rx, ry) {
  c.fillStyle = 'rgba(255,233,92,.2)'; c.beginPath(); c.moveTo(1040, -160); c.lineTo(x - rx, y - ry * 0.3); c.lineTo(x + rx, y + ry * 0.4); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,240,140,.42)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0.1, 0, 7); c.fill();
}
const fy = (u) => { const a = at(0, 34, -30)[1], b = at(0, 926, -30)[1]; return b + (a - b) * u; };
function drawPuff(p) {
  layer(g, p.bit ? 320 : 290, (c) => {
    c.save(); c.translate(p.x, p.y); c.rotate(p.a);
    if (p.bit) { c.scale(1, Math.cos(p.a * 2) || 0.1); c.fillStyle = p.c; c.globalAlpha = clamp((1.5 - p.t) * 3, 0, 1); c.fillRect(-p.w / 2, -p.w / 2, p.w, p.w * 0.8); c.restore(); return; }
    const u = Math.max(0.001, pop(p.t / 0.16) * clamp((0.75 - p.t) * 6, 0, 1)); c.scale(u, u);
    const star = (k, col) => { c.beginPath(); for (let i = 0; i < 22; i++) { const q = (i * Math.PI) / 11, m = p.r * k * (i % 2 ? 0.62 : i % 4 ? 1 : 1.25); c.lineTo(Math.cos(q) * m, Math.sin(q) * m); } c.closePath(); c.fillStyle = col; c.fill(); };
    if (p.r) { c.save(); c.translate(12, 16); star(1.14, 'rgba(20,14,6,.35)'); c.restore(); star(1.14, PAPER); star(1, INK); star(0.9, BEAM); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${p.r ? p.r * 0.72 : 90}px ${HEAD}`; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = PAPER; if (!p.r) c.strokeText(p.txt, 0, 0); c.fillStyle = INK; c.fillText(p.txt, 0, 4); c.restore();
  });
}
/** 당기라고 알려 주는 노란 화살표 */
export function arrow(c, x, y, a, size = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(size, size); c.translate(calm.matches ? 0 : (Math.sin(now * 6) * 0.5 + 0.5) * 16, 0); c.beginPath();
  for (const [X, Y] of [[-46, -11], [4, -11], [4, -30], [46, 0], [4, 30], [4, 11], [-46, 11]]) c.lineTo(X, Y);
  c.closePath(); c.fillStyle = BEAM; c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore();
}
/** 글씨가 적힌 종이 손잡이. x, y는 가운데. */
export function tab(c, x, y, w, h, text, on, size = Math.max(34, 14 / S)) {
  c.fillStyle = 'rgba(20,14,6,.3)'; c.fillRect(x - w / 2 + 8, y - h / 2 + 11, w, h); c.fillStyle = EDGE; c.fillRect(x - w / 2 + 1, y - h / 2 + 4, w, h);
  c.fillStyle = on ? BEAM : PAPER; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${size}px ${HEAD}`; c.fillText(text, x, y + 2);
}
export const deep = layer;
export const picture = (n) => art[n];

/* ---------- 손: 놀이가 손잡이를 걸어 둔다. 잡을 것이 없으면 무대를 옆에서 들여다본다 ---------- */
let grip = null, held1 = null;
/** hold: { down(x, y)는 잡았으면 참, move(dx, dy, x, y), up() }. 좌표는 무대의 점이다(깊이 250쯤). */
export function hands(hold) { cut(); grip = hold; return () => { if (grip === hold) { grip = null; if (held1?.game) held1 = null; } }; }
const point = (e) => { const r = cv.getBoundingClientRect(), U = unit(); return [(e.clientX - r.left - OX - 500 * S) / U + cam.fx, (e.clientY - r.top - OY - 620 * S) / U + cam.fy]; };
let moved = false;
cv.addEventListener('pointerdown', (e) => { if (held1) return; const [x, y] = point(e); cv.setPointerCapture?.(e.pointerId); moved = false; held1 = { id: e.pointerId, x, y, cx: cam.tx, cy: cam.ty, game: grip?.down(x, y) ? grip : null }; });
cv.addEventListener('pointermove', (e) => {
  const [x, y] = point(e);
  if (!held1 || e.pointerId !== held1.id) { if (!held1 && e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); cam.tx = -1.5 * ((e.clientX - r.left) / W - 0.5); cam.ty = -((e.clientY - r.top) / H - 0.5); } return; }
  const dx = x - held1.x, dy = y - held1.y;
  if (Math.hypot(dx, dy) * unit() > 10) moved = true;
  if (held1.game) held1.game.move?.(dx, dy, x, y); else { cam.tx = clamp(held1.cx + dx / 260, -1.3, 1.3); cam.ty = clamp(held1.cy + dy / 400, -1, 1); }
});
const lift = (e) => { if (!held1 || e.pointerId !== held1.id) return; const h = held1; held1 = null; if (h.game) h.game.up?.(e.type === 'pointercancel'); else cam.tx = cam.ty = 0; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('click', (e) => { if (moved) e.stopPropagation(); }); // 무대를 끌어 본 것은 '계속'이 아니다
cv.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- 시계 ---------- */
function tick(dt) {
  if (aim) { const q = Math.min(1, dt * 9); S += (aim[0] - S) * q; OX += (aim[1] - OX) * q; OY += (aim[2] - OY) * q; }
  now += dt; idle += dt;
  // 움직임이 다 끝나면 숨, 흔들림, 불빛까지 잦아들어 멈춘다. 놀이를 하는 동안은 멈추지 않는다
  if (close) { close.a = clamp(close.a + (close.out ? -dt * 5 : dt * 2), 0, 1); if (close.out && !close.a) close = null; }
  const busy = grip || overs.size || idle < HOLD || puffs.length || (close && (close.out || close.a < 1)) || [...dolls.values(), ...cards.values()].some((o) => o.going);
  stir = clamp(stir + (busy ? dt * 4 : -dt * 1.6), 0, 1); drift += dt * stir; offer();
  open = clamp(open + (goal ? dt : -dt * 2.6), 0, 1); quake = Math.max(0, quake - dt * 3.2); if (bubble) bubble.t += dt;
  const n = Math.ceil(dt / 0.008);
  for (let i = 0; i < n; i++) for (const d of dolls.values()) d.step(dt / n);
  for (const [k, d] of dolls) if (d.gone && (d.p.x < -290 || d.p.x > 1290)) dolls.delete(k);
  for (const [k, c] of cards) { c.step(dt); if (c.gone && !c.up) cards.delete(k); }
  for (const p of puffs) { p.t += dt; if (p.bit) { p.vy += 1700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.vx *= 0.985; } }
  puffs = puffs.filter((p) => p.t < (p.bit ? 1.5 : 0.75));
  const u = Math.min(1, dt * 6), sway = calm.matches || held1 ? 0 : Math.sin(drift * 0.8) * 0.45, v = calm.matches ? 1 : Math.min(1, dt * 5);
  cam.x += (cam.tx + sway - cam.x) * u; cam.y += (cam.ty - cam.y) * u;
  cam.fx += (cam.to[0] - cam.fx) * v; cam.fy += (cam.to[1] - cam.fy) * v; cam.k += (cam.to[2] - cam.k) * v;
}
/** 이름이 적힌 인형과 종이의 그림을 받는다. 인형은 부품과 표정을 모두 받는다. */
const coming = {}, wants = (who) => [...(LIFE[who] ? needs(who) : []), ...(HANG[who] ?? []).map(([n]) => n), ...(SMOKE[who] ? ['puff'] : [])];
export const stock = (names) => Promise.all(names.split(' ').flatMap((who) => Object.keys(PAD).filter((n) => n === who || n === `${who}_2` || n === `${who}_l` || wants(who).includes(n) || ((RIG[who] || WEAR[who]) && n.startsWith(who) && /^\d/.test(n.slice(who.length)))))
  .map((n) => coming[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => { art[n] = i; ok(); }; i.onerror = () => { delete coming[n]; no(new Error(`${n} 그림을 받지 못했다`)); }; i.src = `${book.art}${n}.webp`; })));
export function raise() {
  stage.replaceChildren(cv); new ResizeObserver(fit).observe(stage); fit();
  loop((dt) => { tick(dt); if (cv.isConnected) render(); return false; });
}
/** 점검 도구가 읽는 지금 무대의 모습 */
export const inspect = () => ({ still: !stir, pose: JSON.stringify([light, beam, cam.to, close && !close.out && close.img, [...dolls].map(([k, d]) => [k, ...['x', 'size', 'lift', 'lean', 'l1', 'f1', 'way', 'rot'].map((q) => +d.p[q].toFixed(1)), d.face, d.wear, d.has ?? '', d.z]).sort(), [...cards].map(([k, c]) => [k, Math.round(c.x), Math.round(c.y), +c.rot.toFixed(1), c.img]).sort()]), place, open, bubble: bubble?.box && { text: bubble.lines.join(' '), who: bubble.who, ...bubble.box, heads: bubble.box.heads.map(({ who, x, y, r }) => ({ who, x, y, r, tall: r / 0.62 })), px: bubble.box.size * unit() }, dolls: [...dolls].map(([k, d]) => [k, Math.round(d.p.x)]) });
