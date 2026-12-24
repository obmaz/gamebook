// 살아 움직이는 배경. 벽 앞에 세운 종이 조각(새, 구름, 나무, 파도, 매달린 물건, 지나가는 사람)의 움직임. 무엇을 어디에 두는지는 책의 scenery.js에 적는다.
// 이야기의 인형과 달리 늘 움직인다. 자리는 모두 시각만으로 셈해서 저장하거나 되돌릴 것이 없다.
import { book } from './book.js';

/** 조각: [움직임, 그림, x, y, 크기, 그 밖]. 벽은 가로세로 48~952. 그 밖에 적을 수 있는 것
 *  z: 깊이(-24. 0보다 크면 바닥에 선다), on: 이 빛에서만, w: 빠르기, amp: 폭(도 또는 점), ph: 엇갈림, every: 몇 초마다, take: 지나가는 데 몇 초, way: 가는 쪽, clip: 보이는 네모 */

const { LIFE } = book.scenery;
const FLAP = [0, 1, 2, 1], TAU = Math.PI * 2, RAD = Math.PI / 180;
const chance = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** 몇 번째로 지나가는지와 얼마나 갔는지(0~1). 지나가는 때가 아니면 null */
const trip = (t, { every, take, ph = 0 }) => { const q = t + every - ph, n = Math.floor(q / every), u = (q - n * every) / take; return u < 1 ? [n, u] : null; };

/** 이 조각이 때 t에 어디에 어떻게 있는가: { img, x, y, k, rot, flip, hold(붙은 자리: top, mid, low), fade } */
const MOVE = {
  swing: (t, img, x, y, k, o) => ({ img, x, y, k, hold: 'top', rot: o.amp * Math.sin(t * (o.w ?? 1.3) + (o.ph ?? 0)) * (0.7 + 0.3 * Math.sin(t * 0.23)) }),
  string: (t, img, x, y, k, o) => ({ img, x, y, k, hold: 'top', rot: o.amp * 0.35 * Math.sin(t * 0.8 + (o.ph ?? 0)), dy: 7 * Math.sin(t * 1.7 + (o.ph ?? 0)), lean: o.amp * 0.02 * Math.sin(t * 2.3 + (o.ph ?? 0)) }),
  sway: (t, img, x, y, k, o) => ({ img, x, y, k, hold: 'low', rot: o.amp * (Math.sin(t * 0.9 + (o.ph ?? 0)) + 0.4 * Math.sin(t * 2.1 + (o.ph ?? 0))) }),
  drift: (t, img, x, y, k, o) => ({ img, x: ((t * o.w + (o.ph ?? 0) * 10 + 500) % 1400) - 200, y: y + 5 * Math.sin(t * 0.6), k, hold: 'mid', cord: true }),
  wave: (t, img, x, y, k, o) => ({ img, x: x + (o.amp ?? 26) * Math.sin(t * o.w + (o.ph ?? 0)), y: y + 9 * Math.sin(t * o.w * 1.4 + 1 + (o.ph ?? 0)), k, hold: 'low' }),
  sail: (t, img, x, y, k, o) => ({ img, x: o.w ? ((t * o.w + 420) % 1200) - 100 : x + 6 * Math.sin(t * 0.7), y: y + 4 * Math.sin(t * 1.5), k, hold: 'low', rot: (o.amp ?? 3) * Math.sin(t * 1.2) }),
  fly: (t, img, x, y, k, o) => {
    const at = trip(t, o); if (!at) return null;
    const [n, u] = at, way = chance(n) < 0.5 ? -1 : 1, X = -80 + 1160 * u, bob = (o.amp ?? 26) * Math.sin(u * 9 + n);
    const two = o.frames === 2, glide = !two && Math.sin(u * 14 + n) > 0.55; // 가끔 날개를 편 채로 미끄러진다
    return { img: img + (two ? Math.floor(t * 10) % 2 : glide ? 1 : FLAP[Math.floor(t * 9) % 4]), x: way > 0 ? X : 1000 - X, y: y + 70 * (chance(n + 7) - 0.5) + bob, k, flip: way, hold: 'mid', rot: 6 * Math.cos(u * 9 + n) * way };
  },
  walk: (t, img, x, y, k, o) => {
    const at = trip(t, o); if (!at) return null;
    const way = o.way ?? 1, X = -90 + 1180 * at[1], step = t * (o.take < 10 ? 4.2 : 2.3);
    return { img: img + (Math.floor(step) % 2), x: way > 0 ? X : 1000 - X, y: y - 7 * k * Math.abs(Math.sin(step * Math.PI)), k, flip: way, hold: 'low', rot: 1.6 * Math.sin(step * Math.PI) };
  },
  pass: (t, img, x, y, k, o) => { const at = trip(t, o); return at && { img, x: 1100 - 1200 * at[1], y, k, hold: 'low' }; },
  work: (t, img, x, y, k, o) => ({ img: img + (Math.sin(t * TAU * 0.5 * o.w) > 0 ? 1 : 0), x, y, k, flip: o.way ?? 1, hold: 'low', rot: 1.5 * Math.sin(t * TAU * 0.5 * o.w) }),
  look: (t, img, x, y, k, o) => ({ img: Math.floor(t / o.w) % 2 ? `${img}_2` : img, x, y, k, hold: 'low' }),
  peck: (t, img, x, y, k, o) => {
    const q = t + (o.ph ?? 0) * 3, n = Math.floor(q / 2.6), busy = chance(n + (o.ph ?? 0)) < 0.6, hop = q % 2.6;
    const go = (m) => 34 * (chance(m) - 0.5), from = go(n - 1), to = go(n), u = Math.min(1, hop / 0.3);
    return { img: img + (busy && hop > 0.6 && Math.floor(hop * 5) % 2 ? 1 : 0), x: x + from + (to - from) * u, y: y - 12 * Math.sin(u * Math.PI), k, flip: o.way ?? 1, hold: 'low' };
  },
  scurry: (t, img, x, y, k, o) => {
    const at = trip(t, o); if (!at) return null;
    const way = chance(at[0]) < 0.5 ? -1 : 1, u = at[1], X = -60 + 1120 * (u < 0.4 ? u : u < 0.6 ? 0.4 : (u - 0.6) * 1.5 + 0.4), still = u >= 0.4 && u < 0.6; // 가다가 멈춰서 살핀다
    return { img: img + (still ? 1 : Math.floor(t * 12) % 2), x: way > 0 ? X : 1000 - X, y, k, flip: way, hold: 'low' };
  },
  flutter: (t, img, x, y, k, o) => ({ img: img + (Math.floor(t * 11) % 2), x: x + o.amp * Math.sin(t * 1.1 + x) * Math.cos(t * 0.37), y: y + o.amp * 0.6 * Math.sin(t * 1.7), k, hold: 'mid', rot: 25 * Math.sin(t * 1.3) }),
  dangle: (t, img, x, y, k, o) => ({ img, x, y: y - 60 + o.amp * (0.5 + 0.5 * Math.sin(t * 0.35)), k, hold: 'top', rot: 3 * Math.sin(t * 1.4) }),
  puff: (t, img, x, y, k) => { const u = (t % 3.2) / 3.2; return { img, x: x + 30 * u, y: y - 150 * u, k: k * (0.4 + u), hold: 'mid', fade: Math.sin(u * Math.PI) * 0.8 }; },
};
/** 이 장소, 이 빛에서 때 t에 보이는 조각들. 뒤에서부터 */
export function alive(place, light, t, still) {
  const out = [];
  for (const [move, img, x, y, k, o] of LIFE[place] ?? []) {
    if (o.on && !o.on.includes(light)) continue;
    if (still && o.every) continue; // 움직임을 줄인 화면에는 지나가는 것을 두지 않는다
    const at = MOVE[move](still ? 0 : t, img, x, y, k, o);
    if (at) out.push({ z: -24, ...at, rot: (at.rot ?? 0) * RAD, z: o.z ?? -24, clip: o.clip });
  }
  return out;
}
/** 이 장소에 드는 그림 이름 모두 */
const FRAMES = { fly: 3, walk: 2, work: 2, peck: 2, scurry: 2, flutter: 2 };
export const needs = (place) => (LIFE[place] ?? []).flatMap(([move, img, , , , o]) => (move === 'look' ? [img, `${img}_2`] : FRAMES[move] ? Array.from({ length: o.frames ?? FRAMES[move] }, (_, i) => img + i) : [img]));
