// 4A장 「여덟 밤」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch4a.js와 같다.
import { run, ui, make, loop, play, rain, alertBy, hurt, onward, ask, hint, keep, report, startFresh, heal, route } from '../../engine/core.js';
import { scene, cue } from '../../engine/stage.js';
import { expect } from '../../engine/games/index.js';
import { press, carve, slip, chimney } from './games.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu guard alice baton keys cuffs report money photo cot table woodchair desk chair bars sboss sbossT hug matron lock palm soap letter rice pkey tin mesh shoes bucket sketch palmkey bag rat0 rat1 truck reeds van dianaT solitary passage tower roof plain track visit office swamp coast hills hall junction';

const ROUTES = { key: '종이 열쇠로 나갔다', tower: '진정방 들창으로 나갔다', moved: '배가 올 때까지 나가지 못했다' };
/** 이 장의 준비 상태. day는 오늘이 며칠째인지. mold와 key는 0 없음, 1 어설픔, 2 좋음 */
const S = () => (run.flags.s ??= { day: 1, mold: 0, paper: false, glue: false, key: 0, tested: false, heard: false, patrol: false, letter: 0, met: false });
const cash = () => !run.flags.broke && !run.flags.paid;
const TEETH = 5;
const I = { x: 330, pose: 'stand', dir: 1, z: 190, face: '', item: null, lift: 0 }, W = { x: 730, pose: 'stand', dir: -1, z: 150, face: '', item: null };
/* 징벌방: 침대 하나뿐이다 */
const cell = (o = {}, cards = {}, light = 'dusk') => scene('solitary', { light, isamu: I, ...o, cards: { cot: { x: 720, y: 960, k: 0.95, z: 20 }, ...cards } });
const tower = (o = {}, cards = {}) => scene('tower', { light: 'night', isamu: { ...I, x: 500 }, ...o, cards });
/* 들창 밑: 모서리 두 벽을 딛고 매달려 있다 */
const UP = { ...I, x: 500, pose: 'spread', size: 0.5, lift: 250 }, MESH = { mesh: { x: 500, y: 330, k: 0.8, z: 30 } };

/* 침대에 누운 모습 */
const BED = { cot: { x: 480, y: 1000, k: 1.35, z: 110 } }, ABED = { ...I, x: 480, pose: 'lie', z: 150, size: 0.5, lift: 160 };

/* ---------- 하루의 일 ---------- */
const JOBS = [
  ['mold', '목욕 가는 길에 자물쇠 본뜨기', (s) => (s.mold === 2 ? '이미 떴다' : '')],
  ['visit', '면회 요청에 답하기', (s) => (s.paper ? '편지를 받았다' : '')],
  ['glue', '밥알과 돼지기름 모으기', (s) => (s.glue ? '모아 두었다' : '')],
  ['make', '종이 열쇠 만들기', (s) => (s.key ? '이미 있다' : !s.mold ? '본이 없다' : !s.paper ? '종이가 없다' : !s.glue ? '풀이 없다' : '')],
  ['test', '열쇠 시험하기', (s) => (!s.key ? '열쇠가 없다' : s.tested ? '잘 맞는다' : '')],
  ['listen', '소장실 청소 당번 나가기', (s) => (s.heard ? '이미 들었다' : '')],
  ['watch', '순찰 발소리 적어 두기', (s) => (s.patrol ? '외웠다' : '')],
  ['rest', '푹 자 두기', () => (run.wound ? '' : '다친 데가 없다')],
];
const RUMOR = [
  '', '여드레째 밤에 섬으로 가는 배가 온다. 그 전에 나가야 한다.',
  '방문과 통로의 자물쇠는 같은 열쇠로 열린다. 본만 뜰 수 있다면.',
  '복도에서 소장실 청소 당번을 찾는 소리가 들린다. 아무도 나서지 않는다.',
  '밤마다 발소리가 같은 박자로 지나간다. 적어 두면 쓸모가 있을 것이다.',
  '열쇠는 한 번에 맞지 않는다. 그날 밤이 되기 전에 미리 돌려 봐야 한다.',
  '소장이 밤늦게까지 전화기를 붙들고 있다.',
  '내일 밤이면 배가 온다. 마지막 하루다.',
];
const DAYS = [{ pose: 'stand' }, ABED, { pose: 'cross' }, { pose: 'slump', x: 420 }, { pose: 'wary' }, { pose: 'floor', x: 420 }, { pose: 'turned' }];
/** 달력과 할 일을 보이고 고른 일의 이름을 돌려준다. */
async function plan() {
  const s = S();
  const today = DAYS[s.day - 1];
  await cell({ isamu: { ...I, size: 0.54, ...today } }, today === ABED ? BED : {});
  const days = make('div', 'days'); days.setAttribute('aria-label', `여드레 가운데 ${s.day}일째`); days.setAttribute('role', 'img');
  for (let i = 1; i <= 8; i++) days.append(make('i', i < s.day ? 'gone' : i === s.day ? 'now' : i === 8 ? 'last' : '', i === 8 ? '배' : `${i}`));
  const have = [s.mold && (s.mold === 2 ? '또렷한 본' : '흐릿한 본'), s.paper && !s.key && '한지', s.glue && !s.key && '풀과 기름', s.key && '종이 열쇠'].filter(Boolean);
  const list = make('div', 'jobs'); let pick = '';
  for (const [id, name, why] of JOBS) {
    const no = why(s), b = make('button', 'line', name);
    if (no) { b.disabled = true; b.append(make('small', '', no)); }
    b.onclick = () => { pick = id; };
    list.append(b);
  }
  ui.replaceChildren(days, hint(`${RUMOR[s.day]}${have.length ? ` 가진 것: ${have.join(', ')}.` : ''}`), list);
  expect(`job${s.day - 1}`);
  await loop(() => pick);
  expect();
  play('thud');
  return pick;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async e1() {
    keep('e1'); rain(false); run.ally = false; delete run.flags.s; S();
    await scene('hills', { light: 'dusk', isamu: { ...I, x: 460, pose: 'cuffed', item: 'cuffs' }, guard: { ...W, x: 780, pose: 'stand' }, cards: { van: { x: 250, y: 900, k: 0.75, z: 20 } } });
    await cue({ sound: 'siren', say: [['isamu', '담을 넘은 지\n반나절 만에\n붙잡혔다.']], tell: '가브리엘이 벌어 준 시간은 골목 몇 개를 지나는 동안 다 써 버렸다. 그가 어떻게 되었는지 아무도 말해 주지 않는다.' });
    await scene('plain', { light: 'dusk', cards: { van: { x: 330, y: 1010, k: 0.5, z: 80 } } });
    await cue({ sound: 'thunder', cards: { van: { x: 560, speed: 0.5 } }, tell: 'S형무소. 산을 낀 벌판에 홀로 선 감옥이다. 달아나도 숨을 데가 없다.' });
    await cell({ isamu: { ...I, x: 300, from: 'left' } });
    await cue({ sound: 'keys', say: [['isamu', '난 징벌방에\n들어가게 되었다.']] });
    await cell({ isamu: { ...I, x: 270 }, guard: { ...W, x: 720, pose: 'offer', from: 'right' } });
    await cue({ sound: 'steps', say: [['guard', '여드레 뒤에\n배가 온다.'], ['isamu', '……']], tell: '“지옥섬으로 가는 배지. 거기서 나온 놈은 아직 없어.” 간수가 재미있다는 듯 웃었다.' });
    await cue({ sound: 'thud', guard: { x: 660, pose: 'point' }, isamu: { face: 'startled' }, say: [['guard', '어이, 입\n벌려봐.']], tell: '밤마다 입을 벌리게 하고 베개를 뒤집는다. 신발은 두 짝을 툭툭 부딪쳐 볼 뿐이다.' });
    await cue({ sound: 'thud', guard: { x: 720, pose: 'offer', item: 'baton' }, isamu: { face: '' }, say: [['guard', '나와!\n목욕이다!', 'shout']], tell: '“돌아올 때 비누 조각 하나라도 들고 오면 알지?” 손에 든 것은 모두 뒤진다. 빈손은 거들떠보지도 않는다.' });
    await cell({ isamu: { ...I, x: 380, pose: 'kick', face: 'shout' } });
    await cue({ sound: 'crash', shake: true, say: [['isamu', '제기랄!', 'shout']] });
    await cell({ isamu: { ...I, x: 430, pose: 'floor' } }, {}, 'night');
    await cue({ say: [['isamu', '역시 탈옥할 수\n밖에 없겠어.'], ['isamu', '이번엔 신중하게\n시도해야...']] });
    await scene('passage', { light: 'night', isamu: { ...I, x: 230, pose: 'wary' }, cards: { lock: { x: 620, y: 860, k: 0.7, z: 40 } } });
    await cue({ sound: 'beat', tell: '낮에 할 수 있는 일은 하루에 하나뿐이다. 남은 낮은 일곱. 여덟째 밤에는 배가 온다.' });
    return 'e2';
  },
  // 하루에 한 가지
  async e2() {
    const s = S();
    if (s.day > 7) return 'e8';
    keep('e2'); alertBy(-10);
    const job = await plan();
    await JOB[job](s);
    s.day++;
    return 'e2';
  },
  async e8() {
    keep('e8');
    const s = S();
    await cell({ isamu: { ...I, x: 380, pose: 'wary' } }, {}, 'night');
    await cue({ sound: 'thunder', tell: '여덟째 밤이 왔다.' });
    if (!s.key) {
      await cue({ sound: 'thud', isamu: { x: 260 }, guard: { ...W, from: 'right', pose: 'point' }, say: [['guard', '어이, 나와! 널\n진정방으로 옮긴다.']], tell: '쓸 수 있는 열쇠가 없다. 배가 닿을 때까지 달아날 생각도 못 하게 가두려는 것이다.' });
      return 'e8tower';
    }
    await scene('passage', { light: 'night', isamu: { ...I, x: 300, pose: 'offer', item: 'pkey' }, cards: { lock: { x: 640, y: 860, k: 0.7, z: 40 } } });
    await cue({ sound: 'keys', isamu: { x: 390, pose: 'point' }, tell: '숨을 죽이고 열쇠를 밀어 넣었다.' });
    if (s.key === 1 && !s.tested) {
      await cue({ sound: 'crash', shake: true, alert: 15, isamu: { x: 330, pose: 'hold', face: 'startled', item: 'pkey' }, say: [['isamu', '이래선\n소용없어.']], tell: '종이 열쇠가 구멍 속에서 부러졌다. 한 번이라도 미리 돌려 보았다면…' });
      await cue({ sound: 'siren', isamu: { x: 230, pose: 'choke', item: null }, cards: { lock: null }, guard: { ...W, from: 'right', pose: 'point' }, say: [['guard', '어이, 나와! 널\n진정방으로 옮긴다.']] });
      return 'e8tower';
    }
    await cue({ sound: 'keys', isamu: { face: 'smile' }, say: [['isamu', '돌아갔다.\n문이 열린다.']] });
    keep('e8go');
    return 'e8go';
  },
  async e8go() {
    if (!(await slip(S().patrol))) {
      hurt();
      await scene('passage', { light: 'night', isamu: { ...I, x: 330, pose: 'guard', face: 'startled' }, guard: { ...W, x: 700, pose: 'swing', item: 'baton' } });
      await cue({ sound: 'crash', shake: true, flash: true, isamu: { pose: 'down', x: 250, face: 'hurt' }, guard: { x: 740 }, say: [['guard', '무슨 짓이야,\n이 자식!', 'shout']] });
      await cue({ guard: { pose: 'point', item: null }, say: [['guard', '탈옥을 막기\n위한 조치지.']] });
      return 'e8tower';
    }
    route('key');
    await scene('hall', { light: 'night', isamu: { ...I, x: 560, pose: 'run', from: 'left', pace: 380, item: 'pkey' }, cards: { bars: { x: 170, y: 935, k: 0.95, z: 40 } } });
    await cue({ sound: 'steps', tell: '마지막 통로 문이 등 뒤에서 닫혔다. 밥알과 돼지기름으로 굳힌 종이 한 조각이 쇠문 두 개를 열었다.' });
    return 'e9';
  },
  // 진정방: 천장의 들창으로
  async e8tower() {
    keep('e8tower');
    await tower({ isamu: { ...I, x: 420, pose: 'trip', from: 'left', face: 'hurt' } });
    await cue({ sound: 'crash', tell: '진정방. 탑처럼 홀로 선 방이다.' });
    await cue({ isamu: { x: 500, pose: 'wary', face: '' }, tell: '여기서 나간 사람은 아무도 없다고 한다.' });
    await cue({ isamu: { pose: 'point', face: 'startled' }, say: [['isamu', '저기로 올라갈 순\n없을까?']] });
    await cue({ sound: 'beat', isamu: { pose: 'cross', face: '' }, tell: '바닥에서 천장까지 3미터가 넘는다. 도구도, 밧줄도 없다. 있는 것은 두 벽이 만나는 모서리뿐이다.' });
    const way = await ask({ text: '맨몸으로 어떻게 올라갈까?', names: ['모서리에 등을 대고', '두 벽 사이에 엎드려'], late: 0 });
    if (way === 1) {
      await cue({ sound: 'swish', isamu: { pose: 'spread', lift: 130 }, tell: '방이 너무 넓다. 팔다리를 끝까지 뻗어야 겨우 닿는다.' });
      await cue({ sound: 'swish', isamu: { pose: 'lie', lift: 0, face: 'hurt', fast: true }, hit: 200, sound2: 'crash', shake: true, flash: true, alert: 10, tell: '등부터 떨어졌다. 다른 길은 없다. 모서리에 등을 대고 다리로 버틴다.' });
    }
    if (!(await chimney())) return 'e8moved';
    await tower({ isamu: UP }, MESH);
    await cue({ sound: 'thud', isamu: { pose: 'spreadup', lift: 250 }, tell: '들창에 손이 닿았다. 쇠망을 넣은 유리다. 밀어도 두드려도 꿈쩍하지 않는다.' });
    await cue({ sound: 'keys', isamu: { item: 'tin' }, hit: 1300, then: { show: 'tin' }, tell: '창틀에 못질한 양철판이 너덜거린다. 비틀어 떼어 내자 녹슨 못 하나가 함께 빠졌다.' });
    keep('e8saw');
    return 'e8saw';
  },
  async e8saw() {
    await tower({ isamu: UP }, MESH);
    const tool = await ask({ text: '창틀은 나무, 창은 철망 든 유리다. 무엇으로 어디를 노릴까?', names: ['못으로 유리를 긁는다', '양철판으로 창틀을 켠다'], late: 0 });
    if (tool === 0) {
      await cue({ sound: 'slap', isamu: { pose: 'spreadup', lift: 250 }, tell: '끼이익. 소름 끼치는 소리가 탑 안에 울려 퍼졌다.' });
      await cue({ sound: 'siren', shake: true, alert: 18, isamu: { pose: 'spread', lift: 250, face: 'startled' }, say: [['isamu', '위, 위험해!', 'shout']] });
      await tower({ isamu: { ...I, x: 360, pose: 'lie' }, guard: { ...W, x: 800, pose: 'wary', from: 'right' } });
      await cue({ sound: 'steps', isamu: { x: 420, pose: 'curl', lift: 0, face: '', item: null }, guard: { ...W, x: 900, from: 'right', pose: 'wary', z: 60 }, hit: 1800, then: { guard: { out: 'right' } }, tell: '바닥에 웅크리고 자는 척했다. 간수가 돌아갈 때까지 식은땀이 흘렀다. 이번에는 창틀이다.' });
    }
    await tower({ isamu: { ...I, x: 500, pose: 'give', item: 'tin' } }, MESH);
    await cue({ sound: 'keys', tell: '양철판에 못으로 구멍을 줄지어 뚫고 반으로 접었다. 접힌 자리가 톱날이 된다.' });
    await cue({ sound: 'swish', isamu: { ...UP, pose: 'spreadup', item: 'tin' }, tell: '나무 창틀의 네 귀퉁이를 켰다. 그래도 창은 떨어지지 않는다. 오래된 칠이 붙들고 있다.' });
    const last = await ask({ text: '곧 순찰이 돈다. 시간이 얼마 없다.', names: ['창틀을 지렛대로 쓴다', '머리로 들이받는다'], late: 1 });
    if (last === 0) {
      await cue({ sound: 'swish', cards: { mesh: { rot: 0.06 } }, tell: '조금씩 벌어지기는 한다. 하지만 너무 느리다.' });
      await cue({ sound: 'keys', alert: 15, isamu: { pose: 'spread', lift: 330, face: 'startled', item: null }, guard: { ...W, x: 880, z: 40, size: 0.4, from: 'right', pose: 'wary' }, tell: '문이 열렸다. 나는 들창 바로 밑 모서리에 매달려 숨을 멈췄다. 간수는 위를 올려다보지 않았다.' });
    }
    await tower({ isamu: { ...UP, face: 'hurt' } }, MESH);
    await cue({ sound: 'crash', shake: true, flash: true, isamu: { lift: 300, fast: true }, pop: [500, 330, '쾅'], tell: '머리로 들창을 들이받았다.' });
    await cue({ sound: 'crash', shake: true, isamu: { lift: 260 }, hit: 260, then: { isamu: { lift: 305, fast: true }, cards: { mesh: { rot: 0.12, y: 318 } } }, tell: '한 번, 두 번, 다섯 번. 눈앞이 번쩍거렸다.' });
    if (last === 1) hurt(); // 지렛대로 벌려 두었으면 덜 다친다
    await cue({ sound: 'thud', hit: 250, then: { cards: { mesh: { x: 1250, y: 120, rot: 1.4, speed: 4 } }, isamu: { pose: 'spreadup', lift: 260, face: '' } }, sound2: 'crash', shake: true, tell: '들창이 빠졌다. 밤바람이 쏟아져 들어왔다.' });
    route('tower');
    await scene('roof', { light: 'night', isamu: { ...I, x: 460, pose: 'duck', size: 0.5 } });
    await cue({ sound: 'swish', isamu: { pose: 'wary' }, tell: '여기서 나간 사람은 아무도 없다고 했다. 오늘까지는.' });
    return 'e9';
  },
  async e8moved() {
    route('moved'); hurt();
    await tower({ isamu: { ...I, x: 420, pose: 'lie', face: 'hurt' } });
    await cue({ sound: 'thud', tell: '바닥에 누워 들창을 바라보았다. 네모난 밤하늘이 조금씩 밝아 왔다.' });
    await cue({ sound: 'keys', light: 'dusk', isamu: { x: 330, pose: 'slump' }, guard: { ...W, x: 720, pose: 'offer', item: 'cuffs', from: 'right' }, tell: '문이 열렸다. 간수가 수갑을 흔들었다. “배가 왔다. 섬으로 가자.”' });
    return ending();
  },
  // 담 밖
  async e9() {
    keep('e9'); rain(false);
    const s = S();
    await scene('roof', { light: 'night', isamu: { ...I, x: 380, pose: 'run', from: 'left', pace: 330, size: 0.5 } });
    await cue({ sound: 'steps', hit: 700, then: { isamu: { x: 700, pose: 'leap', lift: 120 } }, tell: '지붕 끝에서 몸을 던졌다. 아직 끝난 것이 아니다.' });
    await scene('plain', { light: 'night', beam: true, isamu: { ...I, x: 560, pose: 'run', from: 'left', pace: 420 } });
    await cue({ sound: 'siren', alert: 10, tell: '형무소 쪽에서 사이렌이 울리기 시작했다.' });
    await cue({ sound: 'thud', beam: false, isamu: { x: 330, pose: s.paper ? 'hold' : 'wary', dir: 1, item: s.paper ? 'letter' : null }, ...(s.paper ? { hit: 700, then: { show: 'sketch' } } : {}), tell: s.paper ? '편지 귀퉁이에 앨리스가 그린 작은 그림이 있었다. 떠오르는 해와 나란한 두 줄.' : '어디로 가야 할지 알려 주는 사람은 아무도 없다.' });
    const way = await ask({ text: '어느 쪽으로 달릴까?', names: ['북쪽 산', '동쪽 철도', '남쪽 해안'], late: 0 });
    if (way === 0) {
      await scene('swamp', { light: 'night', isamu: { ...I, x: 460, pose: 'wobble', lift: -60, face: 'startled' }, cards: { reeds: { x: 660, y: 1105, k: 1, z: 240 }, reeds_2: { x: 120, y: 1095, k: 0.9, z: 230 } } });
      await cue({ sound: 'thud', say: [['isamu', '안돼! 돌아갈\n수밖에 없겠어!', 'shout']], tell: '늪을 헤치고 돌아 나왔다. 산에서 내려다보니 동쪽에 선로가 희미하게 빛난다.' });
    }
    if (way === 2) {
      await scene('coast', { light: 'night', isamu: { ...I, x: 400, pose: 'wary' } });
      await cue({ sound: 'swish', tell: '배는 한 척도 없다. 바다 건너 검은 섬만 보인다. 물가를 따라 동쪽 선로까지 되돌아왔다.' });
    }
    if (way !== 1) { hurt(); s.lost = true; }
    await scene('track', { light: 'night', isamu: { ...I, x: 480, pose: 'sad', from: 'left', pace: 300 } });
    await cue({ sound: 'steps', tell: way === 1 ? '떠오르는 해는 동쪽, 나란한 두 줄은 선로다. 숨이 턱에 닿도록 달렸다.' : '발이 엉망이 되었지만 선로에 닿았다.' });
    if (!s.paper || s.letter !== 8) {
      await cue({ sound: 'beat', isamu: { pose: 'wary', face: 'startled' }, say: [['isamu', '아무도 없다.']], tell: s.paper ? '앨리스는 오늘이 여덟째 밤이라고 적었다. 나는 열셋으로 읽었고, 오겠다는 답을 보내지 못했다.' : '바깥에서 기다려 줄 사람을 만들어 두지 못했다. 면회를 온 사람이 누구였는지도 끝내 알지 못했다.' });
      await cue({ sound: 'siren', shake: true, isamu: { x: 760, pose: 'run', pace: 220 }, guard: { x: 200, pose: 'run', dir: 1, from: 'left', z: 100, item: 'baton', face: '' }, tell: '선로 끝에서 손전등 불빛이 하나둘 켜졌다. 그날 밤 나는 십 리도 가지 못했다.' });
      return ending();
    }
    return 'e10';
  },
  async e10() {
    keep('e10');
    const s = S();
    await scene('track', { light: 'night', isamu: { ...I, x: 270 }, alice: { x: 720, pose: 'run', dir: -1, from: 'right', pace: 340, z: 170, face: 'smile', item: null } });
    await cue({ sound: 'thud', alice: { pose: 'offer' }, isamu: { face: 'startled' }, say: [['alice', '이사무!\n정말 왔군요!']] });
    await scene('track', { light: 'night', cards: { hug: { x: 500, y: 1010, k: 1.05, z: 160 } } });
    await cue({ sound: 'steps', tell: '선로 옆 창고에서 앨리스가 뛰어나와 나를 끌어안았다. 다른 손에는 서류 가방을 꼭 쥐고 있다.' });
    await scene('track', { light: 'night', isamu: { ...I, x: 270 }, alice: { x: 700, pose: 'offer', dir: -1, z: 170, face: s.heard ? 'startled' : '', item: 'report' } });
    await cue({ tell: s.heard
      ? '소장의 전화 이야기를 들려주자 앨리스의 눈이 커졌다. “8호 노인… 아버님이에요. 살아 계신 거예요!” 가방에는 다이애나가 빼돌린 소장품 목록이 들어 있다.'
      : '“미술관 장부를 베껴 왔어요. 다이애나가 매달 지옥섬으로 돈을 보내요. 누군가를 거기 가둬 두고 있는 거예요.”' });
    await cue({ sound: 'siren', shake: true, flash: true, alert: 15, beam: true, isamu: { face: 'startled' }, alice: { face: 'startled', pose: 'wary' }, cards: { truck: { x: 880, y: 850, k: 0.55, z: -10 }, truck_2: { x: 560, y: 835, k: 0.45, z: -14 } }, tell: '전조등이 창고 벽을 훑었다. 트럭이 두 대다. 앨리스의 차에는 아직 시동도 걸리지 않았다.' });
    const pick = await ask({ text: '둘이 함께라면 차에 닿기 전에 붙잡힌다.', names: ['불빛 속으로 뛰어든다', '앨리스와 함께 달린다'], late: 1 });
    if (pick === 0) {
      run.flags.proof = true;
      await scene('track', { light: 'night', beam: 500, isamu: { ...I, x: 500, pose: 'choke', from: 'left', pace: 420, face: 'shout' } });
      await cue({ sound: 'steps', sound2: 'siren', shake: true, hit: 500, tell: '“여기다!” 나는 선로 한가운데로 뛰어나갔다. 불빛이 모두 나를 따라왔다. 등 뒤에서 앨리스의 차가 멀어지는 소리가 들렸다.' });
      await cue({ isamu: { x: 270, pose: 'slump', face: 'smile' }, guard: { ...W, x: 800, from: 'right', pose: 'point' }, say: [['isamu', '장부는\n무사하다.'], ['isamu', '이제\n내 차례다.']], tell: '땅에 눌린 채 나는 웃었다. 그들이 나를 데려갈 곳은 어차피 내가 가려던 곳이다.' });
    } else {
      run.flags.watched = true;
      await scene('track', { light: 'night', beam: true, isamu: { ...I, x: 640, pose: 'run', from: 'left', pace: 400, face: 'startled' }, alice: { x: 860, pose: 'run', dir: 1, from: 'left', pace: 520, z: 150, face: 'startled', item: null }, guard: { x: 200, pose: 'run', dir: 1, from: 'left', pace: 260, z: 120, face: '', item: 'baton' } });
      await cue({ sound: 'crash', shake: true, flash: true, say: [['guard', '어이,\n거기 서!', 'shout']] });
      await scene('track', { light: 'night', isamu: { ...I, x: 160, pose: 'choke', face: 'shout' }, alice: { x: 480, pose: 'offer', dir: 1, z: 150, face: 'startled', item: 'bag' }, guard: { ...W, x: 800, pose: 'grab', z: 180 } });
      await cue({ sound: 'slap', say: [['guard', '떨어져!', 'shout']] });
      await cue({ sound: 'swish', guard: { x: 700, pose: 'grab', fast: true }, hit: 450, then: { guard: { x: 820, pose: 'offer', item: 'bag' }, alice: { item: null, pose: 'point', dir: 1 } }, tell: '앨리스는 외국인이라 추방으로 끝났다. 하지만 서류 가방은 빼앗겼다. 끌려가면서도 그녀는 끝까지 내 이름을 불렀다.' });
    }
    return ending();
  },
};

const lose = async (text) => { await cell({ isamu: { ...I, x: 430, pose: 'slump', face: '' } }); return cue({ sound: 'beat', tell: text }); };
const boss = (o = {}, cards = {}, light = 'lamp') => scene('office', { light, isamu: { ...I, x: 230 }, ...o, cards: { desk: { x: 720, y: 1020, k: 0.9, z: 170 }, sboss: { x: 730, y: 940, k: 0.95, z: 90 }, ...cards } });
const visit = (o = {}, cards = {}) => scene('visit', { light: 'day', isamu: { ...I, x: 210, pose: 'chair' }, alice: { x: 760, pose: 'chair', dir: -1, z: 150, face: '', item: null }, ...o, cards: { table: { x: 485, y: 1035, k: 0.85, z: 230 }, ...cards } });
const JOB = {
  async mold(s) {
    await scene('passage', { light: 'dusk', isamu: { ...I, x: 560, pose: 'wary', from: 'left', pace: 260 }, guard: { ...W, x: 230, dir: 1, pose: 'wary', from: 'left', pace: 200 } });
    await cue({ sound: 'steps', tell: '목욕탕은 통로 끝에 있다. 돌아오는 길에 자물쇠 바로 옆을 지난다.' });
    await scene('passage', { light: 'dusk', isamu: { ...I, x: 300, pose: 'hold' }, cards: { lock: { x: 660, y: 860, k: 0.7, z: 40 } } });
    await cue({ sound: 'swish', tell: '열쇠를 만들려면 형을 뜰 필요가 있다…' });
    if (await ask({ text: '무엇으로 자물쇠의 본을 뜰까?', names: ['불린 손바닥', '숨겨 온 비누'], late: 1 })) {
      await cue({ sound: 'beat', isamu: { item: 'soap', face: 'startled', x: 250 }, cards: { lock: null }, guard: { ...W, pose: 'point', from: 'right' }, tell: '간수의 눈이 내 손에서 멈췄다.' });
      await cue({ sound: 'crash', shake: true, flash: true, alert: 15, isamu: { item: null, pose: 'choke', face: 'hurt' }, guard: { x: 680, pose: 'swing', item: 'baton' }, say: [['guard', '무슨 짓이야,\n이 자식!', 'shout']] });
      hurt();
      return lose('비누를 빼앗기고 곤봉까지 맞았다. 손에 든 것은 모두 뒤진다고 했는데. 하루가 그냥 지나갔다.');
    }
    await cue({ sound: 'steps', isamu: { pose: 'offer' }, tell: '뜨거운 물에 오래 불린 손바닥은 밀랍처럼 무르다. 간수가 문을 잠그느라 고개를 돌렸다.' });
    const got = await press();
    s.mold = Math.max(s.mold, got);
    if (!got) return lose('힘을 주기도 전에 간수가 돌아보았다. 손바닥에는 아무 자국도 남지 않았다.');
    await cell({ isamu: { ...I, x: 330, pose: 'hold', face: got === 2 ? 'smile' : '' } });
    return cue({ sound: 'swish', hit: 400, then: { show: 'palmkey' }, sound2: 'thud', tell: got === 2 ? '손바닥 한가운데 열쇠 구멍의 이가 또렷하게 박혔다. 방으로 돌아와 벽에 긁어 옮겨 두었다.' : '자국이 남기는 했지만 가장자리가 뭉개졌다. 이대로도 만들 수는 있을 것이다.' });
  },
  async visit(s) {
    await boss();
    await cue({ sound: 'steps', say: [['sboss', '자네 약혼자가\n미국에서 만나러\n왔구먼.']], tell: '나에게는 약혼자가 없다. 누구일까?' });
    s.paper = true;
    if (cash()) {
      s.met = true;
      await cue({ isamu: { pose: 'offer', item: 'money' }, say: [['isamu', '돈입니까?'], ['sboss', '이해가 빠르군.']] });
      await cue({ sound: 'swish', isamu: { pose: 'stand', item: null }, cards: { money: { x: 400, y: 700, k: 0.62, z: 200, up: 1, speed: 4, to: { x: 640, y: 760 } } }, hit: 1100, then: { cards: { money: null } }, sound2: 'thud', tell: '옷 솔기에 꿰매 둔 돈을 모두 내놓았다. 소장은 세어 보지도 않고 서랍에 쓸어 넣었다.' });
      await scene('visit', { light: 'day', isamu: { ...I, x: 300, from: 'left' }, cards: { matron: { x: 800, y: 1010, k: 0.95, z: 60 } } });
      await cue({ sound: 'keys', tell: '면회실로 가보니…' });
      await scene('visit', { light: 'day', isamu: { ...I, x: 240, face: 'startled' }, alice: { x: 700, pose: 'offer', dir: -1, z: 170, face: '', item: null } });
      await cue({ sound: 'beat', say: [['isamu', '앨리스!', 'shout']] });
      await cue({ isamu: { face: '' }, say: [['alice', '근친자가 아니면 만날\n수 없어서 약혼자라고\n한 거에요.'], ['alice', '그렇게 알고\n있어요.']] });
      await visit();
      await cue({ say: [['alice', '아버지가 사고를\n당하셨을 때 바로\n귀국해야 했어요.'], ['isamu', '아버지가 돌아가신\n것도 몰랐어...']] });
      await cue({ alice: { face: 'startled' }, say: [['alice', '다이애나는\n알렸다고\n하던 걸요.']] });
      await cue({ isamu: { pose: 'chairpoint' }, alice: { face: '' }, say: [['isamu', '내 발을\n묶어놓을\n속셈인 거야.'], ['alice', '유산 때문만은\n아닌 것 같아.']], tell: '“다이애나가 수장고 열쇠를 바꿨어요. 밤마다 상자가 나가요.” 앨리스가 목소리를 낮췄다.' });
      await scene('visit', { light: 'day', isamu: { ...I, x: 170 }, alice: { x: 460, pose: 'stand', dir: -1, z: 150, face: '', item: null }, cards: { matron: { x: 810, y: 1010, k: 0.95, z: 80 } } });
      await cue({ sound: 'thud', say: [['matron', '시간입니다.']] });
      await cue({ alice: { pose: 'offer', item: 'letter' }, isamu: { pose: 'offer' }, say: [['alice', '사랑해요,\n이사무!']] });
      await cue({ sound: 'swish', isamu: { pose: 'hold', item: 'letter' }, alice: { item: null }, hit: 700, then: { alice: { pose: 'stand' } }, tell: '끌려 나오는 내 손에 그녀가 접은 종이를 쥐여 주었다.' });
    } else {
      await cue({ say: [['sboss', '돈은\n있나?'], ['sboss', '없으면\n편지만\n전해 주지.']], tell: '빈털터리라는 말에 소장은 손을 내저었다. 만나게 해 줄 수는 없다고 했다.' });
      await scene('visit', { light: 'day', alice: { x: 560, pose: 'chairsad', dir: -1, z: 150, face: '', item: null }, cards: { woodchair: null, table: { x: 330, y: 1035, k: 0.85, z: 230 } } });
      await cue({ tell: '나중에야 알았다. 그 시간 앨리스는 벽 하나를 사이에 두고 앉아 있었다.' });
      await scene('visit', { light: 'day', alice: { x: 330, pose: 'offer', dir: 1, z: 170, face: '', item: 'letter' }, cards: { matron: { x: 760, y: 1010, k: 0.95, z: 80 } } });
      await cue({ say: [['alice', '그에게 이걸\n전해주세요.']] });
    }
    await cell({ isamu: { ...I, x: 330, pose: 'floor', item: 'letter' } });
    await cue({ tell: '방에 돌아와 편지를 펼쳤다. 두껍고 질긴 한지다. 유물을 수리할 때 쓰던 바로 그 종이다.' });
    await cue({ sound: 'beat', isamu: { x: 220 }, show: 'letter', stay: true, tell: '글자는 하나도 없고 마야 숫자뿐이다. 막대 하나에 점 셋. 뒤의 기호는 ‘날’을 뜻한다.' });
    const pick = await ask({ text: '앨리스는 언제 바깥에서 기다리겠다는 것일까?', names: ['8일째 밤', '13일째 밤'], calmly: true });
    s.letter = pick ? 13 : 8;
    if (pick) await cue({ say: [['isamu', '열사흘째라.\n그 전에\n내가 섬에\n가 있겠군.']], tell: '어딘가 이상했지만, 간수의 발소리에 편지를 접었다.' });
    else await cue({ sound: 'win', isamu: { face: 'smile' }, tell: '막대는 5, 점은 1. 여덟째 밤이다. 배가 오는 바로 그날, 앨리스는 배가 오는 것까지 알고 있었다.' });
  },
  async glue(s) {
    s.glue = true;
    await cell({ isamu: { ...I, x: 330, pose: 'floor', item: 'rice' } });
    await cue({ sound: 'swish', tell: '점심에 나온 밥을 한 숟갈만 남기고 삼키지 않았다. 국에 뜬 돼지기름도 손톱으로 걷어 냈다.' });
    await cue({ isamu: { item: null, pose: 'slump' }, show: ['rice', '밥알과 돼지기름'], tell: '배가 고파 잠이 오지 않는다. 하지만 밥알은 풀이 되고 기름은 종이를 굳힌다. 고미술 수리의 첫걸음이다.' });
  },
  async make(s) {
    await cell({ isamu: { ...I, x: 330, pose: 'give', item: 'letter' } });
    await cue({ sound: 'swish', tell: '앨리스의 편지를 가늘게 찢어 꼬았다. 짓이긴 밥알을 바르고 겹겹이 말았다.' });
    await cue({ isamu: { item: 'pkey' }, tell: '이제 이의 모양을 깎을 차례다.' });
    const right = await carve(s.mold);
    if (right < 3) {
      s.glue = false;
      return lose(`이가 ${right ? `${right}개밖에 맞지 않는다` : '하나도 맞지 않는다'}. 물에 풀어 종이로 되돌렸다. 풀과 기름은 다시 모아야 한다.`);
    }
    s.key = right === TEETH ? 2 : 1;
    await cell({ isamu: { ...I, x: 330, pose: 'floor', item: 'pkey' } });
    await cue({ sound: 'thud', tell: '돼지기름을 발라 침대 밑에서 하룻밤 말렸다.' });
    return cue({ sound: 'keys', isamu: { pose: 'hold', face: s.key === 2 ? 'smile' : '' }, hit: 500, then: { show: ['pkey', '종이 열쇠'] }, tell: s.key === 2 ? '쇠처럼 단단하다. 벽에 옮겨 둔 본과 한 치도 다르지 않다.' : '단단하게 굳었다. 다만 이 한두 개가 본과 조금 다른 것 같다. 진짜 자물쇠에 넣어 봐야 안다.' });
  },
  async test(s) {
    await scene('passage', { light: 'night', isamu: { ...I, x: 380, pose: 'point', item: 'pkey' }, cards: { lock: { x: 640, y: 860, k: 0.7, z: 40 } } });
    await cue({ sound: 'keys', tell: '모두 잠든 시각, 창살 밖으로 팔을 뻗어 열쇠를 넣었다.' });
    if (s.key === 1) await cue({ sound: 'beat', say: [['isamu', '뻑뻑하다.\n두 번째 이가\n걸린다.']], tell: '손톱으로 튀어나온 데를 조금씩 갈아 냈다. 이번에는 끝까지 돌아갔다.' });
    else await cue({ sound: 'keys', isamu: { face: 'smile' }, say: [['isamu', '좋아! 테스트\n성공이다!']] });
    s.key = 2; s.tested = true;
    await scene('passage', { light: 'night', isamu: { ...I, x: 200, pose: 'hold', item: 'pkey', face: 'startled' }, guard: { ...W, x: 720, pose: 'wary', from: 'right', pace: 200 } });
    await cue({ sound: 'steps', shake: true, alert: 10, tell: '발소리! 예정에 없던 순찰이다. 열쇠를 숨겨야 한다.' });
    const spot = await ask({ text: '간수가 문 앞까지 왔다. 어디에 숨길까?', names: ['입 속', '신발 속', '베개 밑'], late: 0 });
    await cell({ isamu: { ...I, x: 250, pose: 'stand', face: 'startled' }, guard: { ...W, x: 680, pose: spot === 0 ? 'point' : 'offer', item: spot === 1 ? 'shoes' : null } }, {}, 'night');
    if (spot === 1) {
      await cue({ sound: 'swish', hit: 350, sound2: 'thud', shake: 0.5, tell: '간수가 신발 두 짝을 툭툭 부딪쳐 보았다. 내 심장 소리가 더 컸다.' });
      return cue({ sound: 'swish', isamu: { face: 'smile' }, say: [['guard', '자!']], tell: '열쇠는 밑창 틈에 끼어 떨어지지 않았다.' });
    }
    s.key = 0; s.tested = false; hurt();
    if (spot === 0) {
      await cue({ sound: 'thud', say: [['guard', '어이, 입\n벌려봐.']] });
      await cue({ sound: 'crash', shake: true, flash: true, isamu: { pose: 'choke', face: 'shout' }, guard: { x: 600, pose: 'grab' }, tell: '들켜 버렸다.' });
    } else await cue({ sound: 'crash', shake: true, flash: true, guard: { pose: 'hold', item: 'pkey' }, say: [['guard', '이건\n뭐지?']], tell: '베개 밑으로 들어온 손이 멈췄다.' });
    // 종이와 본은 남아 있어 풀만 모으면 다시 만들 수 있다
    s.glue = false;
    return lose('심심해서 만든 장난감이라고 우겼다. 간수는 종이 열쇠를 바닥에 짓이기고 나갔다. 종이는 주워 모았지만 풀과 기름은 다시 모아야 한다.');
  },
  async listen(s) {
    s.heard = true;
    await scene('hall', { light: 'lamp', isamu: { ...I, x: 380, pose: 'give' }, cards: { bucket: { x: 700, y: 1010, k: 0.9, z: 150 } } });
    await cue({ sound: 'swish', tell: '물통과 걸레를 들고 소장실 앞 복도를 닦았다. 문이 한 뼘쯤 열려 있다.' });
    await scene('office', { light: 'lamp', cards: { desk: { x: 560, y: 1020, k: 0.95, z: 170 }, sbossT: { x: 560, y: 940, k: 1, z: 90 } } });
    await cue({ sound: 'tick', tell: '소장은 전화기에 대고 굽실거렸다.' });
    await cue({ sound: 'beat', say: [['sbossT', '염려\n마십시오,\n부인.'], ['sbossT', '아들도 곧\n섬으로\n보냅니다.']], tell: `“8호 노인 말입니까? 아직 입을 열지 않습니다. 장부가 어디 있는지는…” 걸레를 쥔 손이 굳었다.${run.clues.includes('ledger') ? ' 병동 장부의 ‘섬으로 이송, 8호’.' : ''}`, clue: 'call' });
    await scene('hall', { light: 'dusk', isamu: { ...I, x: 250, pose: 'floor', face: 'startled' }, cards: { dianaT: { x: 690, y: 1000, k: 0.95, z: 60 } } });
    await cue({ sound: 'thunder', flash: true, tell: '수화기 너머의 목소리를 나는 안다. 몇 해 동안 한집에서 들어 온 목소리다. 다이애나.' });
    await cue({ sound: 'beat', cards: { dianaT: null }, isamu: { x: 430, pose: 'slump', face: '' }, tell: '아들도, 라고 했다. 그렇다면 8호 노인은 누구의 아버지인가.' });
  },
  async watch(s) {
    s.patrol = true;
    await cell({ isamu: { ...I, x: 260, pose: 'down' } }, { rat0: { x: 520, y: 1010, k: 0.45, z: 210, up: 1 }, rat0_2: { x: 680, y: 990, k: 0.4, z: 170, up: 1 } }, 'night');
    await cue({ sound: 'steps', hit: 700, then: { cards: { rat0: { x: 1250, speed: 2.4 }, rat0_2: { x: 1250, speed: 3 } } }, sound2: 'swish', tell: '쥐들이 먼저 안다. 간수가 오기 직전이면 일제히 숨는다.' });
    await scene('passage', { light: 'night', isamu: { ...I, x: 180, pose: 'wary', dir: 1 }, guard: { ...W, x: 800, pose: 'wary', from: 'right', pace: 160, z: 60, size: 0.5 } });
    await cue({ sound: 'steps', guard: { x: 560, pace: 90 }, tell: '밤새 창살에 귀를 대고 세었다. 끝에서 끝까지 스무 걸음. 돌아서기 전에 잠깐 멈춘다. 벽에 모두 그어 두었다.' });
  },
  async rest() {
    heal();
    await cell({ isamu: { ...ABED, face: 'smile' } }, BED);
    await cue({ sound: 'swish', say: [['isamu', '이제 좀\n살 것 같군.']], tell: '하루를 통째로 잤다. 욱신거리던 상처가 조금 아물었다. 창살 사이로 별이 보인다.' });
  },
};

/** 4A장을 마친 화면 */
function ending() {
  const s = S(), out = run.path !== 'moved', { proof, watched } = run.flags;
  return report('여덟 밤', [
    ['여덟째 밤', ROUTES[run.path]],
    ['앨리스', proof ? '장부 사본을 들고 빠져나갔다' : watched ? '추방당하고 서류를 빼앗겼다' : s.met ? '밖에서 소식을 기다린다' : s.paper ? '편지로만 만났다' : '만나지 못했다'],
    ['알게 된 것', s.heard ? '섬의 8호 노인은 누군가의 아버지다' : proof ? '다이애나는 매달 섬으로 돈을 보낸다' : '다이애나는 내가 돌아오지 않기를 바란다'],
  ], [`${out ? '담은 넘었지만 섬은 피하지 못했다.' : '배에 실려 섬으로 간다.'} 다음 장: 지옥섬.`],
  Object.keys(ROUTES), ['call'], onward(5, 'f1'), ['1장부터 다시', () => startFresh('c1')]);
}
