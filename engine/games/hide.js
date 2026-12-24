// 눈을 피하는 놀이: 바꿔치기, 졸음 버티기, 검문 피하기, 순찰 사이로 가기, 숨 참기, 업고 가기, 뗏목 밀기
import { run, ui, wait, clamp, loop, play, hiss, calm, flash, alertBy, keys, hold, hint, aloud } from '../core.js';
import { at, change, dolls, over, hands, deep, picture, arrow, tab, shake, buzz, mix, COLOR } from '../stage.js';
import { aid, aids, expect, stand, words, gauge, strip, RED, nabbed, squeeze, heave } from './kit.js';

/** foe가 고개를 돌린 동안만 hero의 손에 있는 것을 밀어 바꾼다. 보고 있을 때 움직이면 걸린다. lives번 걸리기 전에 끝내면 참.
 *  item(c, 인형, v): 손에 든 것을 그린다. v는 바뀐 정도(0~1) */
export async function swap({ set, hero: me, foe: him, lives, item, say: given }) {
  const say = words(given, 'start tab caught', { aid: '누르고 있으면 밀어 넣는다' }), X0 = 230, X1 = 770, Y = 1075;
  await stand(set);
  const foe = dolls.get(him), hero = dolls.get(me), level = foe.t.head, msg = hint(say.start), b = aid(say.aid);
  ui.replaceChildren(msg, aids(b));
  const h = hold(b, [' ', 'Enter', 'ArrowRight']);
  let v = 0, aim = 0, from = 0, grabbed = false, seen = true, left = 1.2, grace = 0.6, caught = 0, warn = 0;
  hero.item = (c, d) => item(c, d, v);
  const undraw = over((c) => {
    deep(c, 300, () => {
      c.fillStyle = COLOR.PAPER; c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.beginPath(); c.roundRect(X0 - 60, Y - 14, X1 - X0 + 120, 28, 14); c.fill(); c.stroke();
      c.fillStyle = COLOR.BEAM; c.beginPath(); c.roundRect(X0 - 54, Y - 8, (X1 - X0) * v + 54, 16, 8); c.fill();
      const x = X0 + (X1 - X0) * v; tab(c, x, Y, 170, 92, say.tab, !seen);
      if (!seen && !grabbed) arrow(c, x + 160, Y, 0);
    });
    // 눈길: 보고 있으면 붉은 종이띠가 손까지 뻗는다
    if (seen) { const m = at(...foe.mouth, foe.z), f = at(...hero.fist, hero.z); c.globalAlpha = 0.5 + 0.2 * Math.sin(warn * 20); c.fillStyle = RED; c.beginPath(); c.moveTo(m[0], m[1] - 40); c.lineTo(f[0] + 40, f[1] - 70); c.lineTo(f[0] + 40, f[1] + 60); c.closePath(); c.fill(); }
  });
  const unhand = hands({
    down: (x, y) => { const q = at(X0 + (X1 - X0) * v, Y, 300); if (Math.hypot(x - q[0], (y - q[1]) * 1.2) > 170) return false; grabbed = true; from = v; aim = v; return true; },
    move: (dx) => { aim = clamp(from + dx / (X1 - X0), 0, 1); },
    up: () => { grabbed = false; aim = v; },
  });
  foe.headBack = false;
  await loop((dt) => {
    left -= dt; warn = Math.max(0, warn - dt);
    foe.t.head = !seen && left < 0.45 ? 14 : level; // 돌아보기 직전에 고개가 살짝 들린다
    if (left <= 0) {
      seen = !seen; grace = 0.34; foe.headBack = !seen;
      left = seen ? 0.9 + Math.random() * 1.1 : (1.3 + Math.random() * 1.2) * (run.timed ? 1 : 1.6) * (1 - run.alert * 0.003);
      play(seen ? 'beat' : 'swish');
    }
    if (seen) grace -= dt;
    const want = h.on ? 1 : grabbed ? aim : v, go = want > v + 0.012;
    if (go && !(seen && grace <= 0)) v = Math.min(want, v + dt * (h.on ? 0.24 - run.wound * 0.015 : 0.42 - run.wound * 0.03));
    if (go && seen && grace <= 0) {
      caught++; h.drop(); grabbed = false; alertBy(12); v = Math.max(0, v - 0.12); aim = v; warn = 1; play('slap'); shake(0.8);
      left = Math.max(left, 0.8); grace = 0.6; // 놀라서 다시 눌러도 연달아 걸리지 않게
      msg.textContent = say.caught(lives - caught);
    }
    expect(seen || left < 0.3 ? 'still' : 'slide');
    return v >= 0.985 || caught >= lives;
  });
  expect(); h.end(); unhand(); undraw(); foe.headBack = false; const won = v >= 0.985;
  hero.item = null;
  play(won ? 'win' : 'crash');
  await wait(400);
  return won;
}

/** 종이 눈꺼풀이 내려온다. 노란 손잡이를 위로 밀어 올린다. 불빛(lamp)이 번쩍일 때 올리면 눈이 부셔 오히려 감긴다. secs(초)를 버티면 참. */
export async function stayAwake({ set, lamp: [LX, LY], secs = 16, say: given }) {
  const say = words(given, 'start dazzled flash', { aid: '눈을 뜬다', tab: '눈꺼풀' });
  await stand(set);
  const blink = () => lift(0.13), msg = hint(say.start); ui.replaceChildren(msg, aids(aid(say.aid, blink)));
  let open = 0.8, show = 0.8, t = 0, glare = -1, next = 3, warned = 0;
  const lift = (n) => {
    if (glare > 0) { if (glare > 1.05 || warned > 0) return; warned = 0.5; open -= 0.14; alertBy(4); play('slap'); shake(0.6); msg.textContent = say.dazzled; } else open = Math.min(1, open + n);
  };
  const lid = heave(0.0011, lift, blink);
  const undraw = over((c) => deep(c, 300, () => {
    if (glare > 0) { const q = c.createRadialGradient(LX, LY, 30, LX, LY, 760); q.addColorStop(0, 'rgba(255,255,240,.95)'); q.addColorStop(1, 'rgba(255,240,150,.25)'); c.fillStyle = q; c.fillRect(-400, -500, 1800, 2200); }
    const shut = clamp(1 - show, 0, 1), top = mix(-120, 560, shut), low = mix(1190, 610, shut);
    for (const [y, s] of [[top, 1], [low, -1]]) {
      const shape = (d) => { c.beginPath(); c.moveTo(-600, y - s * 1500 + d); c.lineTo(1600, y - s * 1500 + d); c.lineTo(1600, y - s * 130 + d); c.quadraticCurveTo(500, y + s * 130 + d, -600, y - s * 130 + d); c.closePath(); };
      shape(16 * s); c.fillStyle = 'rgba(10,8,4,.4)'; c.fill(); shape(0); c.fillStyle = '#2a2621'; c.fill(); c.lineWidth = 14; c.strokeStyle = COLOR.PAPER; c.stroke();
      if (s > 0) { c.lineWidth = 9; c.strokeStyle = COLOR.INK; for (let i = -4; i <= 4; i++) { const x = 500 + i * 105, e = y - (i / 10.5) ** 2 * 260 * 0.45; c.beginPath(); c.moveTo(x, e); c.lineTo(x + i * 9, e + 46); c.stroke(); } }
    }
    tab(c, 500, Math.max(120, top + 80), 190, 92, say.tab, glare <= 0); if (!lid.on && glare <= 0) arrow(c, 650, Math.max(120, top + 80), -Math.PI / 2);
    gauge(c, 250, 1060, 500, 28, clamp(t / secs, 0, 1), glare > 0 ? RED : COLOR.BEAM);
  }));
  await loop((dt) => {
    t += dt; warned = Math.max(0, warned - dt);
    if (glare > 0) { glare -= dt; if (glare <= 0) { next = 2 + Math.random() * 2; msg.textContent = say.start; } } else if ((next -= dt) <= 0) { glare = 1.4; msg.textContent = say.flash; hiss({ len: 0.5, vol: 0.4, freq: 5000, type: 'highpass' }); }
    const heavy = (0.2 + t * 0.014 + run.wound * 0.02) * (run.timed ? 1 : 0.5);
    open -= dt * (glare > 0 ? heavy * 0.35 : heavy); show += (open - show) * Math.min(1, dt * 14);
    expect(glare > 0 ? 'glare' : 'lids');
    return open <= 0 || t >= secs;
  });
  expect(); lid.off(); lid.free(); undraw();
  return open > 0;
}

/** 틈이 밝아진 자리에 곧 손전등이 들어온다. hero를 어두운 자리로 옮긴다. pal과 겹쳐도 안 된다. rounds번 가운데 세 번 들키지 않으면 참.
 *  spots: 같은 사이로 늘어선 네 자리 [[이름, x], ...]. from: [hero, pal]이 처음 있는 자리의 번호 */
export async function dodge({ set, hero: you, pal: mate, spots, from, rounds = 7, say: given }) {
  const say = words(given, 'start bumped lit safe spoken'), NAMES = spots.map(([n]) => n), X = spots.map(([, x]) => x), all = spots.map((_, i) => i), end = all.length - 1;
  await stand(set);
  const msg = hint(say.start); ui.replaceChildren(msg, aids(...NAMES.map((n, i) => aid(n, () => go(i)))));
  let [me, pal] = from, lit = [], safe = 0, phase = 'warn', left = 0, round = 0, caught = 0;
  const go = (i) => { if (phase === 'warn' && i !== me) { change({ [you]: { x: X[i], dir: i > me ? 1 : -1 } }); me = i; play('swish'); buzz(10); } };
  const time = () => (2.6 - round * 0.17 - run.wound * 0.07) * (run.timed ? 1 : 2), any = (list) => list[Math.floor(Math.random() * list.length)];
  const deal = () => {
    pal = any(all.filter((i) => i !== pal)); change({ [mate]: { x: X[pal] } });
    const rest = all.filter((i) => i !== pal); safe = any(rest); lit = rest.filter((i) => i !== safe); phase = 'warn'; left = time();
    aloud(say.spoken(lit.map((i) => NAMES[i]).join(', '), NAMES[pal]));
    hiss({ len: 0.08, vol: 0.6, freq: 380 }); hiss({ at: 0.24, len: 0.08, vol: 0.6, freq: 380 });
  };
  const undraw = over((c) => {
    for (const i of lit) {
      if (phase === 'warn') deep(c, -20, () => { const on = clamp(1 - left / time(), 0, 1); c.fillStyle = `rgba(255,233,92,${0.4 + 0.55 * on})`; for (const d of [-52, 0, 52]) c.fillRect(X[i] + d - 6, 90, 12, 330 + 220 * on); });
      else deep(c, 210, () => { c.fillStyle = 'rgba(255,240,130,.55)'; c.beginPath(); c.moveTo(X[i] - 40, 20); c.lineTo(X[i] + 40, 20); c.lineTo(X[i] + 120, 1040); c.lineTo(X[i] - 120, 1040); c.closePath(); c.fill(); });
    }
    deep(c, 260, () => { NAMES.forEach((n, i) => tab(c, X[i], 1070, 186, 74, n, phase === 'warn' && i !== me)); gauge(c, 250, 90, 500, 24, Math.min(1, round / rounds)); });
  });
  const unhand = hands({ down: (x) => { go(clamp(Math.round((x - X[0]) / (X[1] - X[0])), 0, end)); return true; } });
  const off = keys({ ...Object.fromEntries(all.map((i) => [i + 1, () => go(i)])), ArrowLeft: () => go(Math.max(0, me - 1)), ArrowRight: () => go(Math.min(end, me + 1)) });
  deal();
  await loop((dt) => {
    left -= dt; expect(phase === 'warn' ? (me === safe ? 'hidden' : `hide${safe}`) : 'hidden');
    if (left <= 0 && phase === 'warn') {
      phase = 'lit'; left = 0.75; round++;
      if (lit.includes(me) || me === pal) {
        caught++; alertBy(12); play('slap'); shake(0.8); flash(true); dolls.get(you)?.flinch('startled', 900);
        msg.textContent = me === pal ? say.bumped : say.lit;
      } else { play('tick'); if (!caught) msg.textContent = say.safe; }
    } else if (left <= 0) { if (round >= rounds || caught >= 3) return true; deal(); }
    return false;
  });
  expect(); off(); unhand(); undraw(); play(caught < 3 ? 'win' : 'crash'); await wait(300);
  return caught < 3;
}

/** 기둥 뒤에서 다음 기둥 뒤로 hero를 민다. guard가 가까울 때 움직이면 들킨다. know: 순찰을 알아 두었으면 늘 보인다. 끝까지 가면 참. */
export async function slip({ set, hero: me, guard, know, say: given }) {
  const say = words(given, 'start caught lost', { aid: '다음 기둥으로', steps: '발소리', exit: '출구', push: '밀기' }), POST = [0.08, 0.29, 0.5, 0.71, 0.92];
  await stand(set);
  const go = () => { if (!going && stun <= 0 && at0 < 4) { going = true; play('swish'); } }, msg = hint(say.start); ui.replaceChildren(msg, aid(say.aid, go));
  const hero = dolls.get(me), man = dolls.get(guard); man.outside = true;
  let at0 = 0, x = POST[0], going = false, gx = man.t.x / 1000, dir = -1, rest = 0, foot = 0, caught = 0, stun = 0, far = 1;
  const off = keys({ ' ': go, Enter: go, ArrowRight: go });
  const undraw = over((c) => {
    if (know || far < 0.34) { man.draw(c); deep(c, 75, () => { c.fillStyle = 'rgba(255,240,130,.42)'; c.beginPath(); c.moveTo(gx * 1000 + dir * 40, 760); c.lineTo(gx * 1000 + dir * 190, 660); c.lineTo(gx * 1000 + dir * 190, 980); c.closePath(); c.fill(); }); }
    deep(c, 190, () => { for (const p of POST) { const X = p * 1000; c.fillStyle = 'rgba(20,14,6,.4)'; c.fillRect(X - 26, 20, 74, 1000); c.fillStyle = '#7d8c9b'; c.strokeStyle = COLOR.INK; c.lineWidth = 6; c.fillRect(X - 36, 0, 72, 1010); c.strokeRect(X - 36, 0, 72, 1010); c.fillStyle = 'rgba(250,247,238,.35)'; c.fillRect(X - 28, 0, 14, 1007); } });
    deep(c, 230, () => {
      strip(c, 300, 90, 400, 28, clamp(1 - far * 1.4, 0.04, 1), far < 0.24 ? RED : COLOR.BEAM);
      c.fillStyle = COLOR.PAPER; c.font = '400 36px "Black Han Sans", sans-serif'; c.textAlign = 'right'; c.fillText(say.steps, 286, 117); tab(c, 895, 180, 150, 74, say.exit, false);
      if (!going && at0 < 4) { const X = clamp(x * 1000 + 105, 150, 850); tab(c, X, 1040, 230, 86, say.push, far >= 0.24 && stun <= 0); arrow(c, X + 150, 1040, 0, 0.7); }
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
        caught++; nabbed(15); going = false; x = POST[at0]; stun = 1.2; dir = gx > x ? 1 : -1; rest = 0;
        msg.textContent = caught < 3 ? say.caught : say.lost;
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

/** foe가 다가올 때 무대를 누르고 있으면 hero가 숨을 참는다. 숨이 다하면 기침이 난다. rounds번 지나가는 동안 세 번 들키지 않으면 참. */
export async function breath({ set, hero: me, foe, rounds = 4, say: given }) {
  const say = words(given, 'start near gasp', { aid: '숨을 참는다', steps: '발소리', lung: '남은 숨', holding: '참는 중', hold: '누르고 있기' });
  await stand(set);
  const msg = hint(say.start), b = aid(say.aid); ui.replaceChildren(msg, b);
  const h = squeeze(b, [' ', 'Enter']), man = dolls.get(foe), hero = dolls.get(me); let lung = 1, d = 0, phase = 'far', left = 1.8, pass = 0, caught = 0, foot = 0, choke = 0, held = false;
  const spotted = () => { caught++; choke = 1.6; nabbed(12); if (caught < 3) msg.textContent = say.near; };
  const undraw = over((c) => deep(c, 240, () => {
    strip(c, 330, 150, 440, 30, d, d > 0.72 ? RED : COLOR.BEAM, say.steps); strip(c, 330, 204, 440, 30, lung, lung < 0.3 ? RED : '#9fd0ff', say.lung);
    tab(c, 640, 1060, 300, 96, held ? say.holding : say.hold, d > 0.45);
  }));
  await loop((dt) => {
    left -= dt; choke -= dt; held = h.on && choke <= 0; const goal = { far: 0.12, come: 1, near: 1, go: 0.12 }[phase]; d += clamp(goal - d, -dt * 0.75, dt * 0.75);
    if (left <= 0) { if (phase === 'far') { phase = 'come'; left = 1.2; } else if (phase === 'come') { phase = 'near'; left = 1.1 + Math.random() * 0.9; } else if (phase === 'near') { phase = 'go'; left = 1; pass++; } else { phase = 'far'; left = 0.9 + Math.random() * 1.4; } }
    lung = clamp(lung + (held ? -dt / (run.timed ? 3.3 : 5) : dt / 2.4), 0, 1); const near = d > 0.72;
    if (held && lung <= 0) { choke = 0.7; play('slap'); msg.textContent = say.gasp; if (near) spotted(); }
    if (near && !held && choke <= 0) spotted();
    if ((foot -= dt) <= 0) { foot = 0.46; hiss({ len: 0.08, vol: clamp(d * 0.8, 0.05, 0.8), freq: 420 }); if (held) play('beat'); }
    man.t.x = mix(1240, 640, d); man.dir = phase === 'go' ? 1 : -1; man.trot = Math.abs(goal - d) > 0.05 ? 0.4 : 0; hero.look(choke > 0 ? 'hurt' : held ? 'startled' : '');
    expect(d > 0.55 ? 'hold' : 'breathe'); return pass >= rounds && phase === 'go' ? true : caught >= 3;
  });
  expect(); h.end(); man.trot = 0; play(caught < 3 ? 'win' : 'crash'); await wait(200); h.free(); undraw();
  return caught < 3;
}

/** 무대를 누르고 있으면 사람을 업고 나아간다. 빛이 지날 때는 손을 떼어 엎드리고, 업힌 사람의 팔이 풀리기 전에 쉰다. 세 번 들키지 않으면 참.
 *  up, low: 업고 걷는 그림과 엎드린 그림. drain: 팔에서 힘이 빠지는 빠르기 */
export async function carry({ set, up, low, drain, say: given }) {
  const say = words(given, 'start slipped lit grip goal', { aid: '업고 나아간다', going: '나아가는 중', hold: '누르고 있기' });
  await stand(set);
  const msg = hint(say.start), b = aid(say.aid); ui.replaceChildren(msg, b);
  const h = squeeze(b, [' ', 'Enter', 'ArrowRight'], () => { tired = false; }), tires = drain + run.wound * 0.02, pace = run.timed ? 1 : 0.65; let x = 0.06, grip = 1, t = 0, caught = 0, safe = 0, foot = 0, beam = 0.5, on = false, tired = false;
  const sweep = (t) => 0.5 + 0.56 * Math.sin(t * 0.95) + 0.1 * Math.sin(t * 2.3);
  const undraw = over((c) => {
    const X = 60 + x * 880, B = 60 + beam * 880;
    deep(c, 150, () => { const img = picture(on ? up : low), k = on ? 0.62 : 0.68, hop = on && !calm.matches ? Math.abs(Math.sin(t * 8)) * 9 : 0, w = img.width * k, hh = img.height * k; c.save(); c.translate(X, 1000 - hop); if (on) c.rotate(Math.sin(t * 8) * 0.02); c.save(); c.globalAlpha = 0.35; c.filter = 'brightness(0)'; c.drawImage(img, -w / 2 + 12, -hh + 12, w, hh); c.restore(); c.drawImage(img, -w / 2, -hh, w, hh); c.restore(); });
    deep(c, 200, () => { c.fillStyle = 'rgba(255,236,120,.42)'; c.beginPath(); c.moveTo(B + 20, 40); c.lineTo(B + 50, 40); c.lineTo(B + 78, 1040); c.lineTo(B - 78, 1040); c.closePath(); c.fill(); });
    deep(c, 240, () => { strip(c, 370, 150, 400, 28, grip, grip < 0.3 ? RED : COLOR.BEAM, say.grip); tab(c, 890, 270, 110, 74, say.goal, false); tab(c, 500, 1090, 300, 90, on ? say.going : say.hold, Math.abs(beam - x) > 0.2); });
  });
  await loop((dt) => {
    t += dt * pace; safe -= dt; beam = sweep(t); on = h.on && !tired; const lit = Math.abs(beam - x) < 0.085;
    if (on && grip > 0) { x += dt * 0.062; grip = Math.max(0, grip - tires * dt); if ((foot -= dt) <= 0) { foot = 0.4; hiss({ len: 0.06, vol: 0.3, freq: 900 }); } } else grip = Math.min(1, grip + dt * 0.4);
    if (on && grip <= 0) { h.drop(); tired = h.touch; x = Math.max(0.06, x - 0.06); alertBy(5); play('thud'); shake(0.6); msg.textContent = say.slipped; grip = 0.35; }
    if (lit && on && safe <= 0) { caught++; safe = 1.8; nabbed(14); msg.textContent = say.lit; }
    const soon = sweep(t + 0.35); expect(Math.abs(beam - x) < 0.13 || Math.abs(soon - x) < 0.13 || grip < 0.15 || (!on && grip < 0.6) ? 'low' : 'walk'); return x >= 0.94 || caught >= 3;
  });
  expect(); h.end(); play(caught < 3 ? 'win' : 'crash'); await wait(300); h.free(); undraw();
  return caught < 3;
}

/** 겹겹이 다가오는 물결 사이로 뗏목을 좌우로 끈다. 부딪힌 횟수를 돌려준다(네 번이면 끝난다). 소용돌이는 끌어당긴다.
 *  crew: 뗏목에 탄 인형들(set에 outside로 세운다). raft, rock, fin: 뗏목, 바위, 가로지르는 것의 그림. heavy: 뗏목이 말을 듣는 정도. chase: 탐조등이 쫓아온다 */
export async function sail({ set, crew, raft, rock, fin, heavy, chase, secs = 26, say: given }) {
  const say = words(given, `start rock fin${chase ? ' lit' : ''}`, { west: '왼쪽으로', east: '오른쪽으로', left: '건너편까지' });
  await stand(set);
  const msg = hint(say.start), wb = aid(say.west), eb = aid(say.east); ui.replaceChildren(msg, aids(wb, eb));
  const west = hold(wb, ['ArrowLeft']), east = hold(eb, ['ArrowRight']), people = crew.map((w) => dolls.get(w)), slow = run.timed ? 1 : 0.68, speed = (chase ? 0.44 : 0.37) * slow, Y = 0.76, r = 0.06;
  let x = 0.5, v = 0, t = 0, hits = 0, safe = 0, next = 1.4, gap = 0.5, lit = 0, foam = 0, goal = null, from = 0.5, beam = 0.5; const things = [], lanes = [];
  // 앞으로 올수록 크고 아래에 놓인다. y는 0이 수평선, Y가 뗏목
  const far = (y) => Math.max(0, (y + 0.14) / (Y + 0.14)), size = (y) => 0.22 + 0.78 * far(y) ** 1.5, sy = (y) => 430 + 520 * far(y) ** 1.6, sx = (X, y) => 500 + (X - 0.5) * 1000 * (0.36 + 0.5 * far(y) ** 1.3), depth = (y) => mix(-20, 200, Math.min(1.2, far(y)));
  const wave = (c, i) => { const y = ((i / 7 + foam) % 1) * 1.3 - 0.14, k = size(y), Y1 = sy(y) + 26 * k, off = Math.sin(t * 1.3 + i * 2) * 26 + i * 47; return [y, () => { c.beginPath(); c.moveTo(-160, Y1); const w = 130 * k; for (let X = -160 - (((off % w) + w) % w); X < 1160; X += w) c.quadraticCurveTo(X + w * 0.5, Y1 - 46 * k, X + w, Y1); c.lineTo(1160, 1400); c.lineTo(-160, 1400); c.closePath(); c.fillStyle = ['#2f5b86', '#28507a', '#35648f'][i % 3]; c.globalAlpha = clamp((y + 0.14) * 9, 0, 1) * clamp((1.16 - y) * 5, 0, 1); c.fill(); c.lineWidth = 6 * k + 1; c.strokeStyle = COLOR.PAPER; c.stroke(); c.globalAlpha = 1; }]; };
  const stuff = (c, o) => { const k = size(o.y) * o.r / 0.06, X = sx(o.x, o.y), Y1 = sy(o.y) + 22 * size(o.y); if (o.kind === 'whirl') { c.lineWidth = 7 * k; c.strokeStyle = COLOR.PAPER; for (let q = 1; q < 4; q++) { c.beginPath(); c.ellipse(X, Y1, 34 * q * k, 13 * q * k, 0, t * 3 + q, t * 3 + q + 4.4); c.stroke(); } return; } const still = o.kind === 'rock', img = picture(still ? rock : fin), K = (still ? 0.62 : 0.72) * k, w = img.width * K, hh = img.height * K; c.save(); c.translate(X, Y1); if (o.vx > 0) c.scale(-1, 1); c.drawImage(img, -w / 2, -hh, w, hh); c.restore(); };
  const undraw = over((c) => {
    c.save(); { const [a, b] = at(36, 0, -28), [d, e] = at(964, 1100, 60); c.beginPath(); c.rect(a, b, d - a, e - b); c.clip(); }
    const list = [...Array.from({ length: 7 }, (_, i) => wave(c, i)), ...things.map((o) => [o.y, () => stuff(c, o)])];
    list.push([Y, () => { const X = sx(x, Y), Y1 = sy(Y) + 34 + (calm.matches ? 0 : Math.sin(t * 2.6) * 8), img = picture(raft), k = 0.82; c.save(); c.translate(X, Y1); c.rotate(clamp(v, -0.5, 0.5) * 0.35); c.translate(-X, -Y1); if (safe > 0 && Math.floor(t * 9) % 2) c.globalAlpha = 0.45; people.forEach((d, i) => { d.p.x = d.t.x = X + (i - (people.length - 1) / 2) * 84; d.p.lift = d.t.lift = 1000 - Y1 + img.height * k * 0.8; d.lay(); d.draw(c); }); c.drawImage(img, X - img.width * k / 2, Y1 - img.height * k, img.width * k, img.height * k); c.restore(); }]);
    if (chase) list.push([Y - 0.01, () => { c.fillStyle = 'rgba(255,236,120,.34)'; const X = sx(0.5 + (beam - 0.5) * 0.76, Y); c.beginPath(); c.moveTo(500 + (beam - 0.5) * 300, 430); c.lineTo(X - 120, sy(Y) + 60); c.lineTo(X + 120, sy(Y) + 60); c.closePath(); c.fill(); }]);
    list.sort((a, b) => a[0] - b[0]).forEach(([y, f]) => deep(c, depth(y) * 0.6, f)); c.restore();
    deep(c, 240, () => { strip(c, 340, 150, 400, 28, clamp((t * slow) / secs, 0, 1), COLOR.BEAM, say.left); if (t < 3) { const X = sx(x, Y); arrow(c, X + 210, 900, 0, 0.9); arrow(c, X - 210, 900, Math.PI, 0.9); } });
  });
  const unhand = hands({ down: (px) => { goal = clamp(0.5 + (px - 500) / 860, 0.07, 0.93); from = goal; return true; }, move: (dx) => { goal = clamp(from + dx / 860, 0.07, 0.93); }, up: () => { goal = null; } });
  const bump = (text, sound) => { hits++; safe = 1.5; nabbed(8, sound); msg.textContent = text; };
  await loop((dt) => {
    t += dt; safe -= dt; const push = goal != null ? clamp((goal - x) * 9, -1, 1) : east.on - west.on;
    v += push * 2.6 * heavy * dt; v *= 1 - 2.4 * dt; x = clamp(x + v * dt, 0.07, 0.93); if (x <= 0.07 || x >= 0.93) v = 0; foam += dt * speed * 0.7 * (calm.matches ? 0.4 : 1);
    if ((next -= dt * slow) <= 0 && t * slow < secs - 2.5) { // 줄마다 지나갈 틈을 하나 남기고, 틈은 한 번에 멀리 옮겨 가지 않는다
      next = chase ? 1.15 : 1.4; gap = clamp(gap + (Math.random() - 0.5) * 0.62, 0.17, 0.83); lanes.push({ y: -0.12, gap });
      for (let i = 0; i < 6; i++) { const X = (i + 0.5) / 6 + (Math.random() - 0.5) * 0.05; if (Math.abs(X - gap) > 0.19 && Math.random() < 0.62) things.push({ kind: 'rock', x: X, y: -0.12, r: 0.045 + Math.random() * 0.03 }); }
      const more = Math.random(); if (more < 0.3) things.push({ kind: 'fin', x: gap < 0.5 ? 1.05 : -0.05, y: -0.32, r: 0.05, vx: (gap < 0.5 ? -1 : 1) * 0.13 }); else if (more < 0.52) things.push({ kind: 'whirl', x: clamp(gap + (Math.random() - 0.5) * 0.5, 0.1, 0.9), y: -0.35, r: 0.085 });
    }
    if (chase) { beam = 0.5 + 0.44 * Math.sin(t * 0.8 * slow) + 0.08 * Math.sin(t * 2.1); const X = 0.5 + (beam - 0.5) * 0.76; if (Math.abs(x - X) < 0.05 && Math.abs(beam - 0.5) > 0.1) lit += dt; else lit = Math.max(0, lit - dt); if (lit > 0.9 && safe <= 0) { lit = 0; bump(say.lit, 'gun'); } }
    for (const o of lanes) o.y += speed * dt; while (lanes[0]?.y > Y + 0.08) lanes.shift();
    for (const o of things) {
      o.y += speed * dt; if (o.vx) o.x += o.vx * dt * slow; const dx = o.x - x, dy = o.y - Y, near = Math.hypot(dx, dy);
      if (o.kind === 'whirl') { if (near < o.r * 1.9) v += Math.sign(dx) * dt * 0.8; } else if (safe <= 0 && near < o.r * 0.85 + r) bump(say[o.kind], 'crash');
    }
    while (things[0]?.y > 1.2) things.shift();
    const to = lanes[0]?.gap ?? 0.5, ahead = x + v * 0.3; expect(ahead < to - 0.04 ? 'rowE' : ahead > to + 0.04 ? 'rowW' : 'row'); return t * slow >= secs || hits >= 4;
  });
  expect(); west.end(); east.end(); play(hits < 4 ? 'win' : 'crash'); await wait(350); unhand(); undraw(); for (const w of crew) dolls.delete(w);
  return hits;
}
