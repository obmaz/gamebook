// 손으로 자르고, 누르고, 오리고, 두드리는 놀이: 톱질, 본뜨기, 열쇠 오리기, 벽 두드리기, 자물쇠 따기, 바르기, 굴 파기
import { run, ui, wait, make, clamp, loop, play, hiss, calm, alertBy, hurt, keys, hint, button, aloud } from '../core.js';
import { at, change, dolls, cards, over, hands, deep, picture, arrow, tab, burst, shake, buzz, COLOR } from '../stage.js';
import { aid, aids, expect, stand, words, fuse, ring, gauge, strip, tally, RED, nabbed, squeeze } from './kit.js';

/** 톱을 옆으로 밀고 당겨 창살을 자른다. 창밖으로 guard가 지나가는 동안에는 멈춰야 한다. grille: 창살 그림, tool: 톱 그림 */
export async function saw({ set, guard, grille, tool, say: given }) {
  const say = words(given, 'start near heard hit', { push: '민다', pull: '당긴다', tool: '톱', cut: '툭' });
  await stand(set);
  const msg = hint(say.start), b1 = aid(say.push, () => stroke(0)), b2 = aid(say.pull, () => stroke(1));
  ui.replaceChildren(msg, aids(b1, b2));
  let v = 0, x = 0, side = 0, near = 0, quiet = 3, foot = 0, held = false, from = 0, sound = 0, bits = 0, push = 0;
  const X = 500, Y = 560;
  const undraw = over((c) => {
    deep(c, 40, () => { c.fillStyle = '#101c33'; c.fillRect(268, 190, 464, 690); c.fillStyle = '#d9e2ef'; c.beginPath(); c.arc(640, 290, 34, 0, 7); c.fill(); });
    const man = dolls.get(guard); if (man?.parts) { const [x0, y0] = at(268, 190, 40), [x1, y1] = at(732, 880, 40); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); man.draw(c); c.restore(); }
    deep(c, 130, () => {
      const g = picture(grille), k = 1.12, w = g.width * k, h = g.height * k;
      c.save(); c.globalAlpha = 0.35; c.drawImage(g, X - w / 2 + 14, 535 - h / 2 + 18, w, h); c.restore(); c.drawImage(g, X - w / 2, 535 - h / 2, w, h);
      const notch = 34 * v; c.fillStyle = COLOR.INK; c.beginPath(); c.moveTo(X - 22, Y - 10); c.lineTo(X - 22 + notch + 8, Y); c.lineTo(X - 22, Y + 10); c.closePath(); c.fill();
    });
    deep(c, 260, () => {
      const s = picture(tool), w = s.width, h = s.height;
      c.save(); c.translate(X - 30 + x, Y + 6); c.rotate(-0.04);
      c.save(); c.globalAlpha = 0.35; c.drawImage(s, -w / 2 + 10, -h / 2 + 14); c.restore(); c.drawImage(s, -w / 2, -h / 2);
      tab(c, w / 2 + 10, 0, 130, 88, say.tool, !(near > 0)); c.restore();
      if (!held && near <= 0) arrow(c, X + 210 + x, Y - 100, x > 0 ? Math.PI : 0);
      gauge(c, 280, 965, 440, 30, Math.min(1, v), near > 0 ? RED : COLOR.BEAM);
    });
  });
  const rub = (d) => { // d: 이번에 민 거리
    if (d < 0.5) return;
    if (near > 0.5 && near < 2.1) {
      play('siren'); alertBy(14); shake(0.8); near = 0.5; held = false; push = 0; v = Math.max(0, v - 0.08); msg.textContent = say.heard;
      if (run.alert >= 100) { hurt(); run.alert = 60; alertBy(0); msg.textContent = say.hit; }
      return;
    }
    v += (d / 3000) * (1 - run.wound * 0.08); sound -= d; bits += d;
    if (sound < 0) { sound = 120; hiss({ len: 0.12, vol: 0.4, freq: x > 0 ? 3200 : 2500, type: 'bandpass' }); buzz(8); }
    if (bits > 260) { bits = 0; burst(X, Y, '슥', 0); }
  };
  const move = (to) => { const n = clamp(to, -110, 110), d = Math.abs(n - x); x = n; rub(d); };
  const unhand = hands({ down: (px, py) => { held = Math.abs(py - Y) < 190; from = x; return held; }, move: (dx) => { if (held) move(from + dx); }, up: () => { held = false; } });
  const stroke = (k) => { if (k !== side) return; side = 1 - side; push = k ? 1 : -1; };
  const off = keys({ ArrowLeft: () => stroke(0), ArrowRight: () => stroke(1) });
  await loop((dt) => {
    if (push) { const to = x + push * dt * 900; move(to); if (Math.abs(to) >= 110) push = 0; }
    if (near > 0) {
      near -= dt; foot -= dt;
      if (foot <= 0) { foot = 0.42; hiss({ len: 0.08, vol: near < 2.1 ? 0.8 : 0.35, freq: 380 }); }
      if (near <= 0) { quiet = 2.4 + Math.random() * 2.4; msg.textContent = say.start; change({ [guard]: null }); }
    } else if ((quiet -= dt) <= 0) { near = 3; foot = 0; msg.textContent = say.near; change({ [guard]: { outside: true, x: 160, pose: 'wary', dir: 1, z: -20, size: 0.5 } }); change({ [guard]: { x: 860, pace: 235 } }); }
    expect(near > 0 ? 'still' : side ? 'sawR' : 'sawL');
    return v >= 1;
  });
  expect(); off(); unhand(); undraw(); change({ [guard]: null });
  play('keys'); burst(500, 560, say.cut, 80); shake(0.5); await wait(500);
}

/** 손바닥(palm)을 대고 누른다. 누르면 힘이 세지고 떼면 약해진다. 노란 띠 안에 둔 시간만큼 자국이 또렷해진다. 0, 1, 2 */
export async function press({ set, palm: name, secs = 11, need = 5.2, say: given }) {
  const say = words(given, 'start', { aid: '누른다' });
  await stand(set);
  const b = aid(say.aid), h = squeeze(b, [' ', 'Enter']);
  ui.replaceChildren(hint(say.start), b);
  let p = 0, v = 0, t = 0, got = 0, beatAt = 0, mid = 0.52;
  const LONG = run.timed ? secs : secs + 13, w = 0.26 - run.wound * 0.02, palm = picture(name);
  const undraw = over((c) => {
    deep(c, 210, () => {
      const k = 1.02 - p * 0.14, W = palm.width * k, H = palm.height * k, x = 470 - p * 22, y = 1130 - p * 60;
      c.save(); c.globalAlpha = 0.32; c.filter = 'brightness(0)'; c.drawImage(palm, x - W / 2 + 46 * (1 - p) + 6, y - H + 50 * (1 - p) + 6, W, H); c.restore(); c.drawImage(palm, x - W / 2, y - H, W, H);
      if (!h.touch && got === 0) ring(c, x, y - H * 0.45, 92);
    });
    deep(c, 240, () => {
      const X = 200, L = 600; c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(X, 100, L, 46); c.fillStyle = COLOR.BEAM; c.fillRect(X + (mid - w / 2) * L, 100, w * L, 46); c.strokeRect(X, 100, L, 46);
      c.fillStyle = Math.abs(p - mid) <= w / 2 ? COLOR.INK : RED; c.fillRect(X + p * L - 7, 86, 14, 74);
      c.fillStyle = COLOR.PAPER; c.fillRect(X, 170, L, 18); c.fillStyle = COLOR.BEAM; c.fillRect(X, 170, L * clamp(got / need, 0, 1), 18); c.lineWidth = 4; c.strokeRect(X, 170, L, 18);
    });
  });
  await loop((dt) => {
    t += dt; v += ((h.on ? 1.5 : -1.5) - v * 1.4) * dt; p += v * dt;
    if (p <= 0 || p >= 1) { p = clamp(p, 0, 1); v = 0; }
    mid = 0.52 + 0.2 * Math.sin(t * 0.9) + 0.07 * Math.sin(t * 2.3); if (Math.abs(p - mid) <= w / 2) got += dt;
    if ((beatAt -= dt) <= 0) { beatAt = 0.9; play('beat'); }
    expect(p + v * 0.25 < mid ? 'press' : 'ease'); return got >= need || t >= LONG;
  });
  expect(); h.end(); play(got >= need ? 'win' : 'thud'); await wait(300); h.free(); undraw();
  return got >= need ? 2 : got >= need * 0.45 ? 1 : 0;
}

/** 손바닥(palm)에 남은 자국을 외운 뒤 종이 열쇠의 홈을 같은 깊이로 오린다. clear: 자국이 또렷한지. 맞은 홈의 수(다섯까지)를 돌려준다. */
export async function carve({ set, palm, clear, secs = 8, say: given }) {
  const say = words(given, 'start cut', { spoken: (deeps) => `남은 자국: ${deeps}`, ready: '외웠다', done: '다 됐다', notch: (i, d) => `${i}번째 홈, 깊이 ${d}` });
  await stand(set);
  const N = 5, DEEP = 4, goal = Array.from({ length: N }, () => Math.floor(Math.random() * DEEP)); if (new Set(goal).size === 1) goal[2] = (goal[2] + 2) % DEEP;
  const now = Array(N).fill(0), X0 = 325, GAP = 110, TOP = 480, LOW = 760, CUT = 56; let memo = true, ready = false, done = false, col = -1, snip = 0, t = 0, base = 0;
  const shape = (c, d) => { c.beginPath(); c.arc(205, 600, 112, 0.75, Math.PI * 2 - 0.75); c.lineTo(X0 - 40, TOP); c.lineTo(X0 + N * GAP - 10, TOP); c.lineTo(X0 + N * GAP + 30, (TOP + LOW) / 2); c.lineTo(X0 + N * GAP - 10, LOW); d.forEach((_, i) => { const j = N - 1 - i, x = X0 + j * GAP, y = LOW - d[j] * CUT; c.lineTo(x + 80, LOW); c.lineTo(x + 72, y); c.lineTo(x + 12, y); c.lineTo(x + 4, LOW); }); c.lineTo(X0 - 40, LOW); c.closePath(); };
  const undraw = over((c) => {
    if (memo) deep(c, 120, () => { const i = picture(palm), k = 1.35; c.save(); c.translate(500, 640); c.rotate(-Math.PI / 2); c.drawImage(i, -i.width * k / 2, -i.height * k * 0.55, i.width * k, i.height * k); c.restore(); });
    deep(c, 200, () => {
      if (memo) { c.save(); c.globalAlpha = clear ? 0.95 : 0.42; shape(c, goal); c.fillStyle = 'rgba(60,40,20,.35)'; c.fill(); c.lineWidth = 9; c.strokeStyle = COLOR.INK; c.stroke(); c.restore(); return; }
      c.save(); c.translate(9, 13); shape(c, now); c.fillStyle = 'rgba(20,14,6,.4)'; c.fill(); c.restore(); shape(c, now); c.fillStyle = COLOR.PAPER; c.fill(); c.lineWidth = 7; c.strokeStyle = COLOR.INK; c.stroke();
      c.beginPath(); c.arc(205, 600, 40, 0, 7); c.fillStyle = '#4d5e70'; c.fill(); c.stroke();
      c.setLineDash([10, 9]); c.lineWidth = 3; c.strokeStyle = 'rgba(12,12,12,.4)'; for (let d = 1; d < DEEP; d++) { c.beginPath(); c.moveTo(X0, LOW - d * CUT); c.lineTo(X0 + N * GAP - 20, LOW - d * CUT); c.stroke(); } c.setLineDash([]);
      now.forEach((d, i) => { const x = X0 + i * GAP + 44; tab(c, x, 850, 88, 84, `${i + 1}`, true); if (i === col || (col < 0 && i === 0 && !snip)) arrow(c, x, LOW - d * CUT + 34, -Math.PI / 2, 0.55); });
    });
  });
  const left = fuse();
  ui.replaceChildren(hint(say.start), ...left.row, button(say.ready, () => { ready = true; }));
  aloud(say.spoken(goal.map((n) => n + 1).join(', ')));
  expect('memo'); await loop((dt) => { t += dt; left.burn(1 - t / secs); return ready || (run.timed && t >= secs); });
  memo = false; play('swish');
  const each = goal.map((_, i) => aid(say.notch(i + 1, 1), () => file(i, (now[i] + 1) % DEEP)));
  const file = (i, d) => { if (d === now[i]) return; now[i] = d; snip++; play('tick'); buzz(12); each[i].setAttribute('aria-label', say.notch(i + 1, d + 1)); };
  ui.replaceChildren(hint(say.cut), aids(...each));
  const unhand = hands({
    down: (x, y) => { const i = Math.round((x - X0 - 44) / GAP); if (i < 0 || i >= N || y < 420 || y > 920) return false; if (y > 800) { file(i, (now[i] + 1) % DEEP); return true; } col = i; base = y; file(i, clamp(Math.round((LOW - y) / CUT), 0, DEEP - 1)); return true; },
    move: (dx, dy) => { if (col >= 0) file(col, clamp(Math.round((LOW - base - dy) / CUT), 0, DEEP - 1)); }, up: () => { col = -1; },
  });
  await wait(250); ui.append(button(say.done, () => { done = true; })); // 앞의 단추를 누른 손이 이어서 눌리지 않게
  await loop(() => { const i = now.findIndex((d, q) => d !== goal[q]); expect(i < 0 ? 'cutok' : `cut${i}`); return done; });
  const right = goal.filter((n, i) => n === now[i]).length;
  expect(); play(right === N ? 'win' : 'thud'); unhand(); undraw();
  return right;
}

/** 벽을 톡 치면 점, 길게 그으면 막대. 들은 수에 맞게 두드려 보낸다. 틀리면 옆방이 다시 두드려 준다. 틀린 횟수를 돌려준다.
 *  talk: [{ heard: 들려줄 수들, want: 보낼 수, text }]. rooms: [내 방, 옆방] */
export async function knock({ set, talk, rooms, say: given }) {
  const say = words(given, 'how wrong slowly', { dot: '똑 (점)', bar: '드르륵 (막대)', send: '보낸다', again: '다시 듣는다', clear: '지운다' });
  await stand(set);
  const rings = []; let mine = 0, busy = true, sent = -1, miss = 0, px = 0, py = 0, long = 0;
  const sound = (bar, own, x, y) => {
    if (bar) { hiss({ len: 0.4, vol: 0.45, freq: 900, type: 'bandpass' }); play('thud'); } else { hiss({ len: 0.06, vol: 0.6, freq: 1500 }); play('tick'); }
    rings.push({ bar, own, t: 0, x: x ?? (own ? 400 : 780), y: y ?? 360 + Math.random() * 240 }); buzz(bar ? 40 : 12);
  };
  const hit = (bar, x, y) => { if (busy || mine + (bar ? 5 : 1) > 19) return; mine += bar ? 5 : 1; sound(bar, true, x, y); };
  const undraw = over((c) => {
    deep(c, -10, () => {
      c.fillStyle = 'rgba(7,20,40,.42)'; c.fillRect(640, 40, 324, 880); c.setLineDash([18, 12]); c.lineWidth = 5; c.strokeStyle = COLOR.PAPER; c.beginPath(); c.moveTo(640, 40); c.lineTo(640, 920); c.stroke(); c.setLineDash([]);
      for (const o of rings) { const a = clamp(1 - o.t / 0.9, 0, 1), s = 1 + o.t * (calm.matches ? 0 : 1.3); c.globalAlpha = a; c.fillStyle = c.strokeStyle = o.own ? COLOR.BEAM : COLOR.PAPER; c.lineWidth = 9; if (o.bar) { c.fillRect(o.x - 82, o.y - 14, 164, 28); c.strokeRect(o.x - 95 * s, o.y - 30 * s, 190 * s, 60 * s); } else { c.beginPath(); c.arc(o.x, o.y, 20, 0, 7); c.fill(); c.beginPath(); c.arc(o.x, o.y, 38 * s, 0, 7); c.stroke(); } } c.globalAlpha = 1;
    });
    deep(c, 120, () => { tab(c, 240, 110, 180, 74, rooms[0], false); tab(c, 800, 110, 180, 74, rooms[1], false); c.fillStyle = 'rgba(20,14,6,.35)'; c.fillRect(302, 734, 300, 190); c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.fillRect(290, 720, 300, 190); c.strokeRect(290, 720, 300, 190); tally(c, mine, 440, 815, 1, COLOR.INK); });
  });
  const tick = (dt) => { for (const o of rings) o.t += dt; while (rings[0]?.t > 0.9) rings.shift(); };
  const pause = async (ms) => { let left = ms / 1000; await loop((dt) => { tick(dt); return (left -= dt) <= 0; }); };
  const listen = async (list) => { for (const n of list) { for (let i = 0; i < Math.floor(n / 5); i++) { sound(true); await pause(620); } for (let i = 0; i < n % 5; i++) { sound(false); await pause(380); } await pause(650); } };
  const unhand = hands({ down: (x, y) => { if (busy || x > 640 || y > 940) return false; [px, py, long] = [x, y, 0]; return true; }, move: (dx, dy) => { long = Math.max(long, Math.hypot(dx, dy)); }, up: (lost) => { if (!lost) hit(long > 60, px, py); } });
  for (const [n, { heard, want, text }] of talk.entries()) {
    const msg = hint(`${text}${n ? '' : ` ${say.how}`}`), dot = () => hit(false), bar = () => hit(true), more = make('div', 'opts'); mine = 0; sent = -1;
    more.append(button(say.again, () => { if (!busy) sent = -2; }), button(say.clear, () => { if (!busy) mine = 0; })); ui.replaceChildren(msg, aids(aid(say.dot, dot), aid(say.bar, bar)), button(say.send, () => { if (!busy) sent = mine; }), more);
    const off = keys({ 1: dot, 5: bar });
    for (;;) {
      busy = true; expect('listen'); await listen(heard); busy = false;
      await loop((dt) => { tick(dt); expect(mine === want ? 'send' : want - mine >= 5 ? 'knockB' : 'knockD'); return sent !== -1; });
      if (sent === want) { play('win'); break; }
      if (sent >= 0) { miss++; alertBy(6); play('thud'); msg.textContent = miss < 3 ? say.wrong : say.slowly(want); }
      sent = -1; mine = 0;
    }
    busy = true; expect('listen'); off(); await pause(700);
  }
  expect(); unhand(); undraw();
  return miss;
}

/** 자물쇠 속의 핀이 돌아간다. 노란 틈을 지날 때 두드려 건다. 셋을 걸면 열린다. 네 번 빗나가면 거짓. wide: 틈이 넓은지 */
export async function pick({ set, wide, say: given }) {
  const say = words(given, 'start miss', { aid: '지금 건다' });
  await stand(set);
  let pins = 0, miss = 0, a = 0, dir = 1, gap = 2; const w = (wide ? 0.42 : 0.3) * (1 - run.wound * 0.08) * (run.timed ? 1 : 1.6), near = () => Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap)));
  const go = () => {
    if (pins >= 3 || miss >= 4) return;
    if (near() < w) { pins++; dir *= -1; gap = a + dir * (1.6 + Math.random() * 2.4); play('tick'); play('keys'); buzz(25); } else { miss++; alertBy(6); play('slap'); shake(0.7); msg.textContent = say.miss; }
  };
  const msg = hint(say.start), off = keys({ ' ': go, Enter: go }), unhand = hands({ down: () => { go(); return true; } }); ui.replaceChildren(msg, aid(say.aid, go));
  const undraw = over((c) => deep(c, 160, () => {
    const X = 500, Y = 560, R = 300, disc = (r, col) => { c.beginPath(); c.arc(X, Y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = COLOR.INK; c.stroke(); };
    c.beginPath(); c.arc(X + 16, Y + 22, R * 1.18, 0, 7); c.fillStyle = 'rgba(20,14,6,.4)'; c.fill(); disc(R * 1.18, COLOR.PAPER); disc(R, '#4d5e70');
    c.fillStyle = COLOR.BEAM; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, R * 0.97, gap - w, gap + w); c.closePath(); c.fill(); c.stroke(); disc(R * 0.5, '#c3cfd8');
    c.save(); c.translate(X, Y); c.rotate(a); c.lineCap = 'round'; for (const [q, col] of [[26, COLOR.INK], [13, COLOR.PAPER]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(R * 0.95, 0); c.lineWidth = q; c.strokeStyle = col; c.stroke(); } c.restore();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X + (i - 1) * 84, Y, 30, 0, 7); c.fillStyle = i < pins ? COLOR.BEAM : COLOR.PAPER; c.fill(); c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.stroke(); }
  }));
  await loop((dt) => { a += dir * dt * (1.9 + pins * 0.5) * (run.timed ? 1 : 0.6); expect(near() < w * 0.55 ? 'pin' : near() < w * 1.4 ? 'close' : 'turning'); return pins >= 3 || miss >= 4; });
  expect(); off(); play(pins >= 3 ? 'win' : 'crash'); await wait(350); unhand(); undraw();
  return pins >= 3;
}

/** 창(hatch: set에 세운 종이)의 네 귀퉁이가 마르지 않게 두드려 바른다. 누가 창으로 들여다볼 때 바르면 들킨다. 두 번째로 들키면 다친다. 들킨 횟수를 돌려준다. */
export async function dab({ set, hatch, say: given }) {
  const say = words(given, 'start caught gone peek aid');
  await stand(set);
  const { x: X, y: Y, k } = cards.get(hatch), img = picture(hatch), wet = [0.7, 0.45, 0.6, 0.3], dry = [0.13, 0.17, 0.15, 0.2], HW = img.width * k / 2 - 62, HH = img.height * k / 2 - 62, MID = Y - img.height * k / 2, AT = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => [X + x * HW, MID + y * HH]);
  let peek = 0, next = 5, got = 0, caught = 0, t = 0; const msg = hint(say.start), drops = [];
  const wipe = (i) => {
    if (peek > 0 && peek < 1.9) { caught++; nabbed(12); if (caught === 2) hurt(); peek = 0; next = 5; msg.textContent = say.caught; return; }
    wet[i] = Math.min(1, wet[i] + 0.55); play('swish'); buzz(10); drops.push({ i, t: 0 });
  };
  ui.replaceChildren(msg, aids(...AT.map((_, i) => aid(say.aid(i + 1), () => wipe(i)))));
  const off = keys({ 1: () => wipe(0), 2: () => wipe(1), 3: () => wipe(2), 4: () => wipe(3) }), unhand = hands({ down: (x, y) => { const i = AT.findIndex((p) => { const [a, b] = at(...p, 90); return Math.hypot(x - a, y - b) < 130; }); if (i < 0) return false; wipe(i); return true; } });
  const undraw = over((c) => {
    if (peek > 0) deep(c, 40, () => { const u = clamp((2.6 - peek) * 4, 0, 1) * clamp(peek * 4, 0, 1); c.save(); c.beginPath(); c.rect(X - HW + 60, MID - HH + 60, HW * 2 - 120, (HH * 2 - 120) * u); c.clip(); c.fillStyle = 'rgba(255,240,140,.88)'; c.fillRect(0, 0, 1000, 1000); c.fillStyle = COLOR.INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + s * 82, MID, 46, 22, 0, 0, 7); c.fill(); c.save(); c.translate(X + s * 82, MID - 58); c.rotate(s * 0.28); c.fillRect(-64, -13, 128, 26); c.restore(); } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 82 - 8, MID - 4, 9, 0, 7); c.fill(); } c.restore(); });
    deep(c, 90, () => {
      AT.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 62, 0, 7); c.lineWidth = 20; c.strokeStyle = COLOR.INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = COLOR.PAPER; c.stroke(); c.beginPath(); c.arc(x, y, 62, -Math.PI / 2, -Math.PI / 2 + wet[i] * Math.PI * 2); c.strokeStyle = wet[i] < 0.25 ? RED : COLOR.BEAM; c.stroke(); c.globalAlpha = clamp(got / 20, 0, 1) * 0.75; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fillStyle = '#9c5426'; c.fill(); c.globalAlpha = 1; });
      for (const d of drops) { const [x, y] = AT[d.i]; c.globalAlpha = clamp(1 - d.t * 2, 0, 1); c.fillStyle = '#d9a24a'; for (let q = 0; q < 6; q++) { c.beginPath(); c.arc(x + Math.cos(q) * d.t * 190, y + Math.sin(q * 2) * d.t * 120 + d.t * d.t * 300, 11, 0, 7); c.fill(); } c.globalAlpha = 1; }
      strip(c, 300, 130, 400, 26, clamp(got / 20, 0, 1));
    });
  });
  await loop((dt) => {
    t += dt; for (const d of drops) d.t += dt; while (drops[0]?.t > 0.5) drops.shift();
    if (peek > 0) { peek -= dt; if (peek <= 0) { next = 3.5 + Math.random() * 3; msg.textContent = say.gone; } } else if ((next -= dt) <= 0) { peek = 2.6; play('keys'); msg.textContent = say.peek; }
    wet.forEach((w, i) => { wet[i] = Math.max(0, w - dry[i] * dt * (run.timed ? 1 : 0.6)); if (w > 0) got += dt / 4; });
    const low = wet.indexOf(Math.min(...wet)); expect(peek > 0 ? 'peek' : wet[low] < 0.5 ? `dab${low}` : 'damp'); return got >= 20 || t > 60;
  });
  expect(); off(); play('win'); await wait(300); unhand(); undraw();
  return caught;
}

const COLS = 6, ROWS = 7, STONES = 11;
const around = (i) => { const x = i % COLS, y = Math.floor(i / COLS), out = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < COLS && y + b >= 0 && y + b < ROWS) out.push(i + a + b * COLS); return out; };
const beside = (i) => around(i).filter((j) => j === i - COLS || j === i + COLS || j === i - 1 || j === i + 1);
function bury() {
  const first = 2, all = Array.from({ length: COLS * ROWS }, (_, i) => i);
  for (;;) {
    const deck = [...all]; for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    let need = STONES; const rock = new Set(deck.filter((i) => i !== first && !around(first).includes(i) && need-- > 0)), from = new Map([[first, -1]]), todo = [first];
    while (todo.length) for (const j of beside(todo.shift())) if (!rock.has(j) && !from.has(j)) { from.set(j, 0); todo.push(j); }
    if ([...from.keys()].some((i) => i >= COLS * (ROWS - 1))) return { rock, first };
    all.push(all.shift()); // 길이 막혔으면 다르게 섞는다
  }
}
/** 흙 종이를 한 장씩 뜯어 내려간다. 뜯은 자리의 수(점과 막대)는 둘레 여덟 칸의 돌 수. 맨 아래에 닿으면 참, 돌에 네 번 부딪히면 거짓. */
export async function dig({ set, say: given }) {
  const say = words(given, 'start rock lost left', { cell: (row, col, note) => `${row}줄 ${col}칸${note}`, stones: (n) => `, 둘레의 돌 ${n}`, stone: ', 돌' });
  await stand(set);
  const { rock, first } = bury(), dug = new Set([first]), hit = new Set(), torn = new Map(), W = 122, H = 116, X0 = 500 - COLS * W / 2, Y0 = 130; let done = 0;
  const msg = hint(say.start), life = make('p', 'bag'), count = (i) => around(i).filter((j) => rock.has(j)).length;
  const can = (i) => i >= 0 && !dug.has(i) && !hit.has(i) && beside(i).some((j) => dug.has(j));
  const each = Array.from({ length: COLS * ROWS }, (_, i) => aid('', () => go(i))); ui.replaceChildren(msg, life, aids(...each));
  const tell = () => { life.textContent = say.left(4 - hit.size); each.forEach((b, i) => { b.disabled = !can(i); b.textContent = say.cell(Math.floor(i / COLS) + 1, (i % COLS) + 1, dug.has(i) ? say.stones(count(i)) : hit.has(i) ? say.stone : ''); }); };
  const go = (i) => {
    if (done || !can(i)) return; torn.set(i, 0);
    if (rock.has(i)) { hit.add(i); alertBy(7); play('crash'); shake(0.8); msg.textContent = hit.size < 4 ? say.rock : say.lost; if (hit.size >= 4) done = 1; } else { dug.add(i); play('swish'); buzz(14); if (i >= COLS * (ROWS - 1)) done = 2; }
    tell();
  };
  tell();
  const jag = (c, x, y, s) => { c.beginPath(); for (let k = 0; k < 20; k++) { const q = Math.floor(k / 5), u = (k % 5) / 5, w = k % 2 ? 5 : -3; const [a, b] = q === 0 ? [u * W, w] : q === 1 ? [W - w, u * H] : q === 2 ? [W - u * W, H - w] : [w, H - u * H]; c.lineTo(x + W / 2 + (a - W / 2) * s, y + H / 2 + (b - H / 2) * s); } c.closePath(); };
  const undraw = over((c) => {
    const cell = (i) => [X0 + (i % COLS) * W, Y0 + Math.floor(i / COLS) * H];
    deep(c, 30, () => { c.fillStyle = 'rgba(20,14,6,.45)'; c.fillRect(X0 - 14, Y0 - 6, COLS * W + 46, ROWS * H + 40); c.fillStyle = '#2c2116'; c.fillRect(X0 - 18, Y0 - 18, COLS * W + 36, ROWS * H + 36); for (const i of [...dug, ...hit]) { const [x, y] = cell(i); if (dug.has(i)) { c.fillStyle = '#efe7d3'; c.fillRect(x + 1, y + 1, W - 2, H - 2); tally(c, count(i), x + W / 2, y + H / 2, 0.6, COLOR.INK); } else { c.fillStyle = '#6d5a43'; c.fillRect(x, y, W, H); c.beginPath(); c.ellipse(x + W / 2, y + H / 2 + 6, 48, 39, 0.2, 0, 7); c.fillStyle = '#c3cfd8'; c.fill(); c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.stroke(); } } });
    deep(c, 80, () => { for (let i = 0; i < COLS * ROWS; i++) if (!dug.has(i) && !hit.has(i)) { const [x, y] = cell(i), ok = can(i); jag(c, x + 5, y + 7, 1); c.fillStyle = 'rgba(20,14,6,.35)'; c.fill(); jag(c, x, y, 1); c.fillStyle = ok ? '#e0b45c' : ['#8a6b47', '#7d6040', '#94754f'][i % 3]; c.fill(); c.lineWidth = 4; c.strokeStyle = COLOR.INK; c.stroke(); c.fillStyle = 'rgba(40,25,10,.4)'; for (let k = 0; k < 4; k++) c.fillRect(x + 20 + ((i * 37 + k * 29) % 80), y + 20 + ((i * 53 + k * 23) % 74), 8, 5); } });
    deep(c, 220, () => { for (const [i, t] of torn) if (t < 0.7) { const [x, y] = cell(i); c.save(); c.globalAlpha = 1 - t / 0.7; c.translate(x + W / 2 + t * 160, y + H / 2 - t * 120 + t * t * 700); c.rotate(t * 2.4); c.translate(-W / 2, -H / 2); jag(c, 0, 0, 0.9); c.fillStyle = '#e0b45c'; c.fill(); c.lineWidth = 4; c.strokeStyle = COLOR.INK; c.stroke(); c.restore(); } });
  });
  const nearest = (x, y) => { let best = -1, d = 80; for (let i = 0; i < COLS * ROWS; i++) { const [a, b] = at(X0 + (i % COLS + 0.5) * W, Y0 + (Math.floor(i / COLS) + 0.5) * H, 80), q = Math.hypot(x - a, y - b); if (q < d) [best, d] = [i, q]; } return best; }; // 보이는 자리로 고른다
  const unhand = hands({ down: (x, y) => { const i = nearest(x, y); go(i); return i >= 0; } });
  await loop((dt) => {
    for (const [i, t] of torn) torn.set(i, t + dt);
    const seen = new Set(dug), todo = [...dug].map((i) => [i, -1]); let step = -1; // 점검 도구에 알려 줄 것: 바닥으로 가는 가장 가까운 길의 다음 칸, 부딪힐 돌, 바닥이 시작되는 칸
    while (todo.length && step < 0) { const [i, via] = todo.shift(); if (i >= COLS * (ROWS - 1)) step = via; else for (const j of beside(i)) if (!rock.has(j) && !seen.has(j)) { seen.add(j); todo.push([j, via < 0 ? j : via]); } }
    const bad = [...rock].find(can) ?? -1; expect(done ? '' : `dig${step}:${bad}:${COLS * (ROWS - 1)}`); return done && Math.min(...torn.values()) > 0.6;
  });
  expect(); play(done === 2 ? 'win' : 'crash'); await wait(400); unhand(); undraw();
  return done === 2;
}
