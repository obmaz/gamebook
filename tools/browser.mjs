// 점검 도구들이 함께 쓰는 것: 저장소를 보여 주는 서버와 화면 없는 크롬. 크롬이 다른 곳에 있으면 CHROME=/경로 로 알려 준다.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };

/** 저장소를 이 컴퓨터에만 보여 준다. home: 주소 */
export async function serve() {
  const server = createServer((q, r) => {
    try { const f = normalize(join(ROOT, decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(ROOT)) throw 0; const body = readFileSync(f); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
  });
  await new Promise((done) => { server.listen(0, '127.0.0.1', done); });
  return { home: `http://127.0.0.1:${server.address().port}/`, close() { server.close(); server.closeAllConnections(); } };
}
/** 크롬을 새 프로필로 띄운다. url: 조종하는 웹소켓 주소. close가 끝나면 프로필까지 지워져 있다 */
export async function chrome() {
  const profile = mkdtempSync(join(tmpdir(), 'gamebook-'));
  const app = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((done, fail) => { let s = ''; app.on('error', fail); app.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) done(m[0]); }); });
  return { url, async close() { const gone = new Promise((r) => { app.on('exit', r); }); app.kill(); await gone; rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } };
}
