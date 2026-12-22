// 3장 「폭동의 밤」. 어디로 가든 비 내리는 담 앞에 선다. 어떤 몸으로, 누구와, 무엇을 알고 서는지가 다르다.
import {
  run, stage, ui, shot, wait, make, clamp, loop, play, hiss, rain, again, flash, alertBy, hurt, mark, clear,
  show, speak, beat, ask, choose, hint, pic, keep, report, start, startOver, startFresh, resume,
} from './play-engine.js';

/* ---------- 미니게임 ---------- */
/** 눈금이 노란 칸에 왔을 때 눌러 죄수복을 던진다. */
async function throwShirt() {
  show(46, 'E', { from: 'up', tint: 'night' });
  const g = make('div', 'gauge'), b = make('button', 'act', '던진다');
  g.innerHTML = '<i></i><b></b>';
  const msg = hint('젖은 죄수복을 담 위로 던져라! 눈금이 노란 칸에 왔을 때 누른다.');
  ui.replaceChildren(msg, g, b);
  let t = 0, hit = false, mid = 0.7, w = 0.2 - run.wound * 0.02, shotAt = -1;
  const toss = () => { shotAt = pos(); };
  const pos = () => 0.5 - 0.5 * Math.cos(t * 2.7);
  b.onpointerdown = (e) => { e.preventDefault(); toss(); };
  const key = (e) => { if ([' ', 'Enter'].includes(e.key) && !e.repeat) { e.preventDefault(); toss(); } };
  addEventListener('keydown', key);
  await loop((dt) => {
    t += dt;
    if (shotAt >= 0) {
      if (Math.abs(shotAt - mid) <= w / 2 + 0.01) hit = true;
      else {
        alertBy(6); play('slap'); again(stage, 'shake');
        msg.textContent = shotAt < mid ? '힘이 모자라 옷이 미끄러졌다. 다시!' : '너무 세게 던졌다. 다시!';
        w = Math.min(0.32, w + 0.05); mid = 0.45 + Math.random() * 0.35;
      }
      shotAt = -1;
    }
    Object.assign(g.firstChild.style, { left: `${(mid - w / 2) * 100}%`, width: `${w * 100}%` });
    g.lastChild.style.left = `${pos() * 100}%`;
    return hit;
  });
  removeEventListener('keydown', key);
}

const WALL = pic('images/play/wall.webp'), MAN = pic('images/play/climber.webp');

/** 누르고 있으면 오르고 떼면 멈춘다. 서치라이트 안에서 움직이면 들킨다.
 *  경계도가 가득 차면 멈춘 높이를 돌려주고, 끝까지 오르면 0을 돌려준다. */
async function climb(from) {
  await Promise.all([WALL.decode(), MAN.decode()].map((x) => x.catch(() => {})));
  clear();
  const c = make('canvas', 'climb'), g = c.getContext('2d');
  c.setAttribute('aria-label', '담을 오르는 주인공과 서치라이트');
  stage.append(c);
  const msg = hint('누르고 있으면 오른다. 불빛이 지나갈 땐 손을 떼고 숨을 죽여라!');
  const b = make('button', 'act', '오른다');
  ui.replaceChildren(msg, b);

  const VW = 640, TALL = 1900, WALLH = 960, EDGE = 160; // 담 그림의 너비를 640으로 본다
  const X = 320, TOP = EDGE + 50; // 뻗은 손이 여기 닿으면 성공
  let y = from || TALL - 330, hold = false, move = 0, stun = 0, t = 0, cam = 0, step = 0;
  let lx = -160, dir = 1, rest = 0.6, ly = 0, moving = 0;
  const down = (e) => { e.preventDefault(); hold = true; b.classList.add('on'); };
  const up = () => { hold = false; b.classList.remove('on'); };
  const kd = (e) => { if ([' ', 'ArrowUp', 'Enter'].includes(e.key)) down(e); };
  const ku = (e) => { if ([' ', 'ArrowUp', 'Enter'].includes(e.key)) up(); };
  c.onpointerdown = down; b.onpointerdown = down; c.oncontextmenu = b.oncontextmenu = (e) => e.preventDefault();
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  const wall = () => {
    g.drawImage(WALL, 0, 0, VW, WALLH);
    // 아래로는 벽돌 부분만 뒤집어 이어 붙인다
    const s = WALL.naturalWidth / VW, cut = 300, h = WALLH - cut;
    for (let i = 0, top = WALLH; top < TALL + 200; i++, top += h) {
      g.save();
      if (i % 2 === 0) { g.translate(0, top + h); g.scale(1, -1); } else g.translate(0, top);
      g.drawImage(WALL, 0, cut * s, VW * s, h * s, 0, 0, VW, h + 0.5);
      g.restore();
    }
  };
  const man = () => {
    // 던져 걸친 죄수복
    g.fillStyle = '#d8d8d8'; g.strokeStyle = '#0c0c0c'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(X - 16, EDGE - 4); g.lineTo(X + 16, EDGE - 4);
    for (let q = EDGE; q < y + 170; q += 40) g.lineTo(X + 14 + 5 * Math.sin(q / 31), q + 40);
    for (let q = y + 200; q > EDGE; q -= 40) g.lineTo(X - 14 + 5 * Math.sin(q / 27), q - 40);
    g.closePath(); g.fill(); g.stroke();
    const H = 330, W = (H * MAN.naturalWidth) / MAN.naturalHeight;
    g.save(); g.translate(X, y + (stun > 0 ? Math.sin(t * 60) * 4 : 0));
    if (Math.floor(step / 62) % 2) g.scale(-1, 1);
    g.drawImage(MAN, -W / 2, 0, W, H);
    g.restore();
  };

  const left = await loop((dt) => {
    // 화면 크기에 맞춰 세로로 긴 칸을 만든다
    const H = stage.clientHeight - 26, W = Math.min(stage.clientWidth - 34, H * 0.95), dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.width = `${W}px`; c.style.height = `${H}px`;
    }
    const k = Math.max(c.width / VW, c.height / 860), vh = c.height / k, vw = c.width / k;

    t += dt; stun = Math.max(0, stun - dt);
    alertBy(dt * 0.7);
    const go = hold && stun === 0;
    const pace = 108 - run.wound * 10;
    if (go) { y -= pace * dt; step += pace * dt; move += dt; if (move > 0.45) { move = 0; hiss({ len: 0.07, vol: 0.3, freq: 700 }); } }
    moving = go ? 0.12 : Math.max(0, moving - dt); // 손을 떼고 멎기까지의 짧은 여유
    y = Math.min(y, TALL - 330);

    // 서치라이트: 좌우로 훑고 끝에서 잠깐 쉰다. 경계도가 높을수록 빠르다.
    const fast = 250 + run.alert * 1.6;
    if (rest > 0) rest -= dt;
    else {
      lx += dir * fast * dt;
      if (lx < -170 || lx > VW + 170) { dir *= -1; lx = clamp(lx, -170, VW + 170); rest = 0.35 + Math.random() * 1.1; }
    }
    ly = y + 130 + Math.sin(t * 1.3) * 45;
    const gap = Math.abs(lx - X), lit = gap < 125;
    const near = !lit && gap < 330 && Math.sign(X - lx) === dir && rest <= 0;
    c.classList.toggle('near', near); c.classList.toggle('lit', lit);
    if (lit && go && stun === 0 && moving > 0) {
      run.caught++; alertBy(18); stun = 1.1; y = Math.min(TALL - 330, y + 120); up();
      play('siren'); flash(true); again(stage, 'shake');
      msg.textContent = '들켰다! 불빛 안에서는 움직이지 마라.';
    }

    cam += (clamp(y - vh * 0.38, 0, TALL - vh) - cam) * (cam ? Math.min(1, dt * 5) : 1);
    g.setTransform(k, 0, 0, k, -((VW - vw) / 2) * k, -cam * k);
    wall(); man();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6488b4'; g.fillRect(0, cam, VW, vh);
    g.globalCompositeOperation = 'source-over';
    // 빛이 닿은 곳만 다시 그린다
    const spot = () => { g.beginPath(); g.ellipse(lx, ly, 150, 200, 0.12, 0, 7); };
    g.save(); spot(); g.clip(); wall(); man();
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff08a'; g.fillRect(lx - 200, ly - 260, 400, 520);
    g.restore();
    g.fillStyle = 'rgb(251 238 107 / .16)';
    g.beginPath(); g.moveTo(VW + 60, cam - 500); g.lineTo(lx - 145, ly - 40); g.lineTo(lx + 145, ly + 70); g.closePath(); g.fill();
    return y <= TOP ? 'over' : run.alert >= 100 ? 'shot' : false;
  });
  removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up);
  removeEventListener('keydown', kd); removeEventListener('keyup', ku);
  c.remove();
  return left === 'over' ? 0 : y;
}

/** 두 단추를 번갈아 눌러 창살을 자른다. 순찰이 다가오면 멈춰야 한다. */
async function saw() {
  show(56, 'C', { from: 'left', tint: 'dusk' });
  await speak(56, [0]);
  const g = make('div', 'gauge'), row = make('div', 'opts');
  g.innerHTML = '<i style="left:0"></i>';
  const L = make('button', 'act', '민다'), R = make('button', 'act', '당긴다');
  row.append(L, R);
  const say = '두 단추를 번갈아 눌러 창살을 잘라라. 발소리가 가까워지면 멈춘다!';
  const msg = hint(say);
  ui.replaceChildren(msg, g, row);
  let v = 0, side = 0, t = 0, near = 0, quiet = 3, foot = 0;
  const light = () => { L.classList.toggle('dim', side !== 0); R.classList.toggle('dim', side !== 1); };
  const rub = (k) => {
    if (near > 0 && near < 1.7) { // 간수가 문 앞에 있다
      play('siren'); alertBy(14); again(stage, 'shake'); near = 1.7;
      msg.textContent = '소리를 들은 것 같다! 멈춰라.';
      v = Math.max(0, v - 0.08);
      if (run.alert >= 100) { hurt(); run.alert = 60; alertBy(0); msg.textContent = '간수의 곤봉이 날아왔다. 그래도 창살은 들키지 않았다.'; }
      return;
    }
    if (k !== side) return;
    side = 1 - side; v += 0.036 - run.wound * 0.003; light();
    hiss({ len: 0.12, vol: 0.4, freq: k ? 3200 : 2500, type: 'bandpass' });
  };
  L.onpointerdown = (e) => { e.preventDefault(); rub(0); };
  R.onpointerdown = (e) => { e.preventDefault(); rub(1); };
  const key = (e) => { const k = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (k !== undefined && !e.repeat) { e.preventDefault(); rub(k); } };
  addEventListener('keydown', key);
  light();
  await loop((dt) => {
    t += dt;
    if (near > 0) {
      near -= dt; foot -= dt;
      if (foot <= 0) { foot = 0.42; hiss({ len: 0.08, vol: near < 1.7 ? 0.8 : 0.35, freq: 380 }); }
      if (near <= 0) { quiet = 2.4 + Math.random() * 2.4; msg.textContent = say; }
    } else if ((quiet -= dt) <= 0) { near = 2.8; foot = 0; msg.textContent = '발소리다… 멈춰라!'; }
    g.classList.toggle('near', near > 0);
    g.firstChild.style.width = `${Math.min(1, v) * 100}%`;
    return v >= 1;
  });
  removeEventListener('keydown', key);
  play('keys');
}

/** 빠르게 눌러 동료를 끌어올린다. */
async function pull() {
  show(27, 'D', { from: 'right', tint: 'night' });
  await speak(27, [2]);
  const g = make('div', 'gauge'), b = make('button', 'act', '당긴다');
  g.innerHTML = '<i style="left:0"></i>';
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  ui.replaceChildren(hint('가브리엘의 손을 잡았다. 빠르게 눌러 끌어올려라!'), g, b);
  if (run.timed) ui.insertBefore(fuse, b);
  let v = 0.2 + 0.05 * (run.flags.bond ?? 1), t = 0; // 서로 믿는 만큼 손을 단단히 잡는다
  const tug = () => { v += 0.085 - run.wound * 0.008; play('thud'); };
  b.onpointerdown = (e) => { e.preventDefault(); tug(); };
  const key = (e) => { if ([' ', 'Enter'].includes(e.key) && !e.repeat) { e.preventDefault(); tug(); } };
  addEventListener('keydown', key);
  await loop((dt) => {
    t += dt; v = Math.max(0, v - dt * 0.2);
    fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / 9, 0, 1)})`;
    g.firstChild.style.width = `${Math.min(1, v) * 100}%`;
    shot.el.style.transform = `rotate(${(v - 0.5) * 3}deg)`;
    return v >= 1 || (run.timed && t >= 9);
  });
  removeEventListener('keydown', key);
  return v >= 1;
}

/* ---------- 장면. 다음 장면의 이름을 돌려준다 ---------- */
const NIGHT = { tint: 'night' }, RIOT = { tint: 'riot' }, DUSK = { tint: 'dusk' };
const ROUTES = { wall: '곧장 담으로', ward: '총에 스쳐 병동으로', killer: '머물러 청부업자와 맞섰다' };
const route = (r) => { run.path = r; mark('routes', r); };
/** 2장에서 있었던 일에 따라 가브리엘을 달리 만난다. */
const meet = () => {
  const { turned, cblock, informer } = run.flags;
  if (informer) return '가브리엘이 C호동까지 뛰어 올라왔다. 내가 그의 말을 소장에게 적어 내기로 한 것을 그는 모른다. 얼굴을 똑바로 볼 수가 없다.';
  if (cblock) return '가브리엘이 C호동까지 뛰어 올라와 나를 찾고 있었다. “편한 침대는 끝이야, 형제.”';
  if (turned) return '가브리엘. 제비 뽑던 날 돌아섰던 나를, 그는 그래도 “형제”라고 불렀다.';
  return '가브리엘. 이 감방에서 나를 “형제”라고 부르는 단 한 사람이다.';
};
export const scenes = {
  async s28() {
    keep('s28'); rain(false);
    await beat(28, 'A', { ...RIOT, sound: 'crash', sound2: 'siren', shake: true, flash: true, say: [0], alert: 10 });
    await beat(28, 'B', { ...RIOT, from: 'left', sound: 'keys', tell: '누군가 간수의 열쇠를 빼앗았다. 감방 문이 차례로 열린다.' });
    await beat(28, 'C', { ...RIOT, from: 'right', say: [1], tell: meet() });
    await beat(28, 'D', { ...RIOT, sound: 'thud', say: [2] });
    const out = run.flags.cblock
      ? await ask({ text: 'C호동 문도 열렸다. 가브리엘과 함께 뛰쳐나갈 것인가, 이대로 머무를 것인가?', names: ['뛰쳐나간다', '머무른다'], late: 1 })
      : await choose(28, 3, 1);
    return out ? 's61' : 's20';
  },
  async s20() {
    keep('s20');
    await beat(20, 'A', { ...RIOT, from: 'left', sound: 'steps', say: [0], alert: 5 });
    await beat(20, 'B', { ...RIOT, from: 'right', sound: 'steps' });
    await beat(20, 'D', { ...RIOT, sound2: 'siren', tell: '오른쪽에서 군홧발 소리가 울린다. 왼쪽 복도에서는 빗소리만 들린다.' });
    return (await choose(20, 1, 0)) ? 's45' : 's19';
  },
  async s45() {
    keep('s45'); rain(true);
    await beat(45, 'A', { ...NIGHT, sound: 'thunder', flash: true, say: [0] });
    await beat(45, 'B', { ...NIGHT, from: 'right', sound: 'steps', say: [1] });
    if (!(await choose(45, 2, 0, [[45, 'C'], [45, 'D']]))) return 's19';
    route('wall');
    return 's23';
  },
  // 정문 쪽으로 갔다: 총에 스치고 병동으로
  async s19() {
    route('ward'); rain(true);
    await beat(19, 'A', { ...NIGHT, from: 'left', sound: 'steps', say: [0] });
    await beat(19, 'B', { ...NIGHT, from: 'right', sound: 'steps', say: [1] });
    await beat(19, 'C', { ...NIGHT, sound: 'gun', flash: true, shake: true });
    hurt();
    await beat(19, 'D', { tint: 'blood', sound: 'thud', flash: 'red', shake: true, say: [2] });
    await beat(19, 'E', { ...NIGHT, from: 'up', sound: 'thunder', say: [[3, '총알은 어깨를 스쳤다.\n빗물 속에서 의식이\n멀어져 갔다.']] });
    return 's48';
  },
  // 머물렀다: 나를 노리는 자를 가려낸다
  async s61() {
    route('killer'); rain(false);
    await beat(61, 'A', { sound2: 'siren', say: [[0, '폭동은 몇 시간 만에 진압되었다.\n끼지 않은 난 무사했지만...']], alert: 15 });
    await beat(61, 'C', { from: 'right', say: [1] });
    await beat(61, 'D', { sound: 'thud', say: [[3, '형제! 너의 목숨을\n노리는 놈이 있어.\n']], tell: '“얼굴은 못 봤어. 턱수염이 까칠하더라는 말만 들었지.”' });
    return 's42';
  },
  async s42() {
    keep('s42');
    await beat(42, 'A', { from: 'left', say: [0] });
    await beat(42, 'B', { say: [1] });
    await beat(42, 'D', { from: 'right', say: [2] });
    return (await choose(42, 3, 0, [[42, 'X'], [42, 'Y']], ['마른 남자', '덩치 큰 남자'])) ? 's44' : 's26';
  },
  async s44() {
    await beat(44, 'A', { from: 'left', say: [0] });
    await beat(44, 'B', { sound: 'beat' });
    await beat(44, 'C', { sound: 'slap', flash: true, shake: true, say: [1] });
    await beat(44, 'D', { sound: 'crash', shake: true });
    await beat(44, 'E', { from: 'right', say: [[2, '쓰러진 그의 품에서\n사진 한 장이 떨어졌다.']], tell: '내 얼굴이다. 뒷면에는 미술관 주소와 “여름이 가기 전에”라는 글씨. 누가 이걸 보냈을까?' + (run.clues.includes('lady') ? ' 형사가 말한 “그 부인”이 떠올랐다.' : ''), clue: 'photo' });
    await beat(29, 'B', { ...DUSK, tell: '팔을 조금 베였다. 간수는 투덜대며 나를 병동으로 데려갔다.' });
    return 's48';
  },
  async s26() {
    await beat(26, 'A', { from: 'left', say: [0] });
    await beat(26, 'B', { sound: 'beat', say: [1] });
    await beat(26, 'D', { sound: 'slap', flash: true, shake: true });
    hurt();
    await beat(26, 'E', { tint: 'blood', sound: 'thud', say: [2] });
    await beat(26, 'F', { sound: 'crash', from: 'up', say: [3] });
    return 's48';
  },
  async s48() {
    keep('s48'); rain(false);
    await beat(48, 'A', { ...DUSK, from: 'up', say: [[0, '눈을 뜨니 형무소 안의 병동이었다.\n침대는 모두 죄수들로\n차 있었다.']] });
    await beat(29, 'A', { ...DUSK, from: 'left', tell: '의사가 이송 장부를 펼쳤다. 내 이름 위, 오래된 줄에 이렇게 적혀 있다. “이름 없음. 섬으로 이송, 8호.”', clue: 'ledger' });
    await beat(48, 'B', { ...DUSK, sound: 'beat', say: [1] });
    await beat(48, 'E', { ...DUSK, from: 'right', sound: 'keys', say: [2] });
    return 's56';
  },
  async s56() {
    await beat(56, 'A', { ...DUSK, from: 'left', tell: '밤. 모두 잠들기를 기다렸다.' });
    await beat(56, 'B', { ...DUSK, from: 'right', sound: 'steps' });
    await saw();
    await beat(56, 'D', { ...DUSK, sound: 'crash', shake: true });
    await beat(56, 'E', { ...DUSK, from: 'right', say: [1], tell: '가브리엘이었다. “찾느라 온 병동을 뒤졌다고, 형제.”' });
    return 's23';
  },
  // 어느 길로 와도 결국 이 담 앞에 선다
  async s23() {
    rain(true);
    await beat(23, 'A', { ...NIGHT, from: 'left', sound: 'steps', say: [0] });
    await beat(23, 'B', { ...NIGHT, from: 'up', sound: 'thunder', flash: true });
    await beat(23, 'C', { ...NIGHT, from: 'right', say: [2, 1] });
    await beat(23, 'D', { ...NIGHT, sound: 'thud', say: [3] });
    return 's46';
  },
  async s46() {
    keep('s46'); rain(true);
    await beat(46, 'A', { ...NIGHT, from: 'left', sound: 'thud' });
    await beat(46, 'B', { ...NIGHT, from: 'up' });
    await beat(46, 'C', { ...NIGHT, say: [0] });
    await beat(46, 'D', { ...NIGHT, from: 'right', say: [1] });
    await beat(46, 'E', { ...NIGHT, sound: 'thunder', flash: true, tell: '발밑의 가브리엘은 이미 떨고 있다. 비에 젖은 죄수복이 벽에 착 달라붙는다.' });
    return (await choose(46, 2, 1)) ? 's40' : 's27';
  },
  async s40() {
    await beat(40, 'A', { ...NIGHT, from: 'up', say: [0] });
    await beat(40, 'B', { ...NIGHT, sound: 'swish' });
    await beat(40, 'C', { ...NIGHT, sound: 'thud', shake: true, say: [1] });
    await beat(40, 'D', { ...NIGHT, from: 'right', say: [2, 3] });
    hurt();
    await beat(40, 'E', { ...NIGHT, sound: 'crash', shake: true, alert: 15 });
    await beat(40, 'F', { ...NIGHT, sound: 'gun', flash: true, say: [[4, '총알이 벽을 때렸다!']], tell: '불러온 죄수는 달아났다. 이제 젖은 옷을 던져 보는 수밖에 없다.' });
    return 's27';
  },
  async s27() {
    keep('s27'); rain(true);
    await throwShirt();
    await beat(27, 'A', { ...NIGHT, sound: 'slap', shake: true, say: [0] });
    await beat(27, 'B', { ...NIGHT, from: 'up' });
    let high = await climb();
    if (high) { // 처음 들키면 스치고 이어서 오른다
      hurt();
      await beat(19, 'C', { ...NIGHT, sound: 'gun', flash: true, shake: true, tell: '총알이 옆구리를 스쳤다. 손을 놓을 수는 없다. 거의 다 왔다!' });
      run.alert = 55; alertBy(0);
      high = await climb(high);
    }
    if (high) return 's27b';
    await beat(27, 'C', { ...NIGHT, sound: 'slap', shake: true, say: [1] });
    if (!(await pull())) return 's27b';
    await beat(27, 'E', { ...NIGHT, from: 'left', sound: 'thud', sound2: 'thunder', flash: true });
    return 's43';
  },
  // 가브리엘이 시간을 벌어 준다
  async s27b() {
    run.ally = false;
    await beat(23, 'D', { ...NIGHT, sound: 'siren', shake: true, say: [[3, '먼저 가, 형제!\n내가 시간을 벌지!']], tell: '가브리엘이 불빛 속으로 뛰어들었다. 간수들의 고함이 모두 그쪽으로 몰려갔다.' });
    await beat(27, 'E', { ...NIGHT, from: 'left', sound: 'thud', sound2: 'thunder', flash: true });
    return 's43';
  },
  async s43() {
    rain(true);
    await beat(43, 'A', { ...NIGHT, from: 'left', say: [[0, '담 너머는 미로 같은 빈민가였다.\n날이 밝으면 끝장이다.']] });
    if (run.ally) await beat(43, 'B', { ...NIGHT, say: [1], tell: '어둠 속에서 목소리가 들렸다. “이쪽이야, 형제. 새벽에 화물열차가 지나가. 그 전에 네 아버지 얘기를 해 줘야겠어.”' });
    else await beat(43, 'D', { ...NIGHT, from: 'right', sound: 'siren', say: [3], tell: '사이렌이 골목 끝까지 따라왔다. 담 안쪽에서는 아직도 가브리엘의 이름을 부르는 고함이 들린다.' });
    // 장이 끝날 때마다 상처가 하나씩 아문다. 4A장은 아직 만들지 않았다
    const next = () => { run.wound = Math.max(0, run.wound - 1); return start('d1'); };
    return report(run.ally ? '둘이 넘었다' : '혼자 넘었다', [
      ['가브리엘', run.ally ? '함께 담을 넘었다' : '나를 보내고 남았다'],
      ['지나온 길', ROUTES[run.path]],
    ], [run.ally ? '다음 장: 도망자. 가브리엘은 아버지의 비행기에 대해 무언가를 알고 있다.' : '다음 장: 여덟 밤. 혼자서는 멀리 갈 수 없었다. 이 길의 다음 장은 아직 만드는 중이다.'],
    Object.keys(ROUTES), ['photo', 'ledger'], [...(run.ally ? [['4장으로 이어간다', next]] : []), ['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume], ['1장부터 다시', () => startFresh('c1')]]);
  },
};
