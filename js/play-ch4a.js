// 4A장 「여덟 밤」. 혼자 붙잡혀 S형무소에 갇힌다. 하루에 한 가지 일만 할 수 있고, 준비한 만큼 여덟째 밤이 달라진다.
import {
  run, stage, ui, shot, wait, make, clamp, loop, play, hiss, rain, again, flash, alertBy, hurt, drawWound, mark, clear, calm,
  show, beat, ask, hint, pic, button, keep, report, start, startOver, startFresh, resume,
} from './play-engine.js';

const NIGHT = { tint: 'night' }, DUSK = { tint: 'dusk' }, LAMP = { tint: 'lamp' }, SUN = { tint: 'sun' };
const ROUTES = { key: '종이 열쇠로 나갔다', tower: '진정방 들창으로 나갔다', moved: '배가 올 때까지 나가지 못했다' };
const route = (r) => { run.path = r; mark('routes', r); };
/** 이 장의 준비 상태. day는 오늘이 며칠째인지. mold와 key는 0 없음, 1 어설픔, 2 좋음 */
const S = () => (run.flags.s ??= { day: 1, mold: 0, paper: false, glue: false, key: 0, tested: false, heard: false, patrol: false, letter: 0, met: false });
const cash = () => !run.flags.broke && !run.flags.paid;

function keys(down, up = {}) {
  const d = (e) => { const f = down[e.key]; if (f && !e.repeat) { e.preventDefault(); f(); } }, u = (e) => up[e.key]?.();
  addEventListener('keydown', d); addEventListener('keyup', u);
  return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); };
}

/* ---------- 손바닥으로 열쇠 구멍의 본뜨기 ---------- */
/** 누르고 있으면 힘이 세지고 떼면 약해진다. 힘을 노란 띠 안에 둔 시간만큼 자국이 또렷해진다. 0, 1, 2 */
async function press() {
  show(80, 'D', { from: 'right', ...DUSK });
  const msg = hint('간수가 등을 돌렸다! 누르고 떼며 손바닥의 힘을 노란 띠 안에 맞춰라.');
  const g = make('div', 'gauge'), done = make('div', 'gauge thin'), b = make('button', 'act', '손바닥을 민다');
  g.innerHTML = '<i></i><b></b>'; done.innerHTML = '<i style="left:0"></i>';
  ui.replaceChildren(msg, g, done, b);
  let hold = false, p = 0, v = 0, t = 0, got = 0, beatAt = 0;
  const down = () => { hold = true; b.classList.add('on'); }, up = () => { hold = false; b.classList.remove('on'); };
  b.onpointerdown = (e) => { e.preventDefault(); down(); }; b.oncontextmenu = (e) => e.preventDefault();
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  const off = keys({ ' ': down, Enter: down }, { ' ': up, Enter: up });
  const LONG = run.timed ? 11 : 24, w = 0.26 - run.wound * 0.02, NEED = 5.2;
  await loop((dt) => {
    t += dt;
    v += ((hold ? 1.5 : -1.5) - v * 1.4) * dt; p += v * dt;
    if (p <= 0 || p >= 1) { p = clamp(p, 0, 1); v = 0; }
    const mid = 0.52 + 0.2 * Math.sin(t * 0.9) + 0.07 * Math.sin(t * 2.3), ok = Math.abs(p - mid) <= w / 2;
    if (ok) got += dt;
    if ((beatAt -= dt) <= 0) { beatAt = 0.9; play('beat'); }
    Object.assign(g.firstChild.style, { left: `${(mid - w / 2) * 100}%`, width: `${w * 100}%` });
    g.lastChild.style.left = `${p * 100}%`; g.classList.toggle('near', !ok);
    done.firstChild.style.width = `${clamp(got / NEED, 0, 1) * 100}%`;
    shot.el.style.transform = `scale(${1 + p * 0.05})`;
    return got >= NEED || t >= LONG;
  });
  off(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up);
  play(got >= NEED ? 'win' : 'thud');
  return got >= NEED ? 2 : got >= NEED * 0.45 ? 1 : 0;
}

/* ---------- 종이 열쇠 깎기 ---------- */
const TEETH = 5, DEEP = 4;
/** 손바닥에 남은 자국을 외운 뒤 이의 깊이를 맞춘다. 맞은 이의 수를 돌려준다. */
async function carve(mold) {
  clear();
  const goal = Array.from({ length: TEETH }, () => Math.floor(Math.random() * DEEP));
  if (new Set(goal).size === 1) goal[2] = (goal[2] + 2) % DEEP;
  const now = Array(TEETH).fill(0);
  const box = make('div', 'lots');
  const shape = (d) => `M30 95h70${d.map((n) => `v${n * 17}h34v${-n * 17}h8`).join('')}h16v-55H30z`;
  box.innerHTML = '<svg viewBox="0 0 360 200" role="img"><g class="keyart"><circle cx="26" cy="66" r="0"/><path/></g><text x="180" y="188"></text></svg>';
  stage.append(box);
  const svg = box.querySelector('svg'), path = box.querySelector('path'), label = box.querySelector('text');
  const draw = (d, cls, text) => { path.setAttribute('d', shape(d)); path.setAttribute('class', cls); label.textContent = text; svg.setAttribute('aria-label', `${text}: ${d.map((n) => n + 1).join(', ')}`); };
  // 어설픈 자국은 흐릿하게 보인다
  draw(goal, mold === 2 ? 'print' : 'print faint', '손바닥에 남은 자국');
  const bar = make('div', 'fuse'); bar.innerHTML = '<b></b>';
  let ready = false;
  ui.replaceChildren(hint(`자국이 사라지기 전에 이의 깊이를 외워라. 왼쪽부터 다섯 개다.${mold === 2 ? '' : ' 자국이 흐릿해 잘 보이지 않는다.'}`), ...(run.timed ? [bar] : []), button('외웠다', () => { ready = true; }));
  const SHOW = 8; let t = 0;
  await loop((dt) => { t += dt; bar.firstChild.style.transform = `scaleX(${clamp(1 - t / SHOW, 0, 1)})`; return ready || (run.timed && t >= SHOW); });
  let end = false;
  const row = make('div', 'opts five');
  const each = goal.map((_, i) => button('', () => { now[i] = (now[i] + 1) % DEEP; play('tick'); redraw(); }));
  const redraw = () => { draw(now, 'paper', '내가 깎는 열쇠'); each.forEach((b, i) => { b.textContent = `${i + 1}`; b.setAttribute('aria-label', `${i + 1}번째 이, 깊이 ${now[i] + 1}`); }); };
  row.append(...each); redraw();
  ui.replaceChildren(hint('번호를 눌러 이를 한 칸씩 깊게 깎는다. 가장 깊은 다음에는 처음으로 돌아온다.'), row, button('다 됐다', () => { end = true; }));
  await wait(200); // 외웠다를 누른 손이 이어서 눌리지 않게
  end = false;
  await loop(() => end);
  const right = goal.filter((n, i) => n === now[i]).length;
  play(right === TEETH ? 'win' : 'thud');
  clear();
  return right;
}

/* ---------- 순찰 사이로 빠져나가기 ---------- */
const ME = { img: pic('images/modern/111.webp'), at: [73, 575, 150] }, GUARD = { img: pic('images/modern/071.webp'), at: [352, 484, 132] };
/** 기둥에서 기둥으로 옮긴다. 간수가 가까울 때 움직이면 들킨다. 순찰을 알아 두었으면 간수가 늘 보인다. */
async function slip() {
  await Promise.all([ME, GUARD].map((x) => x.img.decode().catch(() => {})));
  clear();
  const c = make('canvas', 'gaze'), g = c.getContext('2d'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', '간수가 오가는 복도');
  stage.append(c);
  const R = 1.7, size = () => { const w = Math.min(stage.clientWidth - 34, (stage.clientHeight - 26) * R), d = Math.min(2, devicePixelRatio || 1); Object.assign(c.style, { width: `${w}px`, height: `${w / R}px` }); c.width = Math.round(w * d); c.height = Math.round((w / R) * d); };
  const eye = new ResizeObserver(size); eye.observe(stage); size();
  const know = S().patrol, POST = [0.08, 0.29, 0.5, 0.71, 0.92];
  const say = know ? '적어 둔 대로 간수가 오간다. 멀어졌을 때 다음 기둥으로 옮겨라!' : '간수는 가까이 와야 보인다. 발소리가 작아졌을 때 다음 기둥으로 옮겨라!';
  const msg = hint(say), bar = make('div', 'gauge'); bar.innerHTML = '<i style="left:0"></i><em>발소리</em>';
  let at = 0, x = POST[0], going = false, gx = 0.75, dir = -1, rest = 0, foot = 0, caught = 0, stun = 0;
  const go = () => { if (!going && stun <= 0 && at < 4) { going = true; play('swish'); } };
  const b = button('다음 기둥으로', go);
  ui.replaceChildren(msg, bar, b);
  const off = keys({ ' ': go, Enter: go, ArrowRight: go });
  const face = ({ img, at: [a, y, w] }, px, py, edge) => {
    const k = img.naturalWidth / 640, r = c.width * 0.047;
    g.save(); g.beginPath(); g.arc(px, py, r, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fill(); g.drawImage(img, a * k, y * k, w * k, w * k, px - r, py - r, r * 2, r * 2); g.restore();
    g.beginPath(); g.arc(px, py, r, 0, 7); g.lineWidth = r * 0.13; g.strokeStyle = edge; g.stroke();
  };
  await loop((dt) => {
    stun = Math.max(0, stun - dt);
    if (rest > 0) rest -= dt;
    else {
      gx += dir * dt * (run.timed ? 0.25 : 0.17);
      if (gx < 0.02 || gx > 0.98) { dir *= -1; gx = clamp(gx, 0.02, 0.98); rest = 0.5 + Math.random() * 0.9; }
    }
    const far = Math.abs(gx - x);
    if ((foot -= dt) <= 0) { foot = 0.42; if (rest <= 0) hiss({ len: 0.07, vol: clamp(0.8 - far, 0.05, 0.8), freq: 400 }); }
    if (going) {
      x += dt * 0.2;
      if (far < 0.15 && stun <= 0) {
        caught++; alertBy(15); play('siren'); flash(true); again(stage, 'shake');
        going = false; x = POST[at]; stun = 1.2; dir = gx > x ? 1 : -1; rest = 0;
        msg.textContent = caught < 3 ? '“거기 누구야!” 가까스로 기둥 뒤로 돌아왔다. 간수가 지나간 뒤에 움직여라.' : '들켰다!';
      } else if (x >= POST[at + 1]) { at++; x = POST[at]; going = false; play('tick'); }
    }
    const W = c.width, H = c.height;
    g.fillStyle = '#7f98b4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#33495f'; g.fillRect(0, H * 0.78, W, H * 0.22);
    g.fillStyle = '#1b2938'; g.fillRect(0, H * 0.12, W, H * 0.5);
    g.fillStyle = '#c3cfd8'; for (let i = 0; i < 40; i++) g.fillRect((i / 40) * W + W * 0.008, H * 0.12, W * 0.006, H * 0.5);
    g.fillRect(0, H * 0.2, W, H * 0.018); g.fillRect(0, H * 0.5, W, H * 0.018);
    // 간수의 손전등
    if (know || far < 0.3) {
      g.fillStyle = 'rgb(251 238 107 / .5)'; g.beginPath(); g.moveTo(gx * W, H * 0.66); g.lineTo((gx + dir * 0.15) * W, H * 0.56); g.lineTo((gx + dir * 0.15) * W, H * 0.9); g.closePath(); g.fill();
      face(GUARD, gx * W, H * 0.68, '#ff5340');
    }
    for (const p of POST) { g.fillStyle = '#0c0c0c'; g.fillRect((p - 0.026) * W, 0, W * 0.052, H); g.fillStyle = '#c3cfd8'; g.fillRect((p - 0.019) * W, 0, W * 0.038, H); }
    face(ME, x * W, H * 0.68, '#fbee6b');
    g.fillStyle = '#fbee6b'; g.font = `400 ${Math.round(W * 0.032)}px "Black Han Sans", sans-serif`; g.textAlign = 'center'; g.fillText('출구', POST[4] * W, H * 0.09);
    c.classList.toggle('near', far < 0.24); bar.firstChild.style.width = `${clamp(1 - far * 1.4, 0.04, 1) * 100}%`; bar.classList.toggle('near', far < 0.24);
    b.classList.toggle('dim', far < 0.24 || going);
    return at === 4 || (caught >= 3 && stun <= 0.6);
  });
  off(); eye.disconnect(); play(at === 4 ? 'keys' : 'crash'); await wait(300); clear();
  return at === 4;
}

/* ---------- 두 벽을 딛고 오르기 ---------- */
/** 기우는 몸을 좌우 단추로 바로잡으며 들창까지 오른다. 세 번 떨어지면 거짓. */
async function chimney() {
  show(110, 'A', { from: 'up', ...DUSK });
  const say = '모서리의 두 벽을 딛고 오른다. 표시가 가운데에 있도록 기운 쪽의 반대를 눌러라!';
  const msg = hint(say), bal = make('div', 'gauge'), high = make('div', 'gauge thin'), row = make('div', 'opts');
  bal.innerHTML = '<i style="left:28%;width:44%"></i><b></b>'; high.innerHTML = '<i style="left:0"></i>';
  let x = 0.1, v = 0, h = 0, t = 0, falls = 0, scrape = 0;
  const push = (d) => { v += d * 0.62; play('swish'); };
  row.append(button('왼쪽으로', () => push(-1)), button('오른쪽으로', () => push(1)));
  ui.replaceChildren(msg, bal, high, row);
  const off = keys({ ArrowLeft: () => push(-1), ArrowRight: () => push(1) });
  const wild = (1 + run.wound * 0.12) * (run.timed ? 1 : 0.6);
  await loop((dt) => {
    t += dt;
    v += (x * 1.5 + Math.sin(t * 1.9) * 0.55 + Math.sin(t * 0.7 + 1) * 0.5) * wild * dt; v *= 1 - 0.9 * dt; x += v * dt;
    if (Math.abs(x) < 0.44) { h += dt * 0.085; if ((scrape -= dt) <= 0) { scrape = 0.55; hiss({ len: 0.08, vol: 0.3, freq: 800 }); } }
    if (Math.abs(x) >= 1) {
      falls++; h = Math.max(0, h - 0.35); x = 0; v = 0; alertBy(8); play('crash'); again(stage, 'shake');
      msg.textContent = falls < 3 ? '미끄러졌다! 손바닥이 까졌지만 다시 벽을 짚는다.' : '더는 팔에 힘이 들어가지 않는다.';
    }
    bal.lastChild.style.left = `${50 + clamp(x, -1, 1) * 48}%`; bal.classList.toggle('near', Math.abs(x) > 0.7);
    high.firstChild.style.width = `${Math.min(1, h) * 100}%`;
    if (!calm.matches) shot.el.style.transform = `rotate(${x * 7}deg)`;
    return h >= 1 || falls >= 3;
  });
  off(); play(h >= 1 ? 'win' : 'thud');
  return h >= 1;
}

/* ---------- 하루의 일 ---------- */
const JOBS = [
  ['mold', '목욕 가는 길에 자물쇠 본뜨기', (s) => (s.mold === 2 ? '이미 떴다' : '')],
  ['visit', '면회 요청에 답하기', (s) => (s.paper ? '편지를 받았다' : '')],
  ['glue', '밥알과 돼지기름 모으기', (s) => (s.glue ? '모아 두었다' : '')],
  ['make', '종이 열쇠 만들기', (s) => (s.key ? '이미 있다' : !s.mold ? '본이 없다' : !s.paper ? '종이가 없다' : !s.glue ? '풀이 없다' : '')],
  ['test', '열쇠 시험하기', (s) => (!s.key ? '열쇠가 없다' : s.tested ? '잘 맞는다' : '')],
  ['listen', '소장실 청소 당번 나가기', (s) => (s.heard ? '이미 들었다' : '')],
  ['watch', '순찰 발소리 적어 두기', (s) => (s.patrol ? '외웠다' : '')],
  ['rest', '푹 자 두기', () => (run.wound ? '' : '다친 데가 없다')],
];
const RUMOR = [
  '', '여드레째 밤에 섬으로 가는 배가 온다. 그 전에 나가야 한다.',
  '방문과 통로의 자물쇠는 같은 열쇠로 열린다. 본만 뜰 수 있다면.',
  '복도에서 소장실 청소 당번을 찾는 소리가 들린다. 아무도 나서지 않는다.',
  '밤마다 발소리가 같은 박자로 지나간다. 적어 두면 쓸모가 있을 것이다.',
  '열쇠는 한 번에 맞지 않는다. 그날 밤이 되기 전에 미리 돌려 봐야 한다.',
  '소장이 밤늦게까지 전화기를 붙들고 있다.',
  '내일 밤이면 배가 온다. 마지막 하루다.',
];
/** 달력과 할 일을 보이고 고른 일의 이름을 돌려준다. */
async function plan() {
  const s = S();
  show(...[[68, 'A'], [69, 'B'], [93, 'A'], [83, 'A'], [69, 'D'], [107, 'A'], [69, 'E']][s.day - 1], { from: 'up', ...DUSK });
  const days = make('div', 'days'); days.setAttribute('aria-label', `여드레 가운데 ${s.day}일째`); days.setAttribute('role', 'img');
  for (let i = 1; i <= 8; i++) days.append(make('i', i < s.day ? 'gone' : i === s.day ? 'now' : i === 8 ? 'last' : '', i === 8 ? '배' : `${i}`));
  const have = [s.mold && (s.mold === 2 ? '또렷한 본' : '흐릿한 본'), s.paper && !s.key && '한지', s.glue && !s.key && '풀과 기름', s.key && '종이 열쇠'].filter(Boolean);
  const list = make('div', 'jobs'); let pick = '';
  for (const [id, name, why] of JOBS) {
    const no = why(s), b = make('button', 'line', name);
    if (no) { b.disabled = true; b.append(make('small', '', no)); }
    b.onclick = () => { pick = id; };
    list.append(b);
  }
  ui.replaceChildren(days, hint(`${RUMOR[s.day]}${have.length ? ` 가진 것: ${have.join(', ')}.` : ''}`), list);
  await loop(() => pick);
  play('thud');
  return pick;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async e1() {
    keep('e1'); rain(false); run.ally = false; delete run.flags.s; S();
    await beat(64, 'B', { from: 'left', sound: 'siren', say: [[0, '담을 넘은 지\n반나절 만에\n붙잡혔다.']], tell: '가브리엘이 벌어 준 시간은 골목 몇 개를 지나는 동안 다 써 버렸다. 그가 어떻게 되었는지 아무도 말해 주지 않는다.' });
    await beat(65, 'A', { from: 'up', sound: 'thunder', tell: 'S형무소. 산을 낀 벌판에 홀로 선 감옥이다. 달아나도 숨을 데가 없다.' });
    await beat(68, 'A', { ...DUSK, from: 'left', sound: 'keys', say: [[0, '난 징벌방에\n들어가게 되었다.']] });
    await beat(105, 'B', { ...DUSK, sound: 'steps', say: [[2, '여드레 뒤에\n배가 온다.'], [3, '……']], tell: '“지옥섬으로 가는 배지. 거기서 나온 놈은 아직 없어.” 간수가 재미있다는 듯 웃었다.' });
    await beat(105, 'E', { ...DUSK, from: 'right', sound: 'thud', say: [4], tell: '밤마다 입을 벌리게 하고 베개를 뒤집는다. 신발은 두 짝을 툭툭 부딪쳐 볼 뿐이다.' });
    await beat(85, 'A', { ...DUSK, from: 'left', sound: 'thud', say: [0], tell: '“돌아올 때 비누 조각 하나라도 들고 오면 알지?” 손에 든 것은 모두 뒤진다. 빈손은 거들떠보지도 않는다.' });
    await beat(68, 'C', { ...DUSK, sound: 'crash', shake: true, say: [2] });
    await beat(69, 'C', { ...NIGHT, from: 'up', say: [0, 1] });
    await beat(69, 'F', { ...NIGHT, sound: 'beat', tell: '낮에 할 수 있는 일은 하루에 하나뿐이다. 남은 낮은 일곱. 여덟째 밤에는 배가 온다.' });
    return 'e2';
  },
  // 하루에 한 가지
  async e2() {
    const s = S();
    if (s.day > 7) return 'e8';
    keep('e2'); alertBy(-10);
    const job = await plan();
    await JOB[job](s);
    s.day++;
    return 'e2';
  },
  async e8() {
    keep('e8');
    const s = S();
    await beat(71, 'A', { ...NIGHT, from: 'up', sound: 'thunder', say: [[0, '여덟째 밤이 왔다.']] });
    if (!s.key) {
      await beat(71, 'B', { ...NIGHT, from: 'left', sound: 'thud', say: [1], tell: '쓸 수 있는 열쇠가 없다. 배가 닿을 때까지 달아날 생각도 못 하게 가두려는 것이다.' });
      return 'e8tower';
    }
    await beat(74, 'A', { ...NIGHT, sound: 'keys', tell: '숨을 죽이고 열쇠를 밀어 넣었다.' });
    if (s.key === 1 && !s.tested) {
      await beat(86, 'E', { ...NIGHT, sound: 'crash', shake: true, say: [2, 1], alert: 15, tell: '종이 열쇠가 구멍 속에서 부러졌다. 한 번이라도 미리 돌려 보았다면…' });
      await beat(71, 'B', { ...NIGHT, from: 'left', sound: 'siren', say: [1] });
      return 'e8tower';
    }
    await beat(74, 'B', { ...NIGHT, from: 'right', sound: 'keys', say: [[1, '돌아갔다.\n문이 열린다.']] });
    keep('e8go');
    return 'e8go';
  },
  async e8go() {
    if (!(await slip())) {
      hurt();
      await beat(102, 'E', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [1] });
      await beat(71, 'D', { ...NIGHT, from: 'right', say: [3] });
      return 'e8tower';
    }
    route('key');
    await beat(74, 'C', { ...NIGHT, from: 'left', sound: 'steps', tell: '마지막 통로 문이 등 뒤에서 닫혔다. 밥알과 돼지기름으로 굳힌 종이 한 조각이 쇠문 두 개를 열었다.' });
    return 'e9';
  },
  // 진정방: 천장의 들창으로
  async e8tower() {
    keep('e8tower');
    await beat(75, 'A', { ...NIGHT, from: 'left', sound: 'crash', say: [[0, '진정방.\n탑처럼 홀로 선 방이다.']] });
    await beat(75, 'D', { ...NIGHT, from: 'up', say: [[2, '여기서 나간 사람은\n아무도 없다고 한다.']] });
    await beat(76, 'B', { ...NIGHT, from: 'right', say: [0] });
    await beat(76, 'A', { ...NIGHT, sound: 'beat', tell: '바닥에서 천장까지 3미터가 넘는다. 도구도, 밧줄도 없다. 있는 것은 두 벽이 만나는 모서리뿐이다.' });
    const way = await ask({ text: '맨몸으로 어떻게 올라갈까?', names: ['모서리에 등을 대고', '두 벽 사이에 엎드려'], late: 0, doors: [[76, 'C'], [76, 'D']] });
    if (way === 1) {
      await beat(98, 'A', { ...NIGHT, from: 'left', sound: 'swish', tell: '방이 너무 넓다. 팔다리를 끝까지 뻗어야 겨우 닿는다.' });
      await beat(98, 'F', { ...NIGHT, sound: 'crash', shake: true, flash: true, alert: 10, tell: '등부터 떨어졌다. 다른 길은 없다. 모서리에 등을 대고 다리로 버틴다.' });
    }
    if (!(await chimney())) return 'e8moved';
    await beat(110, 'D', { ...NIGHT, sound: 'thud', tell: '들창에 손이 닿았다. 쇠망을 넣은 유리다. 밀어도 두드려도 꿈쩍하지 않는다.' });
    await beat(96, 'B', { ...NIGHT, from: 'left', sound: 'keys', tell: '창틀에 못질한 양철판이 너덜거린다. 비틀어 떼어 내자 녹슨 못 하나가 함께 빠졌다.' });
    keep('e8saw');
    return 'e8saw';
  },
  async e8saw() {
    const tool = await ask({ text: '창틀은 나무, 창은 철망 든 유리다. 무엇으로 어디를 노릴까?', names: ['못으로 유리를 긁는다', '양철판으로 창틀을 켠다'], late: 0 });
    if (tool === 0) {
      await beat(81, 'B', { ...NIGHT, sound: 'slap', tell: '끼이익. 소름 끼치는 소리가 탑 안에 울려 퍼졌다.' });
      await beat(81, 'C', { ...NIGHT, sound: 'siren', shake: true, say: [1], alert: 18 });
      await beat(81, 'E', { ...NIGHT, from: 'right', sound: 'steps', tell: '바닥에 웅크리고 자는 척했다. 간수가 돌아갈 때까지 식은땀이 흘렀다. 이번에는 창틀이다.' });
    }
    await beat(108, 'A', { ...NIGHT, from: 'left', sound: 'keys', tell: '양철판에 못으로 구멍을 줄지어 뚫고 반으로 접었다. 접힌 자리가 톱날이 된다.' });
    await beat(108, 'C', { ...NIGHT, sound: 'swish', tell: '나무 창틀의 네 귀퉁이를 켰다. 그래도 창은 떨어지지 않는다. 오래된 칠이 붙들고 있다.' });
    const last = await ask({ text: '곧 순찰이 돈다. 시간이 얼마 없다.', names: ['창틀을 지렛대로 쓴다', '머리로 들이받는다'], late: 1 });
    if (last === 0) {
      await beat(101, 'A', { ...NIGHT, sound: 'swish', tell: '조금씩 벌어지기는 한다. 하지만 너무 느리다.' });
      await beat(101, 'C', { ...NIGHT, from: 'left', sound: 'steps', alert: 15, tell: '문이 열렸다. 나는 들창 바로 밑 모서리에 매달려 숨을 멈췄다. 간수는 위를 올려다보지 않았다.' });
    }
    await beat(92, 'A', { ...NIGHT, sound: 'crash', shake: true, flash: true });
    await beat(92, 'B', { ...NIGHT, from: 'right', sound: 'crash', shake: true, tell: '한 번, 두 번, 다섯 번. 눈앞이 번쩍거렸다.' });
    if (last === 1) hurt(); // 지렛대로 벌려 두었으면 덜 다친다
    await beat(92, 'C', { ...NIGHT, from: 'up', sound: 'crash', tell: '들창이 빠졌다. 밤바람이 쏟아져 들어왔다.' });
    route('tower');
    await beat(92, 'D', { ...NIGHT, from: 'left', sound: 'swish', tell: '여기서 나간 사람은 아무도 없다고 했다. 오늘까지는.' });
    return 'e9';
  },
  async e8moved() {
    route('moved'); hurt();
    await beat(87, 'D', { ...NIGHT, from: 'up', sound: 'thud', tell: '바닥에 누워 들창을 바라보았다. 네모난 밤하늘이 조금씩 밝아 왔다.' });
    await beat(87, 'B', { ...DUSK, sound: 'keys', from: 'right', tell: '문이 열렸다. 간수가 수갑을 흔들었다. “배가 왔다. 섬으로 가자.”' });
    return ending();
  },
  // 담 밖
  async e9() {
    keep('e9'); rain(false);
    const s = S();
    await beat(92, 'E', { ...NIGHT, from: 'left', sound: 'steps', say: [[1, '지붕 끝에서 몸을 던졌다. 아직 끝난 것이 아니다.']] });
    await beat(109, 'A', { ...NIGHT, from: 'right', sound: 'siren', say: [[0, '형무소 쪽에서 사이렌이 울리기 시작했다.']], alert: 10 });
    await beat(109, 'B', { sound: 'thud', say: [3, 2, 4, 6], tell: s.paper ? '편지 귀퉁이에 앨리스가 그린 작은 그림이 있었다. 떠오르는 해와 나란한 두 줄.' : '어디로 가야 할지 알려 주는 사람은 아무도 없다.' });
    const way = await ask({ text: '어느 쪽으로 달릴까?', names: ['북쪽 산', '동쪽 철도', '남쪽 해안'], late: 0 });
    if (way === 0) await beat(97, 'D', { ...NIGHT, sound: 'thud', say: [1], tell: '늪을 헤치고 돌아 나왔다. 산에서 내려다보니 동쪽에 선로가 희미하게 빛난다.' });
    if (way === 2) await beat(95, 'A', { ...NIGHT, from: 'left', sound: 'swish', tell: '배는 한 척도 없다. 바다 건너 검은 섬만 보인다. 물가를 따라 동쪽 선로까지 되돌아왔다.' });
    if (way !== 1) { hurt(); s.lost = true; }
    await beat(111, 'B', { ...NIGHT, from: 'right', sound: 'steps', tell: way === 1 ? '떠오르는 해는 동쪽, 나란한 두 줄은 선로다. 숨이 턱에 닿도록 달렸다.' : '발이 엉망이 되었지만 선로에 닿았다.' });
    if (!s.paper || s.letter !== 8) {
      await beat(111, 'C', { ...NIGHT, sound: 'beat', say: [[1, '아무도 없다.']], tell: s.paper ? '앨리스는 오늘이 여덟째 밤이라고 적었다. 나는 열셋으로 읽었고, 오겠다는 답을 보내지 못했다.' : '바깥에서 기다려 줄 사람을 만들어 두지 못했다. 면회를 온 사람이 누구였는지도 끝내 알지 못했다.' });
      await beat(100, 'E', { ...NIGHT, sound: 'siren', shake: true, tell: '선로 끝에서 손전등 불빛이 하나둘 켜졌다. 그날 밤 나는 십 리도 가지 못했다.' });
      return ending();
    }
    return 'e10';
  },
  async e10() {
    keep('e10');
    const s = S();
    await beat(103, 'D', { ...NIGHT, from: 'left', sound: 'thud', say: [[2, '이사무!\n정말 왔군요!']], tell: '선로 옆 창고에서 앨리스가 뛰어나왔다. 품에 서류 가방을 안고 있다.' });
    await beat(103, 'B', { ...NIGHT, from: 'right', tell: s.heard
      ? '소장의 전화 이야기를 들려주자 앨리스의 눈이 커졌다. “8호 노인… 아버님이에요. 살아 계신 거예요!” 가방에는 다이애나가 빼돌린 소장품 목록이 들어 있다.'
      : '“미술관 장부를 베껴 왔어요. 다이애나가 매달 지옥섬으로 돈을 보내요. 누군가를 거기 가둬 두고 있는 거예요.”' });
    await beat(78, 'A', { ...NIGHT, sound: 'siren', shake: true, flash: true, alert: 15, tell: '전조등이 창고 벽을 훑었다. 트럭이 두 대다. 앨리스의 차에는 아직 시동도 걸리지 않았다.' });
    const pick = await ask({ text: '둘이 함께라면 차에 닿기 전에 붙잡힌다.', names: ['불빛 속으로 뛰어든다', '앨리스와 함께 달린다'], late: 1 });
    if (pick === 0) {
      run.flags.proof = true;
      await beat(100, 'E', { ...NIGHT, sound: 'steps', shake: true, tell: '“여기다!” 나는 선로 한가운데로 뛰어나갔다. 불빛이 모두 나를 따라왔다. 등 뒤에서 앨리스의 차가 멀어지는 소리가 들렸다.' });
      await beat(95, 'D', { ...NIGHT, say: [[3, '장부는\n무사하다.'], [2, '이제\n내 차례다.']], tell: '땅에 눌린 채 나는 웃었다. 그들이 나를 데려갈 곳은 어차피 내가 가려던 곳이다.' });
    } else {
      run.flags.watched = true;
      await beat(100, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [3] });
      await beat(91, 'C', { ...NIGHT, from: 'left', sound: 'slap', say: [[3, '떨어져!']], tell: '앨리스는 외국인이라 추방으로 끝났다. 하지만 서류 가방은 빼앗겼다. 끌려가면서도 그녀는 끝까지 내 이름을 불렀다.' });
    }
    return ending();
  },
};

const lose = (text) => beat(83, 'B', { ...DUSK, sound: 'beat', tell: text });
const JOB = {
  async mold(s) {
    await beat(85, 'B', { ...DUSK, from: 'left', sound: 'steps', tell: '목욕탕은 통로 끝에 있다. 돌아오는 길에 자물쇠 바로 옆을 지난다.' });
    await beat(85, 'E', { from: 'right', sound: 'swish', say: [2, 1] });
    if (await ask({ text: '무엇으로 자물쇠의 본을 뜰까?', names: ['불린 손바닥', '숨겨 온 비누'], late: 1 })) {
      await beat(104, 'E', { ...DUSK, sound: 'beat' });
      await beat(104, 'F', { ...DUSK, sound: 'crash', shake: true, flash: true, say: [1], alert: 15 });
      hurt();
      return lose('비누를 빼앗기고 곤봉까지 맞았다. 손에 든 것은 모두 뒤진다고 했는데. 하루가 그냥 지나갔다.');
    }
    await beat(80, 'C', { ...DUSK, from: 'left', sound: 'steps', tell: '뜨거운 물에 오래 불린 손바닥은 밀랍처럼 무르다. 간수가 문을 잠그느라 고개를 돌렸다.' });
    const got = await press();
    s.mold = Math.max(s.mold, got);
    if (!got) return lose('힘을 주기도 전에 간수가 돌아보았다. 손바닥에는 아무 자국도 남지 않았다.');
    return beat(80, 'F', { ...DUSK, sound: 'thud', tell: got === 2 ? '손바닥 한가운데 열쇠 구멍의 이가 또렷하게 박혔다. 방으로 돌아와 벽에 긁어 옮겨 두었다.' : '자국이 남기는 했지만 가장자리가 뭉개졌다. 이대로도 만들 수는 있을 것이다.' });
  },
  async visit(s) {
    await beat(82, 'A', { ...LAMP, from: 'left', sound: 'steps', say: [0], tell: '나에게는 약혼자가 없다. 누구일까?' });
    s.paper = true;
    if (cash()) {
      s.met = true;
      await beat(82, 'C', { ...LAMP, from: 'right', say: [2, 3], tell: '옷 솔기에 꿰매 둔 돈을 모두 내놓았다. 소장은 세어 보지도 않고 서랍에 쓸어 넣었다.' });
      await beat(103, 'A', { from: 'left', sound: 'keys', say: [0] });
      await beat(103, 'C', { sound: 'beat', say: [1] });
      await beat(103, 'E', { from: 'right', say: [3, 4] });
      await beat(72, 'C', { from: 'left', say: [3, 2] });
      await beat(72, 'D', { from: 'left', say: [4] });
      await beat(73, 'B', { from: 'right', say: [0, [3, '유산 때문만은\n아닌 것 같아.']], tell: '“다이애나가 수장고 열쇠를 바꿨어요. 밤마다 상자가 나가요.” 앨리스가 목소리를 낮췄다.' });
      await beat(91, 'A', { sound: 'thud', say: [0] });
      await beat(91, 'D', { from: 'right', say: [4], tell: '끌려 나오는 내 손에 그녀가 접은 종이를 쥐여 주었다.' });
    } else {
      await beat(82, 'B', { ...LAMP, from: 'right', say: [[1, '돈은\n있나?'], [4, '없으면\n편지만\n전해 주지.']], tell: '빈털터리라는 말에 소장은 손을 내저었다. 만나게 해 줄 수는 없다고 했다.' });
      await beat(83, 'C', { from: 'left', tell: '나중에야 알았다. 그 시간 앨리스는 벽 하나를 사이에 두고 앉아 있었다.' });
      await beat(83, 'E', { from: 'right', say: [3] });
    }
    await beat(70, 'A', { ...DUSK, from: 'left', tell: '방에 돌아와 편지를 펼쳤다. 두껍고 질긴 한지다. 유물을 수리할 때 쓰던 바로 그 종이다.' });
    await beat(107, 'G', { sound: 'beat', tell: '글자는 하나도 없고 마야 숫자뿐이다. 막대 하나에 점 셋. 뒤의 기호는 ‘날’을 뜻한다.' });
    const pick = await ask({ text: '앨리스는 언제 바깥에서 기다리겠다는 것일까?', names: ['8일째 밤', '13일째 밤'], calmly: true });
    s.letter = pick ? 13 : 8;
    if (pick) await beat(70, 'C', { ...DUSK, from: 'right', say: [[1, '열사흘째라.\n그 전에 내가\n섬에 가 있겠군.']], tell: '어딘가 이상했지만, 간수의 발소리에 편지를 접었다.' });
    else await beat(90, 'C', { from: 'up', sound: 'win', tell: '막대는 5, 점은 1. 여덟째 밤이다. 배가 오는 바로 그날, 앨리스는 배가 오는 것까지 알고 있었다.' });
  },
  async glue(s) {
    s.glue = true;
    await beat(86, 'B', { ...DUSK, from: 'left', sound: 'swish', tell: '점심에 나온 밥을 한 숟갈만 남기고 삼키지 않았다. 국에 뜬 돼지기름도 손톱으로 걷어 냈다.' });
    await beat(86, 'A', { ...DUSK, from: 'right', tell: '배가 고파 잠이 오지 않는다. 하지만 밥알은 풀이 되고 기름은 종이를 굳힌다. 고미술 수리의 첫걸음이다.' });
  },
  async make(s) {
    await beat(70, 'D', { ...DUSK, from: 'left', sound: 'swish', tell: '앨리스의 편지를 가늘게 찢어 꼬았다. 짓이긴 밥알을 바르고 겹겹이 말았다.' });
    await beat(113, 'C', { ...DUSK, from: 'right', say: [[1, '이제 이의 모양을\n깎을 차례다.']] });
    const right = await carve(s.mold);
    if (right < 3) {
      s.glue = false;
      return lose(`이가 ${right ? `${right}개밖에 맞지 않는다` : '하나도 맞지 않는다'}. 물에 풀어 종이로 되돌렸다. 풀과 기름은 다시 모아야 한다.`);
    }
    s.key = right === TEETH ? 2 : 1;
    await beat(113, 'E', { ...DUSK, sound: 'thud', tell: '돼지기름을 발라 침대 밑에서 하룻밤 말렸다.' });
    return beat(113, 'F', { ...DUSK, from: 'right', sound: 'keys', tell: s.key === 2 ? '쇠처럼 단단하다. 벽에 옮겨 둔 본과 한 치도 다르지 않다.' : '단단하게 굳었다. 다만 이 한두 개가 본과 조금 다른 것 같다. 진짜 자물쇠에 넣어 봐야 안다.' });
  },
  async test(s) {
    await beat(79, 'B', { ...NIGHT, from: 'left', sound: 'keys', tell: '모두 잠든 시각, 창살 밖으로 팔을 뻗어 열쇠를 넣었다.' });
    if (s.key === 1) await beat(79, 'G', { ...NIGHT, sound: 'beat', say: [[1, '뻑뻑하다.\n두 번째 이가\n걸린다.']], tell: '손톱으로 튀어나온 데를 조금씩 갈아 냈다. 이번에는 끝까지 돌아갔다.' });
    else await beat(79, 'G', { ...NIGHT, sound: 'keys', say: [1] });
    s.key = 2; s.tested = true;
    await beat(79, 'D', { ...NIGHT, sound: 'steps', shake: true, alert: 10, tell: '발소리! 예정에 없던 순찰이다. 열쇠를 숨겨야 한다.' });
    const spot = await ask({ text: '간수가 문 앞까지 왔다. 어디에 숨길까?', names: ['입 속', '신발 속', '베개 밑'], late: 0 });
    if (spot === 1) {
      await beat(94, 'D', { ...NIGHT, from: 'left', sound: 'thud', say: [[3, '간수가 신발 두 짝을\n툭툭 부딪쳤다.']] });
      return beat(94, 'E', { ...NIGHT, from: 'right', sound: 'swish', say: [[2, '열쇠는 밑창 틈에 끼어\n떨어지지 않았다.']] });
    }
    s.key = 0; s.tested = false; hurt();
    if (spot === 0) {
      await beat(105, 'E', { ...NIGHT, sound: 'thud', say: [4] });
      await beat(105, 'F', { ...NIGHT, sound: 'crash', shake: true, flash: true });
    } else await beat(105, 'C', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [[2, '이건 뭐지?']] });
    // 종이와 본은 남아 있어 풀만 모으면 다시 만들 수 있다
    s.glue = false;
    return lose('심심해서 만든 장난감이라고 우겼다. 간수는 종이 열쇠를 바닥에 짓이기고 나갔다. 종이는 주워 모았지만 풀과 기름은 다시 모아야 한다.');
  },
  async listen(s) {
    s.heard = true;
    await beat(106, 'A', { ...LAMP, from: 'left', sound: 'swish', tell: '물통과 걸레를 들고 소장실 앞 복도를 닦았다. 문이 한 뼘쯤 열려 있다.' });
    await beat(83, 'F', { ...LAMP, from: 'right', sound: 'tick', tell: '소장은 전화기에 대고 굽실거렸다.' });
    await beat(82, 'B', { ...LAMP, sound: 'beat', say: [[1, '염려\n마십시오,\n부인.'], [4, '아들도 곧\n섬으로\n보냅니다.']], tell: `“8호 노인 말입니까? 아직 입을 열지 않습니다. 장부가 어디 있는지는…” 걸레를 쥔 손이 굳었다.${run.clues.includes('ledger') ? ' 병동 장부의 ‘섬으로 이송, 8호’.' : ''}`, clue: 'call' });
    await beat(73, 'D', { ...DUSK, sound: 'thunder', flash: true, tell: '수화기 너머의 목소리를 나는 안다. 몇 해 동안 한집에서 들어 온 목소리다. 다이애나.' });
    await beat(107, 'B', { ...DUSK, from: 'right', sound: 'beat', tell: '아들도, 라고 했다. 그렇다면 8호 노인은 누구의 아버지인가.' });
  },
  async watch(s) {
    s.patrol = true;
    await beat(69, 'A', { ...NIGHT, from: 'left', sound: 'steps', tell: '쥐들이 먼저 안다. 간수가 오기 직전이면 일제히 숨는다.' });
    await beat(85, 'C', { ...NIGHT, from: 'right', sound: 'steps', tell: '밤새 창살에 귀를 대고 세었다. 끝에서 끝까지 스무 걸음. 돌아서기 전에 잠깐 멈춘다. 벽에 모두 그어 두었다.' });
  },
  async rest() {
    run.wound = Math.max(0, run.wound - 1); drawWound();
    await beat(74, 'D', { ...DUSK, from: 'up', sound: 'swish', tell: '하루를 통째로 잤다. 욱신거리던 상처가 조금 아물었다. 창살 사이로 별이 보인다.' });
  },
};

/** 4A장을 마친 화면 */
function ending() {
  const s = S(), out = run.path !== 'moved', { proof, watched } = run.flags;
  return report('여덟 밤', [
    ['여덟째 밤', ROUTES[run.path]],
    ['앨리스', proof ? '장부 사본을 들고 빠져나갔다' : watched ? '추방당하고 서류를 빼앗겼다' : s.met ? '밖에서 소식을 기다린다' : s.paper ? '편지로만 만났다' : '만나지 못했다'],
    ['알게 된 것', s.heard ? '섬의 8호 노인은 누군가의 아버지다' : proof ? '다이애나는 매달 섬으로 돈을 보낸다' : '다이애나는 내가 돌아오지 않기를 바란다'],
  ], [`${out ? '담은 넘었지만 섬은 피하지 못했다.' : '배에 실려 섬으로 간다.'} 다음 장: 지옥섬. 아직 만드는 중이다.`],
  Object.keys(ROUTES), ['call'], [['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume], ['1장부터 다시', () => startFresh('c1')]]);
}
