// 코드로 그린 말풍선을 진짜 브라우저에서 잰다. 저장소 맨 위에서: node tools/cuts/check.mjs [칸 ...] [--shots 폴더]
// 글이 칸 밖으로 잘리는지, 얼굴(눈과 입)이나 다른 말풍선을 가리는지, 글씨가 너무 작은지, 빈 말풍선이 있는지 본다. 걸리는 것이 있으면 끝에 1을 돌려준다.
// 크롬이 다른 곳에 있으면 CHROME=/경로 로 알려 준다.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUBBLES } from '../../js/play-bubbles.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SIZES = [[360, 640], [390, 844], [430, 932], [844, 390], [1280, 800]], LEAST = 11.5;
const args = process.argv.slice(2), dir = args.includes('--shots') ? args.splice(args.indexOf('--shots'), 2)[1] : null;
if (dir) mkdirSync(dir, { recursive: true });

/** 장면에 적힌 say: [...]를 모두 모은다. 갈림에 따라 글이 달라지는 칸은 그 가짓수만큼 나온다. */
function lines() {
  const out = new Map();
  for (const f of readdirSync(join(ROOT, 'js')).filter((n) => /^play-ch.*\.js$/.test(n))) {
    const s = readFileSync(join(ROOT, 'js', f), 'utf8');
    for (const m of s.matchAll(/(?:beat|show)\((\d+), '([A-Z])'/g)) {
      const end = s.indexOf('\n', m.index), row = s.slice(m.index, end), next = row.slice(8).search(/(?:beat|show)\(\d+, '/), one = next < 0 ? row : row.slice(0, next + 8);
      const said = [...one.matchAll(/say: /g)].flatMap((q) => lists(one.slice(q.index + 5)));
      const after = said.length ? [] : lists((s.slice(m.index).match(/^[^\n]*\n(?:(?!.*(?:beat|show)\()[^\n]*\n){0,12}?[^\n]*await speak\((\[.*)/) ?? [])[1] ?? '').slice(0, 1);
      for (const say of [...said, ...after]) out.set(m[1] + m[2] + JSON.stringify(say), [+m[1], m[2], say]);
    }
  }
  return [...out.values()];
}
/** 'a ? [..] : [..], 다른 것' 에서 배열들을 꺼낸다. */
function lists(s) {
  const out = []; let depth = 0, from = 0, quote = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (`'"\``.includes(c)) quote = c;
    else if (c === '[') { if (!depth++) from = i; } else if (c === ']') { if (!--depth) { try { out.push(Function(`return ${s.slice(from, i + 1)}`)()); } catch { out.push(...branches(s.slice(from, i + 1))); } } } else if (!depth && (c === ',' || c === '}')) break;
  }
  const text = (v) => (typeof v === 'string' ? v : '글이 장면에서\n정해지는 자리'); // 변수로 넘기는 글은 견본으로 잰다
  return out.filter((l) => l.length).map((l) => l.map((v) => (Array.isArray(v) ? [v[0], text(v[1])] : v)));
}
/** 배열 안에 갈림(a ? 'x' : 'y')이 있으면 두 가지로 푼다. */
function branches(s) {
  return [true, false].flatMap((yes) => { try { return [Function('_', `with (_) return ${s}`)(new Proxy({}, { has: (_, k) => k !== 'undefined', get: (_, k) => (k === Symbol.unscopables ? undefined : deep(yes)) }))]; } catch { return []; } });
}
const deep = (yes) => (yes ? new Proxy(() => deep(true), { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : deep(true)) }) : 0);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = createServer((q, r) => {
  const path = normalize(decodeURIComponent(q.url.split('?')[0]));
  try { const body = readFileSync(join(ROOT, path)); r.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const home = `http://127.0.0.1:${server.address().port}/play.html`;

const profile = mkdtempSync(join(tmpdir(), 'cuts-'));
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const root = await new Promise((done, fail) => { let s = ''; chrome.on('error', fail); chrome.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) done(m[0]); }); });
const base = new URL(root).host, main = new WebSocket(root), made = [];
await new Promise((r) => { main.onopen = r; });
main.onmessage = (m) => made.shift()(JSON.parse(m.data).result.targetId);
/** 창을 따로 띄운다. 같은 창의 뒤에 숨은 탭은 화면을 그리지 않고 시계도 느리다. */
const open = () => new Promise((r) => { made.push(r); main.send(JSON.stringify({ id: made.length, method: 'Target.createTarget', params: { url: 'about:blank', newWindow: true } })); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tab(w, h) {
  const ws = new WebSocket(`ws://${base}/devtools/page/${await open()}`), wait = {};
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data); wait[d.id]?.(d.result ?? d); };
  const send = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: home }); // 첫 화면이 뜨기를 기다렸다가 치운다
  for (let i = 0; i < 100; i++) { await sleep(150); const r = await send('Runtime.evaluate', { expression: "(() => { const c = document.querySelector('.card'); c?.remove(); return !!c; })()", returnByValue: true }); if (r.result?.value) break; }
  return { send, run: async (f, ...a) => { const r = await send('Runtime.evaluate', { expression: `(${f})(${a.map((v) => JSON.stringify(v)).join(',')})`, awaitPromise: true, returnByValue: true }); return r.result?.value?.no ? r.result.value : { no: [`오류 ${r.exceptionDetails?.exception?.description ?? ''}`] }; } };
}

/** 브라우저 안에서 도는 부분: 칸 하나를 띄우고 잰다. */
async function measure(p, k, say, least) {
  const e = await import('/js/play-engine.js'), { lifeOf } = await import('/js/play-motion.js');
  e.set.speed = 0; e.show(p, k, { say }); await e.speak(say); await document.fonts.ready; await new Promise(requestAnimationFrame);
  for (const a of document.getAnimations()) { try { a.finish(); } catch { /* 끝없이 도는 움직임 */ } }
  const el = [...document.querySelectorAll('.shot')].at(-1), box = el.querySelector('.bubbles').getBoundingClientRect(), u = e.shot.scale / 2, dx = e.shot.dx - 4, m = lifeOf(p + k), no = [];
  const faces = [...(m?.eyes ?? []), ...(m?.mouths ?? []).map((o) => o.at)].map(([a, b, c, d]) => [a * u + dx, b * u - 4, c * u + dx, d * u - 4]);
  const all = [...el.querySelectorAll('.bubble')].map((b) => { const r = b.querySelector('p').getBoundingClientRect(); return { b, text: b.textContent, r: [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top], size: parseFloat(getComputedStyle(b.querySelector('p')).fontSize) }; });
  const hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
  if (all.length !== say.length) no.push(`말풍선이 ${all.length}개`);
  for (const o of all) {
    if (!o.b.classList.contains('on') || !o.text.trim()) no.push('빈 말풍선');
    if (o.r[0] < 1 || o.r[1] < 0 || o.r[2] > box.width - 1 || o.r[3] > box.height) no.push(`잘림: ${o.text}`);
    if (faces.some((f) => hit(o.r, f))) no.push(`얼굴을 가림: ${o.text}`);
    if (all.some((q) => q !== o && hit(q.r, o.r))) no.push(`서로 겹침: ${o.text}`);
    if (o.size < least) no.push(`글씨가 작음 ${o.size.toFixed(1)}: ${o.text}`);
  }
  return { no };
}

const jobs = lines().filter(([p, k]) => !args.length || args.includes(p + k));
const missed = Object.keys(BUBBLES).filter((id) => (!args.length || args.includes(id)) && !jobs.some(([p, k]) => p + k === id));
let bad = 0;
const sizes = dir ? [SIZES[1]] : SIZES, HANDS = dir ? 4 : 1; // 사진은 휴대폰 크기 하나로만, 여럿이 나누어 찍는다
await Promise.all(sizes.flatMap((size) => Array.from({ length: HANDS }, (_, i) => [size, i])).map(async ([[w, h], hand]) => {
  const t = await tab(w, h);
  for (const [n, [p, k, say]] of jobs.entries()) {
    if (n % HANDS !== hand) continue;
    const { no } = await t.run(measure, p, k, say, LEAST);
    if (no.length) { bad++; console.log(`${w}×${h} ${p}${k}  ${no.join(' / ').replaceAll('\n', ' ')}`); }
    if (dir) { await sleep(80); const s = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(dir, `${w}_${String(n).padStart(3, '0')}_${p}${k}.jpg`), Buffer.from(s.data, 'base64')); }
  }
}));
if (missed.length) console.log('장면에서 찾지 못해 재지 않은 칸:', missed.join(' '));
console.log(`말풍선 ${jobs.length}가지를 화면 ${sizes.length}가지에서 쟀다. 걸린 것 ${bad}개`);
const gone = new Promise((r) => { chrome.on('exit', r); }); chrome.kill(); server.close(); server.closeAllConnections();
await gone; rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
process.exit(bad ? 1 : 0);
