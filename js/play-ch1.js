// 1장 「함정」. 2달러짜리 흙인형 하나로 모든 것을 잃는다. 무엇을 보고 무엇을 견뎠는지가 뒤에 남는다.
import {
  run, stage, ui, wait, make, clamp, loop, play, hiss, rain, again, flash, alertBy, hurt, clear, show, speak, beat, ask, hint,
  pic, button, keep, report, onward, ready, route,
} from './play-engine.js';

const SUN = { tint: 'sun' }, CELL = { tint: 'dusk' }, LAMP = { tint: 'lamp' };
const ROUTES = { hold: '끝까지 버텼다', sign: '진술서에 서명했다', bluff: '거짓 자백으로 떠보았다' };

/* ---------- 몽타주 맞추기 ---------- */
/** 네 얼굴을 눈, 코, 입의 세 조각으로 나눈다. x는 얼굴 한가운데, s는 크기를 맞추는 배율, cut은 조각을 나누는 높이. */
const FACES = [
  { p: 36, x: 168, s: 1.1, cut: [243, 268] },
  { p: 47, x: 155, s: 1.23, cut: [210, 241] },
  { p: 49, x: 164, s: 0.95, cut: [209, 245] }, // 노점상
  { p: 59, x: 162, s: 1.04, cut: [214, 249] },
];
const VENDOR = 2, STRIPS = [['눈', 132], ['코', 35], ['입', 78]], KITW = 186;
const sheets = FACES.map((f) => pic(`images/modern/${String(f.p).padStart(3, '0')}.webp`));

function drawStrip(c, row, face) {
  const { x, s, cut } = FACES[face], h = STRIPS[row][1], img = sheets[face], k = img.naturalWidth / 640;
  const w = KITW / s, g = c.getContext('2d');
  // 눈은 아래를, 입은 위를 맞추고 코는 두 선 사이를 꽉 채운다
  const top = row === 0 ? cut[0] - h / s : cut[row - 1], tall = row === 1 ? cut[1] - cut[0] : h / s;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, (x - w / 2) * k, top * k, w * k, tall * k, 0, 0, c.width, c.height);
}

/** 조각을 넘겨 노점상의 얼굴을 맞춘다. 두 번까지 말할 수 있고, 맞은 조각 수를 돌려준다. */
async function identikit() {
  await ready(...sheets);
  clear();
  const kit = make('div', 'kit');
  const now = [0, 1, 2].map(() => [0, 1, 3][Math.floor(Math.random() * 3)]);
  const strips = STRIPS.map(([name, h], row) => {
    const c = make('canvas'); c.width = KITW * 4; c.height = h * 4; c.setAttribute('role', 'img');
    const turn = (d) => {
      now[row] = (now[row] + d + FACES.length) % FACES.length;
      drawStrip(c, row, now[row]); c.setAttribute('aria-label', `${name} ${now[row] + 1}번`);
      play('swish'); again(c, d > 0 ? 'in-right-s' : 'in-left-s');
    };
    const side = (d, t) => { const b = make('button', 'turn', t); b.setAttribute('aria-label', `${d > 0 ? '다음' : '이전'} ${name}`); b.onclick = () => turn(d); return b; };
    drawStrip(c, row, now[row]); c.setAttribute('aria-label', `${name} ${now[row] + 1}번`);
    kit.append(side(-1, '◀'), c, side(1, '▶'));
    return c;
  });
  stage.append(kit);
  const size = () => {
    const total = STRIPS.reduce((a, [, h]) => a + h, 0);
    const k = Math.min((stage.clientWidth - 150) / KITW, (stage.clientHeight - 44) / total);
    strips.forEach((c, i) => { c.style.width = `${KITW * k}px`; c.style.height = `${STRIPS[i][1] * k}px`; });
  };
  const eye = new ResizeObserver(size); eye.observe(stage); size();
  const memory = run.flags.face ? ' 짙게 그늘진 큰 눈, 뭉툭한 코, 이를 다 드러낸 웃음이었다.' : '';
  let said = false;
  const msg = hint(`노점상의 얼굴을 떠올려라. 눈, 코, 입을 넘겨 맞춘다.${memory}`);
  ui.replaceChildren(msg, button('이 얼굴이다', () => { said = true; }));
  let right = 0;
  for (let go = 0; go < 2; go++) {
    said = false;
    await loop(() => said);
    right = now.filter((f) => f === VENDOR).length;
    if (right === 3) break;
    if (go === 0) {
      play('thud'); again(stage, 'shake'); alertBy(6);
      msg.textContent = `형사가 콧방귀를 뀌었다. “${right ? `${['', '한', '두'][right]} 군데는 그럴듯하군.` : '세상에 이런 얼굴이 어디 있나?'} 한 번만 더 기회를 주지.”${memory}`;
    }
  }
  eye.disconnect();
  play(right === 3 ? 'win' : 'thud');
  await wait(350);
  clear();
  return right;
}

/* ---------- 모순 찾기 ---------- */
/** 형사들의 말 가운데 거짓을 짚는다. 틀리면 경계도가 오르고 다시 고른다. */
async function findLie() {
  const lines = [
    ['밀고 전화는 세 시 정각에 왔다. 네가 인형을 훔쳤다고 했지.', true],
    ['네 방 의자 옆에서 흙인형이 나왔다.'],
    ['트렁크에서는 코카인도 나왔다.'],
  ].sort(() => Math.random() - 0.5);
  show(38, 'A', LAMP);
  await speak([[0, '아직도\n버틸 셈이야?'], [1, '어서\n불란 말이다!']]);
  const msg = hint('형사들의 말 가운데 시간이 맞지 않는 것이 있다. 짚어 내라!');
  const box = make('div', 'lines');
  let done = false, miss = 0;
  for (const [text, lie] of lines) {
    const b = make('button', 'line', `“${text}”`);
    b.onclick = () => {
      if (lie) { done = true; b.classList.add('hit'); return; }
      miss++; b.disabled = true; play('slap'); again(stage, 'shake'); alertBy(9);
      msg.textContent = '형사가 책상을 내리쳤다. 흙인형을 산 건 몇 시였지? 그때 종소리가 들렸는데…';
    };
    box.append(b);
  }
  ui.replaceChildren(msg, box);
  await loop(() => done);
  play('crash'); flash();
  await wait(450);
  return miss;
}

/* ---------- 졸음 버티기 ---------- */
/** 눈꺼풀이 내려온다. 눌러서 뜨되, 불빛이 번쩍일 때 뜨면 눈이 부셔 오히려 감긴다. 버티면 참. */
async function stayAwake() {
  show(47, 'C', { from: 'up', tint: 'lamp' });
  await speak([2]);
  const lids = make('div', 'lids'); lids.append(make('i'), make('i'));
  stage.append(lids);
  const say = '잠들면 진다. 눌러서 눈을 떠라. 불빛이 번쩍이면 누르지 말고 견딘다!';
  const msg = hint(say), g = make('div', 'gauge'); g.innerHTML = '<i style="left:0"></i>';
  let open = 0.8, t = 0, glare = -1, next = 3;
  const b = button('눈을 뜬다', () => {
    if (glare > 0) {
      open -= 0.16; alertBy(4); play('slap'); again(stage, 'shake');
      msg.textContent = '눈이 부시다! 불빛이 꺼질 때까지 기다려라.';
    } else { open = Math.min(1, open + 0.13); play('beat'); }
  });
  ui.replaceChildren(msg, g, b);
  b.focus({ preventScroll: true });
  const LONG = 16;
  await loop((dt) => {
    t += dt;
    if (glare > 0) { glare -= dt; if (glare <= 0) { next = 2 + Math.random() * 2; msg.textContent = say; } }
    else if ((next -= dt) <= 0) { glare = 1.3; msg.textContent = '불빛이다! 누르지 마라.'; hiss({ len: 0.5, vol: 0.4, freq: 5000, type: 'highpass' }); }
    const heavy = (0.2 + t * 0.014 + run.wound * 0.02) * (run.timed ? 1 : 0.5);
    open -= dt * (glare > 0 ? heavy * 0.35 : heavy);
    lids.style.setProperty('--shut', `${clamp(1 - open, 0, 1) * 52}%`);
    lids.classList.toggle('glare', glare > 0); b.classList.toggle('dim', glare > 0); g.classList.toggle('near', glare > 0);
    g.firstChild.style.width = `${clamp(t / LONG, 0, 1) * 100}%`;
    return open <= 0 || t >= LONG;
  });
  lids.remove();
  return open > 0;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async c1() {
    keep('c1'); rain(false);
    await beat(217, 'A', { from: 'left', tell: '여름, 호머 미술관.' });
    await beat(215, 'A', { from: 'left', tell: '나는 이곳에서 자랐고, 이곳에서 일한다.' });
    await beat(1, 'A', { say: [[0, '난 이사무 호머. 미국인\n아버지와 일본인 어머니\n사이에서 태어났다.']] });
    await beat(1, 'D', { from: 'right', say: [1] });
    await beat(216, 'B', { from: 'up', tell: '그 무렵 아버지는 밤마다 수장고에 혼자 남아 계셨다. 무엇을 찾는지는 말해 주지 않았다.' });
    await beat(2, 'B', { from: 'up', say: [2] });
    await beat(216, 'A', { from: 'right', tell: '다이애나는 아버지가 수장고에서 나올 때마다 복도에 서 있었다.' });
    await beat(3, 'D', { from: 'right', say: [1], tell: '조수 앨리스. 마야 숫자를 나보다 빨리 읽는 사람이다.' });
    await beat(4, 'A', { from: 'left', say: [1] });
    await beat(215, 'B', { from: 'right', tell: '마야 사람들은 점 하나로 1을, 막대 하나로 5를 적었다. 막대 하나에 점 셋이면 8. 아버지가 가장 좋아하는 숫자였다.' });
    await beat(5, 'A', { ...SUN, from: 'up', say: [0] });
    await beat(6, 'A', { ...SUN, from: 'left', say: [0] });
    await beat(6, 'D', { ...SUN, from: 'right', say: [2] });
    return 'c1market';
  },
  async c1market() {
    keep('c1market'); rain(false);
    await beat(7, 'A', { ...SUN, from: 'left', say: [0] });
    await beat(7, 'B', { ...SUN, from: 'right', say: [1] });
    await beat(7, 'C', { ...SUN, say: [2] });
    await beat(218, 'A', { ...SUN, tell: '조잡한 기념품 사이에 하나, 손때가 다른 흙인형이 섞여 있다.' });
    const pick = await ask({ text: '흥정하기 전에 무엇을 할까?', names: ['흙인형을 살펴본다', '노점상과 이야기한다'], calmly: true });
    if (pick === 0) {
      run.flags.doll = true;
      await beat(4, 'B', { ...SUN, sound: 'keys', say: [[0, '안에서 뭔가\n바스락거린다.']], tell: '발바닥에는 막대 하나와 점 셋이 새겨져 있다. 8. 누군가 나중에 새긴 자국이다.' });
    } else {
      run.flags.face = true;
      await beat(7, 'C', { ...SUN, from: 'right', say: [[2, '또 들러요,\n손님!']], tell: '짙게 그늘진 큰 눈, 뭉툭한 코, 이를 다 드러낸 웃음. 한번 보면 잊기 힘든 얼굴이다.' });
    }
    await beat(219, 'A', { ...SUN, from: 'left', sound2: 'thud', hit: 8, tell: '“2달러로 깎아 드립죠.” 돈을 건네는 순간, 광장의 성당에서 종이 네 번 울렸다.' });
    return 'c1hotel';
  },
  async c1hotel() {
    keep('c1hotel');
    await beat(8, 'A', { from: 'up', say: [0] });
    await beat(8, 'B', { from: 'right', sound: 'crash', shake: true, say: [1], alert: 10 });
    const pick = await ask({ text: '문이 부서지기 직전이다. 몇 초밖에 없다!', names: ['흙인형을 숨긴다', '앨리스에게 전화한다'], late: 0 });
    if (pick === 1) {
      run.flags.alice = true;
      await beat(37, 'B', { from: 'left', sound: 'keys', say: [[2, '앨리스!\n경찰이 왔어!']], tell: '“이사무? 거기 무슨 일이…” 거기까지였다. 그래도 앨리스는 들었다.' });
    }
    await beat(220, 'A', { sound: 'thud', sound2: 'crash', shake: true, flash: true, hit: 2, tell: '잠금쇠가 터져 나갔다. “아무도 움직이지 마! 가택수색이다!”' });
    if (pick === 0) await beat(8, 'E', { from: 'left', say: [[4, '서장님!\n도난품을\n발견했습니다!']], alert: 8, tell: '의자 밑에 숨긴 인형은 금세 들켰다. 그런데 서장은 다른 물건은 쳐다보지도 않았다. 처음부터 흙인형만 찾고 있었다.' });
    else {
      await beat(8, 'D', { from: 'right', say: [2, 3] });
      await beat(8, 'E', { from: 'left', say: [[4, '서장님!\n도난품을\n발견했습니다!']] });
    }
    await beat(9, 'A', { say: [1, 0] });
    await beat(9, 'B', { from: 'left', sound: 'steps', say: [2] });
    await beat(9, 'C', { from: 'right', sound: 'thud', say: [3] });
    await beat(9, 'D', { sound: 'crash', shake: true, flash: true, say: [5, 4] });
    await beat(221, 'A', { sound2: 'keys', shake: true, hit: 8, tell: '차가운 쇠가 손목을 물었다. “기다려! 난 아무 짓도 안 했어!”' });
    await beat(10, 'D', { from: 'right', say: [2, 1, 3] });
    await beat(268, 'A', { from: 'up', sound: 'steps', sound2: 'thud', hit: 8, tell: '이렇게 난 체포되었다. 흙인형은 증거물 봉투에 담겨 어디론가 사라졌다.' });
    return 'c1police';
  },
  async c1police() {
    keep('c1police');
    await beat(14, 'A', { ...LAMP, from: 'left', sound: 'siren', tell: '경찰서 지하, 취조실.' });
    await beat(14, 'B', { ...LAMP, say: [1, 2, 0] });
    await beat(222, 'A', { ...LAMP, from: 'right', sound2: 'crash', shake: true, hit: 8, tell: '주먹이 책상을 내리쳤다. “시치미 떼지 마! 물건은 어디서 났어?”' });
    await beat(14, 'E', { ...LAMP, sound: 'slap', shake: true, say: [3] });
    await beat(14, 'F', { ...LAMP, from: 'left', say: [5] });
    await beat(14, 'G', { ...LAMP, say: [6, 4] });
    const miss = await findLie();
    await beat(14, 'G', { ...LAMP, sound: 'crash', say: [[6, '난 네 시에\n샀다!'], [4, '밀고는\n세 시였다며?']], tell: '“종이 네 번 울렸어. 사지도 않은 인형을 어떻게 신고하지?”' });
    if (!miss) alertBy(-12);
    await beat(49, 'E', { ...LAMP, from: 'right', tell: miss ? '두 형사는 못 들은 척 서류를 넘겼다. “…노점상 얼굴이나 대 봐.”' : '두 형사가 서로를 쳐다보았다. 콧수염 형사의 목소리가 작아졌다. “…노점상 얼굴이나 대 봐.”' });
    const right = await identikit();
    if (right === 3) {
      await beat(49, 'B', { ...LAMP, from: 'up', sound: 'steps', tell: '그림을 본 형사들은 한 시간도 안 되어 노점상을 데려왔다.' });
      await beat(49, 'C', { ...LAMP, from: 'left', say: [1] });
      await beat(49, 'D', { ...LAMP, from: 'right', say: [3], tell: '거짓말이다. 그가 손을 비빌 때 주머니에서 두툼한 봉투가 비어져 나왔다. 봉투에는 호머 미술관의 문장이 찍혀 있었다.', clue: 'envelope' });
    } else {
      await beat(59, 'C', { ...LAMP, sound: 'thud', shake: true, say: [2, 3], alert: 8 });
      await beat(47, 'B', { ...LAMP, from: 'left', tell: '그림과 닮은 사람은 아무도 없었다. 노점상은 이미 시장에서 사라진 뒤였다.' });
    }
    return 'c1room';
  },
  async c1room() {
    keep('c1room');
    await beat(38, 'B', { ...LAMP, say: [3, 2] });
    await beat(38, 'D', { ...LAMP, from: 'right', sound: 'thud', say: [4] });
    const pick = await ask({ text: '진술서에는 하지도 않은 일이 빽빽하게 적혀 있다.', names: ['끝까지 버틴다', '서명한다', '거짓 자백으로 떠본다'], late: 0 });
    return ['c1hold', 'c1sign', 'c1bluff'][pick];
  },
  async c1hold() {
    route('hold'); run.flags.signed = false;
    await beat(267, 'A', { ...LAMP, sound: 'swish', sound2: 'slap', shake: true, flash: true, hit: 6, tell: '솥뚜껑 같은 손이 날아왔다. 의자째 바닥에 나뒹굴었다.' });
    hurt();
    await beat(47, 'E', { ...LAMP, from: 'right', say: [3] });
    if (await stayAwake()) {
      await beat(38, 'B', { ...LAMP, tell: '얼마나 지났을까. 형사들은 내가 잠든 줄 알고 목소리를 낮추었다.' });
      await beat(49, 'E', { ...LAMP, from: 'right', tell: '“서장이 왜 이리 서두르지?” “미국에서 또 전화가 왔대. 그 부인이 오늘 안에 끝내라는군.”', clue: 'lady' });
    } else {
      await beat(47, 'D', { ...LAMP, from: 'left', sound: 'thud', say: [4] });
      await beat(35, 'D', { ...LAMP, tell: '눈앞이 캄캄해졌다. 멀리서 전화벨이 울리고, 누군가 “미국에서 온 전화”라고 말한 것 같다.' });
    }
    await beat(50, 'F', { ...CELL, from: 'up', sound: 'crash', say: [4], tell: '끝내 서명하지 않았다. 진술서의 빈칸은 그대로 남았다.' });
    return 'c1phone';
  },
  async c1sign() {
    route('sign'); run.flags.signed = true;
    await beat(35, 'A', { ...LAMP, from: 'left', say: [[1, '맞아 죽을 수는 없다.\n난 살아서 결백을 밝히기로\n하고 이름을 적었다.']] });
    await beat(35, 'B', { ...LAMP, from: 'right', say: [0] });
    await beat(35, 'C', { ...LAMP, say: [2], tell: '형사는 서명을 확인하자마자 시계를 보고 방을 뛰쳐나갔다. 누군가에게 보고할 시간인 모양이다.' });
    return 'c1phone';
  },
  async c1bluff() {
    route('bluff'); run.flags.signed = true;
    await beat(14, 'F', { ...LAMP, from: 'left', say: [[5, '좋아.\n시킨 사람을\n말하지.']], tell: '형사의 펜이 멈췄다. 누구 이름을 대야 이 녀석들이 흔들릴까?' });
    const pick = await ask({ text: '한마디로 떠볼 기회는 한 번뿐이다.', names: ['미술관의 높은 사람이다', '그 노점상이다'], late: 1 });
    if (pick === 0) {
      await beat(49, 'E', { ...LAMP, sound: 'beat', alert: 15, tell: '두 형사의 얼굴이 굳었다. “이 자식, 그 부인 얘기를 어디서 들었어?” 콧수염 형사가 동료의 발을 밟았다.', clue: 'lady' });
    } else {
      await beat(59, 'C', { ...LAMP, sound: 'thud', say: [[2, '하하!\n그 친구가?'], [3, '받아 적어!']], tell: '형사들은 웃음을 터뜨렸다. 이 방에서 노점상을 두려워하는 사람은 없다.' });
    }
    await beat(35, 'B', { ...LAMP, from: 'right', say: [[0, '어쨌든 자백은\n자백이지.\n서명해.']], tell: '떠보려고 한 말이 그대로 조서가 되었다.' });
    return 'c1phone';
  },
  // 아버지의 소식을 듣는다
  async c1phone() {
    keep('c1phone');
    await beat(37, 'A', { ...CELL, from: 'left', sound: 'keys', say: [[0, '단 한 통의 전화가 허락되었다.\n난 미국의 집으로 전화를 걸었다.']] });
    await beat(37, 'C', { ...CELL, from: 'right', say: [1] });
    const pick = await ask({ text: '수화기 너머는 다이애나다. 시간이 얼마 없다.', names: ['아버지를 바꿔 달라고 한다', '흙인형 이야기를 꺼낸다'], late: 0 });
    if (pick === 1) {
      run.flags.diana = true;
      await beat(37, 'C', { ...CELL, sound: 'beat', say: [[1, '…그 인형,\n지금 누가\n갖고 있지?']], tell: '흙인형이라는 말에 숨소리가 멎었다. 나는 어떤 인형인지 말하지 않았다.' });
    }
    await beat(37, 'C', { ...CELL, from: 'up', say: [[1, '네 아버지는 죽었다.\n두 달 전,\n비행기 사고로.']] });
    await beat(37, 'B', { ...CELL, sound: 'crash', shake: true, flash: true, say: [2, [3, '아무도 내게\n알려 주지 않았다.']] });
    if (pick === 0) await beat(223, 'A', { ...CELL, sound: 'beat', sound2: 'thud', hit: 8, tell: '“장례는 치렀다. 바다에 떨어져 시신은 찾지 못했지만.” 전화는 그대로 끊겼다. 시신을 찾지 못했다고?' });
    else await beat(223, 'A', { ...CELL, sound: 'beat', sound2: 'thud', hit: 8, tell: '전화는 그대로 끊겼다. 아버지가 돌아가셨는데, 왜 흙인형부터 물었을까?' });
    return 'c1court';
  },
  async c1court() {
    keep('c1court');
    const { signed } = run.flags;
    await beat(39, 'A', { ...CELL, from: 'left', say: [0] });
    await beat(39, 'B', { ...CELL, from: 'right', say: [signed ? 1 : [1, '서명하지 않은 건\n잘한 일입니다.']] });
    await beat(39, 'E', { ...CELL, sound: 'thud', say: [5, [4, '어떻게 되든\n철저하게 싸우겠어!']] });
    await beat(58, 'A', { from: 'up', say: [0] });
    await beat(58, 'D', { from: 'left', sound: 'thud', say: [3, 2] });
    await beat(58, 'E', { sound: 'crash', shake: true, say: [4] });
    await beat(58, 'F', { from: 'right', sound: 'keys', say: [[5, signed ? '서명이 결정타였다.\n징역 20년.' : '자백이 없어 형은 줄었다.\n그래도 징역 10년.']] });
    return 'c1envoy';
  },
  async c1envoy() {
    keep('c1envoy');
    await beat(224, 'A', { ...CELL, from: 'left', sound: 'steps', tell: '구치소의 밤. 선글라스를 쓴 사내가 철문을 열고 들어와 마주 앉았다.' });
    await beat(52, 'B', { ...CELL, sound: 'beat', say: [[0, '그날 밤, 미국 대사관\n직원이라는 자가\n찾아왔다.']] });
    await beat(53, 'A', { ...CELL, from: 'left', say: [1], tell: '“고향이 어디시오? 아, 시카고! 나도 그 바닷가를 좋아하지.” 시카고에 바다가 있었던가?' });
    await beat(53, 'B', { ...CELL, from: 'right', say: [0, 2] });
    await beat(53, 'C', { ...CELL, say: [5, 3, 4] });
    await beat(53, 'D', { ...CELL, from: 'left', say: [6] });
    const pick = await ask({ text: '1만 달러. 몸에 지닌 돈의 전부다.', names: ['받아들인다', '거절한다'], late: 1 });
    if (pick === 1) {
      await beat(31, 'A', { ...CELL, from: 'left', say: [[0, '난 그 말을\n믿지 않았다.\n바다라니.']] });
      await beat(31, 'B', { ...SUN, from: 'right', sound: 'steps', say: [1] });
    } else {
      run.flags.broke = true;
      await beat(16, 'A', { ...SUN, from: 'left', sound: 'steps', say: [[0, '사흘 뒤, 호송차는 약속한 곳을\n그냥 지나쳤다.']] });
      await beat(16, 'C', { ...SUN, from: 'right', say: [2] });
      await beat(16, 'D', { ...SUN, sound: 'slap', flash: true, shake: true, say: [4] });
      hurt();
      const fresh = !run.clues.includes('envelope');
      await beat(16, 'E', { ...SUN, from: 'up', say: [[3, '그자는 가짜였다.']], tell: `그제야 떠올랐다. 그자가 돈을 쓸어 담던 봉투에${fresh ? '는' : '도'} 호머 미술관의 문장이 찍혀 있었다.`, clue: 'envelope' });
    }
    await beat(31, 'C', { ...SUN, from: 'up', sound: 'thunder', say: [2], tell: '빈민가 한가운데 솟은 성벽.' });
    await beat(225, 'A', { ...SUN, sound: 'steps', sound2: 'crash', shake: true, hit: 9, tell: '죄수복으로 갈아입고 안뜰로 끌려갔다. 등 뒤에서 문이 닫혔다. 바깥의 햇빛이 한 줄로 가늘어지다가 사라졌다.' });
    return ending();
  },
};

/** 1장을 마친 화면 */
function ending() {
  const { signed, doll, face, alice, diana, broke } = run.flags;
  const knows = [
    doll && '흙인형 안에 무언가 들어 있다', face && '노점상의 얼굴을 똑똑히 기억한다',
    alice && '앨리스가 체포 소식을 들었다', diana && '다이애나는 흙인형을 알고 있다', broke && '가진 돈을 모두 잃었다',
  ].filter(Boolean);
  return report('함정', [
    ['취조실에서', ROUTES[run.path]],
    ['형량', signed ? '징역 20년' : '징역 10년'],
    ['남은 것', knows.join(', ')],
  ], [`다음 장: 우리 속.${run.wound ? ' 그 사이 상처 하나가 아문다.' : ''}`],
  Object.keys(ROUTES), ['lady', 'envelope'], onward(2, 'c2'));
}
