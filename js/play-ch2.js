// 2장 「우리 속」. 마흔 명이 갇힌 방에서 누구 곁에 서는지를 정한다. 가브리엘과의 인연이 여기서 시작된다.
import {
  run, stage, ui, shot, wait, make, clamp, loop, play, hiss, rain, again, flash, alertBy, hurt, drawWound, mark, clear, calm,
  show, beat, ask, hint, pic, button, keep, report, start, startOver, resume,
} from './play-engine.js';

const DUSK = { tint: 'dusk' }, RIOT = { tint: 'riot' }, OFFICE = { tint: 'lamp' };
const ROUTES = { swap: '제비를 바꿔치기했다', stand: '두목에게 맞섰다', silent: '나서지 않았다' };
const route = (r) => { run.path = r; mark('routes', r); };
const bond = (n) => { run.flags.bond = clamp((run.flags.bond ?? 0) + n, 0, 3); };
/** 빵을 나누지 않았다면 아직 이름을 모른다. */
const him = () => (run.flags.bread ? '가브리엘' : '옆자리 사내');

/* ---------- 감방 뒤지기 ---------- */
/** 잠든 감방에서 흰 제비를 만들 재료를 찾는다. 찾는 차례가 있다: 쇳조각 → 매트리스 속 밀짚 → 길이.
 *  만든 제비를 돌려준다: 'good', 길이가 틀리면 'bad', 그만두면 ''. */
async function search() {
  show(17, 'A', { from: 'up', tint: 'dusk' });
  const START = '모두 잠들었다. 흰 제비를 만들 만한 것을 찾아라. 의심 가는 곳을 누른다.';
  const msg = hint(START), bag = make('p', 'bag', '손에 든 것: 없음');
  let iron = false, size = false, straw = false, stop = false, busy = false;
  const spots = [
    ['위 침대', 128, 152, () => {
      if (!iron) return '매트리스 속에서 밀짚이 바스락거린다. 하지만 겉이 단단히 꿰매져 있어 손으로는 뜯을 수 없다.';
      straw = true; play('swish');
      return '쇳조각으로 실밥을 끊고 밀짚을 한 가닥 뽑았다. 두목이 쓰는 제비와 같은 밀짚이다. 이제 길이만 맞으면 된다.';
    }],
    ['아래 침대', 138, 238, (b) => {
      b.disabled = true; alertBy(14); play('thud'); again(stage, 'shake');
      return '두목의 부하가 자고 있었다. 뒤척이는 그의 옆에서 한참 숨을 죽였다. 여기는 다시 건드리지 말자.';
    }],
    ['벽', 285, 175, () => {
      size = true;
      return '손톱으로 그은 금이 줄지어 있다. 누군가 제비뽑기 때마다 제비를 대고 그은 자국이다. 길이는 모두 손가락 세 마디.';
    }],
    ['철제 의자', 344, 262, () => {
      if (iron) return '헐거운 쇳조각은 이미 떼어 냈다.';
      iron = true; play('keys'); alertBy(5);
      return '등받이 이음새에서 쇳조각이 떨어져 나왔다. 끝이 날카롭다.';
    }],
    ['담요 더미', 215, 352, () => (run.flags.bread
      ? '담요 속에서 가브리엘이 속삭였다. “제비는 밀짚이오. 이 방에서 밀짚이 든 건 매트리스뿐이지.”'
      : '옆자리 사내가 눈을 뜨고 나를 보고 있었다. 말없이 턱으로 위 침대를 가리킨다.')],
  ];
  for (const [name, x, y, act] of spots) {
    const b = make('button', 'spot', name);
    Object.assign(b.style, { left: `${x / 6.4}%`, top: `${y / 9.38}%` });
    b.onclick = () => {
      if (busy) return;
      play('beat');
      msg.textContent = act(b); b.classList.add('seen');
      bag.textContent = `손에 든 것: ${[iron && '쇳조각', straw && '밀짚', size && '길이(세 마디)'].filter(Boolean).join(', ') || '없음'}`;
      if (straw) { busy = true; }
    };
    shot.words.append(b);
  }
  const quit = make('button', 'next', '그만두고 눕는다'); quit.type = 'button'; quit.onclick = () => { stop = true; };
  ui.replaceChildren(msg, bag, quit);
  await loop(() => stop || straw);
  if (!straw) return '';
  shot.words.replaceChildren();
  quit.remove();
  await new Promise((r) => { const b = button('자른다', r); ui.append(b); b.focus({ preventScroll: true }); });
  const cut = await ask({
    text: size ? '벽의 금을 떠올려라. 어느 길이로 자를까?' : '두목의 제비는 얼마나 길었더라? 벽을 살펴보지 않아 짐작할 수밖에 없다.',
    names: ['두 마디', '세 마디', '네 마디'], calmly: true,
  });
  return cut === 1 ? 'good' : 'bad';
}

/* ---------- 제비 고르기 ---------- */
/** 두목이 통을 흔든다. 불에 그슬린 검은 제비만 뻣뻣해서 휘지 않는다. 검은 제비를 뽑으면 참. */
async function drawLot() {
  clear();
  const black = Math.floor(Math.random() * 3), FUSE = 14;
  const box = make('div', 'lots');
  box.innerHTML = `<svg viewBox="0 0 300 330" role="img" aria-label="통에 꽂힌 제비 세 개"><g class="straws">${[0, 1, 2].map(() => '<path class="edge"/><path class="core"/>').join('')}</g>
    <path class="cup" d="M95 190h110l-7 128h-96z"/><path class="grain" d="M108 215l3 80M128 232l1 70M172 212l-2 60M190 240l-3 62M150 262v42"/>
    <g class="nums"><text x="80" y="26">1</text><text x="150" y="26">2</text><text x="220" y="26">3</text></g></svg>`;
  stage.append(box);
  const lines = [...box.querySelectorAll('.straws path')], cup = box.querySelector('svg');
  const msg = hint(run.flags.bread ? '가브리엘이 말했다. 검은 제비는 불에 그슬려 뻣뻣하다고. 흔들릴 때 잘 보고 하나를 뽑아라!' : '두목이 통을 흔든다. 제비 셋 가운데 하나만 움직임이 다르다. 잘 보고 뽑아라!');
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  const row = make('div', 'opts three');
  let pick = -1;
  [0, 1, 2].forEach((i) => {
    const b = make('button', 'ribbon'); b.innerHTML = `<span class="rb-key">${'ABC'[i]}</span><span class="rb-text">${i + 1}번</span>`;
    b.onclick = () => { pick = i; }; row.append(b);
  });
  ui.replaceChildren(msg, ...(run.timed ? [fuse] : []), row);
  const key = (e) => { const i = e.key.length === 1 ? Math.max('abc'.indexOf(e.key.toLowerCase()), '123'.indexOf(e.key)) : -1; if (i >= 0) pick = i; };
  addEventListener('keydown', key);
  let t = 0, rattle = 0;
  await loop((dt) => {
    t += dt; rattle -= dt;
    const shake = calm.matches ? 0.8 : Math.sin(t * 9) * (0.55 + 0.45 * Math.sin(t * 1.7));
    if (rattle <= 0) { rattle = 0.35; hiss({ len: 0.06, vol: 0.18, freq: 2600, type: 'bandpass' }); }
    for (let i = 0; i < 3; i++) {
      const x0 = 130 + i * 20, x1 = 80 + i * 70, bend = shake * (i === black ? 3 : 24);
      const d = `M${x0} 200Q${(x0 + x1) / 2 - bend} 110 ${x1 + bend} 38`;
      lines[i * 2].setAttribute('d', d); lines[i * 2 + 1].setAttribute('d', d);
    }
    if (!calm.matches) cup.style.transform = `rotate(${shake * 2}deg)`;
    if (run.timed) {
      fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / FUSE, 0, 1)})`;
      fuse.classList.toggle('hot', t > FUSE * 0.65);
      if (pick < 0 && t >= FUSE) pick = 1; // 두목이 가운데 것을 쥐여 준다
    }
    return pick >= 0;
  });
  removeEventListener('keydown', key);
  const hit = pick === black;
  lines[pick * 2 + 1].classList.add(hit ? 'black' : 'white');
  play(hit ? 'crash' : 'thud');
  ui.replaceChildren(hint(hit ? '검은 제비다!' : '흰 제비다.'));
  await wait(900);
  clear();
  return hit;
}

/* ---------- 바꿔치기 ---------- */
const WATCH = { img: pic('images/modern/051.webp'), at: [85, 642] }, AWAY = { img: pic('images/modern/060.webp'), at: [60, 350] };
/** 두목이 고개를 돌린 동안만 누르고 있어 소매 속 제비를 밀어낸다. 들키지 않고 끝내면 참. */
async function swap() {
  await Promise.all([WATCH, AWAY].map((v) => v.img.decode().catch(() => {})));
  clear();
  const c = make('canvas', 'gaze'), g = c.getContext('2d'); c.width = 920; c.height = 616; c.setAttribute('role', 'img');
  stage.append(c);
  const lives = run.flags.straw === 'good' ? 3 : 2;
  const say = '두목이 고개를 돌렸을 때만 누르고 있어라. 돌아보면 바로 손을 뗀다!';
  const msg = hint(lives === 2 ? `자른 길이가 어딘가 다르다. 들키기 쉽다. ${say}` : say);
  const bar = make('div', 'gauge'); bar.innerHTML = '<i style="left:0"></i>';
  const b = make('button', 'act', '밀어 넣는다');
  ui.replaceChildren(msg, bar, b);
  let hold = false, v = 0, seen = false, left = 1.2, grace = 0.6, caught = 0, turn = false;
  const look = () => {
    const { img, at } = seen ? WATCH : AWAY, k = img.naturalWidth / 640;
    g.drawImage(img, at[0] * k, at[1] * k, 230 * k, 154 * k, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = seen ? '#ffb199' : '#a9c4c0'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    c.classList.toggle('lit', seen); c.setAttribute('aria-label', seen ? '두목이 나를 보고 있다' : '두목이 고개를 돌렸다');
    bar.classList.toggle('near', seen); b.classList.toggle('dim', seen);
  };
  const down = (e) => { e.preventDefault(); hold = true; b.classList.add('on'); };
  const up = () => { hold = false; b.classList.remove('on'); };
  const kd = (e) => { if ([' ', 'Enter'].includes(e.key) && !e.repeat) down(e); };
  const ku = (e) => { if ([' ', 'Enter'].includes(e.key)) up(); };
  b.onpointerdown = down; b.oncontextmenu = (e) => e.preventDefault();
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  seen = true; look();
  const size = () => { const w = Math.min(stage.clientWidth - 34, (stage.clientHeight - 26) * 1.493); c.style.width = `${w}px`; c.style.height = `${w / 1.493}px`; };
  const eye = new ResizeObserver(size); eye.observe(stage); size();
  await loop((dt) => {
    left -= dt;
    // 돌아보기 직전에 테두리가 노랗게 켜진다
    turn = !seen && left < 0.45; c.classList.toggle('near', turn);
    if (left <= 0) {
      seen = !seen; grace = 0.28;
      left = seen ? 0.9 + Math.random() * 1.1 : (1.3 + Math.random() * 1.2) * (run.timed ? 1 : 1.6) * (1 - run.alert * 0.003);
      look(); play(seen ? 'beat' : 'swish');
    }
    if (seen) grace -= dt;
    if (hold && !seen) v += dt * (0.24 - run.wound * 0.015);
    if (hold && seen && grace <= 0) {
      caught++; up(); alertBy(12); v = Math.max(0, v - 0.12); play('slap'); again(stage, 'shake');
      left = Math.max(left, 0.8); grace = 0.6; // 놀라서 다시 눌러도 연달아 걸리지 않게
      msg.textContent = caught < lives ? `“방금 손이 움직였나?” 두목의 눈이 가늘어졌다. ${lives - caught === 1 ? '한 번만 더 걸리면 끝이다.' : ''}` : '들켰다!';
    }
    bar.firstChild.style.width = `${Math.min(1, v) * 100}%`;
    return v >= 1 || caught >= lives;
  });
  eye.disconnect();
  removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up);
  removeEventListener('keydown', kd); removeEventListener('keyup', ku);
  play(v >= 1 ? 'win' : 'crash');
  await wait(400);
  clear();
  return v >= 1;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async c2() {
    keep('c2'); rain(false);
    await beat(51, 'A', { ...DUSK, from: 'up', sound: 'steps', tell: 'R형무소 단체 감방. 열 명이 쓸 방에 마흔 명이 뒤엉켜 있다.' });
    await beat(51, 'B', { ...DUSK, from: 'right', sound: 'keys' });
    await beat(51, 'C', { ...DUSK, from: 'left', sound: 'thud', shake: true, say: [1, [0, '난 R형무소의\n단체 감방에\n들어가게\n되었다.']] });
    await beat(51, 'D', { ...DUSK, sound: 'crash', say: [3, 2] });
    await beat(51, 'E', { ...DUSK, from: 'right', tell: '콧수염의 사내가 이 방의 두목이다. 그의 눈짓 한 번에 내가 앉을 자리가 사라졌다.' });
    await beat(17, 'A', { ...DUSK, from: 'left', say: [0], tell: '잠은 교대로 잔다. 자리가 없는 사람은 서서 벽에 기댄다.' });
    await beat(17, 'D', { from: 'left', say: [1] });
    await beat(17, 'E', { from: 'right', sound: 'thud', tell: '두목의 부하가 옆자리 사내의 빵을 빼앗아 갔다. 사내는 화도 내지 않고 빈 그릇만 내려다본다.' });
    const pick = await ask({ text: '하루에 한 번 나오는 빵이다. 내 몫은 아직 손에 있다.', names: ['반을 나눠 준다', '모른 척 먹는다'], calmly: true });
    if (pick === 0) {
      run.flags.bread = true; bond(1);
      await beat(56, 'E', { from: 'right', say: [[1, '고맙소,\n형제.']], tell: '“가브리엘이오. 여기 오기 전엔 비행기를 고쳤지.” 손톱 밑에 오래된 기름때가 박혀 있다. 내가 이름을 말하자 그의 웃음이 멎었다. “…호머?”' });
      await beat(24, 'D', { ...DUSK, sound: 'beat', tell: '그는 대답 대신 목소리를 낮췄다. “곧 제비뽑기가 있소. 검은 제비는 불에 그슬린 거라 뻣뻣해서, 흔들어도 잘 휘지 않아.”' });
    } else {
      await beat(28, 'C', { tint: 'dusk', from: 'right', tell: '사내의 눈이 내 가슴의 이름표에 멎었다. “호머”. 그는 무슨 말을 하려다가 입을 다물었다.' });
    }
    return 'c2night';
  },
  async c2night() {
    keep('c2night');
    await beat(17, 'B', { ...DUSK, from: 'right', sound: 'beat', tell: '사흘 뒤 제비를 뽑는다고 한다. 검은 제비를 뽑은 사람은 다음 날 아침 숨을 쉬지 않는다. 흰 제비를 하나 숨겨 둘 수 있다면…' });
    run.flags.straw = await search();
    const { straw } = run.flags;
    await beat(56, 'A', { ...DUSK, from: 'left', tell: straw ? '흰 제비를 소매 속에 넣었다. 쓸 일이 없으면 가장 좋다.' : '빈손으로 돌아와 누웠다. 이제 운에 맡기는 수밖에 없다.' });
    return 'c2lot';
  },
  async c2lot() {
    keep('c2lot');
    await beat(34, 'A', { ...RIOT, from: 'left', sound: 'steps', say: [1] });
    await beat(34, 'B', { ...RIOT, from: 'right', sound: 'thud', say: [0] });
    await beat(34, 'C', { ...RIOT, say: [2] });
    await beat(34, 'D', { ...RIOT, sound: 'slap', shake: true, say: [3] });
    if (await drawLot()) {
      await beat(54, 'A', { ...RIOT, sound: 'beat' });
      await beat(54, 'B', { ...RIOT, from: 'right', sound: 'crash', say: [[0, '뭘 뽑았지,\n신입?']], alert: 8 });
      return 'c2mine';
    }
    await beat(24, 'A', { ...RIOT, sound: 'beat' });
    await beat(24, 'B', { ...RIOT, from: 'right', say: [1, 0] });
    await beat(24, 'C', { ...RIOT, from: 'left', sound: 'thud', say: [2] });
    await beat(24, 'E', { ...RIOT, sound: 'beat', shake: true, tell: `${him()}의 손에 검은 제비가 들려 있다.` });
    await beat(24, 'F', { ...RIOT, from: 'up', sound: 'crash', alert: 8 });
    return 'c2save';
  },
  // 가브리엘이 검은 제비를 뽑았다
  async c2save() {
    keep('c2save');
    const names = ['대신 나선다', '지켜본다'];
    if (run.flags.straw) names.push('흰 제비를 쥐여 준다');
    const pick = await ask({ text: `사내들이 ${him()}에게 다가간다. 두목은 아직 제비를 확인하지 않았다.`, names, late: 1 });
    if (pick === 2) return (await swap()) ? 'c2swap' : 'c2caught';
    return pick === 0 ? 'c2stand' : 'c2silent';
  },
  // 내가 검은 제비를 뽑았다
  async c2mine() {
    run.flags.mine = true;
    keep('c2mine');
    const names = ['맞서 싸운다', '간수를 부른다'];
    if (run.flags.straw) names.push('흰 제비와 바꾼다');
    const pick = await ask({ text: '검은 제비를 쥔 손을 아직 아무도 똑똑히 보지 못했다.', names, late: 1 });
    if (pick === 2) return (await swap()) ? 'c2swap' : 'c2caught';
    return pick === 0 ? 'c2stand' : 'c2silent';
  },
  async c2swap() {
    route('swap'); bond(run.flags.mine ? 1 : 2);
    const whose = run.flags.mine ? '내' : `${him()}의`;
    await beat(24, 'C', { ...RIOT, from: 'left', sound: 'beat', say: [[2, '제비를\n보여라!']], tell: `${whose} 손에 들린 것은 흰 제비였다. 방 안이 조용해졌다.` });
    await beat(60, 'B', { ...RIOT, sound: 'crash', shake: true, say: [0] });
    await beat(60, 'C', { ...RIOT, from: 'right', say: [1], tell: (run.flags.mine ? `${run.flags.bread ? '가브리엘도' : '옆자리 사내도'} 흰 제비를 뽑았다. ` : '이번에는 아무도 손을 내밀지 않았다. ') + '통에 남은 제비는 하나. 아직 뽑지 않은 사람은 두목뿐이다.' });
    await beat(51, 'D', { ...RIOT, sound: 'thud', say: [[3, '……'], [2, '이런 장난은\n집어치워!']], tell: '내가 통에 도로 넣은 검은 제비였다. 마흔 명이 한꺼번에 웃음을 터뜨렸다. 두목이 의자를 걷어찼다.' });
    await beat(25, 'E', { ...RIOT, from: 'up', sound: 'siren', say: [4, 6], alert: 5 });
    return 'c2talk';
  },
  async c2caught() {
    await beat(60, 'A', { ...RIOT, sound: 'crash', shake: true, flash: true, tell: '두목이 내 손목을 움켜쥐었다. 소매 속에서 제비가 떨어졌다. 이제는 몸으로 막는 수밖에 없다.' });
    return 'c2stand';
  },
  async c2stand() {
    route('stand'); bond(2);
    if (run.flags.mine) {
      await beat(54, 'C', { ...RIOT, sound: 'crash', shake: true, flash: true, say: [1] });
      await beat(54, 'D', { ...RIOT, from: 'left', say: [3] });
      await beat(54, 'E', { ...RIOT, sound: 'slap', shake: true, say: [5] });
      hurt();
      await beat(25, 'D', { ...RIOT, from: 'left', sound: 'crash', tell: `숨이 막혀 오는 순간, ${run.flags.bread ? '가브리엘이' : '옆자리 사내가'} 사내들 사이로 몸을 던졌다. 나를 도운 사람은 그 하나뿐이었다.` });
      await beat(54, 'F', { ...RIOT, from: 'up', sound: 'siren', say: [4], tell: '간수들이 들이닥쳐 두목을 끌고 갔다.' });
    } else {
      await beat(25, 'A', { ...RIOT, sound: 'crash', shake: true, say: [0] });
      await beat(25, 'C', { ...RIOT, from: 'right', sound: 'thud', say: [1] });
      await beat(25, 'B', { ...RIOT, from: 'left', say: [2, 3] });
      await beat(25, 'D', { ...RIOT, sound: 'crash', shake: true, flash: true, say: [5] });
      hurt();
      await beat(25, 'E', { ...RIOT, from: 'up', sound: 'siren', say: [4, 6] });
    }
    return 'c2talk';
  },
  async c2silent() {
    route('silent');
    if (run.flags.mine) {
      await beat(54, 'C', { ...RIOT, sound: 'crash', shake: true, say: [[1, '간수!\n간수!!']] });
      await beat(25, 'B', { ...RIOT, from: 'left', sound: 'slap', shake: true, tell: `간수는 좀처럼 오지 않았다. 그동안 문 앞을 막고 대신 맞은 것은 ${him() === '가브리엘' ? '가브리엘이었다' : '옆자리 사내였다'}.` });
      await beat(54, 'F', { ...RIOT, from: 'up', sound: 'siren', say: [4], tell: '두목은 끌려가면서 나를 손가락질했다. 이 방에서 간수를 부른 사람은 내가 처음이라고 한다.', alert: 10 });
    } else {
      bond(-1); run.flags.turned = true;
      await beat(25, 'A', { ...RIOT, sound: 'crash', shake: true, say: [0] });
      await beat(25, 'B', { ...RIOT, from: 'left', say: [2, 3] });
      await beat(31, 'A', { ...DUSK, sound: 'beat', tell: '나는 벽을 보고 돌아섰다. 소리는 그래도 들렸다.' });
      await beat(25, 'E', { ...RIOT, from: 'up', sound: 'siren', say: [4, 6], tell: '간수가 조금만 늦었어도 그는 죽었을 것이다. 갈비뼈 두 대가 부러졌다.' });
    }
    return 'c2talk';
  },
  async c2talk() {
    const { bread, mine } = run.flags, swapped = run.path === 'swap', quiet = run.path === 'silent';
    const name = bread ? '' : '“가브리엘이오.” 그가 처음으로 이름을 말했다. ';
    await beat(61, 'C', { ...DUSK, from: 'left', say: [[1, '이제야\n눕는군.']], tell: `${name}${bread ? '그날 밤 가브리엘과 나란히 누웠다. ' : ''}두목이 끌려가고 침대가 비었다.` });
    const line = swapped ? '손이 빠르군,\n형제. 어디서\n배웠소?' : quiet ? '괜찮소.\n여기선 다들\n그러니까.' : '그 몸으로\n덤비다니.\n미쳤소?';
    await beat(61, 'D', { ...DUSK, sound: 'swish', say: [[3, line]], tell: swapped ? '“깨진 토기 조각을 맞추다 보면 손이 빨라져.” 처음으로 둘이 소리 죽여 웃었다.'
      : quiet ? (mine ? '그의 입술이 터져 있었다. 고맙다는 말이 목에 걸려 나오지 않았다.' : '원망하는 목소리가 아니었다. 그래서 더 잠이 오지 않았다.')
        : mine ? '“당신도 덤볐잖아.” 내가 말하자 그가 어둠 속에서 킬킬 웃었다.' : '“내가 아니면 아무도 안 나설 것 같아서.” 그는 한참 말이 없다가 내 어깨를 툭 쳤다.' });
    return 'c2warden';
  },
  async c2warden() {
    keep('c2warden');
    const { broke } = run.flags;
    await beat(33, 'A', { ...OFFICE, from: 'left', sound: 'steps', say: [0] });
    await beat(33, 'B', { ...OFFICE, say: [1, 2] });
    await beat(33, 'C', { ...OFFICE, from: 'right', say: [3] });
    await beat(33, 'D', { ...OFFICE, sound: 'beat', tell: broke
      ? '돈은 가짜 대사관 직원에게 모두 빼앗겼다. 소장이 입꼬리를 올렸다. “그럼 귀를 빌려주게. 가브리엘이 하는 말을 매주 적어 오는 걸세.”'
      : '1만 달러가 아직 옷 속에 있다. 스무 달은 편히 지낼 수 있는 돈이다. 하지만 가브리엘은 그 감방에 남는다.' });
    const pick = await ask({ text: broke ? '돈 대신 가브리엘을 팔라는 말이다.' : '소장의 제안에 어떻게 답할까?', names: broke ? ['그러겠다고 한다', '거절한다'] : ['C호동으로 옮긴다', '단체 감방에 남는다'], late: 1 });
    return pick === 1 ? 'c2stay' : 'c2block';
  },
  async c2block() {
    const { broke } = run.flags;
    run.flags.cblock = true; bond(broke ? -2 : -1);
    if (broke) {
      run.flags.informer = true;
      await beat(18, 'B', { ...OFFICE, from: 'left', say: [[3, '현명하군. 특히 그자가\n비행기 얘기를 꺼내거든\n곧장 알려 주게.']], tell: '비행기? 정비사가 비행기 얘기를 하는 게 왜 소장에게 중요할까.' });
    } else {
      run.flags.paid = true;
      await beat(18, 'A', { ...OFFICE, from: 'left', say: [0, 1] });
      await beat(18, 'C', { ...OFFICE, from: 'right', say: [2] });
      await beat(18, 'D', { ...OFFICE, say: [4] });
      await beat(57, 'B', { ...OFFICE, from: 'left', say: [1, [2, '그런 돈이\n있을 리가…']] });
      await beat(57, 'C', { ...OFFICE, sound: 'beat', tell: '소장이 시가 연기를 뿜었다. “안됐군. 자네를 여기 두는 값으로 매달 돈을 보내는 사람이 있어서 말이야. 그보다는 더 불러야지.”' });
    }
    await beat(55, 'A', { from: 'left', sound: 'swish', tell: 'C호동에는 침대도, 술도, 창문도 있었다. 며칠 만에 처음으로 푹 잤다.' + (run.wound ? ' 상처도 조금 아물었다.' : '') });
    run.wound = Math.max(0, run.wound - 1); drawWound();
    await beat(32, 'A', { from: 'right', tell: broke ? '첫 보고서에는 아무 일도 없었다고 적었다. 종이를 내밀 때 손이 떨렸다.' : '창밖으로 단체 감방의 불빛이 보인다. 가브리엘은 지금쯤 누구 옆에서 자고 있을까.' });
    await beat(55, 'B', { ...RIOT, sound: 'siren', shake: true, say: [1], tell: '창밖에서 무언가 깨지는 소리가 났다. 단체 감방 쪽이다.' });
    return ending();
  },
  async c2stay() {
    bond(1); run.flags.hangar = true;
    await beat(41, 'A', { ...OFFICE, from: 'left', say: [0, 1] });
    await beat(41, 'B', { ...OFFICE, say: [2, 3] });
    await beat(41, 'C', { ...OFFICE, from: 'right', sound: 'beat', say: [4] });
    await beat(41, 'D', { ...OFFICE, sound: 'crash', shake: true, say: [5] });
    await beat(56, 'E', { ...DUSK, from: 'right', say: [[1, '왜\n돌아왔소?']], tell: '나는 어깨만 으쓱했다. 가브리엘은 주위를 살피고 귓속말을 했다. “호머라는 이름, 격납고에서 들은 적이 있소. 여기선 말 못 해. 벽에도 귀가 있으니까.”' });
    await beat(17, 'C', { ...DUSK, from: 'up', sound: 'thunder', tell: '격납고라니. 아버지의 비행기 이야기일까? 더 묻기도 전에 형무소 전체가 술렁이기 시작했다.' });
    await beat(17, 'E', { ...RIOT, sound: 'thud', say: [2] });
    return ending();
  },
};

const BOND = ['서먹하다', '이름을 아는 사이', '믿을 만한 사이', '형제'];
/** 2장을 마친 화면 */
function ending() {
  const { informer, paid, hangar, cblock } = run.flags;
  const next = () => { run.wound = Math.max(0, run.wound - 1); return start('s28'); };
  return report('우리 속', [
    ['제비 뽑던 날', ROUTES[run.path]],
    ['소장의 제안', informer ? '밀고자가 되었다' : cblock ? 'C호동으로 옮겼다' : '거절하고 남았다'],
    ['가브리엘', BOND[run.flags.bond ?? 0]],
    ['알게 된 것', hangar ? '가브리엘은 격납고에서 호머라는 이름을 들었다' : paid ? '누군가 나를 가두어 두려고 돈을 낸다' : '소장은 비행기 이야기를 두려워한다'],
  ], [`다음 장: 폭동의 밤.${run.wound ? ' 그 사이 상처 하나가 아문다.' : ''}`],
  Object.keys(ROUTES), [], [['3장으로 이어간다', next], ['다른 길로 다시 한다', startOver], ['마지막 갈림길로', resume]]);
}
