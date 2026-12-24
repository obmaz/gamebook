// 종이 인형극에서 손으로 하는 놀이. 모두 글쇠나 숨은 단추(.aid)로도 할 수 있다.
// cv.dataset.cue에는 지금 해야 할 손짓이 적힌다. 점검 도구(tools/cuts/paper-check.mjs)가 이것을 보고 논다.
import { run, stage, ui, wait, make, clamp, loop, play, hiss, calm, flash, alertBy, hurt, keys, hold, ask, hint, pouch, button } from '../../engine/core.js';
import { cv, at, spot, scene, change, dolls, cards, over, hands, deep, picture, straw, arrow, tab, lightAt, burst, shake, buzz, mix, pop, COLOR } from '../../engine/stage.js';
import { POSE } from '../../engine/poses.js';

const aid = (text) => { const b = make('button', 'aid', text); b.type = 'button'; return b; };
const expect = (what = '') => { cv.dataset.cue = what; };

/* ---------- 감방 뒤지기 ---------- */
const KIT = [['쇳조각', '<path d="M5 19 9 6l9 3-5 3 2 7z"/>'], ['밀짚', '<path d="M6 20 17 4M10 14l-3-3M13 10l4 1"/>'], ['세 마디', '<path d="M3 8h18v8H3zM9 8v4M15 8v4"/>']];
/** 물건에 달린 노란 꼬리표를 당겨 들춰 본다. 찾는 차례가 있다: 쇳조각 → 매트리스 속 밀짚 → 길이.
 *  만든 제비를 돌려준다: 'good', 길이가 틀리면 'bad', 그만두면 ''. */
export async function search() {
  await scene('wall', {
    light: 'night', isamu: { x: 470, pose: 'stand', dir: 1, z: 130 }, gab: { x: 250, pose: 'slump', dir: 1, z: 170 },
    cards: { bunk: { x: 725, y: 935, k: 0.66, z: 40 }, stool: { x: 640, y: 1010, k: 0.62, z: 230 }, blanket: { x: 270, y: 1030, k: 0.72, z: 260 } },
  });
  const msg = hint('모두 잠들었다. 흰 제비를 만들 만한 것을 찾아라. 꼬리표를 당겨 들춰 본다.'), bag = pouch(KIT); msg.classList.add('long');
  let iron = false, size = false, found = false, stop = false;
  const unmark = over((c) => deep(c, -28, () => { // 벽에 그은 금
    c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = 0.75; c.beginPath();
    for (let i = 0; i < 9; i++) { const x = 130 + (i % 5) * 26, y = 330 + Math.floor(i / 5) * 90; if (i === 4) { c.moveTo(118, y + 52); c.lineTo(224, y + 12); } else { c.moveTo(x, y); c.lineTo(x + 3, y + 62); } }
    c.stroke();
  }));
  const spots = [
    ['위 침대', 'bunk', 640, 585, () => {
      if (!iron) return '매트리스 속에서 밀짚이 바스락거린다. 하지만 겉이 단단히 꿰매져 있어 손으로는 뜯을 수 없다.';
      found = true; play('swish');
      return '쇳조각으로 실밥을 끊고 밀짚을 한 가닥 뽑았다. 두목이 쓰는 제비와 같은 밀짚이다. 이제 길이만 맞으면 된다.';
    }],
    ['아래 침대', 'bunk', 800, 835, (b) => {
      b.disabled = true; alertBy(14); play('thud'); shake(0.7); dolls.get('isamu')?.flinch('startled', 1500);
      return '두목의 부하가 자고 있었다. 뒤척이는 그의 옆에서 한참 숨을 죽였다. 여기는 다시 건드리지 말자.';
    }],
    ['벽', null, 190, 480, () => { size = true; return '손톱으로 그은 금이 줄지어 있다. 누군가 제비뽑기 때마다 제비를 대고 그은 자국이다. 길이는 모두 손가락 세 마디.'; }],
    ['나무 의자', 'stool', 640, 955, () => {
      if (iron) return '헐거운 쇳조각은 이미 떼어 냈다.';
      iron = true; play('keys'); alertBy(5);
      return '다리 이음새에서 쇳조각이 떨어져 나왔다. 끝이 날카롭다.';
    }],
    ['담요 더미', 'blanket', 270, 985, () => (run.flags.bread
      ? '담요 속에서 가브리엘이 속삭였다. “제비는 밀짚이오. 이 방에서 밀짚이 든 건 매트리스뿐이지.”'
      : '옆자리 사내가 눈을 뜨고 나를 보고 있었다. 말없이 턱으로 위 침대를 가리킨다.')],
  ];
  const box = make('div', 'tags'); stage.append(box);
  const tags = spots.map(([name, key, x, y, act]) => {
    const b = make('button', 'spot', name), card = cards.get(key), z = card?.z ?? -28; let from = null, did = false;
    const go = () => {
      if (found || b.disabled) return;
      did = true; play('beat'); buzz(15); msg.textContent = act(b); b.classList.add('seen');
      if (card) dolls.get('isamu').dir = x > dolls.get('isamu').p.x ? 1 : -1;
      if (iron) bag.own('쇳조각'); if (found) bag.own('밀짚'); if (size) bag.own('세 마디');
    };
    b.onpointerdown = (e) => { from = [e.clientX, e.clientY]; did = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = (e) => {
      if (!from || b.disabled) return;
      if (!did && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 26) go();
      if (!card) return;
      const k = key === 'bunk' ? 0.25 : 1, dx = (e.clientX - from[0]) * k, dy = (e.clientY - from[1]) * k, far = Math.hypot(dx, dy) || 1, cut = Math.min(1, 46 / far);
      card.dx = dx * cut * 2.4; card.dy = Math.min(10, dy * cut * 2.4); card.rot = card.dx * (key === 'bunk' ? 0.0006 : 0.0016);
    };
    b.onpointerup = b.onpointercancel = () => { from = null; };
    b.onclick = () => { if (!did) go(); did = false; };
    box.append(b);
    return () => { if (!from && card) { card.dx *= 0.8; card.dy *= 0.8; card.rot *= 0.8; } const [X, Y] = spot(x + (card?.dx ?? 0), y + (card?.dy ?? 0), z); b.style.left = `${X}px`; b.style.top = `${Y}px`; };
  });
  const quit = make('button', 'next', '그만두고 눕는다'); quit.type = 'button'; quit.onclick = () => { stop = true; };
  ui.replaceChildren(msg, quit);
  expect('search');
  await loop(() => { for (const t of tags) t(); return stop || found; });
  expect(); box.remove();
  if (!found) { unmark(); bag.remove(); return ''; }
  quit.remove();
  await new Promise((r) => { const b = button('자른다', r); ui.append(b); b.focus({ preventScroll: true }); });
  const cut = await ask({
    text: size ? '벽의 금을 떠올려라. 어느 길이로 자를까?' : '두목의 제비는 얼마나 길었더라? 벽을 살펴보지 않아 짐작할 수밖에 없다.',
    names: ['두 마디', '세 마디', '네 마디'], calmly: true,
  });
  unmark(); bag.remove();
  return cut === 1 ? 'good' : 'bad';
}

/* ---------- 제비뽑기 ---------- */
/** 통에 꽂힌 제비를 손으로 뽑는다. 검은 제비만 뻣뻣해서, 흔들릴 때도 손으로 휘어 볼 때도 잘 휘지 않는다. 검은 제비를 뽑으면 참. */
export async function drawLot() {
  await scene('wall', { light: 'riot', boss: { x: 800, pose: 'offer', dir: -1, z: 90 }, isamu: { x: 180, pose: 'stand', dir: 1, z: 100 }, cards: { sitL: { x: 220, k: 0.8, z: 30 }, sitR: { x: 790, k: 0.8, z: 30 } } });
  const black = Math.floor(Math.random() * 3), FUSE = 14, base = [450, 500, 550], tip = [330, 500, 670], TOP = 330, MOUTH = 690;
  const pulls = [0, 0, 0], bends = [0, 0, 0]; let pick = -1, held = -1, t = 0, rattle = 0, out = 0;
  const msg = hint(run.flags.bread ? '가브리엘이 말했다. 검은 제비는 불에 그슬려 뻣뻣하다고. 잡고 옆으로 휘어 본 뒤, 위로 끝까지 당겨 뽑아라!' : '제비 셋 가운데 하나만 움직임이 다르다. 잡아서 살펴보고, 위로 끝까지 당겨 뽑아라!');
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  const row = make('div', 'aids');
  [0, 1, 2].forEach((i) => { const b = aid(`${i + 1}번 제비를 뽑는다`); b.onclick = () => { pick = i; }; row.append(b); });
  ui.replaceChildren(msg, ...(run.timed ? [fuse] : []), row);
  const undraw = over((c) => deep(c, 300, () => {
    const can = picture('can'), k = 1.35, sway = calm.matches ? 0 : Math.sin(t * 9) * 0.03 * (pick < 0 && held < 0 ? 1 : 0);
    c.translate(500, 1090); c.rotate(sway); c.translate(-500, -1090);
    c.save(); c.globalAlpha = 0.34; c.fillStyle = '#14120e'; c.beginPath(); c.ellipse(520, 1092, 190, 26, 0, 0, 7); c.fill(); c.restore();
    c.drawImage(can, 500 - (can.width * k) / 2, 1100 - can.height * k, can.width * k, can.height * k);
    for (let i = 0; i < 3; i++) {
      const up = i === pick ? 300 + out * 300 : pulls[i] * 300, slope = (tip[i] - base[i]) / (MOUTH - TOP), x1 = tip[i] + slope * up + bends[i], y1 = TOP - up * 0.8 + Math.abs(bends[i]) * 0.3;
      const x0 = base[i] + (i === pick ? slope * up : 0), y0 = MOUTH - (i === pick ? up * 0.8 : 0);
      c.lineCap = 'round';
      const done = i === pick, inks = [[31, COLOR.EDGE], [27, COLOR.PAPER], [20, COLOR.INK], [12, done ? (i === black ? '#3a342c' : COLOR.BEAM) : '#fff6d2']];
      for (const [w, col] of inks) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - bends[i] * 0.9, (y0 + y1) / 2, x1, y1); c.stroke(); }
      if (pick < 0) { c.fillStyle = held === i ? COLOR.BEAM : COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.arc(x1, y1 - 6, 40, 0, 7); c.fill(); c.stroke(); c.fillStyle = COLOR.INK; c.font = '44px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x1, y1 - 3); }
    }
    if (pick < 0 && held < 0) arrow(c, 500, TOP - 105, -Math.PI / 2, 0.9);
  }));
  const unhand = hands({
    down: (x, y) => { if (y > 1000 || pick >= 0) return false; const near = [0, 1, 2].map((i) => Math.abs(at(mix(tip[i], base[i], clamp((y - TOP) / (MOUTH - TOP), 0, 1)), 0, 300)[0] - x)); held = near.indexOf(Math.min(...near)); if (near[held] > 130) { held = -1; return false; } play('tick'); buzz(10); return true; },
    move: (dx, dy) => { if (held < 0) return; pulls[held] = clamp(-dy / 250, 0, 1); const b = clamp(dx, -130, 130) * (held === black ? 0.1 : 0.8); bends[held] = b; if (pulls[held] >= 1) pick = held; },
    up: () => { held = -1; },
  });
  const off = keys(Object.fromEntries([...'abc123'].map((k, i) => [k, () => { pick = i % 3; }])));
  expect('lot');
  await loop((dt) => {
    t += dt; rattle -= dt;
    const wave = calm.matches ? 0.8 : Math.sin(t * 9) * (0.55 + 0.45 * Math.sin(t * 1.7));
    if (rattle <= 0 && held < 0) { rattle = 0.35; hiss({ len: 0.06, vol: 0.18, freq: 2600, type: 'bandpass' }); }
    for (let i = 0; i < 3; i++) if (i !== held) { pulls[i] *= Math.exp(-dt * 12); bends[i] = mix(bends[i], wave * (i === black ? 5 : 44), Math.min(1, dt * 20)); }
    if (run.timed) {
      fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / FUSE, 0, 1)})`; fuse.classList.toggle('hot', t > FUSE * 0.65);
      if (pick < 0 && t >= FUSE) pick = 1; // 두목이 가운데 것을 쥐여 준다
    }
    return pick >= 0;
  });
  expect(); off(); unhand();
  const hit = pick === black;
  play(hit ? 'crash' : 'thud'); shake(hit ? 1 : 0.4); dolls.get('isamu').look(hit ? 'startled' : ''); bends[pick] = 0;
  ui.replaceChildren(hint(hit ? '검은 제비다!' : '흰 제비다.'));
  let u = 0; await loop((dt) => { u += dt; out = 1 - Math.exp(-u * 6); return u > 1.1; });
  undraw();
  return hit;
}

/* ---------- 바꿔치기 ---------- */
/** 두목이 고개를 돌린 동안만 소매 속 흰 제비를 밀어낸다. 보고 있을 때 움직이면 걸린다. 들키지 않고 끝내면 참. */
export async function swap() {
  const lives = run.flags.straw === 'good' ? 3 : 2, X0 = 230, X1 = 770, Y = 1075;
  // 가브리엘이 검은 제비를 뽑았으면 이사무가 뒤에서 가브리엘의 손에 밀어 준다
  const own = run.flags.mine, mine = { pose: 'hold', dir: 1, z: 190 };
  await scene('wall', { light: 'riot', boss: { x: 740, pose: 'cross', dir: -1, z: 120, face: '' }, ...(own ? { isamu: { x: 300, ...mine } } : { gab: { x: 370, ...mine }, isamu: { x: 140, pose: 'offer', dir: 1, z: 150, face: '' } }), cards: { sitL: { x: 200, k: 0.8, z: 30 }, sitR: { x: 800, k: 0.8, z: 30 } } });
  const boss = dolls.get('boss'), hero = dolls.get(own ? 'isamu' : 'gab');
  const say = '두목이 고개를 돌린 동안만 노란 탭을 오른쪽으로 민다. 돌아보면 멈춰라!';
  const msg = hint(lives === 2 ? `자른 길이가 어딘가 다르다. 들키기 쉽다. ${say}` : say);
  const b = aid('누르고 있으면 밀어 넣는다'), row = make('div', 'aids'); row.append(b);
  ui.replaceChildren(msg, row);
  const h = hold(b, [' ', 'Enter', 'ArrowRight']);
  let v = 0, aim = 0, from = 0, grabbed = false, seen = true, left = 1.2, grace = 0.6, caught = 0, warn = 0, over1 = false;
  hero.item = (c, d) => { // 검은 제비가 소매로 들어가고 흰 제비가 나온다
    const a = 0.2 * Math.sign(d.p.way * d.rig.d);
    if (v < 0.97) straw(c, 0, 20, a - 0.12, 40 + 90 * (1 - v), true); straw(c, 6, 20, a + 0.12, 20 + 110 * v, false);
  };
  const undraw = over((c) => {
    deep(c, 300, () => {
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.roundRect(X0 - 60, Y - 14, X1 - X0 + 120, 28, 14); c.fill(); c.stroke();
      c.fillStyle = COLOR.BEAM; c.beginPath(); c.roundRect(X0 - 54, Y - 8, (X1 - X0) * v + 54, 16, 8); c.fill();
      const x = X0 + (X1 - X0) * v; tab(c, x, Y, 170, 92, '흰 제비', !seen);
      if (!seen && !grabbed && !over1) arrow(c, x + 160, Y, 0);
    });
    // 두목의 눈길: 보고 있으면 붉은 종이띠가 이사무의 손까지 뻗는다
    if (seen) { const m = at(...boss.mouth, boss.z), f = at(...hero.fist, hero.z); c.globalAlpha = 0.5 + 0.2 * Math.sin(warn * 20); c.fillStyle = '#ff5340'; c.beginPath(); c.moveTo(m[0], m[1] - 40); c.lineTo(f[0] + 40, f[1] - 70); c.lineTo(f[0] + 40, f[1] + 60); c.closePath(); c.fill(); }
  });
  const unhand = hands({
    down: (x, y) => { const q = at(X0 + (X1 - X0) * v, Y, 300); if (Math.hypot(x - q[0], (y - q[1]) * 1.2) > 170) return false; grabbed = true; from = v; aim = v; return true; },
    move: (dx) => { aim = clamp(from + dx / (X1 - X0), 0, 1); },
    up: () => { grabbed = false; aim = v; },
  });
  boss.headBack = false;
  await loop((dt) => {
    left -= dt; warn = Math.max(0, warn - dt);
    // 돌아보기 직전에 눈썹이 꿈틀한다: 고개가 살짝 들린다
    boss.t.head = !seen && left < 0.45 ? 14 : POSE.cross.head;
    if (left <= 0) {
      seen = !seen; grace = 0.34; boss.headBack = !seen;
      left = seen ? 0.9 + Math.random() * 1.1 : (1.3 + Math.random() * 1.2) * (run.timed ? 1 : 1.6) * (1 - run.alert * 0.003);
      play(seen ? 'beat' : 'swish');
    }
    if (seen) grace -= dt;
    const want = h.on ? 1 : grabbed ? aim : v, go = want > v + 0.012;
    if (go && !(seen && grace <= 0)) v = Math.min(want, v + dt * (h.on ? 0.24 - run.wound * 0.015 : 0.42 - run.wound * 0.03));
    if (go && seen && grace <= 0) {
      caught++; h.drop(); grabbed = false; alertBy(12); v = Math.max(0, v - 0.12); aim = v; warn = 1; play('slap'); shake(0.8);
      left = Math.max(left, 0.8); grace = 0.6; // 놀라서 다시 눌러도 연달아 걸리지 않게
      msg.textContent = caught < lives ? `“방금 손이 움직였나?” 두목의 눈이 가늘어졌다. ${lives - caught === 1 ? '한 번만 더 걸리면 끝이다.' : ''}` : '들켰다!';
    }
    expect(seen ? 'still' : left < 0.3 ? 'still' : 'slide');
    return v >= 0.985 || caught >= lives;
  });
  over1 = true; expect(); h.end(); unhand(); undraw(); boss.headBack = false; const won = v >= 0.985;
  hero.item = null;
  play(won ? 'win' : 'crash');
  await wait(400);
  return won;
}

/* ---------- 주먹다짐 ---------- */
/** 겨누는 동안 아래로 당겨 피하고, 빈틈에 주먹을 뒤로 당겼다 놓는다. 두 번 맞히면 이긴다. 세 번 찢어지면 밀린다.
 *  돌려주는 값: { won, torn } */
export async function brawl() {
  const HX = 280, BX = 730, G = POSE.guard;
  await scene('wall', { light: 'riot', isamu: { x: HX, pose: 'guard', dir: 1, z: 215, size: 0.6, item: null }, boss: { x: BX, pose: 'guard', dir: -1, z: 150, size: 0.6, item: null }, cards: { men: { x: 480, y: 950, k: 0.92, z: 30 } } });
  const hero = dolls.get('isamu'), boss = dolls.get('boss');
  const msg = hint('두목이 주먹을 쥐었다.'), b1 = aid('누르고 있으면 피한다'), b2 = aid('눌렀다 놓으면 주먹을 날린다'), row = make('div', 'aids'); row.append(b1, b2);
  ui.replaceChildren(msg, row);
  const h1 = hold(b1, ['ArrowDown', 's']), h2 = hold(b2, ['ArrowLeft', 'a']);
  let st = 'wait', tm = 0, crouch = 0, duck = 0, pull = 0, arm = false, wound = false, hits = 0, torn = 0, power = 0, hit = false, T = 0, knew = false;
  const set = (s) => { st = s; tm = 0; }, tell = (s) => { if (msg.textContent !== s) { msg.textContent = s; document.getElementById('say').textContent = s; } };
  const slack = (run.timed ? 1 : 1.8) * (1 - run.wound * 0.08);
  const strike = () => { if (st === 'open' && pull > 0.08) { power = pull; hit = false; set('punch'); } pull = 0; };
  const undraw = over((c) => {
    const on = st === 'wind', Y = 1062 + Math.max(duck, h1.on ? 1 : 0) * 52;
    deep(c, 330, () => {
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 4;
      tab(c, 300, Y + 6, 150, 92, '피하기', on); c.fillStyle = '#e9e1cd'; c.fillRect(210, 1002, 180, 14); c.strokeRect(210, 1002, 180, 14);
      if (on && duck < 0.3) arrow(c, 430, 1076, Math.PI / 2);
    });
    if (st === 'open') deep(c, 280, () => {
      const [x, y] = hero.fist; c.beginPath(); c.arc(x, y, 58, 0, 7); c.strokeStyle = COLOR.INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = COLOR.BEAM; c.lineWidth = 7; c.stroke();
      if (!pull) arrow(c, x - 120, y, Math.PI);
      else { c.fillStyle = COLOR.INK; c.fillRect(x - 64, y + 76, 128, 22); c.fillStyle = pull > 0.45 ? '#ff5340' : COLOR.BEAM; c.fillRect(x - 60, y + 80, 120 * pull, 14); }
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
      boss.to({ ...G, x: BX, lean: 6 + Math.sin(T * 3) * 2 }); boss.look('');
      if (tm > 0.8 * quick) { set('wind'); boss.to({ ...POSE.wind, x: BX + 15 }, 46, 11); tell(knew ? '또 온다. 당겨서 피해!' : '주먹이 온다! 아래 종이 탭을 당기고 있어라.'); }
    } else if (st === 'wind') {
      if (tm > (knew ? 1.15 : 2.6) * quick * slack || (!knew && crouch > 0.8 && tm > 0.9)) { set('swing'); boss.to({ ...POSE.swing, x: 640 }, 330, 26); play('swish'); }
    } else if (st === 'swing') {
      if (tm > 0.13) {
        if (crouch > 0.55) { knew = true; set('open'); burst(360, 330, '휙', 0); tell('피했다! 주먹을 뒤로 당겼다 놓아라.'); } else {
          set('ouch'); torn++; hero.tears.push({ tape: 0, taped: false }); hero.look('hurt'); hero.to({ ...POSE.choke, x: HX - 60, f1: 70, f2: 30, lean: -24 }, 230, 17);
          burst(345, 420, '퍽', 78); play('slap'); shake(1); tell(torn > 2 ? '더는 버틸 수 없다!' : '맞았다! 종이가 찢어졌다.');
        }
      }
    } else if (st === 'ouch') {
      if (tm > 0.8) for (const r of hero.tears) r.taped = true;
      if (tm > 1.6) { if (torn > 2) return true; hero.look(''); set('wait'); }
    } else if (st === 'open') {
      if (tm > 0.12 && tm < 0.12 + dt * 1.5) boss.to({ ...POSE.over, x: 700 }, 70, 13);
      if (tm > (hits ? 4.2 : 9) * slack && !arm) { tell('늦었다. 두목이 다시 자세를 잡는다.'); set('wait'); }
    } else if (st === 'punch') {
      hero.look('shout'); hero.to({ ...POSE.punch, x: HX + 70 + power * 50 }, tm < 0.5 ? 420 : 110, tm < 0.5 ? 30 : 16);
      if (tm > 0.1 && !hit) {
        hit = true;
        if (power > 0.45) { hits++; boss.look(hits > 1 ? 'dizzy' : 'hurt'); burst(hero.fist[0] + 30, hero.fist[1], hits > 1 ? '콰당' : '퍽', 62 + power * 26); boss.to({ ...POSE.fly, x: hits > 1 ? 800 : 775 }, 200, 17); play(hits > 1 ? 'crash' : 'thud'); shake(1); tell(hits > 1 ? '한 방 먹였다!' : '제대로 들어갔다! 한 번 더.'); } else { burst(hero.fist[0] + 20, hero.fist[1], '톡', 46); play('tick'); tell('너무 약하다. 더 멀리 당겨라.'); }
      }
      if (tm > 0.95) { if (hits > 1) return true; set(power > 0.45 ? 'wait' : 'open'); }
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
  if (won) boss.to({ ...POSE.down, x: 800 }, 60, 11);
  await wait(won ? 700 : 300);
  hero.look(''); hero.t.size = boss.t.size = 0.54;
  return { won, torn };
}

/* ---------- 창살 자르기 (3장) ---------- */
/** 쇠톱을 옆으로 밀고 당긴다. 창밖으로 간수가 지나가는 동안에는 멈춰야 한다. */
export async function saw() {
  await scene('ward', { light: 'night' });
  const say = '쇠톱을 잡고 좌우로 밀어 창살을 잘라라. 창밖에 간수가 보이면 멈춘다!', msg = hint(say), row = make('div', 'aids'), b1 = aid('민다'), b2 = aid('당긴다'); row.append(b1, b2);
  ui.replaceChildren(msg, row);
  let v = 0, x = 0, side = 0, t = 0, near = 0, quiet = 3, foot = 0, held = false, from = 0, sound = 0, bits = 0, push = 0;
  const X = 500, Y = 560;
  const undraw = over((c) => {
    deep(c, 40, () => { c.fillStyle = '#101c33'; c.fillRect(268, 190, 464, 690); c.fillStyle = '#d9e2ef'; c.beginPath(); c.arc(640, 290, 34, 0, 7); c.fill(); });
    const guard = dolls.get('guard'); if (guard?.parts) { const [x0, y0] = at(268, 190, 40), [x1, y1] = at(732, 880, 40); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); guard.draw(c); c.restore(); }
    deep(c, 130, () => {
      const g = picture('grille'), k = 1.12, w = g.width * k, h = g.height * k;
      c.save(); c.globalAlpha = 0.35; c.drawImage(g, X - w / 2 + 14, 535 - h / 2 + 18, w, h); c.restore(); c.drawImage(g, X - w / 2, 535 - h / 2, w, h);
      const deepCut = 34 * v; c.fillStyle = COLOR.INK; c.beginPath(); c.moveTo(X - 22, Y - 10); c.lineTo(X - 22 + deepCut + 8, Y); c.lineTo(X - 22, Y + 10); c.closePath(); c.fill();
    });
    deep(c, 260, () => {
      const s = picture('strip'), w = s.width, h = s.height;
      c.save(); c.translate(X - 30 + x, Y + 6); c.rotate(-0.04);
      c.save(); c.globalAlpha = 0.35; c.drawImage(s, -w / 2 + 10, -h / 2 + 14); c.restore(); c.drawImage(s, -w / 2, -h / 2);
      tab(c, w / 2 + 10, 0, 130, 88, '톱', !(near > 0)); c.restore();
      if (!held && near <= 0) { arrow(c, X + 210 + x, Y - 100, x > 0 ? Math.PI : 0); }
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(280, 965, 440, 30); c.fill(); c.stroke(); c.fillStyle = near > 0 ? '#ff5340' : COLOR.BEAM; c.fillRect(284, 969, 432 * Math.min(1, v), 22);
    });
  });
  const rub = (d) => { // d: 이번에 민 거리
    if (d < 0.5) return;
    if (near > 0.5 && near < 2.1) {
      play('siren'); alertBy(14); shake(0.8); near = 0.5; held = false; push = 0; v = Math.max(0, v - 0.08); msg.textContent = '소리를 들은 것 같다! 멈춰라.';
      if (run.alert >= 100) { hurt(); run.alert = 60; alertBy(0); msg.textContent = '간수의 곤봉이 날아왔다. 그래도 창살은 들키지 않았다.'; }
      return;
    }
    v += (d / 3000) * (1 - run.wound * 0.08); sound -= d; bits += d;
    if (sound < 0) { sound = 120; hiss({ len: 0.12, vol: 0.4, freq: x > 0 ? 3200 : 2500, type: 'bandpass' }); buzz(8); }
    if (bits > 260) { bits = 0; burst(X, Y, '슥', 0); }
  };
  const move = (to) => { const n = clamp(to, -110, 110), d = Math.abs(n - x); x = n; rub(d); };
  const unhand = hands({ down: (px, py) => { held = Math.abs(py - Y) < 190; from = x; return held; }, move: (dx) => { if (held) move(from + dx); }, up: () => { held = false; } });
  const stroke = (k) => { if (k !== side) return; side = 1 - side; push = k ? 1 : -1; };
  b1.onclick = () => stroke(0); b2.onclick = () => stroke(1);
  const off = keys({ ArrowLeft: () => stroke(0), ArrowRight: () => stroke(1) });
  await loop((dt) => {
    t += dt;
    if (push) { const to = x + push * dt * 900; move(to); if (Math.abs(to) >= 110) push = 0; }
    if (near > 0) {
      near -= dt; foot -= dt;
      if (foot <= 0) { foot = 0.42; hiss({ len: 0.08, vol: near < 2.1 ? 0.8 : 0.35, freq: 380 }); }
      if (near <= 0) { quiet = 2.4 + Math.random() * 2.4; msg.textContent = say; change({ guard: null }); }
    } else if ((quiet -= dt) <= 0) { near = 3; foot = 0; msg.textContent = '발소리다… 멈춰라!'; change({ guard: { outside: true, x: 160, pose: 'wary', dir: 1, z: -20, size: 0.5 } }); change({ guard: { x: 860, pace: 235 } }); }
    expect(near > 0 ? 'still' : side ? 'sawR' : 'sawL');
    return v >= 1;
  });
  expect(); off(); unhand(); undraw(); change({ guard: null });
  play('keys'); burst(500, 560, '툭', 80); shake(0.5); await wait(500);
}

/* ---------- 젖은 옷 던지기 (3장) ---------- */
/** 옷을 뒤로 당겼다 놓아 담 위로 던진다. 당긴 만큼 멀리 날아간다. 맞는 힘은 자에 노란 칸으로 보인다. */
export async function throwShirt() {
  await tower({ isamu: { wear: 'bare', item: 'shirt', pose: 'up', face: '' } });
  const msg = hint('젖은 죄수복을 담 위로 던져라! 뒤로 당겨 자의 노란 칸에 맞추고 놓는다.'), b = aid('누르고 있다가 놓으면 던진다'), row = make('div', 'aids'); row.append(b); ui.replaceChildren(msg, row);
  const h = hold(b, [' ', 'Enter']), hero = dolls.get('isamu');
  let t = 0, pull = 0, grabbed = false, was = false, fly = 0, power = 0, mid = 0.7, w = 0.24 - run.wound * 0.02, done = false, charge = 0;
  const now = () => (h.on ? 0.5 - 0.5 * Math.cos(charge * 2.7) : clamp(pull + (calm.matches ? 0 : Math.sin(t * 7) * 0.05 * pull), 0, 1));
  const toss = () => { if (fly) return; const p = now(); if (p < 0.12) return; power = p; fly = 0.001; hero.leave(); change({ isamu: { pose: 'punch', fast: true, lift: 292 } }); play('swish'); };
  const undraw = over((c) => deep(c, 250, () => {
    const [x, y] = hero.fist, X = 690, Y0 = 860, H = 460, p = fly ? power : now();
    c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(X, Y0 - H, 62, H); c.fill(); c.stroke();
    c.fillStyle = COLOR.BEAM; c.fillRect(X + 4, Y0 - H * (mid + w / 2), 54, H * w); for (let i = 1; i < 10; i++) { c.fillStyle = COLOR.INK; c.fillRect(X, Y0 - (H * i) / 10, i % 5 ? 16 : 28, 4); }
    c.fillStyle = '#ff5340'; c.strokeStyle = COLOR.INK; c.beginPath(); c.moveTo(X - 6, Y0 - H * p); c.lineTo(X - 48, Y0 - H * p - 24); c.lineTo(X - 48, Y0 - H * p + 24); c.closePath(); c.fill(); c.stroke();
    if (fly) { const s = picture('shirt'), k = 0.42, u = Math.min(1, fly / 0.5), hx = mix(x, 560, u), top = done || Math.abs(power - mid) <= w / 2 + 0.01 ? 275 : power < mid ? 400 : 60, hy = mix(y, top, u) - Math.sin(u * Math.PI) * 70; c.save(); c.translate(hx, hy); c.rotate((1 - u) * 4); c.drawImage(s, -s.width * k / 2, -20, s.width * k, s.height * k); c.restore(); }
    else if (!grabbed) { c.beginPath(); c.arc(x, y, 60, 0, 7); c.strokeStyle = COLOR.INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = COLOR.BEAM; c.lineWidth = 7; c.stroke(); arrow(c, x - 80, y + 90, Math.PI * 0.75, 0.9); }
  }));
  const unhand = hands({ down: (x, y) => { if (fly) return false; grabbed = y < 900; return grabbed; }, move: (dx, dy) => { pull = clamp(Math.hypot(Math.min(0, dx), Math.max(0, dy)) / 270, 0, 1); }, up: (lost) => { if (grabbed && !lost) toss(); grabbed = false; pull = 0; } });
  await loop((dt) => {
    t += dt; if (h.on) { charge += dt; was = true; } else if (was) { was = false; h.on = true; toss(); h.on = false; charge = 0; }
    const p = now(); if (!fly) hero.to({ ...POSE.up, f1: mix(172, 250, p), lean: 2 - p * 10, lift: 292 }, 200, 20);
    if (h.on) expect(Math.abs(p - mid) < w * 0.3 ? 'loose' : 'charge'); else expect('charge');
    if (fly) {
      fly += dt;
      if (fly > 0.62) {
        if (Math.abs(power - mid) <= w / 2 + 0.01) { done = true; return true; }
        alertBy(6); play('slap'); shake(0.5); msg.textContent = power < mid ? '힘이 모자라 옷이 미끄러졌다. 다시!' : '너무 세게 던졌다. 다시!';
        w = Math.min(0.34, w + 0.05); mid = 0.45 + Math.random() * 0.35; fly = 0; change({ isamu: { item: 'shirt' } });
      }
    }
    return false;
  });
  play('slap'); buzz(40); await wait(500);
  expect(); h.end(); unhand(); undraw();
}
/** 가브리엘의 어깨 위에 올라선 이사무 */
export const tower = (o = {}, more = {}) => {
  const size = 0.29;
  return scene('yard', { light: 'night', beam: true, view: [500, 600, 1.28], gab: { x: 460, pose: 'boost', dir: 1, z: 170, size, face: '', item: null, ...o.gab }, isamu: { x: 474, pose: 'up', dir: 1, z: 160, size, lift: 292, item: null, ...o.isamu }, ...more });
};

/* ---------- 담 오르기 (3장) ---------- */
const HIGH = 1360, STEP = 95;
/** 두 손잡이를 번갈아 아래로 당겨 오른다. 서치라이트 안에서 움직이면 들킨다.
 *  경계도가 가득 차면 멈춘 높이를 돌려주고, 끝까지 오르면 0을 돌려준다. */
export async function climb(from) {
  await scene('yard', { light: 'night' });
  const msg = hint('두 손잡이를 번갈아 아래로 당겨 올라라. 불빛이 지나갈 땐 멈추고 숨을 죽여라!'), bl = aid('왼손을 당긴다'), br = aid('오른손을 당긴다'), row = make('div', 'aids'); row.append(bl, br); ui.replaceChildren(msg, row);
  let y = from || 0, base = y, side = 0, pull = 0, held = -1, auto = 0, stun = 0, t = 0, lx = -160, dir = 1, rest = 0.6, lit = false, near = false, still = 0, snd = 0;
  const arms = [0, 0]; // 0이면 뻗은 팔, 1이면 당긴 팔
  const rows = (c, bright) => { // 벽돌은 이어 붙이고 담 꼭대기는 끝에 나온다
    const i = picture('yard'), cut = 300, h = 700, base0 = 48 - (HIGH - y);
    c.drawImage(i, 0, 0, 1000, 1000, 48, base0, 904, 1000);
    for (let k = 0, top = base0 + 1000; top < 930; k++, top += h - 2) { if (top + h < 40) continue; c.save(); if (k % 2 === 0) { c.translate(0, top + h); c.scale(1, -1); } else c.translate(0, top); c.drawImage(i, 0, cut, 1000, h, 48, 0, 904, h); c.restore(); }
    c.globalCompositeOperation = 'multiply'; c.fillStyle = bright ? '#fff3b0' : '#8fa9cc'; c.fillRect(48, 48, 904, 868); c.globalCompositeOperation = 'source-over';
  };
  const part = (c, n, x, yy, rot, ax, ay, flip = 1, k = 0.92) => { const i = picture(n); c.save(); c.translate(x, yy); c.scale(flip, 1); c.rotate(rot); c.shadowColor = 'rgba(10,8,4,.5)'; c.shadowBlur = 10; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.drawImage(i, -i.width * ax * k, -i.height * ay * k, i.width * k, i.height * k); c.restore(); };
  const man = (c) => {
    const X = 500 + (stun > 0 ? Math.sin(t * 60) * 6 : 0), Y = 470;
    for (const s of [0, 1]) { const f = s ? -1 : 1, a = arms[1 - s]; part(c, 'climbL', X - f * 38, Y + 165, mix(0.12, -0.32, a), 0.86, 0.1, f); }
    for (const s of [0, 1]) { const f = s ? -1 : 1; part(c, 'climbA', X - f * 74, Y - 62, mix(0.02, -0.95, arms[s]), 0.5, 0.93, f, mix(0.92, 0.8, arms[s])); }
    part(c, 'climbB', X, Y, Math.sin(t * 1.5) * 0.01 + (arms[0] - arms[1]) * 0.05, 0.5, 0.5);
  };
  const undraw = over((c) => {
    deep(c, -24, () => { c.beginPath(); c.rect(48, 48, 904, 866); c.clip(); rows(c, false);
      c.save(); c.beginPath(); c.ellipse(lx, 480, 170, 230, 0.1, 0, 7); c.clip(); rows(c, true); c.restore(); });
    deep(c, 90, () => { c.beginPath(); c.rect(-20, 0, 1040, 960); c.clip(); man(c); lightAt(c, lx, 480, 170, 230); });
    deep(c, 330, () => {
      for (const s of [0, 1]) {
        const X = s ? 700 : 300, on = s === side && !lit && stun <= 0, Y = 1030 + (s === side ? pull : 0) * 80;
        c.fillStyle = '#e9e1cd'; c.strokeStyle = COLOR.INK; c.lineWidth = 4; c.fillRect(X - 9, 940, 18, Y - 940); c.strokeRect(X - 9, 940, 18, Y - 940); tab(c, X, Y, 190, 96, s ? '오른손' : '왼손', on);
        if (on && held < 0) arrow(c, X + (s ? -140 : 140), Y + 10, Math.PI / 2);
      }
      c.fillStyle = COLOR.PAPER; c.fillRect(850, 180, 26, 640); c.strokeRect(850, 180, 26, 640); c.fillStyle = COLOR.BEAM; c.fillRect(854, 816 - 632 * (y / HIGH), 18, 632 * (y / HIGH)); // 얼마나 올랐나
    });
  });
  const unhand = hands({
    down: (x, py) => { if (py < 880) return false; const s = x > 500 ? 1 : 0; if (s !== side || stun > 0) { play('tick'); return true; } held = s; return true; },
    move: (dx, dy) => { if (held === side) pull = Math.max(pull, clamp(dy / 85, 0, 1)); },
    up: () => { held = -1; },
  });
  const tug = (s) => { if (s === side && stun <= 0 && !auto) auto = 1; };
  bl.onclick = () => tug(0); br.onclick = () => tug(1);
  const off = keys({ ArrowLeft: () => tug(0), ArrowRight: () => tug(1) });
  const out = await loop((dt) => {
    t += dt; stun = Math.max(0, stun - dt); alertBy(dt * 0.7);
    if (auto) pull = Math.min(1, pull + dt * 3);
    const goal = base + pull * STEP, pace = 330 - run.wound * 30, old = y; y = Math.min(goal, y + pace * dt); const going = y - old > 0.4;
    still = going ? 0.12 : Math.max(0, still - dt);
    arms[side] = clamp((y - base) / STEP, 0, 1); arms[1 - side] = Math.max(0, arms[1 - side] - dt * 5);
    if (going && (snd -= dt) <= 0) { snd = 0.3; hiss({ len: 0.07, vol: 0.3, freq: 700 }); buzz(8); }
    if (pull >= 1 && y >= base + STEP - 0.5) { base = y; side = 1 - side; pull = 0; held = -1; auto = 0; }
    // 서치라이트: 좌우로 훑고 끝에서 잠깐 쉰다. 경계도가 높을수록 빠르다
    const fast = (290 + run.alert * 1.8) * (run.timed ? 1 : 0.7);
    if (rest > 0) rest -= dt; else { lx += dir * fast * dt; if (lx < -200 || lx > 1200) { dir *= -1; lx = clamp(lx, -200, 1200); rest = 0.4 + Math.random() * 1.1; } }
    const gap = Math.abs(lx - 500), was = lit; lit = gap < 185; near = !lit && gap < 185 + fast * 0.42 && Math.sign(500 - lx) === dir;
    if (lit && !was) still = 0;
    if (lit && going && stun <= 0 && (still = 0.12) && gap < 160) {
      alertBy(18); stun = 1.1; y = Math.max(0, base - STEP); base = y; pull = 0; auto = 0; held = -1; play('siren'); flash(true); shake(1); msg.textContent = '들켰다! 불빛 안에서는 움직이지 마라.';
    }
    expect(lit || near || stun > 0 ? 'freeze' : side ? 'climbR' : 'climbL');
    return y >= HIGH ? 'over' : run.alert >= 100 ? 'shot' : false;
  });
  expect(); off(); unhand();
  if (out === 'over') { play('slap'); await wait(250); }
  undraw();
  return out === 'over' ? 0 : Math.max(1, y);
}

/* ---------- 끌어올리기 (3장) ---------- */
/** 담 위에서 젖은 옷을 위로 거듭 당겨 가브리엘을 끌어올린다. 시간 안에 올리면 참. */
export async function haul() {
  await scene('yard', { light: 'night', beam: 180, view: [500, 440, 0.86], isamu: { wear: 'bare', x: 430, pose: 'reach', dir: 1, z: 130, size: 0.32, lift: 640, face: 'shout', item: null }, gab: { x: 640, pose: 'hang', dir: -1, z: 150, size: 0.32, lift: 60, face: 'shout', item: null } });
  const hero = dolls.get('isamu'), pal = dolls.get('gab'), msg = hint('가브리엘이 옷자락을 잡았다. 옷을 잡고 위로 거듭 당겨 끌어올려라!'), b = aid('당긴다'), row = make('div', 'aids'), fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>'; row.append(b);
  ui.replaceChildren(msg, ...(run.timed ? [fuse] : []), row);
  let v = 0.2 + 0.05 * (run.flags.bond ?? 1), t = 0, held = false, last = 0, tugging = 0, snd = 0; // 서로 믿는 만큼 단단히 잡는다
  const gain = (n) => { v += n * (1 - run.wound * 0.09); tugging = Math.min(1, tugging + n * 6); if ((snd -= n) <= 0) { snd = 0.08; play('thud'); buzz(12); } };
  const tug = () => gain(0.085);
  const undraw = over((c) => deep(c, 200, () => {
    const [x0, y0] = hero.fist, [x1, y1] = pal.fist; c.lineCap = 'round';
    for (const [w, col] of [[44, 'rgba(20,14,6,.3)'], [38, COLOR.PAPER], [30, COLOR.INK], [22, '#b9b7b0']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x0 + (w === 44 ? 10 : 0), y0); c.quadraticCurveTo((x0 + x1) / 2 + Math.sin(t * 5) * 8, (y0 + y1) / 2, x1 + (w === 44 ? 10 : 0), y1); c.stroke(); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; tab(c, mx, my, 150, 84, '당기기', true); if (!held) arrow(c, mx + 120, my, -Math.PI / 2);
    c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(190, 330, 34, 480); c.fill(); c.stroke(); c.fillStyle = v < 0.25 ? '#ff5340' : COLOR.BEAM; const u = clamp(v, 0, 1); c.fillRect(194, 806 - 472 * u, 26, 472 * u);
  }));
  const unhand = hands({ down: () => { held = true; last = 0; return true; }, move: (dx, dy) => { const up = last - dy; if (up > 0) gain(up * 0.0012); last = dy; }, up: () => { held = false; } });
  b.onclick = tug; const off = keys({ ' ': tug, Enter: tug, ArrowUp: tug });
  expect('haul');
  await loop((dt) => {
    t += dt; v = Math.max(0, v - dt * 0.2); tugging = Math.max(0, tugging - dt * 3);
    pal.t.lift = 40 + 440 * Math.min(1, v); hero.t.lean = POSE.reach.lean - tugging * 26; hero.t.f1 = POSE.reach.f1 + tugging * 24;
    if (run.timed) { fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / 9, 0, 1)})`; fuse.classList.toggle('hot', t > 6); }
    return v >= 1 || (run.timed && t >= 9);
  });
  expect(); off(); unhand(); undraw();
  return v >= 1;
}

/* ---------- 거짓말 짚기 (1장) ---------- */
/** 형사들의 말이 적힌 쪽지 셋. 시간이 맞지 않는 것을 짚는다. 틀리면 경계도가 오른다. 틀린 횟수를 돌려준다. */
export async function findLie(set) {
  await set({ det1: { x: 640, pose: 'over', dir: -1, z: 140, face: 'shout', item: null } });
  const lines = [['밀고 전화는 세 시 정각에 왔다. 네가 인형을 훔쳤다고 했지.', true], ['네 방 의자 옆에서 흙인형이 나왔다.'], ['트렁크에서는 코카인도 나왔다.']].sort(() => Math.random() - 0.5);
  const msg = hint('형사들의 말 가운데 시간이 맞지 않는 것이 있다. 짚어 내라!'), box = make('div', 'notes');
  let done = false, miss = 0;
  for (const [text, lie] of lines) {
    const b = make('button', 'note', `“${text}”`); b.type = 'button';
    b.onclick = () => {
      if (done) return;
      if (lie) { done = true; b.classList.add('torn'); return; }
      miss++; b.disabled = true; play('slap'); shake(0.8); alertBy(9);
      msg.textContent = '형사가 책상을 내리쳤다. 흙인형을 산 건 몇 시였지? 그때 종소리가 들렸는데…';
    };
    box.append(b);
  }
  ui.replaceChildren(msg, box); expect('lie');
  await loop(() => done);
  expect(); play('crash'); flash(); shake(0.6); await wait(650);
  return miss;
}

/* ---------- 몽타주 맞추기 (1장) ---------- */
/** 얼굴을 눈, 코, 입 세 띠로 자른 종이. 띠를 옆으로 밀어 노점상의 얼굴을 맞춘다. 두 번까지 말할 수 있고, 맞은 띠의 수를 돌려준다. */
export async function identikit() {
  const N = 4, VENDOR = 2, CUT = [0, 0.57, 0.745, 1], NAMES = ['눈', '코', '입'], X = 500, Y = 130, TALL = 740, WIDE = 560;
  await scene('police', { light: 'lamp' });
  const now = [0, 1, 2].map(() => [0, 1, 3][Math.floor(Math.random() * 3)]), off = [0, 0, 0]; let row = -1, base = 0, said = false;
  const memory = run.flags.face ? ' 짙게 그늘진 큰 눈, 뭉툭한 코, 이를 다 드러낸 웃음이었다.' : '';
  const msg = hint(`노점상의 얼굴을 떠올려라. 종이띠를 옆으로 밀어 눈, 코, 입을 맞춘다.${memory}`), aids = make('div', 'aids');
  const turn = (r, d) => { now[r] = (now[r] + d + N) % N; play('swish'); buzz(10); };
  NAMES.forEach((name, r) => { const b = aid(`다음 ${name}`); b.onclick = () => { off[r] = WIDE; turn(r, 1); }; aids.append(b); });
  ui.replaceChildren(msg, aids, button('이 얼굴이다', () => { said = true; }));
  const undraw = over((c) => deep(c, 200, () => {
    c.fillStyle = 'rgba(20,14,6,.35)'; c.fillRect(X - WIDE / 2 - 10, Y + 10, WIDE + 60, TALL + 50); // 판
    c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.fillRect(X - WIDE / 2 - 28, Y - 28, WIDE + 56, TALL + 56); c.strokeRect(X - WIDE / 2 - 28, Y - 28, WIDE + 56, TALL + 56);
    for (let r = 0; r < 3; r++) {
      const y0 = Y + TALL * CUT[r], h = TALL * (CUT[r + 1] - CUT[r]);
      c.save(); c.beginPath(); c.rect(X - WIDE / 2, y0 + 2, WIDE, h - 4); c.clip(); c.fillStyle = '#fff'; c.fillRect(X - WIDE / 2, y0, WIDE, h);
      for (const d of [-1, 0, 1]) { const i = picture(`mug${((now[r] + d + N) % N) + 1}`), k = TALL / i.height, w = i.width * k; c.drawImage(i, 0, i.height * CUT[r], i.width, i.height * (CUT[r + 1] - CUT[r]), X - w / 2 + off[r] + d * WIDE, y0, w, h); }
      c.restore(); c.strokeStyle = COLOR.INK; c.lineWidth = 3; c.setLineDash([14, 9]); c.beginPath(); c.moveTo(X - WIDE / 2, y0 + h); c.lineTo(X + WIDE / 2, y0 + h); c.stroke(); c.setLineDash([]);
      tab(c, X + WIDE / 2 + 62, y0 + h / 2, 86, 84, NAMES[r], true); if (row < 0) arrow(c, X - WIDE / 2 - 62, y0 + h / 2, Math.PI, 0.8);
    }
  }));
  const unhand = hands({
    down: (x, y) => { const v = (y - Y) / TALL; if (v < -0.1 || v > 1.1) return false; row = v < CUT[1] ? 0 : v < CUT[2] ? 1 : 2; base = off[row]; return true; },
    move: (dx) => { off[row] = clamp(base + dx, -WIDE, WIDE); },
    up: () => { const r = row; row = -1; if (Math.abs(off[r]) > 70) { const d = off[r] < 0 ? 1 : -1; off[r] += d * WIDE; turn(r, d); } },
  });
  let right = 0;
  for (let go = 0; go < 2; go++) {
    said = false;
    await loop((dt) => { for (let r = 0; r < 3; r++) if (r !== row) off[r] *= Math.max(0, 1 - dt * (calm.matches ? 60 : 13)); const wrong = now.findIndex((f) => f !== VENDOR); expect(wrong < 0 ? 'mugok' : `mug${wrong}`); return said; });
    right = now.filter((f) => f === VENDOR).length;
    if (right === 3) break;
    if (go === 0) { play('thud'); shake(0.7); alertBy(6); msg.textContent = `형사가 콧방귀를 뀌었다. “${right ? `${['', '한', '두'][right]} 군데는 그럴듯하군.` : '세상에 이런 얼굴이 어디 있나?'} 한 번만 더 기회를 주지.”${memory}`; }
  }
  expect(); play(right === 3 ? 'win' : 'thud'); await wait(350); unhand(); undraw();
  return right;
}

/* ---------- 졸음 버티기 (1장) ---------- */
/** 종이 눈꺼풀이 내려온다. 노란 손잡이를 위로 밀어 올린다. 불빛이 번쩍일 때 올리면 눈이 부셔 오히려 감긴다. 버티면 참. */
export async function stayAwake() {
  await scene('police', { light: 'lamp', isamu: { wear: 'tee', x: 240, pose: 'chairsad', dir: 1, z: 150, face: 'hurt', item: null }, det1: { x: 620, pose: 'over', dir: -1, z: 140, face: 'shout', item: null }, cards: { table: { x: 500, y: 1035, k: 1, z: 230 }, lamp1: { x: 420, y: 850, k: 0.9, z: 245 } } });
  const say = '잠들면 진다. 눈꺼풀을 위로 밀어 올려라. 불빛이 번쩍이면 손대지 말고 견딘다!', LONG = 16;
  const msg = hint(say), b = aid('눈을 뜬다'), row = make('div', 'aids'); row.append(b); ui.replaceChildren(msg, row);
  let open = 0.8, show = 0.8, t = 0, glare = -1, next = 3, last = 0, held = false, warned = 0;
  const lift = (n) => {
    if (glare > 0) { if (glare > 1.05 || warned > 0) return; warned = 0.5; open -= 0.14; alertBy(4); play('slap'); shake(0.6); msg.textContent = '눈이 부시다! 불빛이 꺼질 때까지 기다려라.'; } else open = Math.min(1, open + n);
  };
  const undraw = over((c) => deep(c, 300, () => {
    if (glare > 0) { const q = c.createRadialGradient(440, 640, 30, 440, 640, 760); q.addColorStop(0, 'rgba(255,255,240,.95)'); q.addColorStop(1, 'rgba(255,240,150,.25)'); c.fillStyle = q; c.fillRect(-400, -500, 1800, 2200); }
    const shut = clamp(1 - show, 0, 1), top = mix(-120, 560, shut), low = mix(1190, 610, shut);
    for (const [y, s] of [[top, 1], [low, -1]]) {
      const shape = (d) => { c.beginPath(); c.moveTo(-600, y - s * 1500 + d); c.lineTo(1600, y - s * 1500 + d); c.lineTo(1600, y - s * 130 + d); c.quadraticCurveTo(500, y + s * 130 + d, -600, y - s * 130 + d); c.closePath(); };
      shape(16 * s); c.fillStyle = 'rgba(10,8,4,.4)'; c.fill(); shape(0); c.fillStyle = '#2a2621'; c.fill(); c.lineWidth = 14; c.strokeStyle = COLOR.PAPER; c.stroke();
      if (s > 0) { c.lineWidth = 9; c.strokeStyle = COLOR.INK; for (let i = -4; i <= 4; i++) { const x = 500 + i * 105, e = y - (i / 10.5) ** 2 * 260 * 0.45; c.beginPath(); c.moveTo(x, e); c.lineTo(x + i * 9, e + 46); c.stroke(); } }
    }
    tab(c, 500, Math.max(120, top + 80), 190, 92, '눈꺼풀', glare <= 0); if (!held && glare <= 0) arrow(c, 650, Math.max(120, top + 80), -Math.PI / 2);
    c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(250, 1060, 500, 28); c.fill(); c.stroke(); c.fillStyle = glare > 0 ? '#ff5340' : COLOR.BEAM; c.fillRect(254, 1064, 492 * clamp(t / LONG, 0, 1), 20);
  }));
  const unhand = hands({ down: () => { held = true; last = 0; return true; }, move: (dx, dy) => { const up = last - dy; if (up > 0) lift(up * 0.0011); last = dy; }, up: () => { held = false; } });
  b.onclick = () => lift(0.13); const off = keys({ ' ': b.onclick, Enter: b.onclick, ArrowUp: b.onclick });
  await loop((dt) => {
    t += dt; warned = Math.max(0, warned - dt);
    if (glare > 0) { glare -= dt; if (glare <= 0) { next = 2 + Math.random() * 2; msg.textContent = say; } } else if ((next -= dt) <= 0) { glare = 1.4; msg.textContent = '불빛이다! 손대지 마라.'; hiss({ len: 0.5, vol: 0.4, freq: 5000, type: 'highpass' }); }
    const heavy = (0.2 + t * 0.014 + run.wound * 0.02) * (run.timed ? 1 : 0.5);
    open -= dt * (glare > 0 ? heavy * 0.35 : heavy); show += (open - show) * Math.min(1, dt * 14);
    expect(glare > 0 ? 'glare' : 'lids');
    return open <= 0 || t >= LONG;
  });
  expect(); off(); unhand(); undraw();
  return open > 0;
}

/* ---------- 달리는 열차에 올라타기 (4B장) ---------- */
/** 종이 바퀴를 손가락으로 빙빙 돌려 달리고, 열차의 사다리가 손에 닿을 때 잡는다. 올라타면 참. */
export async function hop(fast) {
  await scene(fast ? 'shore' : 'hills', { light: 'night', isamu: { x: 400, pose: 'run', dir: 1, z: 200, size: 0.5, face: '', item: null } });
  const say = '바퀴를 빙빙 돌려 열차만큼 빨리 달려라. 사다리가 손에 닿을 때 ‘잡기’를 누른다!', msg = hint(say), b1 = aid('달린다'), b2 = aid('잡는다'), row = make('div', 'aids'); row.append(b1, b2); ui.replaceChildren(msg, row);
  const bond = run.flags.bond ?? 1, NEED = fast ? 0.62 : 0.5, CARS = run.timed ? 12 : 99, K = 1, img = picture('boxcar'), LEN = img.width * K + 16, HAND = 570, REACH = 74 + bond * 8 - run.wound * 5, FULL = fast ? 1250 : 740;
  const LADDER = img.width * K * 0.435, hero = dolls.get('isamu'), WX = 190, WY = 965;
  let s = 0, off = -700, fall = 0, passed = 0, won = false, miss = 0, clack = 0, spin = 0, t = 0, last = null;
  for (let i = 0; i < 3; i++) change({ cards: { [`boxcar_${i}`]: { x: -3000, y: 950, k: K, z: 50 } } });
  const run1 = (n) => { if (fall <= 0) s = Math.min(1, s + n * (1 - run.wound * 0.06)); };
  const gap = () => { const x = ((off - HAND) % LEN + LEN) % LEN; return x > LEN / 2 ? x - LEN : x; }, live = () => off > HAND - LEN / 2;
  const grab = () => {
    if (fall > 0 || won || !live()) return;
    if (Math.abs(gap()) <= REACH && s >= NEED) { won = true; return; }
    miss++; fall = 0.9; play('slap'); shake(0.7); alertBy(5);
    msg.textContent = Math.abs(gap()) > REACH ? '헛손질이다! 사다리가 손 옆에 왔을 때 잡아라.' : '열차가 너무 빨라 손이 미끄러졌다. 바퀴를 더 돌려라!'; s *= 0.6;
  };
  const undraw = over((c) => {
    const near = live() && Math.abs(gap()) <= REACH;
    deep(c, 200, () => { c.save(); c.globalAlpha = near ? 0.6 : 0.28; c.fillStyle = COLOR.BEAM; c.fillRect(HAND - REACH, 420, REACH * 2, 540); c.restore();
      if (!calm.matches) { c.strokeStyle = 'rgba(250,247,238,.7)'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 16; i++) { const x = 1200 - ((t * (500 + s * 700) + i * 137) % 1400), y = 960 + ((i * 53) % 70); c.moveTo(x, y); c.lineTo(x + 40 + s * 90, y); } c.stroke(); } });
    deep(c, 330, () => {
      c.save(); c.translate(WX, WY); c.beginPath(); c.arc(8, 12, 104, 0, 7); c.fillStyle = 'rgba(20,14,6,.35)'; c.fill(); c.rotate(spin); c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fillStyle = COLOR.BEAM; c.fill(); c.lineWidth = 8; c.strokeStyle = COLOR.INK; c.stroke();
      for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 92); c.stroke(); } c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fillStyle = COLOR.PAPER; c.fill(); c.stroke(); c.beginPath(); c.arc(0, -66, 20, 0, 7); c.fillStyle = COLOR.INK; c.fill(); c.restore();
      if (last === null && s < 0.1) { arrow(c, WX + 140, WY - 60, Math.PI / 2, 0.9); }
      tab(c, 800, WY + 20, 210, 110, '잡기', near && s >= NEED);
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(300, 90, 400, 26); c.fill(); c.stroke(); c.fillStyle = s >= NEED ? COLOR.BEAM : '#ff5340'; c.fillRect(304, 94, 392 * s, 18); c.fillStyle = COLOR.INK; c.fillRect(300 + 400 * NEED, 82, 6, 42);
    });
  });
  let ang = 0;
  const unhand = hands({
    down: (x, y) => { if (y < 800) return false; if (x > 560) { grab(); return true; } last = [x, y]; ang = Math.atan2(y - WY, x - WX); return true; },
    move: (dx, dy) => { if (!last) return; const a = Math.atan2(last[1] + dy - WY, last[0] + dx - WX), d = Math.atan2(Math.sin(a - ang), Math.cos(a - ang)); ang = a; spin += d; run1(Math.min(0.05, Math.abs(d) * 0.045)); },
    up: () => { last = null; },
  });
  const dash = () => { run1(0.105); spin += 0.5; }; b1.onclick = dash; b2.onclick = grab;
  const undo = keys({ ArrowRight: dash, d: dash, ' ': grab, Enter: grab });
  await loop((dt) => {
    t += dt; fall = Math.max(0, fall - dt); s = Math.max(0, s - dt * (fast ? 0.4 : 0.32));
    const rel = FULL * (1 - s * 0.78); off += rel * dt; hero.trot = 0.35 + s * 0.65;
    hero.to(fall > 0 ? POSE.trip : { ...POSE.run, lean: 10 + s * 16, f1: live() && Math.abs(gap()) < REACH * 1.6 ? 96 : POSE.run.f1, f2: live() && Math.abs(gap()) < REACH * 1.6 ? 8 : POSE.run.f2 }, 120, 15);
    passed = Math.max(0, Math.floor((off - HAND) / LEN) + 1);
    if ((clack -= rel * dt + 200 * dt) <= 0) { clack = 330; hiss({ len: 0.07, vol: 0.4, freq: 420 }); }
    for (let i = 0; i < 3; i++) { const x = ((off % LEN) + LEN) % LEN + (i - 1) * LEN, id = Math.round((off - x) / LEN), o = cards.get(`boxcar_${i}`); if (o) { o.x = id >= 0 && id <= CARS ? x - LADDER : -3000; o.to = {}; } }
    expect(live() && Math.abs(gap()) <= REACH * 0.8 && s >= NEED ? 'grab' : s < 0.9 ? 'dash' : 'ready');
    return won || miss >= 4 || passed >= CARS;
  });
  expect(); undo(); play(won ? 'win' : 'crash'); hero.trot = 0; await wait(350); unhand(); undraw();
  return won;
}

/* ---------- 검문 피하기 (4B장) ---------- */
/** 널빤지 틈이 밝아진 자리에 곧 손전등이 들어온다. 이사무를 어두운 자리로 옮긴다. 가브리엘과 겹쳐도 안 된다. 세 번 들키지 않으면 참. */
export async function dodge() {
  const NAMES = ['짚더미', '나무 상자', '술통', '덮개 밑'], X = [170, 390, 610, 830], SIZE = 0.42, ROUNDS = 7;
  await scene('carin', { light: 'night', isamu: { x: X[1], pose: 'down', dir: 1, z: 110, size: SIZE, face: '', item: null, lift: 90 }, gab: { x: X[2], pose: 'down', dir: -1, z: 100, size: SIZE, face: '', item: null, lift: 90 },
    cards: { straw: { x: X[0], y: 1030, k: 0.85, z: 190 }, crate: { x: X[1], y: 1030, k: 0.85, z: 190 }, barrel: { x: X[2], y: 1030, k: 0.8, z: 190 }, tarp: { x: X[3], y: 1030, k: 0.85, z: 190 } } });
  const msg = hint('틈이 노랗게 밝아진 자리에 곧 손전등이 들어온다. 이사무를 가브리엘이 없는 어두운 자리로 옮겨라!'), row = make('div', 'aids');
  NAMES.forEach((n, i) => { const b = aid(n); b.onclick = () => go(i); row.append(b); }); ui.replaceChildren(msg, row);
  let me = 1, gab = 2, lit = [], safe = 0, phase = 'warn', left = 0, round = 0, caught = 0;
  const go = (i) => { if (phase === 'warn' && i !== me) { change({ isamu: { x: X[i], dir: i > me ? 1 : -1 } }); me = i; play('swish'); buzz(10); } };
  const time = () => (2.6 - round * 0.17 - run.wound * 0.07) * (run.timed ? 1 : 2);
  const deal = () => {
    gab = [0, 1, 2, 3].filter((i) => i !== gab)[Math.floor(Math.random() * 3)]; change({ gab: { x: X[gab] } });
    const rest = [0, 1, 2, 3].filter((i) => i !== gab); safe = rest[Math.floor(Math.random() * 3)]; lit = rest.filter((i) => i !== safe); phase = 'warn'; left = time();
    document.getElementById('say').textContent = `밝아지는 곳: ${lit.map((i) => NAMES[i]).join(', ')}. 가브리엘: ${NAMES[gab]}`;
    hiss({ len: 0.08, vol: 0.6, freq: 380 }); hiss({ at: 0.24, len: 0.08, vol: 0.6, freq: 380 });
  };
  const undraw = over((c) => {
    for (const i of lit) {
      if (phase === 'warn') deep(c, -20, () => { const on = clamp(1 - left / time(), 0, 1); c.fillStyle = `rgba(255,233,92,${0.4 + 0.55 * on})`; for (const d of [-52, 0, 52]) c.fillRect(X[i] + d - 6, 90, 12, 330 + 220 * on); });
      else deep(c, 210, () => { c.fillStyle = 'rgba(255,240,130,.55)'; c.beginPath(); c.moveTo(X[i] - 40, 20); c.lineTo(X[i] + 40, 20); c.lineTo(X[i] + 120, 1040); c.lineTo(X[i] - 120, 1040); c.closePath(); c.fill(); });
    }
    deep(c, 260, () => { NAMES.forEach((n, i) => tab(c, X[i], 1070, 186, 74, n, phase === 'warn' && i !== me)); c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(250, 90, 500, 24); c.fill(); c.stroke(); c.fillStyle = COLOR.BEAM; c.fillRect(254, 94, 492 * Math.min(1, round / ROUNDS), 16); });
  });
  const unhand = hands({ down: (x) => { go(clamp(Math.round((x - X[0]) / 220), 0, 3)); return true; }, move: () => {} });
  const off = keys({ 1: () => go(0), 2: () => go(1), 3: () => go(2), 4: () => go(3), ArrowLeft: () => go(Math.max(0, me - 1)), ArrowRight: () => go(Math.min(3, me + 1)) });
  deal();
  await loop((dt) => {
    left -= dt; expect(phase === 'warn' ? (me === safe ? 'hidden' : `hide${safe}`) : 'hidden');
    if (left <= 0 && phase === 'warn') {
      phase = 'lit'; left = 0.75; round++;
      if (lit.includes(me) || me === gab) {
        caught++; alertBy(12); play('slap'); shake(0.8); flash(true); dolls.get('isamu')?.flinch('startled', 900);
        msg.textContent = me === gab ? '가브리엘과 부딪쳐 소리가 났다! 그가 없는 자리로 옮겨라.' : '불빛이 어깨를 스쳤다! 틈이 어두운 자리로 옮겨라.';
      } else { play('tick'); if (!caught) msg.textContent = '지나갔다. 다시 발소리가 들린다.'; }
    } else if (left <= 0) { if (round >= ROUNDS || caught >= 3) return true; deal(); }
    return false;
  });
  expect(); off(); unhand(); undraw(); play(caught < 3 ? 'win' : 'crash'); await wait(300);
  return caught < 3;
}

/* ---------- 뛰어내릴 곳 고르기 (4B장) ---------- */
const STOPS = [
  ['junction', 'junction', 'dusk', 0.92, '선로가 여러 갈래로 갈라진다. 바퀴가 요란하게 울리고 자갈이 줄처럼 흘러간다.'],
  ['dark', 'tunnel', 'night', 0.6, '굴이 다가온다. 몇 초 뒤면 앞이 캄캄해질 것이다. 벽과의 틈은 한 뼘뿐이다.'],
  ['exit', 'tunnel', 'day', 0.22, '굴을 빠져나왔다. 오르막이 시작되면서 바퀴 소리가 느려진다. 선로 옆은 풀숲이다.'],
];
/** 지붕 위의 이사무를 오른쪽으로 끌었다 놓으면 뛰어내린다. 뛰어내린 곳의 이름을, 끝까지 타면 'yard'를 돌려준다. */
export async function leap() {
  const HOLD = run.flags.alarm ? 7.5 : 11;
  for (const [n, [id, where, light, speed, text]] of STOPS.entries()) {
    await scene(where, { light, isamu: { x: 480, pose: 'duck', dir: 1, z: 170, size: 0.4, lift: 385, face: '', item: null }, cards: { boxcar: { x: 330, y: 985, k: 1.05, z: 130 }, ...(id === 'exit' ? { reeds: { x: 830, y: 1080, k: 0.9, z: 260 } } : {}) } });
    const hero = dolls.get('isamu'), msg = hint(`${text} 이사무를 오른쪽 아래로 끌었다 놓으면 뛰어내린다.`), b = aid('뛰어내린다'), row = make('div', 'aids'), fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>'; row.append(b);
    let pick = 0, t = 0, clack = 0, drag = 0, held = false;
    ui.replaceChildren(msg, ...(run.timed ? [fuse] : []), row, button('더 간다', () => { pick = 2; })); b.onclick = () => { pick = 1; };
    const off = keys({ a: b.onclick, b: () => { pick = 2; } });
    const undraw = over((c) => {
      if (!calm.matches) deep(c, 110, () => { c.strokeStyle = 'rgba(250,247,238,.6)'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 18; i++) { const x = 1200 - ((t * (300 + speed * 2400) + i * 151) % 1500), y = 300 + ((i * 97) % 720); c.moveTo(x, y); c.lineTo(x + 40 + speed * 220, y); } c.stroke(); });
      deep(c, 260, () => { const [x, y] = [hero.p.x + 40, 1000 - hero.p.lift - 90]; if (!held) { c.beginPath(); c.arc(x, y, 96, 0, 7); c.strokeStyle = COLOR.INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = COLOR.BEAM; c.lineWidth = 7; c.stroke(); arrow(c, x + 150, y + 90, Math.PI / 4); }
        c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.rect(300, 1080, 400, 26); c.fill(); c.stroke(); c.fillStyle = speed > 0.5 ? '#ff5340' : COLOR.BEAM; c.fillRect(304, 1084, 392 * speed, 18); c.fillStyle = COLOR.PAPER; c.font = '400 34px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.fillText('빠르기', 286, 1106); });
    });
    const unhand = hands({ down: () => { held = true; return true; }, move: (dx, dy) => { drag = clamp((dx + Math.max(0, dy)) / 170, 0, 1); }, up: (lost) => { held = false; if (!lost && drag > 0.6) pick = 1; drag = 0; } });
    expect(`leap${n}`);
    await loop((dt) => {
      t += dt; hero.t.x = 480 + drag * 120; hero.t.lean = mix(POSE.duck.lean, 20, drag);
      if ((clack -= dt) <= 0) { clack = 0.62 - speed * 0.45; hiss({ len: 0.06, vol: 0.45, freq: 420 }); hiss({ at: 0.09, len: 0.05, vol: 0.3, freq: 380 }); }
      if (run.timed) { fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / HOLD, 0, 1)})`; fuse.classList.toggle('hot', t > HOLD - 3); if (!pick && t >= HOLD) pick = 2; }
      return pick > 0 && t > 0.35;
    });
    expect(); off(); unhand(); play(pick === 1 ? 'swish' : 'tick');
    if (pick === 1) { change({ isamu: { x: 900, pose: 'leap', lift: 120, fast: true } }); await wait(420); undraw(); return id; }
    undraw();
  }
  return 'yard';
}

/* ---------- 손바닥으로 본뜨기 (4A장) ---------- */
/** 종이 손바닥을 자물쇠에 대고 누른다. 누르면 힘이 세지고 떼면 약해진다. 노란 띠 안에 둔 시간만큼 자국이 또렷해진다. 0, 1, 2 */
export async function press() {
  await scene('passage', { light: 'dusk', guard: { x: 860, pose: 'turned', dir: 1, z: 20, size: 0.42, face: '', item: null }, cards: { lock: { x: 440, y: 900, k: 1, z: 60 } } });
  const b = aid('손바닥을 민다'), h = hold(b, [' ', 'Enter']);
  ui.replaceChildren(hint('간수가 등을 돌렸다! 종이 손바닥을 눌렀다 떼며 힘을 노란 띠 안에 맞춰라.'), b);
  let p = 0, v = 0, t = 0, got = 0, beatAt = 0, touch = false, mid = 0.52;
  const LONG = run.timed ? 11 : 24, w = 0.26 - run.wound * 0.02, NEED = 5.2, palm = picture('palm');
  const undraw = over((c) => {
    deep(c, 210, () => {
      const k = 1.02 - p * 0.14, W = palm.width * k, H = palm.height * k, x = 470 - p * 22, y = 1130 - p * 60;
      c.save(); c.globalAlpha = 0.32; c.filter = 'brightness(0)'; c.drawImage(palm, x - W / 2 + 46 * (1 - p) + 6, y - H + 50 * (1 - p) + 6, W, H); c.restore(); c.drawImage(palm, x - W / 2, y - H, W, H);
      if (!touch && got === 0) { c.beginPath(); c.arc(x, y - H * 0.45, 92, 0, 7); c.strokeStyle = COLOR.INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = COLOR.BEAM; c.lineWidth = 7; c.stroke(); }
    });
    deep(c, 240, () => {
      const X = 200, L = 600; c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(X, 100, L, 46); c.fillStyle = COLOR.BEAM; c.fillRect(X + (mid - w / 2) * L, 100, w * L, 46); c.strokeRect(X, 100, L, 46);
      c.fillStyle = Math.abs(p - mid) <= w / 2 ? COLOR.INK : '#ff5340'; c.fillRect(X + p * L - 7, 86, 14, 74);
      c.fillStyle = COLOR.PAPER; c.fillRect(X, 170, L, 18); c.fillStyle = COLOR.BEAM; c.fillRect(X, 170, L * clamp(got / NEED, 0, 1), 18); c.lineWidth = 4; c.strokeRect(X, 170, L, 18);
    });
  });
  const unhand = hands({ down: () => { touch = true; return true; }, move: () => {}, up: () => { touch = false; } });
  await loop((dt) => {
    t += dt; v += (((h.on || touch) ? 1.5 : -1.5) - v * 1.4) * dt; p += v * dt;
    if (p <= 0 || p >= 1) { p = clamp(p, 0, 1); v = 0; }
    mid = 0.52 + 0.2 * Math.sin(t * 0.9) + 0.07 * Math.sin(t * 2.3); if (Math.abs(p - mid) <= w / 2) got += dt;
    if ((beatAt -= dt) <= 0) { beatAt = 0.9; play('beat'); }
    expect(p + v * 0.25 < mid ? 'press' : 'ease'); return got >= NEED || t >= LONG;
  });
  expect(); h.end(); play(got >= NEED ? 'win' : 'thud'); await wait(300); unhand(); undraw();
  return got >= NEED ? 2 : got >= NEED * 0.45 ? 1 : 0;
}

/* ---------- 종이 열쇠 오리기 (4A장) ---------- */
/** 손바닥에 남은 자국을 외운 뒤 종이 열쇠의 홈을 같은 깊이로 오린다. 맞은 홈의 수를 돌려준다. */
export async function carve(mold) {
  await scene('solitary', { light: 'lamp' });
  const N = 5, DEEP = 4, goal = Array.from({ length: N }, () => Math.floor(Math.random() * DEEP)); if (new Set(goal).size === 1) goal[2] = (goal[2] + 2) % DEEP;
  const now = Array(N).fill(0), X0 = 325, GAP = 110, TOP = 480, LOW = 760, CUT = 56; let memo = true, ready = false, done = false, col = -1, snip = 0, t = 0, base = 0;
  const shape = (c, d) => { c.beginPath(); c.arc(205, 600, 112, 0.75, Math.PI * 2 - 0.75); c.lineTo(X0 - 40, TOP); c.lineTo(X0 + N * GAP - 10, TOP); c.lineTo(X0 + N * GAP + 30, (TOP + LOW) / 2); c.lineTo(X0 + N * GAP - 10, LOW); d.forEach((_, i) => { const j = N - 1 - i, x = X0 + j * GAP, y = LOW - d[j] * CUT; c.lineTo(x + 80, LOW); c.lineTo(x + 72, y); c.lineTo(x + 12, y); c.lineTo(x + 4, LOW); }); c.lineTo(X0 - 40, LOW); c.closePath(); };
  const undraw = over((c) => {
    if (memo) deep(c, 120, () => { const i = picture('palm'), k = 1.35; c.save(); c.translate(500, 640); c.rotate(-Math.PI / 2); c.drawImage(i, -i.width * k / 2, -i.height * k * 0.55, i.width * k, i.height * k); c.restore(); });
    deep(c, 200, () => {
      if (memo) { c.save(); c.globalAlpha = mold === 2 ? 0.95 : 0.42; shape(c, goal); c.fillStyle = 'rgba(60,40,20,.35)'; c.fill(); c.lineWidth = 9; c.strokeStyle = COLOR.INK; c.stroke(); c.restore(); return; }
      c.save(); c.translate(9, 13); shape(c, now); c.fillStyle = 'rgba(20,14,6,.4)'; c.fill(); c.restore(); shape(c, now); c.fillStyle = COLOR.PAPER; c.fill(); c.lineWidth = 7; c.strokeStyle = COLOR.INK; c.stroke();
      c.beginPath(); c.arc(205, 600, 40, 0, 7); c.fillStyle = '#4d5e70'; c.fill(); c.stroke();
      c.setLineDash([10, 9]); c.lineWidth = 3; c.strokeStyle = 'rgba(12,12,12,.4)'; for (let d = 1; d < DEEP; d++) { c.beginPath(); c.moveTo(X0, LOW - d * CUT); c.lineTo(X0 + N * GAP - 20, LOW - d * CUT); c.stroke(); } c.setLineDash([]);
      now.forEach((d, i) => { const x = X0 + i * GAP + 44; tab(c, x, 850, 88, 84, `${i + 1}`, true); if (i === col || (col < 0 && i === 0 && !snip)) arrow(c, x, LOW - d * CUT + 34, -Math.PI / 2, 0.55); });
    });
  });
  const bar = make('div', 'fuse'); bar.innerHTML = '<b></b>'; const SHOW = 8;
  ui.replaceChildren(hint(`자국이 사라지기 전에 홈의 깊이를 외워라. 왼쪽부터 다섯 개다.${mold === 2 ? '' : ' 자국이 흐릿해 잘 보이지 않는다.'}`), ...(run.timed ? [bar] : []), button('외웠다', () => { ready = true; }));
  document.getElementById('say').textContent = `손바닥에 남은 자국: ${goal.map((n) => n + 1).join(', ')}`;
  expect('memo'); await loop((dt) => { t += dt; bar.firstChild.style.transform = `scaleX(${clamp(1 - t / SHOW, 0, 1)})`; return ready || (run.timed && t >= SHOW); });
  memo = false; play('swish');
  const set1 = (i, d) => { if (d === now[i]) return; now[i] = d; snip++; play('tick'); buzz(12); each[i].setAttribute('aria-label', `${i + 1}번째 홈, 깊이 ${d + 1}`); };
  const row = make('div', 'aids'), each = goal.map((_, i) => { const b = aid(`${i + 1}번째 홈, 깊이 1`); b.onclick = () => set1(i, (now[i] + 1) % DEEP); row.append(b); return b; });
  ui.replaceChildren(hint('홈을 위아래로 끌어 외운 깊이만큼 오린다. 번호를 누르면 한 칸씩 깊어진다.'), row);
  const unhand = hands({
    down: (x, y) => { const i = Math.round((x - X0 - 44) / GAP); if (i < 0 || i >= N || y < 420 || y > 920) return false; if (y > 800) { set1(i, (now[i] + 1) % DEEP); return true; } col = i; base = y; set1(i, clamp(Math.round((LOW - y) / CUT), 0, DEEP - 1)); return true; },
    move: (dx, dy) => { if (col >= 0) set1(col, clamp(Math.round((LOW - base - dy) / CUT), 0, DEEP - 1)); }, up: () => { col = -1; },
  });
  await wait(250); ui.append(button('다 됐다', () => { done = true; })); // 외웠다를 누른 손이 이어서 눌리지 않게
  await loop(() => { const i = now.findIndex((d, q) => d !== goal[q]); expect(i < 0 ? 'cutok' : `cut${i}`); return done; });
  const right = goal.filter((n, i) => n === now[i]).length;
  expect(); play(right === N ? 'win' : 'thud'); unhand(); undraw();
  return right;
}

/* ---------- 순찰 사이로 빠져나가기 (4A장) ---------- */
/** 기둥 뒤에서 다음 기둥 뒤로 이사무를 민다. 간수가 가까울 때 움직이면 들킨다. know: 순찰을 알아 두었으면 간수가 늘 보인다. 끝까지 가면 참. */
export async function slip(know) {
  const POST = [0.08, 0.29, 0.5, 0.71, 0.92];
  await scene('passage', { light: 'night', isamu: { x: 80, pose: 'wary', dir: 1, z: 150, size: 0.46, face: '', item: null }, guard: { x: 750, pose: 'wary', dir: -1, z: 60, size: 0.46, face: '', item: null } });
  const msg = hint(know ? '적어 둔 대로 간수가 오간다. 멀어졌을 때 이사무를 다음 기둥 뒤로 밀어라!' : '간수는 가까이 와야 보인다. 발소리가 작아졌을 때 이사무를 다음 기둥 뒤로 밀어라!'), b = aid('다음 기둥으로'); ui.replaceChildren(msg, b);
  const hero = dolls.get('isamu'), man = dolls.get('guard'); man.outside = true;
  let at0 = 0, x = POST[0], going = false, gx = 0.75, dir = -1, rest = 0, foot = 0, caught = 0, stun = 0, far = 1;
  const go = () => { if (!going && stun <= 0 && at0 < 4) { going = true; play('swish'); } }; b.onclick = go;
  const off = keys({ ' ': go, Enter: go, ArrowRight: go });
  const undraw = over((c) => {
    if (know || far < 0.34) { man.draw(c); deep(c, 75, () => { c.fillStyle = 'rgba(255,240,130,.42)'; c.beginPath(); c.moveTo(gx * 1000 + dir * 40, 760); c.lineTo(gx * 1000 + dir * 190, 660); c.lineTo(gx * 1000 + dir * 190, 980); c.closePath(); c.fill(); }); }
    deep(c, 190, () => { for (const p of POST) { const X = p * 1000; c.fillStyle = 'rgba(20,14,6,.4)'; c.fillRect(X - 26, 20, 74, 1000); c.fillStyle = '#7d8c9b'; c.strokeStyle = COLOR.INK; c.lineWidth = 6; c.fillRect(X - 36, 0, 72, 1010); c.strokeRect(X - 36, 0, 72, 1010); c.fillStyle = 'rgba(250,247,238,.35)'; c.fillRect(X - 28, 0, 14, 1007); } });
    deep(c, 230, () => {
      const L = clamp(1 - far * 1.4, 0.04, 1); c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(300, 90, 400, 28); c.fillStyle = far < 0.24 ? '#ff5340' : COLOR.BEAM; c.fillRect(300, 90, 400 * L, 28); c.strokeRect(300, 90, 400, 28);
      c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.fillText('발소리', 286, 117); tab(c, 895, 180, 150, 74, '출구', false);
      if (!going && at0 < 4) { const X = clamp(x * 1000 + 105, 150, 850); tab(c, X, 1040, 230, 86, '밀기', far >= 0.24 && stun <= 0); arrow(c, X + 150, 1040, 0, 0.7); }
    });
  });
  let pulled = false; const unhand = hands({ down: () => { pulled = false; go(); return true; }, move: (dx) => { if (dx > 50 && !pulled) { pulled = true; go(); } } });
  await loop((dt) => {
    stun = Math.max(0, stun - dt); if (rest > 0) rest -= dt;
    else { gx += dir * dt * (run.timed ? 0.25 : 0.17); if (gx < 0.02 || gx > 0.98) { dir *= -1; gx = clamp(gx, 0.02, 0.98); rest = 0.5 + Math.random() * 0.9; } }
    far = Math.abs(gx - x); if ((foot -= dt) <= 0) { foot = 0.42; if (rest <= 0) hiss({ len: 0.07, vol: clamp(0.8 - far, 0.05, 0.8), freq: 400 }); }
    if (going) {
      x += dt * 0.2;
      if (far < 0.15 && stun <= 0) {
        caught++; alertBy(15); play('siren'); flash(true); shake(); going = false; x = POST[at0]; stun = 1.2; dir = gx > x ? 1 : -1; rest = 0;
        msg.textContent = caught < 3 ? '“거기 누구야!” 가까스로 기둥 뒤로 돌아왔다. 간수가 지나간 뒤에 움직여라.' : '들켰다!';
      } else if (x >= POST[at0 + 1]) { at0++; x = POST[at0]; going = false; play('tick'); }
    }
    hero.t.x = x * 1000; hero.p.x = mix(hero.p.x, x * 1000, Math.min(1, dt * 14)); hero.trot = going ? 0.55 : 0; hero.look(stun > 0 ? 'startled' : '');
    man.t.x = man.p.x = gx * 1000; man.dir = dir; man.trot = rest > 0 ? 0 : 0.4;
    const next = POST[at0 + 1] ?? 1, away = (gx < x && dir < 0 && far > 0.2) || (gx > next + 0.35) || (gx > next && dir > 0 && gx - next > 0.16);
    expect(going ? 'moving' : away && stun <= 0 ? 'go' : 'still2'); return at0 === 4 || (caught >= 3 && stun <= 0.6);
  });
  expect(); off(); hero.trot = man.trot = 0; play(at0 === 4 ? 'keys' : 'crash'); await wait(300); unhand(); undraw(); man.outside = false;
  return at0 === 4;
}

/* ---------- 두 벽을 딛고 오르기 (4A장) ---------- */
/** 두 벽에 발을 벌려 딛고 오른다. 몸이 기우는 쪽 발을 눌러 버틴다. 세 번 떨어지면 거짓. */
export async function chimney() {
  await scene('tower', { light: 'night', isamu: { x: 500, pose: 'spread', dir: 1, z: 150, size: 0.5, lift: 20, face: '', item: null } });
  const msg = hint('모서리의 두 벽을 딛고 오른다. 몸이 기우는 쪽 발을 눌러 버텨라!'), hero = dolls.get('isamu'), b1 = aid('왼발'), b2 = aid('오른발'), row = make('div', 'aids'); row.append(b1, b2); ui.replaceChildren(msg, row);
  let x = 0.1, v = 0, h = 0, t = 0, falls = 0, scrape = 0, hot = 0;
  const push = (d) => { v += d * 0.62; hot = d; play('swish'); buzz(12); }; b1.onclick = () => push(1); b2.onclick = () => push(-1);
  const off = keys({ ArrowLeft: () => push(1), ArrowRight: () => push(-1) }), wild = (1 + run.wound * 0.12) * (run.timed ? 1 : 0.6);
  const undraw = over((c) => deep(c, 240, () => {
    tab(c, 170, 1010, 230, 110, '왼발', x < -0.12); tab(c, 830, 1010, 230, 110, '오른발', x > 0.12);
    c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(905, 200, 26, 640); c.fillStyle = COLOR.BEAM; c.fillRect(905, 840 - 640 * Math.min(1, h), 26, 640 * Math.min(1, h)); c.strokeRect(905, 200, 26, 640);
  }));
  const unhand = hands({ down: (px) => { push(px < 500 ? 1 : -1); return true; }, move: () => {} });
  await loop((dt) => {
    t += dt; v += (x * 1.5 + Math.sin(t * 1.9) * 0.55 + Math.sin(t * 0.7 + 1) * 0.5) * wild * dt; v *= 1 - 0.9 * dt; x += v * dt;
    if (Math.abs(x) < 0.44) { h += dt * 0.085; if ((scrape -= dt) <= 0) { scrape = 0.55; hiss({ len: 0.08, vol: 0.3, freq: 800 }); } }
    if (Math.abs(x) >= 1) { falls++; h = Math.max(0, h - 0.35); x = 0; v = 0; alertBy(8); play('crash'); shake(); hero.flinch('hurt', 700); msg.textContent = falls < 3 ? '미끄러졌다! 손바닥이 까졌지만 다시 벽을 짚는다.' : '더는 팔에 힘이 들어가지 않는다.'; }
    hero.t.rot = clamp(x, -1, 1) * 30; hero.t.x = 500 + x * 50; hero.t.lift = 20 + Math.min(1, h) * 240; const kick = calm.matches ? 0 : Math.sin(t * 5) * 7; hero.t.l1 = POSE.spread.l1 + kick; hero.t.m1 = POSE.spread.m1 + kick;
    expect(x + v * 0.35 < -0.16 ? 'footL' : x + v * 0.35 > 0.16 ? 'footR' : 'steady'); return h >= 1 || falls >= 3;
  });
  expect(); off(); hero.t.rot = 0; play(h >= 1 ? 'win' : 'thud'); await wait(300); unhand(); undraw();
  return h >= 1;
}

/* ---------- 벽 두드리기 (5장) ---------- */
/** 마야 숫자를 그린다: 막대는 5, 점은 1 */
function mayaAt(c, n, x, y, k, col) {
  const dots = n % 5, bars = Math.floor(n / 5); c.fillStyle = c.strokeStyle = col; c.lineWidth = 5 * k; let top = y - ((dots ? 42 : 0) + bars * 34) * k / 2;
  if (!n) { c.beginPath(); c.ellipse(x, y, 40 * k, 14 * k, 0, 0, 7); c.stroke(); return; }
  for (let i = 0; i < dots; i++) { c.beginPath(); c.arc(x + (i - (dots - 1) / 2) * 42 * k, top + 16 * k, 15 * k, 0, 7); c.fill(); }
  if (dots) top += 42 * k; for (let i = 0; i < bars; i++) c.fillRect(x - 82 * k, top + i * 34 * k, 164 * k, 24 * k);
}
const TALK = [
  { heard: [8], want: 8, text: '벽 너머에서 소리가 난다. 드르륵은 막대, 똑은 점이다. 들은 대로 두드려 보자.' },
  { heard: [12], want: 12, text: '대답이 돌아왔다! 이번에는 더 길다.' },
  { heard: [3, 4], want: 5, text: '셋, 넷. 그러고는 조용하다. 다음 수를 기다리는 것 같다.' },
];
/** 종이 벽을 톡 치면 점, 길게 그으면 막대. 틀리면 옆방이 다시 두드려 준다. 틀린 횟수를 돌려준다. */
export async function knock() {
  await scene('stone', { light: 'night', isamu: { x: 150, pose: 'floor', dir: 1, z: 210, size: 0.42, face: '', item: 'cuffs' } });
  const rings = []; let mine = 0, busy = true, sent = -1, miss = 0, heardNow = 0, px = 0, py = 0, long = 0;
  const tap1 = (bar, own, x, y) => {
    if (bar) { hiss({ len: 0.4, vol: 0.45, freq: 900, type: 'bandpass' }); play('thud'); } else { hiss({ len: 0.06, vol: 0.6, freq: 1500 }); play('tick'); }
    rings.push({ bar, own, t: 0, x: x ?? (own ? 400 : 780), y: y ?? 360 + Math.random() * 240 }); buzz(bar ? 40 : 12);
  };
  const hit = (bar, x, y) => { if (busy || mine + (bar ? 5 : 1) > 19) return; mine += bar ? 5 : 1; tap1(bar, true, x, y); };
  const undraw = over((c) => {
    deep(c, -10, () => {
      c.fillStyle = 'rgba(7,20,40,.42)'; c.fillRect(640, 40, 324, 880); c.setLineDash([18, 12]); c.lineWidth = 5; c.strokeStyle = COLOR.PAPER; c.beginPath(); c.moveTo(640, 40); c.lineTo(640, 920); c.stroke(); c.setLineDash([]);
      for (const o of rings) { const a = clamp(1 - o.t / 0.9, 0, 1), s = 1 + o.t * (calm.matches ? 0 : 1.3); c.globalAlpha = a; c.fillStyle = c.strokeStyle = o.own ? COLOR.BEAM : COLOR.PAPER; c.lineWidth = 9; if (o.bar) { c.fillRect(o.x - 82, o.y - 14, 164, 28); c.strokeRect(o.x - 95 * s, o.y - 30 * s, 190 * s, 60 * s); } else { c.beginPath(); c.arc(o.x, o.y, 20, 0, 7); c.fill(); c.beginPath(); c.arc(o.x, o.y, 38 * s, 0, 7); c.stroke(); } } c.globalAlpha = 1;
    });
    deep(c, 120, () => { tab(c, 240, 110, 180, 74, '내 방', false); tab(c, 800, 110, 180, 74, '8호실', false); c.fillStyle = 'rgba(20,14,6,.35)'; c.fillRect(302, 734, 300, 190); c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.fillRect(290, 720, 300, 190); c.strokeRect(290, 720, 300, 190); mayaAt(c, mine, 440, 815, 1, COLOR.INK); });
  });
  const tick = (dt) => { for (const o of rings) o.t += dt; while (rings[0]?.t > 0.9) rings.shift(); };
  const pause = async (ms) => { let left = ms / 1000; await loop((dt) => { tick(dt); return (left -= dt) <= 0; }); };
  const listen = async (list) => { for (const n of list) { for (let i = 0; i < Math.floor(n / 5); i++) { tap1(true); await pause(620); } for (let i = 0; i < n % 5; i++) { tap1(false); await pause(380); } await pause(650); } };
  const unhand = hands({ down: (x, y) => { if (busy || x > 640 || y > 940) return false; [px, py, long] = [x, y, 0]; return true; }, move: (dx, dy) => { long = Math.max(long, Math.hypot(dx, dy)); }, up: (lost) => { if (!lost) hit(long > 60, px, py); } });
  for (const { heard, want, text } of TALK) {
    const msg = hint(`${text}${heardNow++ ? '' : ' 벽을 톡 치면 점, 옆으로 길게 그으면 막대가 된다.'}`), d = aid('똑 (점)'), b = aid('드르륵 (막대)'), row = make('div', 'aids'), send = button('보낸다', () => { if (!busy) sent = mine; }), more = make('div', 'opts');
    d.onclick = () => hit(false); b.onclick = () => hit(true); row.append(d, b); mine = 0; sent = -1;
    more.append(button('다시 듣는다', () => { if (!busy) sent = -2; }), button('지운다', () => { if (!busy) mine = 0; })); ui.replaceChildren(msg, row, send, more);
    const off = keys({ 1: d.onclick, 5: b.onclick });
    for (;;) {
      busy = true; expect('listen'); await listen(heard); busy = false;
      await loop((dt) => { tick(dt); expect(mine === want ? 'send' : want - mine >= 5 ? 'knockB' : 'knockD'); return sent !== -1; });
      if (sent === want) { play('win'); break; }
      if (sent >= 0) { miss++; alertBy(6); play('thud'); msg.textContent = miss < 3 ? '벽 너머에서 한 번 길게 긁는 소리가 났다. 아니라는 뜻이다. 다시 들어 보자.' : `천천히, 또박또박 다시 두드려 준다. ${want}이다.`; }
      sent = -1; mine = 0;
    }
    busy = true; expect('listen'); off(); await pause(700);
  }
  expect(); unhand(); undraw();
  return miss;
}

/* ---------- 수갑 따기 (5장) ---------- */
/** 종이 자물쇠 속의 핀이 돌아간다. 노란 틈을 지날 때 두드려 건다. 셋을 걸면 열린다. 네 번 빗나가면 거짓. */
export async function pick(wide) {
  await scene('stone', { light: 'dusk' });
  let pins = 0, miss = 0, a = 0, dir = 1, gap = 2; const w = (wide ? 0.42 : 0.3) * (1 - run.wound * 0.08) * (run.timed ? 1 : 1.6), near = () => Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap)));
  const msg = hint('철사 핀이 노란 틈을 지날 때 자물쇠를 두드려 건다. 셋을 걸면 수갑이 풀린다.'), b = aid('지금 건다'); ui.replaceChildren(msg, b);
  const go = () => {
    if (pins >= 3 || miss >= 4) return;
    if (near() < w) { pins++; dir *= -1; gap = a + dir * (1.6 + Math.random() * 2.4); play('tick'); play('keys'); buzz(25); } else { miss++; alertBy(6); play('slap'); shake(0.7); msg.textContent = '철사가 미끄러졌다. 핀이 틈에 닿는 순간을 기다려라.'; }
  };
  b.onclick = go; const off = keys({ ' ': go, Enter: go }), unhand = hands({ down: () => { go(); return true; }, move: () => {} });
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

/* ---------- 스프로 볼트 녹이기 (5장) ---------- */
/** 볼트 넷이 마르지 않게 두드려 스프를 바른다. 간수가 들여다볼 때 바르면 들킨다. 들킨 횟수를 돌려준다. */
export async function rust() {
  await scene('oak', { light: 'dusk', cards: { hatch: { x: 500, y: 900, k: 1.35, z: 60 } } });
  const wet = [0.7, 0.45, 0.6, 0.3], dry = [0.13, 0.17, 0.15, 0.2], img = picture('hatch'), HW = img.width * 1.35 / 2 - 62, HH = img.height * 1.35 / 2 - 62, MID = 900 - img.height * 1.35 / 2, AT = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => [500 + x * HW, MID + y * HH]);
  let peek = 0, next = 5, got = 0, caught = 0, t = 0; const msg = hint('볼트 넷을 두드려 스프를 바른다. 젖어 있는 동안 녹이 슨다. 마르지 않게 하라.'), row = make('div', 'aids'); const drops = [];
  const dab = (i) => {
    if (peek > 0 && peek < 1.9) { caught++; alertBy(12); if (caught === 2) hurt(); play('siren'); shake(); flash(true); peek = 0; next = 5; msg.textContent = '“뭘 하는 거냐!” 곤봉이 문을 때렸다. 간수가 들여다볼 때는 손을 멈춰야 한다.'; return; }
    wet[i] = Math.min(1, wet[i] + 0.55); play('swish'); buzz(10); drops.push({ i, t: 0 });
  };
  AT.forEach((_, i) => { const b = aid(`${i + 1}번 볼트`); b.onclick = () => dab(i); row.append(b); }); ui.replaceChildren(msg, row);
  const off = keys({ 1: () => dab(0), 2: () => dab(1), 3: () => dab(2), 4: () => dab(3) }), unhand = hands({ down: (x, y) => { const i = AT.findIndex((p) => { const [a, b] = at(...p, 90); return Math.hypot(x - a, y - b) < 130; }); if (i < 0) return false; dab(i); return true; }, move: () => {} });
  const undraw = over((c) => {
    if (peek > 0) deep(c, 40, () => { const u = clamp((2.6 - peek) * 4, 0, 1) * clamp(peek * 4, 0, 1); c.save(); c.beginPath(); c.rect(500 - HW + 60, MID - HH + 60, HW * 2 - 120, (HH * 2 - 120) * u); c.clip(); c.fillStyle = 'rgba(255,240,140,.88)'; c.fillRect(0, 0, 1000, 1000); c.fillStyle = COLOR.INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(500 + s * 82, MID, 46, 22, 0, 0, 7); c.fill(); c.save(); c.translate(500 + s * 82, MID - 58); c.rotate(s * 0.28); c.fillRect(-64, -13, 128, 26); c.restore(); } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(500 + s * 82 - 8, MID - 4, 9, 0, 7); c.fill(); } c.restore(); });
    deep(c, 90, () => {
      AT.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 62, 0, 7); c.lineWidth = 20; c.strokeStyle = COLOR.INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = COLOR.PAPER; c.stroke(); c.beginPath(); c.arc(x, y, 62, -Math.PI / 2, -Math.PI / 2 + wet[i] * Math.PI * 2); c.strokeStyle = wet[i] < 0.25 ? '#ff5340' : COLOR.BEAM; c.stroke(); c.globalAlpha = clamp(got / 20, 0, 1) * 0.75; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fillStyle = '#9c5426'; c.fill(); c.globalAlpha = 1; });
      for (const d of drops) { const [x, y] = AT[d.i]; c.globalAlpha = clamp(1 - d.t * 2, 0, 1); c.fillStyle = '#d9a24a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + Math.cos(k) * d.t * 190, y + Math.sin(k * 2) * d.t * 120 + d.t * d.t * 300, 11, 0, 7); c.fill(); } c.globalAlpha = 1; }
      c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(300, 130, 400, 26); c.fillStyle = COLOR.BEAM; c.fillRect(300, 130, 400 * clamp(got / 20, 0, 1), 26); c.strokeRect(300, 130, 400, 26);
    });
  });
  await loop((dt) => {
    t += dt; for (const d of drops) d.t += dt; while (drops[0]?.t > 0.5) drops.shift();
    if (peek > 0) { peek -= dt; if (peek <= 0) { next = 3.5 + Math.random() * 3; msg.textContent = '간수가 갔다. 마른 볼트부터 바른다.'; } } else if ((next -= dt) <= 0) { peek = 2.6; play('keys'); msg.textContent = '감시창이 열린다. 손을 멈춰라!'; }
    wet.forEach((w, i) => { wet[i] = Math.max(0, w - dry[i] * dt * (run.timed ? 1 : 0.6)); if (w > 0) got += dt / 4; });
    const low = wet.indexOf(Math.min(...wet)); expect(peek > 0 ? 'peek' : wet[low] < 0.5 ? `dab${low}` : 'damp'); return got >= 20 || t > 60;
  });
  expect(); off(); play('win'); await wait(300); unhand(); undraw();
  return caught;
}

/* ---------- 숨 참기 (6장) ---------- */
/** 코르테로가 다가올 때 무대를 누르고 있으면 숨을 참는다. 숨이 다하면 기침이 난다. 세 번 들키지 않으면 참. where: 'desk' 책상 밑, 'sacks' 자루 속 */
export async function breath(where, text, rounds = 4) {
  const desk = where === 'desk';
  await scene(desk ? 'office' : 'laundry', { light: 'night', isamu: { x: 270, pose: desk ? 'slump' : 'down', dir: 1, z: 150, size: 0.5, face: '', item: desk ? 'clay' : null }, cort: { x: 1250, pose: 'wary', dir: -1, z: 60, face: '', item: 'baton' }, cards: desk ? { desk: { x: 330, y: 1040, k: 0.85, z: 190 } } : { sacks: { x: 280, y: 1050, k: 1.15, z: 200 }, sacks_2: { x: 700, y: 960, k: 0.8, z: 10 } } });
  const msg = hint(text), b = aid('숨을 참는다'); ui.replaceChildren(msg, b);
  const h = hold(b, [' ', 'Enter']), man = dolls.get('cort'), hero = dolls.get('isamu'); let touch = false, lung = 1, d = 0, phase = 'far', left = 1.8, pass = 0, caught = 0, foot = 0, choke = 0, held = false;
  const spotted = () => { caught++; choke = 1.6; alertBy(12); play('siren'); shake(); flash(true); if (caught < 3) msg.textContent = '발소리가 멈칫했다. 발소리 띠가 끝까지 차기 전에 숨을 참아야 한다.'; };
  const undraw = over((c) => deep(c, 240, () => {
    const gauge = (y, v, name, col) => { c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(330, y, 440, 30); c.fillStyle = col; c.fillRect(330, y, 440 * v, 30); c.strokeRect(330, y, 440, 30); c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(name, 312, y + 16); };
    gauge(150, d, '발소리', d > 0.72 ? '#ff5340' : COLOR.BEAM); gauge(204, lung, '남은 숨', lung < 0.3 ? '#ff5340' : '#9fd0ff');
    tab(c, 640, 1060, 300, 96, held ? '참는 중' : '누르고 있기', d > 0.45);
  }));
  const unhand = hands({ down: () => { touch = true; return true; }, move: () => {}, up: () => { touch = false; } });
  await loop((dt) => {
    left -= dt; choke -= dt; held = (h.on || touch) && choke <= 0; const goal = { far: 0.12, come: 1, near: 1, go: 0.12 }[phase]; d += clamp(goal - d, -dt * 0.75, dt * 0.75);
    if (left <= 0) { if (phase === 'far') { phase = 'come'; left = 1.2; } else if (phase === 'come') { phase = 'near'; left = 1.1 + Math.random() * 0.9; } else if (phase === 'near') { phase = 'go'; left = 1; pass++; } else { phase = 'far'; left = 0.9 + Math.random() * 1.4; } }
    lung = clamp(lung + (held ? -dt / (run.timed ? 3.3 : 5) : dt / 2.4), 0, 1); const near = d > 0.72;
    if (held && lung <= 0) { choke = 0.7; play('slap'); msg.textContent = '숨이 터져 나왔다! 발소리가 가까울 때만 참아라.'; if (near) spotted(); }
    if (near && !held && choke <= 0) spotted();
    if ((foot -= dt) <= 0) { foot = 0.46; hiss({ len: 0.08, vol: clamp(d * 0.8, 0.05, 0.8), freq: 420 }); if (held) play('beat'); }
    man.t.x = mix(1240, 640, d); man.dir = phase === 'go' ? 1 : -1; man.trot = Math.abs(goal - d) > 0.05 ? 0.4 : 0; hero.look(choke > 0 ? 'hurt' : held ? 'startled' : '');
    expect(d > 0.55 ? 'hold' : 'breathe'); return pass >= rounds && phase === 'go' ? true : caught >= 3;
  });
  expect(); h.end(); man.trot = 0; play(caught < 3 ? 'win' : 'crash'); await wait(200); unhand(); undraw();
  return caught < 3;
}

/* ---------- 겹종이 뜯어 굴 파기 (6장) ---------- */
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
/** 흙 종이를 한 장씩 뜯어 내려간다. 뜯은 자리의 마야 숫자는 둘레 여덟 칸의 돌 수. 맨 아래에 닿으면 참, 돌에 네 번 부딪히면 거짓. */
export async function dig() {
  await scene('stone', { light: 'lamp' });
  const { rock, first } = bury(), dug = new Set([first]), hit = new Set(), torn = new Map(), W = 122, H = 116, X0 = 500 - COLS * W / 2, Y0 = 130; let done = 0, last = -1;
  const msg = hint('흙 종이를 뜯어 아래로 판다. 드러난 숫자는 둘레 여덟 칸에 묻힌 돌의 수다. 점은 1, 막대는 5. 돌을 피해 맨 아래까지!'), life = make('p', 'bag'), row = make('div', 'aids'); ui.replaceChildren(msg, life, row);
  const can = (i) => i >= 0 && !dug.has(i) && !hit.has(i) && beside(i).some((j) => dug.has(j));
  const each = Array.from({ length: COLS * ROWS }, (_, i) => { const b = aid(''); b.onclick = () => go(i); row.append(b); return b; });
  const tell = () => { life.textContent = `남은 끌: ${4 - hit.size}`; each.forEach((b, i) => { b.disabled = !can(i); b.textContent = `${Math.floor(i / COLS) + 1}줄 ${(i % COLS) + 1}칸${dug.has(i) ? `, 둘레의 돌 ${around(i).filter((j) => rock.has(j)).length}` : hit.has(i) ? ', 돌' : ''}`; }); };
  const go = (i) => {
    if (done || !can(i)) return; torn.set(i, 0);
    if (rock.has(i)) { hit.add(i); alertBy(7); play('crash'); shake(0.8); msg.textContent = hit.size < 4 ? '탁! 호박돌이다. 끌이 하나 부러졌다. 숫자를 다시 살펴보자.' : '마지막 끌이 부러졌다.'; if (hit.size >= 4) done = 1; } else { dug.add(i); play('swish'); buzz(14); if (i >= COLS * (ROWS - 1)) done = 2; }
    tell();
  };
  tell();
  const jag = (c, x, y, s) => { c.beginPath(); for (let k = 0; k < 20; k++) { const q = Math.floor(k / 5), u = (k % 5) / 5, w = k % 2 ? 5 : -3; const [a, b] = q === 0 ? [u * W, w] : q === 1 ? [W - w, u * H] : q === 2 ? [W - u * W, H - w] : [w, H - u * H]; c.lineTo(x + W / 2 + (a - W / 2) * s, y + H / 2 + (b - H / 2) * s); } c.closePath(); };
  const undraw = over((c) => {
    const cell = (i) => [X0 + (i % COLS) * W, Y0 + Math.floor(i / COLS) * H];
    deep(c, 30, () => { c.fillStyle = 'rgba(20,14,6,.45)'; c.fillRect(X0 - 14, Y0 - 6, COLS * W + 46, ROWS * H + 40); c.fillStyle = '#2c2116'; c.fillRect(X0 - 18, Y0 - 18, COLS * W + 36, ROWS * H + 36); for (const i of [...dug, ...hit]) { const [x, y] = cell(i); if (dug.has(i)) { c.fillStyle = '#efe7d3'; c.fillRect(x + 1, y + 1, W - 2, H - 2); mayaAt(c, around(i).filter((j) => rock.has(j)).length, x + W / 2, y + H / 2, 0.6, COLOR.INK); } else { c.fillStyle = '#6d5a43'; c.fillRect(x, y, W, H); c.beginPath(); c.ellipse(x + W / 2, y + H / 2 + 6, 48, 39, 0.2, 0, 7); c.fillStyle = '#c3cfd8'; c.fill(); c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.stroke(); } } });
    deep(c, 80, () => { for (let i = 0; i < COLS * ROWS; i++) if (!dug.has(i) && !hit.has(i)) { const [x, y] = cell(i), ok = can(i); jag(c, x + 5, y + 7, 1); c.fillStyle = 'rgba(20,14,6,.35)'; c.fill(); jag(c, x, y, 1); c.fillStyle = ok ? '#e0b45c' : ['#8a6b47', '#7d6040', '#94754f'][i % 3]; c.fill(); c.lineWidth = 4; c.strokeStyle = COLOR.INK; c.stroke(); c.fillStyle = 'rgba(40,25,10,.4)'; for (let k = 0; k < 4; k++) c.fillRect(x + 20 + ((i * 37 + k * 29) % 80), y + 20 + ((i * 53 + k * 23) % 74), 8, 5); } });
    deep(c, 220, () => { for (const [i, t] of torn) if (t < 0.7) { const [x, y] = cell(i); c.save(); c.globalAlpha = 1 - t / 0.7; c.translate(x + W / 2 + t * 160, y + H / 2 - t * 120 + t * t * 700); c.rotate(t * 2.4); c.translate(-W / 2, -H / 2); jag(c, 0, 0, 0.9); c.fillStyle = '#e0b45c'; c.fill(); c.lineWidth = 4; c.strokeStyle = COLOR.INK; c.stroke(); c.restore(); } });
  });
  const at1 = (x, y) => { let best = -1, d = 80; for (let i = 0; i < COLS * ROWS; i++) { const [a, b] = at(X0 + (i % COLS + 0.5) * W, Y0 + (Math.floor(i / COLS) + 0.5) * H, 80), q = Math.hypot(x - a, y - b); if (q < d) [best, d] = [i, q]; } return best; }; // 보이는 자리로 고른다
  const unhand = hands({ down: (x, y) => { last = at1(x, y); go(last); return last >= 0; }, move: () => {} });
  await loop((dt) => {
    for (const [i, t] of torn) torn.set(i, t + dt);
    const seen = new Set(dug), todo = [...dug].map((i) => [i, -1]); let step = -1; // 점검 도구에 알려 줄 다음 칸: 돌을 피해 바닥으로 가는 가장 가까운 길
    while (todo.length && step < 0) { const [i, via] = todo.shift(); if (i >= COLS * (ROWS - 1)) step = via; else for (const j of beside(i)) if (!rock.has(j) && !seen.has(j)) { seen.add(j); todo.push([j, via < 0 ? j : via]); } }
    const bad = [...rock].find(can) ?? -1; expect(done ? '' : `dig${step}:${bad}`); return done && Math.min(...torn.values()) > 0.6;
  });
  expect(); play(done === 2 ? 'win' : 'crash'); await wait(400); unhand(); undraw();
  return done === 2;
}

/* ---------- 아버지를 업고 지붕 건너기 (6장) ---------- */
/** 무대를 누르고 있으면 나아간다. 빛이 지날 때는 손을 떼어 엎드리고, 아버지의 팔이 풀리기 전에 쉰다. 세 번 들키지 않으면 참. */
export async function carry() {
  await scene('roof', { light: 'night' });
  const msg = hint('누르고 있으면 나아간다. 탐조등이 다가오면 손을 떼고 엎드려라. 쉬는 동안 아버지의 팔에 힘이 돌아온다.'), b = aid('업고 나아간다'); ui.replaceChildren(msg, b);
  const h = hold(b, [' ', 'Enter', 'ArrowRight']), drain = (run.flags.weak ? 0.3 : 0.22) + run.wound * 0.02, pace = run.timed ? 1 : 0.65; let touch = false, x = 0.06, grip = 1, t = 0, caught = 0, safe = 0, foot = 0, beam = 0.5, on = false, tired = false;
  const undraw = over((c) => {
    const X = 60 + x * 880, B = 60 + beam * 880;
    deep(c, 150, () => { const img = picture(on ? 'piggy' : 'piggyD'), k = on ? 0.62 : 0.68, hop = on && !calm.matches ? Math.abs(Math.sin(t * 8)) * 9 : 0, w = img.width * k, hh = img.height * k; c.save(); c.translate(X, 1000 - hop); if (on) c.rotate(Math.sin(t * 8) * 0.02); c.save(); c.globalAlpha = 0.35; c.filter = 'brightness(0)'; c.drawImage(img, -w / 2 + 12, -hh + 12, w, hh); c.restore(); c.drawImage(img, -w / 2, -hh, w, hh); c.restore(); });
    deep(c, 200, () => { c.fillStyle = 'rgba(255,236,120,.42)'; c.beginPath(); c.moveTo(B + 20, 40); c.lineTo(B + 50, 40); c.lineTo(B + 78, 1040); c.lineTo(B - 78, 1040); c.closePath(); c.fill(); });
    deep(c, 240, () => { c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(370, 150, 400, 28); c.fillStyle = grip < 0.3 ? '#ff5340' : COLOR.BEAM; c.fillRect(370, 150, 400 * grip, 28); c.strokeRect(370, 150, 400, 28); c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('아버지의 팔', 352, 166); tab(c, 890, 270, 110, 74, '담', false); tab(c, 500, 1090, 300, 90, on ? '나아가는 중' : '누르고 있기', Math.abs(beam - x) > 0.2); });
  });
  const unhand = hands({ down: () => { touch = true; return true; }, move: () => {}, up: () => { touch = false; tired = false; } });
  await loop((dt) => {
    t += dt * pace; safe -= dt; beam = 0.5 + 0.56 * Math.sin(t * 0.95) + 0.1 * Math.sin(t * 2.3); on = (h.on || touch) && !tired; const lit = Math.abs(beam - x) < 0.085;
    if (on && grip > 0) { x += dt * 0.062; grip = Math.max(0, grip - drain * dt); if ((foot -= dt) <= 0) { foot = 0.4; hiss({ len: 0.06, vol: 0.3, freq: 900 }); } } else grip = Math.min(1, grip + dt * 0.4);
    if (on && grip <= 0) { h.drop(); tired = touch; x = Math.max(0.06, x - 0.06); alertBy(5); play('thud'); shake(0.6); msg.textContent = '아버지의 팔이 풀려 미끄러졌다. 힘이 다하기 전에 쉬어야 한다.'; grip = 0.35; }
    if (lit && on && safe <= 0) { caught++; safe = 1.8; alertBy(14); play('siren'); shake(); flash(true); msg.textContent = '빛이 등을 스쳤다! 밝은 빛이 가까워지면 손을 떼라.'; }
    const soon = 0.5 + 0.56 * Math.sin((t + 0.35) * 0.95) + 0.1 * Math.sin((t + 0.35) * 2.3); expect(Math.abs(beam - x) < 0.13 || Math.abs(soon - x) < 0.13 || grip < 0.15 || (!on && grip < 0.6) ? 'low' : 'walk'); return x >= 0.94 || caught >= 3;
  });
  expect(); h.end(); play(caught < 3 ? 'win' : 'crash'); await wait(300); unhand(); undraw();
  return caught < 3;
}

/* ---------- 물결 종이 사이로 뗏목 밀기 (7장) ---------- */
const SEA = 26; // 초
/** 겹겹이 다가오는 물결 사이로 뗏목을 좌우로 끈다. chase면 탐조등까지 피한다. 부딪힌 횟수를 돌려준다. */
export async function sail(chase) {
  const crew = ['isamu', ...(run.flags.left ? [] : ['dad']), ...(run.flags.pair ? ['gab'] : [])];
  await scene('sea', { light: 'night', ...Object.fromEntries(crew.map((w, i) => [w, { x: 500, pose: i ? 'slump' : 'floor', dir: i ? -1 : 1, z: 200, size: 0.26, face: '', item: null, outside: true }])) });
  const msg = hint(chase ? '순시선이 쫓아온다! 뗏목을 좌우로 끌어 바위 사이로 달아나라. 노란 불빛에 오래 머물면 총알이 날아온다.' : '뗏목을 좌우로 끌어 바위와 상어를 피한다. 소용돌이는 끌어당기니 조심해라.'), row = make('div', 'aids'), wb = aid('왼쪽으로'), eb = aid('오른쪽으로'); row.append(wb, eb); ui.replaceChildren(msg, row);
  const west = hold(wb, ['ArrowLeft']), east = hold(eb, ['ArrowRight']), people = crew.map((w) => dolls.get(w)), heavy = (run.flags.drum ? 0.86 : 1) * (1.12 - crew.length * 0.08), slow = run.timed ? 1 : 0.68, speed = (chase ? 0.44 : 0.37) * slow, Y = 0.76, r = 0.06;
  let x = 0.5, v = 0, t = 0, hits = 0, safe = 0, next = 1.4, gap = 0.5, lit = 0, foam = 0, goal = null, from = 0.5, beam = 0.5; const things = [], lanes = [];
  // 앞으로 올수록 크고 아래에 놓인다. y는 0이 수평선, Y가 뗏목
  const far = (y) => Math.max(0, (y + 0.14) / (Y + 0.14)), size = (y) => 0.22 + 0.78 * far(y) ** 1.5, sy = (y) => 430 + 520 * far(y) ** 1.6, sx = (X, y) => 500 + (X - 0.5) * 1000 * (0.36 + 0.5 * far(y) ** 1.3), depth = (y) => mix(-20, 200, Math.min(1.2, far(y)));
  const wave = (c, i) => { const y = ((i / 7 + foam) % 1) * 1.3 - 0.14, k = size(y), Y1 = sy(y) + 26 * k, off = Math.sin(t * 1.3 + i * 2) * 26 + i * 47; return [y, () => { c.beginPath(); c.moveTo(-160, Y1); const w = 130 * k; for (let X = -160 - (((off % w) + w) % w); X < 1160; X += w) c.quadraticCurveTo(X + w * 0.5, Y1 - 46 * k, X + w, Y1); c.lineTo(1160, 1400); c.lineTo(-160, 1400); c.closePath(); c.fillStyle = ['#2f5b86', '#28507a', '#35648f'][i % 3]; c.globalAlpha = clamp((y + 0.14) * 9, 0, 1) * clamp((1.16 - y) * 5, 0, 1); c.fill(); c.lineWidth = 6 * k + 1; c.strokeStyle = COLOR.PAPER; c.stroke(); c.globalAlpha = 1; }]; };
  const stuff = (c, o) => { const k = size(o.y) * o.r / 0.06, X = sx(o.x, o.y), Y1 = sy(o.y) + 22 * size(o.y); if (o.kind === 'whirl') { c.lineWidth = 7 * k; c.strokeStyle = COLOR.PAPER; for (let q = 1; q < 4; q++) { c.beginPath(); c.ellipse(X, Y1, 34 * q * k, 13 * q * k, 0, t * 3 + q, t * 3 + q + 4.4); c.stroke(); } return; } const img = picture(o.kind), K = (o.kind === 'rock' ? 0.62 : 0.72) * k, w = img.width * K, hh = img.height * K; c.save(); c.translate(X, Y1); if (o.vx > 0) c.scale(-1, 1); c.drawImage(img, -w / 2, -hh, w, hh); c.restore(); };
  const undraw = over((c) => {
    c.save(); { const [a, b] = at(36, 0, -28), [d, e] = at(964, 1100, 60); c.beginPath(); c.rect(a, b, d - a, e - b); c.clip(); }
    const list = [...Array.from({ length: 7 }, (_, i) => wave(c, i)), ...things.map((o) => [o.y, () => stuff(c, o)])];
    list.push([Y, () => { const X = sx(x, Y), Y1 = sy(Y) + 34 + (calm.matches ? 0 : Math.sin(t * 2.6) * 8), img = picture(run.flags.drum ? 'raft' : 'raftS'), k = 0.82; c.save(); c.translate(X, Y1); c.rotate(clamp(v, -0.5, 0.5) * 0.35); c.translate(-X, -Y1); if (safe > 0 && Math.floor(t * 9) % 2) c.globalAlpha = 0.45; people.forEach((d, i) => { d.p.x = d.t.x = X + (i - (people.length - 1) / 2) * 84; d.p.lift = d.t.lift = 1000 - Y1 + img.height * k * 0.8; d.lay(); d.draw(c); }); c.drawImage(img, X - img.width * k / 2, Y1 - img.height * k, img.width * k, img.height * k); c.restore(); }]);
    if (chase) list.push([Y - 0.01, () => { c.fillStyle = 'rgba(255,236,120,.34)'; const X = sx(0.5 + (beam - 0.5) * 0.76, Y); c.beginPath(); c.moveTo(500 + (beam - 0.5) * 300, 430); c.lineTo(X - 120, sy(Y) + 60); c.lineTo(X + 120, sy(Y) + 60); c.closePath(); c.fill(); }]);
    list.sort((a, b) => a[0] - b[0]).forEach(([y, f]) => deep(c, depth(y) * 0.6, f)); c.restore();
    deep(c, 240, () => { c.lineWidth = 5; c.strokeStyle = COLOR.INK; c.fillStyle = COLOR.PAPER; c.fillRect(340, 150, 400, 28); c.fillStyle = COLOR.BEAM; c.fillRect(340, 150, 400 * clamp((t * slow) / SEA, 0, 1), 28); c.strokeRect(340, 150, 400, 28); c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('건너편까지', 322, 166); if (t < 3) { const X = sx(x, Y); arrow(c, X + 210, 900, 0, 0.9); arrow(c, X - 210, 900, Math.PI, 0.9); } });
  });
  const unhand = hands({ down: (px) => { goal = clamp(0.5 + (px - 500) / 860, 0.07, 0.93); from = goal; return true; }, move: (dx) => { goal = clamp(from + dx / 860, 0.07, 0.93); }, up: () => { goal = null; } });
  const bump = (text, sound) => { hits++; safe = 1.5; alertBy(8); play(sound); flash(true); shake(); msg.textContent = text; };
  await loop((dt) => {
    t += dt; safe -= dt; const push = goal != null ? clamp((goal - x) * 9, -1, 1) : east.on - west.on;
    v += push * 2.6 * heavy * dt; v *= 1 - 2.4 * dt; x = clamp(x + v * dt, 0.07, 0.93); if (x <= 0.07 || x >= 0.93) v = 0; foam += dt * speed * 0.7 * (calm.matches ? 0.4 : 1);
    if ((next -= dt * slow) <= 0 && t * slow < SEA - 2.5) { // 줄마다 지나갈 틈을 하나 남기고, 틈은 한 번에 멀리 옮겨 가지 않는다
      next = chase ? 1.15 : 1.4; gap = clamp(gap + (Math.random() - 0.5) * 0.62, 0.17, 0.83); lanes.push({ y: -0.12, gap });
      for (let i = 0; i < 6; i++) { const X = (i + 0.5) / 6 + (Math.random() - 0.5) * 0.05; if (Math.abs(X - gap) > 0.19 && Math.random() < 0.62) things.push({ kind: 'rock', x: X, y: -0.12, r: 0.045 + Math.random() * 0.03 }); }
      const more = Math.random(); if (more < 0.3) things.push({ kind: 'fin', x: gap < 0.5 ? 1.05 : -0.05, y: -0.32, r: 0.05, vx: (gap < 0.5 ? -1 : 1) * 0.13 }); else if (more < 0.52) things.push({ kind: 'whirl', x: clamp(gap + (Math.random() - 0.5) * 0.5, 0.1, 0.9), y: -0.35, r: 0.085 });
    }
    if (chase) { beam = 0.5 + 0.44 * Math.sin(t * 0.8 * slow) + 0.08 * Math.sin(t * 2.1); const X = 0.5 + (beam - 0.5) * 0.76; if (Math.abs(x - X) < 0.05 && Math.abs(beam - 0.5) > 0.1) lit += dt; else lit = Math.max(0, lit - dt); if (lit > 0.9 && safe <= 0) { lit = 0; bump('총알이 통을 스쳤다! 불빛에서 벗어나라.', 'gun'); } }
    for (const o of lanes) o.y += speed * dt; while (lanes[0]?.y > Y + 0.08) lanes.shift();
    for (const o of things) {
      o.y += speed * dt; if (o.vx) o.x += o.vx * dt * slow; const dx = o.x - x, dy = o.y - Y, near = Math.hypot(dx, dy);
      if (o.kind === 'whirl') { if (near < o.r * 1.9) v += Math.sign(dx) * dt * 0.8; } else if (safe <= 0 && near < o.r * 0.85 + r) bump(o.kind === 'rock' ? '바위에 부딪혔다! 통 하나가 우그러졌다.' : '상어가 뗏목을 들이받았다!', 'crash');
    }
    while (things[0]?.y > 1.2) things.shift();
    const to = lanes[0]?.gap ?? 0.5, ahead = x + v * 0.3; expect(ahead < to - 0.04 ? 'rowE' : ahead > to + 0.04 ? 'rowW' : 'row'); return t * slow >= SEA || hits >= 4;
  });
  expect(); west.end(); east.end(); play(hits < 4 ? 'win' : 'crash'); await wait(350); unhand(); undraw(); for (const w of crew) dolls.delete(w);
  return hits;
}

/* ---------- 거짓말 종이 찢기 (8장) ---------- */
/** 매달린 거짓말 종이를 맞는 증거로 찢는다. used: 이미 쓴 단서. { by: 무너뜨린 말, patience: 남은 인내심, out: 다 떨어졌는지 }를 돌려준다. */
export async function ripLie({ text, by }, cardsOf, used, patience) {
  let done = '', tear = 0, wrong = 0, drop = 0; const lines = []; { let s = ''; for (const w of text.split(' ')) { if (`${s} ${w}`.length > 15 && s) { lines.push(s); s = w; } else s = s ? `${s} ${w}` : w; } lines.push(s); }
  const crowd = make('div', 'days crowd'), msg = hint('어떤 증거로 이 거짓말을 찢을까?'), list = make('div', 'jobs');
  const mood = () => { crowd.replaceChildren(make('span', '', '객석의 인내심'), ...Array.from({ length: 4 }, (_, i) => make('i', i < patience ? 'now' : 'gone'))); crowd.setAttribute('aria-label', `객석의 인내심 ${patience}`); }; crowd.setAttribute('role', 'img'); mood();
  document.getElementById('say').textContent = text;
  const undraw = over((c) => deep(c, 60, () => {
    const W = 640, H = 56 + lines.length * 52, X = 480, Y = 50, u = Math.min(1, drop * 3), half = (s) => {
      c.save(); c.translate(X + s * tear * 260, Y - (1 - pop(u)) * 500 + tear * tear * 900); c.rotate(s * tear * 0.7 + (wrong > 0 ? Math.sin(wrong * 40) * 0.03 : 0));
      const edge = () => { c.beginPath(); if (tear) { c.moveTo(s * W / 2, 0); c.lineTo(0, 0); for (let k = 1; k <= 10; k++) c.lineTo(k % 2 ? 14 : -14, H * k / 10); c.lineTo(s * W / 2, H); } else c.rect(-W / 2, 0, W, H); c.closePath(); };
      c.save(); c.translate(12, 16); edge(); c.fillStyle = 'rgba(20,14,6,.4)'; c.fill(); c.restore(); edge(); c.fillStyle = COLOR.PAPER; c.fill(); c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.stroke(); c.clip();
      c.fillStyle = COLOR.INK; c.font = '700 40px "Gothic A1", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, 54 + i * 52)); c.restore();
    };
    if (!tear) { c.strokeStyle = 'rgba(250,247,238,.8)'; c.lineWidth = 4; for (const d of [-200, 200]) { c.beginPath(); c.moveTo(X + d, -300); c.lineTo(X + d, Y + 6); c.stroke(); } half(0); } else { half(-1); half(1); }
  }));
  for (const [id, name] of cardsOf) {
    const b = make('button', 'line', name); b.disabled = used.has(id);
    b.onclick = () => {
      if (done) return;
      if (by[id]) { used.add(id); done = by[id]; b.classList.add('hit'); play('crash'); flash(); shake(); return; }
      patience--; mood(); b.disabled = true; alertBy(12); play('thud'); wrong = 0.5; msg.textContent = '객석이 술렁인다. 이 말과는 상관없는 단서다.'; if (patience <= 0) done = 'out';
    }; list.append(b);
  }
  const pass = make('button', 'line pass', '내밀 것이 없다'); pass.onclick = () => { done ||= 'pass'; }; list.append(pass); ui.replaceChildren(crowd, msg, list);
  const good = cardsOf.findIndex(([id]) => by[id] && !used.has(id)), bad = cardsOf.findIndex(([id]) => !by[id] && !used.has(id)); expect(`evid${good}:${bad}`);
  const won = () => done && done !== 'pass' && done !== 'out';
  await loop((dt) => { drop += dt; wrong = Math.max(0, wrong - dt); if (won()) tear += dt * (calm.matches ? 9 : 1.4); return won() ? tear > 1 : done; });
  expect(); undraw();
  return { by: won() ? done : '', patience, out: done === 'out' };
}
