import {
  BAD, SHEET, RETRY_AT, WORST, LAST, HAPPY, FAILED,
  isFork, partOf, imageOf, choices, marksIn, verdict,
} from './book.js?v=4';
import './keys.js';
import { nameOf } from './chapters.js';

const LANGS = ['ko']; // 번역을 추가하면 text/<언어>.json을 만들고 여기에 적는다. 주소 뒤에 ?lang=<언어>로 연다.
const lang = LANGS.find((l) => l === new URLSearchParams(location.search).get('lang')) ?? LANGS[0];
const json = (f) => fetch(`text/${f}.json?v=6`).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
const [layout, ko, text] = await Promise.all([json('layout'), json('ko'), json(lang)]);
/** 화면 문구. 번역이 없으면 한국어로. */
const t = (key, v = {}) => (text.ui?.[key] ?? ko.ui[key]).replace(/\{(\w+)\}/g, (_, k) => v[k]);
const say = (kind, p) => text[kind]?.[p] ?? ko[kind][p];

const $ = (id) => document.getElementById(id);
const KEY = 'hell-gamebook-v1';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const fresh = () => ({ path: [], original: false, seen: [], best: null, judged: false });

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
  b.innerHTML = `${key ? `<span class="rb-key">${key}</span>` : ''}<span class="rb-text">${label ? `<span>${label}</span>` : ''}${marks ? `<span class="sr">${t('marks', { n: marks })}</span>${stamps(marks)}` : ''}</span>${page ? `<span class="rb-page">${page}</span>` : ''}<span class="rb-arrow">${ARROW}</span>`;
  b.onclick = onClick;
  return b;
}
function show(id) {
  for (const s of ['title', 'game', 'result']) $(s).hidden = s !== id;
  scrollTo(0, 0);
}

/* ---------- 첫 화면: 무엇으로 즐길지 고른다 ---------- */
/** 인터랙티브와 종이 인형극이 남긴 기록. slot: puppet.html의 data-slot */
function played(slot) {
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key + slot)); } catch { return null; } };
  const at = nameOf(read('hell-play-save-v1')?.first), ends = new Set((read('hell-play-v1')?.routes ?? []).filter((r) => /^end[1-7]$/.test(r))).size;
  return [at, ends && t('ends', { n: ends })].filter(Boolean).join(' · ');
}
function showTitle() {
  const p = here()?.p;
  $('bookNote').textContent = state.path.length ? (typeof p === 'number' ? t('at', { n: p }) : t('reading')) : '';
  $('playNote').textContent = played(''); $('paperNote').textContent = played('-paper');
  page(false);
  show('title');
}
function page(book) { $('modes').hidden = book; $('bookMenu').hidden = !book; $('toModes').hidden = !book; scrollTo(0, 0); }
/** 오리지널: 그림을 고르고 책을 편다. */
function showBook() {
  const button = (cls, text, note, act) => {
    const b = document.createElement('button'); b.className = cls;
    b.innerHTML = `<span>${text}</span>${note ? `<small>${note}</small>` : ''}<svg class="go-on" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
    b.onclick = act; return b;
  };
  $('titleButtons').replaceChildren(...(state.path.length
    ? [button('main-go', t('resume'), $('bookNote').textContent, resume), button('row', t('restart'), '', start)] : [button('main-go', t('open'), '', start)]));
  page(true); drawArts();
  $('titleButtons').firstChild.focus({ preventScroll: true });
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
    await ready(imageOf(to, state.original));
    if (calm.matches || !$('page').animate) { commit(); return; }
    const back = typeof from === 'number' && typeof to === 'number' && to < from;
    const leaf = $('crop').cloneNode(true);
    leaf.classList.add('leaf');
    leaf.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    leaf.removeAttribute('id');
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
  $('art').src = imageOf(p, state.original);
  $('art').alt = typeof p === 'number' ? t('at', { n: p }) : '';
  $('where').textContent = typeof p === 'number' ? t('at', { n: p }) : '';
  renderWords(p); drawArts();
  $('crop').style.setProperty('--cut', cut(p));
  $('page').classList.toggle('tap', !isFork(p) && p !== LAST);
  renderDice(p, pick);
  renderChoices();
  scrollTo(0, 0);
  for (const c of choices(state.path)) if (!c.off) new Image().src = imageOf(c.to, state.original);
}

/** 글자를 지운 그림 위에 text/<언어>.json의 글을 얹는다. 좌표는 640×938 기준. */
function renderWords(p, box = $('words')) {
  box.classList.toggle('halo', p !== FAILED); // 171페이지는 바탕이 회색이라 테두리가 도드라진다
  if (state.original) { box.replaceChildren(); return; }
  const w = (n) => `${(n / 640) * 100}%`, h = (n) => `${(n / 938) * 100}%`, c = (n) => `${(n / 640) * 100}cqw`;
  const words = say('pages', p) ?? [];
  box.replaceChildren(...(layout[p] ?? []).map((o, i) => {
    const e = document.createElement('p');
    const own = lang === 'ko' || text.pages?.[p]?.[i] == null; // 원문은 인쇄된 자리 그대로
    e.textContent = words[i] ?? ko.pages[p][i];
    e.className = `${o.inv ? 'inv ' : ''}${o.b ? 'big ' : ''}${o.v ? 'vert ' : ''}${own ? '' : 'fit'}`;
    e.style.fontSize = c(o.s);
    if (own || o.v) {
      Object.assign(e.style, { left: w(o.x), top: h(o.y), lineHeight: c(o.l) });
      if (o.v) e.style.lineHeight = 1.2;
    } else {
      const [x, y, rw, rh] = o.r;
      Object.assign(e.style, { left: w(x), top: h(y), width: w(rw), height: h(rh) });
    }
    return e;
  }));
  fitWords();
}

/** 번역문이 자리를 넘치면 들어갈 때까지 글자를 줄인다. 화면이 열리거나 글꼴이 도착하면 다시 잰다. */
function fitWords() {
  document.querySelectorAll('.words .fit').forEach((e) => {
    for (let s = parseFloat(e.style.fontSize); s > 1 && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); s *= 0.94) e.style.fontSize = `${s}cqw`;
  });
}
document.fonts.addEventListener('loadingdone', fitWords);
new ResizeObserver(fitWords).observe($('words'));

function renderChoices() {
  const { p } = here();
  const all = choices(state.path);
  let list = all.filter((c) => !c.off);
  if (p === 15) list = preview ? [list[preview - 1]] : [];
  const btns = list.map((c) => ribbon({
    key: isFork(p) && list.length > 1 ? 'ABCD'[all.indexOf(c)] : '',
    label: isFork(p) ? say('choices', p)[c.i] : p === 'b1' ? t('manual') : t('next'),
    marks: BAD[p],
    page: typeof c.to === 'number' ? t('goto', { n: c.to }) : '',
    onClick: () => go(c),
  }));
  if (p === 'b1') btns.push(ribbon({ label: t('skip'), onClick: () => go({ to: 'pro' }) }));
  if (p === LAST) btns.push(ribbon({ label: t('close'), onClick: finish }));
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
    return `<div class="sheet-col"><h3>PART<br>${part}</h3>${cells}<div class="sheet-cell sheet-sum">${t('sum', { n: marksIn(state.path, part) })}</div></div>`;
  }).join('');
  return `<div class="sheet"><div class="sheet-grid">${cols}</div><p>${t('total', { n: marksIn(state.path), max: RETRY_AT })}</p></div>`;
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
  if (!v.metAlice) why.push(t('noAlice'));
  if (v.marks >= RETRY_AT) why.push(t('tooMany', { n: v.marks }));
  const [head, body] = !v.escaped ? [t('fail'), t('failText')]
    : v.perfect ? [t('win'), v.marks ? t('winText', { n: v.marks, worst: WORST }) : t('winZero')]
    : [t('but'), [...why, t('retry')].join(' ')];
  const end = v.escaped ? HAPPY : FAILED;
  $('result').innerHTML = `<div class="ending"><img src="${imageOf(end, state.original)}" width="640" height="938" alt=""><div class="overlay words"></div></div>
    <div><h1>${head}</h1><p>${body}</p>${sheetHTML()}<div class="ribbons"></div></div>`;
  $('result').querySelector('.ribbons').append(
    ribbon({ label: t('again'), onClick: start }),
    ribbon({ label: t('lastFork'), onClick: () => rewind(lastFork()) }),
    ribbon({ label: t('epilogue'), page: t('goto', { n: 172 }), onClick: () => { state.path.push({ p: 172 }); enter(); show('game'); } }),
  );
  show('result');
  renderWords(end, $('result').querySelector('.words'));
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
/** 그림 고르기: 첫 화면과 읽는 화면에 같은 단추가 있다. */
const arts = [...document.querySelectorAll('[data-art]')];
function drawArts() { for (const b of arts) b.setAttribute('aria-pressed', (b.dataset.art === 'old') === state.original); }
for (const b of arts) {
  (b.querySelector('span') ?? b).textContent = t(b.dataset.art === 'old' ? 'original' : 'separated');
  b.onclick = () => {
    if (turning) return;
    state.original = b.dataset.art === 'old';
    save(); drawArts();
    if ($('game').hidden) return;
    $('art').src = imageOf(here().p, state.original);
    renderWords(here().p);
  };
}
$('openBook').onclick = showBook;
$('toModes').onclick = () => { page(false); $('openBook').focus({ preventScroll: true }); };
addEventListener('keydown', (e) => {
  if ($('game').hidden || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const btns = [...$('choices').children];
  const hit = btns.find((b) => b.querySelector('.rb-key')?.textContent === e.key.toUpperCase());
  if (hit) hit.click();
  else if (e.key === 'ArrowRight' && !isFork(here().p)) btns[0]?.click();
  else if (e.key === 'ArrowLeft') $('back').click();
});

document.documentElement.lang = lang;
document.title = t('title');
$('back').textContent = t('back');
$('toTitle').textContent = t('cover');
showTitle();
