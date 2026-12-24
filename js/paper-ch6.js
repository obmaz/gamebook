// 6장 「여덟 번째 방」, 종이 인형극. 줄거리, 갈림길, 저장하는 값은 play-ch6.js와 같다.
import { run, rain, alertBy, hurt, onward, ask, keep, report, finale, route } from './play-engine.js';
import { scene, cue } from './paper-stage.js';
import { breath, dig, carry } from './paper-games.js';
import { luis } from './paper-ch5.js';

/** 이 장에서 쓰는 인형과 종이 */
export const ART = 'isamu cort luis dad gab guard baton keys clay clayopen ledger ledgeropen bottle uniform pistol letter dadhug piggy piggyD sacks lamp1 desk shutter ship raft drum stone office dblock laundry roof yard seagate sea rocks';

const ROUTES = { tunnel: '바닥 밑으로 팠다', roof: '지붕을 넘었다', laundry: '세탁 자루에 숨었다' };
const I = { x: 300, pose: 'stand', dir: 1, z: 190, face: '', item: null }, C = { x: 740, pose: 'stand', dir: -1, z: 150, face: '', item: null }, D = { x: 800, pose: 'floor', dir: -1, z: 160, face: '', item: null };
/* 8호실: 등잔 하나 */
const room = (o = {}, cards = {}, light = 'lamp') => scene('stone', { light, isamu: { ...I, x: 190, pose: 'floor' }, dad: D, ...o, cards });
const gate = (o = {}, cards = {}) => scene('seagate', { light: 'night', isamu: { ...I, x: 480, pose: 'up', face: 'hurt' }, dad: { ...D, x: 760, pose: 'give' }, ...o, cards: { shutter: { x: 500, y: 620, k: 0.8, z: 20 }, ...cards } });

export const scenes = {
  async g1() {
    keep('g1'); rain(false);
    const { weak, runway } = run.flags, { clues } = run;
    await scene('stone', { light: 'lamp', cards: { dadhug: { x: 500, y: 1010, k: 1.1, z: 160 } } });
    await cue({ sound: 'beat', tell: '아버지였다. 뼈만 남은 손이 내 얼굴을 더듬었다. “그 숫자를 알아듣는 사람이 하나쯤은 있을 줄 알았지.”' });
    await room();
    await cue({ sound: 'swish', dad: { pose: 'give' }, tell: '“다이애나는 미술관을 밀수 통로로 썼다. 내가 장부를 찾아내자 비행기를 비워 바다에 떨어뜨리고, 나를 여기 묻었어.”', clue: 'father' });
    await cue({ sound: 'keys', dad: { pose: 'floor' }, isamu: { face: 'smile' }, show: 'clay', tell: `“장부는 흙인형 속에 숨겼다. 잡히기 직전에 창고 상자에 섞어 두었는데…” 나는 웃고 말았다. “2달러였어요, 아버지.” ${run.flags.doll ? '그때 들은 바스락 소리가 그 장부였다.' : '노점의 흙인형. 모든 것이 거기서 시작되었다.'}` });
    await cue({ light: 'night', isamu: { face: '' }, dad: { pose: 'give' }, tell: `“인형은 지금 코르테로의 책상 위에 있다. 여는 법을 몰라 나를 살려 두는 거야. 밑동을 돌리면 열린다. 몇 번인지는… 네가 이미 알 거다.”${runway || clues.includes('call') ? ' 그날 밤 그 여자가 왜 그렇게 서둘렀는지, 이제 모두 맞아떨어졌다.' : ''}` });
    if (weak) await cue({ sound: 'beat', dad: { pose: 'slump', face: 'cough' }, tell: '말을 마친 아버지는 오래 기침했다. 혼자서는 서지도 못한다. 시간이 너무 흘렀다.' });
    return 'g2';
  },
  async g2() {
    keep('g2');
    await room({}, {}, 'night');
    const go = await ask({ text: '장부가 없으면 다이애나를 무너뜨리기 어렵다. 하지만 간수장실은 이 섬에서 가장 위험한 방이다.', names: ['장부를 가지러 간다', '곧장 나간다'], calmly: true });
    return go ? 'g3' : 'g2book';
  },
  async g2book() {
    if (luis() >= 2) {
      run.flags.book = true;
      await scene('dblock', { light: 'night', isamu: { ...I, x: 280, pose: 'wary' }, luis: { ...C, x: 640, from: 'right', pose: 'offer', item: 'clay' } });
      await cue({ sound: 'keys', hit: 1500, then: { luis: { pose: 'stand', item: null }, isamu: { pose: 'hold', item: 'clay' }, show: 'clay' }, tell: '그림자 속에서 루이스가 나타났다. 품에서 천에 싼 것을 꺼냈다. “간수장이 자는 동안 가져왔어요. 저도 이제 돌아갈 데가 없습니다.” 흙인형이었다.' });
    } else {
      await scene('office', { light: 'night', isamu: { ...I, x: 230, pose: 'offer', from: 'left' }, cards: { desk: { x: 600, y: 1000, k: 0.95, z: 100 }, clay: { x: 480, y: 660, k: 0.9, z: 120 } } });
      await cue({ sound: 'steps', tell: '간수장실은 복도 끝이다. 책상 위에 흙인형이 놓여 있다. 손을 뻗는 순간, 문밖에서 무거운 발소리가 들렸다.' });
      const quiet = await breath('desk', '책상 밑에 숨었다. 발소리가 다가오면 누르고 있어라. 숨은 오래 참지 못한다.');
      run.flags.book = true;
      if (quiet) {
        await cue({ sound: 'steps', cort: { x: 700, pose: 'cross', face: '' }, say: [['cort', '……쥐새끼인가.']] });
        await cue({ sound: 'steps', cort: { pose: 'hold', item: 'bottle' }, hit: 900, then: { cort: { out: 'right' } }, tell: '코르테로는 술병을 꺼내 들고 나갔다. 나는 한참 뒤에야 숨을 내쉬었다.' });
      } else {
        hurt();
        await scene('office', { light: 'night', isamu: { ...I, x: 270, pose: 'choke', face: 'hurt', item: 'clay' }, cort: { ...C, x: 640, pose: 'swing', item: 'baton', face: 'shout' } });
        await cue({ sound: 'crash', shake: true, flash: true, alert: 20, say: [['cort', '너!', 'shout']], tell: '곤봉이 날아왔다. 나는 인형을 끌어안고 그의 다리 사이로 굴러 나왔다. 뒤에서 비상벨이 울렸다.' });
      }
    }
    keep('g2open');
    return 'g2open';
  },
  async g2open() {
    await room({ isamu: { ...I, x: 170, pose: 'give' } }, { clay: { x: 480, y: 860, k: 1.7, z: 200 } });
    const turn = await ask({ text: '밑동에 가는 홈이 있다. 몇 번 돌릴까?', names: ['세 번', '다섯 번', '여덟 번'], calmly: true });
    if (turn !== 2) { alertBy(8); await cue({ sound: 'crash', shake: true, dad: { pose: 'give' }, tell: '헛돌았다. 아버지가 벽을 두드렸다. 드르륵, 똑, 똑, 똑. 처음부터 답은 하나였다.' }); }
    await cue({ sound: 'keys', hit: 500, sound2: 'win', then: { cards: { clay: null, clayopen: { x: 480, y: 880, k: 1.6, z: 200 } }, isamu: { face: 'smile' } }, tell: '여덟 번째에 밑동이 빠졌다. 돌돌 만 장부가 나왔다.' });
    await cue({ sound: 'beat', show: ['ledgeropen', '다이애나의 장부'], tell: '날짜, 배 이름, 액수, 그리고 줄마다 다이애나의 서명이 있다.' });
    return 'g3';
  },
  // 세 갈래 길
  async g3() {
    keep('g3');
    const { harbor, weak } = run.flags, ship = luis() >= 1 || harbor;
    await room({ isamu: { ...I, x: 330, pose: 'cross' }, dad: { ...D, pose: 'slump' } }, {}, 'night');
    await cue({ sound: 'thunder', tell: `새벽까지 네 시간. 바닥 밑은 흙이지만 돌이 많고, 지붕 위는 탐조등이 훑는다.${weak ? ' 아버지는 업어야 한다.' : ''}${ship ? ' 세탁선은 새벽 첫 점호 뒤에 떠난다.' : ''}` });
    const way = await ask({ text: '어디로 나갈까?', names: ['바닥 밑으로 판다', '지붕으로 넘는다', ...(ship ? ['세탁 자루에 숨는다'] : [])], late: 1 });
    return ['g3dig', 'g3roof', 'g3ship'][way];
  },
  async g3dig() {
    route('tunnel'); keep('g3dig');
    await room({ isamu: { ...I, x: 380, pose: 'give' } }, {}, 'night');
    await cue({ sound: 'swish', tell: '마루판을 잘라 냈다. 아래는 흙이다. 그리고 건물을 받치는 호박돌이 군데군데 박혀 있다.' });
    const ok = await dig();
    await scene('yard', { light: 'night', isamu: { ...I, x: 190, pose: 'floor', face: ok ? 'smile' : 'hurt' }, dad: { ...D, pose: 'floor' }, ...(ok ? {} : { guard: { ...C, x: 900, pose: 'run', from: 'right', z: 40, size: 0.45 } }) });
    if (ok) await cue({ sound: 'thud', hit: 900, then: { isamu: { x: 420, pose: 'give' }, dad: { x: 700, pose: 'give' } }, sound2: 'win', tell: '머리 위로 흙이 무너지고 별이 보였다. 나는 뒤돌아 아버지의 손을 잡아끌었다.' });
    else { hurt(); await cue({ sound: 'siren', hit: 500, sound2: 'thud', alert: 20, tell: '담요를 들춘 간수가 소리를 질렀다. 맨손으로 마지막 흙을 헤쳤다. 손가락 끝이 다 벗겨졌다.' }); }
    return after(ok);
  },
  async g3roof() {
    route('roof'); keep('g3roof');
    await scene('roof', { light: 'night', cards: { dadhug: { x: 420, y: 1000, k: 0.9, z: 150 } } });
    await cue({ sound: 'thud', tell: '들창으로 올라 아버지를 끌어 올렸다. 놀랄 만큼 가벼웠다. 그것이 더 마음 아팠다.' });
    const ok = await carry();
    await scene('yard', { light: 'night', beam: ok ? false : 520, cards: { piggy: { x: 300, y: 1010, k: 1, z: 160 } } });
    if (ok) await cue({ sound: 'steps', cards: { piggy: { x: 620, speed: 0.8, hop: 10 } }, tell: '벽을 타고 내려와 아버지를 업고 달렸다. 등 뒤에서 작은 목소리가 들렸다. “네가 어릴 때는 내가 업었는데.”' });
    else { hurt(); await cue({ sound: 'siren', shake: true, flash: true, alert: 20, cards: { piggy: { x: 620, speed: 1, hop: 16 } }, tell: '탐조등이 우리 위에서 멈췄다. 나는 아버지를 업은 채 마당으로 뛰어내려 달렸다.' }); }
    return after(ok);
  },
  async g3ship() {
    route('laundry'); keep('g3ship'); run.flags.uniform = true;
    await scene('laundry', { light: 'night', isamu: { ...I, x: 330, pose: 'slump', z: 120, lift: 40 }, dad: { ...D, x: 690, pose: 'slump', z: 110, lift: 40 }, cards: { sacks: { x: 300, y: 1040, k: 1.05, z: 210 }, sacks_2: { x: 710, y: 1040, k: 1.05, z: 205 } } });
    await cue({ sound: 'swish', tell: '세탁장. 아버지와 나는 자루 하나씩에 들어갔다.' });
    await cue({ sound: 'beat', show: ['uniform', '장교 군복'], tell: '내 자루에는 갓 세탁한 장교 군복이 들어 있었다.' });
    await scene('laundry', { light: 'night', cort: { ...C, x: 740, from: 'right', pose: 'point' }, cards: { sacks: { x: 290, y: 1030, k: 1.1, z: 210 } } });
    await cue({ sound: 'steps', say: [['cort', '자루를\n전부 열어라.']] });
    const ok = await breath('sacks', '코르테로가 자루를 하나씩 찔러 본다. 가까이 오면 누르고 있어라.', 5);
    if (ok) {
      await scene('rocks', { light: 'dusk', cards: { ship: { x: 420, y: 960, k: 1.1, z: 30 }, sacks: { x: 760, y: 1030, k: 0.8, z: 190 } } });
      await cue({ sound: 'steps', tell: '인부들이 자루를 배로 날랐다. 출렁이는 물소리가 들린다. 바다다.' });
    } else {
      hurt();
      await scene('laundry', { light: 'night', isamu: { ...I, x: 330, pose: 'choke', face: 'hurt' }, cort: { ...C, x: 680, pose: 'grab', face: 'shout' }, cards: { sacks: { x: 160, y: 1040, k: 0.9, z: 220 } } });
      await cue({ sound: 'crash', shake: true, flash: true, alert: 20, tell: '기침이 터졌다. 자루가 찢어졌다. 나는 아버지의 자루를 안고 부두 쪽으로 굴렀다.' });
    }
    return after(ok);
  },
  // 닫히는 문
  async g4() {
    keep('g4');
    const { pair, clean } = run.flags, friend = luis() >= 2;
    await scene('seagate', { light: 'night', isamu: { ...I, x: 270, pose: 'choke', face: 'startled' }, cort: { ...C, x: 760, pose: 'point', item: 'pistol', face: 'smirk' }, cards: { shutter: { x: 500, y: 330, k: 0.8, z: 20 } } });
    await cue({ sound: 'siren', shake: true, cards: { shutter: { y: 520, speed: 0.7 } }, say: [['cort', '거기까지다,\n호머 부자.']], tell: '바다로 나가는 문은 하나뿐이다. 코르테로가 손잡이를 내렸다. 쇠문이 천천히 내려오기 시작했다.' });
    await gate(pair ? { gab: { x: 220, pose: 'push', dir: 1, z: 170, face: 'shout', item: null, from: 'left' } } : friend ? { luis: { ...C, x: 220, dir: 1, pose: 'push', z: 170, from: 'left' } } : {});
    await cue({ sound: 'crash', shake: true, tell: `나는 문 밑으로 어깨를 밀어 넣었다. ${pair ? '그때 작업복 차림의 가브리엘이 달려와 지렛대를 끼웠다. “늦어서 미안해, 형제!”' : friend ? '그때 루이스가 달려와 쇠막대를 끼웠다. “어서요!”' : clean ? '아직 힘이 남아 있다. 몇 초는 버틸 수 있다.' : '상처가 벌어진다. 오래는 못 버틴다.'}` });
    await cue({ sound: 'beat', dad: { x: 700, face: 'smile' }, tell: '아버지가 내 손을 잡았다. “나는 됐다. 네가 여기까지 와 준 걸로 됐어. 먼저 가거라.”' });
    const who = await ask({ text: '문이 닫히고 있다.', names: ['함께 나간다', '아버지의 말을 따른다', '아버지를 내보내고 내가 남는다'], late: 0 });
    if (who === 2) return 'g4stay';
    if (who === 1) {
      run.flags.left = true;
      await scene('seagate', { light: 'night', isamu: { ...I, x: 330, pose: 'give', face: 'hurt' }, cards: { shutter: { x: 500, y: 700, k: 0.8, z: 20 } } });
      await cue({ sound: 'crash', shake: true, cards: { shutter: { y: 930, speed: 12 } }, tell: '문이 떨어졌다. 쇠문 저편에서 두드리는 소리가 났다. 드르륵, 똑, 똑, 똑. 잘 가라는 뜻이었다. “돌아올게요. 반드시.”' });
      return ending();
    }
    if (!pair && !friend && !clean) hurt();
    await scene('seagate', { light: 'night', cards: { shutter: { x: 500, y: 700, k: 0.8, z: 20 }, piggy: { x: 480, y: 1020, k: 1, z: 180 } } });
    await cue({ sound: 'beat', hit: 600, then: { cards: { shutter: { y: 930, speed: 14 } } }, sound2: 'crash', shake: true, tell: `“같이 가요. 이번에는 제가 업을게요.” ${pair || friend || clean ? '아버지를 끌어내고 몸을 굴렸다. 등 뒤에서 문이 땅을 때렸다.' : '무릎이 꺾였지만 놓지 않았다. 문 모서리가 등을 긁고 땅을 때렸다.'}` });
    if (friend && !pair) {
      await scene('dblock', { light: 'night', luis: { ...C, x: 500, pose: 'hold', item: 'ledger', face: 'smile' } });
      await cue({ sound: 'swish', tell: '루이스는 문 안쪽에 남았다. “저는 여기서 할 일이 있어요. 본 것을 모두 적어 두겠습니다.”' });
    }
    return ending();
  },
  // 엔딩 7
  async g4stay() {
    await scene('seagate', { light: 'night', isamu: { ...I, x: 330, pose: 'push' }, dad: { ...D, x: 680, dir: -1, pose: 'offer', face: '' }, cards: { shutter: { x: 500, y: 620, k: 0.8, z: 20 } } });
    await cue({ sound: 'crash', shake: true, flash: true, cards: { shutter: { y: 930, speed: 10 } }, tell: '나는 아버지를 밖으로 밀어냈다. 문이 떨어지기 직전, 아버지의 얼굴을 보았다. 처음 보는 표정이었다.' });
    await scene('sea', { light: 'night', cards: run.flags.pair ? { raft: { x: 520, y: 980, k: 1, z: 100 } } : { drum: { x: 520, y: 990, k: 0.8, z: 100, rot: 0.3 } } });
    await cue({ sound: 'swish', tell: run.flags.pair ? '가브리엘이 아버지를 뗏목에 태웠다고 했다. 날이 밝을 때까지 총소리는 나지 않았다.' : '그날 밤 파도 위로 드럼통 하나가 떠나갔다고 했다. 날이 밝을 때까지 총소리는 나지 않았다.' });
    await scene('stone', { light: 'dusk', isamu: { ...I, x: 460, pose: 'floor', item: 'letter' } });
    await cue({ sound: 'thunder', tell: '몇 해가 지났다. 8호실의 벽은 이제 내 손자국으로 닳아 있다. 가끔 세탁 자루 속에 편지가 온다. 막대와 점으로만 적힌 편지가.' });
    await cue({ sound: 'beat', light: 'lamp', isamu: { x: 260, dir: -1, pose: 'give', item: null }, tell: '오늘 밤 옆방에 새 죄수가 들어왔다. 우는 소리가 났다. 나는 벽에 손을 댔다. 드르륵. 똑, 똑, 똑. 잠시 뒤, 서툰 대답이 돌아왔다.' });
    return finale(7, [['아버지', '바다를 건넜다'], ['나', '8호실의 죄수'], ['벽 너머', '이제 혼자가 아니다']], '아버지는 살아서 나를 꺼낼 방법을 찾고 있다. 마지막 갈림길로 돌아가면 함께 나갈 수도 있다.');
  },
};
function after(ok) { run.flags.clean = ok; return 'g4'; }

/** 6장을 마친 화면 */
function ending() {
  const { left, book, pair } = run.flags;
  return report('여덟 번째 방', [
    ['나온 길', ROUTES[run.path]],
    ['아버지', left ? '섬에 남았다' : '내 등에 업혀 있다'],
    ['장부', book ? '품 안에 있다' : '코르테로의 책상에 남았다'],
    ['함께 있는 사람', [!left && '아버지', pair && '가브리엘'].filter(Boolean).join(', ') || '아무도 없다'],
  ], ['다음 장: 바다.'], Object.keys(ROUTES), ['father'], onward(7, 'h1'));
}
