// the picture at the top of the page: a small greek temple with phi in the pediment, painted with p5.brush
// (standalone build, no p5) when the page opens. pen lines first, then the watercolour. the same seed paints
// the same picture every time.
import * as brush from './vendor/brush.esm.js';

const W = 1200, H = 720;
const t = { paper: '#f3ece0', ink: '#24427f', soft: '#5b6f9a', glow: '#f0b04a', blue: '#7ea4dc', deep: '#2f569c', red: '#c8452f', leaf: '#6f9a6a', dark: '#3f6b4a', sky: '#9dbbe6', stone: '#d9c9a8' };

function plan() {
  const steps = [];
  const pen = (w = 1) => brush.set('pen', t.ink, w * 1.55);
  const L = (x1, y1, x2, y2, w) => steps.push(() => { pen(w); brush.line(x1, y1, x2, y2); });
  const R = (x, y, w, h, wt) => steps.push(() => { pen(wt); brush.noFill(); brush.rect(x, y, w, h); });
  const P = (pts, wt, closed = true) => steps.push(() => { pen(wt); brush.noFill(); brush.beginShape(); for (const p of pts) brush.vertex(...p); brush.endShape(closed); });
  const S = (pts, wt, c = t.ink) => steps.push(() => { brush.set('pen', c, wt); brush.spline(pts, 0.5); });
  const wash = (shape, color, alpha, bleed = 0.14, texture = [0.45, 0.35]) => steps.push(() => {
    brush.noStroke(); brush.fill(color, alpha); brush.fillBleed(bleed, 'out'); brush.fillTexture(...texture); shape(); brush.noFill();
  });
  const spiral = (cx, cy, r, dir) => { const pts = []; for (let i = 0; i <= 22; i++) { const a = i * 0.55 * dir, k = r * (1 - i / 26); pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); } return pts; };
  const cols = [0, 1, 2, 3, 4, 5].map((i) => 270 + i * 132);

  // ---- sky and sun first, so the temple is drawn into the light
  wash(() => brush.rect(110, 60, 980, 500), t.sky, 60, 0.3, [0.35, 0.2]);
  wash(() => brush.circle(1012, 112, 44), t.glow, 175, 0.1, [0.55, 0.5]);
  wash(() => brush.circle(1060, 158, 7), t.red, 230, 0.02, [0.4, 0.6]);
  wash(() => brush.circle(601, 166, 33), t.glow, 190, 0.06, [0.55, 0.5]);

  // ---- the pen drawing
  // pediment
  P([[176, 216], [600, 94], [1024, 216]], 1.3, false);
  P([[234, 207], [600, 112], [966, 207]], 1);
  // cornice, frieze with a meander, architrave
  L(170, 216, 1030, 216, 1.3); L(184, 226, 1016, 226, 1.1);
  R(200, 226, 800, 36, 1.1);
  for (let x = 212; x < 980; x += 38) P([[x, 256], [x, 232], [x + 24, 232], [x + 24, 250], [x + 10, 250], [x + 10, 241], [x + 17, 241]], 0.7, false);
  L(200, 256, 1000, 256, 0.7);
  R(200, 262, 800, 38, 1.1); // the page letters the name into this band
  // columns: ionic capitals with volutes, fluted shafts, bases
  for (const cx of cols) {
    R(cx - 42, 300, 84, 9, 1);
    L(cx - 30, 318, cx + 30, 318, 0.9);
    S(spiral(cx - 31, 318, 11, 1), 0.9); S(spiral(cx + 31, 318, 11, -1), 0.9);
    L(cx - 23, 324, cx - 26, 584, 1.1); L(cx + 23, 324, cx + 26, 584, 1.1);
    for (const d of [-12, 0, 12]) L(cx + d, 334, cx + d * 1.06, 576, 0.45);
    R(cx - 32, 584, 64, 7, 0.9); R(cx - 36, 591, 72, 6, 0.9);
  }
  // the doorway between the middle columns
  R(566, 380, 68, 217, 1); L(574, 388, 574, 597, 0.6);
  // steps
  R(208, 597, 784, 20, 1.1); R(186, 617, 828, 20, 1.1); R(164, 637, 872, 20, 1.2);
  // ground
  L(40, 657, 1160, 657, 1.2); L(20, 690, 470, 690, 0.8); L(520, 691, 820, 690, 0.8); L(870, 690, 1180, 691, 0.8);
  // the logo in the pediment: a phi whose bowl is a golden spiral, winding in to a red dot (painted with the washes)
  const PHI = (1 + Math.sqrt(5)) / 2, pR = 42, pcx = 600, pcy = 164 + 0.31 * pR;
  steps.push(() => { brush.set('pen', t.ink, 2.1); brush.beginShape();
    for (let i = 0; i <= 3.7 * 14; i++) { const th = (i / 14) * Math.PI / 2, r = pR * Math.pow(PHI, -th / (Math.PI / 2)), a = -Math.PI / 2 + th; brush.vertex(pcx + Math.cos(a) * r, pcy + Math.sin(a) * r); }
    brush.endShape(); });
  steps.push(() => { brush.set('pen', t.ink, 2.8); brush.line(pcx + 0.6, 128, pcx, pcy - 7); brush.line(pcx, pcy + 7, pcx - 0.6, 200); });
  // palmettes on the corners and the top
  for (const [px, py, s] of [[600, 94, 1], [176, 216, 0.8], [1024, 216, 0.8]]) for (const a of [-60, -30, 0, 30, 60]) {
    const r = (a - 90) * Math.PI / 180; S([[px, py], [px + Math.cos(r) * 14 * s, py + Math.sin(r) * 14 * s], [px + Math.cos(r) * 24 * s, py + Math.sin(r) * 24 * s]], 0.7);
  }
  // an olive tree on the left, a cypress on the right
  S([[70, 657], [74, 620], [66, 584], [76, 540], [70, 500]], 2.2); S([[80, 657], [82, 618], [76, 586]], 1.2);
  S([[72, 540], [46, 506], [36, 490]], 1.1); S([[74, 528], [104, 498], [118, 484]], 1.1); S([[70, 504], [64, 468]], 1);
  // an amphora by the olive, inside the part a phone crops away
  S([[110, 586], [104, 596], [102, 612], [94, 630], [100, 646], [108, 657]], 1.1); S([[130, 586], [136, 596], [138, 612], [146, 630], [140, 646], [132, 657]], 1.1);
  L(106, 582, 134, 582, 1); L(108, 657, 132, 657, 1); L(98, 622, 142, 622, 0.6); L(96, 632, 144, 632, 0.6);
  S([[106, 590], [94, 592], [96, 606], [102, 608]], 0.8); S([[134, 590], [146, 592], [144, 606], [138, 608]], 0.8);
  P([[1100, 657], [1078, 560], [1084, 450], [1100, 360], [1116, 450], [1122, 560]], 1);
  // two birds
  for (const [bx, by, k] of [[420, 70, 1], [468, 54, 0.8]]) { S([[bx - 14 * k, by - 6 * k], [bx - 6 * k, by - 9 * k], [bx, by]], 0.8); S([[bx, by], [bx + 7 * k, by - 10 * k], [bx + 16 * k, by - 7 * k]], 0.8); }
  const inked = steps.length;
  wash(() => brush.circle(pcx, pcy, 4), t.red, 235, 0.02, [0.4, 0.6]);

  // ---- the watercolour: painted like the old temples were, blue and red in the pediment and the frieze
  // the pediment blue stops short of the phi disc, or the ochre under it goes green
  wash(() => brush.polygon([[240, 205], [548, 127], [548, 205]]), t.blue, 110, 0.04, [0.5, 0.4]);
  wash(() => brush.polygon([[652, 127], [960, 205], [652, 205]]), t.blue, 110, 0.04, [0.5, 0.4]);
  wash(() => brush.rect(202, 228, 396, 26), t.red, 95, 0.03, [0.5, 0.4]);
  wash(() => brush.rect(602, 228, 396, 26), t.red, 95, 0.03, [0.5, 0.4]);
  wash(() => brush.rect(568, 382, 64, 213), t.glow, 175, 0.05, [0.5, 0.4]);
  for (const cx of cols) wash(() => brush.polygon([[cx + 6, 326], [cx + 22, 326], [cx + 25, 582], [cx + 8, 582]]), t.blue, 95, 0.02, [0.4, 0.3]);
  wash(() => brush.rect(166, 599, 868, 56), t.stone, 120, 0.05, [0.5, 0.35]);
  for (const [px, py, s] of [[600, 90, 1], [176, 210, 0.8], [1024, 210, 0.8]]) wash(() => brush.circle(px, py - 10 * s, 13 * s), t.red, 170, 0.03);
  // the olive canopy: one soft crown, then darker clumps in it
  wash(() => brush.circle(76, 478, 50), t.leaf, 105, 0.14, [0.5, 0.4]);
  wash(() => brush.circle(42, 494, 26), t.leaf, 110, 0.12, [0.5, 0.4]);
  wash(() => brush.circle(114, 486, 26), t.leaf, 110, 0.12, [0.5, 0.4]);
  for (const [x, y, r] of [[54, 470, 14], [96, 462, 15], [76, 444, 12], [34, 496, 10], [120, 492, 11]]) wash(() => brush.circle(x, y, r), t.dark, 120, 0.06, [0.5, 0.5]);
  wash(() => brush.polygon([[106, 588], [134, 588], [140, 612], [144, 632], [134, 655], [106, 655], [96, 632], [100, 612]]), t.red, 150, 0.03, [0.5, 0.5]);
  wash(() => brush.polygon([[1101, 655], [1080, 560], [1086, 452], [1100, 364], [1114, 452], [1120, 560]]), t.dark, 170, 0.04, [0.5, 0.4]);
  wash(() => brush.rect(150, 659, 900, 24), t.sky, 80, 0.08, [0.3, 0.2]);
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
  brush.translate(-W / 2, -H / 2);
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
