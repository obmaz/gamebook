// 8장 「호머 미술관」과 엔딩, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch8.js와 같다.
import { run, rain, alertBy, ask, keep, finale } from './play-engine.js';
import { scene, cue } from './paper-stage.js';
import { ripLie } from './paper-games.js';
import { luis } from './paper-ch5.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu officer suit guard alice dad gab dianaG dianaX dianaB bouncer guests podium feast freed dadalice clayopen clay phone deed gavel blackcar photo sealed register ledgeropen bag key8 table woodchair chair desk mfront study auction dining kitchen freegate hall isle sea ship';

const I = { x: 300, pose: 'stand', dir: 1, z: 190, face: '', item: null, wear: 'officer' };

/* ---------- 거짓말 무너뜨리기 ---------- */
const LIES = [
  { text: '“제 남편은 비행기 사고로 세상을 떠났습니다. 여러분도 아시지요.”', by: { confess: '정비사가 직접 문을 닫았다. 그 비행기는 비어 있었다!', father: '아버지는 살아 있다. 지옥섬 8호실에서 내가 만났다!', ledger: '병동 장부에 적혀 있다. 이름 없는 남자, 섬으로 이송!' } },
  { text: '“저 청년은 유물을 훔친 밀수범이에요. 저는 신문을 보고서야 알았답니다.”', by: { lady: '형사들은 처음부터 “그 부인”의 지시라고 했다!', envelope: '노점상이 받은 돈봉투에 이 미술관의 문장이 있었다!', photo: '살인청부업자가 내 사진을 갖고 있었다. 누가 건넸지?' } },
  { text: '“지옥섬이라니, 저는 그런 곳을 들어 본 적도 없어요.”', by: { call: '소장이 전화로 보고했다. “아들도 곧 섬으로 보냅니다, 부인.”', ledger: '미술관의 돈으로 사람을 섬에 보낸 기록이 있다!', luis: '섬의 간수 루이스가 모두 적어 두었다. 매달 누가 돈을 보냈는지!' } },
  { text: '“오늘 밤의 유물은 모두 정당하게 사들인 것입니다.”', by: { book: '장부에 배와 날짜와 액수가 있다. 줄마다 당신의 서명이 있다!', copy: '앨리스가 베낀 장부에 판 사람도 산 사람도 없는 유물이 서른 점이다!' } },
];
/** 카드에 적는 짧은 이름 */
const CARD = {
  lady: '형사가 말한 “그 부인”', envelope: '문장이 찍힌 돈봉투', photo: '청부업자의 사진', ledger: '병동 장부', call: '소장의 통화',
  confess: '가브리엘의 고백', father: '아버지의 증언', book: '흙인형 속 장부', copy: '앨리스의 장부 사본', luis: '루이스의 증언',
};
/** 거짓말을 깨뜨릴 때 크게 내미는 증거 */
const PROOF = { envelope: ['sealed', '호머 미술관의 문장'], photo: 'photo', ledger: ['register', '이송 장부'], book: ['ledgeropen', '다이애나의 장부'], copy: ['bag', '장부 사본'] };
/* 경매장: 단상의 다이애나와 객석 */
const hall = (o = {}, who = 'dianaG', cards = {}, light = 'lamp') => scene('auction', { light, ...o, cards: { [who]: { x: 700, y: 930, k: 0.86, z: 30 }, podium: { x: 700, y: 980, k: 0.75, z: 80 }, guests: { x: 480, y: 1120, k: 1.1, z: 260 }, ...cards } });
/** 거짓말마다 단서를 하나씩 내민다. 무너뜨린 거짓말의 수를 돌려준다. */
async function duel(patience) {
  const cards = [...run.clues, ...(run.flags.proof ? ['copy'] : []), ...(luis() >= 2 ? ['luis'] : [])], used = new Set(); let broken = 0;
  for (const [n, lie] of LIES.entries()) {
    await hall({ isamu: { ...I, x: 190, pose: 'point' } }, 'dianaG', {}, n < 2 ? 'lamp' : 'dusk');
    const got = await ripLie(lie, cards.map((id) => [id, CARD[id]]), used, patience); patience = got.patience;
    if (got.out) break;
    if (got.by) { const proof = PROOF[Object.keys(lie.by).find((id) => lie.by[id] === got.by)]; broken++; await hall({ isamu: { ...I, x: 230, pose: 'point', face: 'shout' } }, 'dianaX'); await cue({ sound: 'crash', shake: true, hit: 500, then: proof ? { show: proof } : {}, tell: `“거짓말이다!” ${got.by}` }); } else { await hall({ isamu: { ...I, x: 230, pose: 'sad' } }); await cue({ sound: 'swish', tell: '나는 입을 다물 수밖에 없었다. 다이애나가 미소를 지었다. 박수 소리가 몇 군데서 났다.' }); }
  }
  return broken;
}

/* ---------- 장면 ---------- */
export const scenes = {
  async i1() {
    keep('i1'); rain(false);
    const { left, pair } = run.flags;
    await scene('mfront', { light: 'night', cards: { blackcar: { x: 230, y: 985, k: 0.66, z: 50 }, blackcar_2: { x: 620, y: 1000, k: 0.74, z: 80 }, blackcar_3: { x: 960, y: 1020, k: 0.8, z: 110 } } });
    await cue({ sound: 'swish', tell: '호머 미술관. 어릴 때 아버지 손을 잡고 오르던 계단에 비싼 차들이 줄지어 서 있다.' });
    await scene('mfront', { light: 'dusk', isamu: { ...I, x: 280 }, alice: { x: 540, pose: 'offer', dir: -1, z: 170, face: '', item: null }, ...(left ? {} : { dad: { x: 840, pose: 'sad', dir: -1, z: 120, face: 'smile', item: null } }) });
    await cue({ tell: `앨리스가 다린 장교 군복으로 갈아입었다. ${left ? '“아버님 몫까지 말하고 와요.”' : `아버지는 차 안에서 내 손을 쥐었다. “겁나면 벽을 두드려라.”${pair ? ' 가브리엘은 뒷문을 맡기로 했다.' : ''}`}` });
    await scene('hall', { light: 'night', isamu: { ...I, x: 300, pose: 'phone', item: 'handset' }, cards: { phone: { x: 520, y: 640, k: 0.75, z: 20 } } });
    const call = await ask({ text: '들어가기 전에 전화를 한 통 걸 수 있다. 누구를 부를까? 그동안 경찰은 한 번도 우리 편이 아니었다.', names: ['신문사', '경찰서'], late: 1 });
    run.flags.press = call === 0;
    if (call === 0) await cue({ sound: 'keys', isamu: { face: 'smile' }, say: [['isamu', '특종을\n드리죠.']], tell: '기자는 십 분이면 온다고 했다. 불빛이 많을수록 거짓말은 숨을 데가 없다.' });
    else { alertBy(15); await cue({ sound: 'beat', say: [['isamu', '호머라고\n합니다.']], tell: '“…호머 씨? 지금 어디 계십니까?” 수화기 너머가 갑자기 친절해졌다. 다이애나에게도 곧 전화가 갈 것이다.' }); }
    return 'i2';
  },
  // 다이애나의 제안
  async i2() {
    keep('i2');
    await scene('study', { light: 'lamp', isamu: { ...I, x: 230 }, cards: { dianaG: { x: 720, y: 940, k: 0.95, z: 60 }, desk: { x: 700, y: 1020, k: 0.85, z: 160 }, bouncer: { x: 420, y: 960, k: 0.9, z: 30 } } });
    await cue({ sound: 'steps', tell: `${run.flags.press ? '복도에서 경호원들이 나를 막아섰다.' : '문을 들어서자마자 경호원들이 기다리고 있었다.'} 끌려간 곳은 아버지의 서재였다. 다이애나가 웃으며 종이 한 장을 밀었다.` });
    await cue({ sound: 'tick', show: ['deed', '합의서'], tell: `“유산의 절반. 전과는 깨끗이 지워 주지. 대신 여기 서명하고 오늘 일은 잊어.${run.flags.left ? ' 섬의 늙은이도 편히 지내게 해 주고.' : ' 그 늙은이도 조용한 데서 쉬게 해 주고.'}”` });
    const yes = await ask({ text: '펜이 내 앞에 놓여 있다.', names: ['서명한다', '거절한다'], calmly: true });
    return yes === 0 ? 'i2end' : 'i3';
  },
  async i2end() {
    await cue({ sound: 'thud', light: 'dusk', isamu: { x: 330, pose: 'over', item: 'pen' }, cards: { deed: { x: 640, y: 705, k: 0.3, z: 200, rot: 0.1 } }, tell: '펜촉이 종이를 긁는 소리가 유난히 크게 들렸다. 다이애나는 잉크가 마르기도 전에 일어섰다. “현명하구나. 네 아버지보다.”' });
    await scene('dining', { light: 'night', isamu: { ...I, wear: 'suit', x: 460, pose: 'chairsad' }, cards: { table: { x: 560, y: 1035, k: 0.95, z: 230 } } });
    await cue({ sound: 'thunder', tell: '나는 모든 것을 가졌다. 저택, 미술관의 의자, 깨끗한 이름. 앨리스는 인사도 없이 떠났다.' });
    await cue({ sound: 'beat', light: 'dusk', isamu: { pose: 'chair' }, tell: '밤마다 식탁을 두드려 본다. 드르륵. 똑, 똑, 똑. 대답하는 사람은 아무도 없다.' });
    return finale(6, [['나', '호머 가의 주인'], ['다이애나', '아무 일도 없었던 듯 웃는다'], ['곁에 있는 사람', '아무도 없다']], '모든 것을 가졌고, 아무것도 되찾지 못했다. 마지막 갈림길로 돌아가면 거절할 수 있다.');
  },
  // 경매장
  async i3() {
    keep('i3');
    await scene('study', { light: 'lamp', isamu: { ...I, x: 270, pose: 'hold', item: 'deed' }, cards: { dianaG: { x: 640, y: 940, k: 0.95, z: 60 }, bouncer: { x: 870, y: 1010, k: 0.95, z: 40 } } });
    await cue({ sound: 'beat', hit: 350, sound2: 'swish', then: { isamu: { pose: 'point', item: null, face: 'shout' }, cards: { deed_1: { x: 430, y: 720, k: 0.2, z: 210, up: 1, speed: 3, to: { x: 440, y: 1040, rot: 1.3 } }, deed_2: { x: 470, y: 720, k: 0.2, z: 215, up: 1, speed: 2.4, to: { x: 580, y: 1060, rot: -1.6 } } } }, tell: '나는 종이를 반으로 찢었다. 경호원이 움직이기 전에 문을 박차고 뛰었다. 경매장의 불빛이 보인다.' });
    await hall();
    await cue({ sound: 'swish', tell: '어느새 단상에 선 다이애나가 망치를 들었다. “이 귀한 유물들은 제 남편의 유품입니다…”' });
    await cue({ sound: 'swish', isamu: { ...I, x: 230, from: 'left', pose: 'point', face: 'shout' }, hit: 450, sound2: 'crash', shake: true, flash: true, tell: '“이의 있습니다.” 수백 개의 얼굴이 한꺼번에 돌아보았다.' });
    keep('i3duel');
    return 'i3duel';
  },
  async i3duel() {
    const broken = await duel(run.flags.press ? 4 : 3);
    run.flags.broken = broken;
    return broken >= 3 ? 'i4win' : 'i4law';
  },
  async i4win() {
    const { left, book } = run.flags;
    await hall({ isamu: { ...I, x: 210, pose: 'point' } }, 'dianaX');
    await cue({ sound: 'beat', cards: { gavel: { x: 620, y: 600, k: 0.8, z: 120, up: 1, speed: 4, to: { y: 1040, rot: 2.2 } } }, hit: 400, sound2: 'crash', shake: true, flash: true, tell: run.flags.press ? '사진기 불빛이 연달아 터졌다. 다이애나의 손에서 망치가 떨어졌다.' : '객석에서 누군가 일어섰다. 또 한 사람이 일어섰다. 다이애나의 손에서 망치가 떨어졌다.' });
    if (!left) {
      await scene('auction', { light: 'lamp', cards: { dadalice: { x: 420, y: 1010, k: 1, z: 160 }, dianaX: { x: 800, y: 930, k: 0.8, z: 20 } } });
      await cue({ sound: 'steps', hit: 600, sound2: 'beat', tell: '그때 뒷문이 열렸다. 앨리스의 부축을 받으며 아버지가 걸어 들어왔다. “오랜만이군, 다이애나.” 경매장이 얼어붙었다.' });
    }
    await scene('mfront', { light: 'night', beam: 650, isamu: { ...I, x: 200 }, guard: { x: 850, pose: 'grab', dir: -1, z: 120, face: '', item: null }, cards: { dianaB: { x: 610, y: 1010, k: 0.95, z: 150 } } });
    await cue({ sound: 'siren', ...(book ? { hit: 1200, then: { show: ['ledgeropen', '다이애나의 장부'] } } : {}), tell: `${book ? '장부를 받아 든 검사는 첫 장을 넘기다 말고 전화기를 찾았다.' : '더 이상 덮을 수 있는 일이 아니었다.'} 다이애나는 끌려가면서도 나를 돌아보았다. 나는 눈을 피하지 않았다.` });
    return left ? 'i5heir' : 'i5morning';
  },
  // 엔딩 1
  async i5morning() {
    const { pair, spot } = run.flags;
    await scene('kitchen', { light: 'day', cards: { feast: { x: 500, y: 1030, k: 0.84, z: 140 } } });
    await cue({ sound: 'swish', tell: `여덟 번째 아침. 누명이 벗겨지고, 섬의 문이 열리고, 아버지가 처음으로 커피를 두 잔 마셨다. ${pair || spot ? '가브리엘은 빵을 세 개째 먹고 있다.' : '어제 풀려난 가브리엘은 빵을 세 개째 먹고 있다.'}` });
    await cue({ sound: 'keys', cards: { clay: { x: 500, y: 545, k: 0.85, z: -5 } }, tell: '깨진 흙인형은 풀로 붙여 창가에 두었다. 2달러. 내가 평생 산 것 가운데 가장 비싼 물건이다.' });
    await cue({ sound: 'thud', cards: { clay: null, feast: { hop: 6 } }, hit: 600, sound2: 'win', tell: '아버지가 식탁을 두드렸다. 드르륵, 똑, 똑, 똑. 이번에는 모두가 대답했다.' });
    return finale(1, [['아버지', '집에 돌아왔다'], ['다이애나', '재판을 기다린다'], ['무너뜨린 거짓말', `${run.flags.broken}개`]], '모두가 식탁에 둘러앉았다. 이 이야기의 가장 밝은 아침이다.');
  },
  // 엔딩 2
  async i5heir() {
    await scene('dining', { light: 'dusk', isamu: { ...I, wear: 'suit', x: 330, pose: 'chairsad' }, cards: { table: { x: 540, y: 1035, k: 0.95, z: 230 } } });
    await cue({ sound: 'swish', tell: '유산도 이름도 돌아왔다. 하지만 식탁의 맞은편은 비어 있다. 섬은 여전히 “그런 죄수는 없다”고 대답한다.' });
    await scene('isle', { light: 'dusk', isamu: { ...I, wear: 'suit', x: 280, pose: 'hold', item: 'key8' }, cards: { ship: { x: 720, y: 1010, k: 0.8, z: 60 } } });
    await cue({ sound: 'thunder', tell: '나는 배를 샀다. 이번에는 숨지 않는다. 품에는 판사의 명령서가, 손에는 8이라고 적힌 열쇠가 있다.' });
    await cue({ sound: 'win', light: 'day', isamu: { face: 'smile' }, tell: '절벽 위의 창 하나에서 불빛이 깜박였다. 길게 한 번, 짧게 세 번.' });
    return finale(2, [['다이애나', '재판을 기다린다'], ['아버지', '아직 섬에 있다'], ['나', '다시 섬으로 간다']], '아버지를 데리러 가는 길이다. 6장의 닫히는 문에서 다르게 골랐다면 함께 있었을 것이다.');
  },
  // 엔딩 5
  async i4law() {
    const { left, pair } = run.flags, friend = luis() >= 2;
    await hall({ isamu: { ...I, x: 130, pose: 'choke', face: 'shout' } }, 'dianaG', { bouncer: { x: 370, y: 1010, k: 0.95, z: 150 } });
    await cue({ sound: 'steps', hit: 600, sound2: 'thud', shake: true, tell: '객석은 끝내 내 편이 되지 않았다. 경호원들이 나를 끌어냈다. 다이애나는 망치를 내리쳤다. “다음 물건입니다.”' });
    await scene('mfront', { light: 'night', isamu: { ...I, x: 220, pose: 'slump' }, alice: { x: 760, pose: 'floor', dir: -1, z: 170, face: '', item: null } });
    await cue({ sound: 'thunder', tell: '계단에 주저앉은 내 옆에 앨리스가 앉았다. “한 번에 안 되면 천천히 해요. 증인을 찾고, 서류를 모으고, 법정에서 다시 만나는 거예요.”' });
    await scene('freegate', { light: 'day', cards: { freed: { x: 500, y: 960, k: 0.9, z: 60 } } });
    await cue({ sound: 'thud', hit: 400, sound2: 'crash', cards: { freed: { hop: 12 } }, tell: `삼 년이 걸렸다. ${friend ? '루이스가 몰래 적은 공책 네 권' : '섬에서 나온 사람들의 증언 쉰두 통'}이 재판부를 움직였다. 어느 아침, 지옥섬의 문이 안에서부터 열렸다.` });
    await scene('freegate', { light: 'day', isamu: { ...I, wear: 'suit', x: 230, face: 'smile' }, dad: { x: 560, pose: 'offer', dir: -1, z: 170, face: 'smile', item: null }, ...(pair ? { gab: { x: 830, pose: 'cross', dir: -1, z: 130, face: 'smile', item: null } } : {}), cards: { freed: { x: 720, y: 900, k: 0.55, z: 10, hop: 8 } } });
    await cue({ sound: 'win', tell: `${left ? '눈부셔 하는 사람들 맨 끝에 아버지가 있었다. 나를 보더니 허공을 두드렸다. 길게 한 번, 짧게 세 번.' : `나온 사람은 모두 백열일곱 명. 아버지${pair ? '와 가브리엘이' : '가'} 한 사람씩 이름을 물어 적었다. 이제 아무도 숫자로 불리지 않는다.`}` });
    return finale(5, [['걸린 시간', '삼 년'], ['다이애나', '법정에서 졌다'], ['지옥섬', '문을 닫았다']], '가장 오래 걸렸지만 가장 많은 사람이 나왔다. 단서를 더 모으면 경매장에서 끝낼 수도 있다.');
  },
};
