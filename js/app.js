import {
  BAD, SHEET, RETRY_AT, WORST, LAST, HAPPY, FAILED,
  isFork, question, partOf, imageOf, choices, marksIn, verdict,
} from './book.js?v=2';

const $ = (id) => document.getElementById(id);
const KEY = 'hell-gamebook-v1';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const fresh = () => ({ path: [], seen: [], best: null, judged: false });

let state = load();
let preview = 0; // 15페이지에서 대보고 있는 주사위 눈
let turning = false;

function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) };
    const known = (e) => e && (['b1', 'b2', 'pro'].includes(e.p) || (Number.isInteger(e.p) && e.p >= 1 && e.p <= LAST));
    if (Array.isArray(s.path) && s.path.every(known) && Array.isArray(s.seen)) return s;
  } catch { /* 저장된 기록이 없거나 깨졌으면 새로 시작 */ }
  return fresh();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장 불가 환경에서도 플레이는 가능 */ }
}

const here = () => state.path[state.path.length - 1];
const DOTS = { 1: [[12, 12]], 2: [[7, 7], [17, 17]], 3: [[6.5, 6.5], [12, 12], [17.5, 17.5]], 4: [[7, 7], [17, 7], [7, 17], [17, 17]] };
const die = (n) => `<svg class="die" viewBox="0 0 24 24" role="img" aria-label="주사위 ${n}"><rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="#fff" stroke="#0c0c0c" stroke-width="2"/>${DOTS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#0c0c0c"/>`).join('')}</svg>`;
const ARROW = '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 5h9V0l9 8-9 8v-5H1z" fill="currentColor"/></svg>';
const stamps = (n) => '<i class="bad"></i>'.repeat(n);

function ribbon({ key, label, marks, page, onClick }) {
  const b = document.createElement('button');
  b.className = 'ribbon';
  b.innerHTML = `${key ? `<span class="rb-key">${key}</span>` : ''}<span class="rb-text">${label ? `<span>${label}</span>` : ''}${marks ? `<span class="sr">배드 마크 ${marks}개</span>${stamps(marks)}` : ''}</span>${page ? `<span class="rb-page">${page}</span>` : ''}<span class="rb-arrow">${ARROW}</span>`;
  b.onclick = onClick;
  return b;
}
function show(id) {
  for (const s of ['title', 'game', 'result']) $(s).hidden = s !== id;
  scrollTo(0, 0);
}

/* ---------- 표지 ---------- */
function showTitle() {
  const saved = state.path.length > 0;
  const list = [];
  if (saved) {
    const p = here().p;
    list.push(ribbon({ label: '이어서 읽는다', page: typeof p === 'number' ? `${p} 페이지` : '', onClick: resume }));
  }
  list.push(ribbon({ label: saved ? '처음부터 다시' : '책을 펼친다', onClick: () => start() }));
  $('titleButtons').replaceChildren(...list);
  show('title');
}
function start() {
  state = { ...state, path: [{ p: 'b1' }], judged: false };
  enter();
  show('game');
}
function resume() {
  const p = here().p;
  if ((p === HAPPY || p === FAILED) && state.judged) return showResult();
  enter();
  show('game');
}

/* ---------- 읽기 ---------- */
function enter() {
  const { p } = here();
  preview = 0;
  if (typeof p === 'number' && !state.seen.includes(p)) state.seen.push(p);
  save();
  render();
}

async function go(choice) {
  if (turning || choice.off) return;
  const from = here();
  if (choice.pick) from.pick = choice.pick;
  // 결말(132, 171)에서는 책을 덮기 전에 배드 마크를 판정한다.
  if (from.p === HAPPY || from.p === FAILED) {
    if (!state.judged) { judge(); return; }
  }
  await turn(from.p, choice.to, () => { state.path.push({ p: choice.to }); enter(); });
}

function ready(src) {
  const img = new Image();
  img.src = src;
  return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
}

async function turn(from, to, commit) {
  turning = true;
  try {
    await ready(imageOf(to));
    if (calm.matches || !$('page').animate) { commit(); return; }
    const back = typeof from === 'number' && typeof to === 'number' && to < from;
    const leaf = document.createElement('div');
    leaf.className = 'crop leaf';
    leaf.style.setProperty('--cut', cut(from));
    leaf.append($('art').cloneNode());
    leaf.firstChild.removeAttribute('id');
    leaf.style.transformOrigin = back ? 'right' : 'left';
    $('page').append(leaf);
    commit();
    const flips = [leaf.animate([{ transform: 'none' }, { transform: `rotateY(${back ? 100 : -100}deg)` }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished];
    // 멀리 떨어진 페이지로 갈 때는 손끝으로 책장을 훑듯 숫자가 지나간다.
    if (typeof from === 'number' && typeof to === 'number' && Math.abs(to - from) > 1) flips.push(riffle(from, to));
    await Promise.all(flips);
    leaf.remove();
  } finally { turning = false; }
}
function riffle(from, to) {
  const el = document.createElement('div');
  el.className = 'riffle';
  el.setAttribute('aria-hidden', 'true');
  $('page').append(el);
  const t0 = performance.now();
  return new Promise((done) => {
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / 480);
      el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 2));
      if (k < 1) requestAnimationFrame(tick);
      else setTimeout(() => { el.remove(); done(); }, 130);
    };
    tick();
  });
}

/** 그림 아래에 인쇄된 선택지는 잘라내고 같은 자리에 누를 수 있는 리본을 놓는다. */
function cut(p) {
  if (typeof p !== 'number' || p === HAPPY || p === LAST) return 938;
  const rows = isFork(p) && p !== 107 ? choices([{ p }]).length : 1;
  if (p === 144) return 879; // 글이 유난히 아래까지 내려온 페이지
  return 874 - 37.8 * (rows - 1);
}

function render() {
  const { p, pick } = here();
  $('art').src = imageOf(p);
  $('art').alt = typeof p === 'number' ? `${p}페이지. ${question(p)}` : { b1: '게임을 시작하기 전에', b2: '게임 방법 설명', pro: '프롤로그' }[p];
  $('crop').style.setProperty('--cut', cut(p));
  $('page').classList.toggle('tap', !isFork(p) && p !== LAST);
  renderDice(p, pick);
  renderChoices();
  scrollTo(0, 0);
  for (const c of choices(state.path)) if (!c.off) new Image().src = imageOf(c.to);
}

function renderChoices() {
  const { p } = here();
  const all = choices(state.path);
  let list = all.filter((c) => !c.off);
  if (p === 15) list = preview ? [{ ...list[preview - 1], label: '이 얼굴이다' }] : [];
  const btns = list.map((c) => ribbon({
    key: isFork(p) && list.length > 1 ? 'ABCD'[all.indexOf(c)] : '',
    label: c.label || (p === 'b1' ? '설명을 계속 읽는다' : ''),
    marks: BAD[p],
    page: typeof c.to === 'number' ? `${c.to} 페이지로` : '',
    onClick: () => go(c),
  }));
  if (p === 'b1') btns.push(ribbon({ label: '바로 시작한다', onClick: () => go({ to: 'pro' }) }));
  if (p === LAST) btns.push(ribbon({ label: '책을 덮는다', onClick: finish }));
  $('choices').replaceChildren(...btns);
}

/* ---------- 마크 시트 대보기 ---------- */
function renderDice(p, pick) {
  const spec = SHEET[p];
  $('dice').hidden = !spec;
  const n = pick || preview;
  $('overlay').innerHTML = '';
  if (!spec) return;
  const once = !!spec.safe;
  $('dice').replaceChildren();
  for (let d = 1; d <= 4; d++) {
    const b = document.createElement('button');
    b.className = 'die-btn';
    b.innerHTML = die(d);
    b.setAttribute('aria-pressed', d === n);
    b.disabled = once && !!pick;
    b.onclick = () => {
      if (turning) return;
      if (once) { here().pick = d; save(); } else preview = d;
      renderDice(p, here().pick);
      renderChoices();
      $('choices').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      $('dice').children[d - 1].focus({ preventScroll: true });
    };
    $('dice').append(b);
  }
  if (n) $('overlay').append(sheetOver(spec, n));
}
function sheetOver({ x, y, mode }, n) {
  const W = 370, H = 490; // 740×980 시트의 50%
  const land = mode === 'landscape';
  const cx = x - (land ? H : W) / 2;
  const cy = y + (land ? W : H) / 2;
  const deg = land ? (n % 2 ? -90 : 90) : (n % 2 ? 0 : 180);
  const img = new Image();
  img.src = `images/hell/sheet_${n < 3 ? 'a' : 'b'}.png`;
  img.alt = `주사위 ${n}에 맞춘 마크 시트`;
  img.className = 'sheet-over';
  img.style.left = `${((cx - W / 2) / 640) * 100}%`;
  img.style.top = `${((cy - H / 2) / 938) * 100}%`;
  img.style.transform = `rotate(${deg}deg)`;
  if (!calm.matches) img.animate?.([{ transform: `translateY(60%) rotate(${deg + 7}deg)`, opacity: 0 }, { transform: `rotate(${deg}deg)`, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
  return img;
}

function sheetHTML() {
  const cols = [1, 2, 3].map((part) => {
    const got = state.path.filter((e) => BAD[e.p] && partOf(e.p) === part);
    const cells = Array.from({ length: 8 }, (_, i) => `<div class="sheet-cell">${got[i] ? stamps(BAD[got[i].p]) : ''}</div>`).join('');
    return `<div class="sheet-col"><h3>PART<br>${part}</h3>${cells}<div class="sheet-cell sheet-sum">${marksIn(state.path, part)}개</div></div>`;
  }).join('');
  return `<div class="sheet"><div class="sheet-grid">${cols}</div><p>배드 마크 합계 <b>${marksIn(state.path)}개</b>. ${RETRY_AT}개 이상이면 재도전해야 한다.</p></div>`;
}

/* ---------- 되돌리기 ---------- */
function lastFork() {
  for (let i = state.path.length - 2; i >= 0; i--) if (isFork(state.path[i].p)) return i;
  return -1;
}
function rewind(i) {
  if (turning || i < 0) return;
  const from = here().p;
  const to = state.path[i].p;
  const wasOver = $('game').hidden;
  const commit = () => {
    state.path = state.path.slice(0, i + 1);
    delete here().pick;
    if (!state.path.some((e) => e.p === HAPPY || e.p === FAILED)) state.judged = false;
    enter();
  };
  if (wasOver) { commit(); show('game'); } else turn(from, to, commit);
}

/* ---------- 판정 ---------- */
function judge() {
  const v = verdict(state.path);
  state.judged = true;
  if (v.perfect && (state.best === null || v.marks < state.best)) state.best = v.marks;
  save();
  showResult();
}
function showResult() {
  const v = verdict(state.path);
  const why = [];
  if (!v.metAlice) why.push('PART 2에서 앨리스와 면회하지 못했다.');
  if (v.marks >= RETRY_AT) why.push(`배드 마크가 ${v.marks}개나 붙었다.`);
  const [head, text] = !v.escaped ? ['탈옥 실패', '자유를 눈앞에 두고 붙잡혔다. 게임에 다시 도전하길 바란다.']
    : v.perfect ? ['완전 탈출!', v.marks ? `배드 마크 ${v.marks}개로 지옥섬을 빠져나왔다. 최악의 코스는 ${WORST}개다.` : '배드 마크 하나 없이 지옥섬을 빠져나왔다. 당신이야말로 탈옥의 명인이다.']
    : ['탈출은 했지만…', `${why.join(' ')} 재도전할 필요가 있다.`];
  $('result').innerHTML = `<img src="${imageOf(v.escaped ? HAPPY : FAILED)}" width="640" height="938" alt="">
    <div><h1>${head}</h1><p>${text}</p>${sheetHTML()}<div class="ribbons"></div></div>`;
  $('result').querySelector('.ribbons').append(
    ribbon({ label: '처음부터 다시 도전한다', onClick: start }),
    ribbon({ label: '마지막 갈림길로 돌아간다', onClick: () => rewind(lastFork()) }),
    ribbon({ label: '남은 탈옥이야기를 읽는다', page: '172 페이지로', onClick: () => { state.path.push({ p: 172 }); enter(); show('game'); } }),
  );
  show('result');
}
function finish() {
  state.path = [];
  save();
  showTitle();
}

/* ---------- 조작 ---------- */
$('art').onclick = () => { if ($('page').classList.contains('tap')) go(choices(state.path)[0]); };
$('back').onclick = () => { if (state.path.length > 1) rewind(state.path.length - 2); else if (!turning) showTitle(); };
$('toTitle').onclick = () => { if (!turning) showTitle(); };
addEventListener('keydown', (e) => {
  if ($('game').hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const btns = [...$('choices').children];
  const hit = btns.find((b) => b.querySelector('.rb-key')?.textContent === e.key.toUpperCase());
  if (hit) hit.click();
  else if (e.key === 'ArrowRight' && !isFork(here().p)) btns[0]?.click();
  else if (e.key === 'ArrowLeft') $('back').click();
});

showTitle();
