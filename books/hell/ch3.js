// 3장 「폭동의 밤」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch3.js와 같다.
import { onward, run, rain, alertBy, hurt, ask, keep, report, startFresh, route } from '../../engine/core.js';
import { choose } from './text.js';
import { scene, cue } from '../../engine/stage.js';
import { saw, throwShirt, tower, climb, haul } from './games.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'pistol bare isamu gab thug guard killer mate sitL sitR men back front run1 run2 run3 run4 run5 run6 leader doctor thin big climbB climbA climbL cot grille tray knife photo keys shirt strip register baton lamp bars bunk wall room corridor gate court ward yard slum';

const ROUTES = { wall: '곧장 담으로', ward: '총에 스쳐 병동으로', killer: '머물러 청부업자와 맞섰다' };
/** 2장에서 있었던 일에 따라 가브리엘을 달리 만난다. */
const meet = () => {
  const { turned, cblock, informer } = run.flags;
  if (informer) return '가브리엘이 C호동까지 뛰어 올라왔다. 내가 그의 말을 소장에게 적어 내기로 한 것을 그는 모른다. 얼굴을 똑바로 볼 수가 없다.';
  if (cblock) return '가브리엘이 C호동까지 뛰어 올라와 나를 찾고 있었다. “편한 침대는 끝이야, 형제.”';
  if (turned) return '가브리엘. 제비 뽑던 날 돌아섰던 나를, 그는 그래도 “형제”라고 불렀다.';
  return '가브리엘. 이 감방에서 나를 “형제”라고 부르는 단 한 사람이다.';
};
/* 복도로 쏟아지는 죄수들. 멀리서 작게 서 있다가 앞으로 달려온다. */
const FAR = { run1: { x: 400, y: 800, k: 0.42, z: 10, hop: 14 }, run2: { x: 500, y: 790, k: 0.4, z: 5, hop: 12 }, run5: { x: 600, y: 800, k: 0.42, z: 12, hop: 14 } };
const RUSH = { run1: { x: 190, y: 990, k: 0.95, hop: 22, z: 60 }, run2: { x: 500, y: 960, k: 0.8, hop: 20, z: 40 }, run5: { x: 830, y: 990, k: 0.95, hop: 22, z: 62 } };
const COURT = { men_1: { x: 200, y: 900, k: 0.5, z: 5 }, sitR: { x: 850, y: 930, k: 0.55, z: 8 } };
const night = (where, o = {}, cards = {}) => scene(where, { light: 'night', ...o, cards });

export const scenes = {
  async s28() {
    keep('s28'); rain(false);
    await scene('corridor', { light: 'riot', cards: FAR });
    await cue({ sound: 'crash', sound2: 'siren', shake: true, flash: true, alert: 10, hit: 200, then: { cards: RUSH }, tell: '그로부터 얼마 후, 폭동이 발생했다.' });
    await scene('corridor', { light: 'riot', cards: { run3: { x: 180, y: 940, k: 0.72, z: 20, hop: 12 }, run4: { x: 830, y: 940, k: 0.74, z: 22, hop: 12 }, leader: { x: 500, y: 1010, k: 0.95, z: 160 } } });
    await cue({ sound: 'keys', sound2: 'siren', shake: true, hit: 500, then: { cards: { leader: { x: 500, y: 1040, k: 1.12 } } }, tell: '누군가 간수의 열쇠를 빼앗았다. 감방 문이 차례로 열리고 사람들이 복도로 쏟아져 나왔다.' });
    await scene(run.flags.cblock ? 'room' : 'wall', { light: 'riot', isamu: { x: 270, pose: 'stand', dir: 1, z: 180, face: '', item: null }, gab: { x: 660, pose: 'offer', dir: -1, from: 'right', z: 150, face: '' }, cards: run.flags.cblock ? {} : { bars: { x: 860, y: 935, k: 0.95, z: 40 } } });
    await cue({ sound: 'steps', say: [['gab', '자, 우리와\n함께 가자.']], tell: meet() });
    await cue({ sound: 'thud', gab: { pose: 'point', x: 640 }, say: [['gab', '뭐해?']] });
    const out = run.flags.cblock
      ? await ask({ text: 'C호동 문도 열렸다. 가브리엘과 함께 뛰쳐나갈 것인가, 이대로 머무를 것인가?', names: ['뛰쳐나간다', '머무른다'], late: 1 })
      : await choose(28, 3, 1);
    return out ? 's61' : 's20';
  },
  async s20() {
    keep('s20');
    await scene('corridor', { light: 'riot', isamu: { x: 460, pose: 'run', dir: 1, from: 'left', pace: 520, z: 200, face: '', item: null }, gab: { x: 150, pose: 'run', dir: 1, from: 'left', pace: 440, z: 170, face: '' }, cards: { run6: { x: 760, y: 900, k: 0.6, z: 20, hop: 16 } } });
    await cue({ sound: 'steps', alert: 5, tell: '감방을 뛰쳐나가면 이제 돌이킬 수 없다.' });
    await cue({ sound: 'steps', isamu: { x: 730, pace: 330, face: 'startled' }, gab: { x: 340, pace: 250 }, tell: '뒤돌아볼 틈도 없이 복도를 달렸다.' });
    await cue({ sound2: 'siren', isamu: { pose: 'wary', face: '' }, gab: { pose: 'wary' }, light: 'riot', tell: '오른쪽에서 군홧발 소리가 울린다. 왼쪽 복도에서는 빗소리만 들린다.' });
    return (await choose(20, 1, 0)) ? 's45' : 's19';
  },
  async s45() {
    keep('s45'); rain(true);
    await night('gate', { isamu: { x: 560, pose: 'wary', dir: 1, from: 'left', z: 200, face: '', item: null }, gab: { x: 210, pose: 'wary', dir: 1, from: 'left', z: 170, face: '' } });
    await cue({ sound: 'thunder', flash: true, tell: '좌측 출구를 선택한 것이 정답이었다.' });
    await cue({ sound: 'steps', beam: true, isamu: { pose: 'cross' }, tell: '남은 건 앞문을 돌파하든가, 담을 뛰어넘는가인데… 문 옆에는 보초 대기소가 있다. 한편, 벽돌담의 높이는 4.5m나 된다.' });
    if (!(await choose(45, 3, 0))) return 's19';
    route('wall');
    return 's23';
  },
  // 정문 쪽으로 갔다: 총에 스치고 병동으로
  async s19() {
    route('ward'); rain(true);
    await night('gate', { isamu: { x: 330, pose: 'run', dir: 1, from: 'left', pace: 480, z: 200, face: '', item: null } });
    await cue({ sound: 'steps', tell: '감방을 빠져나온 난 문을 향해 달려갔다.' });
    await cue({ sound: 'steps', guard: { x: 800, pose: 'point', dir: -1, from: 'right', z: 150, item: 'pistol' }, beam: 400, isamu: { pose: 'wary', face: 'startled' }, tell: '하지만 거기서 나를 기다리고 있었던 것은…' });
    await cue({ sound: 'gun', flash: true, shake: true, pop: [640, 380, '탕', 120], isamu: { pose: 'choke', face: 'hurt', x: 270, fast: true } });
    hurt();
    await cue({ sound: 'thud', flash: 'red', shake: true, guard: { pose: 'wary' }, isamu: { pose: 'trip', face: 'hurt' }, say: [['isamu', '악!', 'shout']] });
    await cue({ sound: 'thunder', isamu: { pose: 'lie', x: 430 }, tell: '총알은 어깨를 스쳤다. 빗물 속에서 의식이 멀어져 갔다.' });
    return 's48';
  },
  // 머물렀다: 나를 노리는 자를 가려낸다
  async s61() {
    route('killer'); rain(false);
    await scene(run.flags.cblock ? 'room' : 'wall', { light: 'dusk', isamu: { x: 280, pose: 'floor', dir: 1, z: 190, face: '', item: null }, cards: run.flags.cblock ? {} : { bunk: { x: 640, y: 925, k: 0.75, z: 0 } } });
    await cue({ sound2: 'siren', alert: 15, tell: '폭동은 몇 시간 만에 진압되었다. 끼지 않은 난 무사했지만…' });
    await cue({ isamu: { face: 'smile' }, say: [['isamu', '이제 조금은 지내기\n편해지겠는걸.']] });
    await cue({ sound: 'thud', gab: { x: 720, pose: 'point', dir: -1, from: 'right', z: 160, face: 'shout' }, isamu: { face: 'startled' }, say: [['gab', '형제! 너의 목숨을\n노리는 놈이 있어.', 'shout']], tell: '“얼굴은 못 봤어. 턱수염이 까칠하더라는 말만 들었지.”' });
    return 's42';
  },
  async s42() {
    keep('s42');
    await scene('court', { light: 'day', isamu: { x: 480, pose: 'stand', dir: 1, z: 200, face: '', item: null }, cards: COURT });
    await cue({ tell: '돈을 받고 나의 살해를 청부받은 인간이 이 형무소 안에 있다고 한다.' });
    await cue({ isamu: { pose: 'cross' }, say: [['isamu', '남에게\n원한 산 기억은\n없는데...']] });
    await scene('court', { light: 'day', cards: { thin: { x: 290, y: 1000, k: 0.98, z: 120 }, big: { x: 710, y: 1000, k: 0.98, z: 120 } } });
    await cue({ sound: 'beat', tell: '그래도 만약을 위해, 위험인물이라 생각되는 둘을 점찍었다.' });
    return (await choose(42, 3, 0, null, ['마른 남자', '덩치 큰 남자'])) ? 's44' : 's26';
  },
  async s44() {
    await scene('court', { light: 'day', isamu: { x: 280, pose: 'hold', item: 'tray', dir: 1, z: 200, face: '' }, killer: { x: 720, pose: 'stand', dir: -1, z: 160, face: '', item: null }, cards: { men_1: COURT.men_1 } });
    await cue({ tell: '난 덩치 큰 남자의 움직임에 모든 신경을 집중했다.' });
    await cue({ sound: 'beat', killer: { pose: 'wary', item: 'knife', x: 660 }, hit: 700, then: { show: 'knife' }, tell: '그의 소매 속에서 무언가 번득였다.' });
    await cue({ sound: 'slap', killer: { pose: 'stab', face: 'snarl', x: 590, fast: true }, isamu: { pose: 'block', fast: true }, hit: 160, sound2: 'crash', shake: true, flash: true, pop: [450, 470, '챙', 110], tell: '식판을 들어 앞을 막았다. 칼끝이 쇠를 긁으며 불꽃이 튀었다.' });
    await cue({ killer: { pose: 'over', item: null, face: 'hurt', x: 700 }, isamu: { pose: 'guard' }, cards: { knife: { x: 480, y: 1040, k: 0.7, z: 230, rot: 1.4 } }, say: [['killer', '칫!']] });
    await scene('court', { light: 'day', killer: { x: 700, pose: 'slump', dir: -1, z: 150, face: 'hurt' }, guard: { x: 860, pose: 'push', dir: -1, from: 'right', z: 130 }, isamu: { x: 260, pose: 'stand', item: null, dir: 1, z: 200, face: '' }, cards: { men_1: COURT.men_1, photo: { x: 600, y: 1050, k: 0.55, z: 230, rot: 0.3 } } });
    await cue({ sound: 'keys', clue: 'photo', isamu: { pose: 'snatch', x: 330 }, hit: 700, then: { isamu: { item: 'photo' }, cards: { photo: null }, hit: 500, then: { isamu: { pose: 'hold', x: 260, face: 'startled' }, show: 'photo' } }, tell: '쓰러진 그의 품에서 사진 한 장이 떨어졌다. 내 얼굴이다. 뒷면에는 미술관 주소와 “여름이 가기 전에”라는 글씨. 누가 이걸 보냈을까?' + (run.clues.includes('lady') ? ' 형사가 말한 “그 부인”이 떠올랐다.' : '') });
    await scene('ward', { light: 'dusk', guard: { x: 160, pose: 'push', dir: 1, z: 140 }, isamu: { x: 400, pose: 'hold', dir: 1, z: 200, item: null, face: 'hurt' }, cards: { cot: { x: 740, y: 1000, k: 0.95, z: 120 } } });
    await cue({ guard: { pose: 'stand' }, tell: '팔을 조금 베였다. 간수는 투덜대며 나를 병동으로 데려갔다.' });
    return 's48';
  },
  async s26() {
    await scene('court', { light: 'day', isamu: { x: 560, pose: 'stand', dir: 1, z: 180, face: '', item: null }, cards: { thin: { x: 830, y: 960, k: 0.85, z: 60 }, men_1: COURT.men_1 } });
    await cue({ tell: '마른 남자를 지켜보던 난, 덩치 큰 남자에게 등을 보였다.' });
    await cue({ sound: 'beat', killer: { x: 210, pose: 'wary', item: 'knife', dir: 1, from: 'left', pace: 260, z: 200, face: '' }, tell: '하지만 살인청부업자는 덩치 큰 남자 쪽이었던 것이다.' });
    await cue({ sound: 'steps', killer: { pose: 'stablow', face: 'snarl', x: 350, fast: true }, hit: 260, then: { isamu: { pose: 'trip', face: 'hurt', x: 640, fast: true } }, sound2: 'slap', flash: true, shake: true, pop: [560, 520, '삭', 100], tell: '몸을 비틀었지만 늦었다. 쇠붙이가 어깨를 긋고 지나갔다.' });
    hurt();
    await cue({ sound: 'thud', isamu: { pose: 'slump', face: 'hurt' }, killer: { x: 280, pose: 'wary' }, say: [['isamu', '으악!', 'shout']] });
    await cue({ sound: 'crash', killer: { out: 'left' }, tell: '난 깊은 상처를 입고 병원으로 옮겨졌다.' });
    return 's48';
  },
  async s48() {
    keep('s48'); rain(false);
    await scene('ward', { light: 'dusk', isamu: { x: 480, pose: 'lie', dir: 1, z: 150, size: 0.5, lift: 160, face: '', item: null }, mate: { x: 170, pose: 'lie', dir: 1, z: 12, size: 0.3, lift: 235, face: '', item: null }, thug: { x: 830, pose: 'lie', dir: 1, z: 14, size: 0.3, lift: 235, face: '', item: null }, cards: { cot: { x: 480, y: 1000, k: 1.35, z: 110 }, cot_2: { x: 170, y: 880, k: 0.8, z: 5 }, cot_3: { x: 830, y: 880, k: 0.8, z: 6 } } });
    await cue({ tell: '눈을 뜨니 형무소 안의 병동이었다. 침대는 모두 죄수들로 차 있었다.' });
    await scene('ward', { light: 'dusk', isamu: { x: 250, pose: 'stand', dir: 1, z: 190, size: 0.54, face: '', item: null }, cards: { cot: { x: 180, y: 940, k: 0.9, z: 20 }, doctor: { x: 680, y: 1000, k: 1, z: 150 } } });
    await cue({ clue: 'ledger', isamu: { face: 'startled' }, show: ['register', '이송 장부'], tell: '의사가 이송 장부를 펼쳤다. 내 이름 위, 오래된 줄에 이렇게 적혀 있다. “이름 없음. 섬으로 이송, 8호.”' });
    await scene('ward', { light: 'dusk', isamu: { x: 400, pose: 'sad', dir: 1, z: 190, size: 0.54, face: 'hurt', item: null }, cards: { cot: { x: 740, y: 1000, k: 0.95, z: 120 } } });
    await cue({ sound: 'beat', say: [['isamu', '이대로는\n죽는다...']] });
    await cue({ sound: 'keys', isamu: { pose: 'hold', face: '' }, show: 'strip', tell: '탈옥의 결의를 다진 난, 병동 화장실에서 페이퍼 홀더를 손에 넣었다.' });
    return 's56';
  },
  async s56() {
    await scene('ward', { light: 'night', isamu: { x: 480, pose: 'lie', dir: 1, z: 150, size: 0.5, lift: 160, face: '', item: null }, cards: { cot: { x: 480, y: 1000, k: 1.35, z: 110 } } });
    await cue({ tell: '밤. 모두 잠들기를 기다렸다. 난 페이퍼 홀더로 창의 쇠창살을 자르기로 했다.' });
    await saw();
    await scene('ward', { light: 'night', isamu: { x: 560, pose: 'offer', dir: 1, z: 190, size: 0.54, face: '', item: null }, gab: { x: 330, pose: 'wary', dir: 1, from: 'left', pace: 260, z: 160, face: '' } });
    await cue({ sound: 'swish', hit: 900, then: { gab: { pose: 'touch', x: 350 }, hit: 350, then: { isamu: { face: 'startled', back: true } } }, sound2: 'beat', tell: '어깨 위에 손 하나가 얹혔다. 심장이 멎는 줄 알았다.' });
    await cue({ isamu: { dir: -1, face: '', x: 690, pose: 'stand', back: false }, gab: { face: 'smile', pose: 'stand', x: 320 }, say: [['gab', '도와주지.']], tell: '가브리엘이었다. “찾느라 온 병동을 뒤졌다고, 형제.”' });
    return 's23';
  },
  // 어느 길로 와도 결국 이 담 앞에 선다
  async s23() {
    rain(true);
    await night('yard', { isamu: { x: 650, pose: 'run', dir: 1, from: 'left', pace: 420, z: 190, size: 0.4, face: '', item: null }, gab: { x: 340, pose: 'run', dir: 1, from: 'left', pace: 340, z: 170, size: 0.4, face: '' } });
    await cue({ sound: 'steps', beam: true, isamu: { pose: 'wary' }, gab: { pose: 'wary' }, tell: '담을 넘어 도망치기 위해 뒷정원까지 나왔다. 하지만 4.5m의 높이인 담을 넘는 건 결코 쉽지 않은 일인 것이다.' });
    await cue({ sound: 'thunder', flash: true, isamu: { pose: 'up' }, tell: '손을 뻗어도 꼭대기는 까마득했다.' });
    await cue({ gab: { pose: 'point', size: 0.54 }, isamu: { pose: 'stand', dir: -1, size: 0.54, x: 720 }, say: [['gab', '어이!', 'shout'], ['isamu', '?']] });
    await cue({ sound: 'thud', gab: { pose: 'boost', face: 'smile' }, say: [['gab', '내가 받침대가 되지.\n어깨에 올라타!']] });
    return 's46';
  },
  async s46() {
    keep('s46'); rain(true);
    await tower();
    await cue({ sound: 'thud', tell: '두 손을 밟고, 어깨를 밟고 올라섰다. 손끝에서 담 꼭대기까지 아직 한 뼘이 모자란다.' });
    await cue({ gab: { pose: 'wobble', face: 'shout' }, say: [['gab', '서둘러\n달라고,\n형제!']] });
    await cue({ isamu: { face: 'hurt' }, say: [['isamu', '아아, 가만히\n있어줘.']] });
    await cue({ sound: 'thunder', flash: true, gab: { face: '' }, isamu: { face: '' }, tell: '발밑의 가브리엘은 이미 떨고 있다. 비에 젖은 죄수복이 벽에 착 달라붙는다.' });
    return (await choose(46, 2, 1)) ? 's40' : 's27';
  },
  async s40() {
    await tower({}, { mate: { x: 760, pose: 'run', dir: -1, from: 'right', z: 180, size: 0.29, face: '' } });
    await cue({ tell: '난 동료를 한 명 더 불러 담을 넘으려 했지만…' });
    await cue({ sound: 'swish', mate: { x: 500, pose: 'up', lift: 150, z: 190, face: 'shout' }, gab: { pose: 'wobble', face: 'shout' }, hit: 700, then: { mate: { x: 640, pose: 'fly' }, isamu: { x: 580, pose: 'fly', lift: 160, face: 'hurt' }, gab: { x: 380, pose: 'fly' } }, sound2: 'thud', shake: true, say: [['mate', '악!', 'shout']] });
    await cue({ isamu: { x: 600, pose: 'slump', lift: 0 }, gab: { x: 330, pose: 'slump' }, mate: { x: 820, pose: 'down' }, sound: 'crash', shake: true, say: [['gab', '앗!', 'shout'], ['isamu', '윽!', 'shout']] });
    hurt();
    await cue({ sound: 'crash', shake: true, alert: 15, beam: 600, mate: { out: 'right', pose: 'run' }, isamu: { face: 'startled' } });
    await cue({ sound: 'gun', flash: true, pop: [700, 520, '탕', 100], gab: { pose: 'wary', face: '' }, isamu: { pose: 'wary' }, tell: '총알이 벽을 때렸다! 불러온 죄수는 달아났다. 이제 젖은 옷을 던져 보는 수밖에 없다.' });
    return 's27';
  },
  async s27() {
    keep('s27'); rain(true);
    await throwShirt();
    await cue({ sound: 'slap', shake: 0.5, isamu: { wear: 'bare', pose: 'up', face: 'smile', lift: 292 }, cards: { shirt: { x: 560, y: 410, k: 0.42, z: 40 } }, tell: '난 죄수복을 벗어 담 위쪽을 향해 걸쳤다.' });
    let high = await climb();
    if (high) { // 처음 들키면 스치고 이어서 오른다
      hurt();
      await cue({ sound: 'gun', flash: true, shake: true, tell: '총알이 옆구리를 스쳤다. 손을 놓을 수는 없다. 다시 위로!' });
      run.alert = 55; alertBy(0);
      high = await climb(high);
    }
    if (high) return 's27b';
    await night('yard', { isamu: { wear: 'bare', x: 480, pose: 'reach', dir: 1, z: 130, size: 0.32, lift: 640, face: 'smile', item: null }, view: [500, 440, 0.86], beam: 180 });
    await cue({ sound: 'slap', shake: 0.5, say: [['isamu', '좋았어!', 'shout']] });
    await cue({ sound: 'swish', gab: { x: 640, pose: 'hang', dir: -1, z: 150, size: 0.32, face: 'shout', item: null }, isamu: { x: 430, face: '' }, say: [['isamu', '자, 빨리!\n서둘러!', 'shout']] });
    if (!(await haul())) return 's27b';
    await night('slum', { isamu: { wear: 'bare', x: 620, pose: 'fly', dir: 1, z: 190, size: 0.54, lift: 520, face: 'shout', item: null }, gab: { x: 340, pose: 'fly', dir: 1, z: 170, size: 0.54, lift: 560, face: 'shout', item: null } });
    await cue({ sound: 'swish', hit: 120, then: { isamu: { pose: 'land', face: '', fast: true }, gab: { pose: 'land', face: '', fast: true } }, sound2: 'thud', shake: true, tell: '둘은 나란히 담 밖으로 뛰어내렸다. 젖은 땅이 발바닥을 때렸다. 바깥이다.' });
    return 's43';
  },
  // 가브리엘이 시간을 벌어 준다
  async s27b() {
    run.ally = false;
    await night('yard', { gab: { x: 400, pose: 'point', dir: 1, z: 170, size: 0.54, face: 'shout', item: null } });
    await cue({ shake: true, say: [['gab', '먼저 가, 형제!\n내가 시간을 벌지!', 'shout']] });
    await cue({ sound: 'steps', beam: 640, gab: { x: 640, pose: 'run', pace: 330, face: '' }, hit: 900, then: { guard: { x: 150, pose: 'run', dir: 1, from: 'left', pace: 420, z: 200 } }, sound2: 'siren', tell: '가브리엘이 불빛 속으로 뛰어들었다. 간수들의 고함이 모두 그쪽으로 몰려갔다.' });
    await night('slum', { isamu: { wear: 'bare', x: 460, pose: 'fly', dir: 1, z: 190, size: 0.54, lift: 520, face: '', item: null } });
    await cue({ sound: 'thud', hit: 120, then: { isamu: { pose: 'land', fast: true } }, sound2: 'thunder', flash: true, tell: '나는 혼자 담 밖으로 떨어졌다.' });
    return 's43';
  },
  async s43() {
    rain(true);
    const both = run.ally;
    await night('slum', { isamu: { wear: 'bare', x: both ? 420 : 520, pose: 'wary', dir: 1, z: 190, size: 0.54, face: '', item: null }, ...(both ? { gab: { x: 170, pose: 'wary', dir: 1, z: 160, size: 0.54, face: '', item: null } } : {}) });
    await cue({ sound: 'steps', tell: '담 너머는 미로 같은 빈민가였다. 날이 밝으면 끝장이다.' });
    if (both) await cue({ gab: { x: 760, dir: -1, pose: 'offer', pace: 420, face: 'smile' }, say: [['isamu', '어, 어디지?']], tell: '어둠 속에서 목소리가 들렸다. “이쪽이야, 형제. 새벽에 화물열차가 지나가. 그 전에 네 아버지 얘기를 해 줘야겠어.”' });
    else await cue({ sound: 'siren', beam: 520, guard: { x: 140, pose: 'point', dir: 1, from: 'left', z: 150 }, isamu: { x: 640, face: 'startled' }, say: [['guard', '찾았다!', 'shout']], tell: '사이렌이 골목 끝까지 따라왔다. 담 안쪽에서는 아직도 가브리엘의 이름을 부르는 고함이 들린다.' });
    return report(run.ally ? '둘이 넘었다' : '혼자 넘었다', [
      ['가브리엘', run.ally ? '함께 담을 넘었다' : '나를 보내고 남았다'],
      ['지나온 길', ROUTES[run.path]],
    ], [`다음 장: ${run.ally ? '도망자' : '여덟 밤'}.`],
    Object.keys(ROUTES), ['photo', 'ledger'], onward(4, run.ally ? 'd1' : 'e1'), ['2장부터 다시', () => startFresh('c2')]);
  },
};
