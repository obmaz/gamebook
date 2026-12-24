// 이 책을 놀아 볼 길. tools/paper-check.mjs가 읽는다. 항목의 뜻은 그 파일의 위쪽에 있다
/** 여는 쪽 */
export const page = 'puppet.html';
/** 장의 한가운데서 시작할 때 이 책에만 있는 값 */
export const state = { ally: true };
/** 방 뒤지기에서 꼬리표를 당기는 차례 */
export const order = ['벽', '나무 의자', '아래 침대', '담요 더미', '위 침대'];

const READY = { day: 8, mold: 2, paper: true, glue: true, tested: true, patrol: true, letter: 8, met: true };
export const routes = {
  '나눔-나섬-남음': { ch: 'c2', size: [390, 844], picks: [0, 1, 0, 1], lot: 1, search: true, on: true, ends: { next: 's28', path: 'stand', bond: 3, hangar: true, wound: 1 } },
  '나눔-바꿈-옮김': { ch: 'c2', size: [360, 640], picks: [0, 1, 2, 0], lot: 1, search: true, ends: { path: 'swap', bond: 2, paid: true, wound: 0 } },
  '모름-지켜봄-밀고': { ch: 'c2', size: [430, 932], picks: [1, 1, 0], lot: 1, flags: { broke: true }, ends: { path: 'silent', bond: 0, informer: true, turned: true } },
  '검정-싸움-거절': { ch: 'c2', size: [844, 390], picks: [1, 0, 1], lot: 0, flags: { broke: true }, ends: { path: 'stand', bond: 3, mine: true, hangar: true } },
  '검정-간수-남음': { ch: 'c2', size: [1280, 800], picks: [0, 1, 1], lot: 0, ends: { path: 'silent', bond: 2, mine: true } },
  '검정-들킴-짐': { ch: 'c2', size: [390, 844], picks: [0, 0, 2, 0], lot: 0, search: true, clumsy: true, ends: { path: 'stand', wound: 1, mine: true } },
  '검정-바꿈-남음': { ch: 'c2', size: [390, 700], picks: [1, 1, 2, 1], lot: 0, search: true, ends: { path: 'swap', bond: 2, mine: true } },
  '1-인형': { ch: 'c1', upto: 'c1room', size: [390, 844], picks: [0, 0], ends: { doll: true, wound: 0, clues: 'envelope' } },
  '1-얼굴': { ch: 'c1', upto: 'c1room', size: [844, 390], picks: [1, 1], ends: { face: true, alice: true, clues: 'envelope' } },
  '1-빗맞음': { ch: 'c1', upto: 'c1room', size: [360, 640], picks: [0, 1], clumsy: true, ends: { alice: true, clues: '' } },
  '1-버팀': { ch: 'c1', at: 'c1room', size: [390, 700], picks: [0, 0, 1], ends: { path: 'hold', signed: false, wound: 1, clues: 'lady' } },
  '1-서명': { ch: 'c1', at: 'c1room', size: [844, 390], picks: [1, 1, 0], ends: { path: 'sign', signed: true, diana: true, broke: true, clues: 'envelope' } },
  '1-떠봄': { ch: 'c1', at: 'c1room', size: [360, 640], picks: [2, 0, 1, 1], ends: { path: 'bluff', signed: true, diana: true, clues: 'lady' } },
  '1-졸음': { ch: 'c1', at: 'c1room', size: [1280, 800], picks: [0, 0, 0], clumsy: true, ends: { path: 'hold', broke: true, wound: 2, clues: 'envelope' } },
  '3-담-옷': { ch: 's28', size: [390, 844], picks: [0, 1, 1, 0], on: true, ends: { path: 'wall', ally: true, next: 'd1' } },
  '3-정문-동료': { ch: 's28', size: [360, 640], picks: [0, 1, 0, 1], flags: { turned: true }, ends: { path: 'ward', ally: true, wound: 2, clues: 'ledger' } },
  '3-복도-옷': { ch: 's28', size: [844, 390], picks: [0, 0, 0], flags: { informer: true }, ends: { path: 'ward', ally: true, wound: 1, clues: 'ledger' } },
  '3-머묾-덩치': { ch: 's28', size: [1280, 800], picks: [1, 1, 0], flags: { cblock: true }, ends: { path: 'killer', ally: true, clues: 'photo,ledger' } },
  '3-머묾-마른': { ch: 's28', size: [430, 932], picks: [1, 0, 0], dropHaul: true, ends: { path: 'killer', ally: false, wound: 1, clues: 'ledger' } },
  '4나-산-굴밖': { ch: 'd1', spot: 2, size: [390, 844], picks: [0, 0, 0, 1, 1], on: true, ends: { next: 'f1', spot: 'exit', path: 'pair', pair: true, runway: true, wound: 0, clues: 'confess' } },
  '4나-해안-넘음': { ch: 'd1', spot: 0, size: [844, 390], picks: [1, 1, 0, 1, 0], flags: { informer: true, alice: true }, ends: { path: 'cross', early: true, spot: 'junction', bond: 3, wound: 1 } },
  '4나-들킴-종점': { ch: 'd1', spot: 9, size: [360, 640], picks: [0, 1, 1, 0, 1, 0], flags: { informer: true, doll: true }, clumsy: true, ends: { path: 'alone', hidden: true, alarm: true, late: true, spot: 'yard', wound: 3 } },
  '4나-어둠': { ch: 'd1', spot: 1, size: [1280, 800], picks: [0, 0, 1, 1, 0], ends: { path: 'alone', spot: 'dark', wound: 1 } },
  '4가-준비': { ch: 'e1', upto: 'e8', size: [390, 844], picks: [0, 0, 1], jobs: ['목욕', '면회', '밥알', '종이 열쇠', '열쇠 시험', '순찰', '소장실'], ends: { clues: 'call', s: { day: 8, mold: 2, paper: true, glue: true, key: 2, tested: true, heard: true, patrol: true, letter: 8, met: true } } },
  '4가-허탕': { ch: 'e1', upto: 'e8', size: [360, 640], flags: { broke: true }, clumsy: true, picks: [1, 1], jobs: ['목욕', '푹', '면회', '밥알', '목욕', '순찰', '소장실'], ends: { wound: 1, clues: 'call', s: { day: 8, mold: 0, paper: true, glue: true, key: 0, tested: false, heard: true, patrol: true, letter: 13, met: false } } },
  '4가-열쇠-불빛': { ch: 'e1', at: 'e8', size: [844, 390], flags: { s: { ...READY, key: 2 } }, picks: [1, 0], ends: { path: 'key', proof: true, wound: 0 } },
  '4가-부러짐-함께': { ch: 'e1', at: 'e8', size: [390, 700], flags: { s: { ...READY, key: 1, tested: false } }, picks: [1, 0, 0, 0, 1], ends: { path: 'tower', watched: true, wound: 1 } },
  '4가-배': { ch: 'e1', at: 'e8', size: [1280, 800], clumsy: true, flags: { s: { ...READY, key: 2 } }, picks: [0], ends: { path: 'moved', wound: 2 } },
  '4가-빈손': { ch: 'e1', at: 'e8', size: [430, 932], flags: { s: { ...READY, key: 0, paper: false, letter: 0 } }, picks: [0, 1, 1, 2], on: true, ends: { path: 'tower', wound: 2, next: 'f1' } },
  '5-말': { ch: 'f1', size: [390, 844], picks: [0, 1, 0, 0], on: true, flags: {}, ends: { path: 'talk', luis: 2, wound: 0, next: 'g1' } },
  '5-모범수': { ch: 'f1', upto: 'f4', size: [844, 390], picks: [1], ends: { luis: 1, harbor: true, weak: true, wound: 0 } },
  '5-인질': { ch: 'f1', at: 'f4', size: [844, 390], flags: { luis: 1, harbor: true, weak: true }, picks: [1, 0, 0], ends: { path: 'hostage', luis: 3, harbor: true, weak: true, wound: 1 } },
  '5-의심': { ch: 'f1', size: [360, 640], picks: [0, 0, 2], clumsy: true, flags: { spot: 'exit', doll: true }, ends: { path: 'doubt', wound: 1 } },
  '5-버팀': { ch: 'f1', size: [1280, 800], picks: [0, 1, 1, 1, 1], clumsy: true, flags: { spot: false }, ends: { path: 'hostage', luis: 0, wound: 3 } },
  '6-굴': { ch: 'g1', size: [390, 844], picks: [0, 2, 0, 0], on: true, ends: { path: 'tunnel', book: true, clean: true, wound: 0, next: 'h1' } },
  '6-지붕': { ch: 'g1', size: [844, 390], picks: [0, 1, 1, 1], flags: { luis: 0, weak: true, pair: false }, ends: { path: 'roof', book: true, clean: true, left: true, wound: 0 } },
  '6-자루': { ch: 'g1', size: [360, 640], picks: [0, 2, 2, 2], clumsy: true, flags: { luis: 0 }, ends: { path: 'laundry', uniform: true, clean: false, wound: 2, card: '자리를 바꾼 사람' } },
  '6-맨손': { ch: 'g1', size: [1280, 800], picks: [1, 0, 0], clumsy: true, flags: { luis: 0, pair: false, harbor: false }, ends: { path: 'tunnel', clean: false, wound: 2 } },
  '6-들킴': { ch: 'g1', size: [390, 700], picks: [1, 1, 0], clumsy: true, ends: { path: 'roof', clean: false, wound: 1 } },
  '7-장부': { ch: 'h1', size: [390, 844], picks: [0, 1], on: true, flags: { uniform: true }, ends: { path: 'kept', drum: true, wound: 0, next: 'i1' } },
  '7-던짐': { ch: 'h1', size: [844, 390], picks: [0, 1, 0, 0], flags: { pair: false }, ends: { path: 'thrown', thrown: true, uniform: true, drum: false, wound: 0, card: '바다 위의 세 사람' } },
  '7-사제': { ch: 'h1', size: [360, 640], picks: [1, 0, 0, 1], flags: { left: true, pair: false, book: false }, ends: { path: 'bare', wound: 0 } },
  '7-들킴': { ch: 'h1', size: [1280, 800], picks: [1, 1, 0, 0], clumsy: true, flags: { book: false }, ends: { path: 'bare', wound: 3 } },
  '8-아침': { ch: 'i1', size: [390, 844], clues: ['confess', 'lady', 'call', 'book'], picks: [0, 1], ends: { broken: 4, press: true, card: '여덟 번째 아침' } },
  '8-상속자': { ch: 'i1', size: [844, 390], clues: ['father', 'envelope', 'ledger', 'book'], flags: { left: true, pair: false, luis: 0 }, picks: [1, 1], ends: { broken: 4, press: false, card: '상속자' } },
  '8-서명': { ch: 'i1', size: [360, 640], picks: [0, 0], ends: { card: '다이애나의 제안' } },
  '8-법정': { ch: 'i1', size: [1280, 800], clumsy: true, clues: ['lady', 'envelope', 'call', 'book'], picks: [0, 1], ends: { broken: 0, card: '열린 문' } },
  '3-들킴': { ch: 's28', size: [390, 700], picks: [0, 1, 1, 0], clumsy: true, on: true, ends: { path: 'wall', ally: false, wound: 1, next: 'e1' } },
};
