// 4B장 「도망자」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch4b.js와 같다.
import { run, wait, clamp, tone, rain, hurt, onward, finale, ask, keep, report, startFresh, route } from '../../engine/core.js';
import { scene, cue } from '../../engine/stage.js';
import { hop, dodge, leap } from './games.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu tee gab alice guard baton report boxcar loco straw crate barrel tarp poster map passport claysole blackcar coffee bag register sacks plane truck marker reeds gabwork dianaC tablet phone table bunk slum hall hills shore swamp carin airfield tunnel junction station border coast dig';

const ROUTES = { alone: '혼자 섬으로 향했다', pair: '가브리엘과 섬으로 향했다', cross: '국경을 넘었다' };
const trust = () => run.flags.bond ?? 1;
const bond = (n) => { run.flags.bond = clamp(trust() + n, 0, 3); };
const I = { x: 300, pose: 'stand', dir: 1, z: 190, face: '', item: null }, G = { x: 700, pose: 'stand', dir: -1, z: 160, face: '', item: null };
/* 화물칸 안: 둘이 짚더미 곁에 앉아 있다 */
const inside = (o = {}, cards = {}, light = 'night') => scene('carin', { light, isamu: { ...I, x: 170, pose: 'floor' }, gab: { ...G, x: 830, pose: 'floor' }, ...o, cards: { crate: { x: 500, y: 880, k: 0.6, z: -60 }, ...cards } });
const station = (o = {}, cards = {}, light = 'day') => scene('station', { light, isamu: { ...I, x: 200 }, alice: { x: 520, pose: 'stand', dir: -1, z: 170, face: '', item: null }, gab: { ...G, x: 830, pose: 'cross', z: 130 }, ...o, cards });

export const scenes = {
  async d1() {
    keep('d1'); rain(false);
    await scene('slum', { light: 'night', isamu: { ...I, x: 330, pose: 'run', from: 'left', pace: 330 }, gab: { ...G, x: 700, pose: 'run', dir: 1, from: 'left', pace: 480 } });
    await cue({ sound: 'steps', tell: '비가 그쳤다. 가브리엘은 이 빈민가를 제 손바닥처럼 알았다. 나는 그의 등만 보고 달렸다.' });
    await cue({ sound: 'siren', alert: 10, isamu: { pose: 'wary', face: 'startled', back: true }, gab: { pose: 'wary' }, guard: { x: 70, pose: 'run', dir: 1, from: 'left', pace: 300, z: 60, size: 0.42 }, say: [['guard', '찾았다!', 'shout']] });
    await scene('slum', { light: 'night', isamu: { ...I, x: 560, pose: 'wary' }, gab: { ...G, x: 200, z: 90, pose: 'point', dir: 1 }, cards: { poster: { x: 800, y: 640, k: 0.75, z: 10 } } });
    await cue({ sound: 'steps', tell: '“담벼락을 봐, 형제! 저거 네 얘기 아니야?” 달리던 그가 벽보 한 장을 가리켰다.' });
    await cue({ sound: 'beat', isamu: { x: 320, pose: 'point', face: 'startled' }, gab: { x: 120, pose: 'stand' }, cards: { poster: { x: 730, y: 760, k: 1.25, z: 60 } }, tell: '막대 하나에 점 셋. 마야 숫자 8. 그 아래에 전화번호가 적혀 있다. 이런 식으로 나를 부를 사람은 하나뿐이다.' });
    const call = { phone: { x: 480, y: 640, k: 0.7, z: 20 } };
    await scene('hall', { light: 'night', isamu: { ...I, x: 290, pose: 'phone', item: 'handset' }, gab: { ...G, x: 830, pose: 'turned', dir: 1 }, cards: call });
    await cue({ sound: 'keys', say: [['isamu', '앨리스?\n나야!']], tell: run.flags.alice
      ? '“살아 있었군요! 전화가 끊긴 그날부터 찾았어요.” 앨리스는 벌써 몇 주째 이 나라에 와 있었다.'
      : '“이사무! 재판 기사를 보고 바로 왔어요.” 앨리스는 벽보를 백 장도 넘게 붙였다고 했다.' });
    const pick = await ask({ text: '동전이 하나뿐이다. 무엇을 물을까?', names: ['아버지의 사고', '다이애나의 근황'], late: 0 });
    run.flags.asked = pick ? 'diana' : 'father';
    await cue({ sound: 'beat', isamu: { face: 'startled' }, tell: pick
      ? '“미술관 소장품을 몰래 팔고 있어요. 당신이 갇혀 있어야 유산도 마음대로 할 수 있고요.” 목소리가 떨렸다.'
      : '“이상해요. 비행기 회사가 승객 명단을 절대 보여 주지 않아요. 잔해를 봤다는 사람도 없고요.”' });
    await cue({ sound: 'tick', isamu: { face: '' }, say: [['isamu', '첫 번째\n폐역이라고?']], tell: '“국경으로 가는 철길에 긴 터널이 있어요. 터널을 지나 첫 번째 폐역에서 기다릴게요.” 동전이 떨어지고 전화가 끊겼다.' });
    return 'd2';
  },
  async d2() {
    keep('d2');
    await scene('hills', { light: 'night', isamu: { ...I, x: 330, pose: 'run', from: 'left', pace: 360 }, gab: { ...G, x: 680, pose: 'run', dir: 1, from: 'left', pace: 460 } });
    await cue({ sound: 'steps', tell: '나는 드디어 동쪽 철도 선로에 도착했다.' });
    await cue({ sound: 'swish', isamu: { x: 270, pose: 'offer' }, gab: { x: 730, pose: 'offer', dir: -1 }, cards: { map: { x: 500, y: 830, k: 0.9, z: 180 } }, tell: '선로는 산을 돌아 해안으로 내려간다. “무거운 쇳덩이는 오르막에서 숨이 차는 법이지.” 가브리엘이 중얼거렸다.' });
    await cue({ cards: { map: null }, isamu: { x: 250 }, gab: { x: 800, pose: 'cross' }, say: [['isamu', '열차가 올 때까지\n조금이라도 멀리\n가야 해.']] });
    const pick = await ask({ text: '새벽 열차를 어디서 기다릴까? 해안이 훨씬 가깝다.', names: ['산으로 간다', '해안으로 간다'], late: 0 });
    return pick ? 'd2coast' : 'd2hill';
  },
  async d2hill() {
    await scene('hills', { light: 'night', isamu: { ...I, x: 250, pose: 'wary' }, gab: { ...G, x: 720, pose: 'wary', dir: -1 }, cards: { loco: { x: -500, y: 940, k: 0.8, z: 60 } } });
    await cue({ sound: 'siren', isamu: { back: true }, cards: { loco: { x: 120, speed: 0.5 } }, tell: '굽은 오르막이다. 불빛이 천천히, 아주 천천히 기어 올라온다.' });
    await cue({ sound: 'steps', gab: { x: 800, pose: 'run', dir: 1, pace: 260 }, isamu: { back: false, pose: 'run', x: 420, pace: 160 }, cards: { loco: { x: 1700, speed: 0.8 } }, tell: '가브리엘이 먼저 달려 나갔다. “사다리를 잡아, 형제!”' });
    keep('d2jump');
    return 'd2jump';
  },
  async d2jump() {
    if (await hop(false)) {
      await scene('hills', { light: 'night', isamu: { ...I, x: 890, pose: 'hang', dir: -1, size: 0.42, lift: 60 }, gab: { ...G, x: 645, pose: 'duck', size: 0.42, lift: 385, dir: 1, z: 120 }, cards: { boxcar: { x: 420, y: 960, k: 1, z: 60 } } });
      await cue({ sound: 'steps', hit: 300, sound2: 'thud', shake: true, tell: '가브리엘의 손이 내 손목을 움켜쥐었다. 발이 땅에서 떨어지고, 쇠사다리가 손바닥에 감겼다.' });
    } else {
      hurt();
      await scene('hills', { light: 'night', isamu: { ...I, x: 850, size: 0.42, pose: 'trip', face: 'hurt' }, gab: { ...G, x: 645, pose: 'duck', size: 0.42, lift: 385, dir: 1, z: 120 }, cards: { boxcar: { x: 420, y: 960, k: 1, z: 60 } } });
      await cue({ sound: 'thud', hit: 500, then: { isamu: { x: 800, dir: -1, pose: 'hang', lift: 60 } }, sound2: 'swish', shake: true, tell: '마지막 칸에 매달린 채 침목에 무릎을 찧었다. 손이 풀리려는 순간 가브리엘이 내 손목을 낚아챘다.' });
    }
    await inside({ isamu: { ...I, x: 190, pose: 'down' }, gab: { ...G, x: 820, pose: 'slump' } });
    await cue({ sound: 'thud', tell: '오르막 커브에서 속도를 낮춘 화물열차에 올라탔다.' });
    return 'd3';
  },
  async d2coast() {
    keep('d2coast');
    await scene('shore', { light: 'night', isamu: { ...I, x: 250, pose: 'wary' }, gab: { ...G, x: 720, pose: 'wary', dir: -1 }, cards: { loco: { x: -500, y: 940, k: 0.8, z: 60 } } });
    await cue({ sound: 'siren', isamu: { back: true }, say: [['isamu', '해안선으로 화물열차가\n다가온다. 곧은 길이라\n속도를 줄이지 않는다.']] });
    await cue({ sound: 'steps', shake: 0.6, isamu: { pose: 'choke', back: false }, gab: { pose: 'run', dir: 1, x: 820, pace: 260 }, cards: { loco: { x: 1700, speed: 2.2 } }, tell: '바람에 몸이 휘청거렸다. 너무 빠르다. 그래도 가브리엘은 벌써 뛰고 있다.' });
    if (await hop(true)) {
      run.flags.early = true;
      await scene('shore', { light: 'night', isamu: { ...I, x: 890, pose: 'hang', dir: -1, size: 0.42, lift: 60, face: 'hurt' }, gab: { ...G, x: 645, pose: 'duck', size: 0.42, lift: 385, dir: 1, z: 120, face: 'smile' }, cards: { boxcar: { x: 420, y: 960, k: 1, z: 60 } } });
      await cue({ sound: 'thud', shake: true, flash: true, tell: '팔이 빠질 것 같았지만 놓지 않았다. 가브리엘이 고개를 저으며 웃었다. “미친 짓이야, 형제. 덕분에 한 시간은 벌었어.”' });
      return 'd3';
    }
    hurt(); run.flags.late = true;
    await scene('shore', { light: 'night', isamu: { ...I, x: 400, pose: 'trip', face: 'hurt' }, cards: { boxcar: { x: 700, y: 960, k: 1, z: 60 } } });
    await cue({ sound: 'steps', hit: 350, then: { isamu: { pose: 'lie', x: 460 }, cards: { boxcar: { x: 1900, speed: 1.6 } } }, sound2: 'crash', shake: true, flash: true, tell: '쇠붙이가 손에서 미끄러졌다.' });
    await cue({ sound: 'steps', isamu: { pose: 'slump', x: 330 }, gab: { x: 670, pose: 'snatch', dir: -1, from: 'right', z: 150 }, hit: 1500, then: { isamu: { pose: 'offer', x: 300 }, gab: { pose: 'offer', x: 690 } }, tell: '열차는 멀어졌다. 앞 칸에 탔던 가브리엘이 되돌아 뛰어내려 나를 일으켰다. “다음 열차는 산에서 타자고.”' });
    const reeds = { reeds: { x: 760, y: 1110, k: 1, z: 240 }, reeds_2: { x: 150, y: 1100, k: 0.9, z: 220 } };
    await scene('swamp', { light: 'night', isamu: { ...I, x: 330, pose: 'wary' }, gab: { ...G, x: 620, pose: 'wary', dir: 1 }, cards: reeds });
    await cue({ sound: 'swish', say: [['isamu', '산 쪽으로 방향을 돌렸지만\n어두운 밤이라 길을 잘못 들어...']] });
    await cue({ sound: 'thud', isamu: { pose: 'wobble', lift: -60 }, gab: { pose: 'wobble', lift: -50 }, tell: '늪이다. 한 발 디딜 때마다 무릎까지 빠진다. 앨리스가 기다리는데 시간만 흘러간다.' });
    await cue({ isamu: { face: 'shout' }, say: [['isamu', '안돼! 돌아갈\n수밖에 없겠어!', 'shout']] });
    await scene('hills', { light: 'dusk', isamu: { ...I, x: 330, pose: 'stand' }, gab: { ...G, x: 620, pose: 'cross', dir: -1 }, cards: { loco: { x: -400, y: 940, k: 0.8, z: 60 } } });
    await cue({ sound: 'siren', cards: { loco: { x: 200, speed: 0.4 } }, say: [['isamu', '동틀 무렵에야 오르막에 닿았다.']], tell: '이번 열차는 걷는 것만큼 느렸다. 무거운 쇳덩이는 오르막에서 숨이 찬다던 말이 떠올랐다.' });
    await scene('hills', { light: 'dusk', isamu: { ...I, x: 890, pose: 'hang', dir: -1, size: 0.42, lift: 60 }, gab: { ...G, x: 645, pose: 'duck', size: 0.42, lift: 385, dir: 1, z: 120 }, cards: { boxcar: { x: 420, y: 960, k: 1, z: 60 } } });
    await cue({ sound: 'thud', tell: '가브리엘과 나는 나란히 사다리에 매달렸다.' });
    return 'd3';
  },
  // 가브리엘의 고백
  async d3() {
    keep('d3');
    await inside({ gab: { ...G, x: 820, pose: 'slump' } });
    await cue({ sound: 'swish', tell: '화물칸 안. 가브리엘은 한참 동안 자기 손만 내려다보았다. “담을 넘으면 말해 주기로 했지.”' });
    if (run.flags.informer) {
      const pick = await ask({ text: '그의 말을 소장에게 적어 내기로 했던 일이 목에 걸린다.', names: ['먼저 털어놓는다', '말하지 않는다'], calmly: true });
      if (pick === 0) {
        bond(2);
        await cue({ sound: 'beat', isamu: { pose: 'slump' }, gab: { pose: 'floor', face: 'smile' }, say: [['gab', '알고 있었어,\n형제.']], tell: '“‘아무 일도 없었음.’ 네가 적어 낸 종이를 간수가 비웃더군. 그래서 너한테는 말해도 되겠다 싶었지.”' });
      } else {
        run.flags.hidden = true;
        await cue({ sound: 'beat', isamu: { pose: 'slump' }, gab: { pose: 'floor', back: true }, tell: '입이 떨어지지 않았다. 그는 나를 물끄러미 보다가 고개를 돌렸다.' });
      }
    }
    await scene('airfield', { light: 'dusk', cards: { plane: { x: 650, y: 900, k: 1, z: 40 }, gabwork: { x: 220, y: 1010, k: 0.95, z: 180 } } });
    await cue({ sound: 'swish', tell: '“지난봄 비행장이었어. 네 아버지가 탈 비행기를 내가 정비했지. 문을 닫은 것도 나야. 좌석은 전부 비어 있었어.”' });
    await inside({ isamu: { ...I, x: 180, pose: 'floor', face: 'startled' }, gab: { ...G, x: 820, pose: 'give', face: 'shout' } });
    await cue({ sound: 'crash', flash: true, say: [['gab', '네 아버지는 그\n비행기에 안 탔어.']], tell: '바퀴 소리가 멀어졌다. 바다에 떨어진 것은 빈 비행기였다. 아버지는 살아 있을지도 모른다.', clue: 'confess' });
    const pick = await ask({ text: '묻고 싶은 것이 한꺼번에 쏟아진다. 무엇부터 물을까?', names: ['누가 데려갔는지', '왜 이제야 말하는지'], calmly: true });
    if (pick === 0) {
      run.flags.runway = true;
      await scene('airfield', { light: 'dusk', cards: { plane: { x: 300, y: 830, k: 0.7, z: 10 }, blackcar: { x: 420, y: 985, k: 1, z: 80 }, dianaC: { x: 800, y: 1010, k: 1.05, z: 170 } } });
      await cue({ sound: 'beat', tell: `“검은 차였어. 옆에 긴 생머리 여자가 서 있었지. 사람이 끌려가는데 손목시계만 보더군.”${run.clues.includes('lady') ? ' 형사가 말한 “그 부인”이다.' : ''} 다이애나. 그 이름밖에 떠오르지 않았다.` });
    } else {
      bond(1);
      await cue({ sound: 'beat', isamu: { face: '' }, gab: { pose: 'floor', face: '' }, tell: '“말했지. 경찰에 갔어. 이튿날 내 공구함에서 밀수품이 나오더군. 너랑 똑같아, 형제.” 그가 처음으로 내 눈을 보았다. “네 이름표를 본 날부터 하루도 편히 못 잤어.”' });
    }
    await inside({ isamu: { ...I, x: 170, pose: 'floor' }, gab: { ...G, x: 830, pose: 'floor' } }, { sacks: { x: 480, y: 930, k: 0.8, z: 40 } });
    await cue({ sound: 'thunder', isamu: { face: 'startled' }, ...(run.clues.includes('ledger') ? { show: ['register', '이송 장부'] } : {}), tell: run.clues.includes('ledger')
      ? '병동 장부의 한 줄이 떠올랐다. “이름 없음. 섬으로 이송, 8호.” 가브리엘의 얼굴이 굳었다. “섬이라면 한 곳뿐이야. 지옥섬.”'
      : '“그 차 문에 찍힌 표시를 형무소에서 다시 봤어. 섬으로 가는 세탁 자루에도 똑같은 게 찍혀 있지. 지옥섬 말이야.”' });
    return 'd4';
  },
  async d4() {
    keep('d4');
    await scene('hills', { light: 'night', guard: { x: 330, pose: 'point', dir: 1, z: 190, face: '', item: null }, cards: { truck: { x: 640, y: 950, k: 1, z: 60 } } });
    await cue({ sound: 'crash', shake: true, alert: 10, tell: '열차가 갑자기 멈춰 섰다. 건널목에 군용 트럭이 서 있다. 검문이다. 지붕 위로 발소리가 올라온다.' });
    if (await dodge()) {
      await inside({ isamu: { ...I, x: 270, pose: 'wary' }, gab: { ...G, x: 700, pose: 'wary' } });
      await cue({ sound: 'steps', tell: '“이 칸은 비었다!” 트럭이 멀어지고 바퀴가 다시 구르기 시작했다. 둘 다 한참 동안 숨을 내쉬지 못했다.' });
    } else {
      hurt(); run.flags.alarm = true;
      await inside({ isamu: { ...I, x: 200, pose: 'choke', face: 'startled' }, guard: { x: 820, pose: 'point', dir: -1, from: 'right', z: 180, face: '', item: null }, gab: { ...G, x: 460, dir: 1, pose: 'wary' } });
      await cue({ sound: 'crash', shake: true, flash: true, say: [['guard', '어이,\n거기 서!', 'shout']] });
      await cue({ sound: 'steps', gab: { x: 590, pose: 'push', face: 'shout' }, hit: 420, then: { guard: { x: 1400, pose: 'fly', pace: 900 } }, sound2: 'slap', shake: true, alert: 15, tell: '가브리엘이 군인을 문밖으로 밀어냈다. 때마침 열차가 움직였다. 하지만 이제 우리가 어디 있는지 모두가 안다.' });
    }
    return 'd5';
  },
  // 어디서 뛰어내릴까
  async d5() {
    keep('d5');
    await inside({ isamu: { ...I, x: 260, pose: 'stand' }, gab: { ...G, x: 640, pose: 'stand', dir: 1, face: '' } }, {}, 'dusk');
    await cue({ gab: { x: 760, pose: 'push' }, hit: 1200, then: { gab: { pose: 'offer', dir: -1, x: 740 } }, tell: `가브리엘이 문을 조금 열었다. “언제 뛸지는 네가 정해. 난 네 뒤를 따라 뛸 테니까.”${run.flags.alarm ? ' 뒤에서 추격하는 차의 불빛이 보인다. 오래 고민할 수 없다.' : ''}` });
    const spot = await leap();
    run.flags.spot = spot;
    if (spot === 'exit') {
      await scene('tunnel', { light: 'day', isamu: { ...I, x: 420, pose: 'land', from: 'left' }, cards: { reeds: { x: 720, y: 1060, k: 0.9, z: 230 } } });
      await cue({ sound: 'swish', hit: 400, sound2: 'thud', shake: true, tell: '터널을 빠져나오는 순간, 햇빛 속으로 몸을 던졌다.' });
      await cue({ sound: 'thud', isamu: { pose: 'down', face: 'smile' }, gab: { x: 180, pose: 'trip', dir: 1, from: 'left', z: 150 }, tell: '풀숲이 몸을 받아 주었다. 긁힌 데 하나 없다. 뒤이어 가브리엘이 투덜대며 굴러 내려왔다.' });
      await cue({ sound: 'steps', isamu: { x: 640, pose: 'wary', face: '', pace: 200 }, gab: { x: 350, pose: 'wary', pace: 200 }, tell: '나는 국경을 향해 걷기 시작했다.' });
    } else if (spot === 'junction') {
      hurt();
      await scene('junction', { light: 'dusk', isamu: { ...I, x: 460, pose: 'leap', lift: 260 }, cards: { boxcar: { x: 200, y: 930, k: 0.8, z: 20 } } });
      await cue({ sound: 'swish', flash: true, tell: '나는 교외 분기점에서 뛰어내렸지만…' });
      await cue({ sound: 'crash', shake: true, isamu: { pose: 'down', face: 'hurt', fast: true }, cards: { boxcar: { x: 1700, speed: 1.2 } }, say: [['isamu', '악!', 'shout']] });
      await cue({ isamu: { pose: 'slump' }, say: [['isamu', '으으,\n으...']], tell: '뛰어내린 장소가 부적절했다.' });
      await cue({ sound: 'steps', isamu: { pose: 'sad', x: 420, item: 'stick' }, gab: { x: 560, pose: 'hold', dir: 1, from: 'right', z: 150 }, say: [['isamu', '아무래도 다리를 삔 것 같다.\n막대를 짚고 걷는 수밖에 없다.']], tell: '터널은 아직 멀리 있다. 가브리엘의 어깨에 기대어 캄캄한 굴을 걸어서 지났다.' });
      run.flags.late = true;
    } else if (spot === 'dark') {
      hurt();
      await scene('tunnel', { light: 'night', isamu: { ...I, x: 330, pose: 'fly', lift: 140, face: 'hurt' } });
      await cue({ sound: 'crash', shake: true, flash: true, isamu: { pose: 'down' }, tell: '어깨가 벽에 부딪혔다. 어둠 속에서 위아래를 알 수 없었다.' });
      await cue({ sound: 'steps', light: 'day', isamu: { pose: 'sad', x: 620, pace: 160 }, gab: { x: 380, pose: 'wary', dir: 1, from: 'left', z: 150 }, tell: '비틀거리며 굴을 빠져나왔다. 조금만 더 기다렸다면 풀숲이었다.' });
    } else {
      await inside({ isamu: { ...I, x: 190, pose: 'slump' }, gab: { ...G, x: 820, pose: 'slump' } }, {}, 'day');
      await cue({ say: [['isamu', '망설이는 사이 까무룩 잠이 들었다.']] });
      await cue({ sound: 'crash', shake: true, isamu: { pose: 'floor', face: 'startled' }, say: [['isamu', '아차, 너무 잤어!', 'shout']] });
      await scene('junction', { light: 'day', isamu: { ...I, x: 560, pose: 'run', from: 'left', pace: 400, face: 'startled' }, gab: { ...G, x: 800, pose: 'run', dir: 1, from: 'left', pace: 560 }, guard: { x: 130, pose: 'run', dir: 1, from: 'left', pace: 300, z: 120, item: 'baton' } });
      await cue({ sound: 'siren', alert: 20, say: [['guard', '어이,\n거기 서!', 'shout']] });
      await cue({ sound: 'steps', shake: true, isamu: { x: 1300, pace: 360 }, gab: { x: 1400, pace: 400 }, tell: '종점까지 와 버렸다. 바로 궁지에 몰려 버렸다.' });
      hurt(); run.flags.late = true;
      await scene('hills', { light: 'day', isamu: { ...I, x: 330, pose: 'wary' }, gab: { ...G, x: 620, pose: 'wary', dir: 1 }, cards: { truck: { x: 760, y: 860, k: 0.6, z: 10 } } });
      await cue({ say: [['isamu', '이쪽으론 못\n가겠는걸.']], tell: '큰길은 막혔다. 철조망에 팔을 긁히며 산길로 한나절을 되돌아 걸었다.' });
    }
    return 'd6';
  },
  async d6() {
    keep('d6');
    const { late, early, alice, doll, asked } = run.flags;
    await scene('station', { light: 'day', alice: { x: 620, pose: 'stand', dir: -1, z: 160, face: late ? '' : 'startled', item: null }, cards: late ? { coffee: { x: 770, y: 1030, k: 0.8, z: 190 } } : early ? { bag: { x: 770, y: 1020, k: 0.9, z: 170 } } : {} });
    await cue({ sound: 'swish', isamu: { ...I, x: 220, from: 'left', pace: 260, pose: 'wary' }, ...(late || early ? {} : { hit: 900, then: { alice: { pose: 'gasp' } } }), tell: late
      ? '해가 높이 떴다. 앨리스는 아직 거기 있었다. “해가 질 때까지는 기다리려고 했어요.” 발밑에 다 식은 커피가 두 잔 놓여 있다.'
      : early ? '아직 이슬이 마르지 않았다. 앨리스는 막 도착해 가방을 내려놓던 참이었다.' : '풀이 무성한 승강장에 앨리스가 서 있었다. 나를 보고 두 손으로 입을 가렸다.' });
    await station({ alice: { x: 520, pose: 'offer', dir: -1, z: 170, face: alice ? '' : 'startled', item: alice ? 'report' : null } });
    await cue({ sound: 'swish', tell: alice
      ? '“승객 명단을 겨우 구했어요. 아버님 이름 옆에만 탑승 표시가 없어요.” 가브리엘의 말이 맞았다.'
      : `가브리엘의 이야기를 듣고 앨리스의 얼굴이 하얘졌다. “${asked === 'father' ? '그래서 명단을 숨긴 거군요.' : '그래서 다이애나가 장례를 그렇게 서둘렀군요.'}”` });
    if (doll) await cue({ sound: 'beat', isamu: { pose: 'offer' }, alice: { pose: 'hold', item: null, face: '' }, show: 'claysole', tell: '흙인형 속에서 나던 소리와 발바닥의 8을 이야기했다. 앨리스가 안경을 고쳐 썼다. “아버님이 새긴 거예요. 누군가 읽어 주기를 바라면서.”' });
    await cue({ isamu: { pose: 'offer', face: '' }, alice: { x: 470, pose: 'offer', item: 'passport', face: '' }, hit: 1300, then: { alice: { pose: 'stand', item: null }, isamu: { pose: 'hold', item: 'passport' } }, sound2: 'swish', tell: '“새 여권이에요. 저 산만 넘으면 국경이고, 지키는 사람이 바뀌는 오늘 저녁뿐이에요.” 앨리스가 내 손에 작은 수첩을 쥐여 주었다.' });
    return 'd7';
  },
  // 한가운데 선택
  async d7() {
    keep('d7');
    await scene('border', { light: 'dusk', isamu: { ...I, x: 480, pose: 'stand', dir: 1 }, cards: { marker: { x: 800, y: 950, k: 0.8, z: 60 } } });
    await cue({ sound: 'beat', isamu: { item: 'passport', pose: 'hold' }, say: [['isamu', '넘으면\n나는 자유다.'], ['isamu', '하지만\n아버지는\n섬에 있다.']] });
    const pick = await ask({ text: '저 산을 넘으면 다시는 돌아오지 못한다. 이름도, 아버지도 여기 두고 가야 한다.', names: ['국경을 넘는다', '섬으로 돌아간다'], calmly: true });
    return pick ? 'd8' : 'd7end';
  },
  async d8() {
    keep('d8');
    const { hidden } = run.flags;
    await station({ isamu: { ...I, x: 190, pose: 'offer' }, gab: { ...G, x: 660, pose: 'offer', z: 180 }, alice: { x: 890, pose: 'stand', dir: -1, z: 90, face: '', item: null } }, { map: { x: 425, y: 830, k: 0.9, z: 185 } }, 'dusk');
    await cue({ sound: 'thud', tell: '“사흘에 한 번, 해안에서 세탁선이 섬으로 가. 자루는 아무도 열어 보지 않지. 냄새가 지독하거든.” 가브리엘이 지도의 바다를 짚었다.' });
    await station({ isamu: { ...I, x: 300 }, gab: { ...G, x: 640, pose: 'cross', z: 180 }, alice: { x: 870, pose: 'stand', dir: -1, z: 100, face: '', item: null } }, {}, 'dusk');
    await cue({ say: [['isamu', '둘이면\n눈에 띄어.']], tell: hidden
      ? '그가 잠깐 뜸을 들였다. “소장 책상에서 네 이름이 적힌 보고서를 봤어. 언젠가 네 입으로 말해 주면 좋겠군.” 그래도 그는 떠나지 않았다.'
      : '“하지만 네가 가자고 하면 간다. 그날 비행기 문을 닫은 건 나니까.”' });
    const pick = await ask({ text: '앨리스도 혼자서는 위험하다. 가브리엘에게 뭐라고 할까?', names: ['앨리스를 지켜 달라고 한다', '함께 가자고 한다'], calmly: true });
    route(pick ? 'pair' : 'alone');
    run.flags.pair = pick === 1; run.ally = pick === 1;
    if (pick) await cue({ sound: 'beat', gab: { x: 530, pose: 'touch', face: 'smile' }, isamu: { face: 'smile' }, hit: 400, sound2: 'slap', tell: '가브리엘이 내 어깨를 쳤다. “그 말을 기다렸어, 형제.” 앨리스는 혼자 미술관으로 돌아가 다이애나를 지켜보기로 했다.' });
    else await cue({ gab: { x: 610, pose: 'stand' }, alice: { x: 890 }, tell: '“반드시 데리고 나와.” 가브리엘은 앨리스와 함께 남기로 했다. 바깥에서 배를 구해 줄 사람이 생긴 셈이다.' });
    await scene('coast', { light: 'night', beam: true, isamu: { ...I, x: pick ? 480 : 380, pose: 'wary' }, ...(pick ? { gab: { ...G, x: 240, pose: 'wary', dir: 1 } } : {}) });
    await cue({ sound: 'swish', tell: '이틀 뒤 밤, 해안. 멀리 등대 불빛이 섬의 절벽을 훑고 지나간다.' });
    await scene('coast', { light: 'night', isamu: { ...I, x: 500, pose: 'slump', lift: 40, z: 90 }, cards: { sacks: { x: 330, y: 1040, k: 1.15, z: 200 }, sacks_2: { x: 720, y: 1060, k: 1.2, z: 230 } } });
    await cue({ sound: 'thunder', tell: `세탁 자루 사이에 몸을 묻었다.${pick ? ' 옆 자루 속에서 가브리엘이 낮게 기침했다.' : ''} 모두가 빠져나오려는 섬으로, 나는 내 발로 들어간다.` });
    return ending();
  },
  // 엔딩 4
  async d7end() {
    route('cross');
    await scene('border', { light: 'dusk', alice: { x: 680, pose: 'wary', dir: 1, z: 130, from: 'left', pace: 260, face: '', item: null }, isamu: { ...I, x: 440, pose: 'wary', from: 'left', pace: 230 }, gab: { ...G, x: 200, pose: 'wary', dir: 1, from: 'left', pace: 200 }, cards: { marker: { x: 860, y: 960, k: 0.8, z: 60 } } });
    await cue({ sound: 'steps', tell: '아무도 말하지 않았다. 앨리스가 앞서 걷고 가브리엘이 뒤를 지켰다. 국경 표지석은 생각보다 작았다.' });
    await scene('border', { light: 'dusk', isamu: { ...I, x: 560, pose: 'sad', dir: -1 }, cards: { marker: { x: 300, y: 960, k: 0.8, z: 60 } } });
    await cue({ sound: 'swish', tell: '돌아보니 수평선 끝에 검은 점 하나가 떠 있었다. 섬이다. 나는 끝내 소리 내어 부르지 못했다.' });
    await wait(300);
    await scene('dig', { light: 'day', isamu: { ...I, x: 300, wear: 'tee', pose: 'give' }, cards: { tablet: { x: 620, y: 990, k: 0.9, z: 150 } } });
    await cue({ sound: 'swish', tell: '몇 해가 흘렀다. 다른 이름으로 밀림의 유적을 파며 산다. 어느 아침, 붓끝에서 돌 하나가 드러났다. 막대 하나에 점 셋.' });
    await cue({ sound: 'beat', light: 'dusk', show: 'tablet', isamu: { pose: 'floor' }, tell: '아버지가 가장 좋아하던 숫자. 손이 멈췄다. 누군가 지금도 어느 벽을 두드리며, 이 숫자를 세고 있을까.' });
    tone({ len: 1.6, vol: 0.16, from: 196, type: 'triangle' });
    return finale(4, [['가브리엘', '국경 너머에서 비행기를 고친다'], ['앨리스', '해마다 여름이면 편지를 보낸다'], ['아버지', '섬에 남았다']], '자유를 얻었다. 하지만 이야기는 아직 섬에 남아 있다. 마지막 갈림길로 돌아가면 다른 길을 고를 수 있다.');
  },
};

const SPOT = { exit: '터널을 나오자마자', junction: '갈라지는 선로에서', dark: '어두운 터널 안에서', yard: '종점까지 타고 갔다' };
const BOND = ['서먹하다', '이름을 아는 사이', '믿을 만한 사이', '형제'];
/** 4B장을 마친 화면 */
function ending() {
  const { spot, runway, pair } = run.flags;
  return report('돌아가는 길', [
    ['뛰어내린 곳', SPOT[spot]],
    ['가브리엘', `${BOND[trust()]}. ${pair ? '함께 섬으로 간다' : '앨리스 곁에 남았다'}`],
    ['알게 된 것', runway ? '아버지가 끌려갈 때 긴 생머리 여자가 있었다' : '가브리엘도 진실을 말하려다 누명을 썼다'],
  ], ['다음 장: 지옥섬.'],
  Object.keys(ROUTES), ['confess'], onward(5, 'f1'), ['1장부터 다시', () => startFresh('c1')]);
}
