// 4B장 「도망자」. 가브리엘과 화물열차를 타고 국경으로 간다. 넘을지 돌아갈지가 이 이야기의 한가운데다.
import {
  run, stage, ui, wait, make, clamp, loop, play, hiss, tone, rain, again, flash, alertBy, hurt, mark, clear, calm,
  show, beat, ask, hint, pic, button, keep, report, start, startOver, startFresh, resume,
} from './play-engine.js';

const NIGHT = { tint: 'night' }, DUSK = { tint: 'dusk' }, SUN = { tint: 'sun' };
const ROUTES = { alone: '혼자 섬으로 향했다', pair: '가브리엘과 섬으로 향했다', cross: '국경을 넘었다' };
const route = (r) => { run.path = r; mark('routes', r); };
const trust = () => run.flags.bond ?? 1;
const bond = (n) => { run.flags.bond = clamp(trust() + n, 0, 3); };

/** 누르고 있지 않고 한 번씩 누르는 글쇠를 받는다. 돌려준 함수를 부르면 그만 받는다. */
function keys(map) {
  const f = (e) => { const act = map[e.key]; if (act && !e.repeat) { e.preventDefault(); act(); } };
  addEventListener('keydown', f);
  return () => removeEventListener('keydown', f);
}
/** 칸처럼 테를 두른 캔버스. 가로세로 비율(ratio)을 지키며 무대에 맞춘다. */
function board(ratio, label) {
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

/* ---------- 달리는 열차에 올라타기 ---------- */
const RUNNER = pic('images/play/runner.webp'), CAR = pic('images/play/boxcar.webp');
/** 달려서 열차와 속도를 맞추고, 사다리가 손에 닿을 때 잡는다. 올라타면 참. */
async function hop(fast) {
  await Promise.all([RUNNER, CAR].map((i) => i.decode().catch(() => {})));
  const VW = 640, VH = innerWidth < innerHeight ? 600 : 430;
  const { c, g, end } = board(VW / VH, '화물열차 옆을 달리는 주인공');
  const say = '‘달린다’를 빠르게 눌러 열차와 속도를 맞춰라. 사다리가 노란 띠에 들어오면 잡는다!';
  const msg = hint(say), bar = make('div', 'gauge'), row = make('div', 'opts');
  bar.innerHTML = '<i style="left:0"></i><b></b>';
  const NEED = fast ? 0.62 : 0.5, CARS = run.timed ? 12 : 99, LEN = 590, HAND = 430, REACH = 40 + trust() * 5 - run.wound * 3;
  const FULL = fast ? 780 : 460, miss = { n: 0 };
  let s = 0, off = -560, t = 0, step = 0, fall = 0, passed = 0, won = false, clack = 0;
  const dash = () => { if (fall <= 0) { s = Math.min(1, s + 0.105 - run.wound * 0.006); } };
  // 손에 가장 가까운 사다리까지의 거리
  const gap = () => { const x = ((off - HAND) % LEN + LEN) % LEN; return x > LEN / 2 ? x - LEN : x; };
  const grab = () => {
    if (fall > 0 || won || off < HAND - LEN / 2) return;
    if (Math.abs(gap()) <= REACH && s >= NEED) { won = true; return; }
    miss.n++; fall = 0.9; play('slap'); again(stage, 'shake'); alertBy(5);
    msg.textContent = Math.abs(gap()) > REACH ? '헛손질이다! 사다리가 노란 띠에 왔을 때 잡아라.' : '열차가 너무 빨라 손이 미끄러졌다. 더 달려라!';
    s *= 0.6;
  };
  row.append(button('달린다', dash), button('잡는다', grab));
  ui.replaceChildren(msg, bar, row);
  bar.lastChild.style.left = `${NEED * 100}%`;
  const off1 = keys({ ArrowRight: dash, d: dash, ' ': grab, Enter: grab });
  const FLOOR = VH - 46, carW = LEN - 14, carH = (carW * CAR.naturalHeight) / CAR.naturalWidth;
  await loop((dt) => {
    t += dt; fall = Math.max(0, fall - dt); s = Math.max(0, s - dt * (fast ? 0.46 : 0.36));
    const rel = FULL * (1 - s * 0.78);
    off += rel * dt; step += dt * (5 + s * 9);
    passed = Math.max(0, Math.floor((off - HAND) / LEN) + 1);
    if ((clack -= rel * dt + 160 * dt) <= 0) { clack = 210; hiss({ len: 0.07, vol: 0.4, freq: 420 }); }
    const near = Math.abs(gap()) <= REACH && off > HAND - LEN / 2;
    c.classList.toggle('near', near && s >= NEED);
    bar.firstChild.style.width = `${s * 100}%`;
    const k = c.width / VW, run0 = t * (260 + s * 200);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#8fb0cf'; g.fillRect(0, 0, VW, VH);
    g.fillStyle = '#4d6d8c'; g.beginPath(); g.moveTo(0, VH);
    for (let x = 0; x <= VW; x += 20) g.lineTo(x, VH - 250 - 46 * Math.sin((x + run0 * 0.12) / 97) - 22 * Math.sin((x + run0 * 0.12) / 41));
    g.lineTo(VW, VH); g.fill();
    // 열차는 왼쪽에서 와서 오른쪽으로 앞질러 간다
    for (let x = ((off % LEN) + LEN) % LEN - LEN; x < VW + LEN; x += LEN) {
      const id = Math.round((off - x) / LEN);
      if (id >= 0 && id < CARS + 1) {
        g.drawImage(CAR, x - carW * 0.097, FLOOR - 24 - carH, carW, carH); // 사다리가 x에 온다
      }
    }
    g.fillStyle = '#0c0c0c'; g.fillRect(0, FLOOR - 26, VW, 5);
    g.fillStyle = '#c3cfd8'; g.fillRect(0, FLOOR - 21, VW, VH);
    g.strokeStyle = '#0c0c0c'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 26; i++) { const x = VW - ((run0 + i * 53) % (VW + 90)), y = FLOOR - 10 + ((i * 29) % 52); g.moveTo(x, y); g.lineTo(x + 16 + s * 46, y); }
    g.stroke();
    // 손이 닿는 띠
    g.fillStyle = near ? 'rgb(251 238 107 / .62)' : 'rgb(251 238 107 / .3)'; g.fillRect(HAND - REACH, 0, REACH * 2, FLOOR - 26);
    const H = 214, W = (H * RUNNER.naturalWidth) / RUNNER.naturalHeight;
    g.save(); g.translate(HAND - W * 0.47, FLOOR + 14 - (calm.matches ? 0 : Math.abs(Math.sin(step)) * 10));
    g.rotate(fall > 0 ? 0.32 * Math.sin((fall / 0.9) * Math.PI) : Math.sin(step) * 0.025);
    g.drawImage(RUNNER, -W / 2, -H, W, H); g.restore();
    if (run.timed) { g.font = '400 24px "Black Han Sans", sans-serif'; g.fillStyle = '#0c0c0c'; g.fillText(`남은 칸 ${Math.max(0, CARS - passed)}`, 16, 34); }
    return won || miss.n >= 4 || passed >= CARS;
  });
  off1(); play(won ? 'win' : 'crash'); await wait(350); end();
  return won;
}

/* ---------- 검문 피하기 ---------- */
const HIDE = pic('images/play/hideout.webp'), ME = { img: pic('images/modern/111.webp'), at: [73, 575, 150] }, GAB = { img: pic('images/modern/056.webp'), at: [468, 612, 112] };
const PLACES = ['짚더미', '나무 상자', '술통', '덮개 밑'];
/** 널빤지 틈이 밝아지면 곧 그 자리에 손전등이 들어온다. 가브리엘이 숨은 자리도 비켜야 한다. 끝까지 들키지 않으면 참. */
async function dodge() {
  await Promise.all([HIDE, ME.img, GAB.img].map((i) => i.decode().catch(() => {})));
  const { c, g, end } = board(1.5, '숨을 곳이 네 군데 있는 화물칸');
  const say = '틈이 노랗게 밝아진 자리에 곧 손전등이 들어온다. 가브리엘이 없는 어두운 자리로 옮겨라!';
  const msg = hint(say), row = make('div', 'opts four'), bar = make('div', 'gauge'); bar.innerHTML = '<i style="left:0"></i>';
  const ROUNDS = 7, X = [0.13, 0.36, 0.59, 0.87], mid = 0.74;
  let me = 1, gab = 2, lit = [], phase = 'warn', left = 0, round = 0, caught = 0;
  const go = (i) => { if (phase === 'warn') { me = i; play('swish'); mine(); } };
  const all = PLACES.map((n, i) => { const b = button(n, () => go(i)); row.append(b); return b; });
  const mine = () => all.forEach((b, i) => { b.classList.toggle('on', i === me); b.setAttribute('aria-pressed', i === me); });
  c.onpointerdown = (e) => { const r = c.getBoundingClientRect(); go(clamp(Math.floor(((e.clientX - r.x) / r.width) * 4), 0, 3)); };
  c.style.cursor = 'pointer';
  ui.replaceChildren(msg, bar, row);
  const off = keys({ 1: () => go(0), 2: () => go(1), 3: () => go(2), 4: () => go(3), ArrowLeft: () => go(Math.max(0, me - 1)), ArrowRight: () => go(Math.min(3, me + 1)) });
  const time = () => (2.5 - round * 0.17 - run.wound * 0.07) * (run.timed ? 1 : 2);
  const deal = () => {
    gab = [0, 1, 2, 3].filter((i) => i !== gab)[Math.floor(Math.random() * 3)];
    const rest = [0, 1, 2, 3].filter((i) => i !== gab), safe = rest[Math.floor(Math.random() * 3)];
    lit = rest.filter((i) => i !== safe); phase = 'warn'; left = time();
    const say = `밝아지는 곳: ${lit.map((i) => PLACES[i]).join(', ')}. 가브리엘: ${PLACES[gab]}`;
    c.setAttribute('aria-label', say); document.getElementById('say').textContent = say;
    hiss({ len: 0.08, vol: 0.6, freq: 380 }); hiss({ at: 0.24, len: 0.08, vol: 0.6, freq: 380 });
  };
  const face = ({ img, at: [x, y, w] }, i, dy, edge) => {
    const k = img.naturalWidth / 640, r = c.width * 0.058, cx = X[i] * c.width, cy = c.height * mid + dy;
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fill();
    g.drawImage(img, x * k, y * k, w * k, w * k, cx - r, cy - r, r * 2, r * 2); g.restore();
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = r * 0.12; g.strokeStyle = edge; g.stroke();
  };
  mine(); deal();
  await loop((dt) => {
    left -= dt;
    if (left <= 0 && phase === 'warn') {
      phase = 'lit'; left = 0.75;
      const bad = lit.includes(me) || me === gab;
      if (bad) {
        caught++; alertBy(12); play('slap'); again(stage, 'shake');
        msg.textContent = me === gab ? '가브리엘과 부딪쳐 소리가 났다! 그가 없는 자리로 옮겨라.' : '불빛이 어깨를 스쳤다! 틈이 어두운 자리로 옮겨라.';
      } else { play('tick'); if (caught === 0) msg.textContent = '지나갔다. 다시 발소리가 들린다.'; }
      c.classList.toggle('lit', bad);
      round++;
    } else if (left <= 0) { c.classList.remove('lit'); if (round < ROUNDS && caught < 3) deal(); }
    const W = c.width, H = c.height;
    g.drawImage(HIDE, 0, 0, W, H);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5b7ba0'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    for (const i of lit) {
      const x = X[i] * W;
      if (phase === 'warn') {
        const on = 1 - left / time(); // 가까워질수록 틈이 밝아진다
        g.fillStyle = `rgb(251 238 107 / ${0.45 + 0.5 * clamp(on, 0, 1)})`;
        for (const d of [-0.05, 0, 0.05]) g.fillRect(x + d * W - 3, 0, W * 0.008, H * (0.3 + 0.15 * on));
      } else {
        g.save(); g.beginPath(); g.moveTo(x - W * 0.03, 0); g.lineTo(x + W * 0.03, 0); g.lineTo(x + W * 0.115, H); g.lineTo(x - W * 0.115, H); g.closePath(); g.clip();
        g.drawImage(HIDE, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff08a'; g.fillRect(0, 0, W, H); g.restore();
      }
    }
    const same = me === gab;
    face(GAB, gab, same ? -H * 0.11 : 0, '#fff'); face(ME, me, same ? H * 0.11 : 0, '#fbee6b');
    bar.firstChild.style.width = `${(Math.min(round, ROUNDS) / ROUNDS) * 100}%`;
    return phase === 'lit' && left <= 0 ? false : (round >= ROUNDS || caught >= 3) && left <= 0.1;
  });
  off(); play(caught < 3 ? 'win' : 'crash'); await wait(300); end();
  return caught < 3;
}

/* ---------- 뛰어내릴 곳 고르기 ---------- */
const PLACESBY = [
  ['junction', 'D', DUSK, 0.92, '선로가 여러 갈래로 갈라진다. 바퀴가 요란하게 울리고 자갈이 줄처럼 흘러간다.'],
  ['dark', 'C', NIGHT, 0.6, '굴이 다가온다. 몇 초 뒤면 앞이 캄캄해질 것이다. 벽과의 틈은 한 뼘뿐이다.'],
  ['exit', 'C', SUN, 0.22, '굴을 빠져나왔다. 오르막이 시작되면서 바퀴 소리가 느려진다. 선로 옆은 풀숲이다.'],
];
/** 풍경이 차례로 지나간다. 뛰어내린 곳의 이름을, 끝까지 타면 'yard'를 돌려준다. */
async function leap() {
  const HOLD = run.flags.alarm ? 6.5 : 9;
  for (const [id, k, look, speed, text] of PLACESBY) {
    show(89, k, { from: 'right', ...look });
    let pick = 0, t = 0, clack = 0;
    const msg = hint(text), row = make('div', 'opts'), bar = make('div', 'gauge'), fuse = make('div', 'fuse');
    fuse.innerHTML = '<b></b>'; bar.innerHTML = `<i style="left:0;width:${speed * 100}%"></i><em>열차 속도</em>`;
    row.append(button('뛰어내린다', () => { pick = 1; }), button('더 간다', () => { pick = 2; }));
    ui.replaceChildren(msg, bar, ...(run.timed ? [fuse] : []), row);
    const off = keys({ a: () => { pick = 1; }, b: () => { pick = 2; } });
    await loop((dt) => {
      t += dt;
      if ((clack -= dt) <= 0) { clack = 0.62 - speed * 0.45; hiss({ len: 0.06, vol: 0.45, freq: 420 }); hiss({ at: 0.09, len: 0.05, vol: 0.3, freq: 380 }); }
      if (run.timed) { fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / HOLD, 0, 1)})`; if (!pick && t >= HOLD) pick = 2; }
      return pick > 0 && t > 0.35;
    });
    off(); play(pick === 1 ? 'swish' : 'tick');
    if (pick === 1) return id;
  }
  return 'yard';
}

/* ---------- 장면 ---------- */
export const scenes = {
  async d1() {
    keep('d1'); rain(false);
    await beat(43, 'C', { ...NIGHT, from: 'left', sound: 'steps', tell: '비가 그쳤다. 가브리엘은 이 빈민가를 제 손바닥처럼 알았다. 나는 그의 등만 보고 달렸다.' });
    await beat(43, 'D', { ...NIGHT, from: 'right', sound: 'siren', say: [3], alert: 10 });
    await beat(43, 'E', { ...NIGHT, sound: 'steps', shake: true, tell: '“담벼락을 봐, 형제! 저거 네 얘기 아니야?” 달리던 그가 벽보 한 장을 가리켰다.' });
    await beat(107, 'C', { ...NIGHT, sound: 'beat', tell: '막대 하나에 점 셋. 마야 숫자 8. 그 아래에 전화번호가 적혀 있다. 이런 식으로 나를 부를 사람은 하나뿐이다.' });
    await beat(37, 'B', { ...NIGHT, from: 'left', sound: 'keys', say: [[2, '앨리스?\n나야!']], tell: run.flags.alice
      ? '“살아 있었군요! 전화가 끊긴 그날부터 찾았어요.” 앨리스는 벌써 몇 주째 이 나라에 와 있었다.'
      : '“이사무! 재판 기사를 보고 바로 왔어요.” 앨리스는 벽보를 백 장도 넘게 붙였다고 했다.' });
    const pick = await ask({ text: '동전이 하나뿐이다. 무엇을 물을까?', names: ['아버지의 사고', '다이애나의 근황'], late: 0 });
    run.flags.asked = pick ? 'diana' : 'father';
    await beat(37, 'D', { ...NIGHT, sound: 'beat', tell: pick
      ? '“미술관 소장품을 몰래 팔고 있어요. 당신이 갇혀 있어야 유산도 마음대로 할 수 있고요.” 목소리가 떨렸다.'
      : '“이상해요. 비행기 회사가 승객 명단을 절대 보여 주지 않아요. 잔해를 봤다는 사람도 없고요.”' });
    await beat(37, 'B', { ...NIGHT, from: 'up', sound: 'tick', tell: '“국경으로 가는 철길에 긴 터널이 있어요. 터널을 지나 첫 번째 폐역에서 기다릴게요.” 동전이 떨어지고 전화가 끊겼다.' });
    return 'd2';
  },
  async d2() {
    keep('d2');
    await beat(111, 'A', { ...NIGHT, from: 'left', sound: 'steps', say: [0] });
    await beat(111, 'D', { sound: 'swish', say: [3, 2, 4], tell: '선로는 산을 돌아 해안으로 내려간다. “무거운 쇳덩이는 오르막에서 숨이 차는 법이지.” 가브리엘이 중얼거렸다.' });
    await beat(111, 'C', { ...NIGHT, from: 'right', say: [[1, '열차가 올 때까지\n조금이라도 멀리\n가야 해.']] });
    const pick = await ask({ text: '새벽 열차를 어디서 기다릴까? 해안이 훨씬 가깝다.', names: ['산으로 간다', '해안으로 간다'], late: 0 });
    return pick ? 'd2coast' : 'd2hill';
  },
  async d2hill() {
    await beat(88, 'A', { ...NIGHT, from: 'left', sound: 'siren', say: [0], tell: '굽은 오르막이다. 불빛이 천천히, 아주 천천히 기어 올라온다.' });
    await beat(88, 'B', { ...NIGHT, from: 'right', sound: 'steps', tell: '가브리엘이 먼저 달려 나갔다. “사다리를 잡아, 형제!”' });
    keep('d2jump');
    return 'd2jump';
  },
  async d2jump() {
    if (await hop(false)) {
      await beat(88, 'C', { ...NIGHT, sound: 'thud', shake: true, tell: '쇠사다리가 손바닥에 감겼다. 위에서 가브리엘이 옷깃을 잡아끌었다.' });
    } else {
      hurt();
      await beat(88, 'C', { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '마지막 칸에 매달린 채 침목에 무릎을 찧었다. 손이 풀리려는 순간 가브리엘이 내 손목을 낚아챘다.' });
    }
    await beat(88, 'D', { ...NIGHT, from: 'right', sound: 'thud', say: [1] });
    return 'd3';
  },
  async d2coast() {
    keep('d2coast');
    await beat(77, 'A', { ...NIGHT, from: 'left', sound: 'siren', say: [[0, '해안선으로 화물열차가\n다가온다. 곧은 길이라\n속도를 줄이지 않는다.']] });
    await beat(77, 'B', { ...NIGHT, from: 'right', sound: 'steps', tell: '바람에 몸이 휘청거렸다. 너무 빠르다. 그래도 가브리엘은 벌써 뛰고 있다.' });
    if (await hop(true)) {
      run.flags.early = true;
      await beat(77, 'C', { ...NIGHT, sound: 'thud', shake: true, flash: true, tell: '팔이 빠질 것 같았지만 놓지 않았다. 가브리엘이 고개를 저으며 웃었다. “미친 짓이야, 형제. 덕분에 한 시간은 벌었어.”' });
      return 'd3';
    }
    hurt(); run.flags.late = true;
    await beat(77, 'E', { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '쇠붙이가 손에서 미끄러졌다.' });
    await beat(77, 'F', { ...NIGHT, from: 'up', tell: '열차는 멀어졌다. 앞 칸에 탔던 가브리엘이 되돌아 뛰어내려 나를 일으켰다. “다음 열차는 산에서 타자고.”' });
    await beat(97, 'A', { ...NIGHT, from: 'left', sound: 'swish', say: [[0, '산 쪽으로 방향을 돌렸지만\n어두운 밤이라 길을 잘못 들어...']] });
    await beat(97, 'C', { ...NIGHT, sound: 'thud', tell: '늪이다. 한 발 디딜 때마다 무릎까지 빠진다. 앨리스가 기다리는데 시간만 흘러간다.' });
    await beat(97, 'D', { ...NIGHT, from: 'right', say: [1] });
    await beat(88, 'A', { ...DUSK, from: 'left', sound: 'siren', say: [[0, '동틀 무렵에야 오르막에 닿았다.']], tell: '이번 열차는 걷는 것만큼 느렸다. 무거운 쇳덩이는 오르막에서 숨이 찬다던 말이 떠올랐다.' });
    await beat(88, 'C', { ...DUSK, sound: 'thud', tell: '가브리엘과 나는 나란히 사다리에 매달렸다.' });
    return 'd3';
  },
  // 가브리엘의 고백
  async d3() {
    keep('d3');
    await beat(201, 'A', { from: 'up', sound: 'swish', ...NIGHT, tell: '화물칸 안. 가브리엘은 한참 동안 자기 손만 내려다보았다. “담을 넘으면 말해 주기로 했지.”' });
    if (run.flags.informer) {
      const pick = await ask({ text: '그의 말을 소장에게 적어 내기로 했던 일이 목에 걸린다.', names: ['먼저 털어놓는다', '말하지 않는다'], calmly: true });
      if (pick === 0) {
        run.flags.honest = true; bond(2);
        await beat(61, 'D', { ...NIGHT, sound: 'beat', say: [[3, '알고 있었어,\n형제.']], tell: '“‘아무 일도 없었음.’ 네가 적어 낸 종이를 간수가 비웃더군. 그래서 너한테는 말해도 되겠다 싶었지.”' });
      } else {
        run.flags.hidden = true;
        await beat(89, 'A', { ...NIGHT, sound: 'beat', tell: '입이 떨어지지 않았다. 그는 나를 물끄러미 보다가 고개를 돌렸다.' });
      }
    }
    await beat(201, 'B', { ...DUSK, from: 'left', sound: 'swish', tell: '“지난봄 비행장이었어. 네 아버지가 탈 비행기를 내가 정비했지. 문을 닫은 것도 나야. 좌석은 전부 비어 있었어.”' });
    await beat(23, 'D', { ...NIGHT, sound: 'crash', flash: true, say: [[3, '네 아버지는 그\n비행기에 안 탔어.']], tell: '바퀴 소리가 멀어졌다. 바다에 떨어진 것은 빈 비행기였다. 아버지는 살아 있을지도 모른다.', clue: 'confess' });
    const pick = await ask({ text: '묻고 싶은 것이 한꺼번에 쏟아진다. 무엇부터 물을까?', names: ['누가 데려갔는지', '왜 이제야 말하는지'], calmly: true });
    if (pick === 0) {
      run.flags.runway = true;
      await beat(201, 'B', { ...DUSK, from: 'right', sound: 'beat', tell: `“검은 차였어. 옆에 긴 생머리 여자가 서 있었지. 사람이 끌려가는데 손목시계만 보더군.”${run.clues.includes('lady') ? ' 형사가 말한 “그 부인”이다.' : ''} 다이애나. 그 이름밖에 떠오르지 않았다.` });
    } else {
      run.flags.framed = true; bond(1);
      await beat(201, 'A', { ...NIGHT, from: 'right', sound: 'beat', tell: '“말했지. 경찰에 갔어. 이튿날 내 공구함에서 밀수품이 나오더군. 너랑 똑같아, 형제.” 그가 처음으로 내 눈을 보았다. “네 이름표를 본 날부터 하루도 편히 못 잤어.”' });
    }
    await beat(97, 'B', { ...NIGHT, sound: 'thunder', tell: run.clues.includes('ledger')
      ? '병동 장부의 한 줄이 떠올랐다. “이름 없음. 섬으로 이송, 8호.” 가브리엘의 얼굴이 굳었다. “섬이라면 한 곳뿐이야. 지옥섬.”'
      : '“그 차 문에 찍힌 표시를 형무소에서 다시 봤어. 섬으로 가는 세탁 자루에도 똑같은 게 찍혀 있지. 지옥섬 말이야.”' });
    return 'd4';
  },
  async d4() {
    keep('d4');
    await beat(78, 'A', { ...NIGHT, from: 'right', sound: 'crash', shake: true, alert: 10, tell: '열차가 갑자기 멈춰 섰다. 건널목에 군용 트럭이 서 있다. 검문이다. 지붕 위로 발소리가 올라온다.' });
    if (await dodge()) {
      await beat(78, 'B', { ...NIGHT, from: 'left', sound: 'steps', tell: '“이 칸은 비었다!” 트럭이 멀어지고 바퀴가 다시 구르기 시작했다. 둘 다 한참 동안 숨을 내쉬지 못했다.' });
    } else {
      hurt(); run.flags.alarm = true;
      await beat(100, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [3] });
      await beat(25, 'D', { ...NIGHT, from: 'left', sound: 'slap', shake: true, tell: '가브리엘이 군인을 문밖으로 밀어냈다. 때마침 열차가 움직였다. 하지만 이제 우리가 어디 있는지 모두가 안다.', alert: 15 });
    }
    return 'd5';
  },
  // 어디서 뛰어내릴까
  async d5() {
    keep('d5');
    await beat(89, 'A', { ...DUSK, from: 'left', tell: `가브리엘이 문을 조금 열었다. “언제 뛸지는 네가 정해. 난 네 뒤를 따라 뛸 테니까.”${run.flags.alarm ? ' 뒤에서 추격하는 차의 불빛이 보인다. 오래 고민할 수 없다.' : ''}` });
    const spot = await leap();
    run.flags.spot = spot;
    if (spot === 'exit') {
      await beat(112, 'A', { ...SUN, sound: 'swish', flash: true });
      await beat(112, 'B', { ...SUN, from: 'right', sound: 'thud', tell: '풀숲이 몸을 받아 주었다. 긁힌 데 하나 없다. 뒤이어 가브리엘이 투덜대며 굴러 내려왔다.' });
      await beat(112, 'C', { ...SUN, from: 'left', sound: 'steps', say: [0] });
    } else if (spot === 'junction') {
      hurt();
      await beat(99, 'A', { ...DUSK, sound: 'swish', flash: true, say: [0] });
      await beat(99, 'C', { ...DUSK, sound: 'crash', shake: true, say: [1] });
      await beat(99, 'D', { ...DUSK, from: 'left', say: [3, 4] });
      await beat(99, 'E', { ...DUSK, from: 'right', sound: 'steps', say: [[2, '아무래도 다리를 삔 것 같다.\n막대를 짚고 걷는 수밖에 없다.']], tell: '터널은 아직 멀리 있다. 가브리엘의 어깨에 기대어 캄캄한 굴을 걸어서 지났다.' });
      run.flags.late = true;
    } else if (spot === 'dark') {
      hurt();
      await beat(112, 'A', { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '어깨가 벽에 부딪혔다. 어둠 속에서 위아래를 알 수 없었다.' });
      await beat(112, 'C', { ...SUN, from: 'left', sound: 'steps', tell: '비틀거리며 굴을 빠져나왔다. 조금만 더 기다렸다면 풀숲이었다.' });
    } else {
      await beat(100, 'A', { ...SUN, from: 'left', say: [[0, '망설이는 사이 까무룩 잠이 들었다.']] });
      await beat(100, 'C', { ...SUN, from: 'right', sound: 'crash', shake: true, say: [1] });
      await beat(100, 'D', { ...SUN, sound: 'siren', say: [3], alert: 20 });
      await beat(100, 'E', { ...SUN, from: 'up', sound: 'steps', shake: true, say: [[2, '종점까지 와 버렸다.']] });
      hurt(); run.flags.late = true;
      await beat(78, 'D', { ...SUN, from: 'right', say: [1, 2], tell: '큰길은 막혔다. 철조망에 팔을 긁히며 산길로 한나절을 되돌아 걸었다.' });
    }
    return 'd6';
  },
  async d6() {
    keep('d6');
    const { late, early, alice, doll, asked } = run.flags;
    await beat(202, 'A', { ...SUN, from: 'up', sound: 'swish', tell: late
      ? '해가 높이 떴다. 앨리스는 아직 거기 있었다. “해가 질 때까지는 기다리려고 했어요.” 발밑에 다 식은 커피가 두 잔 놓여 있다.'
      : early ? '아직 이슬이 마르지 않았다. 앨리스는 막 도착해 가방을 내려놓던 참이었다.' : '풀이 무성한 승강장에 앨리스가 서 있었다. 나를 보고 두 손으로 입을 가렸다.' });
    await beat(202, 'B', { ...SUN, from: 'right', sound: 'swish', tell: alice
      ? '“승객 명단을 겨우 구했어요. 아버님 이름 옆에만 탑승 표시가 없어요.” 가브리엘의 말이 맞았다.'
      : `가브리엘의 이야기를 듣고 앨리스의 얼굴이 하얘졌다. “${asked === 'father' ? '그래서 명단을 숨긴 거군요.' : '그래서 다이애나가 장례를 그렇게 서둘렀군요.'}”` });
    if (doll) await beat(202, 'B', { ...SUN, from: 'left', sound: 'beat', tell: '흙인형 속에서 나던 소리와 발바닥의 8을 이야기했다. 앨리스가 안경을 고쳐 썼다. “아버님이 새긴 거예요. 누군가 읽어 주기를 바라면서.”' });
    await beat(112, 'D', { ...SUN, from: 'right', tell: '“새 여권이에요. 저 산만 넘으면 국경이고, 지키는 사람이 바뀌는 오늘 저녁뿐이에요.” 앨리스가 내 손에 작은 수첩을 쥐여 주었다.' });
    return 'd7';
  },
  // 한가운데 선택
  async d7() {
    keep('d7');
    await beat(95, 'D', { ...DUSK, sound: 'beat', say: [[3, '넘으면\n나는 자유다.'], [2, '하지만\n아버지는\n섬에 있다.']] });
    const pick = await ask({ text: '저 산을 넘으면 다시는 돌아오지 못한다. 이름도, 아버지도 여기 두고 가야 한다.', names: ['국경을 넘는다', '섬으로 돌아간다'], calmly: true });
    return pick ? 'd8' : 'd7end';
  },
  async d8() {
    keep('d8');
    const { hidden } = run.flags;
    await beat(111, 'D', { sound: 'thud', say: [3, 2, 4], tell: '“사흘에 한 번, 해안에서 세탁선이 섬으로 가. 자루는 아무도 열어 보지 않지. 냄새가 지독하거든.” 가브리엘이 지도의 바다를 짚었다.' });
    await beat(56, 'E', { ...DUSK, from: 'right', say: [[1, '둘이면\n눈에 띄어.']], tell: hidden
      ? '그가 잠깐 뜸을 들였다. “소장 책상에서 네 이름이 적힌 보고서를 봤어. 언젠가 네 입으로 말해 주면 좋겠군.” 그래도 그는 떠나지 않았다.'
      : '“하지만 네가 가자고 하면 간다. 그날 비행기 문을 닫은 건 나니까.”' });
    const pick = await ask({ text: '앨리스도 혼자서는 위험하다. 가브리엘에게 뭐라고 할까?', names: ['앨리스를 지켜 달라고 한다', '함께 가자고 한다'], calmly: true });
    route(pick ? 'pair' : 'alone');
    run.flags.pair = pick === 1; run.ally = pick === 1;
    if (pick) await beat(23, 'C', { ...DUSK, from: 'left', sound: 'slap', tell: '가브리엘이 내 어깨를 쳤다. “그 말을 기다렸어, 형제.” 앨리스는 혼자 미술관으로 돌아가 다이애나를 지켜보기로 했다.' });
    else await beat(202, 'B', { ...DUSK, from: 'left', tell: '“반드시 데리고 나와.” 가브리엘은 앨리스와 함께 남기로 했다. 바깥에서 배를 구해 줄 사람이 생긴 셈이다.' });
    await beat(95, 'A', { ...NIGHT, from: 'left', sound: 'swish', tell: '이틀 뒤 밤, 해안. 멀리 등대 불빛이 섬의 절벽을 훑고 지나간다.' });
    await beat(203, 'B', { ...DUSK, from: 'up', sound: 'thunder', tell: `세탁 자루 사이에 몸을 묻었다.${pick ? ' 옆 자루 속에서 가브리엘이 낮게 기침했다.' : ''} 모두가 빠져나오려는 섬으로, 나는 내 발로 들어간다.` });
    return ending();
  },
  // 엔딩 4
  async d7end() {
    route('cross'); mark('routes', 'end4');
    await beat(112, 'C', { ...DUSK, from: 'left', sound: 'steps', tell: '아무도 말하지 않았다. 앨리스가 앞서 걷고 가브리엘이 뒤를 지켰다. 국경 표지석은 생각보다 작았다.' });
    await beat(95, 'C', { ...DUSK, from: 'right', sound: 'swish', tell: '돌아보니 수평선 끝에 검은 점 하나가 떠 있었다. 섬이다. 나는 끝내 소리 내어 부르지 못했다.' });
    await wait(300);
    await beat(203, 'A', { ...SUN, from: 'up', sound: 'swish', tell: '몇 해가 흘렀다. 다른 이름으로 밀림의 유적을 파며 산다. 어느 아침, 붓끝에서 돌 하나가 드러났다. 막대 하나에 점 셋.' });
    await beat(203, 'A', { ...DUSK, from: 'slam', sound: 'beat', tell: '아버지가 가장 좋아하던 숫자. 손이 멈췄다. 누군가 지금도 어느 벽을 두드리며, 이 숫자를 세고 있을까.' });
    tone({ len: 1.6, vol: 0.16, from: 196, type: 'triangle' });
    return report('이름 없는 발굴자', [
      ['엔딩', '7개 가운데 네 번째'],
      ['가브리엘', '국경 너머에서 비행기를 고친다'],
      ['앨리스', '해마다 여름이면 편지를 보낸다'],
      ['아버지', '섬에 남았다'],
    ], ['자유를 얻었다. 하지만 이야기는 아직 섬에 남아 있다. 마지막 갈림길로 돌아가면 다른 길을 고를 수 있다.'],
    Object.keys(ROUTES), ['confess'], [['마지막 갈림길로', resume], ['4장을 다시 한다', startOver], ['1장부터 다시', () => startFresh('c1')]]);
  },
};

const SPOT = { exit: '터널을 나오자마자', junction: '갈라지는 선로에서', dark: '어두운 터널 안에서', yard: '종점까지 타고 갔다' };
const BOND = ['서먹하다', '이름을 아는 사이', '믿을 만한 사이', '형제'];
/** 4B장을 마친 화면 */
function ending() {
  const { spot, runway, pair } = run.flags;
  return report('돌아가는 길', [
    ['뛰어내린 곳', SPOT[spot]],
    ['가브리엘', `${BOND[trust()]}. ${pair ? '함께 섬으로 간다' : '앨리스 곁에 남았다'}`],
    ['알게 된 것', runway ? '아버지가 끌려갈 때 긴 생머리 여자가 있었다' : '가브리엘도 진실을 말하려다 누명을 썼다'],
  ], ['다음 장: 지옥섬. 아직 만드는 중이다.'],
  Object.keys(ROUTES), ['confess'], [['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume], ['1장부터 다시', () => startFresh('c1')]]);
}
