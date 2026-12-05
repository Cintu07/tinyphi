// The shop front at the top of the page, painted with p5.brush (standalone build, no p5) when the page
// opens: the pen drawing first, then the watercolour. The same seed paints the same picture every time.
import * as brush from './vendor/brush.esm.js';

const W = 1200, H = 958, TOP = -200; // the drawing runs from y -200 to 758

const t = { paper: '#f3ece0', ink: '#24427f', soft: '#5b6f9a', glow: '#f0b04a', glass: '#7ea4dc', door: '#2f569c', red: '#c8452f', pink: '#e0788a', leaf: '#6f9a6a', shade: '#8a9cc2', sky: '#9dbbe6' };

// the drawing as a list of steps, so it can be painted a few steps per frame
function plan() {
  const steps = [];
  const pen = (w = 1.15) => brush.set('pen', t.ink, w * 1.35);
  const fine = (w = 0.9) => brush.set('rotring', t.ink, w);
  const L = (x1, y1, x2, y2, w) => steps.push(() => { pen(w); brush.line(x1, y1, x2, y2); });
  const R = (x, y, w, h, wt) => steps.push(() => { pen(wt); brush.noFill(); brush.rect(x, y, w, h); });
  const C = (x, y, r, wt) => steps.push(() => { pen(wt); brush.noFill(); brush.circle(x, y, r); });
  const P = (pts, wt) => steps.push(() => { pen(wt); brush.noFill(); brush.polygon(pts); });
  const S = (pts, wt, c = t.ink) => steps.push(() => { brush.set('pen', c, wt); brush.spline(pts, 0.5); });
  const wash = (shape, color, alpha, bleed = 0.18, texture = [0.45, 0.35]) => steps.push(() => {
    brush.noStroke(); brush.fill(color, alpha); brush.fillBleed(bleed, 'out'); brush.fillTexture(...texture);
    shape(); brush.noFill();
  });
  const hatch = (shape, gap, angle, c = t.soft) => steps.push(() => {
    brush.noFill(); brush.set('HB', c, 0.8); brush.hatch(gap, angle, { rand: 0.15, continuous: false, gradient: 0.2 });
    shape(); brush.noHatch();
  });

  // ---- first a wash of sky, and a sun painted like the logo's disc
  wash(() => brush.rect(30, -200, 1140, 190), t.sky, 78, 0.3, [0.35, 0.2]);
  wash(() => brush.rect(230, -146, 38, 32), t.red, 120, 0.04);
  wash(() => brush.circle(1046, -150, 34), t.glow, 175, 0.1, [0.55, 0.5]);
  wash(() => brush.circle(1086, -112, 6), t.red, 230, 0.02, [0.4, 0.6]);

  // ---- the pen drawing
  // a chimney with a little smoke, and two birds
  R(226, -150, 46, 38, 1.1); L(218, -156, 280, -156, 1.1);
  S([[246, -162], [238, -176], [252, -186], [244, -198]], 0.8, t.soft); S([[258, -164], [266, -178], [256, -190]], 0.7, t.soft);
  for (const [bx, by, k] of [[640, -168, 1], [690, -150, 0.8]]) { S([[bx - 14 * k, by - 6 * k], [bx - 6 * k, by - 9 * k], [bx, by]], 0.8); S([[bx, by], [bx + 7 * k, by - 10 * k], [bx + 16 * k, by - 7 * k]], 0.8); }
  // the floor above the shop: eaves, walls, two french windows with shutters and balconies
  L(130, -112, 1070, -112, 1.3); L(122, -104, 1078, -104, 1.1); L(140, -96, 1060, -96, 0.9);
  L(150, -96, 150, 140); L(1050, -96, 1050, 140);
  for (const x0 of [250, 810]) {
    R(x0, -60, 140, 170, 1.2); L(x0 + 70, -60, x0 + 70, 110, 0.9); L(x0, -4, x0 + 140, -4, 0.7); L(x0, 50, x0 + 140, 50, 0.7);
    for (const sx of [x0 - 46, x0 + 146]) { R(sx, -60, 40, 170, 1); for (let y = -44; y < 104; y += 13) L(sx + 5, y, sx + 35, y + 3, 0.5); }
    L(x0 - 18, 72, x0 + 158, 72, 1.1); L(x0 - 18, 112, x0 + 158, 112, 1.1);
    for (let x = x0 - 12; x < x0 + 158; x += 14) L(x, 72, x, 112, 0.6);
    R(x0 + 8, 54, 124, 16, 0.9);
  }
  R(520, -30, 160, 60, 1.1); R(528, -22, 144, 44, 0.7);
  for (const [x, y] of [[168, -70], [176, 12], [170, 96], [1006, -64], [1012, 20], [1004, 104], [470, 70], [716, -78]]) { L(x, y, x + 18, y, 0.6); L(x + 4, y + 9, x + 22, y + 9, 0.6); }
  // cornice: stacked mouldings, a little shorter each time
  for (const [a, b, y] of [[78, 1122, 140], [86, 1114, 150], [96, 1104, 162], [106, 1094, 176]]) L(a, y, b, y, 1.25);
  L(78, 140, 78, 150, 1); L(1122, 140, 1122, 150, 1);
  R(120, 176, 960, 124, 1.3);
  L(108, 312, 1092, 312, 1.25); L(112, 322, 1088, 322, 1);
  // pilasters
  L(120, 322, 120, 700); L(148, 322, 148, 700); L(1052, 322, 1052, 700); L(1080, 322, 1080, 700);
  L(112, 520, 156, 520, 1); L(1044, 520, 1088, 520, 1);
  // the door
  R(196, 352, 250, 330, 1.3);
  R(208, 364, 110, 318, 1); R(322, 364, 112, 318, 1);
  for (const x of [222, 336]) { R(x, 378, 82, 196, 0.9); R(x, 590, 82, 78, 0.9); }
  L(222, 378, 254, 404, 0.8); L(254, 404, 254, 548, 0.8); L(254, 548, 222, 574, 0.8);
  L(314, 520, 314, 556, 1); L(330, 520, 330, 556, 1);
  // a lantern over the door
  L(470, 330, 470, 352, 1); L(456, 352, 484, 352, 1); P([[458, 352], [482, 352], [478, 392], [462, 392]], 1); L(456, 392, 484, 392, 1);
  // round plaque with phi
  C(520, 470, 32, 1.1); steps.push(() => { pen(1); brush.circle(520, 470, 11); brush.line(520, 452, 520, 488); });
  // the awning over the window
  P([[586, 330], [1030, 330], [1046, 384], [570, 384]], 1.2);
  for (let i = 1; i < 8; i++) { const x0 = 586 + i * 55.5, x1 = 570 + i * 59.5; L(x0, 330, x1, 384, 0.8); }
  steps.push(() => { pen(1); brush.noFill(); brush.beginShape(); for (let i = 0; i <= 8; i++) { const x = 570 + i * 59.5; brush.vertex(x, 384); if (i < 8) brush.vertex(x + 29.75, 398); } brush.endShape(); });
  // the window: frame, inner frame, the depth of the display
  R(584, 404, 450, 236, 1.3); R(600, 418, 418, 208, 1);
  L(600, 418, 628, 440, 0.9); L(1018, 418, 990, 440, 0.9); L(600, 626, 628, 606, 0.9); L(1018, 626, 990, 606, 0.9);
  // a table with an old laptop, a glass of chai and a little plant
  L(672, 566, 920, 566, 1.1); L(672, 574, 920, 574, 0.9); L(690, 574, 682, 606, 0.9); L(902, 574, 910, 606, 0.9);
  R(716, 476, 104, 72, 1); R(726, 485, 84, 54, 0.8); P([[704, 548], [832, 548], [842, 564], [694, 564]], 1);
  for (let i = 0; i < 5; i++) { const y = 496 + i * 9, x = 734 + (i === 2 ? 10 : 0); L(x, y, x + 24 + ((i * 37) % 40), y, 0.6); }
  P([[858, 514], [890, 514], [886, 564], [862, 564]], 1); S([[866, 504], [861, 492], [868, 482], [863, 470]], 0.7, t.soft); S([[879, 504], [884, 490], [877, 480], [882, 468]], 0.7, t.soft);
  // the "open" card
  L(940, 418, 960, 446, 0.8); L(980, 418, 960, 446, 0.8); R(934, 446, 54, 28, 1);
  // panel under the window
  R(584, 652, 450, 46, 1.2); R(596, 660, 426, 30, 0.8);
  // a potted plant by the door
  P([[480, 632], [528, 632], [522, 682], [486, 682]], 1.1);
  for (const [ex, ey] of [[462, 586], [490, 566], [504, 552], [530, 572], [548, 594]]) S([[504, 632], [(504 + ex) / 2 + 4, (632 + ey) / 2], [ex, ey]], 0.9);
  // blade sign
  L(120, 372, 82, 372, 1); L(92, 372, 92, 386, 0.8); R(66, 386, 52, 66, 1); steps.push(() => { pen(0.9); brush.circle(92, 419, 9); brush.line(92, 406, 92, 432); });
  // a cat on the pavement, waiting to be let in
  S([[1166, 711], [1182, 704], [1178, 690], [1168, 694]], 1.1);
  steps.push(() => { pen(1.1); brush.noFill(); brush.beginShape(); for (const [x, y] of [[1118, 712], [1116, 680], [1122, 660], [1126, 642], [1124, 624], [1133, 634], [1141, 634], [1150, 622], [1150, 643], [1155, 664], [1162, 690], [1164, 712]]) brush.vertex(x, y); brush.endShape(true); });
  // a few bricks on the pilasters
  for (const [x, y] of [[124, 352], [130, 404], [124, 560], [128, 626], [1056, 360], [1060, 430], [1056, 580], [1062, 646]]) { L(x, y, x + 18, y, 0.6); L(x + 4, y + 9, x + 22, y + 9, 0.6); }
  // string lights between the pilasters
  const sag = (u) => [150 + 900 * u, 316 + 30 * 4 * u * (1 - u)];
  S([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(sag), 1, t.ink);
  // steps and street
  R(186, 682, 270, 16, 1.1); R(174, 698, 294, 16, 1.1);
  L(88, 714, 1112, 714, 1.3); L(20, 746, 420, 746, 0.9); L(470, 747, 780, 746, 0.9); L(830, 746, 1180, 747, 0.9);

  // ---- the watercolour, after the ink
  const inked = steps.length;
  wash(() => brush.rect(608, 446, 402, 172), t.glow, 120, 0.12, [0.5, 0.35]);
  wash(() => brush.rect(602, 420, 414, 30), t.glass, 70, 0.1, [0.4, 0.25]);
  for (const x of [222, 336]) wash(() => brush.rect(x + 4, 380, 74, 190), t.glass, 62, 0.08, [0.35, 0.3]);
  for (const x of [222, 336]) wash(() => brush.rect(x + 4, 592, 74, 74), t.door, 150, 0.06, [0.5, 0.4]);
  wash(() => brush.rect(198, 354, 246, 10), t.door, 120, 0.05);
  for (let i = 0; i < 8; i += 2) {
    const a = 586 + i * 55.5, b = 570 + i * 59.5;
    wash(() => brush.polygon([[a, 331], [a + 55.5, 331], [b + 59.5, 384], [b + 29.75, 397], [b, 384]]), t.red, 150, 0.06, [0.5, 0.45]);
  }
  wash(() => brush.polygon([[482, 634], [526, 634], [521, 680], [487, 680]]), t.red, 140, 0.05);
  for (const [ex, ey] of [[462, 586], [490, 566], [504, 552], [530, 572], [548, 594]]) wash(() => brush.circle(ex, ey, 11), t.leaf, 140, 0.1);
  wash(() => brush.rect(862, 524, 24, 38), t.glow, 190, 0.04, [0.6, 0.5]);
  wash(() => brush.circle(470, 372, 26), t.glow, 120, 0.3, [0.3, 0.2]);
  wash(() => brush.rect(728, 487, 80, 50), t.glass, 90, 0.04);
  wash(() => brush.rect(70, 390, 44, 58), t.red, 110, 0.05);
  wash(() => brush.polygon([[1119, 711], [1117, 680], [1123, 660], [1127, 643], [1125, 626], [1133, 635], [1141, 635], [1149, 624], [1149, 644], [1154, 665], [1161, 690], [1163, 711]]), t.door, 170, 0.03, [0.5, 0.3]);
  // upstairs: shutters, glass, flowers, and one window still lit
  for (const x0 of [250, 810]) {
    for (const sx of [x0 - 46, x0 + 146]) wash(() => brush.rect(sx + 2, -58, 36, 166), t.door, 120, 0.05, [0.5, 0.4]);
    wash(() => brush.rect(x0 + 4, -56, 132, 108), x0 === 810 ? t.glow : t.glass, x0 === 810 ? 120 : 60, 0.06, [0.4, 0.3]);
    for (let k = 0; k < 7; k++) wash(() => brush.circle(x0 + 18 + k * 17, 48 - (k % 2) * 6, 8), k % 3 === 1 ? t.pink : t.red, 180, 0.04, [0.4, 0.5]);
    wash(() => brush.rect(x0 + 10, 56, 120, 12), t.leaf, 140, 0.04);
  }
  for (let k = 0; k <= 12; k++) { const [x, y] = [150 + 900 * (k / 12), 316 + 120 * (k / 12) * (1 - k / 12) + 7]; wash(() => brush.circle(x, y, 7.5), t.glow, 240, 0.16, [0.3, 0.3]); }
  // light on the glass
  steps.push(() => { brush.set('marker', t.paper, 1.6); brush.line(640, 520, 700, 450); brush.line(658, 528, 712, 466); brush.line(236, 470, 276, 420); brush.line(350, 470, 390, 420); });
  // shade under the cornice and the awning, and the street
  wash(() => brush.rect(96, 716, 1008, 26), t.shade, 70, 0.2, [0.3, 0.2]);
  return { steps, inked };
}

export function paint(parent, { animate = true, onInk = () => {}, density = Math.min(devicePixelRatio || 1, 2) } = {}) {
  const canvas = brush.createCanvas(W, H, { parent, pixelDensity: density });
  canvas.removeAttribute('style'); // the page sizes it
  brush.angleMode(brush.DEGREES);
  brush.clear(t.paper);
  brush.scaleBrushes(2.4);
  brush.seed(26);
  brush.noiseSeed(26);
  brush.translate(-W / 2, -H / 2 - TOP);
  brush.wiggle(0.6);
  const { steps, inked } = plan();
  return new Promise((done) => {
    let i = 0;
    const perFrame = animate ? 2 : steps.length;
    const frame = () => {
      for (let k = 0; k < perFrame && i < steps.length; k++) { steps[i++](); if (i === inked) onInk(); }
      brush.render();
      if (i < steps.length) requestAnimationFrame(frame); else done(canvas);
    };
    frame();
  });
}
