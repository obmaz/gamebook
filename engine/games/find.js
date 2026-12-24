// 살피고 고르는 놀이: 뒤지기, 제비뽑기, 거짓말 짚기, 얼굴 맞추기, 거짓말 찢기
import { run, stage, ui, wait, make, clamp, loop, play, hiss, calm, flash, alertBy, keys, hint, pouch, button, aloud } from '../core.js';
import { spot, at, dolls, cards, over, hands, deep, picture, arrow, tab, shake, buzz, mix, pop, COLOR } from '../stage.js';
import { aid, aids, expect, stand, words, fuse } from './kit.js';

/** 물건에 달린 노란 꼬리표를 당겨 들춰 본다. goal을 얻으면 after(bag)의 값을, 그만두면 ''를 돌려준다.
 *  kit: 모을 것 [[이름, 그림], ...]. draw(c): 벽에 그릴 것. after: 다 찾은 뒤에 할 일
 *  spots: [{ name, at: [x, y], card(함께 흔들릴 종이), heavy(잘 안 움직인다), look(bag, 꼬리표)는 보여 줄 글 }]. bag: { has(이름), own(이름) } */
export async function search({ set, hero, kit, goal, spots, draw, after, say: given }) {
  const say = words(given, 'start', { quit: '그만둔다' });
  await stand(set);
  const msg = hint(say.start), chips = pouch(kit), mine = new Set(), bag = { has: (n) => mine.has(n), own: (n) => { mine.add(n); chips.own(n); } }; msg.classList.add('long');
  let stop = false;
  const undraw = over((c) => { if (draw) deep(c, -28, () => draw(c)); });
  const box = make('div', 'tags'); stage.append(box);
  const tags = spots.map(({ name, card: key, at: [x, y], heavy, look }) => {
    const b = make('button', 'spot', name), card = cards.get(key), z = card?.z ?? -28; let from = null, did = false;
    const go = () => {
      if (bag.has(goal) || b.disabled) return;
      did = true; play('beat'); buzz(15); msg.textContent = look(bag, b); b.classList.add('seen');
      if (card) dolls.get(hero).dir = x > dolls.get(hero).p.x ? 1 : -1;
    };
    b.onpointerdown = (e) => { from = [e.clientX, e.clientY]; did = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = (e) => {
      if (!from || b.disabled) return;
      if (!did && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 26) go();
      if (!card) return;
      const k = heavy ? 0.25 : 1, dx = (e.clientX - from[0]) * k, dy = (e.clientY - from[1]) * k, far = Math.hypot(dx, dy) || 1, cut = Math.min(1, 46 / far);
      card.dx = dx * cut * 2.4; card.dy = Math.min(10, dy * cut * 2.4); card.rot = card.dx * (heavy ? 0.0006 : 0.0016);
    };
    b.onpointerup = b.onpointercancel = () => { from = null; };
    b.onclick = () => { if (!did) go(); did = false; };
    box.append(b);
    return () => { if (!from && card) { card.dx *= 0.8; card.dy *= 0.8; card.rot *= 0.8; } const [X, Y] = spot(x + (card?.dx ?? 0), y + (card?.dy ?? 0), z); b.style.left = `${X}px`; b.style.top = `${Y}px`; };
  });
  const quit = make('button', 'next', say.quit); quit.type = 'button'; quit.onclick = () => { stop = true; };
  ui.replaceChildren(msg, quit);
  expect('search');
  await loop(() => { for (const t of tags) t(); return stop || bag.has(goal); });
  expect(); box.remove();
  let out = ''; if (bag.has(goal)) { quit.remove(); out = await after(bag); }
  undraw(); chips.remove();
  return out;
}

/** 통(cup)에 꽂힌 제비 셋 가운데 하나를 뽑는다. 다른 하나만 뻣뻣해서, 흔들릴 때도 손으로 휘어 볼 때도 잘 휘지 않는다. 그 제비를 뽑으면 참.
 *  secs: 이 시간(초)이 지나면 가운데 것을 쥐여 준다 */
export async function drawLot({ set, hero, cup, secs = 14, say: given }) {
  const say = words(given, 'start odd plain', { aid: (n) => `${n}번 제비를 뽑는다` });
  await stand(set);
  const odd = Math.floor(Math.random() * 3), base = [450, 500, 550], tip = [330, 500, 670], TOP = 330, MOUTH = 690;
  const pulls = [0, 0, 0], bends = [0, 0, 0]; let pick = -1, held = -1, t = 0, rattle = 0, out = 0;
  const left = fuse(); ui.replaceChildren(hint(say.start), ...left.row, aids(...[0, 1, 2].map((i) => aid(say.aid(i + 1), () => { pick = i; }))));
  const undraw = over((c) => deep(c, 300, () => {
    const can = picture(cup), k = 1.35, sway = calm.matches ? 0 : Math.sin(t * 9) * 0.03 * (pick < 0 && held < 0 ? 1 : 0);
    c.translate(500, 1090); c.rotate(sway); c.translate(-500, -1090);
    c.save(); c.globalAlpha = 0.34; c.fillStyle = '#14120e'; c.beginPath(); c.ellipse(520, 1092, 190, 26, 0, 0, 7); c.fill(); c.restore();
    c.drawImage(can, 500 - (can.width * k) / 2, 1100 - can.height * k, can.width * k, can.height * k);
    for (let i = 0; i < 3; i++) {
      const up = i === pick ? 300 + out * 300 : pulls[i] * 300, slope = (tip[i] - base[i]) / (MOUTH - TOP), x1 = tip[i] + slope * up + bends[i], y1 = TOP - up * 0.8 + Math.abs(bends[i]) * 0.3;
      const x0 = base[i] + (i === pick ? slope * up : 0), y0 = MOUTH - (i === pick ? up * 0.8 : 0);
      c.lineCap = 'round';
      const inks = [[31, COLOR.EDGE], [27, COLOR.PAPER], [20, COLOR.INK], [12, i === pick ? (i === odd ? '#3a342c' : COLOR.BEAM) : '#fff6d2']];
      for (const [w, col] of inks) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - bends[i] * 0.9, (y0 + y1) / 2, x1, y1); c.stroke(); }
      if (pick < 0) { c.fillStyle = held === i ? COLOR.BEAM : COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.arc(x1, y1 - 6, 40, 0, 7); c.fill(); c.stroke(); c.fillStyle = COLOR.INK; c.font = '44px "Black Han Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x1, y1 - 3); }
    }
    if (pick < 0 && held < 0) arrow(c, 500, TOP - 105, -Math.PI / 2, 0.9);
  }));
  const unhand = hands({
    down: (x, y) => { if (y > 1000 || pick >= 0) return false; const near = [0, 1, 2].map((i) => Math.abs(at(mix(tip[i], base[i], clamp((y - TOP) / (MOUTH - TOP), 0, 1)), 0, 300)[0] - x)); held = near.indexOf(Math.min(...near)); if (near[held] > 130) { held = -1; return false; } play('tick'); buzz(10); return true; },
    move: (dx, dy) => { if (held < 0) return; pulls[held] = clamp(-dy / 250, 0, 1); const b = clamp(dx, -130, 130) * (held === odd ? 0.1 : 0.8); bends[held] = b; if (pulls[held] >= 1) pick = held; },
    up: () => { held = -1; },
  });
  const off = keys(Object.fromEntries([...'abc123'].map((k, i) => [k, () => { pick = i % 3; }])));
  expect('lot');
  await loop((dt) => {
    t += dt; rattle -= dt;
    const wave = calm.matches ? 0.8 : Math.sin(t * 9) * (0.55 + 0.45 * Math.sin(t * 1.7));
    if (rattle <= 0 && held < 0) { rattle = 0.35; hiss({ len: 0.06, vol: 0.18, freq: 2600, type: 'bandpass' }); }
    for (let i = 0; i < 3; i++) if (i !== held) { pulls[i] *= Math.exp(-dt * 12); bends[i] = mix(bends[i], wave * (i === odd ? 5 : 44), Math.min(1, dt * 20)); }
    if (run.timed) { left.burn(1 - t / secs, t > secs * 0.65); if (pick < 0 && t >= secs) pick = 1; }
    return pick >= 0;
  });
  expect(); off(); unhand();
  const hit = pick === odd;
  play(hit ? 'crash' : 'thud'); shake(hit ? 1 : 0.4); dolls.get(hero).look(hit ? 'startled' : ''); bends[pick] = 0;
  ui.replaceChildren(hint(hit ? say.odd : say.plain));
  let u = 0; await loop((dt) => { u += dt; out = 1 - Math.exp(-u * 6); return u > 1.1; });
  undraw();
  return hit;
}

/** 말이 적힌 쪽지들 가운데 거짓말을 짚는다. lines: [[글, 거짓말이면 참], ...]. 틀리면 경계도가 alert만큼 오른다. 틀린 횟수를 돌려준다. */
export async function spotLie({ set, lines, alert = 9, say: given }) {
  const say = words(given, 'start miss');
  await stand(set);
  const all = [...lines].sort(() => Math.random() - 0.5), msg = hint(say.start), box = make('div', 'notes'); let done = false, miss = 0;
  for (const [text, lie] of all) {
    const b = make('button', 'note', `“${text}”`); b.type = 'button';
    b.onclick = () => {
      if (done) return;
      if (lie) { done = true; b.classList.add('torn'); return; }
      miss++; b.disabled = true; play('slap'); shake(0.8); alertBy(alert); msg.textContent = say.miss;
    };
    box.append(b);
  }
  ui.replaceChildren(msg, box); expect(`lie${all.findIndex(([, lie]) => lie)}`);
  await loop(() => done);
  expect(); play('crash'); flash(); shake(0.6); await wait(650);
  return miss;
}

/** 얼굴을 띠로 자른 종이. 띠를 옆으로 밀어 얼굴을 맞춘다. 두 번까지 말할 수 있고, 맞은 띠의 수를 돌려준다.
 *  faces: 얼굴 그림들(크기와 눈높이가 같다). answer: 맞는 얼굴의 번호. bands: [[띠 이름, 끝나는 높이(0~1)], ...] 세 띠 */
export async function identikit({ set, faces, answer, bands, say: given }) {
  const say = words(given, 'start miss', { aid: (name) => `다음 ${name}`, done: '이 얼굴이다' });
  const N = faces.length, B = bands.length, CUT = [0, ...bands.map(([, end]) => end)], X = 500, Y = 130, TALL = 740, WIDE = 560, others = faces.map((_, i) => i).filter((i) => i !== answer);
  await stand(set);
  const now = bands.map(() => others[Math.floor(Math.random() * others.length)]), off = bands.map(() => 0); let row = -1, base = 0, said = false;
  const msg = hint(say.start), turn = (r, d) => { now[r] = (now[r] + d + N) % N; play('swish'); buzz(10); };
  ui.replaceChildren(msg, aids(...bands.map(([name], r) => aid(say.aid(name), () => { off[r] = WIDE; turn(r, 1); }))), button(say.done, () => { said = true; }));
  const undraw = over((c) => deep(c, 200, () => {
    c.fillStyle = 'rgba(20,14,6,.35)'; c.fillRect(X - WIDE / 2 - 10, Y + 10, WIDE + 60, TALL + 50); // 판
    c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.fillRect(X - WIDE / 2 - 28, Y - 28, WIDE + 56, TALL + 56); c.strokeRect(X - WIDE / 2 - 28, Y - 28, WIDE + 56, TALL + 56);
    for (let r = 0; r < B; r++) {
      const y0 = Y + TALL * CUT[r], h = TALL * (CUT[r + 1] - CUT[r]);
      c.save(); c.beginPath(); c.rect(X - WIDE / 2, y0 + 2, WIDE, h - 4); c.clip(); c.fillStyle = '#fff'; c.fillRect(X - WIDE / 2, y0, WIDE, h);
      for (const d of [-1, 0, 1]) { const i = picture(faces[(now[r] + d + N) % N]), k = TALL / i.height, w = i.width * k; c.drawImage(i, 0, i.height * CUT[r], i.width, i.height * (CUT[r + 1] - CUT[r]), X - w / 2 + off[r] + d * WIDE, y0, w, h); }
      c.restore(); c.strokeStyle = COLOR.INK; c.lineWidth = 3; c.setLineDash([14, 9]); c.beginPath(); c.moveTo(X - WIDE / 2, y0 + h); c.lineTo(X + WIDE / 2, y0 + h); c.stroke(); c.setLineDash([]);
      tab(c, X + WIDE / 2 + 62, y0 + h / 2, 86, 84, bands[r][0], true); if (row < 0) arrow(c, X - WIDE / 2 - 62, y0 + h / 2, Math.PI, 0.8);
    }
  }));
  const unhand = hands({
    down: (x, y) => { const v = (y - Y) / TALL; if (v < -0.1 || v > 1.1) return false; const r = CUT.findIndex((end, i) => i && v < end); row = r < 0 ? B - 1 : r - 1; base = off[row]; return true; },
    move: (dx) => { off[row] = clamp(base + dx, -WIDE, WIDE); },
    up: () => { const r = row; row = -1; if (Math.abs(off[r]) > 70) { const d = off[r] < 0 ? 1 : -1; off[r] += d * WIDE; turn(r, d); } },
  });
  let right = 0;
  for (let go = 0; go < 2; go++) {
    said = false;
    await loop((dt) => { for (let r = 0; r < B; r++) if (r !== row) off[r] *= Math.max(0, 1 - dt * (calm.matches ? 60 : 13)); const wrong = now.findIndex((f) => f !== answer); expect(wrong < 0 ? 'mugok' : `mug${wrong}`); return said; });
    right = now.filter((f) => f === answer).length;
    if (right === B) break;
    if (go === 0) { play('thud'); shake(0.7); alertBy(6); msg.textContent = say.miss(right); }
  }
  expect(); play(right === B ? 'win' : 'thud'); await wait(350); unhand(); undraw();
  return right;
}

/** 매달린 거짓말 종이를 맞는 증거로 찢는다. cards: 내밀 수 있는 [번호, 이름]들. by: 거짓말을 무너뜨리는 { 번호: 말 }. used: 이미 쓴 번호(Set). patience: 남은 인내심(full까지)
 *  { by: 무너뜨린 말, patience, out: 인내심이 다 떨어졌는지 }를 돌려준다. */
export async function tearLie({ text, by, cards: list, used, patience, full = 4, say: given }) {
  const say = words(given, 'start crowd miss', { pass: '내밀 것이 없다' });
  let done = '', tear = 0, wrong = 0, drop = 0; const lines = []; { let s = ''; for (const w of text.split(' ')) { if (`${s} ${w}`.length > 15 && s) { lines.push(s); s = w; } else s = s ? `${s} ${w}` : w; } lines.push(s); }
  const crowd = make('div', 'days crowd'), msg = hint(say.start), rows = make('div', 'jobs');
  const mood = () => { crowd.replaceChildren(make('span', '', say.crowd), ...Array.from({ length: full }, (_, i) => make('i', i < patience ? 'now' : 'gone'))); crowd.setAttribute('aria-label', `${say.crowd} ${patience}`); }; crowd.setAttribute('role', 'img'); mood();
  aloud(text);
  const undraw = over((c) => deep(c, 60, () => {
    const W = 640, H = 56 + lines.length * 52, X = 480, Y = 50, u = Math.min(1, drop * 3), half = (s) => {
      c.save(); c.translate(X + s * tear * 260, Y - (1 - pop(u)) * 500 + tear * tear * 900); c.rotate(s * tear * 0.7 + (wrong > 0 ? Math.sin(wrong * 40) * 0.03 : 0));
      const edge = () => { c.beginPath(); if (tear) { c.moveTo(s * W / 2, 0); c.lineTo(0, 0); for (let k = 1; k <= 10; k++) c.lineTo(k % 2 ? 14 : -14, H * k / 10); c.lineTo(s * W / 2, H); } else c.rect(-W / 2, 0, W, H); c.closePath(); };
      c.save(); c.translate(12, 16); edge(); c.fillStyle = 'rgba(20,14,6,.4)'; c.fill(); c.restore(); edge(); c.fillStyle = COLOR.PAPER; c.fill(); c.lineWidth = 6; c.strokeStyle = COLOR.INK; c.stroke(); c.clip();
      c.fillStyle = COLOR.INK; c.font = '700 40px "Gothic A1", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, 54 + i * 52)); c.restore();
    };
    if (!tear) { c.strokeStyle = 'rgba(250,247,238,.8)'; c.lineWidth = 4; for (const d of [-200, 200]) { c.beginPath(); c.moveTo(X + d, -300); c.lineTo(X + d, Y + 6); c.stroke(); } half(0); } else { half(-1); half(1); }
  }));
  for (const [id, name] of list) {
    const b = make('button', 'line', name); b.disabled = used.has(id);
    b.onclick = () => {
      if (done) return;
      if (by[id]) { used.add(id); done = by[id]; b.classList.add('hit'); play('crash'); flash(); shake(); return; }
      patience--; mood(); b.disabled = true; alertBy(12); play('thud'); wrong = 0.5; msg.textContent = say.miss; if (patience <= 0) done = 'out';
    }; rows.append(b);
  }
  const pass = make('button', 'line pass', say.pass); pass.onclick = () => { done ||= 'pass'; }; rows.append(pass); ui.replaceChildren(crowd, msg, rows);
  expect(`evid${list.findIndex(([id]) => by[id] && !used.has(id))}`);
  const won = () => done && done !== 'pass' && done !== 'out';
  await loop((dt) => { drop += dt; wrong = Math.max(0, wrong - dt); if (won()) tear += dt * (calm.matches ? 9 : 1.4); return won() ? tear > 1 : done; });
  expect(); undraw();
  return { by: won() ? done : '', patience, out: done === 'out' };
}
