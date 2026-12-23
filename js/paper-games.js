// 종이 인형극에서 손으로 하는 놀이. 모두 글쇠나 숨은 단추(.aid)로도 할 수 있다.
// cv.dataset.cue에는 지금 해야 할 손짓이 적힌다. 점검 도구(tools/cuts/paper-check.mjs)가 이것을 보고 논다.
import { run, stage, ui, wait, make, clamp, loop, play, hiss, calm, alertBy, keys, hold, ask, hint, button } from './play-engine.js';
import { cv, at, spot, scene, dolls, cards, over, hands, deep, picture, straw, arrow, tab, burst, shake, buzz, mix, COLOR } from './paper-stage.js';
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
