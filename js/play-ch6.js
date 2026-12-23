// 6장 「여덟 번째 방」. 아버지를 만난다. 장부를 찾을지, 어디로 나갈지, 누가 남을지를 고른다.
import {
  run, stage, ui, make, clamp, loop, play, hiss, rain, again, alertBy, hurt, onward, clear, wait, hold, board, disc, maya,
  show, beat, ask, hint, pic, keep, report, finale, ready, route,
} from './play-engine.js';
import { luis } from './play-ch5.js';

const NIGHT = { tint: 'night' }, DUSK = { tint: 'dusk' }, LAMP = { tint: 'lamp' };
const ROUTES = { tunnel: '바닥 밑으로 팠다', roof: '지붕을 넘었다', laundry: '세탁 자루에 숨었다' };

/* ---------- 숨 참기 ---------- */
/** 코르테로가 가까이 올 때만 숨을 참는다. 숨이 다하면 기침이 난다. 들키지 않으면 참. */
async function breath([p, k], text, rounds = 4) {
  show(p, k, { from: 'up', ...NIGHT });
  const msg = hint(text), foe = make('div', 'gauge'), air = make('div', 'gauge thin'), b = make('button', 'act', '숨을 참는다');
  foe.innerHTML = '<i style="left:0"></i><em>발소리</em>'; air.innerHTML = '<i style="left:0"></i><em>남은 숨</em>'; air.classList.add('air');
  ui.replaceChildren(msg, foe, air, b);
  let lung = 1, d = 0, phase = 'far', left = 1.8, pass = 0, caught = 0, foot = 0, choke = 0;
  const h = hold(b, [' ', 'Enter']);
  await loop((dt) => {
    left -= dt; choke -= dt;
    const held = h.on && choke <= 0; // 기침이 나는 동안은 참지 못한다
    const goal = { far: 0.12, come: 1, near: 1, go: 0.12 }[phase];
    d += clamp(goal - d, -dt * 0.75, dt * 0.75);
    if (left <= 0) {
      if (phase === 'far') { phase = 'come'; left = 1.2; } else if (phase === 'come') { phase = 'near'; left = 1.1 + Math.random() * 0.9; } else if (phase === 'near') { phase = 'go'; left = 1; pass++; } else { phase = 'far'; left = 0.9 + Math.random() * 1.4; }
    }
    lung = clamp(lung + (held ? -dt / (run.timed ? 3.3 : 5) : dt / 2.4), 0, 1);
    const near = d > 0.72;
    if (held && lung <= 0) { choke = 0.7; play('slap'); msg.textContent = '숨이 터져 나왔다! 발소리가 가까울 때만 참아라.'; if (near) spot(); }
    if (near && !held && choke <= 0) spot();
    if ((foot -= dt) <= 0) { foot = 0.46; hiss({ len: 0.08, vol: clamp(d * 0.8, 0.05, 0.8), freq: 420 }); if (held) play('beat'); }
    foe.firstChild.style.width = `${d * 100}%`; foe.classList.toggle('near', near); air.firstChild.style.width = `${lung * 100}%`;
    return pass >= rounds && phase === 'go' ? true : caught >= 3;
  });
  function spot() { caught++; choke = 1.6; alertBy(12); play('siren'); again(stage, 'shake'); if (caught < 3) msg.textContent = '발소리가 멈칫했다. 노란 띠가 끝까지 차기 전에 숨을 참아야 한다.'; }
  h.end();
  play(caught < 3 ? 'win' : 'crash');
  return caught < 3;
}

/* ---------- 호박돌 사이로 굴 파기 ---------- */
const COLS = 6, ROWS = 7, STONES = 11;
const around = (i) => { const x = i % COLS, y = Math.floor(i / COLS), out = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < COLS && y + b >= 0 && y + b < ROWS) out.push(i + a + b * COLS); return out; };
const beside = (i) => around(i).filter((j) => j === i - COLS || j === i + COLS || j === i - 1 || j === i + 1);
function lay() {
  const first = 2;
  for (;;) {
    const rock = new Set(); while (rock.size < STONES) { const i = Math.floor(Math.random() * COLS * ROWS); if (i !== first && !around(first).includes(i)) rock.add(i); }
    const seen = new Set([first]), todo = [first];
    while (todo.length) for (const j of beside(todo.pop())) if (!rock.has(j) && !seen.has(j)) { seen.add(j); todo.push(j); }
    if ([...seen].some((i) => i >= COLS * (ROWS - 1))) return { rock, first };
  }
}
/** 판 자리에는 둘레 여덟 칸의 돌 수가 마야 숫자로 나온다. 맨 아래에 닿으면 참, 돌에 네 번 부딪히면 거짓. */
async function dig() {
  clear();
  const { rock, first } = lay(), dug = new Set([first]), hit = new Set();
  const grid = make('div', 'soil'); grid.style.setProperty('--cols', COLS); grid.style.setProperty('--rows', ROWS);
  const msg = hint('파낸 자리의 숫자는 둘레 여덟 칸에 묻힌 돌의 수다. 돌을 피해 맨 아래까지 파라. 점은 1, 막대는 5다.');
  const life = make('div', 'bag');
  ui.replaceChildren(msg, life);
  let over = 0;
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => { const b = make('button'); b.onclick = () => go(i); grid.append(b); return b; });
  stage.append(grid);
  const draw = () => {
    life.textContent = `남은 끌: ${4 - hit.size}`;
    cells.forEach((b, i) => {
      const n = around(i).filter((j) => rock.has(j)).length, can = !dug.has(i) && !hit.has(i) && beside(i).some((j) => dug.has(j));
      b.className = dug.has(i) ? 'dug' : hit.has(i) ? 'rock' : can ? 'can' : ''; b.disabled = !can;
      if (dug.has(i)) b.innerHTML = maya(n); else b.textContent = '';
      b.setAttribute('aria-label', `${Math.floor(i / COLS) + 1}줄 ${(i % COLS) + 1}칸${dug.has(i) ? `, 둘레의 돌 ${n}` : hit.has(i) ? ', 돌' : ''}`);
    });
  };
  const go = (i) => {
    if (over) return;
    if (rock.has(i)) { hit.add(i); alertBy(7); play('crash'); again(stage, 'shake'); msg.textContent = hit.size < 4 ? '탁! 호박돌이다. 끌이 하나 부러졌다. 숫자를 다시 살펴보자.' : '마지막 끌이 부러졌다.'; if (hit.size >= 4) over = 1; } else { dug.add(i); play('swish'); if (i >= COLS * (ROWS - 1)) over = 2; }
    draw();
  };
  draw();
  await loop(() => over);
  play(over === 2 ? 'win' : 'crash'); await wait(600); clear();
  return over === 2;
}

/* ---------- 아버지를 업고 지붕 건너기 ---------- */
export const ME = { img: pic('images/modern/125.webp'), at: [325, 575, 130] }, DAD = { img: pic('images/play/204.webp'), at: [105, 70, 120] };
/** 누르고 있으면 나아간다. 빛이 지날 때는 엎드리고, 아버지의 팔이 풀리기 전에 쉰다. 들키지 않고 건너면 참. */
async function carry() {
  await ready(ME.img, DAD.img);
  const { c, g, end } = board(1.55, '탐조등이 훑는 지붕');
  const msg = hint('누르고 있으면 나아간다. 탐조등이 다가오면 손을 떼고 엎드려라. 쉬는 동안 아버지의 팔에 힘이 돌아온다.');
  const arm = make('div', 'gauge thin'), b = make('button', 'act', '업고 나아간다'); arm.innerHTML = '<i style="left:0"></i><em>아버지의 팔</em>';
  ui.replaceChildren(msg, arm, b);
  let x = 0.06, grip = 1, t = 0, caught = 0, safe = 0, foot = 0;
  const h = hold(b, [' ', 'Enter', 'ArrowRight']);
  const drain = (run.flags.weak ? 0.3 : 0.22) + run.wound * 0.02, pace = run.timed ? 1 : 0.65;
  await loop((dt) => {
    t += dt * pace; safe -= dt;
    const beam = 0.5 + 0.56 * Math.sin(t * 0.95) + 0.1 * Math.sin(t * 2.3), lit = Math.abs(beam - x) < 0.085;
    if (h.on && grip > 0) { x += dt * 0.062; grip = Math.max(0, grip - drain * dt); if ((foot -= dt) <= 0) { foot = 0.4; hiss({ len: 0.06, vol: 0.3, freq: 900 }); } } else grip = Math.min(1, grip + dt * 0.4);
    if (h.on && grip <= 0) { h.drop(); x = Math.max(0.06, x - 0.06); alertBy(5); play('thud'); msg.textContent = '아버지의 팔이 풀려 미끄러졌다. 힘이 다하기 전에 쉬어야 한다.'; grip = 0.35; }
    if (lit && h.on && safe <= 0) { caught++; safe = 1.8; alertBy(14); play('siren'); again(stage, 'shake'); msg.textContent = '빛이 등을 스쳤다! 밝은 띠가 가까워지면 손을 떼라.'; }
    const W = c.width, H = c.height, r = H * 0.1;
    // 밤하늘 아래 비스듬한 기와지붕
    g.fillStyle = '#071d35'; g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.moveTo(0, H * 0.62); g.lineTo(W, H * 0.3); g.lineTo(W, H); g.lineTo(0, H); g.closePath();
    g.fillStyle = '#5b7694'; g.fill(); g.lineWidth = H * 0.022; g.strokeStyle = '#0c0c0c'; g.stroke(); g.clip();
    g.lineWidth = H * 0.007; g.strokeStyle = '#1c2f45'; g.beginPath();
    for (let q = 0; q < 9; q++) for (let n = -1; n < 15; n++) { const tx = (n + (q % 2) / 2) * W * 0.075, ty = H * (0.67 + q * 0.085) - tx * (H * 0.32) / W, r = W * 0.0375; g.moveTo(tx + r * Math.cos(-0.2), ty + r * Math.sin(-0.2)); g.arc(tx, ty, r, -0.2, Math.PI - 0.2); }
    g.stroke();
    g.restore();
    g.fillStyle = 'rgb(251 238 107 / .55)'; g.beginPath(); g.moveTo(W * (beam + 0.02), 0); g.lineTo(W * (beam + 0.05), 0); g.lineTo(W * (beam + 0.085), H); g.lineTo(W * (beam - 0.085), H); g.closePath(); g.fill();
    const y = H * (0.56 - x * 0.32) + (h.on ? 0 : r * 0.35);
    disc(g, DAD, x * W - r * 0.75, y - r * 0.95, r * 0.82, '#fff'); disc(g, ME, x * W, y, r, '#fbee6b');
    g.fillStyle = '#fbee6b'; g.font = `400 ${W * 0.036}px "Black Han Sans", sans-serif`; g.textAlign = 'right'; g.fillText('담', W * 0.975, H * 0.12);
    c.classList.toggle('near', Math.abs(beam - x) < 0.2); c.classList.toggle('lit', lit); b.classList.toggle('dim', Math.abs(beam - x) < 0.2);
    arm.firstChild.style.width = `${grip * 100}%`; arm.classList.toggle('near', grip < 0.3);
    return x >= 0.94 || caught >= 3;
  });
  h.end();
  play(caught < 3 ? 'win' : 'crash'); await wait(300); end();
  return caught < 3;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async g1() {
    keep('g1'); rain(false);
    const { weak, runway } = run.flags, { clues } = run;
    await beat(252, 'A', { ...LAMP, from: 'up', sound: 'beat', tell: '아버지였다. 뼈만 남은 손이 내 얼굴을 더듬었다. “그 숫자를 알아듣는 사람이 하나쯤은 있을 줄 알았지.”' });
    await beat(204, 'B', { ...LAMP, from: 'left', sound: 'swish', tell: '“다이애나는 미술관을 밀수 통로로 썼다. 내가 장부를 찾아내자 비행기를 비워 바다에 떨어뜨리고, 나를 여기 묻었어.”', clue: 'father' });
    await beat(210, 'B', { ...LAMP, from: 'right', sound: 'keys', tell: `“장부는 흙인형 속에 숨겼다. 잡히기 직전에 창고 상자에 섞어 두었는데…” 나는 웃고 말았다. “2달러였어요, 아버지.” ${run.flags.doll ? '그때 들은 바스락 소리가 그 장부였다.' : '노점의 흙인형. 모든 것이 거기서 시작되었다.'}` });
    await beat(204, 'A', { ...NIGHT, from: 'left', tell: `“인형은 지금 코르테로의 책상 위에 있다. 여는 법을 몰라 나를 살려 두는 거야. 밑동을 돌리면 열린다. 몇 번인지는… 네가 이미 알 거다.”${runway || clues.includes('call') ? ' 그날 밤 그 여자가 왜 그렇게 서둘렀는지, 이제 모두 맞아떨어졌다.' : ''}` });
    if (weak) await beat(204, 'A', { ...DUSK, sound: 'beat', tell: '말을 마친 아버지는 오래 기침했다. 혼자서는 서지도 못한다. 시간이 너무 흘렀다.' });
    return 'g2';
  },
  async g2() {
    keep('g2');
    const go = await ask({ text: '장부가 없으면 다이애나를 무너뜨리기 어렵다. 하지만 간수장실은 이 섬에서 가장 위험한 방이다.', names: ['장부를 가지러 간다', '곧장 나간다'], calmly: true });
    return go ? 'g3' : 'g2book';
  },
  async g2book() {
    if (luis() >= 2) {
      run.flags.book = true;
      await beat(211, 'A', { ...NIGHT, from: 'right', sound: 'keys', tell: '그림자 속에서 루이스가 나타났다. 품에서 천에 싼 것을 꺼냈다. “간수장이 자는 동안 가져왔어요. 저도 이제 돌아갈 데가 없습니다.” 흙인형이었다.' });
    } else {
      await beat(138, 'A', { ...NIGHT, from: 'left', sound: 'steps', tell: '간수장실은 복도 끝이다. 책상 위에 흙인형이 놓여 있다. 손을 뻗는 순간, 문밖에서 무거운 발소리가 들렸다.' });
      const quiet = await breath([127, 'B'], '책상 밑에 숨었다. 발소리가 다가오면 누르고 있어라. 숨은 오래 참지 못한다.');
      run.flags.book = true;
      if (quiet) await beat(121, 'D', { ...NIGHT, sound: 'steps', say: [[4, '……쥐새끼인가.']], tell: '코르테로는 술병을 꺼내 들고 나갔다. 나는 한참 뒤에야 숨을 내쉬었다.' });
      else { hurt(); await beat(122, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [[1, '너!']], tell: '곤봉이 날아왔다. 나는 인형을 끌어안고 그의 다리 사이로 굴러 나왔다. 뒤에서 비상벨이 울렸다.', alert: 20 }); }
    }
    keep('g2open');
    return 'g2open';
  },
  async g2open() {
    const turn = await ask({ text: '밑동에 가는 홈이 있다. 몇 번 돌릴까?', names: ['세 번', '다섯 번', '여덟 번'], calmly: true });
    if (turn !== 2) { alertBy(8); await beat(210, 'B', { ...LAMP, sound: 'crash', shake: true, tell: '헛돌았다. 아버지가 벽을 두드렸다. 드르륵, 똑, 똑, 똑. 처음부터 답은 하나였다.' }); }
    await beat(253, 'A', { ...LAMP, from: 'up', sound: 'keys', sound2: 'win', hit: 8, tell: '여덟 번째에 밑동이 빠졌다. 돌돌 만 장부. 날짜, 배 이름, 액수, 그리고 줄마다 다이애나의 서명이 있다.' });
    return 'g3';
  },
  // 세 갈래 길
  async g3() {
    keep('g3');
    const { harbor, weak } = run.flags, ship = luis() >= 1 || harbor;
    await beat(146, 'C', { ...NIGHT, from: 'left', sound: 'thunder', tell: `새벽까지 네 시간. 바닥 밑은 흙이지만 돌이 많고, 지붕 위는 탐조등이 훑는다.${weak ? ' 아버지는 업어야 한다.' : ''}${ship ? ' 세탁선은 새벽 첫 점호 뒤에 떠난다.' : ''}` });
    const way = await ask({ text: '어디로 나갈까?', names: ['바닥 밑으로 판다', '지붕으로 넘는다', ...(ship ? ['세탁 자루에 숨는다'] : [])], late: 1 });
    return ['g3dig', 'g3roof', 'g3ship'][way];
  },
  async g3dig() {
    route('tunnel'); keep('g3dig');
    await beat(157, 'F', { ...NIGHT, from: 'left', sound: 'swish', tell: '마루판을 잘라 냈다. 아래는 흙이다. 그리고 건물을 받치는 호박돌이 군데군데 박혀 있다.' });
    const ok = await dig();
    if (ok) await beat(254, 'A', { ...NIGHT, from: 'up', sound: 'thud', sound2: 'win', hit: 9, tell: '머리 위로 흙이 무너지고 별이 보였다. 나는 뒤돌아 아버지의 손을 잡아끌었다.' });
    else { hurt(); await beat(293, 'A', { ...NIGHT, sound: 'siren', sound2: 'thud', hit: 8, tell: '담요를 들춘 간수가 소리를 질렀다. 맨손으로 마지막 흙을 헤쳤다. 손가락 끝이 다 벗겨졌다.', alert: 20 }); }
    return after(ok);
  },
  async g3roof() {
    route('roof'); keep('g3roof');
    await beat(292, 'A', { ...NIGHT, from: 'left', sound: 'thud', tell: '들창으로 올라 아버지를 끌어 올렸다. 놀랄 만큼 가벼웠다. 그것이 더 마음 아팠다.' });
    const ok = await carry();
    if (ok) await beat(256, 'A', { ...NIGHT, from: 'right', sound: 'steps', tell: '벽을 타고 내려와 아버지를 업고 달렸다. 등 뒤에서 작은 목소리가 들렸다. “네가 어릴 때는 내가 업었는데.”' });
    else { hurt(); await beat(205, 'A', { ...NIGHT, sound: 'siren', shake: true, flash: true, tell: '탐조등이 우리 위에서 멈췄다. 나는 아버지를 업은 채 마당으로 뛰어내려 달렸다.', alert: 20 }); }
    return after(ok);
  },
  async g3ship() {
    route('laundry'); keep('g3ship'); run.flags.uniform = true;
    await beat(161, 'D', { ...NIGHT, from: 'left', sound: 'swish', tell: '세탁장. 아버지와 나는 자루 하나씩에 들어갔다. 내 자루에는 갓 세탁한 장교 군복이 들어 있었다.' });
    await beat(134, 'C', { ...NIGHT, from: 'right', sound: 'steps', say: [[1, '자루를\n전부 열어라.']] });
    const ok = await breath([134, 'A'], '코르테로가 자루를 하나씩 찔러 본다. 가까이 오면 누르고 있어라.', 5);
    if (ok) await beat(161, 'A', { ...DUSK, from: 'left', sound: 'steps', tell: '인부들이 자루를 배로 날랐다. 출렁이는 물소리가 들린다. 바다다.' });
    else { hurt(); await beat(134, 'D', { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '기침이 터졌다. 자루가 찢어졌다. 나는 아버지의 자루를 안고 부두 쪽으로 굴렀다.', alert: 20 }); }
    return after(ok);
  },
  // 닫히는 문
  async g4() {
    keep('g4');
    const { pair, clean } = run.flags, friend = luis() >= 2;
    await beat(141, 'B', { ...NIGHT, sound: 'siren', shake: true, say: [[0, '거기까지다,\n호머 부자.']], tell: '바다로 나가는 문은 하나뿐이다. 코르테로가 손잡이를 내렸다. 쇠문이 천천히 내려오기 시작했다.' });
    await beat(205, 'B', { ...NIGHT, from: 'up', sound: 'crash', shake: true, tell: `나는 문 밑으로 어깨를 밀어 넣었다. ${pair ? '그때 작업복 차림의 가브리엘이 달려와 지렛대를 끼웠다. “늦어서 미안해, 형제!”' : friend ? '그때 루이스가 달려와 쇠막대를 끼웠다. “어서요!”' : clean ? '아직 힘이 남아 있다. 몇 초는 버틸 수 있다.' : '상처가 벌어진다. 오래는 못 버틴다.'}` });
    await beat(205, 'B', { ...NIGHT, from: 'left', sound: 'beat', tell: '아버지가 내 손을 잡았다. “나는 됐다. 네가 여기까지 와 준 걸로 됐어. 먼저 가거라.”' });
    const who = await ask({ text: '문이 닫히고 있다.', names: ['함께 나간다', '아버지의 말을 따른다', '아버지를 내보내고 내가 남는다'], late: 0 });
    if (who === 2) return 'g4stay';
    if (who === 1) {
      run.flags.left = true;
      await beat(205, 'B', { ...NIGHT, from: 'right', sound: 'crash', shake: true, tell: '문이 떨어졌다. 쇠문 저편에서 두드리는 소리가 났다. 드르륵, 똑, 똑, 똑. 잘 가라는 뜻이었다. “돌아올게요. 반드시.”' });
      return ending();
    }
    if (!pair && !friend && !clean) hurt();
    await beat(255, 'A', { ...NIGHT, from: 'left', sound: 'beat', sound2: 'crash', shake: true, hit: 9, tell: `“같이 가요. 이번에는 제가 업을게요.” ${pair || friend || clean ? '아버지를 끌어내고 몸을 굴렸다. 등 뒤에서 문이 땅을 때렸다.' : '무릎이 꺾였지만 놓지 않았다. 문 모서리가 등을 긁고 땅을 때렸다.'}` });
    if (friend && !pair) await beat(211, 'A', { ...NIGHT, sound: 'swish', tell: '루이스는 문 안쪽에 남았다. “저는 여기서 할 일이 있어요. 본 것을 모두 적어 두겠습니다.”' });
    return ending();
  },
  // 엔딩 7
  async g4stay() {
    await beat(205, 'B', { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '나는 아버지를 밖으로 밀어냈다. 문이 떨어지기 직전, 아버지의 얼굴을 보았다. 처음 보는 표정이었다.' });
    await beat(159, 'A', { ...NIGHT, from: 'left', sound: 'swish', tell: run.flags.pair ? '가브리엘이 아버지를 뗏목에 태웠다고 했다. 날이 밝을 때까지 총소리는 나지 않았다.' : '그날 밤 파도 위로 드럼통 하나가 떠나갔다고 했다. 날이 밝을 때까지 총소리는 나지 않았다.' });
    await beat(214, 'A', { ...DUSK, from: 'up', sound: 'thunder', tell: '몇 해가 지났다. 8호실의 벽은 이제 내 손자국으로 닳아 있다. 가끔 세탁 자루 속에 편지가 온다. 막대와 점으로만 적힌 편지가.' });
    await beat(214, 'A', { ...LAMP, from: 'slam', sound: 'beat', tell: '오늘 밤 옆방에 새 죄수가 들어왔다. 우는 소리가 났다. 나는 벽에 손을 댔다. 드르륵. 똑, 똑, 똑. 잠시 뒤, 서툰 대답이 돌아왔다.' });
    return finale(7, [['아버지', '바다를 건넜다'], ['나', '8호실의 죄수'], ['벽 너머', '이제 혼자가 아니다']], '아버지는 살아서 나를 꺼낼 방법을 찾고 있다. 마지막 갈림길로 돌아가면 함께 나갈 수도 있다.');
  },
};
function after(ok) { run.flags.clean = ok; return 'g4'; }

/** 6장을 마친 화면 */
function ending() {
  const { left, book, pair } = run.flags;
  return report('여덟 번째 방', [
    ['나온 길', ROUTES[run.path]],
    ['아버지', left ? '섬에 남았다' : '내 등에 업혀 있다'],
    ['장부', book ? '품 안에 있다' : '코르테로의 책상에 남았다'],
    ['함께 있는 사람', [!left && '아버지', pair && '가브리엘'].filter(Boolean).join(', ') || '아무도 없다'],
  ], ['다음 장: 바다.'], Object.keys(ROUTES), ['father'], onward(7, 'h1'));
}
