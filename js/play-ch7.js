// 7장 「바다」. 통을 엮은 뗏목으로 2킬로미터. 무엇을 버리고 무엇을 지킬지가 마지막 장을 정한다.
import {
  run, stage, ui, make, clamp, loop, play, rain, again, flash, alertBy, hurt, onward, calm, wait, hold, board, disc, beat,
  ask, hint, pic, keep, report, finale, ready, route,
} from './play-engine.js';
import { ME, DAD } from './play-ch6.js';

const NIGHT = { tint: 'night' }, DUSK = { tint: 'dusk' }, LAMP = { tint: 'lamp' }, SUN = { tint: 'sun' };
const ROUTES = { kept: '장부를 지켰다', thrown: '장부를 바다에 던졌다', bare: '처음부터 빈손이었다' };
const crew = () => 1 + !run.flags.left + !!run.flags.pair;

/* ---------- 뗏목 몰기 ---------- */
const GAB = { img: pic('images/play/206.webp'), at: [435, 500, 105] };
const SEA = 26; // 초
/** 바위와 상어를 피해 좌우로 저어 간다. chase면 탐조등까지 피한다. 부딪힌 횟수를 돌려준다. */
async function sail(chase) {
  const who = [ME, !run.flags.left && DAD, run.flags.pair && GAB].filter(Boolean);
  await ready(...who.map(({ img }) => img));
  const { c, g, end } = board(innerWidth < innerHeight ? 0.86 : 1.5, '밤바다의 뗏목');
  const msg = hint(chase ? '순시선이 쫓아온다! 바위 사이로 달아나라. 노란 불빛에 오래 머물면 총알이 날아온다.' : '왼쪽과 오른쪽을 누르고 있으면 그쪽으로 젓는다. 바위와 상어를 피하고, 소용돌이는 끌어당기니 조심해라.');
  const bar = make('div', 'gauge thin'), row = make('div', 'opts'); bar.innerHTML = '<i style="left:0"></i><em>건너편까지</em>';
  let push = 0, one = 0, x = 0.5, v = 0, t = 0, hits = 0, safe = 0, next = 1.4, gap = 0.5, lit = 0, foam = 0;
  const things = [];
  row.append(make('button', 'act', '◀ 왼쪽으로'), make('button', 'act', '오른쪽으로 ▶'));
  const west = hold(row.firstChild, ['ArrowLeft']), east = hold(row.lastChild, ['ArrowRight']);
  ui.replaceChildren(msg, bar, row);
  const heavy = (run.flags.drum ? 0.86 : 1) * (1.12 - who.length * 0.08), slow = run.timed ? 1 : 0.68, speed = (chase ? 0.44 : 0.37) * slow, r = 0.06;
  await loop((dt) => {
    t += dt; safe -= dt;
    // 둘 다 누르면 나중에 누른 쪽으로 간다
    if (west.on && east.on) push = -one; else { push = east.on - west.on; one = push || one; }
    v += push * 2.6 * heavy * dt; v *= 1 - 2.4 * dt; x = clamp(x + v * dt, 0.07, 0.93);
    if (x <= 0.07 || x >= 0.93) v = 0;
    // 줄마다 지나갈 틈을 하나 남기고, 틈은 한 번에 멀리 옮겨 가지 않는다
    if ((next -= dt * slow) <= 0 && t * slow < SEA - 2.5) {
      next = chase ? 1.15 : 1.4; gap = clamp(gap + (Math.random() - 0.5) * 0.62, 0.17, 0.83);
      for (let i = 0; i < 6; i++) { const px = (i + 0.5) / 6 + (Math.random() - 0.5) * 0.05; if (Math.abs(px - gap) > 0.19 && Math.random() < 0.62) things.push({ kind: 'rock', x: px, y: -0.12, r: 0.045 + Math.random() * 0.03, s: Math.random() * 6 }); }
      const more = Math.random();
      if (more < 0.3) things.push({ kind: 'shark', x: gap < 0.5 ? 1.05 : -0.05, y: -0.32, r: 0.04, vx: (gap < 0.5 ? -1 : 1) * 0.13 }); else if (more < 0.52) things.push({ kind: 'whirl', x: clamp(gap + (Math.random() - 0.5) * 0.5, 0.1, 0.9), y: -0.35, r: 0.085 });
    }
    const W = c.width, H = c.height, wide = W / H, Y = 0.76;
    foam += dt * speed * (calm.matches ? 0.3 : 1);
    g.fillStyle = '#12314f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgb(195 215 235 / .38)'; g.lineWidth = Math.max(1, H * 0.004);
    for (let i = 0; i < 26; i++) { const wx = ((i * 0.377) % 1) * W, wy = ((i * 0.619 + foam) % 1.1 - 0.05) * H, l = W * 0.05; g.beginPath(); g.moveTo(wx - l, wy); g.quadraticCurveTo(wx - l / 2, wy - H * 0.02, wx, wy); g.quadraticCurveTo(wx + l / 2, wy + H * 0.02, wx + l, wy); g.stroke(); }
    if (chase) {
      const beam = 0.5 + 0.44 * Math.sin(t * 0.8 * slow) + 0.08 * Math.sin(t * 2.1);
      g.fillStyle = 'rgb(251 238 107 / .34)'; g.beginPath(); g.moveTo(W * 0.5, H * 1.05); g.lineTo(W * (beam - 0.11), -5); g.lineTo(W * (beam + 0.11), -5); g.closePath(); g.fill();
      const at = 0.5 + (beam - 0.5) * (1.05 - Y) / 1.05; // 뗏목 높이에서 빛의 자리
      if (Math.abs(x - at) < 0.05 && Math.abs(beam - 0.5) > 0.1) lit += dt; else lit = Math.max(0, lit - dt);
      if (lit > 0.9 && safe <= 0) { lit = 0; bump('총알이 통을 스쳤다! 불빛에서 벗어나라.', 'gun'); }
    }
    for (const o of things) {
      o.y += speed * dt; if (o.vx) o.x += o.vx * dt * slow;
      const px = o.x * W, py = o.y * H, R = o.r * H, dx = (o.x - x) * wide, dy = o.y - Y, near = Math.hypot(dx, dy);
      if (o.kind === 'rock') {
        g.beginPath(); for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + o.s, q = R * (0.82 + 0.3 * Math.abs(Math.sin(k * 2.4 + o.s))); g.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); }
        g.closePath(); g.fillStyle = '#c3cfd8'; g.fill(); g.lineWidth = H * 0.008; g.strokeStyle = '#0c0c0c'; g.stroke();
        g.lineWidth = H * 0.005; for (const d of [-0.35, 0, 0.35]) { g.beginPath(); g.moveTo(px + R * d, py - R * 0.4); g.lineTo(px + R * (d + 0.2), py + R * 0.5); g.stroke(); }
      } else if (o.kind === 'shark') {
        const s = Math.sign(o.vx); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(px - s * R, py + R * 0.6); g.quadraticCurveTo(px - s * R * 0.1, py - R * 0.5, px + s * -R * 0.5, py - R * 1.3); g.quadraticCurveTo(px + s * R * 0.7, py - R * 0.7, px + s * R, py + R * 0.6); g.closePath(); g.fill(); g.lineWidth = H * 0.008; g.strokeStyle = '#0c0c0c'; g.stroke();
      } else {
        g.lineWidth = H * 0.007; g.strokeStyle = '#a9c7e4'; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(px, py, (R * k) / 3, t * 3 + k, t * 3 + k + 4.4); g.stroke(); }
        if (near < o.r * 1.9) v += Math.sign(o.x - x) * dt * 0.8;
      }
      if (o.kind !== 'whirl' && safe <= 0 && near < o.r * 0.85 + r) bump(o.kind === 'rock' ? '바위에 부딪혔다! 통 하나가 우그러졌다.' : '상어가 뗏목을 들이받았다!', 'crash');
    }
    while (things[0]?.y > 1.2) things.shift();
    // 뗏목: 통 셋과 탄 사람들
    const px = x * W, py = Y * H, R = r * H, tilt = clamp(v, -0.5, 0.5) * 0.5;
    g.save(); g.translate(px, py); g.rotate(tilt); if (safe > 0 && Math.floor(t * 9) % 2) g.globalAlpha = 0.45;
    g.lineWidth = H * 0.007; g.strokeStyle = '#0c0c0c'; g.fillStyle = '#8d99a6';
    for (const d of [-0.9, 0, 0.9]) { g.beginPath(); g.roundRect(d * R - R * 0.4, -R * 1.2, R * 0.8, R * 2.4, R * 0.25); g.fill(); g.stroke(); }
    g.fillStyle = '#fff'; for (const d of [-0.75, 0.55]) { g.fillRect(-R * 1.4, d * R, R * 2.8, R * 0.22); g.strokeRect(-R * 1.4, d * R, R * 2.8, R * 0.22); }
    who.forEach((f, i) => disc(g, f, (i - (who.length - 1) / 2) * R * 1.05, i % 2 ? -R * 0.35 : R * 0.1, R * 0.62, i ? '#fff' : '#fbee6b'));
    g.restore();
    bar.firstChild.style.width = `${clamp((t * slow) / SEA, 0, 1) * 100}%`;
    return t * slow >= SEA || hits >= 4;
  });
  function bump(text, sound) { hits++; safe = 1.5; alertBy(8); play(sound); flash(true); again(stage, 'shake'); msg.textContent = text; }
  west.end(); east.end();
  play(hits < 4 ? 'win' : 'crash'); await wait(350); end();
  return hits;
}

/* ---------- 장면 ---------- */
const RAFT = () => (crew() === 3 ? [206, 'B'] : crew() === 2 && !run.flags.left ? [206, 'A'] : [159, 'A']);
export const scenes = {
  async h1() {
    keep('h1'); rain(false);
    const { uniform, harbor, left } = run.flags;
    await beat(135, 'A', { ...NIGHT, from: 'left', sound: 'steps', tell: uniform
      ? '배는 떠나지 못했다. 비상벨에 놀란 선장이 닻을 다시 내린 것이다. 우리는 갑판에서 뛰어내려 바위 해안으로 달렸다.'
      : `담 밖은 바위투성이 해안이다. 뒤에서 개 짖는 소리가 들린다.${left ? ' 돌아보지 않으려고 이를 악물었다.' : ''}` });
    await beat(135, 'C', { ...NIGHT, from: 'right', sound: 'thunder', say: [[0, '항구다.\n본토까지 2킬로미터.']] });
    if (!uniform) {
      const go = await ask({ text: `항구 끝에 오두막 창고가 보인다. ${harbor ? '군복을 숨겨 둔 곳이다. ' : '무엇이 있을지는 모른다. '}들르면 그만큼 추격이 가까워진다.`, names: ['창고에 들른다', '바로 물가로 간다'], late: 1 });
      if (go === 0) {
        run.flags.uniform = true; alertBy(harbor ? 8 : 20);
        await beat(166, 'B', { ...NIGHT, from: 'left', sound: 'keys', tell: harbor ? '문 뒤의 바구니를 들추자 군복이 그대로 있었다.' : '캄캄한 선반을 한참 더듬었다. 세탁소로 갈 장교 군복이 걸려 있었다.' });
        await beat(166, 'D', { ...NIGHT, from: 'right', sound: 'steps', tell: '군복을 기름종이에 싸서 등에 묶었다. 불빛이 부두 끝에서 흔들린다.' });
      }
    }
    return 'h2';
  },
  async h2() {
    keep('h2');
    const n = crew();
    const pickOne = await ask({ text: `무엇을 엮어 뗏목을 만들까? 탈 사람은 ${['', '나 하나', '둘', '셋'][n]}이다.`, names: ['드럼통: 튼튼하지만 둔하다', '세제통: 가볍지만 약하다'], late: 0 });
    run.flags.drum = pickOne === 0;
    if (pickOne) await beat(131, 'A', { ...NIGHT, from: 'left', sound: 'keys', tell: '빈 세제통을 그물로 묶었다. 물에 띄우자 나뭇잎처럼 가볍게 돌았다.' });
    else await beat(159, 'A', { ...NIGHT, from: 'left', sound: 'thud', tell: '드럼통 셋을 밧줄로 묶고 문짝을 얹었다. 어른 셋이 타도 가라앉지 않는다고 했다.' });
    await beat(...RAFT(), { ...NIGHT, from: 'up', sound: 'thunder', tell: n === 1 ? '혼자다. 노를 저을 때마다 벽 두드리던 소리가 귓가에 맴돌았다.' : `파도가 뗏목을 들었다 놓았다. ${run.flags.pair ? '가브리엘이 이를 드러내고 웃었다. “비행기보다는 낫군!”' : '아버지가 밧줄을 손목에 감았다. “내 걱정 말고 앞을 봐라.”'}` });
    rain(true);
    keep('h2sea');
    return 'h2sea';
  },
  async h2sea() {
    rain(true);
    const hits = await sail(false), limit = run.flags.drum ? 3 : 2;
    if (hits >= limit) {
      hurt();
      await beat(...RAFT(), { ...NIGHT, sound: 'crash', shake: true, flash: true, tell: '통 하나가 떨어져 나갔다. 나는 물에 뛰어들어 남은 통을 몸으로 묶었다. 무언가 차가운 것이 다리를 스쳤다.' });
    } else await beat(...RAFT(), { ...NIGHT, sound: 'swish', tell: '섬의 불빛이 주먹만 해졌다. 절반은 왔다. 그때 뒤에서 엔진 소리가 들렸다.' });
    return 'h3';
  },
  async h3() {
    keep('h3'); rain(true);
    const { book, left } = run.flags;
    await beat(207, 'A', { ...NIGHT, sound: 'siren', shake: true, flash: true, tell: book
      ? '순시선이다. 뱃머리에 코르테로가 서 있다. “장부를 내놔라! 그것만 주면 너희는 못 본 걸로 하지!”'
      : '순시선이다. 뱃머리에 코르테로가 서 있다. “살아서는 못 건넌다, 호머!”' });
    if (book) {
      const go = await ask({ text: `저 배에 받히면 모두 가라앉는다. 장부는 다이애나를 무너뜨릴 가장 확실한 증거다.${left ? '' : ' 아버지는 아무 말 없이 나를 보고 있다.'}`, names: ['장부를 던진다', '바위 사이로 달아난다'], late: 1 });
      if (go === 0) {
        run.flags.book = false; run.flags.thrown = true; route('thrown');
        await beat(257, 'A', { ...NIGHT, from: 'left', sound: 'beat', sound2: 'swish', hit: 7, tell: '나는 장부를 있는 힘껏 던졌다. 불빛이 그쪽으로 돌아갔다. 코르테로는 물에 뛰어들 듯 몸을 내밀었다. 우리는 어둠 속으로 미끄러졌다.' });
        return 'h4';
      }
    }
    keep('h3run');
    return 'h3run';
  },
  async h3run() {
    rain(true);
    const hits = await sail(true), { book } = run.flags;
    route(book ? 'kept' : 'bare');
    if (hits >= (run.flags.drum ? 3 : 2)) {
      hurt();
      await beat(148, 'A', { ...NIGHT, sound: 'crash', shake: true, flash: true, say: [[0, '뗏목이 부서졌다.\n하지만 발이 바닥에 닿았다.']], tell: `코르테로의 배도 암초에 걸려 멈춰 섰다. ${book ? '장부는 기름종이 덕에 가장자리만 젖었다.' : '욕설이 파도에 묻혔다.'}`, clue: book ? 'book' : '' });
    } else await beat(207, 'A', { ...NIGHT, from: 'right', sound: 'crash', shake: true, tell: `쿵. 순시선이 암초에 올라탔다. 코르테로의 욕설이 파도에 묻혔다.${book ? ' 장부는 젖지 않았다.' : ''}`, clue: book ? 'book' : '' });
    return 'h4';
  },
  async h4() {
    keep('h4'); rain(false);
    const { thrown, left, pair } = run.flags;
    if (crew() === 1) await beat(148, 'A', { ...DUSK, from: 'up', sound: 'swish', say: [[0, '바다를 건넜다.\n나 혼자서.']] });
    else await beat(258, 'A', { ...DUSK, from: 'up', sound: 'swish', tell: '바다를 건넜다. 살아서, 함께.' });
    if (thrown && !left) {
      await beat(148, 'B', { ...DUSK, from: 'left', sound: 'beat', tell: `증거는 이제 없다. 젖은 모래 위에 누워 아버지가 말했다. “종이는 또 만들면 된다. 너는 못 만들어.”${pair ? ' 가브리엘이 하늘을 보고 웃었다.' : ''}` });
      const go = await ask({ text: '장부 없이 다이애나와 맞설 수 있을까? 이대로 이름을 바꾸고 사라질 수도 있다.', names: ['조용히 살기로 한다', '그래도 미술관으로 간다'], calmly: true });
      if (go === 0) return 'h4end';
    }
    return 'h5';
  },
  // 엔딩 3
  async h4end() {
    const { pair } = run.flags;
    await beat(212, 'B', { ...SUN, from: 'up', sound: 'swish', tell: '남쪽의 작은 어촌. 아무도 우리의 옛 이름을 모른다. 나는 그물을 깁고, 아버지는 날마다 바다를 본다.' });
    await beat(212, 'B', { ...DUSK, from: 'left', sound: 'swish', tell: `${pair ? '저녁이면 가브리엘이 고친 배에서 엔진 소리가 난다.' : '여름이면 안경 쓴 손님이 가방을 들고 찾아온다. 앨리스다.'} 신문에는 다이애나의 미술관이 상을 받았다는 기사가 실렸다. 아버지는 신문지로 생선을 쌌다.` });
    await beat(212, 'B', { ...SUN, from: 'slam', sound: 'win', tell: '바다가 가져간 것과 돌려준 것을 헤아려 본다. 나는 이 셈이 마음에 든다.' });
    return finale(3, [['아버지', '날마다 바다를 본다'], [pair ? '가브리엘' : '앨리스', pair ? '배를 고친다' : '여름마다 온다'], ['장부', '바다 밑에 있다']], '모두 살았다. 다만 다이애나도 그대로다. 마지막 갈림길로 돌아가면 다른 길을 고를 수 있다.');
  },
  // 비상선
  async h5() {
    keep('h5');
    let priest = false;
    if (!run.flags.uniform) {
      await beat(148, 'C', { ...DUSK, from: 'left', sound: 'steps', tell: '동트기 전의 마을. 문이 열린 세탁소가 있다. 옷걸이에 옷 두 벌. 벽에는 성 베드로 성당의 달력이 걸려 있다. “새벽 미사 여섯 시”.' });
      priest = (await ask({ text: '죄수복을 벗어야 한다.', names: ['사제의 옷', '장교의 옷'], late: 1 })) === 0;
    }
    if (priest) {
      await beat(124, 'A', { ...SUN, from: 'left', sound: 'swish', tell: '검은 옷이 몸에 꼭 맞았다. 큰길에는 이미 비상선이 쳐져 있다.' });
      await beat(124, 'B', { ...SUN, sound: 'keys', say: [0, 1] });
      await beat(124, 'C', { ...SUN, from: 'right', say: [[2, '못 보던\n얼굴인데.'], [3, '성당으로\n돌아가는\n길이오.']] });
      const right = await ask({ text: '“그 성당 새벽 미사가 몇 시요?” 군인이 물었다.', names: ['다섯 시', '여섯 시', '일곱 시'], late: 0 });
      if (right === 1) await beat(259, 'A', { ...SUN, sound: 'beat', tell: '나는 성호를 그었다. “늦으시겠습니다, 신부님.” 군인이 총을 내렸다. 나는 천천히 걸었다. 뛰지 않으려고 온 힘을 다했다.' });
      else { hurt(); await beat(294, 'A', { ...SUN, sound: 'beat', sound2: 'crash', shake: true, flash: true, hit: 4, tell: '총구가 올라왔다. 나는 군인을 밀치고 골목으로 뛰었다. 담 세 개를 넘고서야 발소리가 멎었다.', alert: 20 }); }
    } else {
      await beat(162, 'A', { ...SUN, from: 'left', sound: 'swish', tell: '단추를 끝까지 채우고 모자를 눌러썼다. 큰길에는 이미 비상선이 쳐져 있다.' });
      await beat(295, 'A', { ...SUN, from: 'right', sound: 'steps', sound2: 'swish', hit: 6, tell: '군인이 차렷하고 경례를 했다. 나는 걸음을 늦추지 않았다.' });
      await beat(163, 'D', { ...SUN, say: [2, 3] });
    }
    return 'h6';
  },
  async h6() {
    const { watched, proof, pair, left, spot } = run.flags;
    await beat(147, 'A', { ...SUN, from: 'left', sound: 'swish', tell: crew() === 1 ? '역 앞이다. 혼자 걷는 길이 이렇게 길 줄 몰랐다.' : `역 앞이다. ${[pair && '가브리엘', !left && '아버지'].filter(Boolean).join('과 ')}${left ? '은' : '는'} 짐수레의 짚더미 속에 누워 있다.` });
    await beat(147, 'B', { ...SUN, from: 'right', tell: watched ? '긴 의자에 낯익은 사람이 앉아 있다. 추방당한 앨리스가 다른 이름의 여권으로 돌아와 있었다.' : proof ? '긴 의자에 앨리스가 앉아 있다. 무릎 위에 장부 사본이 든 가방을 꼭 안고 있다.' : spot ? '긴 의자에 앨리스가 앉아 있다. 사흘마다 배가 들어오는 날이면 여기 나와 기다렸다고 했다.' : '긴 의자에 앨리스가 앉아 있다. 탈옥 소식을 듣고 첫차로 달려왔다고 했다.' });
    await beat(260, 'A', { ...SUN, sound: 'steps', sound2: 'win', hit: 8, tell: '둘 다 한참 동안 말을 하지 못했다.' });
    await beat(297, 'A', { ...DUSK, from: 'up', sound: 'swish', tell: '열차가 움직이자 앨리스가 신문을 펼쳤다. “오늘 밤 미술관에서 경매가 열려요. 다이애나가 소장품을 모두 팔고 떠나려는 거예요.”' });
    return ending();
  },
};

/** 7장을 마친 화면 */
function ending() {
  const { left, book, thrown, pair } = run.flags;
  return report('바다', [
    ['장부', book ? '지켜 냈다' : thrown ? '바다에 던졌다' : '섬에 남겨 두었다'],
    ['함께 건넌 사람', [!left && '아버지', pair && '가브리엘'].filter(Boolean).join(', ') || '아무도 없다'],
  ], ['다음 장: 호머 미술관. 이제 마지막이다.'], Object.keys(ROUTES), ['book'], onward(8, 'i1'));
}
