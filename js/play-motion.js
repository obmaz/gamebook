// 움직이는 칸: 그림 한 장을 조금씩 휘어 숨 쉬고 흔들리게 하고, 눈 감은 얼굴과 다른 입 모양을 겹쳐 깜빡이고 말하게 한다.
// 여기에 없는 칸이나 WebGL이 없는 기기에서는 원래 그림이 그대로 보인다.
import { PANELS } from './play-pages.js';

/** 자리는 모두 칸의 왼쪽 위에서 잰 그림 화소(640 기준의 두 배)다.
 *  eyes: 깜빡이는 눈 [왼쪽, 위, 오른쪽, 아래]. mouth: 입. talks: 말풍선의 주인이다. rest: 가만히 있을 때 다른 입을 겹치는 정도. after: 글이 끝난 뒤.
 *  warps: 휘는 곳. at 가운데, r 반지름, by 옮기는 거리, turn 기울기(라디안), every 한 번 도는 초, late 늦게 시작하는 초, wave 아래로 갈수록 늦게 따라오는 정도.
 *  glass: 빛이 스치는 유리의 네 귀(시계 방향). sun: 비스듬한 햇살과 먼지 */
export const MOTION = {
  '3A': { sun: true, glass: [[126, 154, 420, 154, 420, 312, 126, 312], [553, 152, 808, 152, 808, 312, 553, 312]] },
  '1A': {
    eyes: [[425, 296, 592, 332]],
    warps: [
      { at: [510, 600], r: [330, 220], by: [0, -9], every: 4 }, { at: [513, 320], r: [210, 240], by: [4, 0], turn: 0.021, every: 6.4 },
      { at: [405, 265], r: [80, 120], by: [9, 0], every: 2.8, wave: 0.03 }, { at: [622, 265], r: [80, 120], by: [9, 0], every: 2.8, late: 0.4, wave: 0.03 },
    ],
  },
  '1D': {
    eyes: [[172, 286, 296, 316]],
    warps: [{ at: [230, 560], r: [220, 180], by: [0, -8], every: 4.6 }, { at: [232, 300], r: [150, 190], by: [0, 3], turn: 0.024, every: 7 }],
  },
  '2B': {
    eyes: [[198, 306, 340, 344]], mouth: { at: [234, 376, 298, 416], rest: 0, after: 1 }, // 말이 끝나면 옅게 웃는다
    warps: [
      { at: [270, 640], r: [250, 220], by: [0, -8], every: 4.4 }, { at: [264, 330], r: [180, 210], by: [3, 0], turn: 0.018, every: 6.8 },
      { at: [180, 640], r: [75, 300], by: [14, 0], every: 3.6, wave: 0.012 }, { at: [392, 640], r: [75, 300], by: [14, 0], every: 3.6, late: 0.5, wave: 0.012 },
    ],
  },
  '3D': {
    eyes: [[98, 290, 222, 336], [362, 212, 410, 246]], mouth: { at: [140, 344, 198, 386], rest: 1, talks: true },
    warps: [
      { at: [170, 320], r: [140, 150], by: [0, 3], turn: 0.033, every: 4.8 }, { at: [180, 530], r: [170, 120], by: [0, -6], every: 3.8 },
      { at: [80, 420], r: [60, 120], by: [12, 0], every: 2.6, wave: 0.02 }, { at: [425, 240], r: [150, 200], by: [3, 0], turn: 0.018, every: 6.2 },
      { at: [335, 190], r: [40, 80], by: [6, 0], every: 2.9, wave: 0.03 },
    ],
  },
  '4A': {
    eyes: [[146, 256, 226, 296], [418, 258, 500, 284]], mouth: { at: [442, 302, 480, 324], rest: 0, talks: true },
    glass: [[2, 445, 470, 565, 415, 664, 2, 664]],
    warps: [
      { at: [185, 270], r: [90, 110], by: [0, 3], turn: 0.036, every: 5.2 }, { at: [252, 290], r: [45, 80], by: [8, 0], every: 2.5, wave: 0.03 },
      { at: [461, 270], r: [115, 125], by: [0, 3], turn: 0.024, every: 6 }, { at: [470, 440], r: [140, 110], by: [0, -6], every: 4 },
    ],
  },
};

const WARPS = 8, SPOTS = 4, PANES = 2;
const VERT = 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }';
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D page, alt;
uniform vec2 size; uniform vec4 crop; uniform float t, sun;
uniform vec4 where_[${WARPS}], push_[${WARPS}]; uniform vec2 beat_[${WARPS}];
uniform vec4 spot[${SPOTS}]; uniform vec2 mix_[${SPOTS}];
uniform vec4 paneA[${PANES}], paneB[${PANES}];
float side(vec2 a, vec2 b, vec2 p) { return smoothstep(-1., 1., ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / max(length(b - a), 1.)); }
float hash(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() {
  vec2 p = v * size, off = vec2(0.);
  for (int i = 0; i < ${WARPS}; i++) {
    vec2 d = p - where_[i].xy;
    float w = 1. - smoothstep(.15, 1., length(d / where_[i].zw));
    float s = sin(beat_[i].x - beat_[i].y * d.y);
    off += w * s * (push_[i].xy + push_[i].z * vec2(-d.y, d.x));
  }
  vec2 rim = min(p, size - p);
  off *= smoothstep(4., 30., min(rim.x, rim.y)); // 칸의 테두리는 휘지 않는다
  vec2 q = clamp(p - off, vec2(1.), size - 1.);
  vec3 c = texture2D(page, crop.xy + q / size * crop.zw).rgb;
  vec3 other = texture2D(alt, q / size).rgb;
  for (int i = 0; i < ${SPOTS}; i++) {
    vec2 mid = (spot[i].xy + spot[i].zw) * .5, half_ = max((spot[i].zw - spot[i].xy) * .5, vec2(.01));
    float m = 1. - smoothstep(.8, 1., length(pow(abs((q - mid) / half_), vec2(3.))));
    float lid = mix(spot[i].y - 4., spot[i].w + 4., mix_[i].x);
    m *= mix(mix_[i].x, 1. - smoothstep(lid - 2., lid + 2., q.y), mix_[i].y);
    c = mix(c, other, m);
  }
  for (int i = 0; i < ${PANES}; i++) {
    vec2 a = paneA[i].xy, b = paneA[i].zw, e = paneB[i].xy, f = paneB[i].zw;
    float in_ = side(a, b, p) * side(b, e, p) * side(e, f, p) * side(f, a, p) * step(1., length(e - a));
    float x = (p.x + p.y * .8 - a.x) / max(e.x - a.x + (e.y - a.y) * .8, 1.);
    float at = fract(t / 4.2 + float(i) * .22) * 2.2 - .6;
    float band = (1. - smoothstep(.05, .13, abs(x - at))) + .7 * (1. - smoothstep(.02, .05, abs(x - at - .2)));
    c *= mix(vec3(1.), mix(vec3(.72, .81, .88), vec3(1.), min(band, 1.)), in_);
  }
  if (sun > 0.) {
    float x = (p.x - p.y * .55) / size.x + sin(t * .25) * .03, ray = 0.;
    for (int i = 0; i < 3; i++) { float n = float(i); ray = max(ray, 1. - smoothstep(.05, .085, abs(x - .12 - n * .26))); }
    c *= mix(vec3(.82, .84, .88), vec3(1., .97, .86), ray);
    for (int i = 0; i < 26; i++) {
      float n = float(i) + 1.;
      vec2 m = vec2(fract(hash(n) + t * (.006 + .012 * hash(n + 40.)) + .012 * sin(t * .7 + n)), fract(hash(n + 80.) - t * (.012 + .02 * hash(n + 9.)))) * size;
      float glow = 1. - smoothstep(1.2, 2.4 + 2.2 * hash(n + 3.), length(p - m));
      c = mix(c, vec3(.86, .62, .2), glow * (.35 + .65 * ray) * (.55 + .45 * sin(t * 1.7 + n * 2.)));
    }
  }
  gl_FragColor = vec4(c, 1.);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let gl, canvas, at, dead = false;
function open() {
  if (gl || dead) return;
  canvas = document.createElement('canvas'); canvas.className = 'living'; canvas.setAttribute('aria-hidden', 'true');
  gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  const fail = () => { dead = true; canvas.remove(); };
  if (!gl) { fail(); return; }
  canvas.addEventListener('webglcontextlost', fail);
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('움직이는 칸을 만들지 못했다', gl.getProgramInfoLog(prog)); fail(); return; }
  gl.useProgram(prog);
  at = (n) => gl.getUniformLocation(prog, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(at('page'), 0); gl.uniform1i(at('alt'), 1);
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
}
const fill = (unit, img) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); };
const flat = (list, n, size) => { const out = new Float32Array(n * size); list.forEach((v, i) => out.set(v, i * size)); return out; };

/** 겹칠 얼굴이 있는 칸의 그림 */
const faces = {};
const faceOf = (id) => { const m = MOTION[id]; if (!m?.eyes && !m?.mouth) return null; if (!faces[id]) { faces[id] = new Image(); faces[id].src = `images/anim/${id}.webp`; } return faces[id]; };
/** 이 쪽들에서 쓸 얼굴 그림을 미리 받는다. */
export const warm = (pages) => Object.keys(MOTION).filter((id) => pages.includes(parseInt(id, 10))).forEach(faceOf);

/** 눈 하나의 깜빡임: 빨리 감고 조금 느리게 뜬다. */
function blinker(first) {
  let next = first;
  return (t) => {
    const s = t - next;
    if (s > 0.3) next = t + (Math.random() < 0.2 ? 0.12 : 2 + Math.random() * 2.6);
    return s < 0 || s > 0.3 ? 0 : s < 0.08 ? s / 0.08 : s < 0.16 ? 1 : 1 - (s - 0.16) / 0.14;
  };
}

/** 칸에 움직임을 붙인다. 돌려준 함수를 프레임마다 부른다(초, 말하는 중인가). 움직이지 않는 칸이면 null. */
export function bring(p, k, leaf, img) {
  canvas?.remove();
  const id = p + k, m = MOTION[id];
  if (!m || dead) return null;
  open();
  if (dead) return null;
  const [x0, y0, x1, y1] = PANELS[p][k], W = (x1 - x0) * 2, H = (y1 - y0) * 2, face = faceOf(id);
  const eyes = (m.eyes ?? []).map((box, i) => ({ box, blink: blinker(1 + i * 0.7) }));
  let t = 0, ready = false, faced = false, mouth = m.mouth?.rest ?? 0, turn = 0, spoke = false;
  const setup = () => {
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    Object.assign(canvas.style, { left: `${x0 / 6.4}%`, top: `${y0 / 9.38}%`, width: `${(x1 - x0) / 6.4}%`, height: `${(y1 - y0) / 9.38}%` });
    fill(0, img);
    gl.uniform2f(at('size'), W, H); gl.uniform4f(at('crop'), x0 / 640, y0 / 938, (x1 - x0) / 640, (y1 - y0) / 938); gl.uniform1f(at('sun'), m.sun ? 1 : 0);
    const w = m.warps ?? [], g = m.glass ?? [];
    gl.uniform4fv(at('where_'), flat(w.map((o) => [...o.at, ...o.r]), WARPS, 4).map((v) => v || 1));
    gl.uniform4fv(at('push_'), flat(w.map((o) => [...(o.by ?? [0, 0]), o.turn ?? 0, 0]), WARPS, 4));
    gl.uniform4fv(at('spot'), flat([...eyes.map((e) => e.box), ...(m.mouth ? [m.mouth.at] : [])], SPOTS, 4));
    gl.uniform4fv(at('paneA'), flat(g.map((o) => o.slice(0, 4)), PANES, 4)); gl.uniform4fv(at('paneB'), flat(g.map((o) => o.slice(4)), PANES, 4));
  };
  return (dt, talking) => {
    if (dead || !img.complete || !img.naturalWidth) return;
    if (!ready) setup();
    if (!faced && face?.complete && face.naturalWidth) { fill(1, face); faced = true; }
    t += dt;
    if (m.mouth) { // 말하는 동안 입 모양이 뚝뚝 바뀌고, 끝나면 다문다
      spoke ||= talking;
      if (!talking) mouth += clamp((spoke && m.mouth.after ? 1 : m.mouth.rest) - mouth, -dt * 4, dt * 4);
      else if (m.mouth.talks && (turn -= dt) <= 0) { mouth = mouth > 0.5 ? 0 : 1; turn = 0.08 + Math.random() * 0.09; }
    }
    gl.uniform1f(at('t'), t);
    gl.uniform2fv(at('beat_'), flat((m.warps ?? []).map((o) => [((t - (o.late ?? 0)) * Math.PI * 2) / o.every, o.wave ?? 0]), WARPS, 2));
    gl.uniform2fv(at('mix_'), flat(faced ? [...eyes.map((e) => [e.blink(t), 1]), ...(m.mouth ? [[mouth, 0]] : [])] : [], SPOTS, 2));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!ready) { ready = true; img.after(canvas); }
  };
}
