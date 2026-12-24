// 첫 화면: 이어서, 처음부터, 장 고르기, 모은 엔딩.
import { make, lastSave, resume, start, startFresh, change, set, ended, endings, ENDINGS } from './core.js';
import './keys.js';
import { book, nameOf } from './book.js';

/** 큰 그림. 세로 화면과 가로 화면이 다르다. */
export const picture = (name) => `<picture class="bg"><source media="(min-aspect-ratio: 1/1)" srcset="${book.ui}${name}-w.webp"><img src="${book.ui}${name}-t.webp" alt=""></picture>`;

/** scenes: 있는 장면. art: 그림의 갈래(play, paper). 무엇을 할지 고르면 첫 장면의 이름을 돌려준다. */
export function cover({ kind, line, scenes, art }) {
  const CHAPTERS = book.chapters, opening = Object.keys(CHAPTERS)[0], save = lastSave(), can = save && scenes[save.back] && CHAPTERS[save.first];
  const el = make('div', 'card cover'); el.dataset.kind = art; el.innerHTML = picture(art);
  const bg = el.firstChild;
  document.body.classList.add('at-title'); document.getElementById('play').append(el);

  return new Promise((done) => {
    const go = (begin) => { el.remove(); document.body.classList.remove('at-title'); done(begin()); };
    const button = (cls, text, note, act) => { const b = make('button', cls); b.append(make('span', '', text)); if (note) b.append(make('small', '', note)); b.onclick = act; return b; };
    /** 그림은 두고 그 위의 것만 갈아 끼운다. back이 있으면 왼쪽 위의 단추로 돌아간다. */
    const page = (name, back, head, ...rest) => {
      const top = make('nav', 'cover-top'), body = make('div', 'cover-body');
      const out = make(back ? 'button' : 'a', 'back', back ? '돌아간다' : '다른 방식으로 즐기기');
      if (back) out.onclick = back; else out.href = './';
      top.append(out); body.append(...rest); el.className = `card cover ${name}`; el.replaceChildren(bg, top, ...(head ? [head] : []), body); el.scrollTop = 0;
    };
    const home = (from) => {
      const head = make('header', 'cover-head'); head.innerHTML = `<h1 class="logo"><img src="${book.ui}logo.webp" width="1100" height="224" alt="${book.title}"></h1>`; head.append(make('p', 'kind', kind));
      const label = make('label', 'switch'); label.innerHTML = '<span>시간제한 없이 하기</span><input type="checkbox" role="switch">';
      const input = label.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
      const first = can ? button('main-go', '이어서 한다', nameOf(save.first), () => go(() => resume(save))) : button('main-go', '처음부터 한다', '', () => go(() => startFresh(opening)));
      const rows = make('div', 'rows'), pick = button('row', '장 고르기', '', chapters), seen = button('row', '모은 엔딩', endings(), shelf), strings = make('div', 'strings');
      if (can) rows.append(button('row', '처음부터 한다', '', () => go(() => startFresh(opening))));
      rows.append(pick, seen); strings.append(first, rows);
      page('cover-home', null, head, make('p', 'lead', line), strings, label);
      ({ pick, seen }[from] ?? first).focus({ preventScroll: true });
    };
    const chapters = () => {
      const list = make('div', 'tiles');
      for (const [id, { n, name, note, state }] of Object.entries(CHAPTERS)) {
        const b = make('button', 'tile'); b.dataset.scene = id;
        b.innerHTML = `<img src="${book.ui}${art}-${id}.webp" width="400" height="300" alt=""><b>${n}장</b><span>${name}${note ? `<small>${note}</small>` : ''}</span>`;
        b.onclick = () => go(() => start(id, state)); list.append(b);
      }
      page('cover-wide', () => home('pick'), null, make('h1', '', '장 고르기'), make('p', 'lead', '뒤의 장부터 시작하면 앞에서 겪었을 법한 일이 채워진다.'), list);
      list.firstChild.focus({ preventScroll: true });
    };
    const shelf = () => {
      const list = make('ol', 'shelf');
      for (const [n, name] of Object.entries(ENDINGS)) {
        const on = ended(n), li = make('li', on ? 'on' : 'off');
        li.innerHTML = `${on ? `<img src="${book.ui}end-${n}.webp" width="400" height="240" alt="">` : '<i class="none" aria-hidden="true">?</i>'}<span>${on ? name : '아직 보지 못한 엔딩'}</span>`; list.append(li);
      }
      page('cover-wide', () => home('seen'), null, make('h1', '', '모은 엔딩'), make('p', 'lead', `${book.words.count} 가지 가운데 ${Object.keys(ENDINGS).filter(ended).length}가지를 보았다.`), list);
      el.querySelector('.back').focus({ preventScroll: true });
    };
    home();
  });
}
