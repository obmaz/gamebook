// 이 책의 놀이. 노는 법은 engine/games/에 있고, 여기에는 무대와 인물, 규칙의 값, 글만 적는다.
import { run, play, alertBy, ask } from '../../engine/core.js';
import { scene, dolls, straw, shake, COLOR } from '../../engine/stage.js';
import * as games from '../../engine/games/index.js';

/** 다친 사람이나 앞의 선택에 따라 달라지는 값은 부를 때마다 셈한다 */
const flag = (name) => run.flags[name], bond = () => flag('bond') ?? 1;
/** 놀이가 끝날 때까지 빈손에 무표정 */
const PLAIN = { face: '', item: null };

/* ---------- 1장 ---------- */
/** set: 취조실을 차리는 함수. 틀린 횟수를 돌려준다 */
export const findLie = (set) => games.spotLie({
  set: () => set({ det1: { x: 640, pose: 'over', dir: -1, z: 140, face: 'shout', item: null } }),
  lines: [['밀고 전화는 세 시 정각에 왔다. 네가 인형을 훔쳤다고 했지.', true], ['네 방 의자 옆에서 흙인형이 나왔다.'], ['트렁크에서는 코카인도 나왔다.']],
  say: { start: '형사들의 말 가운데 시간이 맞지 않는 것이 있다. 짚어 내라!', miss: '형사가 책상을 내리쳤다. 흙인형을 산 건 몇 시였지? 그때 종소리가 들렸는데…' },
});
/** 노점상의 얼굴. 맞은 띠의 수(셋까지)를 돌려준다 */
export const identikit = () => {
  const memory = flag('face') ? ' 짙게 그늘진 큰 눈, 뭉툭한 코, 이를 다 드러낸 웃음이었다.' : '';
  return games.identikit({
    set: ['police', { light: 'lamp' }], faces: ['mug1', 'mug2', 'mug3', 'mug4'], answer: 2, bands: [['눈', 0.57], ['코', 0.745], ['입', 1]],
    say: { start: `노점상의 얼굴을 떠올려라. 종이띠를 옆으로 밀어 눈, 코, 입을 맞춘다.${memory}`, miss: (right) => `형사가 콧방귀를 뀌었다. “${right ? `${['', '한', '두'][right]} 군데는 그럴듯하군.` : '세상에 이런 얼굴이 어디 있나?'} 한 번만 더 기회를 주지.”${memory}` },
  });
};
/** 취조실의 불빛을 버티면 참 */
export const stayAwake = () => games.stayAwake({
  set: ['police', { light: 'lamp', isamu: { wear: 'tee', x: 240, pose: 'chairsad', dir: 1, z: 150, face: 'hurt', item: null }, det1: { x: 620, pose: 'over', dir: -1, z: 140, face: 'shout', item: null }, cards: { table: { x: 500, y: 1035, k: 1, z: 230 }, lamp1: { x: 420, y: 850, k: 0.9, z: 245 } } }], lamp: [440, 640],
  say: { start: '잠들면 진다. 눈꺼풀을 위로 밀어 올려라. 불빛이 번쩍이면 손대지 말고 견딘다!', dazzled: '눈이 부시다! 불빛이 꺼질 때까지 기다려라.', flash: '불빛이다! 손대지 마라.' },
});

/* ---------- 2장 ---------- */
/** 감방을 뒤져 흰 제비를 만든다. 쇳조각 → 매트리스 속 밀짚 → 길이. 'good', 길이가 틀리면 'bad', 그만두면 ''를 돌려준다 */
export const search = () => games.search({
  set: ['wall', {
    light: 'night', isamu: { x: 470, pose: 'stand', dir: 1, z: 130 }, gab: { x: 250, pose: 'slump', dir: 1, z: 170 },
    cards: { bunk: { x: 725, y: 935, k: 0.66, z: 40 }, stool: { x: 640, y: 1010, k: 0.62, z: 230 }, blanket: { x: 270, y: 1030, k: 0.72, z: 260 } },
  }],
  hero: 'isamu', goal: '밀짚',
  kit: [['쇳조각', '<path d="M5 19 9 6l9 3-5 3 2 7z"/>'], ['밀짚', '<path d="M6 20 17 4M10 14l-3-3M13 10l4 1"/>'], ['세 마디', '<path d="M3 8h18v8H3zM9 8v4M15 8v4"/>']],
  draw(c) { // 벽에 그은 금
    c.strokeStyle = COLOR.INK; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = 0.75; c.beginPath();
    for (let i = 0; i < 9; i++) { const x = 130 + (i % 5) * 26, y = 330 + Math.floor(i / 5) * 90; if (i === 4) { c.moveTo(118, y + 52); c.lineTo(224, y + 12); } else { c.moveTo(x, y); c.lineTo(x + 3, y + 62); } }
    c.stroke();
  },
  spots: [
    { name: '위 침대', card: 'bunk', heavy: true, at: [640, 585], look(bag) {
      if (!bag.has('쇳조각')) return '매트리스 속에서 밀짚이 바스락거린다. 하지만 겉이 단단히 꿰매져 있어 손으로는 뜯을 수 없다.';
      bag.own('밀짚'); play('swish');
      return '쇳조각으로 실밥을 끊고 밀짚을 한 가닥 뽑았다. 두목이 쓰는 제비와 같은 밀짚이다. 이제 길이만 맞으면 된다.';
    } },
    { name: '아래 침대', card: 'bunk', heavy: true, at: [800, 835], look(bag, tag) {
      tag.disabled = true; alertBy(14); play('thud'); shake(0.7); dolls.get('isamu')?.flinch('startled', 1500);
      return '두목의 부하가 자고 있었다. 뒤척이는 그의 옆에서 한참 숨을 죽였다. 여기는 다시 건드리지 말자.';
    } },
    { name: '벽', at: [190, 480], look(bag) { bag.own('세 마디'); return '손톱으로 그은 금이 줄지어 있다. 누군가 제비뽑기 때마다 제비를 대고 그은 자국이다. 길이는 모두 손가락 세 마디.'; } },
    { name: '나무 의자', card: 'stool', at: [640, 955], look(bag) {
      if (bag.has('쇳조각')) return '헐거운 쇳조각은 이미 떼어 냈다.';
      bag.own('쇳조각'); play('keys'); alertBy(5);
      return '다리 이음새에서 쇳조각이 떨어져 나왔다. 끝이 날카롭다.';
    } },
    { name: '담요 더미', card: 'blanket', at: [270, 985], look: () => (flag('bread')
      ? '담요 속에서 가브리엘이 속삭였다. “제비는 밀짚이오. 이 방에서 밀짚이 든 건 매트리스뿐이지.”'
      : '옆자리 사내가 눈을 뜨고 나를 보고 있었다. 말없이 턱으로 위 침대를 가리킨다.') },
  ],
  async after(bag) {
    await games.tapped('자른다');
    const cut = await ask({
      text: bag.has('세 마디') ? '벽의 금을 떠올려라. 어느 길이로 자를까?' : '두목의 제비는 얼마나 길었더라? 벽을 살펴보지 않아 짐작할 수밖에 없다.',
      names: ['두 마디', '세 마디', '네 마디'], calmly: true,
    });
    return cut === 1 ? 'good' : 'bad';
  },
  say: { start: '모두 잠들었다. 흰 제비를 만들 만한 것을 찾아라. 꼬리표를 당겨 들춰 본다.', quit: '그만두고 눕는다' },
});
/** 검은 제비를 뽑으면 참 */
export const drawLot = () => games.drawLot({
  set: ['wall', { light: 'riot', boss: { x: 800, pose: 'offer', dir: -1, z: 90 }, isamu: { x: 180, pose: 'stand', dir: 1, z: 100 }, cards: { sitL: { x: 220, k: 0.8, z: 30 }, sitR: { x: 790, k: 0.8, z: 30 } } }], hero: 'isamu', cup: 'can',
  say: {
    start: flag('bread') ? '가브리엘이 말했다. 검은 제비는 불에 그슬려 뻣뻣하다고. 잡고 옆으로 휘어 본 뒤, 위로 끝까지 당겨 뽑아라!' : '제비 셋 가운데 하나만 움직임이 다르다. 잡아서 살펴보고, 위로 끝까지 당겨 뽑아라!',
    odd: '검은 제비다!', plain: '흰 제비다.',
  },
});
/** 소매 속 흰 제비로 바꾼다. 가브리엘이 검은 제비를 뽑았으면 이사무가 뒤에서 가브리엘의 손에 밀어 준다. 들키지 않으면 참 */
export const swap = () => {
  const mine = { pose: 'hold', dir: 1, z: 190 }, good = flag('straw') === 'good', start = '두목이 고개를 돌린 동안만 노란 탭을 오른쪽으로 민다. 돌아보면 멈춰라!';
  return games.swap({
    set: ['wall', { light: 'riot', boss: { x: 740, pose: 'cross', dir: -1, z: 120, face: '' }, ...(flag('mine') ? { isamu: { x: 300, ...mine } } : { gab: { x: 370, ...mine }, isamu: { x: 140, pose: 'offer', dir: 1, z: 150, face: '' } }), cards: { sitL: { x: 200, k: 0.8, z: 30 }, sitR: { x: 800, k: 0.8, z: 30 } } }],
    foe: 'boss', hero: flag('mine') ? 'isamu' : 'gab', lives: good ? 3 : 2,
    item(c, d, v) { // 검은 제비가 소매로 들어가고 흰 제비가 나온다
      const a = 0.2 * Math.sign(d.p.way * d.rig.d);
      if (v < 0.97) straw(c, 0, 20, a - 0.12, 40 + 90 * (1 - v), true); straw(c, 6, 20, a + 0.12, 20 + 110 * v, false);
    },
    say: { start: good ? start : `자른 길이가 어딘가 다르다. 들키기 쉽다. ${start}`, tab: '흰 제비', caught: (left) => (left ? `“방금 손이 움직였나?” 두목의 눈이 가늘어졌다. ${left === 1 ? '한 번만 더 걸리면 끝이다.' : ''}` : '들켰다!') },
  });
};
/** 두목과의 주먹다짐. { won, torn } */
export const brawl = () => games.brawl({
  set: ['wall', { light: 'riot', isamu: { x: 280, pose: 'guard', dir: 1, z: 215, size: 0.6, item: null }, boss: { x: 730, pose: 'guard', dir: -1, z: 150, size: 0.6, item: null }, cards: { men: { x: 480, y: 950, k: 0.92, z: 30 } } }], hero: 'isamu', foe: 'boss',
  say: {
    start: '두목이 주먹을 쥐었다.', coming: '주먹이 온다! 아래 종이 탭을 당기고 있어라.', again: '또 온다. 당겨서 피해!', open: '피했다! 주먹을 뒤로 당겼다 놓아라.', hurt: '맞았다! 종이가 찢어졌다.', lost: '더는 버틸 수 없다!',
    late: '늦었다. 두목이 다시 자세를 잡는다.', hit: '제대로 들어갔다! 한 번 더.', won: '한 방 먹였다!', weak: '너무 약하다. 더 멀리 당겨라.',
  },
});

/* ---------- 3장 ---------- */
/** 가브리엘의 어깨 위에 올라선 이사무 */
export const tower = (o = {}, more = {}) => {
  const size = 0.29;
  return scene('yard', { light: 'night', beam: true, view: [500, 600, 1.28], gab: { x: 460, pose: 'boost', dir: 1, z: 170, size, ...PLAIN, ...o.gab }, isamu: { x: 474, pose: 'up', dir: 1, z: 160, size, lift: 292, item: null, ...o.isamu }, ...more });
};
/** 병동의 창살을 자른다 */
export const saw = () => games.saw({
  set: ['ward', { light: 'night' }], guard: 'guard', grille: 'grille', tool: 'strip',
  say: { start: '쇠톱을 잡고 좌우로 밀어 창살을 잘라라. 창밖에 간수가 보이면 멈춘다!', near: '발소리다… 멈춰라!', heard: '소리를 들은 것 같다! 멈춰라.', hit: '간수의 곤봉이 날아왔다. 그래도 창살은 들키지 않았다.' },
});
/** 젖은 죄수복을 담 위로 던진다 */
export const throwShirt = () => games.toss({
  set: () => tower({ isamu: { wear: 'bare', item: 'shirt', pose: 'up', face: '' } }), hero: 'isamu', item: 'shirt', to: [560, 275],
  say: { start: '젖은 죄수복을 담 위로 던져라! 뒤로 당겨 자의 노란 칸에 맞추고 놓는다.', weak: '힘이 모자라 옷이 미끄러졌다. 다시!', strong: '너무 세게 던졌다. 다시!' },
});
/** from: 다시 오를 때 시작하는 높이 */
export const climb = (from = 0) => games.climb({
  set: ['yard', { light: 'night' }], wall: 'yard', brick: 300, body: ['climbB', 'climbA', 'climbL'], from,
  say: { start: '두 손잡이를 번갈아 아래로 당겨 올라라. 불빛이 지나갈 땐 멈추고 숨을 죽여라!', caught: '들켰다! 불빛 안에서는 움직이지 마라.' },
});
/** 가브리엘을 끌어올리면 참. 서로 믿는 만큼 단단히 잡는다 */
export const haul = () => games.haul({
  set: ['yard', { light: 'night', beam: 180, view: [500, 440, 0.86], isamu: { wear: 'bare', x: 430, pose: 'reach', dir: 1, z: 130, size: 0.32, lift: 640, face: 'shout', item: null }, gab: { x: 640, pose: 'hang', dir: -1, z: 150, size: 0.32, lift: 60, face: 'shout', item: null } }],
  hero: 'isamu', pal: 'gab', grip: 0.2 + 0.05 * bond(), say: { start: '가브리엘이 옷자락을 잡았다. 옷을 잡고 위로 거듭 당겨 끌어올려라!' },
});

/* ---------- 4장 혼자 붙잡힌 길 ---------- */
/** 손바닥에 자물쇠의 본을 뜬다. 또렷한 정도 0, 1, 2 */
export const press = () => games.press({
  set: ['passage', { light: 'dusk', guard: { x: 860, pose: 'turned', dir: 1, z: 20, size: 0.42, ...PLAIN }, cards: { lock: { x: 440, y: 900, k: 1, z: 60 } } }], palm: 'palm',
  say: { start: '간수가 등을 돌렸다! 종이 손바닥을 눌렀다 떼며 힘을 노란 띠 안에 맞춰라.', aid: '손바닥을 민다' },
});
/** 종이 열쇠를 오린다. mold: 본이 또렷한 정도. 맞은 홈의 수를 돌려준다 */
export const carve = (mold) => games.carve({
  set: ['solitary', { light: 'lamp' }], palm: 'palm', clear: mold === 2,
  say: {
    start: `자국이 사라지기 전에 홈의 깊이를 외워라. 왼쪽부터 다섯 개다.${mold === 2 ? '' : ' 자국이 흐릿해 잘 보이지 않는다.'}`, spoken: (deeps) => `손바닥에 남은 자국: ${deeps}`,
    cut: '홈을 위아래로 끌어 외운 깊이만큼 오린다. 번호를 누르면 한 칸씩 깊어진다.',
  },
});
/** know: 순찰을 적어 두었는지. 끝까지 가면 참 */
export const slip = (know) => games.slip({
  set: ['passage', { light: 'night', isamu: { x: 80, pose: 'wary', dir: 1, z: 150, size: 0.46, ...PLAIN }, guard: { x: 750, pose: 'wary', dir: -1, z: 60, size: 0.46, ...PLAIN } }], hero: 'isamu', guard: 'guard', know,
  say: {
    start: know ? '적어 둔 대로 간수가 오간다. 멀어졌을 때 이사무를 다음 기둥 뒤로 밀어라!' : '간수는 가까이 와야 보인다. 발소리가 작아졌을 때 이사무를 다음 기둥 뒤로 밀어라!',
    caught: '“거기 누구야!” 가까스로 기둥 뒤로 돌아왔다. 간수가 지나간 뒤에 움직여라.', lost: '들켰다!',
  },
});
export const chimney = () => games.chimney({
  set: ['tower', { light: 'night', isamu: { x: 500, pose: 'spread', dir: 1, z: 150, size: 0.5, lift: 20, ...PLAIN } }], hero: 'isamu',
  say: { start: '모서리의 두 벽을 딛고 오른다. 몸이 기우는 쪽 발을 눌러 버텨라!', slipped: '미끄러졌다! 손바닥이 까졌지만 다시 벽을 짚는다.', lost: '더는 팔에 힘이 들어가지 않는다.' },
});

/* ---------- 4장 가브리엘과 달아난 길 ---------- */
/** 달리는 열차에 올라타면 참. fast: 해안의 빠른 열차 */
export const hop = (fast) => games.hop({
  set: [fast ? 'shore' : 'hills', { light: 'night', isamu: { x: 400, pose: 'run', dir: 1, z: 200, size: 0.5, ...PLAIN } }], hero: 'isamu',
  car: 'boxcar', ladder: 0.435, reach: 74 + bond() * 8 - run.wound * 5, ...(fast ? { need: 0.62, speed: 1250, tire: 0.4 } : { need: 0.5, speed: 740, tire: 0.32 }),
  say: { start: '바퀴를 빙빙 돌려 열차만큼 빨리 달려라. 사다리가 손에 닿을 때 ‘잡기’를 누른다!', missed: '헛손질이다! 사다리가 손 옆에 왔을 때 잡아라.', slow: '열차가 너무 빨라 손이 미끄러졌다. 바퀴를 더 돌려라!' },
});
/** 찻간 검문을 피하면 참 */
export const dodge = () => {
  const spots = [['짚더미', 170], ['나무 상자', 390], ['술통', 610], ['덮개 밑', 830]], [a, b, c, d] = spots.map(([, x]) => ({ x, y: 1030, z: 190 })), low = { pose: 'down', size: 0.42, lift: 90, ...PLAIN };
  return games.dodge({
    set: ['carin', { light: 'night', isamu: { ...low, x: b.x, dir: 1, z: 110 }, gab: { ...low, x: c.x, dir: -1, z: 100 }, cards: { straw: { ...a, k: 0.85 }, crate: { ...b, k: 0.85 }, barrel: { ...c, k: 0.8 }, tarp: { ...d, k: 0.85 } } }],
    hero: 'isamu', pal: 'gab', spots, from: [1, 2],
    say: {
      start: '틈이 노랗게 밝아진 자리에 곧 손전등이 들어온다. 이사무를 가브리엘이 없는 어두운 자리로 옮겨라!', bumped: '가브리엘과 부딪쳐 소리가 났다! 그가 없는 자리로 옮겨라.', lit: '불빛이 어깨를 스쳤다! 틈이 어두운 자리로 옮겨라.',
      safe: '지나갔다. 다시 발소리가 들린다.', spoken: (lit, pal) => `밝아지는 곳: ${lit}. 가브리엘: ${pal}`,
    },
  });
};
/** 뛰어내린 곳의 이름을, 끝까지 타면 'yard'를 돌려준다 */
export const leap = () => games.leap({
  hero: 'isamu', secs: flag('alarm') ? 7.5 : 11, end: 'yard',
  stops: [
    ['junction', 'junction', 'dusk', 0.92, '선로가 여러 갈래로 갈라진다. 바퀴가 요란하게 울리고 자갈이 줄처럼 흘러간다.'],
    ['dark', 'tunnel', 'night', 0.6, '굴이 다가온다. 몇 초 뒤면 앞이 캄캄해질 것이다. 벽과의 틈은 한 뼘뿐이다.'],
    ['exit', 'tunnel', 'day', 0.22, '굴을 빠져나왔다. 오르막이 시작되면서 바퀴 소리가 느려진다. 선로 옆은 풀숲이다.', { reeds: { x: 830, y: 1080, k: 0.9, z: 260 } }],
  ].map(([id, where, light, speed, text, more]) => ({
    id, speed, text: `${text} 이사무를 오른쪽 아래로 끌었다 놓으면 뛰어내린다.`,
    set: [where, { light, isamu: { x: 480, pose: 'duck', dir: 1, z: 170, size: 0.4, lift: 385, ...PLAIN }, cards: { boxcar: { x: 330, y: 985, k: 1.05, z: 130 }, ...more } }],
  })),
});

/* ---------- 5장 ---------- */
/** 옆방의 아버지와 벽을 두드려 말한다. 틀린 횟수를 돌려준다 */
export const knock = () => games.knock({
  set: ['stone', { light: 'night', isamu: { x: 150, pose: 'floor', dir: 1, z: 210, size: 0.42, face: '', item: 'cuffs' } }], rooms: ['내 방', '8호실'],
  talk: [
    { heard: [8], want: 8, text: '벽 너머에서 소리가 난다. 드르륵은 막대, 똑은 점이다. 들은 대로 두드려 보자.' },
    { heard: [12], want: 12, text: '대답이 돌아왔다! 이번에는 더 길다.' },
    { heard: [3, 4], want: 5, text: '셋, 넷. 그러고는 조용하다. 다음 수를 기다리는 것 같다.' },
  ],
  say: { how: '벽을 톡 치면 점, 옆으로 길게 그으면 막대가 된다.', wrong: '벽 너머에서 한 번 길게 긁는 소리가 났다. 아니라는 뜻이다. 다시 들어 보자.', slowly: (n) => `천천히, 또박또박 다시 두드려 준다. ${n}이다.` },
});
/** 수갑을 풀면 참 */
export const pick = (wide) => games.pick({
  set: ['stone', { light: 'dusk' }], wide,
  say: { start: '철사 핀이 노란 틈을 지날 때 자물쇠를 두드려 건다. 셋을 걸면 수갑이 풀린다.', miss: '철사가 미끄러졌다. 핀이 틈에 닿는 순간을 기다려라.' },
});
/** 감시창의 볼트를 스프로 녹인다. 들킨 횟수를 돌려준다 */
export const rust = () => games.dab({
  set: ['oak', { light: 'dusk', cards: { hatch: { x: 500, y: 900, k: 1.35, z: 60 } } }], hatch: 'hatch',
  say: { start: '볼트 넷을 두드려 스프를 바른다. 젖어 있는 동안 녹이 슨다. 마르지 않게 하라.', caught: '“뭘 하는 거냐!” 곤봉이 문을 때렸다. 간수가 들여다볼 때는 손을 멈춰야 한다.', gone: '간수가 갔다. 마른 볼트부터 바른다.', peek: '감시창이 열린다. 손을 멈춰라!', aid: (n) => `${n}번 볼트` },
});

/* ---------- 6장 ---------- */
/** 코르테로를 피해 숨을 참는다. where: 'desk' 책상 밑, 'sacks' 자루 속. 들키지 않으면 참 */
export const breath = (where, text, rounds) => {
  const desk = where === 'desk';
  return games.breath({
    set: [desk ? 'office' : 'laundry', {
      light: 'night', isamu: { x: 270, pose: desk ? 'slump' : 'down', dir: 1, z: 150, size: 0.5, face: '', item: desk ? 'clay' : null }, cort: { x: 1250, pose: 'wary', dir: -1, z: 60, face: '', item: 'baton' },
      cards: desk ? { desk: { x: 330, y: 1040, k: 0.85, z: 190 } } : { sacks: { x: 280, y: 1050, k: 1.15, z: 200 }, sacks_2: { x: 700, y: 960, k: 0.8, z: 10 } },
    }],
    hero: 'isamu', foe: 'cort', rounds,
    say: { start: text, near: '발소리가 멈칫했다. 발소리 띠가 끝까지 차기 전에 숨을 참아야 한다.', gasp: '숨이 터져 나왔다! 발소리가 가까울 때만 참아라.' },
  });
};
/** 굴을 끝까지 파면 참 */
export const dig = () => games.dig({
  set: ['stone', { light: 'lamp' }],
  say: { start: '흙 종이를 뜯어 아래로 판다. 드러난 숫자는 둘레 여덟 칸에 묻힌 돌의 수다. 점은 1, 막대는 5. 돌을 피해 맨 아래까지!', rock: '탁! 호박돌이다. 끌이 하나 부러졌다. 숫자를 다시 살펴보자.', lost: '마지막 끌이 부러졌다.', left: (n) => `남은 끌: ${n}` },
});
/** 아버지를 업고 지붕을 건너면 참 */
export const carry = () => games.carry({
  set: ['roof', { light: 'night' }], up: 'piggy', low: 'piggyD', drain: flag('weak') ? 0.3 : 0.22,
  say: { start: '누르고 있으면 나아간다. 탐조등이 다가오면 손을 떼고 엎드려라. 쉬는 동안 아버지의 팔에 힘이 돌아온다.', slipped: '아버지의 팔이 풀려 미끄러졌다. 힘이 다하기 전에 쉬어야 한다.', lit: '빛이 등을 스쳤다! 밝은 빛이 가까워지면 손을 떼라.', grip: '아버지의 팔', goal: '담' },
});

/* ---------- 7장 ---------- */
/** 뗏목. chase: 순시선이 쫓아온다. 부딪힌 횟수를 돌려준다 */
export const sail = (chase) => {
  const crew = ['isamu', ...(flag('left') ? [] : ['dad']), ...(flag('pair') ? ['gab'] : [])], drum = flag('drum');
  return games.sail({
    set: ['sea', { light: 'night', ...Object.fromEntries(crew.map((w, i) => [w, { x: 500, pose: i ? 'slump' : 'floor', dir: i ? -1 : 1, z: 200, size: 0.26, ...PLAIN, outside: true }])) }],
    crew, raft: drum ? 'raft' : 'raftS', rock: 'rock', fin: 'fin', heavy: (drum ? 0.86 : 1) * (1.12 - crew.length * 0.08), chase,
    say: {
      start: chase ? '순시선이 쫓아온다! 뗏목을 좌우로 끌어 바위 사이로 달아나라. 노란 불빛에 오래 머물면 총알이 날아온다.' : '뗏목을 좌우로 끌어 바위와 상어를 피한다. 소용돌이는 끌어당기니 조심해라.',
      rock: '바위에 부딪혔다! 통 하나가 우그러졌다.', fin: '상어가 뗏목을 들이받았다!', lit: '총알이 통을 스쳤다! 불빛에서 벗어나라.',
    },
  });
};

/* ---------- 8장 ---------- */
/** 다이애나의 거짓말을 단서로 찢는다. cards: [단서, 이름]들. { by, patience, out } */
export const ripLie = ({ text, by }, cards, used, patience) => games.tearLie({ text, by, cards, used, patience, say: { start: '어떤 증거로 이 거짓말을 찢을까?', crowd: '객석의 인내심', miss: '객석이 술렁인다. 이 말과는 상관없는 단서다.' } });
