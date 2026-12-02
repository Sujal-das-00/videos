// Giethoorn — prop cards (design space 600x1000, centre ~ (300,500); 1 unit = 0.00225 m x scale). Pure functions of their parameters.
import { INK } from '../../engine/cast/toonbase.js';
import { rr, txt } from '../matera/props.js';
export { suitcaseCard } from '../airport-esim/props.js';
export { rr, txt };

/** a mallard drifting on the water (side view, faces right; use the actor's flip to face left). o: beak 0..1 (open), bob px, look */
export const duckCard = (p, o = {}) => {
  const { beak = 0, bob = 0, tail = 0 } = o, ol = 8, cx = 300, cy = 700 + bob;
  p.poly([[cx - 92, cy - 18], [cx - 150, cy - 50 - tail * 10], [cx - 120, cy + 6]], '#7a5a3a', ol * 0.8);                                   // tail
  p.ell(cx - 6, cy + 6, 96, 58, '#a58463', ol);                                                                                              // body
  p.ell(cx - 14, cy + 22, 70, 30, '#d9c9a8', 0);
  p.poly([[cx - 40, cy - 6], [cx + 30, cy - 4], [cx + 10, cy + 40], [cx - 56, cy + 30]], '#7a5a3a', ol * 0.7);                                   // wing
  p.ell(cx + 62, cy - 50, 38, 40, '#2f8a56', ol);                                                                                            // head
  p.poly([[cx + 38, cy - 22], [cx + 82, cy - 22], [cx + 70, cy - 6], [cx + 40, cy - 4]], '#f4f1ea', ol * 0.6);                                 // white collar
  p.poly([[cx + 92, cy - 56], [cx + 150, cy - 50 + beak * 4], [cx + 94, cy - 40]], '#f2b52a', ol * 0.7);                                     // upper bill
  if (beak > 0.05) p.poly([[cx + 94, cy - 42], [cx + 140, cy - 38 + beak * 24], [cx + 92, cy - 34 + beak * 10]], '#d98a1c', ol * 0.6);        // lower bill drops
  p.dot(cx + 74, cy - 62, 7, INK); p.dot(cx + 76, cy - 64, 2.4, '#fff');
  p.stroke([[cx - 120, cy + 62], [cx + 108, cy + 62]], 6, '#ffffff66');                                                                      // ripple line at the waterline
};
/** a phone showing a canal map: o.found false = red "No road found" */
export const phoneRoad = (p, o = {}) => {
  const { found = 0, shake = 0 } = o; p.rot = shake ? [shake * 0.04, 300, 500] : null;
  p.poly(rr(170, 240, 430, 780, 36), '#2a2f36', 10); p.poly(rr(190, 290, 410, 740, 20), '#e6f1e8', 4);
  p.stroke([[190, 420], [410, 380]], 46, '#7fc9d9'); p.stroke([[300, 290], [330, 740]], 40, '#7fc9d9'); p.stroke([[190, 600], [410, 640]], 36, '#7fc9d9');     // canals (blue) where roads should be
  p.poly(rr(206, 308, 394, 370, 12), found ? '#2fa36b' : '#d62b2b', 5); txt(p, found ? 'Route' : 'No road found', 300, 340, 26, '#fff', null, 0);
  p.ell(300, 520, 14, 14, '#2a6fa5', 4); p.poly([[290, 504], [310, 504], [300, 480]], '#2a6fa5', 4);
  if (!found) { p.stroke([[262, 560], [338, 640]], 16, '#d62b2b'); p.stroke([[338, 560], [262, 640]], 16, '#d62b2b'); }
  p.rot = null;
};
/** two goat horns rising out of a lump of mud (k 0..1 = how far up) */
export const goatHorns = (p, o = {}) => {
  const { k = 1 } = o, y = 780 - 170 * k; p.ell(300, 800, 150, 50, '#5a3d28', 9);
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([300 + s * (46 + 70 * Math.sin(t * 1.9) + 16 * t), y - 250 * t * k + 70 * Math.pow(t, 3)]); }
    p.stroke(pts, 40, '#f1e3c4'); p.stroke(pts, 28, '#f1e3c4'); for (let i = 3; i < 14; i += 3) p.stroke([[pts[i][0] - s * 12, pts[i][1] + 2], [pts[i][0] + s * 12, pts[i][1] - 2]], 5, '#b99a62'); }
  p.ell(300, 800, 150, 50, null, 9);
};
/** a goat watching, side-on cartoon head */
export const goatHead = (p, o = {}) => {
  const { chew = 0 } = o, cx = 300, cy = 600; p.ell(cx, cy + 120, 120, 90, '#f4f1ea', 9);
  p.ell(cx, cy, 78, 92, '#f4f1ea', 9); p.poly([[cx - 40, cy + 60], [cx + 40, cy + 60], [cx + 28, cy + 150 + chew * 6], [cx - 28, cy + 150 + chew * 6]], '#e6dcc6', 8);
  for (const s of [-1, 1]) { p.ell(cx + s * 84, cy - 30, 38, 20, '#f4f1ea', 7); p.stroke([[cx + s * 30, cy - 78], [cx + s * 46, cy - 150], [cx + s * 20, cy - 214]], 20, '#c9ad72'); p.dot(cx + s * 30, cy - 18, 9, INK); p.dot(cx + s * 32, cy - 20, 3, '#fff'); }
  p.poly([[cx - 20, cy + 150], [cx, cy + 190], [cx + 20, cy + 150]], '#e6dcc6', 7); p.stroke([[cx - 10, cy + 170], [cx + 10, cy + 170]], 5);
};
/** a shovel standing in the card's hand (angle by roll in story.js) */
export const shovelCard = (p) => { p.stroke([[300, 330], [300, 800]], 18, '#8a5a34'); p.poly([[240, 780], [360, 780], [340, 920], [300, 950], [260, 920]], '#a7aeb6', 9); p.stroke([[280, 330], [320, 330]], 18, '#8a5a34'); };
/** a wooden cart / wheelbarrow, faces right */
export const cartCard = (p, o = {}) => { const { peat = 1 } = o; p.poly([[130, 640], [470, 640], [430, 780], [170, 780]], '#a8743c', 10);
  if (peat) for (let i = 0; i < 5; i++) p.poly(rr(160 + i * 56, 592 - (i % 2) * 22, 206 + i * 56, 646, 6), '#5a3d28', 5);
  p.stroke([[420, 760], [560, 700]], 16, '#8a5a34'); p.stroke([[150, 760], [60, 700]], 16, '#8a5a34'); p.ell(300, 820, 62, 62, '#8a5a34', 10); p.ell(300, 820, 16, 16, '#3a2614', 4); };
/** a small peat brick stack / fire (fuel) */
export const peatStack = (p) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) p.poly(rr(160 + c * 70 + r * 35, 800 - r * 44, 226 + c * 70 + r * 35, 846 - r * 44, 6), r % 2 ? '#5a3d28' : '#6b4a33', 6); };
export const flame = (p, t = 0) => { for (let i = 0; i < 3; i++) { const s = 1 - i * 0.28, w = Math.sin(t * 9 + i * 2) * 14; p.poly([[300 - 70 * s, 800], [300 + w, 800 - 260 * s], [300 + 70 * s, 800]], ['#e8553a', '#f2a62a', '#ffe27a'][i], 8); } };
/** a round "no cars" sign: red ring, black car, slash */
export const noCarSign = (p) => { p.ell(300, 480, 170, 170, '#ffffff', 14); p.arc(300, 480, 150, 150, 0, 360, 26, '#d62b2b');
  p.poly(rr(210, 450, 390, 510, 14), INK, 4); p.poly([[235, 450], [262, 410], [338, 410], [365, 450]], INK, 4); p.ell(245, 516, 20, 20, INK, 0); p.ell(355, 516, 20, 20, INK, 0); p.stroke([[190, 590], [410, 370]], 24, '#d62b2b'); };
/** a golden key */
export const keyCard = (p) => { p.ell(300, 380, 70, 70, '#f2c230', 10); p.ell(300, 380, 26, 26, '#fff7b0', 5); p.poly(rr(282, 440, 318, 760, 8), '#f2c230', 10); p.poly(rr(318, 650, 370, 690, 4), '#f2c230', 8); p.poly(rr(318, 710, 360, 745, 4), '#f2c230', 8); };
