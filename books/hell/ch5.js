// 5장 「지옥섬」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch5.js와 같다.
import { run, clamp, rain, alertBy, hurt, onward, ask, keep, report, route } from '../../engine/core.js';
import { scene, cue } from '../../engine/stage.js';
import { knock, pick, rust } from './games.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu cort luis dad guard gab baton cuffs keys rice pistol wire pot hatch cot sacks ship shirt drum uniform nametag claysole tablet boltcuff hammer key8 grip desk van pier isle dblock stone oak rocks yard hills';

const ROUTES = { talk: '루이스에게 말을 걸었다', hostage: '루이스를 인질로 잡았다', doubt: '아무도 믿지 않았다' };
/** 루이스가 나를 믿는 정도, 0~3 */
export const luis = (n = 0) => (run.flags.luis = clamp((run.flags.luis ?? 0) + n, 0, 3));
const I = { x: 300, pose: 'stand', dir: 1, z: 190, face: '', item: null }, C = { x: 740, pose: 'stand', dir: -1, z: 150, face: '', item: null }, L = { ...C, x: 700 };
const BOUND = { ...I, pose: 'cuffed', item: 'cuffs' };
/* D블록 7호 방: 창이 없고 침대와 변기통뿐이다 */
const cell = (o = {}, cards = {}, light = 'night') => scene('stone', { light, isamu: I, ...o, cards: { cot: { x: 760, y: 950, k: 0.85, z: 0 }, ...cards } });
const HATCH = { x: 500, y: 453, k: 0.42, z: -15 }; // 감시창에 끼워진 쇠틀
const oak = (o = {}, cards = {}, light = 'night') => scene('oak', { light, isamu: { ...I, x: 330 }, ...o, cards: { hatch: HATCH, ...cards } });

export const scenes = {
  async f1() {
    keep('f1'); rain(false);
    const { spot, pair } = run.flags;
    if (spot) { // 4B장에서 세탁선을 타고 왔다
      await scene('pier', { light: 'dusk', cards: { ship: { x: 300, y: 930, k: 0.95, z: 10 } } });
      await cue({ sound: 'swish', tell: '새벽. 세탁선이 섬의 부두에 닿았다. 자루가 하나씩 내려진다.' });
      await scene('pier', { light: 'dusk', cort: { ...C, x: 700, from: 'right' }, cards: { sacks: { x: 260, y: 1010, k: 1.1, z: 180 } } });
      await cue({ cort: { pose: 'point' }, say: [['cort', '자루를\n전부 열어라.']], tell: '점호는 생각보다 철저했다. 발소리가 내 자루 앞에서 멈췄다.' });
      await scene('pier', { light: 'dusk', isamu: { ...I, x: 480, pose: 'choke', face: 'startled' }, guard: { x: 780, pose: 'grab', dir: -1, z: 150, face: '', item: null }, ...(pair ? { gab: { x: 130, pose: 'turned', dir: -1, z: 60, size: 0.45, face: '', item: null } } : {}), cards: { sacks: { x: 420, y: 1040, k: 0.8, z: 230 } } });
      await cue({ sound: 'swish', hit: 300, sound2: 'crash', shake: true, flash: true, tell: pair
        ? '들켰다. 끌려 나오는 내 눈에, 작업복을 걸친 가브리엘이 인부들 틈으로 섞여 드는 것이 보였다. 그거면 됐다.'
        : '들켰다. 그래도 괜찮다. 이 섬 안쪽으로 들어가는 가장 빠른 길은 죄수가 되는 것이다.' });
    } else {
      await scene('hills', { light: 'day', isamu: { ...BOUND, x: 470, from: 'left', pace: 230 }, guard: { x: 200, pose: 'wary', dir: 1, z: 150, from: 'left', pace: 200, face: '', item: null } });
      await cue({ sound: 'steps', tell: '상습 탈옥범. 이제 내 이름 앞에는 그 말이 붙었다.' });
      await cue({ guard: { pose: 'offer' }, tell: '“이번에 가는 데서는 아무도 못 나와.” 호송병이 말했다. 그는 농담을 하는 얼굴이 아니었다.' });
      await scene('pier', { light: 'dusk', isamu: { ...BOUND, x: 560, pose: 'trip', face: 'hurt' }, guard: { x: 260, pose: 'push', dir: 1, z: 150, face: '', item: null }, cards: { ship: { x: 260, y: 900, k: 0.8, z: -10 } } });
      await cue({ sound: 'slap', shake: true, say: [['guard', '내려!', 'shout'], ['isamu', '읏!']] });
    }
    await scene('isle', { light: 'dusk' });
    await cue({ sound: 'thunder', tell: '지옥섬. 본토에서 2킬로미터. 물살이 빨라 시체도 떠오르지 않는다고 한다.' });
    await scene('yard', { light: 'dusk', isamu: { ...BOUND, x: 250 }, cort: { ...C, from: 'right' } });
    await cue({ sound: 'steps', say: [['cort', '난 간수장\n코르테로다.']] });
    await cue({ cort: { pose: 'point' }, say: [['cort', '형무소 내의 규율과\n보안을 어지럽히는\n짓은 말도록.'], ['cort', '혹시 위반을\n저지른다면']] });
    await cue({ sound: 'swish', cort: { x: 530, pose: 'kick', face: 'shout', fast: true }, hit: 260, then: { isamu: { x: 200, pose: 'choke', face: 'hurt' } }, sound2: 'crash', shake: true, flash: true, say: [['isamu', '윽!!', 'shout']] });
    await cue({ sound: 'beat', cort: { x: 560, pose: 'offer', item: 'baton', face: 'smirk' }, isamu: { pose: 'cuffed', face: '' }, hit: 1500, then: { show: 'nametag' }, tell: '코르테로는 곤봉 끝으로 내 턱을 들고 이름표를 한참 들여다보았다. “호머라. 이 섬에 호머가 하나 더 늘었군.” 그러고는 입을 다물었다.' });
    await scene('dblock', { light: 'dusk', isamu: { ...BOUND, x: 520, from: 'left', pace: 250 }, guard: { x: 250, pose: 'wary', dir: 1, z: 150, from: 'left', pace: 230, face: '', item: null } });
    await cue({ sound: 'steps', tell: 'D블록. 문이 모두 쇠로 되어 있다.' });
    await cell({ isamu: { ...BOUND, x: 420, face: 'shout' } }, {}, 'dusk');
    await cue({ sound: 'keys', say: [['isamu', '어, 어이! 수갑을\n풀어줘!', 'shout']], tell: '내 방은 7호. 오른쪽은 빈 벽이고, 왼쪽 방에는 이름표가 없다. 8이라는 숫자뿐이다.' });
    return 'f2';
  },
  // 벽 너머
  async f2() {
    keep('f2');
    await cell({ isamu: { ...BOUND, x: 400, pose: 'slump' } });
    await cue({ sound: 'thunder', tell: '첫날 밤. 수갑을 찬 채로는 돌아눕기도 어렵다. 그때 소리가 들렸다.' });
    await cue({ sound: 'beat', isamu: { x: 410, dir: -1, pose: 'floor', face: 'startled' }, tell: '드르륵. 똑, 똑, 똑. 사람이 벽을 두드리는 소리다. 긴 소리 하나에 짧은 소리 셋. 어디선가 본 모양이다.' });
    const miss = await knock();
    if (miss >= 3) alertBy(8);
    await cell({ isamu: { ...BOUND, x: 410, dir: -1, pose: 'floor', face: 'startled' } });
    await cue({ sound: 'beat', hit: 500, then: { show: [run.flags.doll ? 'claysole' : 'tablet', '8'] }, sound2: 'thud', tell: `막대는 5, 점은 1. 마야 숫자다. 이런 섬에서, 고고학자나 아는 숫자로 말을 거는 사람이 있다.${run.flags.doll ? ' 흙인형 발바닥의 8과 똑같은 8이다.' : ''}` });
    await cue({ isamu: { face: '' }, tell: miss ? '벽 너머에서 기침 소리가 났다. 늙은 사람이다. 오늘은 여기까지라는 듯 소리가 멎었다.' : '벽 너머에서 낮게 웃는 소리가 났다. 늙은 사람이다. 오랜만에 말이 통하는 상대를 만난 것처럼.' });
    return 'f3';
  },
  // 수갑
  async f3() {
    keep('f3');
    await cell({ isamu: { ...BOUND, x: 330 } }, {}, 'dusk');
    await cue({ sound: 'keys', say: [['isamu', '이 손으로는\n아무것도\n할 수 없다.']] });
    const way = await ask({ text: '수갑을 어떻게 할까? 억지로 풀면 빠르지만 들키면 끝장이다. 모범수가 되려면 몇 달이 걸린다.', names: ['내 손으로 연다', '모범수가 된다'], calmly: true });
    return way ? 'f3good' : 'f3pick';
  },
  async f3pick() {
    const pot = { pot: { x: 180, y: 1000, k: 0.8, z: 120 } };
    await cell({ isamu: { ...BOUND, x: 450 } }, pot, 'dusk');
    await cue({ tell: '방 안에 쇠붙이는 둘뿐이다. 변기통의 테는 물에 삭아 푸석하고, 침대 스프링은 뻣뻣하지만 멀쩡하다.' });
    const from = await ask({ text: '철사를 어디서 구할까?', names: ['변기통의 테', '침대 스프링'], late: 1 });
    if (from) await cue({ sound: 'keys', isamu: { x: 400, pose: 'give', item: 'wire', via: [640, 880] }, tell: '스프링 하나를 풀어 곧게 폈다. 손끝에 전해지는 힘이 단단하다.' });
    else await cue({ sound: 'keys', isamu: { x: 450, dir: -1, pose: 'give', item: 'wire', via: [180, 900] }, tell: '테에서 가는 철사를 떼어 냈다. 조금만 힘을 주어도 휘어진다. 조심해야 한다.' });
    if (await pick(from === 1)) {
      await cell({ isamu: { ...I, x: 380, pose: 'offer', face: 'smile' } }, pot, 'dusk');
      await cue({ sound: 'win', cards: { cuffs: { x: 480, y: 800, k: 0.6, z: 220, up: 1, speed: 5, to: { y: 1050, rot: 0.4 } } }, say: [['isamu', '풀렸다!']], tell: '낮에는 채운 척하고 밤에만 푼다. 이제 두 손으로 벽을 두드릴 수 있다.' });
    } else {
      hurt();
      await cell({ isamu: { ...BOUND, x: 380, face: 'hurt' } }, pot, 'dusk');
      await cue({ sound: 'keys', hit: 400, then: { isamu: { pose: 'choke', item: null }, cards: { cuffs: { x: 480, y: 800, k: 0.6, z: 220, up: 1, speed: 5, to: { y: 1050, rot: 0.4 } } } }, sound2: 'crash', shake: true, tell: '철사가 부러지며 손목을 깊게 긁었다. 그래도 마지막 순간에 걸쇠가 튕겨 나갔다.' });
    }
    return 'f4';
  },
  async f3good() {
    run.flags.harbor = true; run.flags.weak = true; luis(1);
    await cell({ isamu: { ...BOUND, x: 400, pose: 'slump' } }, {}, 'dusk');
    await cue({ sound: 'swish', say: [['isamu', '나는 순한\n죄수가 되기로\n했다.']] });
    await cue({ guard: { ...C, x: 740, from: 'right' }, isamu: { x: 280 }, say: [['guard', '얌전해진 것\n같군.']] });
    await scene('yard', { light: 'day', isamu: { ...I, x: 330, pose: 'cross' }, cards: {} });
    await cue({ tell: '석 달 뒤, 수갑이 풀렸다. 밤마다 옆방의 소리는 조금씩 약해졌다. 기침은 길어졌다. 시간은 내 편이 아니었다.' });
    await scene('pier', { light: 'day', isamu: { ...I, x: 320, pose: 'hold' }, luis: { ...L, x: 720 }, cards: { sacks: { x: 470, y: 1030, k: 0.8, z: 220 } } });
    await cue({ sound: 'steps', tell: '항구에서 세탁물 나르는 일을 맡았다. 감시하는 젊은 간수는 루이스라고 했다. 그는 아무도 때리지 않는 유일한 간수였다.' });
    await scene('rocks', { light: 'day', isamu: { ...I, x: 330 }, cards: { drum: { x: 640, y: 1000, k: 0.6, z: 80 }, drum_2: { x: 760, y: 1020, k: 0.6, z: 120 } } });
    await cue({ say: [['isamu', '저걸 써먹을 수\n없을까?']] });
    await cue({ sound: 'thud', isamu: { x: 480, pose: 'push' }, hit: 600, then: { cards: { drum: { x: 1150, y: 1040, rot: 7, speed: 1.6 }, drum_2: { x: 1250, y: 1060, rot: 7, speed: 1.6 } } }, sound2: 'crash', tell: '빈 세제통. 단단히 막으면 물에 뜬다. 몇 개를 절벽 아래로 굴려 두었다.' });
    await cue({ sound: 'thud', isamu: { x: 560, pose: 'offer', item: 'uniform' }, cards: { drum: null, drum_2: null }, hit: 700, then: { show: ['uniform', '장교 군복'] }, tell: '세탁한 장교 군복 한 벌은 항구의 오두막 창고에 숨겼다. 언젠가 쓸 날이 올 것이다.' });
    return 'f4';
  },
  // 루이스
  async f4() {
    keep('f4');
    await cell({ isamu: { ...I, x: 250, pose: 'floor' }, luis: { ...L, from: 'right', pose: 'offer', face: 'uneasy' } });
    await cue({ sound: 'keys', tell: `한밤에 감시창이 열렸다. 젊은 간수${run.flags.harbor ? ' 루이스다' : '다. 가슴에 루이스라고 적혀 있다'}. “당신, 8호하고 이야기하지? 그 노인은 기록에 없어. 이름도, 죄목도.” 목소리가 떨렸다.` });
    await cue({ sound: 'beat', isamu: { pose: 'stand', x: 300 }, luis: { pose: 'hold', item: 'keys' }, tell: '열쇠는 그의 가슴께에 있다. 문은 아직 잠기지 않았다. 손을 뻗으면 닿을 거리다.' });
    const way = await ask({ text: '루이스를 어떻게 할까?', names: ['말을 건넨다', '인질로 잡는다', '모른 척한다'], late: 2 });
    return ['f4talk', 'f4hostage', 'f4silent'][way];
  },
  async f4talk() {
    route('talk'); keep('f4talk');
    const { clues } = run;
    await cell({ isamu: { ...I, x: 300, pose: 'offer' }, luis: { ...L, pose: 'hold', item: 'keys', face: 'uneasy' } });
    const what = await ask({ text: '그는 겁에 질려 있다. 무슨 말을 할까?', names: ['8호가 누구인지 함께 알아보자고 한다', '나가면 큰돈을 주겠다고 한다', '입을 다물지 않으면 후회할 거라고 한다'], late: 1 });
    if (what === 0) {
      luis(2);
      const why = clues.includes('ledger') ? '병동 장부에서 본 “섬으로 이송, 8호”를 말해 주었다.' : clues.includes('call') ? '소장의 전화에서 들은 “8호 노인”을 말해 주었다.' : clues.includes('confess') ? '빈 채로 바다에 떨어진 비행기 이야기를 해 주었다.' : '여기 있는 사람을 아무도 모른다면, 사라져도 아무도 모를 거라고 말했다.';
      await cue({ sound: 'beat', luis: { x: 640, face: '' }, tell: `${why} 루이스는 오래 말이 없었다. “저도 매일 밤 그 생각을 합니다. 내일, 열쇠를 떨어뜨리고 갈게요.”` });
    } else if (what === 1) {
      await cue({ sound: 'thud', luis: { pose: 'cross', item: null, face: '', back: true }, tell: '루이스의 얼굴이 굳었다. “간수장도 그렇게 말했어요. 눈을 감으면 돈을 주겠다고.” 감시창이 닫혔다. 그래도 그는 보고하지 않았다.' });
    } else {
      luis(-1); alertBy(15);
      await cue({ sound: 'crash', isamu: { pose: 'point', face: 'shout' }, luis: { x: 500, pose: 'choke' }, guard: { ...C, x: 860, from: 'right', z: 100 }, say: [['guard', '무슨 소란이냐!', 'shout']], tell: '루이스는 뒷걸음질 쳤다. 도와줄지도 모르는 사람을 내 손으로 밀어냈다.' });
    }
    return luis() >= 2 ? 'f6key' : 'f6stone';
  },
  async f4silent() {
    route('doubt');
    await cell({ isamu: { ...I, x: 300, dir: 1, pose: 'floor' }, luis: { ...L, x: 740, pose: 'sad' } });
    await cue({ sound: 'swish', isamu: { x: 330, pose: 'curl' }, hit: 2600, then: { luis: { out: 'right' } }, say: [['isamu', '……']], tell: '함정일지도 모른다. 나는 벽을 보고 누웠다. 루이스는 한참 서 있다가 작게 말했다. “그 노인, 오래 못 버팁니다.” 감시창이 닫혔다.' });
    return 'f6stone';
  },
  async f4hostage() {
    route('hostage'); keep('f4hostage');
    const held = { isamu: { ...I, x: 150, pose: 'grab', z: 120 }, luis: { ...L, x: 400, dir: 1, pose: 'choke', z: 190, face: 'uneasy' } };
    await scene('dblock', { light: 'night', ...held });
    await cue({ sound: 'crash', shake: true, flash: true, isamu: { face: 'shout' }, say: [['isamu', '움직이지\n마!', 'shout']] });
    await cue({ sound: 'siren', alert: 20, isamu: { face: '' }, cort: { ...C, x: 800, from: 'right', pose: 'point', item: 'pistol', face: 'shout' }, say: [['cort', '그 손 못놓겠나!', 'shout']] });
    await cue({ sound: 'keys', cort: { face: '' }, say: [['cort', '셋을 세겠다.\n그때까지 놓지\n않으면...']] });
    await cue({ say: [['isamu', '이, 이쪽엔\n인질이 있어!', 'shout'], ['cort', '하나...']] });
    await cue({ shake: true, say: [['luis', '놔, 놔줘! 난\n아직 죽고 싶지\n않아!', 'shout']], tell: '코르테로의 총구는 흔들리지 않았다. 루이스를 피해 겨누는 것이 아니다. 그는 루이스째로 쏠 생각이다.' });
    await cue({ sound: 'beat', cort: { face: 'smirk' }, say: [['cort', '두울...']] });
    const hold = await ask({ text: '셋을 세면 루이스가 죽는다.', names: ['루이스를 놓는다', '끝까지 버틴다'], late: 0 });
    if (hold) {
      luis(-3); hurt(); hurt();
      await cue({ sound: 'beat', hit: 350, then: { luis: { pose: 'down', x: 430 }, isamu: { pose: 'choke', face: 'hurt', x: 190 } }, sound2: 'gun', shake: true, flash: true, tell: '총알이 루이스의 어깨를 스치고 내 팔에 박혔다. 그가 쓰러지며 나를 보았다. 원망도 못 하는 눈이었다.' });
    } else {
      luis(2); hurt();
      await cue({ sound: 'swish', luis: { x: 560, pose: 'down', z: 200 }, isamu: { pose: 'push', x: 280, z: 190 }, tell: '나는 루이스를 밀쳐 총구에서 떼어 놓았다. 그가 믿을 수 없다는 듯 돌아보았다.' });
    }
    await scene('dblock', { light: 'night', isamu: { ...I, x: 330, pose: 'down', face: 'hurt' }, guard: { ...C, x: 640, pose: 'swing', item: 'baton' } });
    await cue({ sound: 'crash', shake: true, flash: true, say: [['guard', '이 새끼가!', 'shout']] });
    return 'f5';
  },
  // 징벌방
  async f5() {
    keep('f5');
    await oak({ isamu: { ...BOUND, x: 260, pose: 'give' }, cort: { ...C, x: 780, pose: 'wind', item: 'hammer', z: 200 } }, {}, 'lamp');
    await cue({ sound: 'swish', hit: 500, then: { cort: { pose: 'strike', x: 770, fast: true }, hit: 200, sound2: 'crash', shake: true, pop: [520, 760, '쾅', 100] }, tell: '코르테로가 망치를 내리쳤다.' });
    await cue({ sound: 'thud', show: 'boltcuff', tell: '열쇠 구멍이 없는 수갑이다. 볼트로 죄고 머리를 뭉개 버렸다.' });
    await cue({ cort: { pose: 'point', x: 740, item: null, face: 'smirk' }, say: [['cort', '두번 다시\n못풀게 해주마.']] });
    await oak({ isamu: { ...BOUND, x: 270 }, cort: { ...C, x: 780, pose: 'cross', z: 140 } });
    await cue({ sound: 'keys', say: [['cort', '소용없다!\n배만 꺼질 테지.']], tell: '지하 징벌방. 문은 참나무 판이고, 감시창의 쇠틀도 수갑과 똑같은 볼트로 박혀 있다.' });
    await oak({ isamu: { ...BOUND, x: 280, pose: 'floor' } }, { rice: { x: 600, y: 1000, k: 0.9, z: 200 } }, 'dusk');
    await cue({ sound: 'swish', tell: '하루 한 번, 물 한 컵과 짠 스프 한 접시가 들어온다.' });
    const soup = await ask({ text: '볼트를 녹슬게 하려면 무엇이 좋을까?', names: ['물', '스프'], calmly: true });
    if (!soup) {
      run.flags.weak = true;
      await cue({ sound: 'thud', isamu: { face: 'hurt' }, say: [['isamu', '꿈쩍도\n안 해.']], tell: '물로는 겉만 붉어질 뿐이다. 몇 주를 버렸다. 바닷가의 배는 왜 그렇게 빨리 녹슬던가. 소금이다. 스프는 짜다.' });
    }
    const caught = await rust();
    await oak({ isamu: { ...BOUND, x: 420 } }, {}, 'dusk');
    await cue({ sound: 'keys', hit: 450, then: { isamu: { pose: 'offer', item: null, face: 'smile' }, cards: { boltcuff: { x: 560, y: 800, k: 0.4, z: 220, up: 1, speed: 5, to: { y: 1050, rot: 0.7 } } } }, sound2: 'crash', shake: true, tell: caught ? '들킬 때마다 처음부터 다시 했다. 그래도 볼트는 삭았다. 수갑이 두 쪽으로 갈라졌다.' : '어느 아침, 볼트가 가루처럼 부서졌다. 수갑이 두 쪽으로 갈라졌다.' });
    await oak({ isamu: { ...I, x: 290, pose: 'up' } });
    await cue({ sound: 'keys', hit: 450, then: { isamu: { pose: 'choke' }, cards: { hatch: { x: 660, y: 1030, rot: 0.3, z: 230 } } }, sound2: 'crash', shake: true, tell: '감시창의 쇠틀이 통째로 빠졌다. 머리가 나가면 몸도 나간다.' });
    await scene('dblock', { light: 'night', isamu: { ...I, x: 400, pose: 'wary', from: 'left' }, ...(luis() >= 2 ? { cards: { desk: { x: 740, y: 1010, k: 0.6, z: 80 }, keys: { x: 700, y: 795, k: 0.5, z: 90 } } } : { guard: { ...C, x: 800, pose: 'slump', z: 100 } }) });
    await cue({ sound: 'swish', say: [['isamu', '복도는 비어 있다.']] });
    await cue({ sound: 'steps', isamu: { x: 520, pose: 'offer' }, hit: 900, then: { isamu: { pose: 'hold', item: 'keys' }, ...(luis() >= 2 ? { cards: { keys: null } } : {}), show: 'key8' }, sound2: 'keys', tell: luis() >= 2 ? '당직 책상 위에 열쇠 꾸러미가 놓여 있다. 누군가 일부러 두고 간 것처럼. 8이라고 적힌 열쇠가 맨 위에 있었다.' : '당직 간수는 술에 취해 자고 있다. 허리에서 8이라고 적힌 열쇠를 떼어 냈다.' });
    return 'f7';
  },
  async f6key() {
    await cell({ isamu: { ...I, x: 300, pose: 'offer' }, luis: { ...L, x: 640, pose: 'offer', item: 'keys', from: 'right' } });
    await cue({ sound: 'keys', say: [['luis', '서두르세요.'], ['isamu', '고맙다.']] });
    await cue({ sound: 'keys', luis: { pose: 'stand', item: null }, isamu: { pose: 'hold', item: 'keys' }, hit: 600, then: { show: 'key8' }, tell: '이튿날 밤, 문 앞에서 쇳소리가 났다. 루이스가 떨어뜨린 열쇠 꾸러미다. 8이라고 적힌 열쇠가 맨 위에 있었다.' });
    return 'f7';
  },
  async f6stone() {
    await cell({ isamu: { ...I, x: 410, dir: -1, pose: 'floor' } });
    await cue({ sound: 'keys', tell: '옆방이 벽 아래쪽을 두드렸다. 거기만 소리가 다르다. 돌 하나가 흔들린다. 노인이 몇 달을 긁어 둔 돌이다.' });
    await cell({ isamu: { ...I, x: 560, dir: -1, pose: 'give', face: 'startled' }, dad: { x: 120, dir: 1, pose: 'give', z: 60, face: '', item: null } }, { cot: null });
    await cue({ sound: 'swish', hit: 400, then: { show: 'grip' }, sound2: 'crash', shake: true, tell: '이쪽에서도 사흘을 긁었다. 손톱이 다 닳았을 때 돌이 빠졌다. 구멍 너머에서 앙상한 손이 내 손을 붙들었다. 남은 돌은 둘이서 들어냈다.' });
    return 'f7';
  },
  async f7() {
    await scene('stone', { light: 'night', dad: { x: 700, dir: 1, pose: 'floor', z: 150, face: '', item: null }, isamu: { ...I, x: 220, from: 'left' } });
    await cue({ sound: 'thunder', tell: '8호실. 노인이 벽에 이마를 대고 아직도 숫자를 두드리고 있다. 막대 하나, 점 셋. 그 손을 나는 안다.' });
    await cue({ sound: 'beat', light: 'lamp', dad: { dir: -1, pose: 'give' }, isamu: { face: 'startled' }, tell: '“…이사무냐?”' });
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
