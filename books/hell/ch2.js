// 2장 「우리 속」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch2.js와 같다.
import { run, clamp, rain, hurt, ask, keep, report, heal, onward, route } from '../../engine/core.js';
import { scene, cue, dolls } from '../../engine/stage.js';
import { search, drawLot, swap, brawl } from './games.js';

const ROUTES = { swap: '제비를 바꿔치기했다', stand: '두목에게 맞섰다', silent: '나서지 않았다' };
const bond = (n) => { run.flags.bond = clamp((run.flags.bond ?? 0) + n, 0, 3); };
/** 빵을 나누지 않았다면 아직 이름을 모른다. */
const him = () => (run.flags.bread ? '가브리엘' : '옆자리 사내');

/* 감방을 채운 사람들. 앉은 사람은 뒤에 선다. */
const CROWD = { sitL: { x: 200, k: 0.8, z: 30 }, sitR: { x: 800, k: 0.8, z: 30 } };
const LAUGH = { laughL: { x: 190, y: 960, k: 0.82, z: 40 }, laughR: { x: 830, y: 960, k: 0.82, z: 40 } };
const cell = (light, o = {}, cards = CROWD) => scene('wall', { light, ...o, cards });
/** 소장실: 책상 뒤에 앉은 소장과 마주 선 이사무 */
const office = (o = {}, cards = {}) => scene('office', {
  light: 'lamp', warden: { x: 735, pose: 'chair', dir: -1, z: 110, lift: 14, face: '' }, isamu: { x: 190, pose: 'stand', dir: 1, z: 190, face: '' }, ...o,
  cards: { chair: { x: 770, y: 985, k: 0.92, z: 40 }, desk: { x: 690, y: 1040, k: 0.66, z: 220 }, cigars: { x: 900, y: 806, k: 0.5, z: 224 }, ...cards },
});

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu gab boss thug guard warden sitL sitR laughL laughR men back front bread half bowl stool can cigars money iron bunk blanket bars chair desk nametag report wall office room';

export const scenes = {
  async c2() {
    keep('c2'); rain(false);
    await cell('dusk', {}, { ...CROWD, back: { x: 500, y: 1040, k: 0.95, z: 240 } });
    await cue({ sound: 'steps', tell: 'R형무소 단체 감방. 열 명이 쓸 방에 마흔 명이 뒤엉켜 있다.' });
    await cell('dusk', { guard: { x: 110, pose: 'stand', dir: 1, from: 'left', z: 110 }, isamu: { x: 330, pose: 'stand', dir: 1, from: 'left', z: 190 } }, { bars: { x: 170, y: 930, k: 0.95, z: 60 }, sitR: CROWD.sitR });
    await cue({ sound: 'keys', guard: { pose: 'push', fast: true }, hit: 350, then: { isamu: { pose: 'trip', x: 460, face: 'startled', fast: true } }, sound2: 'crash', shake: true, tell: '간수가 등을 떠밀었다. 쇠문이 닫히자 방 안의 눈이 모두 나를 향했다.' });
    await cue({ sound: 'thud', guard: { pose: 'point', x: 120 }, isamu: { pose: 'stand', x: 470, face: '' }, say: [['guard', '들어가!', 'shout']], tell: '난 R형무소의 단체 감방에 들어가게 되었다.' });
    await cell('dusk', { isamu: { x: 270, pose: 'stand', dir: 1, z: 190 }, thug: { x: 700, pose: 'stand', dir: -1, from: 'right', z: 140 } });
    await cue({ sound: 'crash', shake: 0.5, thug: { pose: 'point', x: 660 }, say: [['thug', '안 그래도\n숨막히는데 또\n신입이냐!', 'shout'], ['sitR', '말도 안 돼,\n어이!']] });
    await cell('dusk', { isamu: { x: 230, pose: 'stand', dir: 1, z: 190 }, boss: { x: 560, pose: 'cross', dir: -1, from: 'right', z: 150 }, thug: { x: 820, pose: 'stand', dir: -1, z: 110 } });
    await cue({ boss: { pose: 'cross' }, tell: '콧수염의 사내가 이 방의 두목이다. 그의 눈짓 한 번에 내가 앉을 자리가 사라졌다.' });
    await cell('night', { isamu: { x: 420, pose: 'cross', dir: 1, z: 190 } }, { ...CROWD, bunk: { x: 745, y: 925, k: 0.62, z: 5 } });
    await cue({ tell: '정원의 몇 배가 넘는 죄수가 한 방에 갇혀 있다. 잠은 교대로 잔다. 자리가 없는 사람은 서서 벽에 기댄다.' });
    await cell('dusk', { gab: { x: 710, pose: 'eat', dir: -1, z: 170, item: 'bread', face: '' }, isamu: { x: 170, pose: 'eat', dir: 1, z: 200, item: 'bread' } }, { bowl: { x: 450, y: 1065, k: 0.62, z: 260 } });
    await cue({ tell: '식사도 엉망이었고, 양도 부족했다.' });
    await cue({ sound: 'steps', thug: { x: 900, pose: 'stand', dir: -1, from: 'right', pace: 480, z: 120, item: null }, hit: 1000, sound2: 'swish', then: { thug: { pose: 'snatch', x: 850, fast: true }, hit: 380, sound2: 'slap', shake: 0.5, pop: [690, 640, '홱', 80], then: {
      thug: { item: 'bread', pose: 'hold', x: 900 }, gab: { item: null, pose: 'give' }, hit: 900, sound2: 'steps', then: { thug: { out: 'right', pose: 'stand', pace: 330 }, gab: { pose: 'slump', face: '' } } } }, tell: '두목의 부하가 옆자리 사내의 빵을 빼앗아 갔다. 사내는 화도 내지 않고 빈 그릇만 내려다본다.' });
    const pick = await ask({ text: '하루에 한 번 나오는 빵이다. 내 몫은 아직 손에 있다.', names: ['반을 나눠 준다', '모른 척 먹는다'], calmly: true });
    if (pick === 0) {
      run.flags.bread = true; bond(1);
      await cue({ isamu: { pose: 'give', item: 'half', x: 260 }, hit: 1100, sound2: 'swish', then: { gab: { pose: 'give', x: 670 }, hit: 700, then: { gab: { item: 'half' }, hit: 600, then: { gab: { pose: 'eat', x: 710 }, isamu: { pose: 'eat', x: 190 } } } }, tell: '굳은 빵을 반으로 갈라 내밀었다. 사내는 한참 만에야 손을 뻗었다.' });
      await cue({ gab: { pose: 'eat', face: 'smile' }, isamu: { face: 'smile' }, say: [['gab', '고맙소,\n형제.']], tell: '“가브리엘이오. 여기 오기 전엔 비행기를 고쳤지.” 손톱 밑에 오래된 기름때가 박혀 있다. 내가 이름을 말하자 그의 웃음이 멎었다. “…호머?”' });
      await cue({ sound: 'beat', gab: { face: '', x: 620, pose: 'floor', item: null }, isamu: { face: '', pose: 'floor', item: null }, hit: 1200, then: { show: ['lotB', '검은 제비'] }, tell: '그는 대답 대신 목소리를 낮췄다. “곧 제비뽑기가 있소. 검은 제비는 불에 그슬린 거라 뻣뻣해서, 흔들어도 잘 휘지 않아.”' });
    } else {
      await cue({ isamu: { dir: -1 }, hit: 1200, then: { gab: { pose: 'give', face: '' }, isamu: { back: true } }, say: [['gab', '호머...?\n자네, 혹시...']] });
      await cue({ sound: 'beat', isamu: { dir: 1, back: false }, show: 'nametag', tell: '사내의 눈이 내 가슴의 이름표에 멎었다. 그는 무슨 말을 하려다가 입을 다물었다.' });
    }
    return 'c2night';
  },
  async c2night() {
    keep('c2night');
    await cell('night', { isamu: { x: 240, pose: 'floor', dir: 1, z: 190, item: null }, boss: { x: 760, pose: 'cross', dir: -1, z: 120 } });
    await cue({ sound: 'beat', tell: '사흘 뒤 제비를 뽑는다고 한다. 검은 제비를 뽑은 사람은 다음 날 아침 숨을 쉬지 않는다. 흰 제비를 하나 숨겨 둘 수 있다면…' });
    run.flags.straw = await search();
    const { straw } = run.flags;
    await cell('night', straw ? { isamu: { x: 430, pose: 'stand', dir: 1, z: 190 }, gab: { x: 200, pose: 'slump', dir: 1, z: 110 } } : { isamu: { x: 520, pose: 'stand', dir: 1, z: 200 }, gab: { x: 200, pose: 'slump', dir: 1, z: 110 } }, straw ? { bunk: { x: 725, y: 935, k: 0.66, z: 40 } } : { sitR: CROWD.sitR });
    await cue({ isamu: straw ? { pose: 'hold', item: 'white' } : { x: 560, pose: 'lie', item: null }, hit: 1300, then: straw ? { isamu: { pose: 'cross', item: null } } : {}, tell: straw ? '흰 제비를 소매 속에 넣었다. 쓸 일이 없으면 가장 좋다.' : '빈손으로 돌아와 누웠다. 이제 운에 맡기는 수밖에 없다.' });
    return 'c2lot';
  },
  async c2lot() {
    keep('c2lot');
    await cell('riot', { isamu: { x: 260, pose: 'stand', dir: 1, z: 190, item: null, face: '' }, boss: { x: 690, pose: 'offer', item: 'can', dir: -1, from: 'right', z: 150 } });
    await cue({ sound: 'steps', tell: '그리고 며칠 후…' });
    await cue({ sound: 'thud', say: [['boss', '어이!\n제비를 뽑아!', 'shout']] });
    await cue({ isamu: { face: 'startled' }, say: [['isamu', '무슨\n제비지?']] });
    await cue({ sound: 'slap', shake: true, isamu: { face: '' }, boss: { x: 650, face: 'hurt' }, say: [['boss', '시끄러! 닥치고\n뽑기나 해!', 'shout']] });
    if (await drawLot()) {
      await cell('riot', { isamu: { x: 270, pose: 'hold', item: 'black', dir: 1, z: 190, face: 'startled' }, boss: { x: 720, pose: 'stand', dir: -1, z: 150, item: null, face: '' } });
      await cue({ sound: 'beat', sound2: 'thud', hit: 300, then: { show: ['lotB', '검은 제비'] }, tell: '손끝에 걸린 것은 검은 제비였다. 얼른 손바닥으로 감쌌다.' });
      await cue({ sound: 'crash', boss: { pose: 'point', x: 640 }, say: [['boss', '뭘 뽑았지,\n신입?']], alert: 8 });
      return 'c2mine';
    }
    await cell('riot', { isamu: { x: 180, pose: 'hold', item: 'white', dir: 1, z: 150, face: '' }, boss: { x: 800, pose: 'offer', item: 'can', dir: -1, z: 130, face: '' }, gab: { x: 490, pose: 'stand', dir: 1, from: 'left', z: 200, face: '' } });
    await cue({ sound: 'beat', boss: { pose: 'offer' }, say: [['boss', '칫!'], ['boss', '운도 좋은\n놈이군.']] });
    await cue({ sound: 'thud', boss: { x: 780 }, say: [['boss', '네 차례다!', 'shout']] });
    await cue({ sound: 'beat', gab: { pose: 'offer', x: 560 }, hit: 800, then: { gab: { pose: 'hold', item: 'black', via: [650, 690], x: 430 } }, shake: true, sound2: 'crash', alert: 8 });
    await cue({ sound: 'thud', show: ['lotB', '검은 제비'], tell: `${him()}의 손에 검은 제비가 들려 있다.` });
    return 'c2save';
  },
  // 가브리엘이 검은 제비를 뽑았다
  async c2save() {
    keep('c2save');
    await cell('riot', { isamu: { x: 140, pose: 'stand', item: null, dir: 1, z: 150, face: 'startled' }, gab: { x: 430, pose: 'hold', item: 'black', dir: 1, z: 200, face: '' }, boss: { x: 800, pose: 'cross', item: null, dir: -1, z: 130, face: '' } });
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
    await cell('riot', { isamu: { x: 270, pose: 'hold', item: 'black', dir: 1, z: 190, face: '' }, boss: { x: 680, pose: 'point', dir: -1, z: 150, item: null, face: '' } });
    const names = ['맞서 싸운다', '간수를 부른다'];
    if (run.flags.straw) names.push('흰 제비와 바꾼다');
    const pick = await ask({ text: '검은 제비를 쥔 손을 아직 아무도 똑똑히 보지 못했다.', names, late: 1 });
    if (pick === 2) return (await swap()) ? 'c2swap' : 'c2caught';
    return pick === 0 ? 'c2stand' : 'c2silent';
  },
  async c2swap() {
    route('swap'); bond(run.flags.mine ? 1 : 2);
    const mine = run.flags.mine, who = mine ? 'isamu' : 'gab', whose = mine ? '내' : `${him()}의`;
    await cell('riot', { ...(mine ? { isamu: { x: 270, pose: 'hold', item: 'white', dir: 1, z: 190, face: '' } } : { isamu: { x: 150, pose: 'stand', item: null, dir: 1, z: 130, face: '' }, gab: { x: 380, pose: 'hold', item: 'white', dir: 1, z: 190, face: '' } }), boss: { x: 740, pose: 'cross', dir: -1, z: 150, item: null, face: '' } });
    await cue({ sound: 'beat', boss: { pose: 'point', x: 720 }, say: [['boss', '제비를\n보여라!', 'shout']] });
    await cue({ [who]: { pose: 'point' }, sound: 'swish', hit: 500, then: { show: ['lotW', '흰 제비'] }, tell: `${whose} 손에 들린 것은 흰 제비였다. 방 안이 조용해졌다.` });
    await cue({ sound: 'crash', shake: true, boss: { pose: 'over', face: 'hurt' }, say: [['boss', '지금 건\n무효다!', 'shout']] });
    await cue({ boss: { pose: 'offer', item: 'can', face: '' }, [who]: { pose: 'stand' }, say: [['boss', '자, 한번 더 뽑아.']], tell: (mine ? `${run.flags.bread ? '가브리엘도' : '옆자리 사내도'} 흰 제비를 뽑았다. ` : '이번에는 아무도 손을 내밀지 않았다. ') + '통에 남은 제비는 하나. 아직 뽑지 않은 사람은 두목뿐이다.' });
    await cell('riot', { boss: { x: 500, pose: 'hold', item: 'black', dir: -1, z: 160, face: '' } }, { ...LAUGH, stool: { x: 330, y: 1020, k: 0.7, z: 240 } });
    await cue({ sound: 'beat', hit: 900, then: { boss: { pose: 'kick', face: 'hurt', item: null, fast: true }, cards: { stool: { x: 170, y: 960, rot: -1.1 } } }, sound2: 'crash', shake: true, pop: [330, 860, '쾅', 90], tell: '내가 통에 도로 넣은 검은 제비였다. 마흔 명이 한꺼번에 웃음을 터뜨렸다. “이런 장난은 집어치워!” 두목이 의자를 걷어찼다.' });
    await cell('riot', { boss: { x: 450, pose: 'cross', dir: 1, z: 150, face: '' }, guard: { x: 850, pose: 'point', dir: -1, from: 'right', z: 190 } }, CROWD);
    await cue({ sound: 'siren', alert: 5, say: [['guard', '어이! 그만두지\n못하겠나!', 'shout']], boss: { face: 'hurt' }, hit: 900, then: { boss: { out: 'right', pose: 'cuffed' } }, tell: '이 사건의 결과, 소동을 일으킨 주모자가 단체 감방에서 격리되었다.' });
    return 'c2talk';
  },
  async c2caught() {
    await cell('riot', { isamu: { x: 300, pose: 'hold', item: 'white', dir: 1, z: 190, face: 'startled' }, boss: { x: 700, pose: 'stand', dir: -1, z: 150, face: '' } });
    await cue({ sound: 'steps', boss: { pose: 'grab', x: 560, fast: true }, hit: 450, then: { isamu: { pose: 'choke', item: null, face: 'hurt', fast: true }, cards: { lotW: { x: 420, y: 830, k: 0.36, z: 240, up: 1, speed: 4, to: { y: 1060, rot: 1.5 } } } }, sound2: 'crash', shake: true, flash: true, pop: [430, 640, '덥석', 80], tell: '두목이 내 손목을 움켜쥐었다. 소매 속에서 제비가 떨어졌다. 이제는 몸으로 막는 수밖에 없다.' });
    return 'c2stand';
  },
  async c2stand() {
    route('stand'); bond(2);
    const { mine, bread } = run.flags;
    if (mine) {
      await cell('riot', { isamu: { x: 260, pose: 'choke', item: null, dir: 1, z: 190, face: 'startled' }, boss: { x: 640, pose: 'grab', dir: -1, z: 150, item: null, face: 'hurt' } });
      await cue({ sound: 'crash', shake: true, flash: true, say: [['isamu', '무, 무슨\n짓이냐!?', 'shout']] });
      await cue({ boss: { face: '', pose: 'stand', x: 700 }, isamu: { pose: 'guard', face: '' }, say: [['boss', '사람 줄이기지.']] });
    } else {
      await cell('riot', { gab: { x: 420, pose: 'choke', item: null, dir: 1, z: 170, face: 'shout' }, boss: { x: 760, pose: 'grab', dir: -1, z: 140, item: null, face: '' }, isamu: { x: 110, pose: 'stand', dir: 1, z: 200, item: null, face: '' } });
      await cue({ sound: 'crash', shake: true, say: [['gab', '무, 무슨\n짓이야!', 'shout']] });
      await cue({ sound: 'thud', boss: { x: 720 }, say: [['boss', '사람 줄이기지.\n여긴 사람이 너무\n많거든.'], ['gab', '웁...']] });
      await cue({ sound: 'steps', gab: { out: 'left' }, isamu: { x: 330, pose: 'guard', face: 'shout' }, say: [['isamu', '그,\n그만둬!', 'shout'], ['boss', '이자식도 같이\n처리해버려!', 'shout']] });
    }
    const { won, torn } = await brawl();
    if (torn > 1) hurt(); // 놀이에서 두 번 넘게 찢어지면 상처가 하나 더 남는다
    if (won) await cue({ sound: 'crash', shake: true, boss: { x: 830, pose: 'slump', face: 'dizzy' }, tell: '제 힘에 못 이긴 두목이 벽을 들이받고 주저앉았다. 하지만 상대는 하나가 아니다.', isamu: { x: 300, pose: 'guard', face: '' } });
    else await cue({ boss: { pose: 'cross', face: '' }, isamu: { pose: 'choke', face: 'hurt' }, tell: '두목의 주먹은 생각보다 무거웠다. 게다가 상대는 하나가 아니다.' });
    await cell('riot', { isamu: { x: 470, pose: 'guard', dir: 1, z: 170, face: '' }, thug: { x: 760, pose: 'grab', dir: -1, from: 'right', z: 200 }, boss: { x: 170, pose: 'cross', dir: 1, z: 120, face: 'hurt' } });
    await cue({ sound: 'slap', thug: { x: 690, pose: 'grab', fast: true }, isamu: { pose: 'choke', face: 'hurt', fast: true }, shake: true, pop: [500, 480, '콱', 80], say: [['isamu', '윽!', 'shout']] });
    hurt();
    if (mine) await cue({ sound: 'steps', gab: { x: 330, pose: 'leap', dir: 1, from: 'left', z: 230, face: 'shout' }, hit: 650, then: { thug: { pose: 'fly', x: 830, fast: true }, isamu: { pose: 'trip', face: '' }, gab: { pose: 'push', x: 450 } }, sound2: 'crash', shake: true, pop: [640, 420, '쿵', 90], tell: `숨이 막혀 오는 순간, ${bread ? '가브리엘이' : '옆자리 사내가'} 사내들 사이로 몸을 던졌다. 나를 도운 사람은 그 하나뿐이었다.` });
    await cell('riot', { guard: { x: 850, pose: 'point', dir: -1, from: 'right', z: 200 }, boss: { x: 460, pose: 'cross', dir: 1, z: 150, face: 'hurt' }, isamu: { x: 170, pose: 'slump', dir: 1, z: 180, face: 'hurt' } });
    await cue({ sound: 'siren', hit: 900, then: { boss: { out: 'right', pose: 'cuffed' } }, say: [['guard', mine ? '그만두지\n못하겠나!' : '어이! 그만두지\n못하겠나!', 'shout']], tell: mine ? '간수들이 들이닥쳐 두목을 끌고 갔다.' : '이 사건의 결과, 소동을 일으킨 주모자가 단체 감방에서 격리되었다.' });
    return 'c2talk';
  },
  async c2silent() {
    route('silent');
    if (run.flags.mine) {
      await cell('riot', { isamu: { x: 330, pose: 'grab', item: null, dir: -1, z: 190, face: 'shout' }, boss: { x: 780, pose: 'stand', dir: -1, z: 140, item: null, face: '' } }, { bars: { x: 150, y: 960, k: 1, z: 160 }, sitR: CROWD.sitR });
      await cue({ sound: 'crash', shake: true, say: [['isamu', '간수!\n간수!!', 'shout']] });
      await cue({ sound: 'steps', gab: { x: 550, pose: 'cross', dir: 1, from: 'left', z: 210, face: '' }, boss: { x: 790, pose: 'wind' }, hit: 1000, then: { boss: { pose: 'swing', x: 760, fast: true }, gab: { pose: 'choke', face: 'shout', fast: true } }, sound2: 'slap', shake: true, pop: [620, 420, '퍽', 90], tell: `간수는 좀처럼 오지 않았다. 그동안 문 앞을 막고 대신 맞은 것은 ${him() === '가브리엘' ? '가브리엘이었다' : '옆자리 사내였다'}.` });
      await cell('riot', { guard: { x: 880, pose: 'grab', dir: -1, from: 'right', z: 200 }, boss: { x: 690, pose: 'point', dir: -1, z: 150, face: 'hurt' }, isamu: { x: 250, pose: 'stand', dir: 1, z: 170, face: '' } });
      await cue({ sound: 'siren', alert: 10, hit: 900, then: { boss: { x: 780, face: 'hurt' }, guard: { x: 930 } }, say: [['guard', '그만두지\n못하겠나!', 'shout']], tell: '두목은 끌려가면서 나를 손가락질했다. 이 방에서 간수를 부른 사람은 내가 처음이라고 한다.' });
    } else {
      bond(-1); run.flags.turned = true;
      await cell('riot', { gab: { x: 420, pose: 'choke', item: null, dir: 1, z: 170, face: 'shout' }, boss: { x: 760, pose: 'grab', dir: -1, z: 140, item: null, face: '' }, isamu: { x: 120, pose: 'stand', dir: 1, z: 200, item: null, face: 'startled' } });
      await cue({ sound: 'crash', shake: true, say: [['gab', '무, 무슨\n짓이야!', 'shout']] });
      await cue({ boss: { x: 720 }, say: [['boss', '사람 줄이기지.\n여긴 사람이 너무\n많거든.'], ['gab', '웁...']] });
      await cell('dusk', {}, { back: { x: 500, y: 1010, k: 0.98, z: 200 } });
      await cue({ sound: 'beat', tell: '나는 벽을 보고 돌아섰다. 소리는 그래도 들렸다.' });
      await cell('riot', { guard: { x: 860, pose: 'point', dir: -1, from: 'right', z: 200 }, boss: { x: 480, pose: 'cross', dir: 1, z: 150, face: 'hurt' }, gab: { x: 230, pose: 'slump', dir: 1, z: 180, face: '' } });
      await cue({ sound: 'siren', say: [['guard', '어이! 그만두지\n못하겠나!', 'shout']], tell: '간수가 조금만 늦었어도 그는 죽었을 것이다. 갈비뼈 두 대가 부러졌다.' });
    }
    return 'c2talk';
  },
  async c2talk() {
    const { bread, mine } = run.flags, swapped = run.path === 'swap', quiet = run.path === 'silent';
    await cell('night', { isamu: { x: 500, pose: 'lie', dir: 1, z: 60, size: 0.42, lift: 55, item: null, face: '' }, gab: { x: 500, pose: 'lie', dir: 1, z: 50, size: 0.42, lift: 445, item: null, face: '' } }, { bunk: { x: 500, y: 1010, k: 1.2, z: 0 } });
    const name = bread ? '' : '“가브리엘이오.” 그가 처음으로 이름을 말했다. ';
    await cue({ say: [['gab', '이제야\n눕는군.']], tell: `${name}${bread ? '그날 밤 가브리엘과 나란히 누웠다. ' : ''}두목이 끌려가고 침대가 비었다.` });
    const line = swapped ? '손이 빠르군,\n형제. 어디서\n배웠소?' : quiet ? '괜찮소.\n여기선 다들\n그러니까.' : '그 몸으로\n덤비다니.\n미쳤소?';
    await cue({ sound: 'swish', gab: { face: quiet ? '' : 'smile' }, isamu: { face: quiet ? '' : 'smile' }, say: [['gab', line]], tell: swapped ? '“깨진 토기 조각을 맞추다 보면 손이 빨라져.” 처음으로 둘이 소리 죽여 웃었다.'
      : quiet ? (mine ? '그의 입술이 터져 있었다. 고맙다는 말이 목에 걸려 나오지 않았다.' : '원망하는 목소리가 아니었다. 그래서 더 잠이 오지 않았다.')
        : mine ? '“당신도 덤볐잖아.” 내가 말하자 그가 어둠 속에서 킬킬 웃었다.' : '“내가 아니면 아무도 안 나설 것 같아서.” 그는 한참 말이 없다가 내 어깨를 툭 쳤다.' });
    return 'c2warden';
  },
  async c2warden() {
    keep('c2warden');
    const { broke } = run.flags;
    await office({ guard: { x: 90, pose: 'push', dir: 1, z: 140 }, isamu: { x: 230, pose: 'stand', dir: 1, from: 'left', z: 190, size: 0.54 } });
    await cue({ sound: 'steps', guard: { out: 'left' }, tell: '다음날 나는 소장실로 끌려갔다.' });
    await cue({ say: [['warden', '어제같은 사고가 또\n일어나면 큰일이지. 난\n자네를 C호동으로 옮길\n생각이네.'], ['warden', '조리장에 잡역부도 딸렸고\n술, 담배도 할 수 있지...']] });
    await cue({ warden: { face: 'smirk' }, say: [['warden', '그 대신 한달에\n500달러를 받겠지만\n말일세.']] });
    await cue({ sound: 'beat', isamu: broke ? { pose: 'sad' } : { pose: 'hold', item: 'money' }, tell: broke
      ? '돈은 가짜 대사관 직원에게 모두 빼앗겼다. 소장이 입꼬리를 올렸다. “그럼 귀를 빌려주게. 가브리엘이 하는 말을 매주 적어 오는 걸세.”'
      : '1만 달러가 아직 옷 속에 있다. 스무 달은 편히 지낼 수 있는 돈이다. 하지만 가브리엘은 그 감방에 남는다.' });
    const pick = await ask({ text: broke ? '돈 대신 가브리엘을 팔라는 말이다.' : '소장의 제안에 어떻게 답할까?', names: broke ? ['그러겠다고 한다', '거절한다'] : ['C호동으로 옮긴다', '단체 감방에 남는다'], late: 1 });
    return pick === 1 ? 'c2stay' : 'c2block';
  },
  async c2block() {
    const { broke } = run.flags;
    run.flags.cblock = true; bond(broke ? -2 : -1);
    if (!dolls.has('warden')) await office();
    if (broke) {
      run.flags.informer = true;
      await cue({ warden: { face: 'smirk' }, isamu: { pose: 'sad' }, say: [['warden', '현명하군. 특히 그자가\n비행기 얘기를 꺼내거든\n곧장 알려 주게.']], tell: '비행기? 정비사가 비행기 얘기를 하는 게 왜 소장에게 중요할까.' });
    } else {
      run.flags.paid = true;
      await cue({ warden: { face: 'smirk' }, isamu: { pose: 'offer', item: 'money' }, say: [['warden', 'C호동도 좋네만\n이 형무소를\n어떻게든\n나가고 싶다면...']], tell: '난 C호동으로 가고 싶다고 말했다. 소장이 뜻밖의 말을 꺼냈다.' });
      await cue({ isamu: { pose: 'stand', item: null, face: 'startled' }, cards: { money: { x: 520, y: 806, k: 0.6, z: 226 } }, say: [['isamu', '그래서,\n얼마나\n듭니까?']] });
      await cue({ warden: { face: '' }, isamu: { face: '' }, say: [['warden', '뭐, 20만 달러는\n받아야겠지...']] });
      await cue({ isamu: { face: 'startled' }, say: [['isamu', '그런 돈이\n있을 리가…'], ['warden', '얼마나\n낼 수 있지?']] });
      await cue({ sound: 'beat', warden: { face: 'smirk' }, isamu: { face: '' }, tell: '소장이 시가 연기를 뿜었다. “안됐군. 자네를 여기 두는 값으로 매달 돈을 보내는 사람이 있어서 말이야. 그보다는 더 불러야지.”' });
    }
    const healed = run.wound; heal();
    await scene('room', { light: 'night', isamu: { x: 330, pose: 'lie', dir: 1, z: 5, size: 0.42, lift: 220, item: null, face: 'smile' } });
    await cue({ sound: 'swish', tell: `C호동에는 침대도, 술도, 창문도 있었다. 며칠 만에 처음으로 푹 잤다.${healed ? ' 상처도 조금 아물었다.' : ''}` });
    await scene('room', { light: 'night', ...(broke ? { isamu: { x: 330, pose: 'offer', dir: 1, z: 180, size: 0.54, lift: 0, item: 'report', face: '' }, guard: { x: 780, pose: 'offer', dir: -1, z: 150 } } : { cards: { back: { x: 660, y: 1010, k: 0.98, z: 180 } } }) });
    await cue({ tell: broke ? '첫 보고서에는 아무 일도 없었다고 적었다. 종이를 내밀 때 손이 떨렸다.' : '창밖으로 단체 감방의 불빛이 보인다. 가브리엘은 지금쯤 누구 옆에서 자고 있을까.' });
    await scene('room', { light: 'riot', isamu: { x: 430, pose: 'trip', dir: 1, z: 180, size: 0.54, lift: 0, item: null, face: 'startled' } });
    await cue({ sound: 'siren', shake: true, say: [[[790, 330], '폭동이다!\n탈주할 찬스야!', 'shout']], tell: '창밖에서 무언가 깨지는 소리가 났다. 단체 감방 쪽이다.' });
    return ending();
  },
  async c2stay() {
    bond(1); run.flags.hangar = true;
    if (!dolls.has('warden')) await office();
    await cue({ isamu: { pose: 'cross', item: null }, warden: { face: '' }, say: [['isamu', '아뇨!', 'shout'], ['isamu', '그자들은\n격리됐습니다.'], ['isamu', '그런 일은 두 번\n다시 일어나지\n않을 테니까요.']], tell: '난 단체 감방에 남고 싶다고 얘기했다.' });
    await cue({ sound: 'beat', say: [['warden', '후회해도\n난 모르네.']] });
    await cue({ sound: 'crash', shake: true, warden: { face: 'shout' }, guard: { x: 60, pose: 'grab', dir: 1, from: 'left', z: 140 }, say: [['warden', '이 구두쇠 녀석을\n데려가라!', 'shout']] });
    await cell('dusk', { isamu: { x: 230, pose: 'floor', dir: 1, from: 'left', z: 190, face: '' }, gab: { x: 750, pose: 'floor', dir: -1, z: 170, face: '' } }, { sitR: CROWD.sitR });
    await cue({ gab: { x: 730 }, say: [['gab', '왜\n돌아왔소?']] });
    await cue({ sound: 'beat', isamu: { face: 'smile' }, gab: { x: 660, pose: 'give' }, tell: '나는 어깨만 으쓱했다. 가브리엘은 주위를 살피고 귓속말을 했다. “호머라는 이름, 격납고에서 들은 적이 있소. 여기선 말 못 해. 벽에도 귀가 있으니까.”' });
    await cue({ light: 'riot', sound: 'thunder', shake: 0.6, isamu: { face: 'startled', pose: 'stand' }, gab: { pose: 'stand', x: 640 }, tell: '격납고라니. 아버지의 비행기 이야기일까? 더 묻기도 전에 형무소 전체가 술렁이기 시작했다. 불온한 공기가 가득했다.' });
    return ending();
  },
};

const BOND = ['서먹하다', '이름을 아는 사이', '믿을 만한 사이', '형제'];
/** 2장을 마친 화면 */
function ending() {
  const { informer, paid, hangar, cblock } = run.flags;
  return report('우리 속', [
    ['제비 뽑던 날', ROUTES[run.path]],
    ['소장의 제안', informer ? '밀고자가 되었다' : cblock ? 'C호동으로 옮겼다' : '거절하고 남았다'],
    ['가브리엘', BOND[run.flags.bond ?? 0]],
    ['알게 된 것', hangar ? '가브리엘은 격납고에서 호머라는 이름을 들었다' : paid ? '누군가 나를 가두어 두려고 돈을 낸다' : '소장은 비행기 이야기를 두려워한다'],
  ], [`다음 장: 폭동의 밤.${run.wound ? ' 그 사이 상처 하나가 아문다.' : ''}`],
  Object.keys(ROUTES), [], onward(3, 's28'));
}
