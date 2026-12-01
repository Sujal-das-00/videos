// Prop cards for "A Hundred Dollars, A Millionaire" (design space 600x1000, centre ~ (300,500)).
import { INK } from '../../engine/cast/toonbase.js';
import { rr, txt } from '../matera/props.js';
export { coinCard, bubble, xMark } from '../naples-suspended-coffee/props.js';

export const CUR = { vn: { name: 'DONG', col: '#2fa36b', dk: '#1b6b44' }, id: { name: 'RUPIAH', col: '#d9604a', dk: '#8a2f22' }, uz: { name: 'SOM', col: '#d9a441', dk: '#8a6420' }, la: { name: 'KIP', col: '#4a7fd0', dk: '#2a4c8a' } };
/** a banknote lying flat-on to the camera, centred at (cx,cy) */
const note = (p, cx, cy, w, h, c, rot = 0, label = '') => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(rot);
  p.poly(rr(-w / 2, -h / 2, w / 2, h / 2, 8), c.col, 8); p.poly(rr(-w / 2 + 12, -h / 2 + 12, w / 2 - 12, h / 2 - 12, 4), null, 3);
  p.ell(0, 0, h * 0.28, h * 0.28, c.dk, 0); if (label) txt(p, label, 0, 2, Math.max(22, h * 0.32), '#fff', c.dk, 6);
  g.restore();
};
/** a banded brick of cash (n = how many notes are visible in the stack height) */
export const brickCard = (p, o = {}) => {
  const { cur = 'vn', n = 5 } = o, c = CUR[cur];
  for (let i = 0; i < n; i++) note(p, 300, 560 - i * 16, 340, 150, c, 0, i === n - 1 ? c.name : '');
  p.poly(rr(262, 560 - (n - 1) * 16 - 76, 338, 560 + 76, 8), '#f2e2b8', 6);
};
/** a fan of k notes (k <= 6) */
export const fanCard = (p, o = {}) => {
  const { cur = 'uz', k = 6, big = 0 } = o, c = CUR[cur];
  for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) * 0.28; note(p, 300 + Math.sin(a) * 150, 620 - Math.cos(a) * 110, big ? 300 : 250, big ? 170 : 130, c, a, i === k - 1 ? c.name : ''); }
};
export const billCard = (p) => { note(p, 300, 500, 380, 170, { col: '#7fbf8a', dk: '#2f6b3f' }, 0, '$100'); };
export const walletCard = (p, o = {}) => {
  const { open = 0 } = o; for (let i = 0; i < Math.round(open * 7); i++) note(p, 300 + (i % 3 - 1) * 60, 380 - i * 22, 240, 110, CUR[['vn', 'id', 'uz', 'la'][i % 4]], (i % 3 - 1) * 0.35);
  p.poly(rr(130, 430, 470, 640, 28), '#7a4a2a', 10); p.poly(rr(130, 430, 470, 500, 28), '#8e5a34', 8); p.ell(420, 540, 22, 22, '#e6c068', 5);
};
export const phoneCard = (p, s = '38') => { p.poly(rr(170, 300, 430, 760, 36), '#2a2f36', 10); p.poly(rr(190, 340, 410, 720, 20), '#cfe7ef', 4); txt(p, '$' + s, 300, 450, 90, INK, '#cfe7ef', 0);
  for (let i = 0; i < 6; i++) p.ell(236 + (i % 3) * 64, 570 + Math.floor(i / 3) * 70, 24, 24, '#8fa0aa', 4); };
export const glassCard = (p, o = {}) => { const { foam = 1, fill = 1 } = o; p.poly(rr(210, 400, 390, 660, 22), '#f4efe4', 9);
  if (fill) { p.poly(rr(222, 440, 378, 650, 14), '#f0b52a', 0); } if (foam) { for (let i = 0; i < 4; i++) p.ell(236 + i * 42, 420, 30, 24, '#fffaf0', 5); }
  p.arc(396, 520, 44, 50, -80, 80, 11); };
export const bigNum = (p, s, col = '#f2c94c') => { txt(p, s, 300, 500, 160, col, INK, 18); };
export const tag = (p, s, col = '#fff') => { p.poly(rr(40, 400, 560, 600, 30), col, 12); txt(p, s, 300, 500, 76, INK, col, 0); };
