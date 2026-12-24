// 종이 인형극을 진짜 브라우저에서 갈림길마다 끝까지 논다. 저장소 맨 위에서: node tools/cuts/paper-check.mjs [--shots 폴더] [--size 390x844] [길 이름 ...]
// 오류, 멈춘 곳, 화면 밖으로 나간 말풍선, 말풍선이 가린 얼굴, 너무 작은 글씨를 찾는다. 걸리는 것이 있으면 끝에 1을 돌려준다.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2), again = args.includes('--again') && !!args.splice(args.indexOf('--again'), 1), dir = args.includes('--shots') ? args.splice(args.indexOf('--shots'), 2)[1] : null;
const only = args.includes('--size') ? args.splice(args.indexOf('--size'), 2)[1].split('x').map(Number) : null;
if (dir) mkdirSync(dir, { recursive: true });
/** picks: 갈림길에서 고를 번호를 차례로. lot: 뽑을 제비(0번이 검은 제비다). size: 화면. broke: 돈 없이 시작.
 *  ch: 시작하는 장(없으면 2). flags: 앞 장에서 가져온 값. drop: 끌어올리기를 못한다. at, upto: 장의 한가운데서 시작하거나 끝낸다. on: 다음 장으로 넘어가는지도 본다.
 *  --again: 마디마다 움직임이 멎는지, 다시 보기가 같은 모습으로 끝나는지 본다. 세 배쯤 오래 걸린다.
 *  clumsy: 놀이를 일부러 못한다. straw: 뒤지기에서 제비를 만들지. ends: 끝났을 때 남아야 할 값 */
const SOLO = 'e1', READY = { day: 8, mold: 2, paper: true, glue: true, tested: true, patrol: true, letter: 8, met: true };
const ROUTES = {
  '나눔-나섬-남음': { size: [390, 844], picks: [0, 1, 0, 1], lot: 1, straw: true, on: true, ends: { next: 's28', path: 'stand', bond: 3, hangar: true, wound: 1 } },
  '나눔-바꿈-옮김': { size: [360, 640], picks: [0, 1, 2, 0], lot: 1, straw: true, ends: { path: 'swap', bond: 2, paid: true, wound: 0 } },
  '모름-지켜봄-밀고': { size: [430, 932], picks: [1, 1, 0], lot: 1, broke: true, ends: { path: 'silent', bond: 0, informer: true, turned: true } },
  '검정-싸움-거절': { size: [844, 390], picks: [1, 0, 1], lot: 0, broke: true, ends: { path: 'stand', bond: 3, mine: true, hangar: true } },
  '검정-간수-남음': { size: [1280, 800], picks: [0, 1, 1], lot: 0, ends: { path: 'silent', bond: 2, mine: true } },
  '검정-들킴-짐': { size: [390, 844], picks: [0, 0, 2, 0], lot: 0, straw: true, clumsy: true, ends: { path: 'stand', wound: 1, mine: true } },
  '검정-바꿈-남음': { size: [390, 700], picks: [1, 1, 2, 1], lot: 0, straw: true, ends: { path: 'swap', bond: 2, mine: true } },
  '1-인형': { ch: 1, upto: 'c1room', size: [390, 844], picks: [0, 0], ends: { doll: true, wound: 0, clues: 'envelope' } },
  '1-얼굴': { ch: 1, upto: 'c1room', size: [844, 390], picks: [1, 1], ends: { face: true, alice: true, clues: 'envelope' } },
  '1-빗맞음': { ch: 1, upto: 'c1room', size: [360, 640], picks: [0, 1], clumsy: true, ends: { alice: true, clues: '' } },
  '1-버팀': { ch: 1, at: 'c1room', size: [390, 700], picks: [0, 0, 1], ends: { path: 'hold', signed: false, wound: 1, clues: 'lady' } },
  '1-서명': { ch: 1, at: 'c1room', size: [844, 390], picks: [1, 1, 0], ends: { path: 'sign', signed: true, diana: true, broke: true, clues: 'envelope' } },
  '1-떠봄': { ch: 1, at: 'c1room', size: [360, 640], picks: [2, 0, 1, 1], ends: { path: 'bluff', signed: true, diana: true, clues: 'lady' } },
  '1-졸음': { ch: 1, at: 'c1room', size: [1280, 800], picks: [0, 0, 0], clumsy: true, ends: { path: 'hold', broke: true, wound: 2, clues: 'envelope' } },
  '3-담-옷': { ch: 3, size: [390, 844], picks: [0, 1, 1, 0], on: true, ends: { path: 'wall', ally: true, next: 'd1' } },
  '3-정문-동료': { ch: 3, size: [360, 640], picks: [0, 1, 0, 1], flags: { turned: true }, ends: { path: 'ward', ally: true, wound: 2, clues: 'ledger' } },
  '3-복도-옷': { ch: 3, size: [844, 390], picks: [0, 0, 0], flags: { informer: true }, ends: { path: 'ward', ally: true, wound: 1, clues: 'ledger' } },
  '3-머묾-덩치': { ch: 3, size: [1280, 800], picks: [1, 1, 0], flags: { cblock: true }, ends: { path: 'killer', ally: true, clues: 'photo,ledger' } },
  '3-머묾-마른': { ch: 3, size: [430, 932], picks: [1, 0, 0], drop: true, ends: { path: 'killer', ally: false, wound: 1, clues: 'ledger' } },
  '4나-산-굴밖': { ch: 4, spot: 2, size: [390, 844], picks: [0, 0, 0, 1, 1], on: true, ends: { next: 'f1', spot: 'exit', path: 'pair', pair: true, runway: true, wound: 0, clues: 'confess' } },
  '4나-해안-넘음': { ch: 4, spot: 0, size: [844, 390], picks: [1, 1, 0, 1, 0], flags: { informer: true, alice: true }, ends: { path: 'cross', early: true, spot: 'junction', bond: 3, wound: 1 } },
  '4나-들킴-종점': { ch: 4, spot: 9, size: [360, 640], picks: [0, 1, 1, 0, 1, 0], flags: { informer: true, doll: true }, clumsy: true, ends: { path: 'alone', hidden: true, alarm: true, late: true, spot: 'yard', wound: 3 } },
  '4나-어둠': { ch: 4, spot: 1, size: [1280, 800], picks: [0, 0, 1, 1, 0], ends: { path: 'alone', spot: 'dark', wound: 1 } },
  '4가-준비': { ch: SOLO, upto: 'e8', size: [390, 844], picks: [0, 0, 1], jobs: ['목욕', '면회', '밥알', '종이 열쇠', '열쇠 시험', '순찰', '소장실'], ends: { clues: 'call', s: { day: 8, mold: 2, paper: true, glue: true, key: 2, tested: true, heard: true, patrol: true, letter: 8, met: true } } },
  '4가-허탕': { ch: SOLO, upto: 'e8', size: [360, 640], flags: { broke: true }, clumsy: true, picks: [1, 1], jobs: ['목욕', '푹', '면회', '밥알', '목욕', '순찰', '소장실'], ends: { wound: 1, clues: 'call', s: { day: 8, mold: 0, paper: true, glue: true, key: 0, tested: false, heard: true, patrol: true, letter: 13, met: false } } },
  '4가-열쇠-불빛': { ch: SOLO, at: 'e8', size: [844, 390], flags: { s: { ...READY, key: 2 } }, picks: [1, 0], ends: { path: 'key', proof: true, wound: 0 } },
  '4가-부러짐-함께': { ch: SOLO, at: 'e8', size: [390, 700], flags: { s: { ...READY, key: 1, tested: false } }, picks: [1, 0, 0, 0, 1], ends: { path: 'tower', watched: true, wound: 1 } },
  '4가-배': { ch: SOLO, at: 'e8', size: [1280, 800], clumsy: true, flags: { s: { ...READY, key: 2 } }, picks: [0], ends: { path: 'moved', wound: 2 } },
  '4가-빈손': { ch: SOLO, at: 'e8', size: [430, 932], flags: { s: { ...READY, key: 0, paper: false, letter: 0 } }, picks: [0, 1, 1, 2], on: true, ends: { path: 'tower', wound: 2, next: 'f1' } },
  '5-말': { ch: 5, size: [390, 844], picks: [0, 1, 0, 0], on: true, flags: {}, ends: { path: 'talk', luis: 2, wound: 0, next: 'g1' } },
  '5-모범수': { ch: 5, upto: 'f4', size: [844, 390], picks: [1], ends: { luis: 1, harbor: true, weak: true, wound: 0 } },
  '5-인질': { ch: 5, at: 'f4', size: [844, 390], flags: { luis: 1, harbor: true, weak: true }, picks: [1, 0, 0], ends: { path: 'hostage', luis: 3, harbor: true, weak: true, wound: 1 } },
  '5-의심': { ch: 5, size: [360, 640], picks: [0, 0, 2], clumsy: true, flags: { spot: 'exit', doll: true }, ends: { path: 'doubt', wound: 1 } },
  '5-버팀': { ch: 5, size: [1280, 800], picks: [0, 1, 1, 1, 1], clumsy: true, flags: { spot: false }, ends: { path: 'hostage', luis: 0, wound: 3 } },
  '6-굴': { ch: 6, size: [390, 844], picks: [0, 2, 0, 0], on: true, ends: { path: 'tunnel', book: true, clean: true, wound: 0, next: 'h1' } },
  '6-지붕': { ch: 6, size: [844, 390], picks: [0, 1, 1, 1], flags: { luis: 0, weak: true, pair: false }, ends: { path: 'roof', book: true, clean: true, left: true, wound: 0 } },
  '6-자루': { ch: 6, size: [360, 640], picks: [0, 2, 2, 2], clumsy: true, flags: { luis: 0 }, ends: { path: 'laundry', uniform: true, clean: false, wound: 2, card: '자리를 바꾼 사람' } },
  '6-맨손': { ch: 6, size: [1280, 800], picks: [1, 0, 0], clumsy: true, flags: { luis: 0, pair: false, harbor: false }, ends: { path: 'tunnel', clean: false, wound: 2 } },
  '6-들킴': { ch: 6, size: [390, 700], picks: [1, 1, 0], clumsy: true, ends: { path: 'roof', clean: false, wound: 1 } },
  '7-장부': { ch: 7, size: [390, 844], picks: [0, 1], on: true, flags: { uniform: true }, ends: { path: 'kept', drum: true, wound: 0, next: 'i1' } },
  '7-던짐': { ch: 7, size: [844, 390], picks: [0, 1, 0, 0], flags: { pair: false }, ends: { path: 'thrown', thrown: true, uniform: true, drum: false, wound: 0, card: '바다 위의 세 사람' } },
  '7-사제': { ch: 7, size: [360, 640], picks: [1, 0, 0, 1], flags: { left: true, pair: false, book: false }, ends: { path: 'bare', wound: 0 } },
  '7-들킴': { ch: 7, size: [1280, 800], picks: [1, 1, 0, 0], clumsy: true, flags: { book: false }, ends: { path: 'bare', wound: 3 } },
  '8-아침': { ch: 8, size: [390, 844], clues: ['confess', 'lady', 'call', 'book'], picks: [0, 1], ends: { broken: 4, press: true, card: '여덟 번째 아침' } },
  '8-상속자': { ch: 8, size: [844, 390], clues: ['father', 'envelope', 'ledger', 'book'], flags: { left: true, pair: false, luis: 0 }, picks: [1, 1], ends: { broken: 4, press: false, card: '상속자' } },
  '8-서명': { ch: 8, size: [360, 640], picks: [0, 0], ends: { card: '다이애나의 제안' } },
  '8-법정': { ch: 8, size: [1280, 800], clumsy: true, clues: ['lady', 'envelope', 'call', 'book'], picks: [0, 1], ends: { broken: 0, card: '열린 문' } },
  '3-들킴': { ch: 3, size: [390, 700], picks: [0, 1, 1, 0], clumsy: true, on: true, ends: { path: 'wall', ally: false, wound: 1, next: 'e1' } },
};
/** 쪽 안에서 도는 놀이꾼. 시간을 세 배로 돌린다. */
const PLAYER = (o) => `(() => {
  const same = (a, b) => { const n = /-?[0-9.]+/g, x = a.match(n), y = b.match(n); return a.replace(n, '') === b.replace(n, '') && x.every((v, i) => Math.abs(v - y[i]) <= (Math.abs(v) > 2 ? 1 : 0.11)); }; // 반올림 차이는 봐준다
  const o = ${JSON.stringify(o)}, X = 3, t0 = performance.now(), real = performance.now.bind(performance), later = window.setTimeout.bind(window), frame = window.requestAnimationFrame.bind(window);
  performance.now = () => t0 + (real() - t0) * X; window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / X, ...a); window.requestAnimationFrame = (f) => frame(() => f(performance.now()));
  Math.random = () => 0.1;
  localStorage.setItem('hell-play-set-v1', JSON.stringify({ timed: true, muted: true, speed: 0 }));
  if (o.at && !localStorage.getItem('hell-play-save-v1-paper')) { const kept = { alert: 10, wound: 0, ally: true, clues: [], path: '', flags: o.flags ?? {} }, first = { 1: 'c1', 2: 'c2', 3: 's28', 4: 'd1', 5: 'f1', e1: 'e1' }[o.ch]; localStorage.setItem('hell-play-save-v1-paper', JSON.stringify({ back: o.at, saved: kept, first, begin: kept })); }
  const log = window.__log = { cues: 0, bad: [], done: false, last: '' }, seen = new Set(), picks = [...o.picks], chosen = {}; let down = '';
  const key = (k, up) => dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { key: k, bubbles: true, cancelable: true }));
  const holdKey = (k) => { if (down === k) return; if (down) key(down, true); down = k; if (k) key(k); };
  addEventListener('DOMContentLoaded', async () => {
    const stage = await import('/engine/stage.js'), { run, lastSave } = await import('/engine/core.js'); let quiet = 0, before = '', order = ['벽', '나무 의자', '아래 침대', '담요 더미', '위 침대'];
    const look = () => {
      const s = stage.inspect(), b = s.bubble; if (!b || seen.has(b.text) || stage.cam.k !== 1) return; seen.add(b.text);
      const pad = 2 / b.size; if (b.x - b.w / 2 < b.x0 || b.x + b.w / 2 > b.x1 || b.y < b.y0 || b.y + b.h > b.y1) log.bad.push('밖으로 나감: ' + b.text);
      for (const h of b.heads) { const fx = Math.max(0, Math.abs(h.x - b.x) - b.w / 2), y0 = h.y + h.tall * 0.25, y1 = h.y + h.tall; if (fx < h.r * 0.45 && b.y < y1 && b.y + b.h > y0) log.bad.push('얼굴 가림(' + h.who + '): ' + b.text); }
      if (b.px < 13) log.bad.push('작은 글씨 ' + b.px.toFixed(1) + 'px: ' + b.text);
    };
    const ending = (title) => { log.from = run.first; log.ends = { ...run.flags, card: title, path: run.path, wound: run.wound, ally: run.ally, clues: run.clues.join() }; };
    later(function turn() {
      later(turn, 40);
      if (o.upto && run.first && !document.querySelector('.card') && lastSave()?.back === o.upto) { ending(''); log.done = true; return; }
      const cue = stage.cv.dataset.cue || '', card = document.querySelector('.card'), q = (s) => [...document.querySelectorAll(s)];
      const now = (document.getElementById('say').textContent || '') + cue + q('.card h1').map((e) => e.textContent); quiet = now === before ? quiet + 1 : 0; before = now; log.last = now;
      if (quiet > 250 && !log.done) { log.bad.push('멈춤: ' + now); log.done = true; }
      if (log.done) return;
      if (card) { const title = card.querySelector('h1').textContent; if (['함정', '우리 속', '돌아가는 길', '여덟 밤', '지옥섬', '여덟 번째 방', '바다'].includes(title) || card.classList.contains('finale') || /넘었다$/.test(title)) { if (!log.ends) ending(title); if (o.on) q('.card .ribbon')[0].click(); else log.done = true; return; } if (!card.matches('.cover')) return; const first = typeof o.ch === 'string' ? o.ch : ['', 'c1', 'c2', 's28', 'd1', 'f1', 'g1', 'h1', 'i1'][o.ch ?? 2], want = o.at ? q('.main-go')[0] : q('.tile[data-scene=' + first + ']')[0]; if (!want) { q('.cover .row').find((b) => b.textContent.includes('장 고르기'))?.click(); return; } want.click(); later(() => { Object.assign(run.flags, o.flags, o.broke && { broke: true }); if (o.clues) run.clues = [...o.clues]; }, 0); return; }
      if (log.ends && run.first !== log.from) { log.ends.next = run.first; log.done = true; return; }
      if (cue === 'search') { if (!o.straw) q('.ui .next')[0].click(); else if (quiet > 4 || !log.search) { log.search = true; const n = order.shift(); q('.spot').find((b) => b.textContent === n)?.click(); } return; }
      if (cue === 'lot') { if (quiet > 25) q('.aid')[o.lot]?.click(); return; }
      if (cue === 'slide' || cue === 'still') { holdKey(o.clumsy || cue === 'slide' ? ' ' : ''); if (o.clumsy && cue === 'still' && quiet % 12 === 0) holdKey(''); return; }
      const aid = (i) => q('.aid')[i]?.click();
      if (cue.startsWith('mug')) { if (o.clumsy || cue === 'mugok') { if (quiet > 8 && quiet % 8 === 0) q('.ui .act')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); } else if (quiet % 4 === 0) aid(+cue[3]); return; }
      if (cue === 'lie') { const all = q('.note:not(:disabled)'); (o.clumsy && all.length > 1 ? all.find((b) => !b.textContent.includes('세 시')) : all.find((b) => b.textContent.includes('세 시')))?.click(); return; }
      if (cue === 'dash' || cue === 'grab' || cue === 'ready') { if (o.clumsy) { if (quiet % 8 === 0) aid(1); } else if (cue === 'grab') aid(1); else if (cue === 'dash') aid(0); return; }
      if (cue.startsWith('hide')) { if (!o.clumsy) aid(+cue[4]); return; } if (cue === 'hidden') return;
      if (cue.startsWith('leap')) { if (quiet > 8) { if (+cue[4] === o.spot) aid(0); else q('.ui .act')[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); } return; }
      if (cue === 'plan') { if (quiet > 6 && quiet % 6 === 0) { const want = o.jobs[(run.flags.s.day || 1) - 1]; [...q('.jobs .line')].find((b) => b.textContent.startsWith(want) && !b.disabled)?.click(); } return; }
      if (cue === 'press' || cue === 'ease') { holdKey(!o.clumsy && cue === 'press' ? ' ' : ''); return; }
      if (cue === 'memo' || cue === 'cutok' || (o.clumsy && cue.startsWith('cut'))) { if (quiet > 10 && quiet % 8 === 0) q('.ui .act')[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return; }
      if (cue.startsWith('cut')) { if (quiet % 3 === 0) aid(+cue[3]); return; }
      if (cue === 'go' || (o.clumsy && cue === 'still2')) { aid(0); return; } if (cue === 'still2' || cue === 'moving') return;
      if (cue === 'footL' || cue === 'footR') { if (!o.clumsy && !(log.foot > performance.now())) { log.foot = performance.now() + 260; aid(+(cue === 'footR')); } return; } if (cue === 'steady') return;
      const enter = (e) => e?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      if (cue === 'listen' || cue === 'turning' || cue === 'damp') { if (o.clumsy && cue === 'turning' && quiet % 9 === 0) aid(0); return; }
      if (cue === 'knockD' || cue === 'knockB') { if (quiet % 3 === 0) { if (o.clumsy && !log.off) { log.off = true; aid(0); enter(q('.ui .act')[0]); } else aid(+(cue === 'knockB')); } return; }
      if (cue === 'send') { if (quiet % 4 === 0) enter(q('.ui .act')[0]); return; }
      if (cue === 'close') return; if (cue === 'pin') { if (!o.clumsy) aid(0); return; }
      if (cue === 'peek') { if (o.clumsy && quiet % 10 === 0) aid(0); return; } if (cue.startsWith('dab')) { if (quiet % 3 === 0) aid(+cue[3]); return; }
      if (cue === 'hold' || cue === 'breathe') { holdKey(cue === 'hold' && !o.clumsy ? ' ' : ''); return; }
      if (cue === 'walk' || cue === 'low') { holdKey(o.clumsy ? (Math.floor(performance.now() / 400) % 5 ? ' ' : '') : cue === 'walk' ? ' ' : ''); return; }
      if (cue.startsWith('rowE') || cue.startsWith('rowW') || cue === 'row') { holdKey(o.clumsy || cue === 'row' ? '' : cue === 'rowE' ? 'ArrowRight' : 'ArrowLeft'); return; }
      if (cue.startsWith('dig')) { const [good, bad] = cue.slice(3).split(':').map(Number); if (quiet % 5 === 0) { const dirt = q('.aid').findIndex((b, i) => i < 36 && !b.disabled); aid(!o.clumsy ? good : bad >= 0 ? bad : dirt >= 0 ? dirt : good); } return; }
      if (cue.startsWith('evid')) { if (quiet > 6 && quiet % 6 === 0) { const good = +cue.slice(4).split(':')[0], all = q('.jobs .line:not(.pass)'); (o.clumsy ? all.find((b, i) => i !== good && !b.disabled) : all[good] ?? q('.jobs .pass')[0])?.click(); } return; }
      if (cue === 'lids') { if (!o.clumsy && quiet % 3 === 0) aid(0); return; } if (cue === 'glare') return;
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
      if (o.again) { // 마디마다 다 멈추는지, 다시 보기를 눌러도 같은 모습으로 끝나는지 본다
        const knob = q('.replay')[0], s = stage.inspect(); if (!knob) { if (quiet > 300) { log.bad.push('멈추지 않는다: ' + now); before = ''; o.first = null; document.getElementById('play').click(); } return; }
        if (!o.first) { o.first = s.pose; log.again = (log.again || 0) + 1; knob.click(); if (q('.replay').length) log.bad.push('다시 보기가 사라지지 않는다'); return; }
        if (!same(o.first, s.pose)) log.bad.push('다시 본 뒤가 다르다: ' + now + ' ' + o.first + ' → ' + s.pose); o.first = null;
      }
      if (o.shots && !o.again) { if (!q('.replay')[0] && quiet < 150) return; const n = log.cues + 1; if (window.__want !== n) { window.__want = n; return; } if (window.__took !== n) return; } // 움직임이 멎은 모습을 찍고 넘어간다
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
  const [width, height] = only ?? o.size;
  await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1000 });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: PLAYER({ ...o, again, shots: !!dir }) });
  await cmd('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/puppet.html` });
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
const list = Object.entries(ROUTES).filter(([k]) => !args.length || args.includes(k));
const found = await Promise.all(list.map(([k, o]) => walk(k, o)));
finish(found.some(Boolean) ? 1 : 0);
