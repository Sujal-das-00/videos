// The SiM Claire beaver mascot, CUTE/CHIBI version (2-tone like a cute penguin/panda sticker), drawn as a 2D "card" character
// (600 x 1000 design units, centre x = 300, feet at y ~ 965, like every other card). Pure Canvas2D, no dependencies: drawBeaver(g, opts).
// NATURAL beaver colours: brown fur, darker brown ears/paws/tail, cream face + belly. The brand teal #346B68 appears only on the backpack, the phone screens and the headphone cups.
// The logo's features are all kept: headphones, backpack straps, two buck teeth + tongue, big nose, top tuft, cross-hatched tail, phone in hand.
//   opts.pose   'logo' (phone raised) | 'wave' | 'point' | 'thumb' | 'qr' (phone held in front) | 'idle'
//   opts.expr   'happy' | 'laugh' | 'wow' | 'wink' | 'talk' | 'worry'
//   opts.blink 0..1 · look -1..1 · bob (px) · tilt (deg, body) · headTilt (deg) · tail (deg wag) · mouth 0..1 (talk) · wv (wave phase)
//   opts.screen  'back' | 'icon' | 'qr' | 'check' | 'bars' | 'nosig'     opts.iconImg  an Image/canvas of the brand icon
// Mirroring note: never flip the card when a screen/text is visible (it would read backwards).
export const TEAL = '#346b68', TEAL2 = '#4a9d96', FURC = '#a9703f', FURL = '#d3a068', DARK = '#7b4a25', DEEP = '#22140b', OUT = '#3b2312', CREAM = '#f9e8cc', TONGUE = '#f48fa0', BLUSH = 'rgba(255,110,120,0.5)', LW = 10;

const cr = (g, pts, closed = true) => {            // Catmull-Rom spline through points
  const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  const cnt = closed ? n : n - 1;
  for (let i = 0; i < cnt; i++) {
    const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) g.closePath();
};
const shape = (g, pts, fill = FURC, w = LW, closed = true) => { cr(g, pts, closed); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = OUT; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } };
const limb = (g, pts, w, fill = FURC) => { g.lineCap = 'round'; g.lineJoin = 'round'; cr(g, pts, false); g.strokeStyle = OUT; g.lineWidth = w + 2 * LW; g.stroke(); cr(g, pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke(); };
const ell = (g, cx, cy, rx, ry, fill, w = LW, rot = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = OUT; g.stroke(); } };
const line = (g, pts, w = 6, col = OUT) => { g.lineCap = 'round'; g.lineJoin = 'round'; cr(g, pts, false); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const rrect = (g, x, y, w, h, r, fill, lw = LW) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = OUT; g.stroke(); } };
const shade = (g, clipFn, x0, y0, x1, y1, a = 0.22, rgb = '70,34,10') => { g.save(); clipFn(); g.clip(); const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.5, `rgba(${rgb},0)`); gr.addColorStop(1, `rgba(${rgb},${a})`); g.fillStyle = gr; g.fillRect(0, 0, 600, 1000); g.restore(); };

const qr = (g, x, y, s) => { g.fillStyle = '#fff'; g.fillRect(x, y, s, s); const n = 9, c = s / n; let seed = 7; const r = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  g.fillStyle = '#10201f'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const fi = (i < 3 && j < 3) || (i > n - 4 && j < 3) || (i < 3 && j > n - 4); if (fi) continue; if (r() < 0.5) g.fillRect(x + i * c, y + j * c, c, c); }
  for (const [i, j] of [[0, 0], [n - 3, 0], [0, n - 3]]) { g.fillRect(x + i * c, y + j * c, 3 * c, 3 * c); g.fillStyle = '#fff'; g.fillRect(x + (i + 0.5) * c, y + (j + 0.5) * c, 2 * c, 2 * c); g.fillStyle = '#10201f'; g.fillRect(x + (i + 1) * c, y + (j + 1) * c, c, c); } };

/** phone in a local frame (origin = centre, ~112 x 196). */
const phone = (g, o, sc = 1) => {
  const W = 112, H = 196; g.save(); g.scale(sc, sc);
  rrect(g, -W / 2, -H / 2, W, H, 22, '#ffffff', LW / sc);
  const s = o.screen || 'back';
  if (s === 'back') { ell(g, -W / 2 + 24, -H / 2 + 28, 11, 11, '#dfeeed', 6); g.save(); g.globalAlpha = 0.6; line(g, [[W / 2 - 18, -H / 2 + 20], [W / 2 - 18, H / 2 - 40]], 8, '#cfe3e1'); g.restore(); }
  else {
    rrect(g, -W / 2 + 9, -H / 2 + 12, W - 18, H - 24, 14, '#10302e', 0);
    g.save(); g.beginPath(); g.roundRect(-W / 2 + 9, -H / 2 + 12, W - 18, H - 24, 14); g.clip();
    if (s === 'icon' && o.iconImg) { g.drawImage(o.iconImg, -W / 2 + 9, -H / 2 + 12 + 28, W - 18, W - 18); g.fillStyle = '#fff'; g.font = '900 20px Arial'; g.textAlign = 'center'; g.fillText('SiM Claire', 0, H / 2 - 24); }
    else if (s === 'qr') { g.fillStyle = TEAL; g.fillRect(-W / 2, -H / 2, W, H); qr(g, -38, -40, 76); g.fillStyle = '#fff'; g.font = '900 17px Arial'; g.textAlign = 'center'; g.fillText('SCAN', 0, -52); }
    else if (s === 'check') { g.fillStyle = TEAL; g.fillRect(-W / 2, -H / 2, W, H); ell(g, 0, -4, 34, 34, '#2fb36b', 0); g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, -3); g.lineTo(-4, 10); g.lineTo(18, -18); g.stroke(); g.fillStyle = '#fff'; g.font = '900 18px Arial'; g.textAlign = 'center'; g.fillText('eSIM on', 0, 52); }
    else if (s === 'bars') { g.fillStyle = TEAL; g.fillRect(-W / 2, -H / 2, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(-32 + i * 18, 24 - i * 14, 12, 12 + i * 14); }
    else if (s === 'nosig') { g.fillStyle = '#2a2f3c'; g.fillRect(-W / 2, -H / 2, W, H); g.fillStyle = '#ff6b6b'; g.font = '900 20px Arial'; g.textAlign = 'center'; g.fillText('No', 0, -6); g.fillText('service', 0, 20); }
    g.restore(); ell(g, 0, -H / 2 + 7, 6, 3, '#0b1f1e', 0);
  }
  g.restore();
};
const paw = (g, x, y, r = 26) => { ell(g, x, y, r, r * 0.95, CREAM, LW); };

export function drawBeaver(g, o = {}) {
  const pose = o.pose || 'logo', expr = o.expr || 'happy', bob = o.bob || 0, tl = (o.tilt || 0) * Math.PI / 180, ht = (o.headTilt || 0) * Math.PI / 180;
  const blink = o.blink || 0, look = o.look || 0, tail = (o.tail || 0) * Math.PI / 180, wv = o.wv || 0;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.translate(0, -bob);
  g.translate(300, 962); g.rotate(tl); g.translate(-300, -962);      // body sways about the feet

  // ---------- tail: brand-teal paddle, cross-hatched ----------
  g.save(); g.translate(215, 925); g.rotate(-0.4 + tail); g.translate(-215, -925);
  g.beginPath(); g.ellipse(130, 912, 76, 42, 0, 0, Math.PI * 2); g.fillStyle = DARK; g.fill(); g.lineWidth = LW; g.strokeStyle = OUT; g.stroke();
  g.save(); g.beginPath(); g.ellipse(130, 912, 72, 38, 0, 0, Math.PI * 2); g.clip(); g.strokeStyle = FURL; g.lineWidth = 4.5; g.globalAlpha = 0.8;
  for (let i = -4; i <= 5; i++) { g.beginPath(); g.moveTo(130 + i * 22 - 60, 860); g.lineTo(130 + i * 22 + 60, 960); g.stroke(); g.beginPath(); g.moveTo(130 + i * 22 + 60, 860); g.lineTo(130 + i * 22 - 60, 960); g.stroke(); } g.restore(); g.restore();

  // ---------- backpack (orange, peeking out behind the body) ----------
  g.save(); g.translate(205, 832); g.rotate(-0.12); rrect(g, -42, -58, 84, 116, 26, TEAL, LW); line(g, [[-30, -8], [28, -10]], 6, '#24504d'); rrect(g, -22, 14, 44, 28, 10, TEAL2, 5); g.restore();

  // ---------- tiny chubby body ----------
  const body = [[300, 690], [368, 716], [404, 790], [396, 884], [346, 952], [300, 962], [254, 952], [204, 884], [196, 790], [232, 716]];
  shape(g, body, FURC, LW);
  shade(g, () => cr(g, body), 200, 740, 410, 950, 0.2);
  ell(g, 300, 868, 62, 78, CREAM, 0);                                      // belly patch
  line(g, [[262, 930], [270, 946]], 5, FURL); line(g, [[338, 930], [330, 946]], 5, FURL);
  limb(g, [[244, 712], [238, 780], [246, 840]], 12, TEAL2); limb(g, [[356, 712], [362, 780], [354, 840]], 12, TEAL2);       // backpack straps
  for (const [fx, ang] of [[250, -0.05], [350, 0.05]]) { ell(g, fx, 957, 46, 18, DARK, LW, ang); for (const dx of [-16, 0, 16]) line(g, [[fx + dx - 2, 962], [fx + dx + 2, 972]], 5, FURL); }   // feet

  // ---------- left arm (stubby) ----------
  const L = o.left || 'belly';
  if (L === 'belly') { limb(g, [[222, 780], [196, 836], [240, 862]], 34); paw(g, 252, 864, 22); }
  else { limb(g, [[222, 780], [194, 850], [198, 900]], 34); paw(g, 198, 908, 22); }

  // ---------- head (huge, round) ----------
  g.save(); g.translate(300, 700); g.rotate(ht); g.translate(-300, -700);
  const HC = [[300, 426], [398, 446], [470, 514], [494, 600], [462, 676], [390, 718], [300, 730], [210, 718], [138, 676], [106, 600], [130, 514], [202, 446]];
  for (const sx of [-1, 1]) { ell(g, 300 + sx * 134, 468, 44, 44, DARK, LW); ell(g, 300 + sx * 134, 470, 21, 21, '#e7b98c', 0); }      // ears
  shape(g, HC, FURC, LW);
  shade(g, () => cr(g, HC), 160, 440, 490, 730, 0.22);
  // glossy highlight on the head
  g.save(); cr(g, HC); g.clip(); ell(g, 236, 474, 52, 15, 'rgba(255,255,255,0.45)', 0, -0.45); ell(g, 300, 452, 8, 8, 'rgba(255,255,255,0.5)', 0); g.restore();
  // top tuft
  line(g, [[276, 444], [286, 424], [298, 440]], 6, DARK); line(g, [[304, 440], [318, 418], [328, 438]], 6, DARK); line(g, [[338, 446], [352, 430], [360, 446]], 5, DARK);
  // white face mask (cheeks + muzzle)
  const FM = [[300, 534], [384, 542], [448, 584], [458, 646], [416, 700], [346, 722], [300, 726], [254, 722], [184, 700], [142, 646], [152, 584], [216, 542]];
  cr(g, FM); g.fillStyle = CREAM; g.fill();
  // eyes: big, wide-set, glossy
  const eyeY = 596, ex = [236, 364], lx = look * 6;
  for (let i = 0; i < 2; i++) {
    const x = ex[i], wink = expr === 'wink' && i === 1, closed = Math.max(blink, expr === 'laugh' ? 1 : 0, wink ? 1 : 0);
    if (closed > 0.55) { g.beginPath(); g.arc(x, eyeY + 12, 22, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 9; g.strokeStyle = DEEP; g.lineCap = 'round'; g.stroke(); }
    else {
      const rx = expr === 'wow' ? 29 : 25, ry = (expr === 'wow' ? 38 : 32) * (1 - blink * 1.6);
      ell(g, x + lx, eyeY, rx, Math.max(3, ry), DEEP, 0);
      if (ry > 10) { ell(g, x + lx + 8, eyeY - 12, 10, 10, '#fff', 0); ell(g, x + lx - 9, eyeY + 14, 4.5, 4.5, 'rgba(255,255,255,.9)', 0); }
    }
    if (expr === 'worry') { g.beginPath(); g.moveTo(x - 22, i ? 551 : 543); g.lineTo(x + 22, i ? 543 : 551); g.lineWidth = 6; g.strokeStyle = DEEP; g.stroke(); }
  }
  for (const sx of [-1, 1]) ell(g, 300 + sx * 106, 646, 28, 17, BLUSH, 0);                                        // rosy cheeks
  for (const sx of [-1, 1]) for (const [dx, dy] of [[62, 656], [74, 670]]) ell(g, 300 + sx * dx, dy, 3, 3, DARK, 0);   // whisker dots
  // nose
  g.beginPath(); g.moveTo(278, 626); g.quadraticCurveTo(300, 614, 322, 626); g.quadraticCurveTo(324, 648, 300, 652); g.quadraticCurveTo(276, 648, 278, 626); g.fillStyle = DEEP; g.fill(); ell(g, 289, 628, 8, 4, 'rgba(255,255,255,.85)', 0, -0.25);
  // mouth + buck teeth + tongue. Order matters: lip lines first, then the teeth sit ON TOP so nothing crosses them.
  const m = expr === 'laugh' ? 1 : expr === 'talk' ? (o.mouth ?? 0.6) : expr === 'wow' ? 0.7 : 0;
  if (m > 0.05) {
    const dep = 20 + m * 34;
    g.beginPath(); g.moveTo(270, 656); g.quadraticCurveTo(300, 672, 330, 656); g.quadraticCurveTo(328, 658 + dep, 300, 664 + dep); g.quadraticCurveTo(272, 658 + dep, 270, 656); g.closePath(); g.fillStyle = DEEP; g.fill(); g.lineWidth = 7; g.strokeStyle = OUT; g.stroke();
    g.save(); g.clip(); ell(g, 304, 668 + dep, 26, 15 + m * 6, TONGUE, 0); g.restore();
    for (const x of [284, 301]) rrect(g, x, 658, 16, 24 + m * 6, 6, '#fff', 4.5);
  } else if (expr === 'worry') {                                  // small frown, short teeth tucked under it
    line(g, [[298, 668], [287, 661], [275, 671]], 5, OUT); line(g, [[302, 668], [313, 661], [325, 671]], 5, OUT);
    for (const x of [286, 301]) rrect(g, x, 659, 14, 20, 6, '#fff', 4.5);
  } else {                                                          // happy smile: lip curves, then teeth + tongue on top
    line(g, [[298, 666], [287, 673], [274, 664]], 5, OUT); line(g, [[302, 666], [313, 673], [326, 664]], 5, OUT);
    ell(g, 318, 690, 11, 9, TONGUE, 4.5);
    for (const x of [285, 301]) rrect(g, x, 659, 15, 26, 6, '#fff', 4.5);
  }
  // ---------- headphones ----------
  limb(g, [[148, 592], [146, 510], [206, 440], [300, 420], [394, 440], [454, 510], [452, 592]], 15, '#ffffff');
  for (const sx of [-1, 1]) { const cx = 300 + sx * 160; ell(g, cx, 592, 38, 56, '#ffffff', LW); ell(g, cx, 592, 22, 38, TEAL, 7); ell(g, cx, 592, 9, 16, TEAL2, 0); }
  g.restore();                                                   // head

  // ---------- right arm (viewer's right) ----------
  if (pose === 'wave') { const w = Math.sin(wv); limb(g, [[372, 782], [436, 760], [458 + 12 * w, 690]], 36); paw(g, 462 + 16 * w, 664, 26); }
  else if (pose === 'point') { limb(g, [[372, 782], [446, 790], [496, 758]], 36); paw(g, 504, 750, 22); line(g, [[508, 744], [542, 716]], 14, OUT); line(g, [[508, 744], [542, 716]], 7, CREAM); }
  else if (pose === 'thumb') { limb(g, [[372, 782], [436, 780], [446, 728]], 36); paw(g, 448, 706, 28); limb(g, [[446, 682], [448, 648]], 14, CREAM); }
  else if (pose === 'idle') { limb(g, [[378, 780], [406, 842], [380, 872]], 34); paw(g, 366, 866, 22); }
  else if (pose === 'qr') { g.save(); g.translate(300, 842); phone(g, { screen: o.screen || 'qr', iconImg: o.iconImg }, 0.74); g.restore(); paw(g, 244, 878, 22); paw(g, 356, 878, 22); }
  else { limb(g, [[372, 782], [434, 776], [448, 724]], 36); g.save(); g.translate(482, 664); g.rotate(0.2); phone(g, { screen: o.screen || 'back', iconImg: o.iconImg }, 0.6); g.restore(); paw(g, 450, 706, 28); }
  g.restore();
}
