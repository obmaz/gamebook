// 5장 「지옥섬」. 벽 너머에서 누군가 마야 숫자로 말을 건다. 루이스를 어떻게 대하는지가 뒤의 두 장을 바꾼다.
import {
  run, stage, ui, make, clamp, loop, play, hiss, tone, rain, again, alertBy, hurt, onward, calm, wait, keys, board, maya,
  show, beat, ask, hint, button, keep, report, route,
} from './play-engine.js';

const NIGHT = { tint: 'night' }, DUSK = { tint: 'dusk' }, LAMP = { tint: 'lamp' }, SUN = { tint: 'sun' };
const ROUTES = { talk: '루이스에게 말을 걸었다', hostage: '루이스를 인질로 잡았다', doubt: '아무도 믿지 않았다' };
/** 루이스가 나를 믿는 정도, 0~3 */
export const luis = (n = 0) => (run.flags.luis = clamp((run.flags.luis ?? 0) + n, 0, 3));

/* ---------- 벽 두드리기 ---------- */
const TALK = [
  { heard: [8], want: 8, text: '벽 너머에서 소리가 난다. 드르륵은 막대, 똑은 점이다. 들은 대로 두드려 보자.' },
  { heard: [12], want: 12, text: '대답이 돌아왔다! 이번에는 더 길다.' },
  { heard: [3, 4], want: 5, text: '셋, 넷. 그러고는 조용하다. 다음 수를 기다리는 것 같다.' },
];
/** 막대는 5, 점은 1. 틀리면 옆방이 다시 두드려 준다. 틀린 횟수를 돌려준다. */
async function knock() {
  const { c, g, end } = board(1.7, '돌벽 너머에서 두드리는 소리');
  const rings = []; let on = true;
  const tap = (bar, mine) => {
    if (bar) { hiss({ len: 0.4, vol: 0.45, freq: 900, type: 'bandpass' }); tone({ len: 0.3, vol: 0.3, from: 95, to: 80 }); }
    else { hiss({ len: 0.06, vol: 0.6, freq: 1500 }); tone({ len: 0.09, vol: 0.5, from: 190, to: 120 }); }
    rings.push({ bar, mine, t: 0, x: mine ? 0.27 : 0.73, y: 0.35 + Math.random() * 0.3 });
  };
  const draw = loop((dt) => {
    const W = c.width, H = c.height;
    g.fillStyle = '#7f98b4'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#33495f'; g.lineWidth = W * 0.004;
    for (let r = 0; r < 7; r++) {
      const y = (r * H) / 7; g.strokeRect(-9, y, W + 18, H / 7);
      for (let k = 0; k < 7; k++) { const x = (k + (r % 2) / 2) * (W / 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + H / 7); g.stroke(); }
    }
    g.fillStyle = 'rgb(7 29 53 / .55)'; g.fillRect(W * 0.5, 0, W * 0.5, H);
    g.fillStyle = '#fff'; g.font = `400 ${W * 0.036}px "Black Han Sans", sans-serif`; g.textAlign = 'center';
    g.fillText('내 방', W * 0.25, H * 0.11); g.fillText('8호실', W * 0.75, H * 0.11);
    for (const o of rings) {
      o.t += dt; const a = clamp(1 - o.t / 0.9, 0, 1), s = 1 + o.t * (calm.matches ? 0 : 1.2);
      g.globalAlpha = a; g.fillStyle = o.mine ? '#fbee6b' : '#fff'; g.strokeStyle = g.fillStyle; g.lineWidth = W * 0.008;
      if (o.bar) { g.fillRect(o.x * W - W * 0.09, o.y * H - H * 0.03, W * 0.18, H * 0.06); g.strokeRect(o.x * W - W * 0.09 * s, o.y * H - H * 0.05 * s, W * 0.18 * s, H * 0.1 * s); }
      else { g.beginPath(); g.arc(o.x * W, o.y * H, W * 0.018, 0, 7); g.fill(); g.beginPath(); g.arc(o.x * W, o.y * H, W * 0.034 * s, 0, 7); g.stroke(); }
    }
    g.globalAlpha = 1;
    while (rings[0]?.t > 0.9) rings.shift();
    return !on;
  });
  const listen = async (list) => { for (const n of list) { for (let i = 0; i < Math.floor(n / 5); i++) { tap(true); await wait(620); } for (let i = 0; i < n % 5; i++) { tap(false); await wait(380); } await wait(650); } };
  let miss = 0;
  for (const { heard, want, text } of TALK) {
    let mine = 0, sent = -1, busy = true;
    const slate = make('div', 'slate'), msg = hint(text), row = make('div', 'opts three knock');
    const redraw = () => { slate.innerHTML = maya(mine); slate.setAttribute('aria-label', `내가 두드린 수 ${mine}`); };
    slate.setAttribute('role', 'img'); redraw();
    const hit = (bar) => { if (busy || mine + (bar ? 5 : 1) > 19) return; mine += bar ? 5 : 1; tap(bar, true); redraw(); };
    const dot = () => hit(false), bar = () => hit(true), send = () => { if (!busy) sent = mine; };
    row.append(button('똑 (점)', dot), button('드르륵 (막대)', bar), button('보낸다', send));
    const more = make('div', 'opts');
    more.append(button('다시 듣는다', () => { if (!busy) sent = -2; }), button('지운다', () => { if (!busy) { mine = 0; redraw(); } }));
    ui.replaceChildren(msg, slate, row, more);
    const off = keys({ 1: dot, 5: bar, Enter: send });
    const hush = (b) => { busy = b; for (const e of ui.querySelectorAll('.act')) e.classList.toggle('dim', b); };
    for (;;) {
      hush(true); await listen(heard); hush(false);
      await loop(() => sent !== -1);
      if (sent === want) { play('win'); break; }
      if (sent >= 0) {
        miss++; alertBy(6); play('thud');
        msg.textContent = miss < 3 ? '벽 너머에서 한 번 길게 긁는 소리가 났다. 아니라는 뜻이다. 다시 들어 보자.' : `천천히, 또박또박 다시 두드려 준다. ${want}이다.`;
      }
      sent = -1; mine = 0; redraw();
    }
    off(); await wait(700);
  }
  on = false; await draw; end();
  return miss;
}

/* ---------- 수갑 따기 ---------- */
/** 돌아가는 바늘이 노란 틈에 왔을 때 건다. 셋을 걸면 열린다. 네 번 빗나가면 거짓. */
async function pick(wide) {
  const { c, g, end } = board(1.35, '자물쇠 속의 바늘과 틈');
  let pins = 0, miss = 0, a = 0, dir = 1, gap = 2, note = 0;
  const w = (wide ? 0.42 : 0.3) * (1 - run.wound * 0.08) * (run.timed ? 1 : 1.6);
  const near = () => Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap)));
  const msg = hint('바늘이 노란 틈을 지날 때 건다. 셋을 걸면 수갑이 풀린다.');
  const go = () => {
    if (pins >= 3 || miss >= 4) return;
    if (near() < w) { pins++; dir *= -1; gap = a + dir * (1.6 + Math.random() * 2.4); play('tick'); play('keys'); note = 0; } else { miss++; alertBy(6); play('slap'); again(stage, 'shake'); msg.textContent = '철사가 미끄러졌다. 바늘이 틈에 닿는 순간을 기다려라.'; }
  };
  ui.replaceChildren(msg, button('지금 건다', go));
  const off = keys({ ' ': go, Enter: go });
  await loop((dt) => {
    a += dir * dt * (1.9 + pins * 0.5) * (run.timed ? 1 : 0.6); note += dt;
    const W = c.width, H = c.height, R = H * 0.38, x = W / 2, y = H / 2;
    g.fillStyle = '#7f98b4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c3cfd8'; g.strokeStyle = '#0c0c0c'; g.lineWidth = H * 0.018;
    g.beginPath(); g.arc(x, y, R * 1.16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#33495f'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fbee6b'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.97, gap - w, gap + w); g.closePath(); g.fill();
    g.fillStyle = '#c3cfd8'; g.beginPath(); g.arc(x, y, R * 0.5, 0, 7); g.fill(); g.stroke();
    g.lineCap = 'round'; g.lineWidth = H * 0.034; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.98, y + Math.sin(a) * R * 0.98); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = H * 0.014; g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + (i - 1) * R * 0.27, y, R * 0.09, 0, 7); g.fillStyle = i < pins ? '#fbee6b' : '#fff'; g.fill(); g.strokeStyle = '#0c0c0c'; g.lineWidth = H * 0.01; g.stroke(); }
    c.classList.toggle('near', near() < w);
    return pins >= 3 || miss >= 4;
  });
  off(); play(pins >= 3 ? 'win' : 'crash'); await wait(350); end();
  return pins >= 3;
}

/* ---------- 스프로 볼트 녹슬게 하기 ---------- */
/** 볼트 넷이 마르지 않게 스프를 바른다. 간수가 들여다볼 때 바르면 들킨다. 들킨 횟수를 돌려준다. */
async function rust() {
  show(144, 'B', { from: 'right', ...DUSK });
  const msg = hint(''), row = make('div', 'opts four bolts'), done = make('div', 'gauge thin');
  done.innerHTML = '<i style="left:0"></i>';
  const wet = [0.7, 0.45, 0.6, 0.3], dry = [0.13, 0.17, 0.15, 0.2];
  let peek = 0, next = 5, got = 0, caught = 0, t = 0, look = '';
  const dab = (i) => {
    if (peek > 0 && peek < 1.9) { caught++; alertBy(12); hurtOnce(); play('siren'); again(stage, 'shake'); peek = 0; next = 5; say('“뭘 하는 거냐!” 곤봉이 문을 때렸다. 간수가 들여다볼 때는 손을 멈춰야 한다.'); return; }
    wet[i] = Math.min(1, wet[i] + 0.55); play('swish');
  };
  const hurtOnce = () => { if (caught === 2) hurt(); };
  const say = (s) => { if (look !== s) { look = s; msg.textContent = s; } };
  const each = wet.map((_, i) => { const b = button('', () => dab(i)); b.setAttribute('aria-label', `${i + 1}번 볼트에 스프를 바른다`); b.innerHTML = `<i></i><span>${i + 1}번</span>`; row.append(b); return b; });
  ui.replaceChildren(msg, done, row);
  const off = keys({ 1: () => dab(0), 2: () => dab(1), 3: () => dab(2), 4: () => dab(3) });
  say('볼트 넷이 마르지 않게 스프를 바른다. 젖어 있는 동안 녹이 슨다.');
  await loop((dt) => {
    t += dt;
    if (peek > 0) { peek -= dt; if (peek <= 0) { next = 3.5 + Math.random() * 3; say('간수가 갔다. 마른 볼트부터 바른다.'); } } else if ((next -= dt) <= 0) { peek = 2.6; play('keys'); say('감시창이 열린다. 손을 멈춰라!'); }
    msg.classList.toggle('warn', peek > 0);
    wet.forEach((w, i) => {
      wet[i] = Math.max(0, w - dry[i] * dt * (run.timed ? 1 : 0.6));
      if (w > 0) got += dt / 4;
      each[i].firstChild.style.height = `${wet[i] * 100}%`; each[i].classList.toggle('low', wet[i] < 0.25);
    });
    done.firstChild.style.width = `${clamp(got / 20, 0, 1) * 100}%`;
    return got >= 20 || t > 60;
  });
  off(); play('win');
  return caught;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async f1() {
    keep('f1'); rain(false);
    const { spot, pair } = run.flags;
    if (spot) { // 4B장에서 세탁선을 타고 왔다
      await beat(120, 'A', { ...DUSK, from: 'left', sound: 'swish', tell: '새벽. 세탁선이 섬의 부두에 닿았다. 자루가 하나씩 내려진다.' });
      await beat(134, 'C', { ...DUSK, from: 'right', say: [[1, '자루를\n전부 열어라.']], tell: '점호는 생각보다 철저했다. 발소리가 내 자루 앞에서 멈췄다.' });
      await beat(291, 'A', { ...DUSK, sound: 'swish', sound2: 'crash', shake: true, flash: true, hit: 6, tell: pair
        ? '들켰다. 끌려 나오는 내 눈에, 작업복을 걸친 가브리엘이 인부들 틈으로 섞여 드는 것이 보였다. 그거면 됐다.'
        : '들켰다. 그래도 괜찮다. 이 섬 안쪽으로 들어가는 가장 빠른 길은 죄수가 되는 것이다.' });
    } else {
      await beat(116, 'A', { ...SUN, from: 'left', sound: 'steps', tell: '상습 탈옥범. 이제 내 이름 앞에는 그 말이 붙었다.' });
      await beat(116, 'C', { ...SUN, from: 'right', tell: '“이번에 가는 데서는 아무도 못 나와.” 호송병이 말했다. 그는 농담을 하는 얼굴이 아니었다.' });
      await beat(120, 'B', { ...DUSK, sound: 'slap', shake: true, say: [1, 0] });
    }
    await beat(117, 'A', { ...DUSK, from: 'up', sound: 'thunder', tell: '지옥섬. 본토에서 2킬로미터. 물살이 빨라 시체도 떠오르지 않는다고 한다.' });
    await beat(121, 'A', { ...DUSK, from: 'left', sound: 'steps', say: [0] });
    await beat(121, 'B', { ...DUSK, say: [1, 2] });
    await beat(121, 'C', { ...DUSK, sound: 'crash', shake: true, flash: true, say: [3] });
    await beat(247, 'A', { ...DUSK, from: 'right', sound: 'beat', tell: '코르테로는 곤봉 끝으로 내 턱을 들고 이름표를 한참 들여다보았다. “호머라. 이 섬에 호머가 하나 더 늘었군.” 그러고는 입을 다물었다.' });
    await beat(138, 'A', { ...DUSK, from: 'up', sound: 'steps', say: [[0, 'D블록.\n문이 모두 쇠로 되어 있다.']] });
    await beat(138, 'D', { ...DUSK, sound: 'keys', say: [2], tell: '내 방은 7호. 오른쪽은 빈 벽이고, 왼쪽 방에는 이름표가 없다. 8이라는 숫자뿐이다.' });
    return 'f2';
  },
  // 벽 너머
  async f2() {
    keep('f2');
    await beat(164, 'A', { ...NIGHT, from: 'left', sound: 'thunder', tell: '첫날 밤. 수갑을 찬 채로는 돌아눕기도 어렵다. 그때 소리가 들렸다.' });
    await beat(146, 'A', { ...NIGHT, from: 'right', sound: 'beat', tell: '드르륵. 똑, 똑, 똑. 사람이 벽을 두드리는 소리다. 긴 소리 하나에 짧은 소리 셋. 어디선가 본 모양이다.' });
    const miss = await knock();
    if (miss >= 3) alertBy(8);
    await beat(248, 'A', { ...NIGHT, sound: 'beat', sound2: 'thud', hit: 9, tell: `막대는 5, 점은 1. 마야 숫자다. 이런 섬에서, 고고학자나 아는 숫자로 말을 거는 사람이 있다.${run.flags.doll ? ' 흙인형 발바닥의 8과 똑같은 8이다.' : ''}` });
    await beat(158, 'A', { ...NIGHT, from: 'right', tell: miss ? '벽 너머에서 기침 소리가 났다. 늙은 사람이다. 오늘은 여기까지라는 듯 소리가 멎었다.' : '벽 너머에서 낮게 웃는 소리가 났다. 늙은 사람이다. 오랜만에 말이 통하는 상대를 만난 것처럼.' });
    return 'f3';
  },
  // 수갑
  async f3() {
    keep('f3');
    await beat(164, 'B', { ...DUSK, from: 'left', sound: 'keys', say: [[1, '이 손으로는\n아무것도\n할 수 없다.']] });
    const way = await ask({ text: '수갑을 어떻게 할까? 억지로 풀면 빠르지만 들키면 끝장이다. 모범수가 되려면 몇 달이 걸린다.', names: ['내 손으로 연다', '모범수가 된다'], calmly: true });
    return way ? 'f3good' : 'f3pick';
  },
  async f3pick() {
    await beat(158, 'B', { ...DUSK, from: 'up', tell: '방 안에 쇠붙이는 둘뿐이다. 변기통의 테는 물에 삭아 푸석하고, 침대 스프링은 뻣뻣하지만 멀쩡하다.' });
    const from = await ask({ text: '철사를 어디서 구할까?', names: ['변기통의 테', '침대 스프링'], doors: [[158, 'C'], [158, 'D']], late: 1 });
    if (from) await beat(140, 'A', { ...DUSK, from: 'left', sound: 'keys', tell: '스프링 하나를 풀어 곧게 폈다. 손끝에 전해지는 힘이 단단하다.' });
    else await beat(129, 'B', { ...DUSK, from: 'left', sound: 'keys', tell: '테에서 가는 철사를 떼어 냈다. 조금만 힘을 주어도 휘어진다. 조심해야 한다.' });
    if (await pick(from === 1)) {
      await beat(140, 'F', { ...DUSK, sound: 'win', say: [[1, '풀렸다!']], tell: '낮에는 채운 척하고 밤에만 푼다. 이제 두 손으로 벽을 두드릴 수 있다.' });
    } else {
      hurt();
      await beat(287, 'A', { ...DUSK, sound: 'keys', sound2: 'crash', shake: true, hit: 8, tell: '철사가 부러지며 손목을 깊게 긁었다. 그래도 마지막 순간에 걸쇠가 튕겨 나갔다.' });
    }
    return 'f4';
  },
  async f3good() {
    run.flags.harbor = true; run.flags.weak = true; luis(1);
    await beat(136, 'A', { ...DUSK, from: 'left', sound: 'swish', say: [[1, '나는 순한\n죄수가 되기로\n했다.']] });
    await beat(136, 'B', { ...DUSK, from: 'right', say: [0] });
    await beat(136, 'C', { ...SUN, from: 'up', say: [[2, '석 달 뒤, 수갑이 풀렸다.']], tell: '밤마다 옆방의 소리는 조금씩 약해졌다. 기침은 길어졌다. 시간은 내 편이 아니었다.' });
    await beat(150, 'B', { ...SUN, from: 'left', sound: 'steps', tell: '항구에서 세탁물 나르는 일을 맡았다. 감시하는 젊은 간수는 루이스라고 했다. 그는 아무도 때리지 않는 유일한 간수였다.' });
    await beat(145, 'C', { ...SUN, from: 'right', say: [2], tell: '빈 세제통. 단단히 막으면 물에 뜬다. 몇 개를 절벽 아래로 굴려 두었다.' });
    await beat(165, 'D', { ...SUN, sound: 'thud', tell: '세탁한 장교 군복 한 벌은 항구의 오두막 창고에 숨겼다. 언젠가 쓸 날이 올 것이다.' });
    return 'f4';
  },
  // 루이스
  async f4() {
    keep('f4');
    await beat(249, 'A', { ...NIGHT, from: 'left', sound: 'keys', tell: `한밤에 감시창이 열렸다. 젊은 간수${run.flags.harbor ? ' 루이스다' : '다. 가슴에 루이스라고 적혀 있다'}. “당신, 8호하고 이야기하지? 그 노인은 기록에 없어. 이름도, 죄목도.” 목소리가 떨렸다.` });
    await beat(130, 'C', { ...NIGHT, from: 'right', sound: 'beat', tell: '열쇠는 그의 가슴께에 있다. 문은 아직 잠기지 않았다. 손을 뻗으면 닿을 거리다.' });
    const way = await ask({ text: '루이스를 어떻게 할까?', names: ['말을 건넨다', '인질로 잡는다', '모른 척한다'], late: 2 });
    return ['f4talk', 'f4hostage', 'f4silent'][way];
  },
  async f4talk() {
    route('talk'); keep('f4talk');
    const { clues } = run;
    const what = await ask({ text: '그는 겁에 질려 있다. 무슨 말을 할까?', names: ['8호가 누구인지 함께 알아보자고 한다', '나가면 큰돈을 주겠다고 한다', '입을 다물지 않으면 후회할 거라고 한다'], late: 1 });
    if (what === 0) {
      luis(2);
      const why = clues.includes('ledger') ? '병동 장부에서 본 “섬으로 이송, 8호”를 말해 주었다.' : clues.includes('call') ? '소장의 전화에서 들은 “8호 노인”을 말해 주었다.' : clues.includes('confess') ? '빈 채로 바다에 떨어진 비행기 이야기를 해 주었다.' : '여기 있는 사람을 아무도 모른다면, 사라져도 아무도 모를 거라고 말했다.';
      await beat(211, 'A', { ...NIGHT, sound: 'beat', tell: `${why} 루이스는 오래 말이 없었다. “저도 매일 밤 그 생각을 합니다. 내일, 열쇠를 떨어뜨리고 갈게요.”` });
    } else if (what === 1) {
      await beat(211, 'A', { ...NIGHT, sound: 'thud', tell: '루이스의 얼굴이 굳었다. “간수장도 그렇게 말했어요. 눈을 감으면 돈을 주겠다고.” 감시창이 닫혔다. 그래도 그는 보고하지 않았다.' });
    } else {
      luis(-1); alertBy(15);
      await beat(130, 'E', { ...NIGHT, sound: 'crash', say: [[2, '무슨 소란이냐!']], tell: '루이스는 뒷걸음질 쳤다. 도와줄지도 모르는 사람을 내 손으로 밀어냈다.' });
    }
    return luis() >= 2 ? 'f6key' : 'f6stone';
  },
  async f4silent() {
    route('doubt');
    await beat(146, 'D', { ...NIGHT, sound: 'swish', say: [[1, '……']], tell: '함정일지도 모른다. 나는 벽을 보고 누웠다. 루이스는 한참 서 있다가 작게 말했다. “그 노인, 오래 못 버팁니다.” 감시창이 닫혔다.' });
    return 'f6stone';
  },
  async f4hostage() {
    route('hostage'); keep('f4hostage');
    await beat(125, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [[1, '움직이지\n마!']] });
    await beat(125, 'E', { ...NIGHT, from: 'left', sound: 'siren', say: [2], alert: 20 });
    await beat(141, 'B', { ...NIGHT, from: 'right', sound: 'keys', say: [0] });
    await beat(141, 'C', { ...NIGHT, say: [1, 2] });
    await beat(141, 'F', { ...NIGHT, shake: true, say: [3], tell: '코르테로의 총구는 흔들리지 않았다. 루이스를 피해 겨누는 것이 아니다. 그는 루이스째로 쏠 생각이다.' });
    await beat(141, 'E', { ...NIGHT, sound: 'beat', say: [4] });
    const hold = await ask({ text: '셋을 세면 루이스가 죽는다.', names: ['루이스를 놓는다', '끝까지 버틴다'], late: 0 });
    if (hold) {
      luis(-3); hurt(); hurt();
      await beat(290, 'A', { ...NIGHT, sound: 'beat', sound2: 'gun', shake: true, flash: true, hit: 4, tell: '총알이 루이스의 어깨를 스치고 내 팔에 박혔다. 그가 쓰러지며 나를 보았다. 원망도 못 하는 눈이었다.' });
    } else {
      luis(2); hurt();
      await beat(122, 'C', { ...NIGHT, sound: 'swish', tell: '나는 루이스를 밀쳐 총구에서 떼어 놓았다. 그가 믿을 수 없다는 듯 돌아보았다.' });
    }
    await beat(122, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [1] });
    return 'f5';
  },
  // 징벌방
  async f5() {
    keep('f5');
    await beat(170, 'E', { ...LAMP, from: 'left', sound: 'crash', shake: true, tell: '열쇠 구멍이 없는 수갑이다. 볼트로 죄고 머리를 뭉개 버렸다.' });
    await beat(170, 'D', { ...LAMP, from: 'right', say: [1] });
    await beat(155, 'D', { ...NIGHT, sound: 'keys', say: [2], tell: '지하 징벌방. 문은 참나무 판이고, 감시창의 쇠틀도 수갑과 똑같은 볼트로 박혀 있다.' });
    await beat(127, 'A', { ...DUSK, from: 'left', sound: 'swish', tell: '하루 한 번, 물 한 컵과 짠 스프 한 접시가 들어온다.' });
    const soup = await ask({ text: '볼트를 녹슬게 하려면 무엇이 좋을까?', names: ['물', '스프'], calmly: true });
    if (!soup) {
      run.flags.weak = true;
      await beat(153, 'C', { ...DUSK, sound: 'thud', say: [[2, '꿈쩍도\n안 해.']], tell: '물로는 겉만 붉어질 뿐이다. 몇 주를 버렸다. 바닷가의 배는 왜 그렇게 빨리 녹슬던가. 소금이다. 스프는 짜다.' });
    }
    const caught = await rust();
    await beat(250, 'A', { ...DUSK, sound: 'keys', sound2: 'crash', shake: true, hit: 6, tell: caught ? '들킬 때마다 처음부터 다시 했다. 그래도 볼트는 삭았다. 수갑이 두 쪽으로 갈라졌다.' : '어느 아침, 볼트가 가루처럼 부서졌다. 수갑이 두 쪽으로 갈라졌다.' });
    await beat(288, 'A', { ...NIGHT, from: 'left', sound: 'keys', sound2: 'crash', shake: true, hit: 7, tell: '감시창의 쇠틀이 통째로 빠졌다. 머리가 나가면 몸도 나간다.' });
    await beat(169, 'E', { ...NIGHT, from: 'right', sound: 'swish', say: [[1, '복도는 비어 있다.']], tell: luis() >= 2 ? '당직 책상 위에 열쇠 꾸러미가 놓여 있다. 누군가 일부러 두고 간 것처럼. 8이라고 적힌 열쇠가 맨 위에 있었다.' : '당직 간수는 술에 취해 자고 있다. 허리에서 8이라고 적힌 열쇠를 떼어 냈다.' });
    return 'f7';
  },
  async f6key() {
    await beat(130, 'D', { ...NIGHT, from: 'left', sound: 'keys', say: [[1, '서두르세요.'], [0, '고맙다.']], tell: '이튿날 밤, 문 앞에서 쇳소리가 났다. 루이스가 떨어뜨린 열쇠 꾸러미다. 8이라고 적힌 열쇠가 맨 위에 있었다.' });
    return 'f7';
  },
  async f6stone() {
    await beat(139, 'E', { ...NIGHT, from: 'left', sound: 'keys', tell: '옆방이 벽 아래쪽을 두드렸다. 거기만 소리가 다르다. 돌 하나가 흔들린다. 노인이 몇 달을 긁어 둔 돌이다.' });
    await beat(289, 'A', { ...NIGHT, from: 'right', sound: 'swish', sound2: 'crash', shake: true, hit: 6, tell: '이쪽에서도 사흘을 긁었다. 손톱이 다 닳았을 때 돌이 빠졌다. 구멍 너머에서 앙상한 손이 내 손을 붙들었다. 남은 돌은 둘이서 들어냈다.' });
    return 'f7';
  },
  async f7() {
    await beat(204, 'A', { ...NIGHT, from: 'up', sound: 'thunder', tell: '8호실. 노인이 벽에 이마를 대고 아직도 숫자를 두드리고 있다. 막대 하나, 점 셋. 그 손을 나는 안다.' });
    await beat(251, 'A', { ...LAMP, sound: 'beat', tell: '“…이사무냐?”' });
    return ending();
  },
};

const FEEL = ['등을 돌렸다', '눈치만 본다', '도와주려 한다', '나를 믿는다'];
/** 5장을 마친 화면 */
function ending() {
  const { harbor, weak, spot } = run.flags;
  return report('지옥섬', [
    ['섬에 온 길', spot ? '세탁선에 숨어 스스로 왔다' : '붙잡혀 끌려왔다'],
    ['루이스', FEEL[luis()]],
    ['바깥 준비', harbor ? '세제통과 군복을 숨겨 두었다' : '아무것도 없다'],
    ['8호 노인', weak ? '많이 쇠약해졌다' : '아직 걸을 수 있다'],
  ], ['다음 장: 여덟 번째 방.'], Object.keys(ROUTES), [], onward(6, 'g1'));
}
