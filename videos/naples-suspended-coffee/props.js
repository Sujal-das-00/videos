// Prop cards for the Naples café (design space 600x1000 like the characters; centre ~ (300,500)).
import { INK } from '../../engine/cast/toonbase.js';
import { rr, txt } from '../matera/props.js';

const CUP = '#fbf6ee', COF = '#4a2a1a';
/** an espresso cup on its saucer. o: fill (0/1), steam (phase 0..1, or -1 for none), glow (golden outline for the "suspended" ghost cup) */
export const cupCard = (p, o = {}) => {
  const { fill = 1, steam = -1, glow = 0 } = o;
  if (glow) p.ell(300, 520, 150 + 20 * glow, 130 + 20 * glow, '#ffe9a0', 0);
  p.ell(300, 572, 118, 26, CUP, 9); p.ell(300, 566, 66, 12, '#e9dfcf', 0);
  p.arc(392, 500, 40, 34, -70, 90, 11); p.arc(392, 500, 25, 20, -70, 90, 6, CUP);
  p.poly(rr(214, 430, 386, 560, 36), CUP, 9);
  p.ell(300, 432, 86, 16, fill ? COF : '#e9dfcf', 8);
  if (fill) p.ell(300, 432, 52, 7, '#8a5634', 0);
  if (steam >= 0) for (let i = 0; i < 3; i++) { const k = (steam + i / 3) % 1; p.stroke([[270 + i * 30, 410 - k * 20], [262 + i * 30 + Math.sin(k * 6 + i) * 18, 360 - k * 90], [276 + i * 30 + Math.sin(k * 6 + i + 1) * 18, 300 - k * 150]], 9, `rgba(255,255,255,${0.9 - k * 0.8})`); }
};
/** an empty saucer with a little spoon */
export const saucerCard = (p) => { p.ell(300, 572, 118, 26, CUP, 9); p.ell(300, 566, 66, 12, '#e9dfcf', 0); p.stroke([[330, 566], [400, 556]], 9, '#c9d0d6'); };
export const coinCard = (p, k = 0) => { const sq = 0.35 + 0.65 * Math.abs(Math.cos(k * 3)); p.ell(300, 500, 70, 70 * sq, '#f2c94c', 9); p.ell(300, 500, 30, 30 * sq, '#c9972a', 4); };
export const receiptCard = (p, o = {}) => {
  const { x = 0 } = o; p.poly(rr(160, 160, 440, 800, 12), '#fffdf5', 10);
  txt(p, 'CAFFÈ', 300, 240, 62, INK, '#fffdf5', 0); txt(p, '×2', 300, 400, 150, '#c0392b', '#fffdf5', 0);
  for (let i = 0; i < 3; i++) p.stroke([[200, 520 + i * 60], [380 - (i % 2) * 70, 520 + i * 60]], 9, '#b9b3a6');
  if (x) { p.stroke([[160, 200], [450, 780]], 26 * x, '#d62b2b'); p.stroke([[450, 200], [160, 780]], 26 * x, '#d62b2b'); }
};
export const nameTag = (p, o = {}) => {
  const { x = 0 } = o; p.poly(rr(90, 360, 510, 660, 24), '#fff', 10); p.poly(rr(90, 360, 510, 460, 24), '#d94a3c', 10);
  txt(p, 'HELLO, MY NAME IS', 300, 410, 40, '#fff', '#d94a3c', 0); p.stroke([[150, 590], [450, 590]], 9, '#b9b3a6');
  if (x) { p.stroke([[110, 380], [490, 650]], 26 * x, '#d62b2b'); p.stroke([[490, 380], [110, 650]], 26 * x, '#d62b2b'); }
};
export const yearCard = (p, s, col = '#f2e2b8') => { p.poly(rr(60, 380, 540, 620, 28), col, 12); txt(p, s, 300, 500, 150, '#7a2a22', col, 0); };
export const xMark = (p, k = 1) => { p.stroke([[160, 300], [160 + 280 * k, 300 + 400 * k]], 36, '#d62b2b'); p.stroke([[440, 300], [440 - 280 * k, 300 + 400 * k]], 36, '#d62b2b'); };
export const regDisplay = (p) => { p.poly(rr(110, 400, 490, 600, 24), '#1f2a24', 10); txt(p, '×2', 300, 500, 150, '#7dffb0', '#1f2a24', 0); };
export const guideBook = (p) => { p.poly(rr(170, 330, 430, 700, 18), '#c0392b', 10); txt(p, 'NAPOLI', 300, 440, 62, '#fff', '#c0392b', 0); p.ell(300, 560, 52, 52, '#f2e2b8', 6); };
export const coffeeStream = (p, k = 1) => { p.stroke([[300, 300], [300, 300 + 260 * k]], 16, COF); };
export const bubble = (p, s) => { p.poly(rr(60, 330, 540, 560, 40), '#fff', 10); p.poly([[200, 556], [250, 640], [290, 556]], '#fff', 10); txt(p, s, 300, 440, 64, INK, '#fff', 0); };
