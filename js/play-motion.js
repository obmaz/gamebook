// 움직이는 칸. 그림을 휘지 않는다: 동작은 한 장씩 새로 그린 그림을 넘기고, 가만히 있는 사람은 눈과 말하는 입만 바꾼다.
// 여기에 없는 칸이나 WebGL이 없는 기기에서는 원래 그림이 그대로 보인다.
import { PANELS } from './play-pages.js';
import { FACES } from './play-faces.js';

/** 자리는 모두 칸의 왼쪽 위에서 잰 그림 화소(640 기준의 두 배)다.
 *  play: 동작 그림마다 머무는 초. 그림은 images/anim/칸-1.webp부터고, 다 넘기면 쪽에 있는 칸 그림에서 멈춘다.
 *  eyes: 깜빡이는 눈 [왼쪽, 위, 오른쪽, 아래]. mouths: 말하는 입. at: 자리, say: 이 입으로 말하는 글의 번호(없으면 모든 글), rest: 가만히 있을 때 다른 입을 겹치는 정도.
 *  눈과 입은 images/anim/칸.webp에서 가져온다. 동작 없이 얼굴만 움직이는 칸은 play-faces.js에 따로 모아 두었다.
 *  glass: 빛이 스치는 유리의 네 귀(시계 방향). sun: 비스듬한 햇살과 먼지. 액자 속 초상화는 적지 않는다.
 *  이야기에 나오는 차례로 적는다. 동작 그림을 이 차례로 미리 받는다. */
export const MOTION = {
  '217A': { sun: true, glass: [[152, 304, 430, 304, 430, 458, 152, 458], [564, 304, 806, 304, 806, 458, 564, 458]] },
  '215A': { play: [0.45, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.2, 0.2] },
  '216B': { play: [0.9, 0.22, 0.5, 0.2, 0.4, 0.12, 0.3, 0.16, 0.22, 0.2], eyes: [[492, 162, 562, 200]] },
  '2B': { eyes: [[198, 306, 340, 344]] },
  '216A': { play: [0.9, 0.14, 0.12, 0.12, 0.12, 0.1, 0.12, 0.12, 0.16, 0.2], eyes: [[648, 184, 818, 228]] },
  '3D': { eyes: [[98, 290, 222, 336], [362, 212, 410, 246]], mouths: [{ at: [140, 344, 198, 386], rest: 1 }] },
  '4A': { eyes: [[146, 256, 226, 296], [418, 258, 500, 284]], mouths: [{ at: [442, 302, 480, 324] }], glass: [[2, 445, 470, 565, 415, 664, 2, 664]] },
  '215B': { play: [0.7, 0.2, 0.22, 0.2, 0.35, 0.16, 0.3, 0.18, 0.25, 0.2], eyes: [[243, 214, 372, 282], [697, 176, 833, 222]] },
  '218A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '219A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '220A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '221A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '268A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '222A': { play: [0.4, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.2] },
  '267A': { play: [0.4, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.2], eyes: [[716, 98, 770, 136]] },
  '223A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[507, 311, 692, 411]] },
  '224A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '225A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
  '226A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '269A': { play: [0.6, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.34], eyes: [[164, 396, 304, 444], [968, 106, 1026, 154]] },
  '227A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[286, 122, 389, 171], [674, 106, 781, 162]] },
  '228A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '272A': { play: [0.4, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.22] },
  '270A': { play: [0.6, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.28], eyes: [[162, 144, 279, 213], [744, 174, 803, 219]] },
  '229A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '230A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '271A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '231A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[454, 229, 621, 298]] },
  '232A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '233A': { play: [0.4, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.14] },
  '234A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '273A': { play: [0.4, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.2], eyes: [[699, 109, 840, 168], [109, 368, 192, 413], [207, 329, 266, 383]] },
  '275A': { play: [0.6, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.34], eyes: [[701, 205, 783, 262], [379, 259, 449, 309]] },
  '235A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '236A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '274A': { play: [0.4, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.2] },
  '238A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25], eyes: [[319, 119, 495, 172]] },
  '276A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '277A': { play: [0.6, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.42] },
  '278A': { play: [0.6, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.45] },
  '239A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '281A': { play: [0.6, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.28] },
  '240A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '241A': { play: [0.4, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.2] },
  '280A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
  '237A': { play: [0.6, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.45] },
  '279A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
  '242A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '282A': { play: [0.6, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.28] },
  '243A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '283A': { play: [0.4, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.21] },
  '284A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '244A': { play: [0.6, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.42], eyes: [[437, 207, 615, 257]] },
  '285A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '246A': { play: [0.4, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.18] },
  '245A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[315, 232, 382, 266], [686, 296, 788, 348]] },
  '286A': { play: [0.6, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.34], eyes: [[322, 209, 396, 268], [719, 264, 791, 319]] },
  '291A': { play: [0.6, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.31] },
  '247A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '248A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[244, 207, 418, 289]] },
  '287A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
  '249A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[461, 181, 661, 283]] },
  '290A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '250A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '288A': { play: [0.6, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.31] },
  '289A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[373, 275, 443, 330]] },
  '251A': { play: [0.6, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.42], eyes: [[426, 175, 657, 249]] },
  '252A': { play: [0.6, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.39] },
  '253A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '254A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '293A': { play: [0.6, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.34] },
  '292A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36], eyes: [[407, 257, 465, 306], [420, 138, 488, 175]] },
  '256A': { play: [0.4, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.17] },
  '255A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '257A': { play: [0.4, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.21] },
  '258A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
  '259A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '294A': { play: [0.4, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.22] },
  '295A': { play: [0.6, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.34], eyes: [[743, 204, 937, 258], [192, 142, 249, 186]] },
  '260A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '297A': { play: [0.6, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.45], eyes: [[738, 310, 888, 394], [295, 340, 381, 398]] },
  '261A': { play: [0.4, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.22] },
  '262A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '263A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25], eyes: [[437, 194, 649, 262]] },
  '264A': { play: [0.6, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.39] },
  '265A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25] },
  '296A': { play: [0.6, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.25], eyes: [[861, 271, 969, 314], [58, 248, 146, 298]] },
  '266A': { play: [0.6, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.26, 0.36] },
};

const SPOTS = 8, PANES = 2;
const VERT = 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }';
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D page, alt;
uniform vec2 size; uniform vec4 crop; uniform float t, sun;
uniform vec4 spot[${SPOTS}]; uniform vec2 mix_[${SPOTS}];
uniform vec4 paneA[${PANES}], paneB[${PANES}];
float side(vec2 a, vec2 b, vec2 p) { return smoothstep(-1., 1., ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / max(length(b - a), 1.)); }
float hash(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() {
  vec2 p = v * size;
  vec3 c = texture2D(page, crop.xy + v * crop.zw).rgb;
  vec3 other = texture2D(alt, v).rgb;
  for (int i = 0; i < ${SPOTS}; i++) {
    vec2 mid = (spot[i].xy + spot[i].zw) * .5, half_ = max((spot[i].zw - spot[i].xy) * .5, vec2(.01));
    float m = 1. - smoothstep(.8, 1., length(pow(abs((p - mid) / half_), vec2(3.))));
    float lid = mix(spot[i].y - 4., spot[i].w + 4., mix_[i].x);
    m *= mix(mix_[i].x, 1. - smoothstep(lid - 2., lid + 2., p.y), mix_[i].y);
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
export const lifeOf = (id) => MOTION[id] ?? FACES[id];
const faces = {};
const faceOf = (id) => { const m = lifeOf(id); if (!m?.eyes && !m?.mouths) return null; if (!faces[id]) { faces[id] = new Image(); faces[id].src = `images/anim/${id}.webp`; } return faces[id]; };
/** 눈 하나의 깜빡임: 빨리 감고 조금 느리게 뜬다. */
function blinker(first) {
  let next = first;
  return (t) => {
    const s = t - next;
    if (s > 0.3) next = t + (Math.random() < 0.2 ? 0.12 : 2 + Math.random() * 2.6);
    return s < 0 || s > 0.3 ? 0 : s < 0.08 ? s / 0.08 : s < 0.16 ? 1 : 1 - (s - 0.16) / 0.14;
  };
}

const cels = {};
let shown = ''; // 지금 나온 칸. 지나간 칸의 동작 그림은 놓아준다
const celsOf = (id) => (cels[id] ??= (MOTION[id]?.play ?? []).map((_, i) => { const c = new Image(); c.src = `images/anim/${id}-${i + 1}.webp`; return c; }));
const has = (i) => i?.complete && i.naturalWidth > 0;
const loaded = (i) => (i.complete ? null : new Promise((done) => { i.addEventListener('load', done); i.addEventListener('error', done); }));
/** 이 쪽들에서 쓸 그림을 나오는 차례로 한 칸씩 미리 받는다. 풀지는 않고 받아만 두고, 다른 장의 그림은 놓아준다(휴대폰 메모리). */
export async function warm(pages) {
  const page = (id) => parseInt(id, 10), here = (id) => pages.includes(page(id));
  for (const store of [cels, faces]) for (const id of Object.keys(store)) if (!here(id)) delete store[id];
  const each = async (ids, get) => { for (const id of ids.filter(here)) await Promise.all(get(id).map(loaded)); };
  await Promise.all([
    each(Object.keys(MOTION), celsOf),
    each(Object.keys({ ...FACES, ...MOTION }).sort((a, b) => pages.indexOf(page(a)) - pages.indexOf(page(b))), (id) => [faceOf(id)].filter(Boolean)),
  ]);
}

/** 칸에 움직임을 붙인다. 돌려준 함수를 프레임마다 부른다(초, 지금 찍히는 글의 번호. 없으면 -1). 움직이지 않는 칸이면 null.
 *  동작이 있는 칸이면 돌려준 함수의 again()이 동작을 처음부터 다시 보여 준다.
 *  onFrame: 새 동작 그림이 나올 때마다 그 번호로 부른다. 마지막 장에서 멈추면 Infinity. */
export function bring(p, k, leaf, img, onFrame) {
  canvas?.remove();
  const id = p + k, m = lifeOf(id);
  if (shown !== id) { delete cels[shown]; shown = id; }
  if (!m || dead) return null;
  open();
  if (dead) return null;
  const [x0, y0, x1, y1] = PANELS[p][k], W = (x1 - x0) * 2, H = (y1 - y0) * 2, face = faceOf(id), acts = celsOf(id);
  const eyes = (m.eyes ?? []).map((box, i) => ({ box, blink: blinker(1 + i * 0.7) }));
  const mouths = (m.mouths ?? []).map((o) => ({ rest: 0, ...o, now: o.rest ?? 0 }));
  let t = 0, ready = false, faced = false, turn = 0, late = 0, drawn = '', now = -1, act = acts.length ? 0 : -1;
  if (acts.length) img.style.visibility = 'hidden'; // 마지막 동작이 먼저 보이지 않게
  const whole = () => { onFrame(Infinity); fill(0, img); gl.uniform4f(at('crop'), x0 / 640, y0 / 938, (x1 - x0) / 640, (y1 - y0) / 938); };
  const setup = () => {
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    Object.assign(canvas.style, { left: `${x0 / 6.4}%`, top: `${y0 / 9.38}%`, width: `${(x1 - x0) / 6.4}%`, height: `${(y1 - y0) / 9.38}%` });
    if (act < 0) whole();
    gl.uniform2f(at('size'), W, H); gl.uniform1f(at('sun'), m.sun ? 1 : 0);
    const g = m.glass ?? [];
    gl.uniform4fv(at('spot'), flat([...eyes.map((e) => e.box), ...mouths.map((o) => o.at)], SPOTS, 4));
    gl.uniform4fv(at('paneA'), flat(g.map((o) => o.slice(0, 4)), PANES, 4)); gl.uniform4fv(at('paneB'), flat(g.map((o) => o.slice(4)), PANES, 4));
  };
  const move = (dt, talk) => {
    if (dead) { img.style.visibility = ''; return; }
    if (!has(img)) return;
    if (act >= 0 && !has(acts[Math.max(now, 0)])) { // 첫 그림이 너무 늦으면 마지막 장만 보인다
      if ((late += dt) < 2.5) return;
      act = -1;
    }
    if (!ready) setup();
    if (!faced && has(face)) { fill(1, face); faced = true; }
    const stuck = act >= 0 && now + 1 < acts.length && !has(acts[now + 1]); // 다음 그림을 아직 받는 중이면 이 자세로 기다린다
    if (!stuck) { t += dt; late = 0; } else if ((late += dt) > 2.5) { act = -1; t = 0; whole(); }
    if (act >= 0 && !stuck) {
      let left = t, i = 0;
      while (i < acts.length && left >= m.play[i]) left -= m.play[i++];
      i = Math.min(i, now + 1); // 그림을 건너뛰지 않는다
      if (i === acts.length) { act = -1; t = 0; whole(); } else if (i !== now) { now = i; acts[i + 1]?.decode().catch(() => {}); onFrame(i); fill(0, acts[i]); gl.uniform4f(at('crop'), 0, 0, 1, 1); }
    }
    // 말하는 동안 그 글의 임자만 입 모양이 뚝뚝 바뀌고, 끝나면 돌아온다
    const flip = talk >= 0 && (turn -= dt) <= 0;
    if (flip) turn = 0.08 + Math.random() * 0.09;
    for (const o of mouths) { if (talk < 0 || (o.say && !o.say.includes(talk))) o.now = o.rest; else if (flip) o.now = 1 - o.now; }
    const mix = faced && act < 0 ? [...eyes.map((e) => [e.blink(t), 1]), ...mouths.map((o) => [o.now, 0])] : [];
    const look = `${act} ${now} ${mix}`;
    if (look === drawn && !m.sun && !m.glass) return; // 바뀐 것이 없으면 다시 그리지 않는다
    drawn = look;
    gl.uniform1f(at('t'), t);
    gl.uniform2fv(at('mix_'), flat(mix, SPOTS, 2));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!ready) { ready = true; img.after(canvas); img.style.visibility = ''; }
  };
  if (acts.length) move.again = () => { act = 0; now = -1; t = 0; late = 0; };
  return move;
}
