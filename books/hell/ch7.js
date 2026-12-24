// 7장 「바다」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch7.js와 같다.
import { run, rain, alertBy, hurt, onward, ask, keep, report, finale, route } from '../../engine/core.js';
import { scene, cue } from '../../engine/stage.js';
import { sail } from './games.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu priest officer tee suit dad gab alice cort soldier soldierS raft raftS chaser rock fin drum can ship uniform fishnews net rack calendar bag ledger news cart hug rocks sea beach village street lounge cabin station reeds';

const ROUTES = { kept: '장부를 지켰다', thrown: '장부를 바다에 던졌다', bare: '처음부터 빈손이었다' };
const crew = () => 1 + !run.flags.left + !!run.flags.pair;
const I = { x: 300, pose: 'stand', dir: 1, z: 190, face: '', item: null, lift: 0 }, D = { x: 640, pose: 'sad', dir: -1, z: 160, face: '', item: null, lift: 0 }, G = { x: 830, pose: 'stand', dir: -1, z: 130, face: '', item: null, lift: 0 };
const with1 = (o = {}) => ({ isamu: { ...I, ...o.isamu }, ...(run.flags.left ? {} : { dad: { ...D, ...o.dad } }), ...(run.flags.pair ? { gab: { ...G, ...o.gab } } : {}) });
/* 물에 뜬 뗏목: 사람은 작게, 뗏목 위에 앉는다 */
const afloat = (o = {}, cards = {}) => scene('sea', { light: 'night', ...with1({ isamu: { x: crew() === 1 ? 480 : 340, pose: crew() === 1 ? 'give' : 'floor', size: 0.4, lift: 215, z: 150 }, dad: { x: 760, pose: 'floor', size: 0.4, lift: 215, z: 140 }, gab: { x: run.flags.left ? 720 : 610, pose: 'floor', dir: -1, size: 0.4, lift: 235, z: 120 } }), ...o, cards: { [run.flags.drum === false ? 'raftS' : 'raft']: { x: 530, y: 1000, k: 1.35, z: 180 }, ...cards } });
const uniform = () => (run.flags.uniform ? 'officer' : 'suit');

export const scenes = {
  async h1() {
    keep('h1'); rain(false);
    const { uniform, harbor, left } = run.flags;
    await scene('rocks', { light: 'night', ...with1({ isamu: { x: 560, pose: 'run', from: 'left', pace: 380 }, dad: { x: 340, dir: 1, pose: 'run', from: 'left', pace: 300 }, gab: { x: 130, dir: 1, pose: 'run', from: 'left', pace: 260 } }) });
    await cue({ sound: 'steps', tell: uniform
      ? '배는 떠나지 못했다. 비상벨에 놀란 선장이 닻을 다시 내린 것이다. 우리는 갑판에서 뛰어내려 바위 해안으로 달렸다.'
      : `담 밖은 바위투성이 해안이다. 뒤에서 개 짖는 소리가 들린다.${left ? ' 돌아보지 않으려고 이를 악물었다.' : ''}` });
    await cue({ sound: 'thunder', isamu: { pose: 'wary' }, tell: '항구다. 본토까지 2킬로미터.' });
    if (!uniform) {
      const go = await ask({ text: `항구 끝에 오두막 창고가 보인다. ${harbor ? '군복을 숨겨 둔 곳이다. ' : '무엇이 있을지는 모른다. '}들르면 그만큼 추격이 가까워진다.`, names: ['창고에 들른다', '바로 물가로 간다'], late: 1 });
      if (go === 0) {
        run.flags.uniform = true; alertBy(harbor ? 8 : 20);
        await scene('rocks', { light: 'night', isamu: { ...I, x: 560, pose: 'offer', item: 'uniform' } });
        await cue({ sound: 'keys', show: ['uniform', '장교 군복'], tell: harbor ? '문 뒤의 바구니를 들추자 군복이 그대로 있었다.' : '캄캄한 선반을 한참 더듬었다. 세탁소로 갈 장교 군복이 걸려 있었다.' });
        await cue({ sound: 'steps', beam: true, isamu: { x: 380, dir: -1, pose: 'hold' }, hit: 1100, then: { isamu: { item: null, pose: 'wary' } }, tell: '군복을 기름종이에 싸서 등에 묶었다. 불빛이 부두 끝에서 흔들린다.' });
      }
    }
    return 'h2';
  },
  async h2() {
    keep('h2');
    const n = crew();
    await scene('rocks', { light: 'night', ...with1({ isamu: { x: 260 }, dad: { x: 480, dir: 1, z: 110 }, gab: { x: 120, dir: 1, z: 90 } }), cards: { drum: { x: 700, y: 1000, k: 0.95, z: 150 }, can_1: { x: 850, y: 1020, k: 0.6, z: 190 }, can_2: { x: 920, y: 1010, k: 0.6, z: 180 } } });
    const pickOne = await ask({ text: `무엇을 엮어 뗏목을 만들까? 탈 사람은 ${['', '나 하나', '둘', '셋'][n]}이다.`, names: ['드럼통: 튼튼하지만 둔하다', '세제통: 가볍지만 약하다'], late: 0 });
    run.flags.drum = pickOne === 0;
    if (pickOne) await cue({ sound: 'keys', isamu: { x: 330, pose: 'give' }, cards: { drum: null, can_1: null, can_2: null, raftS: { x: 670, y: 1020, k: 1.4, z: 200 } }, tell: '빈 세제통을 그물로 묶었다. 물에 띄우자 나뭇잎처럼 가볍게 돌았다.' });
    else await cue({ sound: 'thud', isamu: { x: 330, pose: 'grab' }, cards: { drum: null, can_1: null, can_2: null, raft: { x: 670, y: 1020, k: 1.4, z: 200 } }, tell: '드럼통 셋을 밧줄로 묶고 문짝을 얹었다. 어른 셋이 타도 가라앉지 않는다고 했다.' });
    await afloat();
    await cue({ sound: 'thunder', tell: n === 1 ? '혼자다. 노를 저을 때마다 벽 두드리던 소리가 귓가에 맴돌았다.' : `파도가 뗏목을 들었다 놓았다. ${run.flags.pair ? '가브리엘이 이를 드러내고 웃었다. “비행기보다는 낫군!”' : '아버지가 밧줄을 손목에 감았다. “내 걱정 말고 앞을 봐라.”'}` });
    rain(true);
    keep('h2sea');
    return 'h2sea';
  },
  async h2sea() {
    rain(true);
    const hits = await sail(false), limit = run.flags.drum ? 3 : 2;
    if (hits >= limit) {
      hurt();
      await afloat({ isamu: { ...I, x: 420, pose: 'reach', size: 0.4, lift: 90, z: 210, face: 'hurt' } });
      await cue({ sound: 'crash', shake: true, flash: true, cards: { [run.flags.drum ? 'drum' : 'can']: { x: 760, y: 1020, k: 0.5, z: 200, up: 1, rot: 0.6, speed: 0.6, to: { x: 1150, rot: 2.4 } } }, tell: '통 하나가 떨어져 나갔다. 나는 물에 뛰어들어 남은 통을 몸으로 묶었다. 무언가 차가운 것이 다리를 스쳤다.' });
    } else {
      await afloat();
      await cue({ sound: 'swish', tell: '섬의 불빛이 주먹만 해졌다. 절반은 왔다. 그때 뒤에서 엔진 소리가 들렸다.' });
    }
    return 'h3';
  },
  async h3() {
    keep('h3'); rain(true);
    const { book, left } = run.flags;
    await scene('sea', { light: 'night', cort: { x: 500, pose: 'point', dir: -1, z: 90, size: 0.42, lift: 250, face: 'shout', item: null }, cards: { chaser: { x: 500, y: 1010, k: 1.45, z: 130 } } });
    await cue({ sound: 'siren', shake: true, flash: true, beam: 500, tell: book
      ? '순시선이다. 뱃머리에 코르테로가 서 있다. “장부를 내놔라! 그것만 주면 너희는 못 본 걸로 하지!”'
      : '순시선이다. 뱃머리에 코르테로가 서 있다. “살아서는 못 건넌다, 호머!”' });
    if (book) {
      await afloat({ isamu: { ...I, x: 340, pose: 'eat', size: 0.4, lift: 215, z: 150, item: 'ledger' } });
      const go = await ask({ text: `저 배에 받히면 모두 가라앉는다. 장부는 다이애나를 무너뜨릴 가장 확실한 증거다.${left ? '' : ' 아버지는 아무 말 없이 나를 보고 있다.'}`, names: ['장부를 던진다', '바위 사이로 달아난다'], late: 1 });
      if (go === 0) {
        run.flags.book = false; run.flags.thrown = true; route('thrown');
        await cue({ sound: 'beat', isamu: { pose: 'toss', fast: true, lift: 215 }, hit: 350, then: { isamu: { item: null }, cards: { ledger: { x: 470, y: 520, k: 0.5, z: 230, up: 1, to: { x: 1080, y: 900, rot: 4 }, speed: 1.6 } } }, sound2: 'swish', tell: '나는 장부를 있는 힘껏 던졌다. 불빛이 그쪽으로 돌아갔다. 코르테로는 물에 뛰어들 듯 몸을 내밀었다. 우리는 어둠 속으로 미끄러졌다.' });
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
      await scene('beach', { light: 'night', isamu: { ...I, x: 460, pose: 'wobble', lift: -90, face: 'hurt' }, cards: { drum: { x: 760, y: 1010, k: 0.8, z: 120, rot: 0.5 } } });
      await cue({ sound: 'crash', shake: true, flash: true, tell: `뗏목이 부서졌다. 하지만 발이 바닥에 닿았다. 코르테로의 배도 암초에 걸려 멈춰 섰다. ${book ? '장부는 기름종이 덕에 가장자리만 젖었다.' : '욕설이 파도에 묻혔다.'}`, clue: book ? 'book' : '' });
    } else {
      await scene('sea', { light: 'night', cort: { x: 540, pose: 'choke', dir: -1, z: 90, size: 0.4, lift: 240, face: 'shout', item: null }, cards: { chaser: { x: 520, y: 990, k: 1.35, z: 130, rot: -0.12 }, rock: { x: 330, y: 1030, k: 1.2, z: 190 } } });
      await cue({ sound: 'crash', shake: true, tell: `쿵. 순시선이 암초에 올라탔다. 코르테로의 욕설이 파도에 묻혔다.${book ? ' 장부는 젖지 않았다.' : ''}`, clue: book ? 'book' : '' });
    }
    return 'h4';
  },
  async h4() {
    keep('h4'); rain(false);
    const { thrown, left, pair } = run.flags;
    await scene('beach', { light: 'dusk', ...with1({ isamu: { x: crew() === 1 ? 330 : 170, pose: crew() === 1 ? 'slump' : 'floor', face: crew() === 1 ? '' : 'smile' }, dad: { x: 610, pose: 'floor', face: 'smile' }, gab: { x: 890, pose: 'floor', face: 'smile' } }) });
    if (crew() === 1) await cue({ sound: 'swish', tell: '바다를 건넜다. 나 혼자서.' });
    else await cue({ sound: 'swish', tell: '바다를 건넜다. 살아서, 함께.' });
    if (thrown && !left) {
      await cue({ sound: 'beat', dad: { pose: 'give' }, isamu: { face: '' }, tell: `증거는 이제 없다. 젖은 모래 위에 누워 아버지가 말했다. “종이는 또 만들면 된다. 너는 못 만들어.”${pair ? ' 가브리엘이 하늘을 보고 웃었다.' : ''}` });
      const go = await ask({ text: '장부 없이 다이애나와 맞설 수 있을까? 이대로 이름을 바꾸고 사라질 수도 있다.', names: ['조용히 살기로 한다', '그래도 미술관으로 간다'], calmly: true });
      if (go === 0) return 'h4end';
    }
    return 'h5';
  },
  // 엔딩 3
  async h4end() {
    const { pair } = run.flags;
    await scene('village', { light: 'day', isamu: { ...I, x: 190, wear: 'tee', pose: 'give', face: 'smile' }, dad: { ...D, x: 690, pose: 'floor', dir: 1 }, cards: { net: { x: 420, y: 1040, k: 1.1, z: 230 } } });
    await cue({ sound: 'swish', tell: '남쪽의 작은 어촌. 아무도 우리의 옛 이름을 모른다. 나는 그물을 깁고, 아버지는 날마다 바다를 본다.' });
    await scene('village', { light: 'dusk', isamu: { ...I, x: 170, wear: 'tee', face: 'smile' }, dad: { ...D, x: 520, pose: 'offer', face: 'smile', item: 'news' }, ...(pair ? { gab: { ...G, x: 790, pose: 'cross', face: 'smile' } } : { alice: { ...G, x: 790, face: 'smile' } }) });
    await cue({ sound: 'swish', tell: `${pair ? '저녁이면 가브리엘이 고친 배에서 엔진 소리가 난다.' : '여름이면 안경 쓴 손님이 가방을 들고 찾아온다. 앨리스다.'} 신문에는 다이애나의 미술관이 상을 받았다는 기사가 실렸다.` });
    await cue({ sound: 'swish', dad: { item: null }, show: 'fishnews', tell: '아버지는 신문지로 생선을 쌌다.' });
    await cue({ sound: 'win', light: 'day', dad: { item: null, pose: 'stand', dir: 1 }, tell: '바다가 가져간 것과 돌려준 것을 헤아려 본다. 나는 이 셈이 마음에 든다.' });
    return finale(3, [['아버지', '날마다 바다를 본다'], [pair ? '가브리엘' : '앨리스', pair ? '배를 고친다' : '여름마다 온다'], ['장부', '바다 밑에 있다']], '모두 살았다. 다만 다이애나도 그대로다. 마지막 갈림길로 돌아가면 다른 길을 고를 수 있다.');
  },
  // 비상선
  async h5() {
    keep('h5');
    let priest = false;
    if (!run.flags.uniform) {
      await scene('street', { light: 'dusk', isamu: { ...I, x: 280, pose: 'wary', from: 'left', pace: 260 }, cards: { rack: { x: 700, y: 985, k: 0.95, z: 60 } } });
      await cue({ sound: 'steps', tell: '동트기 전의 마을. 문이 열린 세탁소가 있다. 옷걸이에 옷 두 벌.' });
      await cue({ sound: 'beat', show: 'calendar', tell: '벽에는 성 베드로 성당의 달력이 걸려 있다. “새벽 미사 여섯 시”.' });
      priest = (await ask({ text: '죄수복을 벗어야 한다.', names: ['사제의 옷', '장교의 옷'], late: 1 })) === 0;
    }
    if (priest) {
      await scene('street', { light: 'day', isamu: { ...I, x: 330, wear: 'priest', from: 'left', pace: 220 } });
      await cue({ sound: 'swish', tell: '검은 옷이 몸에 꼭 맞았다. 큰길에는 이미 비상선이 쳐져 있다.' });
      await scene('street', { light: 'day', isamu: { ...I, x: 250, wear: 'priest' }, cards: { soldier: { x: 730, y: 1010, k: 1, z: 150 } } });
      await cue({ sound: 'keys', say: [['soldier', '거기 서!', 'shout'], ['soldier', '어딜 가는 거냐?']] });
      await cue({ isamu: { pose: 'hold' }, say: [['soldier', '못 보던\n얼굴인데.'], ['isamu', '성당으로\n돌아가는\n길이오.']] });
      const right = await ask({ text: '“그 성당 새벽 미사가 몇 시요?” 군인이 물었다.', names: ['다섯 시', '여섯 시', '일곱 시'], late: 0 });
      if (right === 1) {
        await cue({ sound: 'beat', cards: { soldier: null, soldierS: { x: 760, y: 1010, k: 1, z: 140 } }, isamu: { x: 480, pose: 'wary', pace: 110 }, tell: '나는 성호를 그었다. “늦으시겠습니다, 신부님.” 군인이 총을 내렸다. 나는 천천히 걸었다. 뛰지 않으려고 온 힘을 다했다.' });
      } else { hurt(); await cue({ sound: 'beat', hit: 350, then: { isamu: { x: 520, pose: 'push', face: 'shout' }, cards: { soldier: { x: 860, rot: 0.5 } } }, sound2: 'crash', shake: true, flash: true, alert: 20, tell: '총구가 올라왔다. 나는 군인을 밀치고 골목으로 뛰었다. 담 세 개를 넘고서야 발소리가 멎었다.' }); }
    } else {
      await scene('street', { light: 'day', isamu: { ...I, x: 330, wear: 'officer', from: 'left', pace: 220 } });
      await cue({ sound: 'swish', tell: '단추를 끝까지 채우고 모자를 눌러썼다. 큰길에는 이미 비상선이 쳐져 있다.' });
      await scene('street', { light: 'day', isamu: { ...I, x: 270, wear: 'officer', pose: 'wary' }, cards: { soldierS: { x: 740, y: 1010, k: 1, z: 150 } } });
      await cue({ sound: 'steps', sound2: 'swish', hit: 400, isamu: { x: 330, pace: 90 }, tell: '군인이 차렷하고 경례를 했다. 나는 걸음을 늦추지 않았다.' });
      await cue({ isamu: { pose: 'point' }, say: [['isamu', '확실하게\n감시하도록.'], ['soldierS', '아, 예.\n중위님.']] });
    }
    return 'h6';
  },
  async h6() {
    const { watched, proof, pair, left, spot } = run.flags, wear = uniform();
    await scene('station', { light: 'day', isamu: { ...I, x: 270, wear, pose: 'wary', from: 'left', pace: 230 }, cards: crew() > 1 ? { cart: { x: 690, y: 1010, k: 1, z: 100 } } : {} });
    await cue({ sound: 'swish', tell: crew() === 1 ? '역 앞이다. 혼자 걷는 길이 이렇게 길 줄 몰랐다.' : `역 앞이다. ${[pair && '가브리엘', !left && '아버지'].filter(Boolean).join('과 ')}${left ? '은' : '는'} 짐수레의 짚더미 속에 누워 있다.` });
    await scene('lounge', { light: 'day', alice: { x: 660, pose: 'chairsad', dir: -1, z: 120, face: '', item: proof ? 'bag' : null } });
    await cue({ tell: watched ? '긴 의자에 낯익은 사람이 앉아 있다. 추방당한 앨리스가 다른 이름의 여권으로 돌아와 있었다.' : proof ? '긴 의자에 앨리스가 앉아 있다. 무릎 위에 장부 사본이 든 가방을 꼭 안고 있다.' : spot ? '긴 의자에 앨리스가 앉아 있다. 사흘마다 배가 들어오는 날이면 여기 나와 기다렸다고 했다.' : '긴 의자에 앨리스가 앉아 있다. 탈옥 소식을 듣고 첫차로 달려왔다고 했다.' });
    await cue({ sound: 'steps', isamu: { ...I, x: 270, wear, from: 'left', pose: 'offer', face: 'smile' }, alice: { x: 520, pose: 'offer', face: 'smile', item: null }, hit: 600, sound2: 'win', tell: '둘 다 한참 동안 말을 하지 못했다.' });
    await scene('cabin', { light: 'dusk', isamu: { ...I, x: 250, wear, pose: 'chair' }, alice: { x: 720, pose: 'chair', dir: -1, z: 170, face: '', item: 'news' } });
    await cue({ sound: 'swish', tell: '열차가 움직이자 앨리스가 신문을 펼쳤다. “오늘 밤 미술관에서 경매가 열려요. 다이애나가 소장품을 모두 팔고 떠나려는 거예요.”' });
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
