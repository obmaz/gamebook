// 장 목록. 첫 화면, 인터랙티브, 종이 인형극이 함께 쓴다. 뒤의 장부터 시작하면 앞에서 겪었을 법한 일(state)을 채워 준다.
const NEW = { ally: true, wound: 0, clues: [], flags: {} };
const MID = { ...NEW, clues: ['envelope', 'ledger', 'confess'], flags: { doll: true, bond: 2, spot: 'exit', runway: true, pair: true } };
const LATE = { ...MID, clues: [...MID.clues, 'father'], flags: { ...MID.flags, harbor: true, luis: 2, book: true } };

/** 첫 장면: 몇 장, 이름, 덧붙일 말, 시작할 때의 상태 */
export const CHAPTERS = {
  c1: { n: 1, name: '함정', state: NEW },
  c2: { n: 2, name: '우리 속', state: NEW },
  s28: { n: 3, name: '폭동의 밤', state: NEW },
  e1: { n: 4, name: '여덟 밤', note: '혼자 붙잡힌 길', state: { ...NEW, ally: false } },
  d1: { n: 4, name: '도망자', note: '가브리엘과 달아난 길', state: NEW },
  f1: { n: 5, name: '지옥섬', state: MID },
  g1: { n: 6, name: '여덟 번째 방', state: { ...MID, flags: { ...MID.flags, harbor: true, luis: 2 } } },
  h1: { n: 7, name: '바다', state: LATE },
  i1: { n: 8, name: '호머 미술관', state: { ...LATE, clues: [...LATE.clues, 'book'] } },
};
export const nameOf = (id) => (CHAPTERS[id] ? `${CHAPTERS[id].n}장 ${CHAPTERS[id].name}` : '');
