// 종이 인형극을 연다. 장마다 그림을 받고 장면을 잇는다.
import { stage, make } from './core.js';
import { start } from './start.js';
import { raise, stock } from './stage.js';

/** chapters: 장의 첫 장면 이름 → { scenes, ART(그 장에 쓰는 그림 이름들) }. 적은 차례가 이야기의 차례다 */
export function perform({ chapters, ...front }) {
  const ids = Object.keys(chapters);
  /** 장의 그림을 받는다. 다 받으면 다음 장의 것을 미리 받는다. */
  async function prepare(first) {
    const late = make('p', 'loading', '무대를 꾸미는 중'), timer = setTimeout(() => stage.parentElement.append(late), 300);
    for (;;) try { await stock(chapters[first].ART); break; } catch { late.textContent = '그림을 받지 못했다. 다시 받는 중'; await new Promise((r) => { setTimeout(r, 2000); }); }
    clearTimeout(timer); late.remove();
    const next = chapters[ids[ids.indexOf(first) + 1]]; if (next) stock(next.ART).catch(() => {});
  }
  raise();
  return start({ scenes: Object.assign({}, ...Object.values(chapters).map((c) => c.scenes)), prepare, art: 'paper', ...front });
}
