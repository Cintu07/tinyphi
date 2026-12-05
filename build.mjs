// Builds index.html from src/page.html. The drawings are made here, as hand-sketched SVG lines from a
// fixed seed, so the page carries a few kilobytes of paths instead of images or a drawing library.
//   node build.mjs
import { readFileSync, writeFileSync, statSync } from 'fs';

const here = (p) => new URL(p, import.meta.url);
const seal = JSON.parse(readFileSync(here('src/seal.json'), 'utf8'));

// ---------------------------------------------------------------- pen
let seed = 11;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const j = (a) => (rnd() * 2 - 1) * a;
const n4 = (v) => v.toFixed(4);
const n = (v) => (Math.round(v * 10) / 10).toString();

// a pen line: runs a little past both ends and bows slightly, the way a quick architectural sketch does
function stroke(x1, y1, x2, y2, over = 3) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const a = over * rnd(), b = over * rnd();
  const sx = x1 - ux * a + j(0.5), sy = y1 - uy * a + j(0.5), ex = x2 + ux * b + j(0.5), ey = y2 + uy * b + j(0.5);
  const bow = j(Math.min(len * 0.01, 2.2));
  return `M${n(sx)} ${n(sy)}Q${n((sx + ex) / 2 - uy * bow)} ${n((sy + ey) / 2 + ux * bow)} ${n(ex)} ${n(ey)}`;
}
function line(x1, y1, x2, y2, o = {}) {
  let d = stroke(x1, y1, x2, y2, o.over ?? 3);
  if (rnd() < (o.twice ?? 0.18)) d += stroke(x1 + j(0.8), y1 + j(0.8), x2 + j(0.8), y2 + j(0.8), 1.5);
  return d;
}
const rect = (x, y, w, h, o) => line(x, y, x + w, y, o) + line(x + w, y, x + w, y + h, o) + line(x + w, y + h, x, y + h, o) + line(x, y + h, x, y, o);
const poly = (pts, closed = true, o) => pts.map((p, i) => (i < pts.length - 1 || closed) ? line(...p, ...pts[(i + 1) % pts.length], o) : '').join('');

// a smooth hand curve through points (Catmull-Rom turned into cubic Béziers)
function curve(pts) {
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}
// an ellipse that doesn't quite close: it starts anywhere and runs a little past where it began
function ellipse(cx, cy, rx, ry, wob = 0.025) {
  const a0 = rnd() * Math.PI * 2, steps = 26, sweep = Math.PI * 2 + 0.3 + rnd() * 0.3, pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (sweep * i) / steps, k = 1 + j(wob);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return curve(pts);
}
// crayon filling an area: a zigzag scribble, clipped by nothing but the hand
function scribble(x, y, w, h, gap = 3.2, tilt = 0.35) {
  const pts = []; let up = true;
  for (let i = 0; i * gap <= w; i++) {
    const px = x + i * gap;
    pts.push(up ? [px + j(0.6) + tilt * h * 0.2, y + j(1.2)] : [px + j(0.6), y + h + j(1.2)]);
    up = !up;
  }
  return 'M' + pts.map(([a, b]) => `${n(a)} ${n(b)}`).join('L');
}

const ink = (d, w = 1.35) => `<path class="ink" d="${d}" stroke-width="${w}"/>`;
const soft = (d, w = 1.1) => `<path class="ink soft" d="${d}" stroke-width="${w}"/>`;
const crayon = (d, cls, w = 2.4) => `<path class="crayon ${cls}" d="${d}" stroke-width="${w}"/>`;
const svg = (vb, body, label) => `<svg viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;

// ---------------------------------------------------------------- the shop
function shop() {
  let d = '', c = '', t = '';
  // cornice: stacked mouldings, each a little shorter
  [[30, 870, 34], [36, 864, 42], [44, 856, 52], [52, 848, 60]].forEach(([a, b, y]) => (d += line(a, y, b, y, { over: 2 })));
  d += line(30, 34, 30, 42, { over: 1 }) + line(870, 34, 870, 42, { over: 1 });
  // fascia with the name
  d += rect(66, 60, 768, 108);
  t += `<text x="450" y="138" class="sign">Tinyphi</text>`;
  d += line(56, 178, 844, 178) + line(60, 186, 840, 186, { over: 1 });
  // pilasters
  d += line(66, 186, 66, 566) + line(88, 186, 88, 566) + line(812, 186, 812, 566) + line(834, 186, 834, 566);
  d += line(60, 420, 94, 420, { over: 1 }) + line(806, 420, 840, 420, { over: 1 });
  // door: frame, two leaves, glass and kick panels, handles
  d += rect(126, 212, 208, 334) + rect(136, 222, 92, 324, { twice: 0 }) + rect(232, 222, 92, 324, { twice: 0 });
  for (const x of [146, 242]) d += rect(x, 234, 72, 212, { over: 2 }) + rect(x, 460, 72, 72, { over: 2 });
  d += line(146, 234, 176, 262) + line(176, 262, 176, 418) + line(176, 418, 146, 446);
  d += line(314, 234, 290, 256, { over: 1 }) + line(290, 256, 290, 300, { over: 1 });
  d += line(222, 368, 222, 402, { over: 0.5 }) + line(238, 368, 238, 402, { over: 0.5 });
  // a coat hook and a small hanging lamp seen through the right leaf
  d += line(262, 234, 262, 262, { over: 0 }) + ellipse(262, 270, 9, 8);
  // steps
  d += rect(116, 546, 228, 14) + rect(104, 560, 252, 14);
  // round plaque between door and window, with phi
  d += ellipse(374, 318, 26, 26, 0.02) + ellipse(374, 318, 11, 8) + line(374, 302, 374, 334, { over: 1 });
  // the window: frame, inner frame, the depth of the display
  d += rect(418, 212, 380, 268) + rect(434, 228, 348, 236, { twice: 0 });
  d += line(434, 228, 462, 250) + line(782, 228, 756, 250) + line(434, 464, 462, 440) + line(782, 464, 756, 440);
  d += line(462, 250, 756, 250, { over: 2 }) + line(462, 250, 462, 440, { over: 2 }) + line(756, 250, 756, 440, { over: 2 });
  t += `<text x="584" y="300" class="glass">small programs</text>`;
  // a little table with an old laptop and a glass of chai
  d += line(492, 404, 700, 404) + line(492, 410, 700, 410, { over: 1 }) + line(506, 410, 500, 440) + line(686, 410, 692, 440);
  d += rect(540, 328, 82, 58, { over: 2 }) + rect(547, 335, 68, 44, { twice: 0, over: 1 });
  d += poly([[530, 386], [632, 386], [640, 402], [522, 402]], true, { over: 1.5 });
  for (let i = 0; i < 6; i++) {
    const y = 341 + i * 6.4, x = 552 + (i % 3 === 2 ? 8 : 0), w = 14 + rnd() * 34;
    if (i === 2) c += crayon(line(x, y, x + w, y, { over: 0, twice: 0 }), 'red', 2.6);
    else if (i === 4) c += crayon(line(x, y, x + w, y, { over: 0, twice: 0 }), 'blue', 2.6);
    else d += line(x, y, x + w, y, { over: 0, twice: 0 });
  }
  d += poly([[652, 360], [680, 360], [676, 402], [656, 402]], true, { over: 1 });
  for (const x of [660, 666, 672]) d += line(x, 380, x, 400, { over: 0, twice: 0 });
  c += crayon(scribble(655, 368, 22, 30, 2.6), 'chai', 2.2);
  d += curve([[660, 352], [656, 344], [662, 336], [658, 326]]) + curve([[670, 352], [674, 342], [668, 334], [672, 324]]);
  // an "open" card hanging in the corner
  d += line(700, 228, 718, 256, { over: 0 }) + line(736, 228, 718, 256, { over: 0 }) + rect(700, 256, 48, 26, { over: 1.5 });
  t += `<text x="724" y="274" class="card">open</text>`;
  // panel below the window
  d += rect(418, 492, 380, 66) + rect(430, 502, 356, 46, { twice: 0, over: 1.5 });
  d += line(430, 502, 786, 548, { over: 0, twice: 0 });
  // a potted plant by the door
  d += poly([[352, 524], [394, 524], [389, 566], [357, 566]], true, { over: 1.5 });
  c += crayon(scribble(356, 528, 34, 36, 3), 'red', 2);
  for (const [sx, sy, ex, ey] of [[373, 524, 352, 482], [373, 524, 374, 466], [373, 524, 398, 488], [373, 524, 362, 498], [373, 524, 390, 470]]) {
    d += curve([[sx, sy], [(sx + ex) / 2 + j(5), (sy + ey) / 2], [ex, ey]]);
    d += ellipse(ex, ey - 4, 5 + rnd() * 3, 8 + rnd() * 3, 0.06);
  }
  // blade sign on the left pilaster
  d += line(66, 236, 30, 236, { over: 1 }) + line(40, 236, 40, 248, { over: 0 }) + rect(18, 248, 44, 58, { over: 1.5 });
  d += ellipse(40, 277, 10, 8) + line(40, 261, 40, 293, { over: 1 });
  // street
  d += line(40, 574, 860, 574) + line(0, 600, 330, 600, { over: 0 }) + line(372, 601, 610, 600, { over: 0 }) + line(650, 600, 900, 601, { over: 0 });
  return svg('0 0 900 620', `<g filter="url(#wob)">${ink(d)}${t}</g><g filter="url(#crayon)">${c}</g>`,
    'A hand-drawn shop front with Tinyphi over the door and an old laptop and a glass of chai in the window');
}

// ---------------------------------------------------------------- the laptop with the sticky note
function laptop() {
  let d = '', c = '', t = '';
  d += rect(70, 40, 250, 160) + rect(84, 54, 222, 132, { twice: 0, over: 1.5 });
  for (let i = 0; i < 9; i++) {
    const y = 70 + i * 13, x = 98 + (i % 4 === 1 || i % 4 === 2 ? 14 : 0) + (i === 6 ? 28 : 0), w = 40 + rnd() * 120;
    d += line(x, y, Math.min(x + w, 292), y, { over: 0, twice: 0 });
  }
  d += poly([[60, 200], [330, 200], [362, 226], [28, 226]], true, { over: 2 });
  d += line(32, 232, 358, 232, { over: 1 });
  for (const [y, a, b] of [[206, 74, 318], [212, 66, 326], [218, 58, 334]]) d += line(a, y, b, y, { over: 0, twice: 0 });
  // the sticky note
  c += `<g opacity=".6">${crayon(scribble(252, 26, 70, 56, 3.4), 'yellow', 2.6)}</g>`;
  d += poly([[250, 24], [322, 20], [326, 82], [254, 86]], true, { over: 1.5 });
  t += `<text x="288" y="52" class="note" transform="rotate(-4 288 52)">8 gb</text><text x="290" y="72" class="note small" transform="rotate(-4 290 72)">still fine</text>`;
  // chai
  d += poly([[382, 154], [420, 154], [414, 226], [388, 226]], true, { over: 1.5 });
  for (const x of [394, 401, 408]) d += line(x, 196, x, 222, { over: 0, twice: 0 });
  c += crayon(scribble(386, 166, 30, 56, 2.8), 'chai', 2.3);
  d += curve([[394, 144], [389, 132], [397, 122], [392, 108]]) + curve([[408, 144], [413, 130], [405, 120], [411, 104]]);
  return svg('0 0 440 250', `<g filter="url(#wob)">${ink(d)}${t}</g><g filter="url(#crayon)">${c}</g>`,
    'A sketch of an old laptop with a sticky note saying 8 gb, still fine, and a glass of chai beside it');
}

// ---------------------------------------------------------------- a diff, pinned to the wall
function diff() {
  let d = '', c = '', t = '';
  d += poly([[34, 30], [412, 20], [420, 302], [42, 310]], true, { over: 2 });
  t += `<text x="66" y="68" class="paper-title">seams</text>`;
  d += line(228, 86, 230, 290, { over: 1 });
  for (let i = 0; i < 15; i++) {
    const y = 96 + i * 13 - i * 0.12, ind = i % 5 === 2 || i % 5 === 3 ? 12 : 0;
    const wl = 40 + rnd() * 110, wr = 40 + rnd() * 110;
    const gone = i === 4 || i === 5 || i === 11, added = i === 5 || i === 6 || i === 7 || i === 12;
    if (gone) c += crayon(scribble(58, y - 5, 160, 9, 2.4, 0.2), 'red', 2.1);
    if (added) c += crayon(scribble(242, y - 5, 160, 9, 2.4, 0.2), 'blue', 2.1);
    if (!(i === 6 || i === 7 || i === 12)) d += line(64 + ind, y, 64 + ind + wl, y, { over: 0, twice: 0 });
    if (!(i === 4 || i === 11)) d += line(248 + ind, y, 248 + ind + wr, y, { over: 0, twice: 0 });
  }
  c += `<g opacity=".55">${crayon(scribble(18, 14, 56, 22, 3, 0.1), 'yellow', 3)}${crayon(scribble(378, 6, 56, 22, 3, 0.1), 'yellow', 3)}</g>`;
  return svg('0 0 450 330', `<g filter="url(#crayon)">${c}</g><g filter="url(#wob)">${ink(d)}${t}</g>`,
    'A sketch of a two-column diff on a sheet taped to the wall, removed lines in red and added lines in blue');
}

// ---------------------------------------------------------------- small pieces
const number = (k) => svg('0 0 52 46', `<g filter="url(#wob)">${soft(ellipse(26, 23, 19, 16, 0.05), 1.2)}<text x="26" y="30" class="num">${k}</text></g>`);
const underline = () => svg('0 0 420 24', `<g filter="url(#crayon)">${crayon(curve([[4, 14], [80, 8], [160, 15], [250, 9], [330, 14], [414, 8]]), 'red', 3.4)}${crayon(curve([[30, 18], [140, 13], [260, 18], [390, 12]]), 'red', 2.2)}</g>`);
const arrow = () => svg('0 0 120 60', `<g filter="url(#wob)">${soft(curve([[6, 10], [40, 4], [80, 18], [108, 44]]), 1.2)}${soft(line(108, 44, 94, 40, { over: 0, twice: 0 }) + line(108, 44, 106, 30, { over: 0, twice: 0 }), 1.2)}</g>`);
function stamp() {
  // the hangul is Nanum Brush Script, kept as outlines so the page doesn't load a Korean font for five letters
  const top = seal['타이니'], bottom = seal['파이'], sx = 50 / top.width, sy = 24 / (seal.upm * 0.8);
  const row = (g, y) => `<path d="${g.d}" transform="translate(${n(32 - (g.width * sx) / 2)} ${n(y)}) scale(${n4(sx)} ${n4(sy)})"/>`;
  return svg('0 0 64 64', `<g filter="url(#stamp)"><rect x="3" y="3" width="58" height="58" rx="7" class="seal"/><g class="seal-ink">${row(top, 30)}${row(bottom, 57)}</g></g>`, '타이니 파이, tinyphi in hangul');
}

// ---------------------------------------------------------------- page
let page = readFileSync(here('src/page.html'), 'utf8')
  .replace('<!--shop-->', shop()).replace('<!--laptop-->', laptop()).replace('<!--diff-->', diff())
  .replace('<!--underline-->', underline()).replace(/<!--arrow-->/g, () => arrow()).replaceAll('<!--stamp-->', stamp())
  .replace(/<!--num:(\d)-->/g, (_, k) => number(k));

// the footer says what the page weighs, fonts included, so it has to be measured after it's written
const assets = ['fonts/pinyon-script.woff2', 'fonts/playfair-italic.woff2', 'fonts/ibm-plex-mono-400.woff2', 'icon.svg'];
const assetBytes = assets.reduce((sum, f) => sum + statSync(here(f)).size, 0);
let kb = 0, out = page;
for (let i = 0; i < 3; i++) {
  out = page.replace('<!--weight-->', String(kb));
  kb = Math.ceil((Buffer.byteLength(out) + assetBytes) / 1024);
}
out = page.replace('<!--weight-->', String(kb));
writeFileSync(here('index.html'), out);
console.log(`index.html ${Buffer.byteLength(out)} bytes, page ${kb} kb with fonts`);
