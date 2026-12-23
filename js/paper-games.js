// 종이 인형극에서 손으로 하는 놀이. 모두 글쇠나 숨은 단추(.aid)로도 할 수 있다.
// cv.dataset.cue에는 지금 해야 할 손짓이 적힌다. 점검 도구(tools/cuts/paper-check.mjs)가 이것을 보고 논다.
import { run, stage, ui, wait, make, clamp, loop, play, hiss, calm, flash, alertBy, hurt, keys, hold, ask, hint, button } from './play-engine.js';
import { cv, at, spot, scene, change, dolls, cards, over, hands, deep, picture, straw, arrow, tab, lightAt, burst, shake, buzz, mix, COLOR } from './paper-stage.js';
import { POSE } from './paper-parts.js';

const aid = (text) => { const b = make('button', 'aid', text); b.type = 'button'; return b; };
const expect = (what = '') => { cv.dataset.cue = what; };

/* ---------- 감방 뒤지기 ---------- */
/** 물건에 달린 노란 꼬리표를 당겨 들춰 본다. 찾는 차례가 있다: 쇳조각 → 매트리스 속 밀짚 → 길이.
 *  만든 제비를 돌려준다: 'good', 길이가 틀리면 'bad', 그만두면 ''. */
export async function search() {
  await scene('wall', {
    light: 'night', isamu: { x: 470, pose: 'stand', dir: 1, z: 130 }, gab: { x: 250, pose: 'slump', dir: 1, z: 170 },
    cards: { bunk: { x: 725, y: 935, k: 0.66, z: 40 }, stool: { x: 640, y: 1010, k: 0.62, z: 230 }, blanket: { x: 270, y: 1030, k: 0.72, z: 260 } },
  });
  const msg = hint('모두 잠들었다. 흰 제비를 만들 만한 것을 찾아라. 꼬리표를 당겨 들춰 본다.'), bag = make('p', 'bag', '손에 든 것: 없음');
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
      b.disabled = true; alertBy(14); play('thud'); shake(0.7); dolls.get('isamu')?.look('startled'); setTimeout(() => dolls.get('isamu')?.look(''), 1500);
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
      bag.textContent = `손에 든 것: ${[iron && '쇳조각', found && '밀짚', size && '길이(세 마디)'].filter(Boolean).join(', ') || '없음'}`;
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
  ui.replaceChildren(msg, bag, quit);
  expect('search');
  await loop(() => { for (const t of tags) t(); return stop || found; });
  expect(); box.remove();
  if (!found) { unmark(); return ''; }
  quit.remove();
  await new Promise((r) => { const b = button('자른다', r); ui.append(b); b.focus({ preventScroll: true }); });
  const cut = await ask({
    text: size ? '벽의 금을 떠올려라. 어느 길이로 자를까?' : '두목의 제비는 얼마나 길었더라? 벽을 살펴보지 않아 짐작할 수밖에 없다.',
    names: ['두 마디', '세 마디', '네 마디'], calmly: true,
  });
  unmark();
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
  await tower({ isamu: { item: 'shirt', pose: 'up', face: '' } });
  const msg = hint('젖은 죄수복을 담 위로 던져라! 뒤로 당겨 자의 노란 칸에 맞추고 놓는다.'), b = aid('누르고 있다가 놓으면 던진다'), row = make('div', 'aids'); row.append(b); ui.replaceChildren(msg, row);
  const h = hold(b, [' ', 'Enter']), hero = dolls.get('isamu');
  let t = 0, pull = 0, grabbed = false, was = false, fly = 0, power = 0, mid = 0.7, w = 0.24 - run.wound * 0.02, done = false, charge = 0;
  const now = () => (h.on ? 0.5 - 0.5 * Math.cos(charge * 2.7) : clamp(pull + (calm.matches ? 0 : Math.sin(t * 7) * 0.05 * pull), 0, 1));
  const toss = () => { if (fly) return; const p = now(); if (p < 0.12) return; power = p; fly = 0.001; hero.item = null; change({ isamu: { pose: 'punch', fast: true, lift: 292 } }); play('swish'); };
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
  return scene('yard', { light: 'night', beam: true, view: [500, 600, 1.28], gab: { x: 460, pose: 'boost', dir: 1, z: 130, size, face: '', item: null, ...o.gab }, isamu: { x: 474, pose: 'up', dir: 1, z: 160, size, lift: 292, item: null, ...o.isamu }, ...more });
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
  await scene('yard', { light: 'night', beam: 180, view: [500, 440, 0.86], isamu: { x: 430, pose: 'reach', dir: 1, z: 130, size: 0.32, lift: 640, face: 'shout', item: null }, gab: { x: 640, pose: 'hang', dir: -1, z: 150, size: 0.32, lift: 60, face: 'shout', item: null } });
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
