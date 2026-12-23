// 말풍선과 해설 상자. 그림에는 말풍선을 그리지 않고, 여기 적힌 자리에 글 길이에 맞춰 코드로 그린다.
// 화면이 좁으면 글씨를 줄이고, 얼굴(눈과 입)이나 다른 말풍선을 가리면 스스로 비켜난다. 글이 없으면 말풍선도 없다.

/** 칸: { 글 번호: { at: 두고 싶은 가운데, tail: 꼬리가 향하는 입, kind: say(말) | shout(외침) | box(해설), wide: 글의 가장 넓은 폭 } }
 *  자리는 칸의 왼쪽 위에서 잰 그림 화소(640 기준의 두 배)다. kind를 안 적으면 꼬리가 있을 때 say, 없을 때 box다. */
export const BUBBLES = {
  '38A': { 0: { at: [470, 115], tail: [230, 190] }, 1: { at: [870, 470], tail: [790, 270], kind: 'shout' } },
  '47C': { 2: { at: [905, 75], tail: [760, 190] } },
  '1A': { 0: { at: [250, 139] } },
  '1D': { 1: { at: [209, 88] } },
  '2B': { 2: { at: [240, 98] } },
  '3D': { 1: { at: [147, 90], tail: [169, 365] } },
  '4A': { 1: { at: [446, 74], tail: [461, 313] } },
  '5A': { 0: { at: [412, 88] } },
  '6A': { 0: { at: [616, 59] } },
  '6D': { 2: { at: [181, 780] } },
  '7A': { 0: { at: [254, 47] } },
  '7B': { 1: { at: [251, 749] } },
  '7C': { 2: { at: [137, 58], tail: [224, 276] } },
  '4B': { 0: { at: [320, 40] } },
  '8A': { 0: { at: [436, 92], tail: [214, 342] } },
  '8B': { 1: { at: [150, 87], kind: 'shout' } },
  '37B': { 2: { at: [92, 48], tail: [236, 396] }, 3: { at: [132, 596] } },
  '8E': { 4: { at: [146, 57], tail: [460, 152] } },
  '8D': { 2: { at: [152, 82], tail: [256, 488] }, 3: { at: [348, 220], tail: [256, 488] } },
  '9A': { 0: { at: [454, 42], tail: [296, 250] }, 1: { at: [112, 44], tail: [296, 250] } },
  '9B': { 2: { at: [154, 66], tail: [153, 314] } },
  '9C': { 3: { at: [232, 41], tail: [188, 422] } },
  '9D': { 4: { at: [688, 152], tail: [536, 848], kind: 'shout' }, 5: { at: [186, 162], tail: [536, 848], kind: 'shout' } },
  '10D': { 1: { at: [640, 46], tail: [496, 202] }, 2: { at: [170, 52], tail: [212, 265] }, 3: { at: [434, 488], tail: [635, 341] } },
  '14B': { 0: { at: [782, 278], tail: [828, 842] }, 1: { at: [278, 150], tail: [302, 805] }, 2: { at: [262, 418], tail: [302, 805] } },
  '14E': { 3: { at: [257, 56], tail: [192, 270], kind: 'shout' } },
  '14F': { 5: { at: [124, 79], tail: [210, 328] } },
  '14G': { 4: { at: [402, 53], tail: [208, 342] }, 6: { at: [105, 48], tail: [208, 342] } },
  '49C': { 1: { at: [716, 182], tail: [712, 591] } },
  '49D': { 3: { at: [278, 84], tail: [154, 414] } },
  '59C': { 2: { at: [222, 192], tail: [305, 888], kind: 'shout' }, 3: { at: [783, 193], tail: [736, 867], kind: 'shout' } },
  '38B': { 2: { at: [770, 205], tail: [534, 245] }, 3: { at: [300, 205], tail: [534, 245] } },
  '38D': { 4: { at: [115, 90], tail: [298, 232], kind: 'shout' } },
  '47E': { 3: { at: [150, 69], tail: [161, 296], kind: 'shout' } },
  '47D': { 4: { at: [266, 74], tail: [248, 384] } },
  '50F': { 4: { at: [125, 61], tail: [156, 244], kind: 'shout' } },
  '35A': { 1: { at: [220, 98] } },
  '35B': { 0: { at: [117, 80], tail: [322, 341] } },
  '35C': { 2: { at: [174, 62], tail: [320, 313] } },
  '37A': { 0: { at: [218, 58] } },
  '37C': { 1: { at: [425, 93], tail: [349, 452] } },
  '39A': { 0: { at: [293, 42] } },
  '39B': { 1: { at: [162, 196], tail: [182, 535] } },
  '39E': { 4: { at: [431, 86], tail: [290, 411], kind: 'shout' }, 5: { at: [110, 66], tail: [290, 411], kind: 'shout' } },
  '58A': { 0: { at: [430, 72] } },
  '58D': { 2: { at: [372, 64], tail: [247, 256], kind: 'shout' }, 3: { at: [117, 44], tail: [247, 256], kind: 'shout' } },
  '58E': { 4: { at: [90, 66], tail: [300, 196] } },
  '58F': { 5: { at: [208, 634] } },
  '52B': { 0: { at: [330, 130], wide: 230 } },
  '53A': { 1: { at: [224, 87], tail: [140, 290] } },
  '53B': { 0: { at: [101, 98], tail: [202, 517] }, 2: { at: [290, 260], tail: [202, 517] } },
  '53C': { 3: { at: [818, 105], tail: [762, 888] }, 4: { at: [732, 372], tail: [762, 888] }, 5: { at: [273, 178], tail: [332, 876] } },
  '53D': { 6: { at: [169, 55], tail: [116, 370] } },
  '31A': { 0: { at: [190, 120], wide: 230 } },
  '31B': { 1: { at: [740, 69] } },
  '16A': { 0: { at: [455, 64] } },
  '16C': { 2: { at: [140, 63], tail: [206, 366] } },
  '16D': { 4: { at: [148, 61], tail: [144, 292], kind: 'shout' } },
  '16E': { 3: { at: [162, 31] } },
  '31C': { 2: { at: [170, 60] } },
};
/** 이 칸의 말풍선 자리. 없으면 말풍선이 그림에 그려져 있는 옛 칸이다. */
export const bubblesOf = (id) => BUBBLES[id];

const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)));

/** 말풍선의 테두리. (0, 0)이 가운데, rx와 ry는 반지름, tip은 꼬리 끝(없으면 꼬리가 없다). */
export function outline(kind, rx, ry, tip) {
  const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  if (kind === 'box') return `M${pt([-rx, -ry])}H${rx.toFixed(1)}V${ry.toFixed(1)}H${(-rx).toFixed(1)}Z`;
  const jag = kind === 'shout', n = jag ? 2 * Math.max(9, Math.round((rx + ry) / 9)) : 72;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, r = jag ? (i % 2 ? 1 : 1.13 + 0.05 * Math.sin(i * 2.7)) : 1;
    return [Math.cos(a) * rx * r, Math.sin(a) * ry * r];
  });
  if (tip) { // 꼬리가 나가는 쪽의 점 몇 개를 꼬리 끝 하나로 바꾼다
    const near = pts.map(([x, y], i) => [Math.hypot(x - tip[0], y - tip[1]), i]).sort((a, b) => a[0] - b[0])[0][1];
    const at = jag ? near - (near % 2) : near, half = jag ? 0 : Math.max(1, Math.round(7 / ((Math.PI * (rx + ry)) / n)));
    const turned = [...pts.slice(at), ...pts.slice(0, at)];
    pts.splice(0, n, tip, ...turned.slice(half + 1, n - half));
  }
  return `M${pts.map(pt).join('L')}Z`;
}

/** 말풍선들을 칸 안에 두면서 서로, 그리고 얼굴과 겹치지 않게 민다. 모두 화면 화소.
 *  items: { x, y: 두고 싶은 가운데, w, h: 반너비와 반높이 }, walls: 가리면 안 되는 자리 [왼쪽, 위, 오른쪽, 아래]. 남은 겹침의 크기를 돌려준다. */
export function spread(items, walls, W, H, gap = 5) {
  const keep = (o) => { o.x = clamp(o.x, o.w + gap, W - gap - o.w); o.y = clamp(o.y, o.h + gap, H - gap - o.h); };
  const push = (o, x, y, w, h, part, side) => { // o를 (x, y)의 상자 밖으로 짧은 쪽으로(side면 옆으로) 민다
    const dx = o.w + w - Math.abs(o.x - x), dy = o.h + h - Math.abs(o.y - y);
    if (dx <= 0.5 || dy <= 0.5) return 0;
    if (side || dx < dy) o.x += (o.x < x ? -dx : dx) * part; else o.y += (o.y < y ? -dy : dy) * part;
    return Math.min(dx, dy);
  };
  let left = 0;
  items.forEach(keep);
  for (let turn = 0; turn < 60; turn++) {
    left = 0;
    for (const o of items) {
      for (const [a, b, c, d] of walls) left = Math.max(left, push(o, (a + c) / 2, (b + d) / 2, (c - a) / 2, (d - b) / 2, 1));
      for (const q of items) if (q !== o) { const side = turn > 20, s = push(o, q.x, q.y, q.w, q.h, 0.5, side); if (s) { push(q, o.x, o.y, o.w, o.h, 1, side); left = Math.max(left, s); } }
      keep(o);
    }
    if (!left) break;
  }
  return left;
}

/** 글마다 말풍선을 하나씩 만들어 layer에 건다. 자리는 place가 잡는다. 돌려준 것의 put(n)은 글을 n자까지 보인다. */
export function hang(layer, id, lines) {
  return lines.map(({ i, text }) => {
    const { at, tail = null, wide = Infinity, kind = tail ? 'say' : 'box' } = BUBBLES[id][i];
    const el = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    const p = document.createElement('p'), ink = document.createElement('span'), rest = document.createElement('span');
    // 해설은 화면 폭에 맞춰 줄을 다시 나눈다
    const clean = kind === 'box' ? text.replace(/\s+/g, ' ').trim() : text.split('\n').map((l) => l.trim()).join('\n');
    el.className = `bubble ${kind}`; rest.className = 'rest'; rest.textContent = clean;
    svg.append(path); p.append(ink, rest); el.append(svg, p); layer.append(el);
    const put = (n) => { el.classList.add('on'); ink.textContent = clean.slice(0, n); rest.textContent = clean.slice(n); };
    return { i, text: clean, e: p, put, el, path, at, tail, wide, kind };
  });
}

/** 칸의 크기가 정해지거나 바뀔 때마다 말풍선의 크기와 자리를 잡는다.
 *  W, H: 칸이 보이는 크기, scale: 640 기준 한 단위의 화소, dx: 넓은 칸에서 그림이 옆으로 밀린 만큼, faces: 가리면 안 되는 얼굴 자리(칸의 그림 화소) */
export function place(list, { W, H, scale, dx, faces }) {
  const px = (v) => (v / 2) * scale, walls = faces.map(([a, b, c, d]) => [px(a) + dx, px(b), px(c) + dx, px(d)]);
  let items, size = Math.min(22, Math.max(H < 190 ? 14 : 16, W * 0.042));
  for (;; size -= 1) {
    items = list.map((o) => {
      o.e.style.fontSize = `${size}px`; o.e.style.maxWidth = `${Math.min(W - 34, px(o.wide))}px`;
      const w = o.e.offsetWidth / 2, h = o.e.offsetHeight / 2, box = o.kind === 'box', jag = o.kind === 'shout' ? 1.18 : 1;
      const rx = box ? w + 9 : w * 1.2 + 9, ry = box ? h + 6 : h * 1.4 + 7;
      return { o, rx, ry, w: rx * jag, h: ry * jag, x: px(o.at[0]) + dx, y: px(o.at[1]) };
    });
    if (spread(items, walls, W, H) < 1 || size <= 12) break;
  }
  for (const { o, rx, ry, x, y } of items) {
    let tip = null;
    if (o.tail) {
      const tx = px(o.tail[0]) + dx - x, ty = px(o.tail[1]) - y, far = Math.hypot(tx, ty) || 1, edge = 1 / Math.hypot(tx / far / rx, ty / far / ry);
      if (far > edge + 6) { const len = edge + Math.min(30, Math.max(9, (far - edge) * 0.6)); tip = [(tx / far) * len, (ty / far) * len]; }
    }
    o.el.style.left = `${x}px`; o.el.style.top = `${y}px`;
    o.path.setAttribute('d', outline(o.kind, rx, ry, tip));
  }
}
