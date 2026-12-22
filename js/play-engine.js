// 새 이야기의 놀이판: 칸 연출, 소리, 갈림길, 상태와 저장. 장면은 play-ch*.js에 있다.
// 줄거리와 규칙은 docs/story-plan.md에 있다.
// 잘못 골라도 끝나지 않는다: 다른 길로 이어지고 상처와 경계도가 남는다.
import { imageOf as bookImage } from './book.js?v=4';

/** 201쪽부터는 책에 없는, 새 이야기를 위해 그린 쪽이다. */
const imageOf = (p) => (p > 200 ? `images/play/${p}.webp` : bookImage(p, false));

const json = (f) => fetch(`text/${f}.json?v=4`).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
const [layout, ko] = await Promise.all([json('layout'), json('ko')]);

// 원작은 독자를 '당신'이라 부르지만 새 이야기는 이사무가 직접 말한다. 남의 대사에 나오는 '당신'은 그대로 둔다.
const mine = (t) => t.replace(/당신이라면/g, '나라면').replace(/당신은/g, '난').replace(/당신이/g, '내가').replace(/당신의/g, '나의').replace(/당신을/g, '나를').replace(/당신/g, '나');
for (const p of [17, 18, 19, 20, 23, 26, 27, 28, 32, 33, 39, 40, 41, 42, 44, 45, 46, 48, 51, 54, 56, 57, 61, 68, 71, 75, 76, 77, 78, 79, 88, 89, 95, 97, 99, 100, 111, 112]) {
  ko.pages[p] = ko.pages[p].map(mine);
  if (ko.questions[p]) ko.questions[p] = mine(ko.questions[p]);
}

/** 칸의 자리. 640×938 기준 [왼쪽, 위, 오른쪽, 아래] */
export const PANELS = {
  1: { A: [57, 65, 581, 416], D: [345, 438, 582, 862] },
  2: { B: [57, 400, 320, 865] },
  3: { A: [61, 69, 585, 288], B: [61, 307, 585, 554], D: [321, 576, 585, 865] },
  4: { A: [64, 65, 360, 398], B: [368, 65, 587, 398], C: [64, 417, 586, 605], E: [337, 626, 586, 862] },
  5: { A: [57, 69, 581, 352], C: [339, 373, 581, 866] },
  6: { A: [65, 67, 586, 359], B: [64, 381, 381, 626], C: [64, 647, 381, 866], D: [391, 381, 586, 866] },
  7: { A: [54, 69, 315, 472], B: [323, 68, 579, 471], C: [55, 494, 372, 657], D: [381, 493, 580, 656], E: [56, 678, 581, 869] },
  8: { A: [28, 48, 306, 330], B: [314, 64, 583, 330], C: [57, 353, 342, 641], D: [351, 353, 581, 641], E: [57, 662, 581, 867] },
  9: { A: [65, 65, 588, 241], B: [65, 261, 400, 593], C: [409, 261, 588, 593], D: [65, 613, 588, 866] },
  10: { A: [61, 68, 346, 267], C: [61, 289, 198, 564], D: [206, 289, 583, 564], E: [61, 586, 583, 835] },
  14: { A: [60, 64, 583, 211], B: [60, 232, 583, 417], C: [60, 439, 252, 625], E: [417, 439, 583, 625], F: [60, 646, 313, 865], G: [323, 646, 583, 865] },
  16: { A: [57, 63, 578, 303], B: [57, 326, 366, 583], C: [375, 326, 578, 583], D: [56, 604, 336, 864], E: [345, 604, 578, 864] },
  31: { A: [60, 68, 583, 257], B: [57, 276, 581, 498], C: [57, 518, 581, 866] },
  35: { A: [64, 68, 350, 419], B: [359, 68, 586, 419], C: [64, 441, 587, 649], D: [64, 673, 587, 867] },
  37: { A: [64, 67, 588, 331], B: [64, 353, 259, 674], C: [294, 353, 604, 674], D: [64, 696, 587, 867] },
  38: { A: [69, 68, 589, 346], B: [68, 367, 588, 497], C: [68, 518, 328, 866], D: [337, 518, 588, 866] },
  39: { A: [63, 65, 404, 385], B: [412, 65, 585, 385], C: [63, 407, 584, 594], D: [62, 617, 296, 865], E: [303, 617, 584, 865] },
  47: { B: [265, 69, 585, 383], C: [62, 405, 584, 553], D: [62, 575, 270, 867], E: [279, 575, 585, 867] },
  49: { B: [265, 72, 583, 399], C: [61, 419, 583, 585], D: [61, 604, 300, 874], E: [310, 604, 583, 874] },
  50: { C: [68, 423, 588, 588], F: [333, 607, 588, 865] },
  52: { A: [60, 47, 580, 307], B: [60, 323, 580, 454], C: [60, 470, 308, 876], E: [318, 658, 580, 876] },
  53: { A: [58, 67, 331, 374], B: [339, 67, 583, 374], C: [58, 397, 583, 547], D: [58, 570, 292, 795], E: [300, 570, 583, 795] },
  58: { A: [61, 67, 392, 463], B: [400, 67, 584, 253], D: [61, 484, 310, 688], E: [61, 658, 310, 866], F: [318, 484, 584, 866] },
  59: { C: [64, 414, 588, 563] },
  17: { A: [64, 66, 395, 395], B: [404, 66, 585, 395], C: [62, 419, 598, 534], D: [61, 556, 323, 864], E: [334, 556, 584, 864] },
  18: { A: [59, 65, 582, 315], B: [57, 336, 391, 611], C: [401, 336, 580, 611], D: [56, 632, 301, 861], E: [311, 632, 578, 861] },
  24: { A: [55, 51, 308, 333], B: [318, 51, 577, 332], C: [55, 349, 577, 490], D: [55, 506, 283, 673], E: [55, 695, 284, 874], F: [293, 505, 577, 874] },
  25: { A: [64, 64, 586, 286], B: [62, 308, 320, 480], C: [328, 308, 584, 480], D: [60, 502, 345, 861], E: [353, 502, 583, 861] },
  32: { A: [53, 67, 576, 238], B: [54, 259, 576, 511], C: [55, 533, 217, 866], D: [225, 533, 576, 866] },
  33: { A: [59, 69, 580, 262], B: [59, 283, 580, 438], C: [58, 459, 399, 796], D: [408, 459, 580, 796] },
  34: { A: [61, 64, 383, 457], B: [393, 64, 583, 279], C: [393, 300, 583, 457], D: [60, 477, 304, 785], E: [314, 477, 582, 785] },
  41: { A: [64, 67, 586, 305], B: [64, 324, 364, 522], C: [374, 324, 586, 522], D: [64, 543, 586, 865] },
  51: { A: [60, 72, 326, 368], B: [335, 72, 583, 368], C: [60, 389, 583, 560], D: [60, 580, 353, 870], E: [361, 580, 584, 870] },
  54: { A: [63, 69, 260, 331], B: [268, 67, 585, 331], C: [63, 353, 585, 510], D: [63, 532, 303, 676], E: [63, 695, 303, 869], F: [312, 531, 585, 869] },
  55: { A: [57, 66, 581, 218], B: [57, 241, 262, 544], C: [271, 241, 581, 544], D: [57, 564, 581, 769] },
  57: { A: [64, 65, 584, 310], B: [64, 331, 584, 575], C: [62, 599, 229, 866], D: [238, 599, 584, 866] },
  60: { A: [56, 75, 296, 322], B: [304, 75, 578, 322], C: [56, 343, 578, 508], D: [56, 529, 336, 836], E: [345, 529, 578, 836] },
  28: { A: [63, 57, 583, 380], B: [63, 401, 311, 560], C: [320, 401, 583, 560], D: [63, 581, 583, 762] },
  20: { A: [64, 66, 361, 393], B: [370, 66, 588, 394], C: [63, 413, 294, 791], D: [303, 413, 586, 791] },
  45: { A: [58, 69, 341, 455], B: [351, 69, 582, 455], C: [58, 506, 321, 776], D: [328, 506, 581, 776] },
  23: { A: [61, 62, 583, 332], B: [58, 353, 300, 860], C: [309, 353, 582, 587], D: [309, 609, 582, 860] },
  46: { A: [60, 69, 330, 431], B: [340, 69, 582, 431], C: [60, 453, 265, 602], D: [60, 625, 264, 776], E: [274, 453, 580, 776] },
  27: { A: [67, 65, 319, 386], B: [328, 65, 590, 386], C: [67, 407, 345, 580], D: [67, 602, 345, 786], E: [354, 407, 591, 786] },
  19: { A: [56, 67, 273, 439], B: [283, 67, 578, 439], C: [56, 462, 342, 645], D: [352, 462, 578, 645], E: [56, 667, 578, 864] },
  40: { A: [63, 63, 344, 412], B: [352, 63, 585, 231], C: [352, 253, 585, 412], D: [63, 433, 585, 562], E: [63, 583, 305, 862], F: [318, 583, 583, 862] },
  26: { A: [64, 66, 582, 230], B: [64, 252, 401, 506], C: [412, 252, 582, 506], D: [62, 528, 325, 731], E: [61, 721, 325, 866], F: [335, 528, 582, 866] },
  29: { A: [62, 70, 336, 368], B: [345, 70, 585, 368], C: [62, 391, 270, 868], D: [282, 391, 418, 580], E: [429, 391, 584, 580], F: [282, 603, 584, 868] },
  42: { A: [60, 65, 582, 365], B: [60, 385, 311, 535], C: [60, 557, 311, 768], D: [320, 385, 582, 768], X: [323, 500, 443, 766], Y: [443, 490, 580, 766] },
  43: { A: [65, 70, 587, 275], B: [65, 298, 587, 436], C: [65, 461, 319, 617], D: [65, 641, 319, 867], E: [329, 461, 587, 867] },
  44: { A: [62, 65, 581, 259], B: [62, 280, 269, 533], C: [281, 280, 581, 533], D: [62, 555, 310, 866], E: [321, 555, 581, 866] },
  48: { A: [66, 65, 587, 259], B: [66, 280, 332, 598], C: [340, 280, 587, 598], D: [65, 622, 209, 867], E: [219, 622, 587, 867] },
  56: { A: [65, 69, 380, 360], B: [388, 69, 586, 360], C: [65, 384, 586, 534], D: [65, 558, 274, 788], E: [284, 558, 586, 788] },
  61: { A: [61, 67, 583, 378], B: [62, 403, 279, 866], C: [289, 403, 583, 659], D: [289, 681, 583, 866] },
  77: { A: [52, 68, 305, 296], B: [314, 68, 576, 296], C: [52, 319, 360, 491], E: [52, 512, 266, 809], F: [275, 512, 579, 809] },
  78: { A: [54, 68, 578, 272], B: [54, 329, 578, 495], C: [54, 516, 271, 867], D: [277, 516, 580, 867] },
  88: { A: [55, 53, 579, 350], B: [55, 371, 579, 562], C: [55, 583, 330, 874], D: [339, 583, 579, 874] },
  89: { A: [262, 66, 478, 204], B: [62, 226, 586, 400], C: [112, 421, 586, 595], D: [112, 617, 586, 787] },
  95: { A: [61, 104, 581, 311], B: [58, 332, 328, 631], C: [336, 332, 581, 631], D: [58, 653, 583, 868] },
  97: { A: [52, 69, 576, 366], B: [52, 387, 350, 540], C: [52, 561, 350, 771], D: [359, 387, 578, 771] },
  99: { A: [54, 71, 321, 402], C: [329, 262, 577, 402], D: [54, 425, 250, 811], E: [259, 425, 578, 811] },
  100: { A: [60, 69, 579, 257], B: [60, 279, 243, 532], C: [251, 279, 581, 532], D: [60, 555, 306, 869], E: [315, 555, 584, 869] },
  107: { A: [58, 70, 480, 314], B: [58, 336, 583, 486], C: [416, 600, 584, 808], G: [58, 600, 229, 808] },
  111: { A: [58, 70, 322, 430], B: [329, 70, 580, 430], C: [57, 451, 250, 772], D: [259, 451, 581, 772] },
  112: { A: [62, 68, 362, 419], B: [372, 68, 583, 419], C: [62, 443, 260, 867], D: [270, 443, 584, 867] },
  64: { A: [66, 66, 587, 343], B: [66, 364, 587, 540], C: [66, 562, 588, 869] },
  65: { A: [61, 391, 586, 869] },
  68: { A: [60, 69, 581, 360], B: [60, 382, 308, 689], C: [318, 382, 581, 868] },
  69: { A: [61, 64, 475, 186], B: [61, 208, 311, 438], C: [319, 208, 585, 438], D: [61, 442, 585, 602], E: [61, 607, 234, 865], F: [243, 607, 585, 865] },
  70: { A: [62, 67, 358, 343], B: [367, 67, 584, 343], C: [61, 366, 584, 549], D: [58, 571, 310, 828], E: [319, 571, 584, 828] },
  71: { A: [62, 64, 584, 225], B: [60, 243, 353, 666], C: [363, 243, 583, 454], D: [363, 476, 583, 666], E: [57, 685, 583, 866] },
  72: { A: [54, 50, 578, 268], B: [54, 283, 578, 417], C: [54, 436, 578, 665], D: [53, 681, 297, 876], E: [305, 681, 578, 876] },
  73: { A: [62, 65, 231, 434], B: [240, 65, 585, 434], C: [60, 454, 268, 864], D: [275, 454, 585, 864] },
  74: { A: [60, 62, 584, 236], B: [60, 260, 277, 593], C: [285, 260, 584, 593], D: [60, 614, 584, 862] },
  75: { A: [58, 66, 357, 487], B: [366, 66, 583, 487], C: [58, 510, 253, 868], D: [261, 510, 585, 868] },
  76: { A: [61, 66, 375, 374], B: [383, 66, 583, 374], C: [80, 430, 295, 764], D: [310, 430, 560, 764] },
  79: { A: [60, 64, 582, 212], B: [60, 234, 299, 475], D: [57, 626, 312, 785], E: [321, 626, 582, 785], F: [60, 497, 582, 603], G: [308, 352, 582, 475] },
  80: { A: [61, 65, 328, 334], B: [336, 65, 584, 334], C: [61, 354, 375, 571], D: [383, 354, 583, 571], E: [60, 593, 331, 781], F: [338, 593, 584, 781] },
  81: { A: [52, 66, 249, 297], B: [257, 66, 577, 297], C: [52, 319, 577, 484], D: [52, 506, 280, 828], E: [288, 506, 581, 828] },
  82: { A: [55, 63, 578, 272], B: [55, 294, 227, 570], C: [235, 294, 578, 570], D: [55, 591, 579, 765] },
  83: { A: [59, 66, 317, 368], B: [325, 66, 581, 368], C: [58, 388, 581, 571], F: [58, 388, 304, 571], D: [58, 593, 311, 864], E: [319, 593, 581, 864] },
  85: { A: [59, 64, 292, 315], B: [302, 64, 580, 315], C: [57, 337, 582, 465], D: [57, 490, 312, 766], E: [321, 490, 584, 766] },
  86: { A: [55, 66, 357, 362], B: [366, 66, 578, 362], C: [54, 385, 579, 600], E: [312, 621, 579, 865] },
  87: { A: [64, 71, 332, 436], B: [342, 71, 586, 436], C: [61, 459, 291, 868], D: [299, 459, 586, 868] },
  90: { C: [58, 362, 580, 759] },
  91: { A: [57, 66, 580, 311], B: [57, 333, 580, 485], C: [56, 506, 277, 866], D: [286, 506, 582, 866] },
  92: { A: [58, 66, 307, 328], B: [315, 66, 578, 328], C: [57, 350, 269, 585], D: [279, 350, 580, 585], E: [57, 608, 583, 867] },
  93: { A: [58, 71, 359, 520], B: [368, 71, 579, 299], C: [366, 321, 579, 520] },
  94: { B: [56, 260, 352, 532], C: [360, 260, 581, 532], D: [57, 555, 293, 870], E: [303, 555, 583, 870] },
  96: { A: [61, 64, 579, 222], B: [57, 245, 335, 584], C: [343, 245, 579, 584], D: [56, 605, 579, 823] },
  98: { A: [61, 69, 581, 306], F: [211, 566, 582, 829] },
  101: { A: [57, 69, 347, 401], C: [57, 424, 190, 806], D: [198, 424, 418, 806], E: [426, 424, 581, 806] },
  102: { A: [61, 71, 356, 451], E: [306, 474, 582, 871] },
  103: { A: [61, 67, 292, 405], B: [302, 67, 478, 244], C: [301, 264, 584, 405], D: [59, 428, 584, 591], E: [59, 614, 584, 865] },
  104: { A: [53, 62, 391, 375], E: [52, 570, 285, 862], F: [294, 570, 577, 862] },
  105: { A: [54, 71, 577, 245], B: [54, 268, 307, 523], C: [317, 268, 578, 523], D: [53, 543, 198, 687], E: [208, 543, 397, 871], F: [407, 543, 578, 871] },
  106: { A: [56, 70, 580, 245], C: [59, 418, 412, 625], E: [295, 647, 581, 869] },
  108: { A: [57, 64, 579, 282], B: [56, 304, 305, 585], C: [315, 304, 580, 585], D: [55, 607, 579, 827] },
  109: { A: [62, 73, 584, 345], B: [62, 368, 584, 750] },
  110: { A: [61, 66, 305, 539], B: [314, 66, 580, 243], C: [313, 264, 580, 539], D: [60, 563, 376, 866], E: [384, 563, 580, 866] },
  113: { A: [61, 66, 366, 333], B: [374, 66, 584, 333], C: [61, 356, 313, 546], D: [322, 356, 585, 546], E: [61, 569, 267, 784], F: [276, 569, 586, 784] },
  // 새로 그린 쪽: 위아래로 그림이 하나씩 있다
  201: { A: [20, 20, 620, 420], B: [20, 440, 620, 840] },
  202: { A: [20, 20, 620, 420], B: [20, 440, 620, 840] },
  203: { A: [20, 20, 620, 420], B: [20, 440, 620, 840] },
};

const $ = (id) => document.getElementById(id);
export const stage = $('stage'), ui = $('ui');
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 이야기의 상태. 장이 바뀌어도 이어지고, 갈림길마다 저장된다. */
const FRESH = { alert: 0, wound: 0, caught: 0, ally: true, clues: [], path: '', flags: {} };
export const run = { ...structuredClone(FRESH), time: 0, timed: true, back: '', saved: null, first: '', begin: null };
export const CLUES = {
  lady: '형사가 말한 "그 부인"', envelope: '호머 미술관 문장이 찍힌 돈봉투',
  photo: '청부업자가 지닌 내 사진', ledger: '병동 장부의 "섬으로 이송, 8호"',
  call: '다이애나와 소장의 통화', confess: '가브리엘의 고백: 아버지는 비행기에 타지 않았다',
};
/** 여러 번 하며 찾아낸 길과 단서 */
const KEY = 'hell-play-v1';
export const found = (() => { try { const f = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(f?.routes) && Array.isArray(f?.clues)) return f; } catch { /* 기록이 없으면 새로 */ } return { routes: [], clues: [] }; })();
export function mark(kind, id) {
  if (!found[kind].includes(id)) found[kind].push(id);
  try { localStorage.setItem(KEY, JSON.stringify(found)); } catch { /* 저장하지 못해도 할 수 있다 */ }
}

/** 매 프레임 step(초)를 부르고, 참을 돌려주면 끝난다. 탭이 가려지면 함께 멈춘다. */
export const loop = (step) => new Promise((done) => {
  let last = performance.now();
  const f = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const out = step(dt);
    if (out) done(out); else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
});

/* ---------- 저장 ---------- */
const SAVE = 'hell-play-save-v1';
const copy = () => structuredClone(Object.fromEntries(Object.keys(FRESH).map((k) => [k, run[k]])));
const put = (state) => { Object.assign(run, structuredClone({ ...FRESH, ...state })); alertBy(0); drawWound(); };
/** 갈림길 앞의 상태를 적어 둔다. '마지막 갈림길로'와 '이어서 한다'가 여기로 돌아온다. */
export function keep(scene) {
  run.back = scene; run.saved = copy();
  try { localStorage.setItem(SAVE, JSON.stringify({ back: scene, saved: run.saved, first: run.first, begin: run.begin })); } catch { /* 저장하지 못해도 할 수 있다 */ }
}
export function lastSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE)); return s?.back && s.saved && s.begin && Array.isArray(s.saved.clues) ? s : null; } catch { return null; }
}
/** 장의 첫머리. 경계도는 장마다 새로 시작하고 상처와 단서는 이어진다. */
export function start(scene, state = copy()) {
  put({ ...state, alert: 0, caught: 0, path: '' });
  Object.assign(run, { first: scene, begin: copy(), time: performance.now() });
  return scene;
}
export const startFresh = (scene) => start(scene, FRESH);
export const startOver = () => start(run.first, run.begin);
export function resume(s = run) {
  put(s.saved);
  if (s !== run) Object.assign(run, { first: s.first, begin: s.begin, time: performance.now() });
  return s.back;
}

/* ---------- 소리: 파일 없이 만들어 낸다 ---------- */
let ac, out, noise, rainGain;
let muted = false;
export function openSound() {
  if (ac) { ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  out = ac.createGain(); out.gain.value = muted ? 0 : 0.7; out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  rainGain = ac.createGain(); rainGain.gain.value = 0;
  src.connect(lp).connect(rainGain).connect(out); src.start();
}
export function hiss({ at = 0, len = 0.2, vol = 0.5, freq = 1000, type = 'lowpass' }) {
  if (!ac) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
}
export function tone({ at = 0, len = 0.2, vol = 0.3, from = 440, to = from, type = 'sine' }) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
const SOUND = {
  crash: () => { hiss({ len: 0.7, vol: 0.9, freq: 700 }); tone({ len: 0.5, vol: 0.8, from: 120, to: 35 }); },
  thud: () => { hiss({ len: 0.15, vol: 0.5, freq: 400 }); tone({ len: 0.22, vol: 0.7, from: 110, to: 45 }); },
  keys: () => [0, 0.07, 0.16, 0.3].forEach((at) => tone({ at, len: 0.12, vol: 0.12, from: 2600 + Math.random() * 1600, type: 'triangle' })),
  steps: () => [0, 0.19, 0.38, 0.57].forEach((at) => hiss({ at, len: 0.08, vol: 0.6, freq: 500 })),
  gun: () => { hiss({ len: 0.5, vol: 1, freq: 3500 }); tone({ len: 0.25, vol: 0.9, from: 200, to: 40, type: 'square' }); },
  siren: () => [0, 0.5].forEach((at) => { tone({ at, len: 0.26, vol: 0.14, from: 520, to: 880, type: 'sawtooth' }); tone({ at: at + 0.24, len: 0.26, vol: 0.14, from: 880, to: 520, type: 'sawtooth' }); }),
  slap: () => hiss({ len: 0.18, vol: 0.9, freq: 1500 }),
  swish: () => hiss({ len: 0.2, vol: 0.25, freq: 1800, type: 'bandpass' }),
  thunder: () => { hiss({ len: 1.8, vol: 0.8, freq: 220 }); },
  tick: () => tone({ len: 0.05, vol: 0.16, from: 1200, type: 'square' }),
  beat: () => { tone({ len: 0.12, vol: 0.6, from: 70, to: 45 }); tone({ at: 0.18, len: 0.12, vol: 0.4, from: 60, to: 40 }); },
  win: () => [392, 523, 659, 784].forEach((from, i) => tone({ at: i * 0.13, len: 0.4, vol: 0.2, from, type: 'triangle' })),
};
export const play = (n) => SOUND[n]?.();
$('mute').onclick = () => {
  muted = !muted;
  $('mute').textContent = muted ? '소리 켜기' : '소리 끄기';
  $('mute').setAttribute('aria-pressed', muted);
  if (out) out.gain.value = muted ? 0 : 0.7;
};

/* ---------- 비 ---------- */
let raining = false;
export function rain(on) {
  $('rain').classList.toggle('on', on);
  if (rainGain) rainGain.gain.linearRampToValueAtTime(on ? 0.16 : 0, ac.currentTime + 1);
  if (raining || !on) { raining = on; return; }
  raining = true;
  const c = $('rain'), g = c.getContext('2d');
  const drops = Array.from({ length: 130 }, () => [Math.random(), Math.random(), 0.5 + Math.random()]);
  loop((dt) => {
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgb(235 243 255 / .5)'; g.lineWidth = 1.3; g.beginPath();
    for (const d of drops) {
      if (!calm.matches) { d[1] += dt * 1.9 * d[2]; if (d[1] > 1) { d[1] = -0.08; d[0] = Math.random() * 1.2; } }
      const x = d[0] * w - d[1] * h * 0.2, y = d[1] * h, l = 34 * d[2];
      g.moveTo(x, y); g.lineTo(x - l * 0.2, y + l);
    }
    g.stroke();
    return !raining;
  });
}

/* ---------- 화면 효과 ---------- */
export function again(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
export function flash(red) {
  if (calm.matches) return;
  const f = make('div', `flash${red ? ' red' : ''}`);
  f.onanimationend = () => f.remove();
  $('play').append(f);
}
export function alertBy(n) {
  run.alert = clamp(run.alert + n, 0, 100);
  const m = $('alert');
  m.querySelector('b').style.width = `${run.alert}%`;
  m.classList.toggle('hot', run.alert >= 65);
  m.setAttribute('aria-valuenow', Math.round(run.alert));
  if (n >= 5) again(m, 'up');
}

export function drawWound() {
  $('wound').replaceChildren(make('span', '', '상처'), ...[0, 1, 2].map((i) => make('i', i < run.wound ? 'on' : '')));
  $('wound').setAttribute('aria-label', `상처 ${run.wound}`);
}
/** 대가: 다치면 미니게임이 조금 어려워질 뿐, 이야기는 이어진다. */
export function hurt() {
  run.wound = Math.min(3, run.wound + 1);
  drawWound(); flash(true); again($('wound'), 'up');
}
export function gain(id) {
  if (run.clues.includes(id)) return;
  run.clues.push(id); mark('clues', id); play('win');
  const t = make('div', 'toast'); t.setAttribute('role', 'status');
  t.append(make('b', '', '단서 발견'), make('span', '', CLUES[id]));
  $('play').append(t); setTimeout(() => t.remove(), 4200);
}

/* ---------- 칸 ---------- */
export let shot = null; // 지금 보고 있는 칸
export function clear() { stage.replaceChildren(); shot = null; }
/** 페이지 그림에서 rect 부분만 보이도록 el 안의 .leafin을 놓는다. */
function frame(el, [x0, y0, x1, y1], s) {
  const leaf = el.querySelector('.leafin');
  Object.assign(el.style, { width: `${(x1 - x0) * s}px`, height: `${(y1 - y0) * s}px` });
  Object.assign(leaf.style, { width: `${640 * s}px`, height: `${938 * s}px`, left: `${-x0 * s - 4}px`, top: `${-y0 * s - 4}px` });
  leaf.style.setProperty('--ox', `${((x0 + x1) / 2) * s}px`);
  leaf.style.setProperty('--oy', `${((y0 + y1) / 2) * s}px`);
}
function fit() {
  const W = stage.clientWidth - 34, H = stage.clientHeight - 26;
  if (shot) {
    const [x0, y0, x1, y1] = shot.rect;
    const w = x1 - x0, h = y1 - y0;
    shot.scale = Math.min(W / w, H / h);
    // 세로 화면에서 납작한 칸은 크게 보여주며 옆으로 훑는다
    const pan = !calm.matches && h * shot.scale < H * 0.45;
    if (pan) shot.scale = Math.min((H * 0.55) / h, shot.scale * 1.8);
    frame(shot.el, shot.rect, shot.scale);
    if (pan) { shot.el.style.width = `${W}px`; shot.el.style.setProperty('--pan', `${W - w * shot.scale}px`); }
    shot.el.classList.toggle('pan', pan);
    shot.pan = pan;
  }
  const doors = [...stage.querySelectorAll('.door')];
  if (doors.length) {
    // 세로로 긴 그림은 좁은 화면에서도 나란히 놓아야 크게 보인다
    const tall = doors.every((d) => d.rect[3] - d.rect[1] > (d.rect[2] - d.rect[0]) * 1.4);
    const col = innerWidth <= innerHeight && !tall;
    stage.querySelector('.doors').style.flexDirection = col ? 'column' : 'row';
    for (const d of doors) {
      const [x0, y0, x1, y1] = d.rect;
      frame(d, d.rect, Math.min((col ? W : W / 2 - 14) / (x1 - x0), (col ? H / 2 - 18 : H) / (y1 - y0)));
    }
  }
}
new ResizeObserver(fit).observe(stage);

export function show(p, k, { from = 'slam', tint = 'day' } = {}) {
  const all = [...stage.querySelectorAll('.shot')];
  all.slice(0, -1).forEach((e) => e.remove());
  if (shot) {
    shot.el.classList.add('old');
    const side = from === 'left' ? 1 : -1;
    shot.el.style.transform = `translate(${side * 14}%, -8%) rotate(${side * 4}deg) scale(.86)`;
  }
  const el = make('div', `shot push in-${from}`);
  const leaf = make('div', 'leafin'), img = new Image();
  img.src = imageOf(p); img.alt = '';
  const words = make('div', 'words halo'), dye = make('div', `tint ${tint}`);
  leaf.append(img, words); el.append(leaf, dye);
  stage.append(el);
  shot = { el, words, p, rect: PANELS[p][k] };
  fit();
}

/** 화면을 누르거나 스페이스, 엔터, → 를 누를 때까지 */
const press = () => new Promise((done) => {
  const off = () => { $('play').removeEventListener('click', tap); removeEventListener('keydown', key); };
  const tap = (e) => { if (!e.target.closest('.hud')) { off(); done(); } };
  const key = (e) => { if (!e.repeat && [' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.target.closest?.('.hud')) { e.preventDefault(); off(); done(); } };
  $('play').addEventListener('click', tap); addEventListener('keydown', key);
});

/** 말풍선 글을 한 자씩 찍는다. 도중에 누르면 한꺼번에 나온다.
 *  says: 원문 순번, 또는 그 자리에 새 글을 넣을 때 [순번, 글] */
export async function speak(p, says) {
  const ids = says.map((x) => (Array.isArray(x) ? x[0] : x));
  let hurry = false;
  const small = shot.pan || shot.scale * 14.7 < 13; // 휴대폰에서 말풍선 글자가 작으면 자막도 띄운다
  const text = says.map((x) => (Array.isArray(x) ? x[1] : ko.pages[p][x]));
  $('say').textContent = text.join(' ');
  let sub;
  if (small) { sub = make('p', 'sub'); sub.setAttribute('aria-hidden', 'true'); ui.replaceChildren(sub); }
  const skip = press().then(() => { hurry = true; });
  for (const [n, i] of ids.entries()) {
    const o = layout[p][i], e = make('p', `${o.inv ? 'inv ' : ''}${o.b ? 'big' : ''}`);
    Object.assign(e.style, { left: `${o.x / 6.4}%`, top: `${o.y / 9.38}%`, fontSize: `${o.s / 6.4}cqw`, lineHeight: `${o.l / 6.4}cqw` });
    shot.words.append(e);
    const flat = text[n].replace(/\n/g, ' '), before = text.slice(0, n).join(' ').replace(/\n/g, ' ');
    for (let c = 1; c <= text[n].length; c++) {
      if (!hurry) await wait(30);
      e.textContent = text[n].slice(0, c);
      if (small) sub.textContent = `${before} ${flat.slice(0, c)}`;
    }
  }
  return { skip, hurry };
}

/** 칸 아래에 새로 쓴 이야기를 찍는다. */
async function narrate(text) {
  let hurry = false;
  const sub = make('p', 'sub tell'), ghost = make('span', 'ghost', text), ink = make('span');
  sub.append(ink, ghost); ui.replaceChildren(sub);
  $('say').textContent = text;
  const skip = press().then(() => { hurry = true; });
  for (let c = 1; c <= text.length; c++) { if (!hurry) await wait(26); ink.textContent = text.slice(0, c); ghost.textContent = text.slice(c); }
  return { skip, hurry };
}

/** 한 칸: 그림이 들어오고, 소리와 흔들림이 터지고, 글이 찍힌 뒤 누르면 넘어간다. */
export async function beat(p, k, o = {}) {
  document.querySelector('.toast')?.remove(); // 지난 단서 알림이 새 칸의 글을 가리지 않게
  ui.replaceChildren();
  show(p, k, o);
  play(o.sound ?? 'swish');
  if (o.flash) flash(o.flash === 'red');
  if (o.shake) again(stage, 'shake');
  if (o.alert) alertBy(o.alert);
  await wait(o.from === 'slam' || !o.from ? 260 : 380);
  if (o.sound2) play(o.sound2);
  let said;
  if (o.say) said = await speak(p, o.say);
  else if (o.tell) { // 말풍선이 없는 칸은 곧바로 이야기가 나온다
    said = await narrate(o.tell);
    if (o.clue) gain(o.clue);
    o = { ...o, tell: '' };
  }
  const next = make('button', 'next', '계속'); next.type = 'button';
  if (ui.querySelector('.sub')) ui.append(next); else ui.replaceChildren(next);
  // 글을 다 읽기 전에 누르지 않았다면 speak가 기다리던 누름을 그대로 쓴다
  await (said && !said.hurry ? said.skip : press());
  if (o.tell) {
    const t = await narrate(o.tell);
    if (o.clue) gain(o.clue);
    ui.append(next);
    await (t.hurry ? press() : t.skip);
  }
}

/* ---------- 갈림길 ---------- */
const FUSE = 10; // 초
const ARROW = '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 5h9V0l9 8-9 8v-5H1z" fill="currentColor"/></svg>';
/** text: 물음. names: 보기. late: 시간이 다 되면 고른 것으로 칠 번호. doors: 그림으로 고를 때 [페이지, 칸].
 *  calmly: 서두를 까닭이 없는 갈림길은 시간을 재지 않는다. */
export async function ask({ text, names: labels, late = 0, doors, calmly }) {
  let pick = -1;
  const timed = run.timed && !calmly;
  const ask = make('p', 'sub', text);
  const fuse = make('div', 'fuse'); fuse.innerHTML = '<b></b>';
  ui.replaceChildren(ask);
  if (timed) ui.append(fuse);
  if (doors) {
    clear();
    const row = make('div', 'doors');
    doors.forEach(([dp, dk], i) => {
      const b = make('button', 'door'), leaf = make('div', 'leafin'), img = new Image();
      img.src = imageOf(dp); img.alt = '';
      leaf.append(img); b.append(leaf, make('div', 'tint'), make('span', '', `${'ABC'[i]}. ${labels[i]}`));
      b.rect = PANELS[dp][dk]; b.onclick = () => { pick = i; };
      row.append(b);
    });
    stage.append(row); fit();
  } else {
    const row = make('div', `opts${labels.length > 2 ? ' three' : ''}${labels.some((l) => l.length > 9) ? ' long' : ''}`);
    labels.forEach((t, i) => {
      const b = make('button', 'ribbon');
      b.innerHTML = `<span class="rb-key">${'ABC'[i]}</span><span class="rb-text">${t}</span><span class="rb-arrow">${ARROW}</span>`;
      b.onclick = () => { pick = i; };
      row.append(b);
    });
    ui.append(row);
  }
  $('say').textContent = `${ask.textContent} ${labels.map((t, i) => `${'ABC'[i]} ${t}`).join(', ')}`;
  const key = (e) => { const i = 'abc'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0 && i < labels.length) pick = i; };
  addEventListener('keydown', key);
  let t = 0, sec = 0;
  await loop((dt) => {
    t += dt;
    if (timed) {
      fuse.firstChild.style.transform = `scaleX(${clamp(1 - t / FUSE, 0, 1)})`;
      fuse.classList.toggle('hot', t > FUSE * 0.65);
      if (Math.floor(t) > sec) { sec = Math.floor(t); play(t > FUSE * 0.65 ? 'beat' : 'tick'); }
      if (pick < 0 && t >= FUSE) pick = late;
    }
    return pick >= 0;
  });
  removeEventListener('keydown', key);
  if (timed) alertBy(Math.min(t, FUSE)); // 망설인 시간만큼 경계가 오른다
  stage.querySelector('.doors')?.remove();
  play('thud');
  return pick;
}
/** 원작의 갈림길: p쪽 q번째 글로 묻는다. names는 원문 대신 쓸 보기. */
export const choose = (p, q, late, doors, names) => ask({
  text: ko.pages[p][q].replace(/\n/g, ' ') + (doors && !names ? ` ${ko.questions[p] ?? ''}` : ''), names: names ?? ko.choices[p], late, doors,
});
export const hint = (t) => { const e = make('p', 'sub', t); $('say').textContent = t; return e; };
export const pic = (src) => { const i = new Image(); i.src = src; return i; };
/** 미니게임의 큰 단추 */
export function button(text, act) {
  const b = make('button', 'act', text);
  b.onpointerdown = (e) => { e.preventDefault(); act(); };
  b.onkeydown = (e) => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) act(); } };
  return b;
}

/* ---------- 카드 ---------- */
const ribbon = (t) => { const b = make('button', 'ribbon'); b.innerHTML = `<span class="rb-text">${t}</span><span class="rb-arrow">${ARROW}</span>`; return b; };
export function card(title, body, buttons, cls = '') {
  const el = make('div', `card ${cls}`);
  el.append(make('h1', '', title), ...body);
  const row = make('div', 'ribbons');
  el.append(row);
  $('play').append(el);
  return new Promise((done) => {
    for (const [t, v] of buttons) {
      const b = ribbon(t);
      b.onclick = () => { el.remove(); done(v); };
      row.append(b);
    }
    const book = make('a', 'link', '책으로 읽기'); book.href = './';
    book.style.cssText = 'display:inline-flex;align-items:center';
    el.append(book);
    row.firstChild.focus({ preventScroll: true });
  });
}
/** 장을 마친 화면. buttons: [문구, 할 일] */
export async function report(title, rows, lines, routes, clues, buttons) {
  ui.replaceChildren(); play('win');
  const s = Math.round((performance.now() - run.time) / 1000);
  const dl = make('dl', 'stats');
  for (const [k, v] of [...rows,
    ['상처', run.wound ? `${run.wound}개` : '없음'],
    ['단서', run.clues.length ? run.clues.map((c) => CLUES[c]).join(', ') : '찾지 못했다'],
    ['걸린 시간', `${Math.floor(s / 60)}분 ${s % 60}초`]]) dl.append(make('dt', '', k), make('dd', '', v));
  const n = (kind, ids) => `${ids.filter((i) => found[kind].includes(i)).length}/${ids.length}`;
  const go = await card(title, [dl, ...lines.map((l) => make('p', '', l)),
    make('p', 'dimmed', `이 장에서 찾은 길 ${n('routes', routes)}${clues.length ? `, 단서 ${n('clues', clues)}` : ''}`)], buttons);
  clear();
  return go();
}

/** 앞으로 나올 쪽의 그림을 미리 받아 둔다. */
export const preload = (pages) => { for (const p of pages) new Image().src = imageOf(p); };
alertBy(0); drawWound();
