// 살아 움직이는 배경. 장소마다 벽 앞에 세우는 종이 조각: 새, 구름, 나무, 파도, 매달린 물건, 지나가는 사람.
// 이야기의 인형과 달리 늘 움직인다. 자리는 모두 시각만으로 셈해서 저장하거나 되돌릴 것이 없다.

/** 조각: [움직임, 그림, x, y, 크기, 그 밖]. 벽은 가로세로 48~952. 그 밖에 적을 수 있는 것
 *  z: 깊이(-24. 0보다 크면 바닥에 선다), on: 이 빛에서만, w: 빠르기, amp: 폭(도 또는 점), ph: 엇갈림, every: 몇 초마다, take: 지나가는 데 몇 초, way: 가는 쪽, clip: 보이는 네모 */
const DAY = 'day dusk', DARK = 'night dusk', NIGHT = 'night lamp riot';
const gulls = (y = 210, k = 0.42) => [['fly', 'gull', 0, y, k, { every: 13, take: 8, on: DAY }], ['fly', 'gull', 0, y + 80, k * 0.75, { every: 17, take: 11, ph: 6, on: DAY }]];
const crows = (y = 200, k = 0.36) => [['fly', 'crow', 0, y, k, { every: 15, take: 8, on: DAY }], ['fly', 'crow', 0, y + 50, k * 0.8, { every: 15, take: 8, ph: 0.9, on: DAY }]];
const bats = (y = 200, k = 0.32) => [['fly', 'bat', 0, y, k, { every: 9, take: 4.5, amp: 60, frames: 2, on: NIGHT }]];
const clouds = (y = 170, k = 0.6) => [['drift', 'cloud0', 0, y, k, { w: 9 }], ['drift', 'cloud1', 0, y + 90, k * 0.8, { w: 14, ph: 60 }]];
const waves = (y, k = 0.95) => [['wave', 'wave0', 500, y, k, { w: 0.9 }], ['wave', 'wave1', 500, y + 46, k * 1.08, { w: 1.15, ph: 2, z: -18 }]];
const rat = (y = 975) => [['scurry', 'rat', 0, y, 0.34, { every: 21, take: 2.6, ph: 9, z: 6 }]];
const moth = (x, y) => [['flutter', 'moth', x, y, 0.2, { amp: 90, on: NIGHT + ' dusk' }]];
const patrol = (y, k, clip) => [['walk', 'sentry', 0, y, k, { every: 26, take: 17, ph: 14, clip }]];
const spider = (x) => [['dangle', 'spider', x, 48, 0.3, { amp: 90 }]];

export const LIFE = {
  // 바깥
  dig: [...clouds(150, 0.7), ['sway', 'palm0', 150, 830, 0.95, { amp: 2.2 }], ['sway', 'palm1', 868, 836, 0.9, { amp: 2.6, ph: 2 }], ['sway', 'bush', 110, 850, 0.8, { amp: 1.6, ph: 1 }], ['sway', 'bush', 905, 856, 0.75, { amp: 1.8, ph: 3 }],
    ['fly', 'macaw', 0, 260, 0.4, { every: 14, take: 7, ph: 3 }], ['walk', 'digB', 0, 905, 0.5, { every: 24, take: 16, ph: 12 }]],
  market: [...clouds(130, 0.5), ['string', 'pennants', 500, 78, 1.02, { amp: 1.6 }], ['string', 'pennants', 500, 170, 0.98, { amp: 2, ph: 2 }], ['swing', 'bell', 500, 288, 0.3, { amp: 9, w: 1.5 }], ...crows(300, 0.26),
    ['walk', 'lady', 0, 915, 0.5, { every: 23, take: 15, ph: 4, on: DAY }], ['walk', 'sack', 0, 915, 0.5, { every: 29, take: 19, ph: 21, way: -1, on: DAY }], ['walk', 'boy', 0, 918, 0.42, { every: 31, take: 7, ph: 11, on: DAY }],
    ['peck', 'pigeon', 330, 968, 0.3, { z: 5, on: DAY }], ['peck', 'pigeon', 420, 985, 0.32, { z: 8, ph: 2.3, way: -1, on: DAY }], ...bats(330, 0.26)],
  street: [...clouds(130, 0.55), ['string', 'clothes', 470, 330, 0.5, { amp: 2.6 }], ['swing', 'sign', 150, 610, 0.42, { amp: 5 }], ...gulls(180, 0.32), ['walk', 'lady', 0, 915, 0.46, { every: 27, take: 17, ph: 6 }], ['walk', 'boy', 0, 915, 0.38, { every: 33, take: 8, ph: 20, way: -1 }], ['peck', 'pigeon', 560, 965, 0.3, { z: 5 }]],
  slum: [['string', 'clothes', 540, 300, 0.62, { amp: 2.4 }], ...bats(130), ...rat()],
  castle: [...clouds(120, 0.55), ...crows(180, 0.3), ['walk', 'sack', 0, 880, 0.3, { every: 30, take: 24, ph: 8 }]],
  plain: [...clouds(130, 0.6), ...crows(230, 0.28), ...bats(180, 0.22)],
  hills: [...clouds(170, 0.65), ...crows(330, 0.3), ...bats(300, 0.26)],
  shore: [...clouds(150, 0.6), ...gulls(260, 0.36), ['sail', 'sailboat', 0, 690, 0.26, { w: 5 }]],
  border: [...clouds(150, 0.7), ...crows(260, 0.3), ['sail', 'sailboat', 0, 660, 0.16, { w: 3 }]],
  airfield: [...clouds(130, 0.6), ...crows(240, 0.28)],
  tunnel: [...clouds(120, 0.4), ...bats(420, 0.26), ...crows(150, 0.26)],
  junction: [...clouds(150, 0.55), ...crows(170, 0.3)],
  track: [...clouds(150, 0.55), ...bats(240, 0.26)],
  station: [['swing', 'gas', 455, 258, 0.42, { amp: 5 }], ...moth(455, 330), ...crows(150, 0.24), ['peck', 'pigeon', 640, 968, 0.3, { z: 4, on: DAY }], ['peck', 'pigeon', 720, 980, 0.32, { z: 7, ph: 1.7, way: -1, on: DAY }]],
  swamp: [...bats(220), ['sway', 'bush', 130, 900, 0.7, { amp: 2.4 }], ...moth(640, 520), ...moth(350, 420)],
  // 바다
  coast: [...clouds(140, 0.6), ...waves(905, 0.95), ...bats(260, 0.24)],
  pier: [...clouds(130, 0.55), ...gulls(210, 0.4), ...patrol(362, 0.2, [548, 48, 404, 400]), ...waves(912, 0.95), ['sail', 'rowboat', 150, 870, 0.34, { w: 0, amp: 5 }]],
  isle: [...clouds(120, 0.6), ...gulls(250, 0.34), ...waves(870, 0.95)],
  rocks: [...clouds(150, 0.5), ...gulls(220, 0.36), ...bats(240, 0.24)],
  sea: [['drift', 'cloud2', 0, 170, 0.8, { w: 16 }], ['drift', 'cloud1', 0, 260, 0.7, { w: 24, ph: 70 }], ...waves(800, 0.95), ['wave', 'wave0', 500, 912, 1.05, { w: 1.3, ph: 4, amp: 40, z: -12 }]],
  beach: [...clouds(150, 0.55), ...gulls(240, 0.4), ...waves(842, 0.95)],
  village: [...clouds(120, 0.5), ...gulls(230, 0.36), ['sail', 'rowboat', 640, 780, 0.5, { w: 0, amp: 4 }], ['sail', 'sailboat', 0, 622, 0.18, { w: 4 }]],
  seagate: [...bats(120, 0.26), ...rat()],
  // 감옥 바깥
  gate: [...bats(110), ...patrol(182, 0.16)],
  court: [...clouds(110, 0.5), ...crows(130, 0.3), ['work', 'sweep', 850, 900, 0.5, { w: 1.1, way: -1, on: DAY }], ['walk', 'inmate', 0, 905, 0.5, { every: 22, take: 18, ph: 9, on: DAY }]],
  yard: [...bats(150)],
  roof: [...clouds(170, 0.6), ...bats(320), ...patrol(736, 0.17)],
  freegate: [...clouds(120, 0.55), ...gulls(200, 0.36)],
  mfront: [...clouds(120, 0.4), ...bats(170)],
  // 안
  wall: [...moth(300, 200), ...rat()],
  corridor: [['swing', 'lamp2', 500, 48, 0.4, { amp: 5 }], ...moth(500, 200), ...rat()],
  ward: [...moth(470, 250), ...rat()],
  room: [...moth(300, 380)],
  passage: [['walk', 'inmate', 0, 905, 0.52, { every: 25, take: 18, ph: 10, clip: [48, 60, 904, 800] }], ...rat()],
  dblock: [['swing', 'bulb', 330, 48, 0.36, { amp: 4 }], ['swing', 'bulb', 670, 48, 0.36, { amp: 4, ph: 1.3 }], ...moth(330, 210), ...rat()],
  solitary: [...spider(800), ...rat()],
  stone: [['swing', 'gas', 800, 48, 0.55, { amp: 4 }], ...moth(800, 200), ...rat()],
  tower: [...moth(500, 260), ...spider(170)],
  oak: [...spider(150), ...rat()],
  laundry: [['string', 'clothes', 330, 260, 0.56, { amp: 2 }], ['puff', 'puff', 760, 420, 0.5, {}], ...rat()],
  police: [['swing', 'bulb', 500, 48, 0.62, { amp: 6 }], ...moth(500, 270)],
  hall: [['swing', 'bulb', 690, 48, 0.42, { amp: 4 }], ...moth(690, 210)],
  visit: [['swing', 'bulb', 300, 48, 0.36, { amp: 3.5 }], ...moth(300, 190)],
  office: [['swing', 'bulb', 330, 48, 0.38, { amp: 3.5 }], ...moth(330, 200)],
  museum: [['look', 'tourists', 560, 900, 0.44, { w: 2.4, on: DAY }], ...moth(500, 220)],
  trial: [['swing', 'chandelier', 500, 48, 0.42, { amp: 2, w: 1 }]],
  hotel: [['swing', 'bulb', 180, 48, 0.4, { amp: 4 }], ...moth(180, 200)],
  store: [['swing', 'dollstring', 300, 48, 0.55, { amp: 5 }], ['swing', 'masks', 740, 48, 0.6, { amp: 4, ph: 1.4 }], ...moth(560, 260)],
  carin: [['swing', 'hook', 250, 90, 0.5, { amp: 9, w: 2.2 }], ['swing', 'gas', 780, 90, 0.5, { amp: 8, w: 2.2, ph: 0.5 }]],
  cabin: [['pass', 'palm0', 0, 500, 0.5, { every: 5, take: 1.7, way: -1, clip: [172, 112, 656, 350] }], ['pass', 'bush', 0, 490, 0.6, { every: 3.4, take: 1.5, ph: 1.6, way: -1, clip: [172, 112, 656, 350] }], ['swing', 'strap', 330, 48, 0.42, { amp: 8, w: 2.4 }], ['swing', 'strap', 670, 48, 0.42, { amp: 8, w: 2.4, ph: 0.4 }]],
  auction: [['swing', 'chandelier', 292, 48, 0.62, { amp: 2.2, w: 1 }], ['swing', 'chandelier', 712, 48, 0.62, { amp: 2.2, w: 1, ph: 1.6 }]],
  study: [...moth(620, 230)],
  dining: [['swing', 'chandelier', 500, 48, 0.55, { amp: 2, w: 1 }]],
  kitchen: [['fly', 'crow', 0, 330, 0.2, { every: 12, take: 5, clip: [205, 185, 600, 370] }], ['puff', 'puff', 640, 560, 0.3, {}]],
  lounge: [['fly', 'gull', 0, 330, 0.24, { every: 10, take: 6, clip: [90, 215, 790, 440] }]],
};

/** 군중의 두 번째 동작: 그림 이름 → 한 동작을 하고 있는 시간(초). 두 번째 그림의 이름은 뒤에 _2가 붙는다 */
export const CROWD = { men: 0.7, sitL: 2.6, sitR: 3.1, laughL: 0.5, laughR: 0.45, digA: 0.85, digC: 0.7, tourists: 2.2, freed: 0.6, guests: 2.8, feast: 1.9, run1: 0.17, run2: 0.16, run3: 0.18, run4: 0.17, run5: 0.16, run6: 0.19 };
/** 이름 있는 사람: 장면이 움직이는 동안에만 두 동작을 오간다 */
export const ACT = { vendor: 0.8, vendorS: 0.6, lawyer: 0.7, judge: 0.55 };
/** 자리를 옮기는 동안에만 걸음을 바꾼다 */
export const STRIDE = { piggy: 0.34, piggyD: 0.6 };
/** 물에 뜨거나 바람을 받는 종이는 늘 흔들린다: [도, 점] */
export const FLOAT = { reeds: [1.5, 0], ship: [1.6, 5], chaser: [1.8, 6], raft: [2.2, 7], raftS: [2.2, 7], fin: [2, 8] };

/** 종이에 매달린 물건: [그림, 가로(가운데가 0), 바닥에서의 높이(1이 꼭대기), 크기, 도, 엇갈림] */
export const HANG = { stall: [['mask0', -0.32, 0.775, 0.62, 7, 0], ['mask1', -0.11, 0.775, 0.62, 6, 1.3], ['mask2', 0.1, 0.775, 0.62, 7, 2.4], ['mask3', 0.31, 0.775, 0.62, 6, 3.5], ['chili', -0.475, 0.78, 0.5, 8, 0.7], ['star', 0.475, 0.78, 0.5, 8, 2]] };
/** 연기가 나는 자리: [가로, 바닥에서의 높이] */
export const SMOKE = { loco: [0.3, 1] };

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
