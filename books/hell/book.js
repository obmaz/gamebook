// 『지옥섬 대탈출』의 이름, 장, 단서, 엔딩. 인터랙티브와 종이 인형극이 함께 쓴다. 뒤의 장부터 시작하면 앞에서 겪었을 법한 일(state)을 채워 준다.
import { open } from '../../engine/book.js';

const NEW = { ally: true, wound: 0, clues: [], flags: {} };
const MID = { ...NEW, clues: ['envelope', 'ledger', 'confess'], flags: { doll: true, bond: 2, spot: 'exit', runway: true, pair: true } };
const LATE = { ...MID, clues: [...MID.clues, 'father'], flags: { ...MID.flags, harbor: true, luis: 2, book: true } };

/** 첫 장면: 몇 장, 이름, 덧붙일 말, 시작할 때의 상태 */
const chapters = {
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
const clues = {
  lady: '형사가 말한 "그 부인"', envelope: '호머 미술관 문장이 찍힌 돈봉투',
  photo: '청부업자가 지닌 내 사진', ledger: '병동 장부의 "섬으로 이송, 8호"',
  call: '다이애나와 소장의 통화', confess: '가브리엘의 고백: 아버지는 비행기에 타지 않았다',
  father: '아버지의 증언', book: '흙인형 속 장부',
};
const endings = {
  1: '여덟 번째 아침', 2: '상속자', 3: '바다 위의 세 사람', 4: '이름 없는 발굴자', 5: '열린 문', 6: '다이애나의 제안', 7: '자리를 바꾼 사람',
};

open({
  id: 'hell', title: '지옥섬 대탈출', hero: 'isamu', ui: 'images/ui/', chapters, clues, endings,
  state: { ally: true }, // 새로 시작할 때 이 책에만 있는 값
  words: { wound: '상처', count: '일곱' }, // count: 엔딩의 수
});
