// 메뉴: 놀이를 잠깐 멈춘다. 인터랙티브와 종이 인형극이 함께 쓴다.
import { run, set, change, make, leave, CLUES } from './play-engine.js';

/** nameOf: 장의 첫 장면 이름을 받아 장 이름을 주는 함수 */
export function menu(nameOf) {
  const opener = document.getElementById('menu');
  opener.onclick = () => {
    if (run.paused) return;
    run.paused = true;
    const before = document.activeElement;
    const box = make('div', 'menu'), pane = make('div', 'pane'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '메뉴');
    const close = () => { box.remove(); removeEventListener('keydown', key, true); run.paused = false; if (before !== opener && before?.isConnected) before.focus({ preventScroll: true }); else opener.blur(); };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
      if (e.key === 'Tab') { // 메뉴 밖으로 나가지 않게
        const all = [...box.querySelectorAll('button')], at = all.indexOf(document.activeElement), to = e.shiftKey ? at - 1 : at + 1;
        if (to < 0 || to >= all.length) { e.preventDefault(); all.at(to < 0 ? -1 : 0).focus(); }
      }
    };
    const item = (text, act) => { const b = make('button', 'line', text); b.onclick = act; return b; };
    const pickRow = (name, options, now, act) => {
      const row = make('div', 'pick'), seg = make('div', 'seg'); row.append(make('span', '', name), seg); row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
      for (const [text, v] of options) { const b = make('button', '', text); b.setAttribute('aria-pressed', v === now); b.onclick = () => { act(v); row.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b)); }; seg.append(b); }
      return row;
    };
    const clues = make('div', 'clues'); clues.append(make('h3', '', `단서 ${run.clues.length}/${Object.keys(CLUES).length}`));
    const ul = make('ul'); for (const c of run.clues) ul.append(make('li', '', CLUES[c])); if (!run.clues.length) ul.append(make('li', 'dimmed', '아직 찾지 못했다'));
    clues.append(ul);
    const go = item('계속한다', close); go.classList.add('go');
    pane.append(make('h2', '', nameOf(run.first) || '메뉴'), go, 
      ...(run.saved ? [item('마지막 갈림길로', () => leave('fork'))] : []), item('이 방식의 첫 화면으로', () => leave('title')), item('다른 방식으로 즐기기', () => { location.href = './'; }),
      pickRow('소리', [['켜기', false], ['끄기', true]], set.muted, (muted) => change({ muted })),
      pickRow('글 빠르기', [['보통', 1], ['빠르게', 2.5], ['한꺼번에', 0]], set.speed, (speed) => change({ speed })),
      pickRow('시간제한', [['있음', true], ['없음', false]], set.timed, (timed) => change({ timed })), clues);
    box.onclick = (e) => { if (e.target === box) close(); };
    box.append(pane); document.getElementById('play').append(box); addEventListener('keydown', key, true);
    pane.querySelector('button').focus({ preventScroll: true });
  };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !run.paused && !document.body.classList.contains('at-title') && !document.querySelector('.card')) opener.click(); });
}
