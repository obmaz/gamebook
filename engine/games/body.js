// 몸으로 하는 놀이: 주먹다짐, 던지기, 담 오르기, 끌어올리기, 열차에 올라타기, 뛰어내리기, 두 벽 딛고 오르기
import { run, ui, wait, clamp, loop, play, hiss, calm, alertBy, keys, hold, hint, button, aloud } from '../core.js';
import { at, change, dolls, cards, over, hands, deep, picture, arrow, tab, lightAt, burst, shake, buzz, mix, COLOR, SIZE } from '../stage.js';
import { POSE } from '../poses.js';
import { aid, aids, expect, stand, words, fuse, ring, gauge, RED, nabbed, heave, frame, gaugeUp, stripUp } from './kit.js';

/** 겨누는 동안 아래로 당겨 피하고, 빈틈에 주먹을 뒤로 당겼다 놓는다. 두 번 맞히면 이긴다. 세 번 찢어지면 밀린다. hero는 왼쪽, foe는 오른쪽에 선다.
 *  돌려주는 값: { won, torn } */
export async function brawl({ set, hero: me, foe: him, say: given }) {
  const say = words(given, 'start coming again open hurt lost late hit won weak', { duck: '누르고 있으면 피한다', punch: '눌렀다 놓으면 주먹을 날린다', tab: '피하기' });
  await stand(set);
  const G = POSE.guard, hero = dolls.get(me), foe = dolls.get(him), HX = hero.t.x, FX = foe.t.x;
  const msg = hint(say.start), b1 = aid(say.duck), b2 = aid(say.punch);
  ui.replaceChildren(msg, aids(b1, b2));
  const h1 = hold(b1, ['ArrowDown', 's']), h2 = hold(b2, ['ArrowLeft', 'a']);
  let st = 'wait', tm = 0, crouch = 0, duck = 0, pull = 0, arm = false, wound = false, hits = 0, torn = 0, power = 0, hit = false, T = 0, knew = false;
  const to = (s) => { st = s; tm = 0; }, tell = (s) => { if (msg.textContent !== s) { msg.textContent = s; aloud(s); } };
  const slack = (run.timed ? 1 : 1.8) * (1 - run.wound * 0.08);
  const strike = () => { if (st === 'open' && pull > 0.08) { power = pull; hit = false; to('punch'); } pull = 0; };
  const undraw = over((c) => {
    const on = st === 'wind', Y = 1062 + Math.max(duck, h1.on ? 1 : 0) * 52;
    deep(c, 330, () => {
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 4;
      tab(c, 300, Y + 6, 150, 92, say.tab, on); c.fillStyle = '#e9e1cd'; c.fillRect(210, 1002, 180, 14); c.strokeRect(210, 1002, 180, 14);
      if (on && duck < 0.3) arrow(c, 430, 1076, Math.PI / 2);
    });
    if (st === 'open') deep(c, 280, () => {
      const [x, y] = hero.fist; ring(c, x, y, 58);
      if (!pull) arrow(c, x - 120, y, Math.PI);
      else { c.fillStyle = COLOR.INK; c.fillRect(x - 64, y + 76, 128, 22); c.fillStyle = pull > 0.45 ? RED : COLOR.BEAM; c.fillRect(x - 60, y + 80, 120 * pull, 14); }
    });
  });
  const unhand = hands({
    down: (x, y) => { const q = at(...hero.fist, 280); arm = st === 'open' && (Math.hypot(x - q[0], y - q[1]) < 170 || (x < 560 && y < 960)); return arm || (x < 600 && y > 360 && st !== 'punch'); },
    move: (dx, dy) => { if (arm) { if (st === 'open') pull = clamp(-dx / 190, 0, 1); } else duck = clamp(dy / 100, 0, 1); },
    up: (lost) => { if (arm && !lost) strike(); if (arm) pull = 0; duck = 0; arm = false; },
  });
  await loop((dt) => {
    tm += dt; T += dt; const quick = hits ? 0.75 : 1, down = Math.max(duck, h1.on ? 1 : 0);
    if (h2.on) { pull = st === 'open' ? Math.min(1, pull + dt * 2) : 0; wound = true; } else if (wound) { wound = false; strike(); }
    expect(st === 'wind' || st === 'swing' ? 'duck' : st === 'open' ? (pull > 0.8 ? 'release' : 'pull') : '');
    if (st === 'wait') {
      foe.to({ ...G, x: FX, lean: 6 + Math.sin(T * 3) * 2 }); foe.look('');
      if (tm > 0.8 * quick) { to('wind'); foe.to({ ...POSE.wind, x: FX + 15 }, 46, 11); tell(knew ? say.again : say.coming); }
    } else if (st === 'wind') {
      if (tm > (knew ? 1.15 : 2.6) * quick * slack || (!knew && crouch > 0.8 && tm > 0.9)) { to('swing'); foe.to({ ...POSE.swing, x: FX - 90 }, 330, 26); play('swish'); }
    } else if (st === 'swing') {
      if (tm > 0.13) {
        if (crouch > 0.55) { knew = true; to('open'); burst(HX + 80, 330, '휙', 0); tell(say.open); } else {
          to('ouch'); torn++; hero.tears.push({ tape: 0, taped: false }); hero.look('hurt'); hero.to({ ...POSE.choke, x: HX - 60, f1: 70, f2: 30, lean: -24 }, 230, 17);
          burst(HX + 65, 420, '퍽', 78); play('slap'); shake(1); tell(torn > 2 ? say.lost : say.hurt);
        }
      }
    } else if (st === 'ouch') {
      if (tm > 0.8) for (const r of hero.tears) r.taped = true;
      if (tm > 1.6) { if (torn > 2) return true; hero.look(''); to('wait'); }
    } else if (st === 'open') {
      if (tm > 0.12 && tm < 0.12 + dt * 1.5) foe.to({ ...POSE.over, x: FX - 30 }, 70, 13);
      if (tm > (hits ? 4.2 : 9) * slack && !arm) { tell(say.late); to('wait'); }
    } else if (st === 'punch') {
      hero.look('shout'); hero.to({ ...POSE.punch, x: HX + 70 + power * 50 }, tm < 0.5 ? 420 : 110, tm < 0.5 ? 30 : 16);
      if (tm > 0.1 && !hit) {
        hit = true;
        if (power > 0.45) { hits++; const won = hits > 1; foe.look(won ? 'dizzy' : 'hurt'); burst(hero.fist[0] + 30, hero.fist[1], won ? '콰당' : '퍽', 62 + power * 26); foe.to({ ...POSE.fly, x: FX + (won ? 70 : 45) }, 200, 17); play(won ? 'crash' : 'thud'); shake(1); tell(won ? say.won : say.hit); } else { burst(hero.fist[0] + 20, hero.fist[1], '톡', 46); play('tick'); tell(say.weak); }
      }
      if (tm > 0.95) { if (hits > 1) return true; to(power > 0.45 ? 'wait' : 'open'); }
    }
    crouch += (down - crouch) * Math.min(1, dt * 16);
    if (st !== 'punch' && st !== 'ouch') {
      const t = { x: HX }; for (const q in G) t[q] = mix(G[q], POSE.duck[q], crouch);
      if (pull > 0) { t.f1 = mix(t.f1, -66, pull); t.f2 = mix(t.f2, 112, pull); t.lean = mix(t.lean, -12, pull); t.x = HX - pull * 46; t.head = pull * 8; }
      hero.to(t, 190, 20); hero.look('');
    }
    return false;
  });
  expect(); h1.end(); h2.end(); unhand(); undraw();
  const won = hits > 1;
  if (won) foe.to({ ...POSE.down, x: FX + 70 }, 60, 11);
  await wait(won ? 700 : 300);
  hero.look(''); hero.t.size = foe.t.size = SIZE;
  return { won, torn };
}

/** 손에 든 물건을 뒤로 당겼다 놓아 담 위(to)로 던진다. 당긴 만큼 멀리 날아간다. 맞는 힘은 자에 노란 칸으로 보인다. item: 들고 있는 물건이자 그 그림의 이름 */
export async function toss({ set, hero: me, item, to, say: given }) {
  const say = words(given, 'start weak strong', { aid: '누르고 있다가 놓으면 던진다' });
  await stand(set);
  const msg = hint(say.start), b = aid(say.aid); ui.replaceChildren(msg, aids(b));
  const h = hold(b, [' ', 'Enter']), hero = dolls.get(me), lift = hero.t.lift;
  let t = 0, pull = 0, grabbed = false, was = false, fly = 0, power = 0, mid = 0.7, w = 0.24 - run.wound * 0.02, charge = 0;
  const fits = () => Math.abs(power - mid) <= w / 2 + 0.01;
  const now = () => (h.on ? 0.5 - 0.5 * Math.cos(charge * 2.7) : clamp(pull + (calm.matches ? 0 : Math.sin(t * 7) * 0.05 * pull), 0, 1));
  const go = () => { if (fly) return; const p = now(); if (p < 0.12) return; power = p; fly = 0.001; hero.leave(); change({ [me]: { pose: 'punch', fast: true, lift } }); play('swish'); };
  const undraw = over((c) => deep(c, 250, () => {
    const [x, y] = hero.fist, X = 690, Y0 = 860, H = 460, p = fly ? power : now();
    frame(c, X, Y0 - H, 62, H);
    c.fillStyle = COLOR.BEAM; c.fillRect(X + 4, Y0 - H * (mid + w / 2), 54, H * w); for (let i = 1; i < 10; i++) { c.fillStyle = COLOR.INK; c.fillRect(X, Y0 - (H * i) / 10, i % 5 ? 16 : 28, 4); }
    c.fillStyle = RED; c.strokeStyle = COLOR.INK; c.beginPath(); c.moveTo(X - 6, Y0 - H * p); c.lineTo(X - 48, Y0 - H * p - 24); c.lineTo(X - 48, Y0 - H * p + 24); c.closePath(); c.fill(); c.stroke();
    if (fly) { const s = picture(item), k = 0.42, u = Math.min(1, fly / 0.5), hx = mix(x, to[0], u), top = fits() ? to[1] : power < mid ? to[1] + 125 : to[1] - 215, hy = mix(y, top, u) - Math.sin(u * Math.PI) * 70; c.save(); c.translate(hx, hy); c.rotate((1 - u) * 4); c.drawImage(s, -s.width * k / 2, -20, s.width * k, s.height * k); c.restore(); }
    else if (!grabbed) { ring(c, x, y, 60); arrow(c, x - 80, y + 90, Math.PI * 0.75, 0.9); }
  }));
  const unhand = hands({ down: (x, y) => { if (fly) return false; grabbed = y < 900; return grabbed; }, move: (dx, dy) => { pull = clamp(Math.hypot(Math.min(0, dx), Math.max(0, dy)) / 270, 0, 1); }, up: (lost) => { if (grabbed && !lost) go(); grabbed = false; pull = 0; } });
  await loop((dt) => {
    t += dt; if (h.on) { charge += dt; was = true; } else if (was) { was = false; h.on = true; go(); h.on = false; charge = 0; }
    const p = now(); if (!fly) hero.to({ ...POSE.up, f1: mix(172, 250, p), lean: 2 - p * 10, lift }, 200, 20);
    if (h.on) expect(Math.abs(p - mid) < w * 0.3 ? 'loose' : 'charge'); else expect('charge');
    if (fly) {
      fly += dt;
      if (fly > 0.62) {
        if (fits()) return true;
        alertBy(6); play('slap'); shake(0.5); msg.textContent = power < mid ? say.weak : say.strong;
        w = Math.min(0.34, w + 0.05); mid = 0.45 + Math.random() * 0.35; fly = 0; change({ [me]: { item } });
      }
    }
    return false;
  });
  play('slap'); buzz(40); await wait(500);
  expect(); h.end(); unhand(); undraw();
}

/** 두 손잡이를 번갈아 아래로 당겨 담을 오른다. 서치라이트 안에서 움직이면 들킨다. wall: 벽 그림, brick: 그림에서 이어 붙일 벽돌이 시작되는 높이(0~1000), body: 뒤에서 본 [몸통, 왼팔, 왼다리] 그림, high: 담의 높이
 *  경계도가 가득 차면 멈춘 높이를 돌려주고(from으로 다시 넘긴다), 끝까지 오르면 0을 돌려준다. */
export async function climb({ set, wall, body: [trunk, arm, leg], brick, high = 1360, from = 0, say: given }) {
  const say = words(given, 'start caught', { left: '왼손을 당긴다', right: '오른손을 당긴다', tabs: ['왼손', '오른손'] }), STEP = 95;
  await stand(set);
  const tug = (s) => { if (s === side && stun <= 0 && !auto) auto = 1; }, msg = hint(say.start); ui.replaceChildren(msg, aids(aid(say.left, () => tug(0)), aid(say.right, () => tug(1))));
  let y = from, base = y, side = 0, pull = 0, held = -1, auto = 0, stun = 0, t = 0, lx = -160, dir = 1, rest = 0.6, lit = false, near = false, snd = 0;
  const arms = [0, 0]; // 0이면 뻗은 팔, 1이면 당긴 팔
  const rows = (c, bright) => { // 벽돌은 이어 붙이고 담 꼭대기는 끝에 나온다
    const i = picture(wall), h = 1000 - brick, base0 = 48 - (high - y);
    c.drawImage(i, 0, 0, 1000, 1000, 48, base0, 904, 1000);
    for (let k = 0, top = base0 + 1000; top < 930; k++, top += h - 2) { if (top + h < 40) continue; c.save(); if (k % 2 === 0) { c.translate(0, top + h); c.scale(1, -1); } else c.translate(0, top); c.drawImage(i, 0, brick, 1000, h, 48, 0, 904, h); c.restore(); }
    c.globalCompositeOperation = 'multiply'; c.fillStyle = bright ? '#fff3b0' : '#8fa9cc'; c.fillRect(48, 48, 904, 868); c.globalCompositeOperation = 'source-over';
  };
  const part = (c, n, x, yy, rot, ax, ay, flip = 1, k = 0.92) => { const i = picture(n); c.save(); c.translate(x, yy); c.scale(flip, 1); c.rotate(rot); c.shadowColor = 'rgba(10,8,4,.5)'; c.shadowBlur = 10; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.drawImage(i, -i.width * ax * k, -i.height * ay * k, i.width * k, i.height * k); c.restore(); };
  const man = (c) => {
    const X = 500 + (stun > 0 ? Math.sin(t * 60) * 6 : 0), Y = 470;
    for (const s of [0, 1]) { const f = s ? -1 : 1, a = arms[1 - s]; part(c, leg, X - f * 38, Y + 165, mix(0.12, -0.32, a), 0.86, 0.1, f); }
    for (const s of [0, 1]) { const f = s ? -1 : 1; part(c, arm, X - f * 74, Y - 62, mix(0.02, -0.95, arms[s]), 0.5, 0.93, f, mix(0.92, 0.8, arms[s])); }
    part(c, trunk, X, Y, Math.sin(t * 1.5) * 0.01 + (arms[0] - arms[1]) * 0.05, 0.5, 0.5);
  };
  const undraw = over((c) => {
    deep(c, -24, () => { c.beginPath(); c.rect(48, 48, 904, 866); c.clip(); rows(c, false);
      c.save(); c.beginPath(); c.ellipse(lx, 480, 170, 230, 0.1, 0, 7); c.clip(); rows(c, true); c.restore(); });
    deep(c, 90, () => { c.beginPath(); c.rect(-20, 0, 1040, 960); c.clip(); man(c); lightAt(c, lx, 480, 170, 230); });
    deep(c, 330, () => {
      for (const s of [0, 1]) {
        const X = s ? 700 : 300, on = s === side && !lit && stun <= 0, Y = 1030 + (s === side ? pull : 0) * 80;
        c.fillStyle = '#e9e1cd'; c.strokeStyle = COLOR.INK; c.lineWidth = 4; c.fillRect(X - 9, 940, 18, Y - 940); c.strokeRect(X - 9, 940, 18, Y - 940); tab(c, X, Y, 190, 96, say.tabs[s], on);
        if (on && held < 0) arrow(c, X + (s ? -140 : 140), Y + 10, Math.PI / 2);
      }
      c.fillStyle = COLOR.PAPER; c.fillRect(850, 180, 26, 640); c.strokeRect(850, 180, 26, 640); c.fillStyle = COLOR.BEAM; c.fillRect(854, 816 - 632 * (y / high), 18, 632 * (y / high)); // 얼마나 올랐나
    });
  });
  const unhand = hands({
    down: (x, py) => { if (py < 880) return false; const s = x > 500 ? 1 : 0; if (s !== side || stun > 0) { play('tick'); return true; } held = s; return true; },
    move: (dx, dy) => { if (held === side) pull = Math.max(pull, clamp(dy / 85, 0, 1)); },
    up: () => { held = -1; },
  });
  const off = keys({ ArrowLeft: () => tug(0), ArrowRight: () => tug(1) });
  const out = await loop((dt) => {
    t += dt; stun = Math.max(0, stun - dt); alertBy(dt * 0.7);
    if (auto) pull = Math.min(1, pull + dt * 3);
    const goal = base + pull * STEP, pace = 330 - run.wound * 30, old = y; y = Math.min(goal, y + pace * dt); const going = y - old > 0.4;
    arms[side] = clamp((y - base) / STEP, 0, 1); arms[1 - side] = Math.max(0, arms[1 - side] - dt * 5);
    if (going && (snd -= dt) <= 0) { snd = 0.3; hiss({ len: 0.07, vol: 0.3, freq: 700 }); buzz(8); }
    if (pull >= 1 && y >= base + STEP - 0.5) { base = y; side = 1 - side; pull = 0; held = -1; auto = 0; }
    // 서치라이트: 좌우로 훑고 끝에서 잠깐 쉰다. 경계도가 높을수록 빠르다
    const fast = (290 + run.alert * 1.8) * (run.timed ? 1 : 0.7);
    if (rest > 0) rest -= dt; else { lx += dir * fast * dt; if (lx < -200 || lx > 1200) { dir *= -1; lx = clamp(lx, -200, 1200); rest = 0.4 + Math.random() * 1.1; } }
    const gap = Math.abs(lx - 500); lit = gap < 185; near = !lit && gap < 185 + fast * 0.42 && Math.sign(500 - lx) === dir;
    if (lit && going && stun <= 0 && gap < 160) {
      nabbed(18); stun = 1.1; y = Math.max(0, base - STEP); base = y; pull = 0; auto = 0; held = -1; msg.textContent = say.caught;
    }
    expect(lit || near || stun > 0 ? 'freeze' : side ? 'climbR' : 'climbL');
    return y >= high ? 'over' : run.alert >= 100 ? 'shot' : false;
  });
  expect(); off(); unhand();
  if (out === 'over') { play('slap'); await wait(250); }
  undraw();
  return out === 'over' ? 0 : Math.max(1, y);
}

/** 위에 있는 hero가 천을 위로 거듭 당겨 매달린 pal을 끌어올린다. secs(초) 안에 올리면 참. grip: 처음에 얼마나 올라와 있는지(0~1) */
export async function haul({ set, hero: me, pal: him, grip = 0.2, secs = 9, say: given }) {
  const say = words(given, 'start', { aid: '당긴다', tab: '당기기' });
  await stand(set);
  const hero = dolls.get(me), pal = dolls.get(him), left = fuse(), tug = () => gain(0.085);
  ui.replaceChildren(hint(say.start), ...left.row, aids(aid(say.aid, tug)));
  let v = grip, t = 0, tugging = 0, snd = 0;
  const gain = (n) => { v += n * (1 - run.wound * 0.09); tugging = Math.min(1, tugging + n * 6); if ((snd -= n) <= 0) { snd = 0.08; play('thud'); buzz(12); } };
  const grab = heave(0.0012, gain, tug);
  const undraw = over((c) => deep(c, 200, () => {
    const [x0, y0] = hero.fist, [x1, y1] = pal.fist; c.lineCap = 'round';
    for (const [w, col] of [[44, 'rgba(20,14,6,.3)'], [38, COLOR.PAPER], [30, COLOR.INK], [22, '#b9b7b0']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x0 + (w === 44 ? 10 : 0), y0); c.quadraticCurveTo((x0 + x1) / 2 + Math.sin(t * 5) * 8, (y0 + y1) / 2, x1 + (w === 44 ? 10 : 0), y1); c.stroke(); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; tab(c, mx, my, 150, 84, say.tab, true); if (!grab.on) arrow(c, mx + 120, my, -Math.PI / 2);
    gaugeUp(c, 190, 330, 34, 480, clamp(v, 0, 1), v < 0.25 ? RED : COLOR.BEAM);
  }));
  expect('haul');
  await loop((dt) => {
    t += dt; v = Math.max(0, v - dt * 0.2); tugging = Math.max(0, tugging - dt * 3);
    pal.t.lift = 40 + 440 * Math.min(1, v); hero.t.lean = POSE.reach.lean - tugging * 26; hero.t.f1 = POSE.reach.f1 + tugging * 24;
    if (run.timed) left.burn(1 - t / secs, t > secs * 2 / 3);
    return v >= 1 || (run.timed && t >= secs);
  });
  expect(); grab.off(); grab.free(); undraw();
  return v >= 1;
}

/** 종이 바퀴를 손가락으로 빙빙 돌려 달리고, 지나가는 열차의 사다리가 손에 닿을 때 잡는다. 올라타면 참.
 *  car: 찻간 그림, ladder: 그 그림에서 사다리의 가로 자리(0~1), need: 이만큼 빨라야 잡힌다, reach: 손이 닿는 너비, speed: 열차의 빠르기, tire: 지치는 빠르기 */
export async function hop({ set, hero: me, car, ladder, need, reach, speed, tire, say: given }) {
  const say = words(given, 'start missed slow', { run: '달린다', grab: '잡는다', tab: '잡기' });
  await stand(set);
  const dash = () => { run1(0.105); spin += 0.5; }, msg = hint(say.start);
  const CARS = run.timed ? 12 : 99, img = picture(car), LEN = img.width + 16, hero = dolls.get(me), HAND = hero.t.x + 170, LADDER = img.width * ladder, WX = 190, WY = 965;
  let s = 0, off = -700, fall = 0, won = false, miss = 0, clack = 0, spin = 0, t = 0, last = null;
  for (let i = 0; i < 3; i++) change({ cards: { [`${car}_${i}`]: { x: -3000, y: 950, k: 1, z: 50 } } });
  const run1 = (n) => { if (fall <= 0) s = Math.min(1, s + n * (1 - run.wound * 0.06)); };
  const gap = () => { const x = ((off - HAND) % LEN + LEN) % LEN; return x > LEN / 2 ? x - LEN : x; }, live = () => off > HAND - LEN / 2;
  const grab = () => {
    if (fall > 0 || won || !live()) return;
    if (Math.abs(gap()) <= reach && s >= need) { won = true; return; }
    miss++; fall = 0.9; play('slap'); shake(0.7); alertBy(5);
    msg.textContent = Math.abs(gap()) > reach ? say.missed : say.slow; s *= 0.6;
  };
  ui.replaceChildren(msg, aids(aid(say.run, dash), aid(say.grab, grab)));
  const undraw = over((c) => {
    const near = live() && Math.abs(gap()) <= reach;
    deep(c, 200, () => { c.save(); c.globalAlpha = near ? 0.6 : 0.28; c.fillStyle = COLOR.BEAM; c.fillRect(HAND - reach, 420, reach * 2, 540); c.restore();
      if (!calm.matches) { c.strokeStyle = 'rgba(250,247,238,.7)'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 16; i++) { const x = 1200 - ((t * (500 + s * 700) + i * 137) % 1400), y = 960 + ((i * 53) % 70); c.moveTo(x, y); c.lineTo(x + 40 + s * 90, y); } c.stroke(); } });
    deep(c, 330, () => {
      c.save(); c.translate(WX, WY); c.beginPath(); c.arc(8, 12, 104, 0, 7); c.fillStyle = 'rgba(20,14,6,.35)'; c.fill(); c.rotate(spin); c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fillStyle = COLOR.BEAM; c.fill(); c.lineWidth = 8; c.strokeStyle = COLOR.INK; c.stroke();
      for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 92); c.stroke(); } c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fillStyle = COLOR.PAPER; c.fill(); c.stroke(); c.beginPath(); c.arc(0, -66, 20, 0, 7); c.fillStyle = COLOR.INK; c.fill(); c.restore();
      if (last === null && s < 0.1) arrow(c, WX + 140, WY - 60, Math.PI / 2, 0.9);
      tab(c, 800, WY + 20, 210, 110, say.tab, near && s >= need);
      gauge(c, 300, 90, 400, 26, s, s >= need ? COLOR.BEAM : RED); c.fillStyle = COLOR.INK; c.fillRect(300 + 400 * need, 82, 6, 42);
    });
  });
  let ang = 0;
  const unhand = hands({
    down: (x, y) => { if (y < 800) return false; if (x > 560) { grab(); return true; } last = [x, y]; ang = Math.atan2(y - WY, x - WX); return true; },
    move: (dx, dy) => { if (!last) return; const a = Math.atan2(last[1] + dy - WY, last[0] + dx - WX), d = Math.atan2(Math.sin(a - ang), Math.cos(a - ang)); ang = a; spin += d; run1(Math.min(0.05, Math.abs(d) * 0.045)); },
    up: () => { last = null; },
  });
  const undo = keys({ ArrowRight: dash, d: dash, ' ': grab, Enter: grab });
  await loop((dt) => {
    t += dt; fall = Math.max(0, fall - dt); s = Math.max(0, s - dt * tire);
    const rel = speed * (1 - s * 0.78); off += rel * dt; hero.trot = 0.35 + s * 0.65;
    const close = live() && Math.abs(gap()) < reach * 1.6;
    hero.to(fall > 0 ? POSE.trip : { ...POSE.run, lean: 10 + s * 16, f1: close ? 96 : POSE.run.f1, f2: close ? 8 : POSE.run.f2 }, 120, 15);
    const passed = Math.max(0, Math.floor((off - HAND) / LEN) + 1);
    if ((clack -= rel * dt + 200 * dt) <= 0) { clack = 330; hiss({ len: 0.07, vol: 0.4, freq: 420 }); }
    for (let i = 0; i < 3; i++) { const x = ((off % LEN) + LEN) % LEN + (i - 1) * LEN, id = Math.round((off - x) / LEN), o = cards.get(`${car}_${i}`); if (o) { o.x = id >= 0 && id <= CARS ? x - LADDER : -3000; o.to = {}; } }
    expect(live() && Math.abs(gap()) <= reach * 0.8 && s >= need ? 'grab' : s < 0.9 ? 'dash' : 'ready');
    return won || miss >= 4 || passed >= CARS;
  });
  expect(); undo(); play(won ? 'win' : 'crash'); hero.trot = 0; await wait(350); unhand(); undraw();
  return won;
}

/** 달리는 지붕 위의 hero를 오른쪽으로 끌었다 놓으면 뛰어내린다. 뛰어내린 곳의 id를, 끝까지 타면 end를 돌려준다.
 *  stops: [{ id, set, speed(0~1), text }, ...] 지나가는 차례대로. secs: 한 곳에서 기다리는 시간(초) */
export async function leap({ stops, hero: me, secs, end, say: given }) {
  const say = words(given, '', { jump: '뛰어내린다', stay: '더 간다', speed: '빠르기' });
  for (const [n, { id, set, speed, text }] of stops.entries()) {
    await stand(set);
    const hero = dolls.get(me), X = hero.t.x, left = fuse(), jump = () => { pick = 1; }, stay = () => { pick = 2; };
    let pick = 0, t = 0, clack = 0, drag = 0, held = false;
    ui.replaceChildren(hint(text), ...left.row, aids(aid(say.jump, jump)), button(say.stay, stay));
    const off = keys({ a: jump, b: stay });
    const undraw = over((c) => {
      if (!calm.matches) deep(c, 110, () => { c.strokeStyle = 'rgba(250,247,238,.6)'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 18; i++) { const x = 1200 - ((t * (300 + speed * 2400) + i * 151) % 1500), y = 300 + ((i * 97) % 720); c.moveTo(x, y); c.lineTo(x + 40 + speed * 220, y); } c.stroke(); });
      deep(c, 260, () => { const [x, y] = [hero.p.x + 40, 1000 - hero.p.lift - 90]; if (!held) { ring(c, x, y, 96); arrow(c, x + 150, y + 90, Math.PI / 4); }
        gauge(c, 300, 1080, 400, 26, speed, speed > 0.5 ? RED : COLOR.BEAM); c.fillStyle = COLOR.PAPER; c.font = '400 34px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.fillText(say.speed, 286, 1106); });
    });
    const unhand = hands({ down: () => { held = true; return true; }, move: (dx, dy) => { drag = clamp((dx + Math.max(0, dy)) / 170, 0, 1); }, up: (lost) => { held = false; if (!lost && drag > 0.6) pick = 1; drag = 0; } });
    expect(`leap${n}`);
    await loop((dt) => {
      t += dt; hero.t.x = X + drag * 120; hero.t.lean = mix(POSE.duck.lean, 20, drag);
      if ((clack -= dt) <= 0) { clack = 0.62 - speed * 0.45; hiss({ len: 0.06, vol: 0.45, freq: 420 }); hiss({ at: 0.09, len: 0.05, vol: 0.3, freq: 380 }); }
      if (run.timed) { left.burn(1 - t / secs, t > secs - 3); if (!pick && t >= secs) pick = 2; }
      return pick > 0 && t > 0.35;
    });
    expect(); off(); unhand(); play(pick === 1 ? 'swish' : 'tick');
    if (pick === 1) { change({ [me]: { x: 900, pose: 'leap', lift: 120, fast: true } }); await wait(420); undraw(); return id; }
    undraw();
  }
  return end;
}

/** 두 벽에 발을 벌려 딛고 오른다. 몸이 기우는 쪽 발을 눌러 버틴다. 세 번 떨어지면 거짓. */
export async function chimney({ set, hero: me, say: given }) {
  const say = words(given, 'start slipped lost', { left: '왼발', right: '오른발' });
  await stand(set);
  const msg = hint(say.start), hero = dolls.get(me), { x: X, lift: LOW } = hero.t, push = (d) => { v += d * 0.62; play('swish'); buzz(12); }, left = () => push(1), right = () => push(-1);
  ui.replaceChildren(msg, aids(aid(say.left, left), aid(say.right, right)));
  let x = 0.1, v = 0, h = 0, t = 0, falls = 0, scrape = 0;
  const off = keys({ ArrowLeft: left, ArrowRight: right }), wild = (1 + run.wound * 0.12) * (run.timed ? 1 : 0.6);
  const undraw = over((c) => deep(c, 240, () => {
    tab(c, 170, 1010, 230, 110, say.left, x < -0.12); tab(c, 830, 1010, 230, 110, say.right, x > 0.12);
    stripUp(c, 905, 200, 26, 640, Math.min(1, h));
  }));
  const unhand = hands({ down: (px) => { push(px < 500 ? 1 : -1); return true; } });
  await loop((dt) => {
    t += dt; v += (x * 1.5 + Math.sin(t * 1.9) * 0.55 + Math.sin(t * 0.7 + 1) * 0.5) * wild * dt; v *= 1 - 0.9 * dt; x += v * dt;
    if (Math.abs(x) < 0.44) { h += dt * 0.085; if ((scrape -= dt) <= 0) { scrape = 0.55; hiss({ len: 0.08, vol: 0.3, freq: 800 }); } }
    if (Math.abs(x) >= 1) { falls++; h = Math.max(0, h - 0.35); x = 0; v = 0; alertBy(8); play('crash'); shake(); hero.flinch('hurt', 700); msg.textContent = falls < 3 ? say.slipped : say.lost; }
    hero.t.rot = clamp(x, -1, 1) * 30; hero.t.x = X + x * 50; hero.t.lift = LOW + Math.min(1, h) * 240; const kick = calm.matches ? 0 : Math.sin(t * 5) * 7; hero.t.l1 = POSE.spread.l1 + kick; hero.t.m1 = POSE.spread.m1 + kick;
    expect(x + v * 0.35 < -0.16 ? 'footL' : x + v * 0.35 > 0.16 ? 'footR' : 'steady'); return h >= 1 || falls >= 3;
  });
  expect(); off(); hero.t.rot = 0; play(h >= 1 ? 'win' : 'thud'); await wait(300); unhand(); undraw();
  return h >= 1;
}
