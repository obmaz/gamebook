// 지금 열린 책. 엔진은 인물이나 줄거리를 모르고, 여기 적힌 것만 본다.
// 책의 시작 파일은 맨 먼저 제 book.js를 불러와 open을 부른다. 무엇을 적는지는 README.md의 '새 책 만들기'에 있다.
export const book = {};
/** 여러 번 나누어 적어도 된다 (이름과 장은 book.js, 인형극에 쓰는 것은 kit.js) */
export const open = (more) => Object.assign(book, more);
/** 장의 첫 장면 이름을 받아 장 이름을 준다 */
export const nameOf = (id) => { const c = book.chapters[id]; return c ? `${c.n}장 ${c.name}` : ''; };
