// 종이 인형극을 진짜 브라우저에서 갈림길마다 끝까지 논다. 저장소 맨 위에서: node tools/cuts/paper-check.mjs [--shots 폴더] [길 이름 ...]
// 오류, 멈춘 곳, 화면 밖으로 나간 말풍선, 말풍선이 가린 얼굴, 너무 작은 글씨를 찾는다. 걸리는 것이 있으면 끝에 1을 돌려준다.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2), dir = args.includes('--shots') ? args.splice(args.indexOf('--shots'), 2)[1] : null;
if (dir) mkdirSync(dir, { recursive: true });
/** picks: 갈림길에서 고를 번호를 차례로. lot: 뽑을 제비(0번이 검은 제비다). size: 화면. broke: 돈 없이 시작.
 *  ch: 시작하는 장(없으면 2). flags: 앞 장에서 가져온 값. drop: 끌어올리기를 못한다. on: 다음 장으로 넘어가는지도 본다.
 *  clumsy: 놀이를 일부러 못한다. straw: 뒤지기에서 제비를 만들지. ends: 끝났을 때 남아야 할 값 */
const ROUTES = {
  '나눔-나섬-남음': { size: [390, 844], picks: [0, 1, 0, 1], lot: 1, straw: true, on: true, ends: { next: 's28', path: 'stand', bond: 3, hangar: true, wound: 1 } },
  '나눔-바꿈-옮김': { size: [360, 640], picks: [0, 1, 2, 0], lot: 1, straw: true, ends: { path: 'swap', bond: 2, paid: true, wound: 0 } },
  '모름-지켜봄-밀고': { size: [430, 932], picks: [1, 1, 0], lot: 1, broke: true, ends: { path: 'silent', bond: 0, informer: true, turned: true } },
  '검정-싸움-거절': { size: [844, 390], picks: [1, 0, 1], lot: 0, broke: true, ends: { path: 'stand', bond: 3, mine: true, hangar: true } },
  '검정-간수-남음': { size: [1280, 800], picks: [0, 1, 1], lot: 0, ends: { path: 'silent', bond: 2, mine: true } },
  '검정-들킴-짐': { size: [390, 844], picks: [0, 0, 2, 0], lot: 0, straw: true, clumsy: true, ends: { path: 'stand', wound: 1, mine: true } },
  '검정-바꿈-남음': { size: [390, 700], picks: [1, 1, 2, 1], lot: 0, straw: true, ends: { path: 'swap', bond: 2, mine: true } },
  '3-담-옷': { ch: 3, size: [390, 844], picks: [0, 1, 1, 0], ends: { path: 'wall', ally: true } },
  '3-정문-동료': { ch: 3, size: [360, 640], picks: [0, 1, 0, 1], flags: { turned: true }, ends: { path: 'ward', ally: true, wound: 2, clues: 'ledger' } },
  '3-복도-옷': { ch: 3, size: [844, 390], picks: [0, 0, 0], flags: { informer: true }, ends: { path: 'ward', ally: true, wound: 1, clues: 'ledger' } },
  '3-머묾-덩치': { ch: 3, size: [1280, 800], picks: [1, 1, 0], flags: { cblock: true }, ends: { path: 'killer', ally: true, clues: 'photo,ledger' } },
  '3-머묾-마른': { ch: 3, size: [430, 932], picks: [1, 0, 0], drop: true, ends: { path: 'killer', ally: false, wound: 1, clues: 'ledger' } },
  '3-들킴': { ch: 3, size: [390, 700], picks: [0, 1, 1, 0], clumsy: true, ends: { path: 'wall', ally: false, wound: 1 } },
};
/** 쪽 안에서 도는 놀이꾼. 시간을 세 배로 돌린다. */
const PLAYER = (o) => `(() => {
  const o = ${JSON.stringify(o)}, X = 3, t0 = performance.now(), real = performance.now.bind(performance), later = window.setTimeout.bind(window), frame = window.requestAnimationFrame.bind(window);
  performance.now = () => t0 + (real() - t0) * X; window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / X, ...a); window.requestAnimationFrame = (f) => frame(() => f(performance.now()));
  Math.random = () => 0.1;
  localStorage.setItem('hell-play-set-v1', JSON.stringify({ timed: true, muted: true, speed: 0 }));
  const log = window.__log = { cues: 0, bad: [], done: false, last: '' }, seen = new Set(), picks = [...o.picks], chosen = {}; let down = '';
  const key = (k, up) => dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { key: k, bubbles: true, cancelable: true }));
  const holdKey = (k) => { if (down === k) return; if (down) key(down, true); down = k; if (k) key(k); };
  addEventListener('DOMContentLoaded', async () => {
    const stage = await import('/js/paper-stage.js'), { run } = await import('/js/play-engine.js'); let quiet = 0, before = '', order = ['벽', '나무 의자', '아래 침대', '담요 더미', '위 침대'];
    const look = () => {
      const s = stage.inspect(), b = s.bubble; if (!b || seen.has(b.text) || stage.cam.k !== 1) return; seen.add(b.text);
      const pad = 2 / b.size; if (b.x - b.w / 2 < b.x0 || b.x + b.w / 2 > b.x1 || b.y < b.y0 || b.y + b.h > b.y1) log.bad.push('밖으로 나감: ' + b.text);
      for (const h of b.heads) { const fx = Math.max(0, Math.abs(h.x - b.x) - b.w / 2), y0 = h.y + h.tall * 0.25, y1 = h.y + h.tall; if (fx < h.r * 0.45 && b.y < y1 && b.y + b.h > y0) log.bad.push('얼굴 가림(' + h.who + '): ' + b.text); }
      if (b.px < 13) log.bad.push('작은 글씨 ' + b.px.toFixed(1) + 'px: ' + b.text);
    };
    later(function turn() {
      later(turn, 40);
      const cue = stage.cv.dataset.cue || '', card = document.querySelector('.card'), q = (s) => [...document.querySelectorAll(s)];
      const now = (document.getElementById('say').textContent || '') + cue + q('.card h1').map((e) => e.textContent); quiet = now === before ? quiet + 1 : 0; before = now; log.last = now;
      if (quiet > 250 && !log.done) { log.bad.push('멈춤: ' + now); log.done = true; }
      if (log.done) return;
      if (card) { const title = card.querySelector('h1').textContent; if (o.ch ? /넘었다$/.test(title) : title === '우리 속') { log.ends = { ...run.flags, path: run.path, wound: run.wound, ally: run.ally, clues: run.clues.join() }; if (o.on) q('.card .ribbon')[0].click(); else log.done = true; return; } q('.card .ribbon').find((b) => b.textContent.includes(o.broke ? '빈털터리' : (o.ch ?? 2) + '장을 시작'))?.click(); later(() => Object.assign(run.flags, o.flags), 0); return; }
      if (log.ends && now.includes('폭동이 발생했다')) { log.ends.next = run.first; log.done = true; return; }
      if (cue === 'search') { if (!o.straw) q('.ui .next')[0].click(); else if (quiet > 4 || !log.search) { log.search = true; const n = order.shift(); q('.spot').find((b) => b.textContent === n)?.click(); } return; }
      if (cue === 'lot') { if (quiet > 25) q('.aid')[o.lot]?.click(); return; }
      if (cue === 'slide' || cue === 'still') { holdKey(o.clumsy || cue === 'slide' ? ' ' : ''); if (o.clumsy && cue === 'still' && quiet % 12 === 0) holdKey(''); return; }
      const aid = (i) => q('.aid')[i]?.click();
      if (cue === 'charge') { holdKey(' '); return; }
      if (cue === 'sawL' || cue === 'sawR') { aid(+(cue === 'sawR')); return; }
      if (cue === 'climbL' || cue === 'climbR') { if (!o.clumsy) aid(+(cue === 'climbR')); return; }
      if (cue === 'freeze') { if (o.clumsy) { aid(0); aid(1); } return; }
      if (cue === 'haul') { if (!o.drop) aid(0); return; }
      if (cue === 'duck') { holdKey(o.clumsy ? '' : 'ArrowDown'); return; } if (cue === 'pull') { holdKey('ArrowLeft'); return; }
      holdKey('');
      const cut = q('.ui .act')[0]; if (cut) { cut.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return; }
      const opts = q('.ui .ribbon'); if (opts.length) { if (quiet > 8 && quiet % 4 === 0) { const what = opts.map((b) => b.textContent).join(); chosen[what] ??= picks.shift() ?? 0; opts[chosen[what]].click(); } return; }
      const next = q('.ui .next').some((b) => getComputedStyle(b).visibility !== 'hidden'); if (!next) return;
      if (quiet < 14) { if (quiet > 9) look(); return; }
      log.cues++; window.__shot = (window.__shot || 0) + 1; document.getElementById('play').click(); before = '';
    }, 100);
  });
})()`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const server = createServer((q, r) => { try { const f = normalize(join(ROOT, decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(ROOT)) throw 0; r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const home = mkdtempSync(join(tmpdir(), 'paper-'));
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${home}`, '--no-first-run', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', 'about:blank']);
const finish = (code) => { server.close(); chrome.on('exit', () => { rmSync(home, { recursive: true, force: true, maxRetries: 5 }); process.exit(code); }); chrome.kill(); };
const url = await new Promise((r) => { let s = ''; chrome.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); });
const ws = new WebSocket(url); await new Promise((r) => { ws.onopen = r; });
let n = 0; const waits = {}, faults = {};
ws.onmessage = (e) => { const d = JSON.parse(e.data); if (d.method === 'Runtime.exceptionThrown') (faults[d.sessionId] ??= []).push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); if (d.method === 'Network.responseReceived' && d.params.response.status >= 400) (faults[d.sessionId] ??= []).push(`${d.params.response.status} ${d.params.response.url}`); waits[d.id]?.(d.result ?? d); };
const send = (method, params = {}, sessionId) => new Promise((r) => { waits[++n] = r; ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
const rest = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function walk(name, o) {
  const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }), cmd = (m, p) => send(m, p, sessionId), ev = async (x) => (await cmd('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
  const [width, height] = o.size;
  await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1000 });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: PLAYER(o) });
  await cmd('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/puppet.html` });
  let log, shot = -1, k = 0; const began = Date.now();
  do {
    await rest(dir ? 120 : 300); log = await ev('window.__log');
    if (dir && log) { const key = await ev('JSON.stringify([window.__shot, document.getElementById("say").textContent, document.querySelector("canvas")?.dataset.cue])'); if (key !== shot) { shot = key; await rest(190); const p = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (p.data) writeFileSync(join(dir, `${name}-${String(k++).padStart(2, '0')}.jpg`), Buffer.from(p.data, 'base64')); } }
  } while (!log?.done && Date.now() - began < 60000);
  const bad = [...(log?.bad ?? []), ...(faults[sessionId] ?? [])]; if (!log?.done) bad.push(`시간 초과: ${log?.last}`);
  for (const [q, v] of Object.entries(o.ends)) if ((log?.ends?.[q] ?? 0) !== v) bad.push(`끝난 값이 다르다: ${q} = ${log?.ends?.[q]} (맞는 값 ${v})`);
  console.log(`${name} ${width}x${height}: 장면 ${log?.cues}, ${((Date.now() - began) / 1000).toFixed(0)}초${bad.length ? `\n  ${bad.join('\n  ')}` : ', 이상 없음'}`);
  return bad.length;
}
const list = Object.entries(ROUTES).filter(([k]) => !args.length || args.includes(k));
const found = await Promise.all(list.map(([k, o]) => walk(k, o)));
finish(found.some(Boolean) ? 1 : 0);
