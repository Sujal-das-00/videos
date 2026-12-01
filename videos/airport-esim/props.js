// Prop cards for "The Airport Queue vs the QR Code" (design space 600x1000, centre ~ (300,500)).
import { INK } from '../../engine/cast/toonbase.js';
import { rr, txt } from '../matera/props.js';
export { bubble, xMark, yearCard } from '../naples-suspended-coffee/props.js';
export { tag, bigNum } from '../millionaire-100/props.js';

const body = (p, screen = '#cfe7ef') => { p.poly(rr(170, 260, 430, 780, 36), '#2a2f36', 10); p.poly(rr(190, 300, 410, 740, 20), screen, 4); };
/** a phone showing a QR code (hook) */
export const phoneQR = (p, o = {}) => { body(p, '#ffffff'); const g = p.g, R = ((s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296))(7);
  for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (R() > 0.5 || (i < 3 && j < 3) || (i > 7 && j < 3) || (i < 3 && j > 7)) { g.fillStyle = '#181018'; g.fillRect(212 + i * 16, 380 + j * 16, 14, 14); }
  if (o.tick) { p.ell(380, 700, 38, 38, '#2fa36b', 6); p.stroke([[362, 700], [376, 716], [402, 684]], 9, '#fff'); } };
/** a phone with a glowing chip inside (the eSIM is "already inside") */
export const phoneChip = (p, o = {}) => { const { k = 1 } = o; body(p, '#1f2a34'); p.poly(rr(230, 440, 370, 580, 14), '#f2c230', 8); p.poly(rr(250, 460, 350, 560, 8), '#d9a441', 4);
  for (let i = 0; i < 3; i++) p.stroke([[262, 480 + i * 32], [338, 480 + i * 32]], 6, '#7a5a1a'); p.ell(300, 510, 120 * k, 120 * k, null, 4); };
export const mapCard = (p, o = {}) => { body(p, '#dff0e2'); p.stroke([[200, 620], [300, 520], [260, 440], [380, 360]], 14, '#ffffff'); p.stroke([[220, 700], [330, 600]], 12, '#ffe9a0');
  p.ell(380, 380, 28, 28, '#d94a3c', 6); p.poly([[366, 396], [394, 396], [380, 430]], '#d94a3c', 5); if (o.tick) { p.ell(380, 690, 34, 34, '#2fa36b', 6); p.stroke([[364, 690], [376, 702], [398, 676]], 8, '#fff'); } };
export const chatCard = (p, o = {}) => { body(p, '#e9f3ff'); p.poly(rr(210, 340, 370, 420, 18), '#2f8f88', 5); txt(p, 'Hi Mom!', 290, 380, 34, '#fff', '#2f8f88', 0);
  if (o.reply) { p.poly(rr(230, 450, 390, 530, 18), '#ffffff', 5); txt(p, '♥', 310, 490, 52, '#e0457b', '#ffffff', 0); } };
export const toggleCard = (p, o = {}) => { const { on = 0 } = o; p.poly(rr(100, 400, 500, 600, 90), on ? '#2fa36b' : '#b9c0c6', 12); p.ell(on ? 400 : 200, 500, 76, 76, '#fff', 8); txt(p, on ? 'ON' : 'OFF', on ? 230 : 380, 500, 62, '#fff', INK, 0); };
export const wifiCard = (p) => { for (let i = 0; i < 3; i++) p.arc(300, 600, 60 + i * 70, 60 + i * 70, 215, 325, 22, i === 0 ? '#3a8ad9' : '#3a8ad9'); p.ell(300, 600, 22, 22, '#3a8ad9', 0); };
export const lockCard = (p, o = {}) => { const { open = 0 } = o; p.arc(300, 440 - (open ? 30 : 0), 80, 90, open ? 200 : 180, open ? 330 : 360, 24, '#b9c0c6'); p.poly(rr(190, 450, 410, 640, 24), '#f2c230', 10); p.ell(300, 540, 22, 22, INK, 0); };
export const checkCard = (p, s = 'eSIM') => { p.poly(rr(60, 380, 540, 620, 40), '#ffffff', 12); txt(p, s, 250, 500, 90, INK, '#ffffff', 0); p.ell(470, 500, 44, 44, '#2fa36b', 6); p.stroke([[450, 500], [466, 518], [496, 484]], 10, '#fff'); };
export const brandCard = (p) => { p.poly(rr(40, 400, 560, 600, 40), '#ffffff', 12); txt(p, 'SiMClaire', 300, 466, 88, '#1f6a64', '#ffffff', 0); txt(p, 'eSIM', 300, 548, 50, '#2f8f88', '#ffffff', 0); };
export const planeCard = (p) => { p.poly([[100, 520], [440, 480], [520, 500], [440, 530]], '#f4f4f6', 9); p.poly([[250, 500], [320, 380], [350, 380], [330, 500]], '#d9dee4', 8); p.poly([[250, 530], [330, 640], [360, 640], [330, 530]], '#d9dee4', 8); p.poly([[110, 512], [90, 440], [130, 440], [150, 505]], '#d94a3c', 8); };
export const pinCard = (p) => { p.stroke([[220, 620], [380, 380]], 12, '#8a929a'); p.ell(228, 608, 16, 16, '#d94a3c', 0); };
export const numCard = (p, s) => { p.poly(rr(60, 400, 540, 600, 30), '#ffd84a', 12); txt(p, s, 300, 500, 110, INK, '#ffd84a', 0); };
/** a rolling suitcase: foreground dressing (gets blurred by the lens) */
export const suitcaseCard = (p) => { p.poly(rr(100, 650, 500, 960, 40), '#d94a3c', 10); p.poly(rr(100, 650, 500, 715, 22), '#b53a2e', 6); p.stroke([[235, 650], [235, 575], [365, 575], [365, 650]], 15, '#5a5560');
  p.stroke([[200, 720], [200, 955]], 6, '#9a2e24'); p.stroke([[400, 720], [400, 955]], 6, '#9a2e24'); p.poly(rr(255, 800, 345, 862, 10), '#f2c230', 6); p.ell(150, 968, 22, 22, '#2a2a30', 5); p.ell(450, 968, 22, 22, '#2a2a30', 5); };
