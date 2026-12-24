// 종이 인형극을 진짜 브라우저에서 갈림길마다 끝까지 논다. 저장소 맨 위에서: node tools/paper-check.mjs <책> [--shots 폴더] [--size 390x844] [--again] [길 이름 ...]
// 놀아 볼 길은 books/<책>/routes.js에 적는다. <책>은 book.js에 적은 id와 같다.
// 오류, 멈춘 곳, 화면 밖으로 나간 말풍선, 말풍선이 가린 얼굴, 너무 작은 글씨를 찾는다. 걸리는 것이 있으면 끝에 1을 돌려준다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, serve, chrome } from './browser.mjs';

const args = process.argv.slice(2), again = args.includes('--again') && !!args.splice(args.indexOf('--again'), 1), dir = args.includes('--shots') ? args.splice(args.indexOf('--shots'), 2)[1] : null;
const only = args.includes('--size') ? args.splice(args.indexOf('--size'), 2)[1].split('x').map(Number) : null;
if (dir) mkdirSync(dir, { recursive: true });
/** 길 하나에 적는 것
 *  ch: 시작하는 장의 첫 장면. at, upto: 장의 한가운데서 시작하거나 끝낸다. on: 다음 장으로 넘어가는지도 본다. size: 화면
 *  picks: 갈림길에서 고를 번호를 차례로. flags, clues: 앞 장에서 가져온 값. ends: 끝났을 때 남아야 할 값
 *  clumsy: 놀이를 일부러 못한다. dropHaul: 끌어올리기만 못한다. lot: 뽑을 제비(점검할 때는 늘 0번이 하나뿐인 제비다). search: 방을 뒤질지. spot: 뛰어내릴 곳. jobs: 'job0, job1, …' 신호마다 목록에서 고를 줄의 첫머리
 *  --again: 마디마다 움직임이 멎는지, 다시 보기가 같은 모습으로 끝나는지 본다. 세 배쯤 오래 걸린다 */
const BOOK = args.shift();
if (!BOOK || !existsSync(join(ROOT, `books/${BOOK}/routes.js`))) { console.error('책을 적는다. 예: node tools/paper-check.mjs hell'); process.exit(2); }
const { routes, page, state, order } = await import(`../books/${BOOK}/routes.js`), slot = readFileSync(join(ROOT, page), 'utf8').match(/data-slot="([^"]*)"/)?.[1] ?? '';
/** 쪽 안에서 도는 놀이꾼. 시간을 세 배로 돌린다. */
const PLAYER = (o) => `(() => {
  const same = (a, b) => { const n = /-?[0-9.]+/g, x = a.match(n), y = b.match(n); return a.replace(n, '') === b.replace(n, '') && x.every((v, i) => Math.abs(v - y[i]) <= (Math.abs(v) > 2 ? 1 : 0.11)); }; // 반올림 차이는 봐준다
  const o = ${JSON.stringify(o)}, X = 3, t0 = performance.now(), real = performance.now.bind(performance), later = window.setTimeout.bind(window), frame = window.requestAnimationFrame.bind(window);
  performance.now = () => t0 + (real() - t0) * X; window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / X, ...a); window.requestAnimationFrame = (f) => frame(() => f(performance.now()));
  Math.random = () => 0.1;
  localStorage.setItem(o.book + '-play-set-v1', JSON.stringify({ timed: true, muted: true, speed: 0 }));
  const save = o.book + '-play-save-v1' + o.slot;
  if (o.at && !localStorage.getItem(save)) { const kept = { ...o.state, alert: 10, wound: 0, clues: [], path: '', flags: o.flags ?? {} }; localStorage.setItem(save, JSON.stringify({ back: o.at, saved: kept, first: o.ch, begin: kept })); }
  const log = window.__log = { cues: 0, bad: [], done: false, last: '' }, seen = new Set(), picks = [...o.picks], chosen = {}; let down = '';
  const key = (k, up) => dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { key: k, bubbles: true, cancelable: true }));
  const holdKey = (k) => { if (down === k) return; if (down) key(down, true); down = k; if (k) key(k); };
  addEventListener('DOMContentLoaded', async () => {
    const stage = await import('/engine/stage.js'), { run, lastSave } = await import('/engine/core.js'); let quiet = 0, before = '', order = [...o.order];
    const look = () => {
      const s = stage.inspect(), b = s.bubble; if (!b || seen.has(b.text) || stage.cam.k !== 1) return; seen.add(b.text);
      const pad = 2 / b.size; if (b.x - b.w / 2 < b.x0 || b.x + b.w / 2 > b.x1 || b.y < b.y0 || b.y + b.h > b.y1) log.bad.push('밖으로 나감: ' + b.text);
      for (const h of b.heads) { const fx = Math.max(0, Math.abs(h.x - b.x) - b.w / 2), y0 = h.y + h.tall * 0.25, y1 = h.y + h.tall; if (fx < h.r * 0.45 && b.y < y1 && b.y + b.h > y0) log.bad.push('얼굴 가림(' + h.who + '): ' + b.text); }
      if (b.px < 13) log.bad.push('작은 글씨 ' + b.px.toFixed(1) + 'px: ' + b.text);
    };
    const ending = (title) => { log.from = run.first; log.ends = { ...run, ...run.flags, path: run.path, wound: run.wound, clues: run.clues.join(), card: title }; };
    later(function turn() {
      later(turn, 40);
      if (o.upto && run.first && !document.querySelector('.card') && lastSave()?.back === o.upto) { ending(''); log.done = true; return; }
      const cue = stage.cv.dataset.cue || '', card = document.querySelector('.card'), q = (s) => [...document.querySelectorAll(s)];
      const now = (document.getElementById('say').textContent || '') + cue + q('.card h1').map((e) => e.textContent); quiet = now === before ? quiet + 1 : 0; before = now; log.last = now;
      if (quiet > 250 && !log.done) { log.bad.push('멈춤: ' + now); log.done = true; }
      if (log.done) return;
      if (card) { const title = card.querySelector('h1').textContent; if (card.matches('.report, .finale')) { if (!log.ends) ending(title); if (o.on) q('.card .ribbon')[0].click(); else log.done = true; return; } if (!card.matches('.cover')) return; const want = o.at ? q('.main-go')[0] : q('.tile[data-scene=' + o.ch + ']')[0]; if (!want) { q('.cover .row').find((b) => b.textContent.includes('장 고르기'))?.click(); return; } want.click(); later(() => { Object.assign(run.flags, o.flags); if (o.clues) run.clues = [...o.clues]; }, 0); return; }
      if (log.ends && run.first !== log.from) { log.ends.next = run.first; log.done = true; return; }
      if (cue === 'search') { if (!o.search) q('.ui .next')[0].click(); else if (quiet > 4 || !log.search) { log.search = true; const n = order.shift(); q('.spot').find((b) => b.textContent === n)?.click(); } return; }
      if (cue === 'lot') { if (quiet > 25) q('.aid')[o.lot]?.click(); return; }
      if (cue === 'slide' || cue === 'still') { holdKey(o.clumsy || cue === 'slide' ? ' ' : ''); if (o.clumsy && cue === 'still' && quiet % 12 === 0) holdKey(''); return; }
      const aid = (i) => q('.aid')[i]?.click(), enter = (e) => e?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })), act = () => enter(q('.ui .act')[0]);
      if (cue.startsWith('mug')) { if (o.clumsy || cue === 'mugok') { if (quiet > 8 && quiet % 8 === 0) act(); } else if (quiet % 4 === 0) aid(+cue[3]); return; }
      if (cue.startsWith('lie')) { const all = q('.note'), lie = all[+cue[3]]; ((o.clumsy && all.find((b) => b !== lie && !b.disabled)) || lie).click(); return; }
      if (cue === 'dash' || cue === 'grab' || cue === 'ready') { if (o.clumsy) { if (quiet % 8 === 0) aid(1); } else if (cue === 'grab') aid(1); else if (cue === 'dash') aid(0); return; }
      if (cue.startsWith('hide')) { if (!o.clumsy) aid(+cue[4]); return; } if (cue === 'hidden') return;
      if (cue.startsWith('leap')) { if (quiet > 8) { if (+cue[4] === o.spot) aid(0); else act(); } return; }
      if (cue.startsWith('job')) { if (quiet > 6 && quiet % 6 === 0) { const want = o.jobs[+cue.slice(3)]; q('.jobs .line').find((b) => b.textContent.startsWith(want) && !b.disabled)?.click(); } return; }
      if (cue === 'press' || cue === 'ease') { holdKey(!o.clumsy && cue === 'press' ? ' ' : ''); return; }
      if (cue === 'memo' || cue === 'cutok' || (o.clumsy && cue.startsWith('cut'))) { if (quiet > 10 && quiet % 8 === 0) act(); return; }
      if (cue.startsWith('cut')) { if (quiet % 3 === 0) aid(+cue[3]); return; }
      if (cue === 'go' || (o.clumsy && cue === 'still2')) { aid(0); return; } if (cue === 'still2' || cue === 'moving') return;
      if (cue === 'footL' || cue === 'footR') { if (!o.clumsy && !(log.foot > performance.now())) { log.foot = performance.now() + 260; aid(+(cue === 'footR')); } return; } if (cue === 'steady') return;
      if (cue === 'listen' || cue === 'turning' || cue === 'damp') { if (o.clumsy && cue === 'turning' && quiet % 9 === 0) aid(0); return; }
      if (cue === 'knockD' || cue === 'knockB') { if (quiet % 3 === 0) { if (o.clumsy && !log.off) { log.off = true; aid(0); act(); } else aid(+(cue === 'knockB')); } return; }
      if (cue === 'send') { if (quiet % 4 === 0) act(); return; }
      if (cue === 'close') return; if (cue === 'pin') { if (!o.clumsy) aid(0); return; }
      if (cue === 'peek') { if (o.clumsy && quiet % 10 === 0) aid(0); return; } if (cue.startsWith('dab')) { if (quiet % 3 === 0) aid(+cue[3]); return; }
      if (cue === 'hold' || cue === 'breathe') { holdKey(cue === 'hold' && !o.clumsy ? ' ' : ''); return; }
      if (cue === 'walk' || cue === 'low') { holdKey(o.clumsy ? (Math.floor(performance.now() / 400) % 5 ? ' ' : '') : cue === 'walk' ? ' ' : ''); return; }
      if (cue.startsWith('row')) { holdKey(o.clumsy || cue === 'row' ? '' : cue === 'rowE' ? 'ArrowRight' : 'ArrowLeft'); return; }
      if (cue.startsWith('dig')) { const [good, bad, floor] = cue.slice(3).split(':').map(Number); if (quiet % 5 === 0) { const dirt = q('.aid').findIndex((b, i) => i < floor && !b.disabled); aid(!o.clumsy ? good : bad >= 0 ? bad : dirt >= 0 ? dirt : good); } return; }
      if (cue.startsWith('evid')) { if (quiet > 6 && quiet % 6 === 0) { const good = +cue.slice(4), all = q('.jobs .line:not(.pass)'); (o.clumsy ? all.find((b, i) => i !== good && !b.disabled) : all[good] ?? q('.jobs .pass')[0])?.click(); } return; }
      if (cue === 'lids') { if (!o.clumsy && quiet % 3 === 0) aid(0); return; } if (cue === 'glare') return;
      if (cue === 'charge') { holdKey(' '); return; }
      if (cue === 'sawL' || cue === 'sawR') { aid(+(cue === 'sawR')); return; }
      if (cue === 'climbL' || cue === 'climbR') { if (!o.clumsy) aid(+(cue === 'climbR')); return; }
      if (cue === 'freeze') { if (o.clumsy) { aid(0); aid(1); } return; }
      if (cue === 'haul') { if (!o.dropHaul) aid(0); return; }
      if (cue === 'duck') { holdKey(o.clumsy ? '' : 'ArrowDown'); return; } if (cue === 'pull') { holdKey('ArrowLeft'); return; }
      holdKey('');
      const cut = q('.ui .act')[0]; if (cut) { enter(cut); return; }
      const opts = q('.ui .ribbon'); if (opts.length) { if (quiet > 8 && quiet % 4 === 0) { const what = opts.map((b) => b.textContent).join(); chosen[what] ??= picks.shift() ?? 0; opts[chosen[what]].click(); } return; }
      const next = q('.ui .next').some((b) => getComputedStyle(b).visibility !== 'hidden'); if (!next) return;
      if (quiet < 14) { if (quiet > 9) look(); return; }
      if (o.again) { // 마디마다 다 멈추는지, 다시 보기를 눌러도 같은 모습으로 끝나는지 본다
        const knob = q('.replay')[0], s = stage.inspect(); if (!knob) { if (quiet > 300) { log.bad.push('멈추지 않는다: ' + now); before = ''; o.first = null; document.getElementById('play').click(); } return; }
        if (!o.first) { o.first = s.pose; log.again = (log.again || 0) + 1; knob.click(); if (q('.replay').length) log.bad.push('다시 보기가 사라지지 않는다'); return; }
        if (!same(o.first, s.pose)) log.bad.push('다시 본 뒤가 다르다: ' + now + ' ' + o.first + ' → ' + s.pose); o.first = null;
      }
      if (o.shots && !o.again) { if (!q('.replay')[0] && quiet < 150) return; const n = log.cues + 1; if (window.__want !== n) { window.__want = n; return; } if (window.__took !== n) return; } // 움직임이 멎은 모습을 찍고 넘어간다
      log.cues++; document.getElementById('play').click(); before = '';
    }, 100);
  });
})()`;

const [server, app] = await Promise.all([serve(), chrome()]);
const ws = new WebSocket(app.url); await new Promise((r) => { ws.onopen = r; });
let n = 0; const waits = {}, faults = {};
ws.onmessage = (e) => { const d = JSON.parse(e.data); if (d.method === 'Runtime.exceptionThrown') (faults[d.sessionId] ??= []).push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) (faults[d.sessionId] ??= []).push(`${d.params.response.status} ${d.params.response.url}`); waits[d.id]?.(d.result ?? d); };
const send = (method, params = {}, sessionId) => new Promise((r) => { waits[++n] = r; ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
const rest = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function walk(name, o) {
  const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), cmd = (m, p) => send(m, p, sessionId), ev = async (x) => (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
  const [width, height] = only ?? o.size;
  await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1000 });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: PLAYER({ ...o, book: BOOK, slot, state, order, again, shots: !!dir }) });
  await cmd('Page.navigate', { url: server.home + page });
  let log, shot = -1, k = 0; const began = Date.now();
  do {
    await rest(dir ? 120 : 300); log = await ev('window.__log');
    if (dir && log) { const key = await ev('window.__want'); if (key && key !== shot) { shot = key; const p = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (p.data) writeFileSync(join(dir, `${name}-${String(k++).padStart(2, '0')}.jpg`), Buffer.from(p.data, 'base64')); await ev(`window.__took = ${key}`); } }
  } while (!log?.done && !faults[sessionId]?.length && Date.now() - began < (again || dir ? 170000 : 60000)); // 스크립트가 틀렸으면 기다리지 않는다
  const bad = [...(log?.bad ?? []), ...(faults[sessionId] ?? [])]; if (!log?.done) bad.push(`시간 초과: ${log?.last}`);
  for (const [q, v] of Object.entries(o.ends)) if (JSON.stringify(log?.ends?.[q] ?? 0) !== JSON.stringify(v)) bad.push(`끝난 값이 다르다: ${q} = ${log?.ends?.[q]} (맞는 값 ${v})`);
  console.log(`${name} ${width}x${height}: 장면 ${log?.cues},${again ? ` 다시 보기 ${log?.again},` : ''} ${((Date.now() - began) / 1000).toFixed(0)}초${bad.length ? `\n  ${bad.join('\n  ')}` : ', 이상 없음'}`);
  return bad.length;
}
const list = Object.entries(routes).filter(([k]) => !args.length || args.includes(k));
const found = await Promise.all(list.map(([k, o]) => walk(k, o)));
server.close(); await app.close();
process.exit(found.some(Boolean) ? 1 : 0);
