// 인터랙티브와 종이 인형극의 첫 화면: 이어서, 처음부터, 장 고르기, 모은 엔딩.
import { make, lastSave, resume, start, startFresh, change, set, ended, endings, ENDINGS } from './play-engine.js';
import './keys.js';
import { CHAPTERS, nameOf } from './chapters.js';

const NEXT = '<svg class="go-on" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3"/></svg>';

/** scenes: 있는 장면. art: 장 그림의 갈래(play, paper). 무엇을 할지 고르면 첫 장면의 이름을 돌려준다. */
export function cover({ kind, line, scenes, art }) {
  const save = lastSave(), can = save && scenes[save.back] && CHAPTERS[save.first];
  const el = make('div', 'card cover'); el.dataset.kind = art;
  document.body.classList.add('at-title'); document.getElementById('play').append(el);

  return new Promise((done) => {
    const go = (begin) => { el.remove(); document.body.classList.remove('at-title'); done(begin()); };
    const button = (cls, text, note, act) => {
      const b = make('button', cls); b.append(make('span', '', text)); if (note) b.append(make('small', '', note));
      b.insertAdjacentHTML('beforeend', NEXT); b.onclick = act; return b;
    };
    /** 한 겹을 갈아 끼운다. back이 있으면 왼쪽 위의 단추로 돌아간다. */
    const page = (name, back, title, ...rest) => {
      const top = make('nav', 'cover-top'), body = make('div', 'cover-body');
      const out = make(back ? 'button' : 'a', 'back', back ? '돌아간다' : '다른 방식으로 즐기기');
      if (back) out.onclick = back; else out.href = './';
      top.append(out); body.append(title, ...rest); el.className = `card cover ${name}`; el.replaceChildren(top, body); el.scrollTop = 0;
    };
    const home = (from) => {
      const h = make('h1', 'logo'); h.innerHTML = '<img src="images/ui/logo.webp" width="1160" height="244" alt="지옥섬 대탈출">';
      const label = make('label', 'switch'); label.innerHTML = '<span>시간제한 없이 하기</span><input type="checkbox" role="switch">';
      const input = label.querySelector('input'); input.checked = !set.timed; input.onchange = () => change({ timed: !input.checked });
      const first = can ? button('main-go', '이어서 한다', nameOf(save.first), () => go(() => resume(save))) : button('main-go', '처음부터 한다', '', () => go(() => startFresh('c1')));
      const rows = make('div', 'rows'), pick = button('row', '장 고르기', '', chapters), seen = button('row', '모은 엔딩', endings(), shelf);
      if (can) rows.append(button('row', '처음부터 한다', '', () => go(() => startFresh('c1'))));
      rows.append(pick, seen);
      page('cover-home', null, h, make('p', 'kind', kind), make('p', 'line', line), first, rows, label);
      ({ pick, seen }[from] ?? first).focus({ preventScroll: true });
    };
    const chapters = () => {
      const list = make('div', 'tiles');
      for (const [id, { n, name, note, state }] of Object.entries(CHAPTERS)) {
        const b = make('button', 'tile'); b.dataset.scene = id;
        b.innerHTML = `<img src="images/ui/${art}-${id}.webp" width="400" height="300" alt=""><b>${n}장</b><span>${name}${note ? `<small>${note}</small>` : ''}</span>`;
        b.onclick = () => go(() => start(id, state)); list.append(b);
      }
      page('cover-wide', () => home('pick'), make('h1', '', '장 고르기'), make('p', 'line', '뒤의 장부터 시작하면 앞에서 겪었을 법한 일이 채워진다.'), list);
      list.firstChild.focus({ preventScroll: true });
    };
    const shelf = () => {
      const list = make('ol', 'shelf');
      for (const [n, name] of Object.entries(ENDINGS)) { const on = ended(n); list.append(make('li', on ? 'on' : '', on ? name : '아직 보지 못한 엔딩')); }
      page('cover-wide', () => home('seen'), make('h1', '', '모은 엔딩'), make('p', 'line', `일곱 가지 가운데 ${Object.keys(ENDINGS).filter(ended).length}가지를 보았다.`), list);
      el.querySelector('.back').focus({ preventScroll: true });
    };
    home();
  });
}
