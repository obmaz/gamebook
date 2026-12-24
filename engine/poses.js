// 종이 인형의 부품 번호와 자세. 뼈대가 같으므로 어느 인물이나 쓴다.

/** 부품 이름 → 그림 이름 뒤에 붙는 번호 (머리, 몸통, 위팔, 아래팔, 허벅지, 종아리) */
export const PART = { head: 0, torso: 1, ua: 2, fa: 3, th: 4, sh: 5 };

/** 각도는 도. 앞으로 굽히면 +. f 앞팔, b 뒤팔, l 앞다리, m 뒷다리 (1 위, 2 아래). rot: 온몸을 눕힌다. lift: 띄운다 */
const BASE = { lean: 1, head: 0, f1: 6, f2: 12, b1: -8, b2: 12, l1: 5, l2: -5, m1: -6, m2: -3, lift: 0, rot: 0 };
const floor = { l1: 130, l2: -105, m1: 126, m2: -98 };
export const POSE = Object.fromEntries(Object.entries({
  stand: {},
  guard: { lean: 4, f1: 38, f2: 88, b1: 58, b2: 70, l1: 24, l2: -26, m1: -16, m2: -20 },
  point: { lean: 5, f1: 92, f2: 2, l1: 12, m1: -10 },
  offer: { lean: 6, f1: 48, f2: 34, l1: 10, m1: -8 },
  hold: { lean: 2, f1: 40, f2: 92 },
  cross: { lean: -3, head: -2, f1: 34, f2: 96, b1: 30, b2: 92, l1: 10, m1: -9 },
  sad: { lean: 11, head: 20, f1: 8, f2: 10 },
  turned: { lean: 7, head: 16, f1: 30, f2: 110, b1: 30, b2: 110 },
  floor: { ...floor, lean: 14, head: 0, f1: 52, f2: 34, b1: 50, b2: 30 },
  slump: { ...floor, lean: 26, head: 24, f1: 48, f2: 30, b1: 46, b2: 26 },
  give: { ...floor, lean: 18, f1: 82, f2: 10, b1: 50, b2: 30 },
  chair: { l1: 88, l2: -86, m1: 82, m2: -82, lean: -2, f1: 42, f2: 52, b1: 36, b2: 58 },
  grab: { lean: 14, f1: 88, f2: 4, b1: 80, b2: 10, l1: 26, l2: -22, m1: -20, m2: -8 },
  choke: { lean: -14, head: -16, f1: 66, f2: 62, b1: 74, b2: 50, l1: 12, l2: -20, m1: 2, m2: -26 },
  leap: { lean: 40, head: -20, f1: 112, f2: 6, b1: 96, b2: 12, l1: 36, l2: -60, m1: -44, m2: -20, lift: 60 },
  down: { lean: -8, head: 32, f1: 14, f2: 14, b1: 26, b2: 20, l1: 100, l2: -40, m1: 94, m2: -32 },
  push: { lean: 22, f1: 84, f2: 6, b1: 78, b2: 10, l1: 34, l2: -30, m1: -28, m2: -6 },
  trip: { lean: 30, head: -14, f1: 70, f2: 20, b1: 90, b2: 10, l1: 42, l2: -34, m1: -34, m2: -16 },
  lie: { rot: -88, lean: 0, head: 4, f1: 14, f2: 60, b1: 4, b2: 8, l1: 12, l2: -16, m1: 2, m2: -4 },
  kick: { lean: -14, l1: 78, l2: -10, m1: -4, m2: -12, f1: -30, f2: 40, b1: 50, b2: 40 },
  run: { lean: 18, head: -8, f1: 40, f2: 80, b1: -46, b2: 70, l1: 14, l2: -34, m1: -14, m2: -40 },
  crouch: { lean: 44, head: -18, f1: 50, f2: 6, b1: 24, b2: 30, l1: 80, l2: -120, m1: 14, m2: -102 },
  gasp: { lean: -4, head: 4, f1: 56, f2: 126, b1: 50, b2: 128 },
  wary: { lean: 8, head: 4, f1: 30, f2: 40, b1: 14, b2: 40, l1: 16, l2: -16, m1: -14, m2: -10 },
  up: { lean: 2, head: -12, f1: 172, f2: 4, b1: 150, b2: 16 },
  boost: { lean: 0, head: -8, f1: 128, f2: 50, b1: 124, b2: 54, l1: 10, m1: -10 },
  wobble: { lean: 12, head: -10, f1: 128, f2: 40, b1: 124, b2: 40, l1: 30, l2: -44, m1: -4, m2: -34 },
  reach: { lean: 62, head: -30, f1: 74, f2: 6, b1: 60, b2: 14, l1: 96, l2: -116, m1: 40, m2: -120 },
  hang: { lean: 0, head: -16, f1: 176, f2: 2, b1: 168, b2: 6, l1: 26, l2: -46, m1: 4, m2: -20 },
  block: { lean: -4, head: 0, f1: 64, f2: 62, b1: 58, b2: 60, l1: 26, l2: -20, m1: -20, m2: -12 },
  stab: { lean: 26, head: -14, f1: 92, f2: 8, b1: -34, b2: 60, l1: 46, l2: -42, m1: -34, m2: -6 },
  land: { lean: 30, head: -20, f1: 44, f2: 30, b1: -30, b2: 40, l1: 80, l2: -112, m1: 40, m2: -100 },
  phone: { lean: -2, head: 4, f1: 62, f2: 118, b1: 8, b2: 20 },
  cuffed: { lean: 4, head: 8, f1: 30, f2: 42, b1: 34, b2: 38 },
  chairback: { l1: 88, l2: -80, m1: 82, m2: -76, lean: -20, head: -18, f1: 60, f2: 50, b1: 50, b2: 60 },
  chairpoint: { l1: 88, l2: -86, m1: 82, m2: -82, lean: 10, f1: 96, f2: 2, b1: 50, b2: 58 },
  chairsad: { l1: 88, l2: -86, m1: 82, m2: -82, lean: 18, head: 26, f1: 50, f2: 44, b1: 46, b2: 48 },
  write: { l1: 88, l2: -86, m1: 82, m2: -82, lean: 20, head: 18, f1: 54, f2: 62, b1: 40, b2: 60 },
  // 주먹다짐
  spread: { lean: 0, head: -14, f1: 104, f2: 14, b1: -104, b2: -14, l1: 62, l2: -22, m1: -62, m2: 22 }, spreadup: { lean: 0, head: -20, f1: 160, f2: 10, b1: -104, b2: -14, l1: 62, l2: -22, m1: -62, m2: 22 },
  duck: { lean: 52, head: -30, f1: 30, f2: 110, b1: 50, b2: 100, l1: 88, l2: -118, m1: 18, m2: -104 },
  wind: { lean: -14, head: 4, f1: -62, f2: 104, b1: 55, b2: 60, l1: 30, l2: -14, m1: -14, m2: -34 },
  swing: { lean: 24, head: -14, f1: 98, f2: 0, b1: -30, b2: 80, l1: 46, l2: -44, m1: -36, m2: -4 },
  over: { lean: 34, head: -6, f1: 66, f2: 22, b1: -10, b2: 60, l1: 50, l2: -52, m1: -36, m2: -6 },
  punch: { lean: 20, head: -6, f1: 102, f2: 4, b1: 5, b2: 100, l1: 44, l2: -42, m1: -36, m2: -6 },
  fly: { lean: -24, head: -24, f1: 78, f2: 18, b1: 95, b2: 10, l1: 34, l2: -8, m1: 10, m2: -18 },
}).map(([name, p]) => [name, { ...BASE, ...p }]));
