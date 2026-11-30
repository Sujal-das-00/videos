// "The Sixty Dollar Hello" — shot plan timed to voice.mp3 (46.03 s = 1381 frames @ 30 fps). See PLAN.md. Pure function of the frame number.
// Phrase frames: 0-48 I said hello in Italy | 57-109 It cost me sixty dollars | 121-197 landed in Rome, one message to my mom | 205-218 ciao! | 230-253 just one word |
// 264-313 phone had been busy too | 325 Updates 346 Maps 363-390 Photos 395 email 421 all day | 447-482 roaming data | 488-519 quietly counting | 532-564 eating gelato | 570-600 no idea |
// 613-666 a week later the bill arrives | 673-715 Sixty dollars | 725-786 hello wasn't the expensive part | 796-865 everything my phone said behind my back |
// 875-947 friend landed same day, same phone | 955-1010 Simclaire eSIM | 1014-1049 set up before the flight | 1058-1159 used phone like normal, knew what she'd pay |
// 1169-1240 whole week cost a fraction of my hello | 1251-1269 Next time | 1275-1319 hello with Simclaire | 1330-1375 keep my sixty dollars.
// Screen note: camera looks toward -z in every location, so screen-right is +x.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';
import { iconImg, TEAL } from './brand.js';
import { drawBeaver } from '../../characters/simclaire-beaver/beaver.js';

export const FPS = 30, TOTAL = 1381, DECK = 0;
export const SHOTS = [
  { id: 'hook1', a: 0, b: 56, light: 'gold', loc: 'piazza' },
  { id: 'hook2', a: 57, b: 120, light: 'gold', loc: 'piazza' },
  { id: 'land', a: 121, b: 165, light: 'gold', loc: 'piazza' },
  { id: 'tap', a: 166, b: 204, light: 'gold', loc: 'piazza' },
  { id: 'mom', a: 205, b: 262, light: 'home', loc: 'kitchen' },
  { id: 'pocket', a: 263, b: 322, light: 'gold', loc: 'piazza' },
  { id: 'swarm1', a: 323, b: 420, light: 'gold', loc: 'piazza' },
  { id: 'swarm2', a: 421, b: 531, light: 'gold', loc: 'piazza' },
  { id: 'gelato', a: 532, b: 612, light: 'gold', loc: 'piazza' },
  { id: 'cal', a: 613, b: 672, light: 'sick', loc: 'room' },
  { id: 'bill', a: 673, b: 724, light: 'sick', loc: 'room' },
  { id: 'diagram', a: 725, b: 795, light: 'studio', loc: 'stage' },
  { id: 'ghost', a: 796, b: 874, light: 'sick', loc: 'room' },
  { id: 'lia1', a: 875, b: 915, light: 'cool', loc: 'piazza' },
  { id: 'lia2', a: 916, b: 954, light: 'cool', loc: 'piazza' },
  { id: 'cabin1', a: 955, b: 1010, light: 'cabin', loc: 'cabin' },
  { id: 'cabin2', a: 1011, b: 1057, light: 'cabin', loc: 'cabin' },
  { id: 'norm1', a: 1058, b: 1100, light: 'cool', loc: 'piazza' },
  { id: 'norm2', a: 1101, b: 1168, light: 'cool', loc: 'piazza' },
  { id: 'scale', a: 1169, b: 1250, light: 'studio', loc: 'stage' },
  { id: 'fin1', a: 1251, b: 1329, light: 'gold', loc: 'piazza' },
  { id: 'fin2', a: 1330, b: 1349, light: 'gold', loc: 'piazza' },
  { id: 'end', a: 1350, b: 1380, light: 'end', loc: 'endcard' },
  { id: 'thumb', a: 5000, b: 5000, light: 'gold', loc: 'piazza' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.sam = { tunic: '#2f7fd0', skin: '#ffffff', cap: '#d8362a', pack: '#f2a62c' };
  T.OUTFITS.lia = { tunic: '#2aa097', skin: '#ffffff', hair: '#3a2a20' };
  T.OUTFITS.mom = { tunic: '#c25a7a', skin: '#ffffff', hair: '#8a5a3a', dress: '#e7a5b8' };
};

// ---------- light ----------
const GOLD = { az: 50, el: 52, sky: '#e8f2ff', ground: '#c9a070', hemi: 1.05, sun: '#fff0d0', sunI: 2.6, fog: '#f4e6cc', fogNear: 70, fogFar: 600, skyTop: '#2f86e8', skyHor: '#d8ecff', sat: 1.2, vig: 0.26, shadowExt: 22, tint: '#ffffff', ink: 0 };
export const LIGHTS = {
  gold: GOLD,
  home: { ...GOLD, az: 20, el: 60, sky: '#fff0d8', ground: '#d8b080', hemi: 1.35, sun: '#ffe3b0', sunI: 1.8, fog: '#fbe9c8', fogNear: 40, fogFar: 200, skyTop: '#ffd9a0', skyHor: '#ffe9c4', shadowExt: 12 },
  sick: { ...GOLD, az: 20, el: 62, sky: '#c4d2c4', ground: '#8a9a88', hemi: 1.0, sun: '#e0e8d0', sunI: 1.3, fog: '#9fb09f', fogNear: 25, fogFar: 160, skyTop: '#7f9484', skyHor: '#a9bba9', sat: 0.78, vig: 0.42, gain: '#ffe6e0', shadowExt: 12, tint: '#d4e0d0' },
  studio: { ...GOLD, az: 30, el: 62, sky: '#ffffff', ground: '#e8dcc4', hemi: 1.5, sun: '#fff4e0', sunI: 1.6, fog: '#eef6f6', fogNear: 60, fogFar: 300, skyTop: '#d9ecf2', skyHor: '#f2fafa', sat: 1.12, vig: 0.18, shadowExt: 14 },
  cool: { ...GOLD, sky: '#dff6ff', ground: '#b8d8d0', hemi: 1.2, sun: '#f2fbff', sunI: 2.4, fog: '#e3f4f6', skyTop: '#1f8ef0', skyHor: '#d4f2ff', sat: 1.26, gain: '#f0fbff', tint: '#f2fcff' },
  cabin: { ...GOLD, az: 70, el: 55, sky: '#f0f6ff', ground: '#9aa8b8', hemi: 1.4, sun: '#f6fbff', sunI: 1.4, fog: '#e8f0fa', fogNear: 40, fogFar: 160, skyTop: '#9fd0f8', skyHor: '#e8f4ff', sat: 1.12, shadowExt: 12, tint: '#f4f8ff' },
  end: { ...GOLD, hemi: 1.6, sunI: 0.5, fog: '#2a5a58', fogNear: 400, fogFar: 900, skyTop: '#2a5a58', skyHor: '#2a5a58', sat: 1.05, vig: 0.22, shadowExt: 6 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- locations ----------
const LOCX = { piazza: 0, kitchen: 200, room: -200, cabin: 400, stage: 600, endcard: 800 };
const base = (S) => LOCX[S.loc];

// ---------- timeline helpers ----------
const SAM0 = [0, 0, 0];                     // Sam's home spot in the piazza
const pop = (f, a, d = 10) => M.back(ramp(f, a, a + d));

// ---------- cameras ----------
const CAMS = {
  hook1: [{ f: 0, pos: [1.8, 1.3, 7.0], look: [0, 1.25, 0], fov: 42 }, { f: 56, pos: [0.7, 1.45, 4.4], look: [0, 1.3, 0], fov: 32 }],
  hook2: [{ f: 57, pos: [0.5, 1.55, 3.3], look: [0, 1.5, 0], fov: 30 }, { f: 120, pos: [0.25, 1.62, 2.5], look: [0, 1.55, 0], fov: 26 }],
  land: [{ f: 121, pos: [-2.5, 0.9, 5], look: [-30, 38, -50], fov: 60 }, { f: 165, pos: [-1.5, 1.0, 4.4], look: [24, 40, -50], fov: 54 }],
  tap: [{ f: 166, pos: [1.7, 1.35, 4.6], look: [0, 1.2, 0], fov: 36 }, { f: 204, pos: [0.9, 1.35, 3.2], look: [0, 1.25, 0], fov: 30 }],
  mom: [{ f: 205, pos: [200.9, 1.4, 4.6], look: [200, 1.25, -1.4], fov: 38 }, { f: 262, pos: [200.4, 1.35, 3.4], look: [200, 1.3, -1.4], fov: 32 }],
  pocket: [{ f: 263, pos: [0.9, 0.7, 4.4], look: [0, 0.8, -1.5], fov: 40 }, { f: 322, pos: [0.5, 0.75, 2.2], look: [0, 0.85, 0], fov: 34 }],
  swarm1: [{ f: 323, pos: [2.4, 1.2, 4.6], look: [0, 1.4, 0], fov: 42 }, { f: 420, pos: [-2.2, 1.5, 4.4], look: [0, 1.6, 0], fov: 40, path: [[0, 1.3, 5.4]] }],
  swarm2: [{ f: 421, pos: [-1.4, 0.5, 4.2], look: [0, 3.2, -1], fov: 50 }, { f: 531, pos: [1.6, 0.7, 4.8], look: [0, 3.8, -1], fov: 48 }],
  gelato: [{ f: 532, pos: [-1.2, 1.3, 2.0], look: [-3.4, 1.2, -1.8], fov: 38 }, { f: 612, pos: [-2.2, 1.2, 0.8], look: [-3.4, 1.2, -1.8], fov: 32 }],
  cal: [{ f: 613, pos: [-200, 1.6, 4.6], look: [-200, 1.6, -4], fov: 40 }, { f: 672, pos: [-200, 0.7, 3.6], look: [-200, 0.6, -4], fov: 40 }],
  bill: [{ f: 673, pos: [-200, 1.0, 5.4], look: [-200.1, 1.1, 0], fov: 44 }, { f: 724, pos: [-200, 0.8, 5.0], look: [-200.1, 0.8, 0], fov: 44 }],
  diagram: [{ f: 725, pos: [600, 1.9, 8.2], look: [600, 1.9, 0], fov: 38 }, { f: 795, pos: [600, 1.9, 7.2], look: [600, 1.9, 0], fov: 36 }],
  ghost: [{ f: 796, pos: [-199.6, 1.3, 4.6], look: [-200.7, 1.2, -0.5], fov: 42 }, { f: 874, pos: [-199.7, 1.25, 3.4], look: [-200.5, 1.3, -0.5], fov: 36 }],
  lia1: [{ f: 875, pos: [3, 1.0, 4.6], look: [24, 38, -50], fov: 58 }, { f: 915, pos: [2, 1.1, 4.2], look: [-22, 36, -50], fov: 52 }],
  lia2: [{ f: 916, pos: [0.1, 1.3, 5.6], look: [0, 1.25, 0], fov: 34 }, { f: 954, pos: [0.05, 1.35, 4.6], look: [0, 1.3, 0], fov: 32 }],
  cabin1: [{ f: 955, pos: [402.6, 1.5, 1.6], look: [397.6, 1.35, 0], fov: 40 }, { f: 1010, pos: [401.8, 1.45, 1.2], look: [397.6, 1.35, 0], fov: 32 }],
  cabin2: [{ f: 1011, pos: [402.6, 1.5, 1.4], look: [397.7, 1.35, 0.2], fov: 36 }, { f: 1057, pos: [401.8, 1.5, 1.2], look: [397.7, 1.4, 0.2], fov: 32 }],
  norm1: [{ f: 1058, pos: [-2.2, 1.2, 4.4], look: [0, 1.3, -0.5], fov: 38 }, { f: 1100, pos: [-1.4, 1.35, 3.2], look: [0, 1.35, -0.5], fov: 32 }],
  norm2: [{ f: 1101, pos: [-1.5, 1.4, 4.6], look: [2.6, 1.5, -1.6], fov: 42 }, { f: 1168, pos: [5.2, 1.5, 4.0], look: [2.8, 1.5, -1.6], fov: 38, path: [[1.5, 1.45, 4.6]] }],
  scale: [{ f: 1169, pos: [600, 2.0, 8.0], look: [600, 1.9, 0], fov: 36 }, { f: 1250, pos: [600, 1.9, 7.2], look: [600, 1.8, 0], fov: 34 }],
  fin1: [{ f: 1251, pos: [1.5, 1.4, 4.8], look: [0.05, 1.25, 0], fov: 36 }, { f: 1329, pos: [0.6, 1.35, 4.0], look: [0.05, 1.2, 0], fov: 34 }],
  fin2: [{ f: 1330, pos: [0.6, 1.3, 4.8], look: [0.05, 1.1, 0], fov: 34 }, { f: 1349, pos: [0.5, 1.3, 4.4], look: [0.05, 1.1, 0], fov: 33 }],
  end: [{ f: 1350, pos: [800, 7.2, 27], look: [800, 7.0, -5], fov: 36 }, { f: 1380, pos: [800, 7.4, 24], look: [800, 7.2, -5], fov: 36 }],
  thumb: [{ f: 5000, pos: [0.2, 1.4, 3.6], look: [0, 1.3, 0], fov: 34 }],
};
const KICKS = [{ f: 93, a: 0.05 }, { f: 706, a: 0.05 }, { f: 1204, a: 0.05 }, { f: 1330, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0004, kicks: KICKS });
  const b = base(S); c.shadowAt = [b + (S.loc === 'piazza' ? 0 : 0), 0, S.loc === 'piazza' ? -2 : -1];
  c.flash = f >= 93 && f < 99 ? 0.7 * (1 - (f - 93) / 6) : f >= 706 && f < 712 ? 0.7 * (1 - (f - 706) / 6) : f >= 1350 && f < 1358 ? 0.85 * (1 - (f - 1350) / 8) : f >= 1204 && f < 1208 ? 0.4 * (1 - (f - 1204) / 4) : 0;
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const TGT = { hook1: [0, 1.3, 0], hook2: [0, 1.55, 0], land: [0, 39, -50], tap: [0, 1.2, 0], mom: [200, 1.2, -1.4], pocket: [0, 0.9, 0], swarm1: [0, 1.4, 0], swarm2: [0, 3.5, -1], gelato: [-3.4, 1.2, -1.8],
  cal: [-200, 1.2, -3], bill: [-200, 1.0, 0], diagram: [600, 1.9, 0], ghost: [-200, 1.2, -0.5], lia1: [0, 37, -50], lia2: [0, 1.3, 0], cabin1: [397.6, 1.35, 0], cabin2: [397.7, 1.35, 0.2], norm1: [0, 1.3, -0.5], norm2: [2.6, 1.5, -1.6],
  scale: [600, 1.9, 0], fin1: [0, 1.3, 0], fin2: [0, 1.15, 0], end: [800, 7, -5], thumb: [0, 1.4, 0] };
const CINF = { hook1: 6, hook2: 8, land: 4, tap: 7, mom: 6, pocket: 7, swarm1: 7, swarm2: 5, gelato: 8, cal: 5, bill: 6, diagram: 0, ghost: 7, lia1: 4, lia2: 7, cabin1: 7, cabin2: 8, norm1: 7, norm2: 6, scale: 0, fin1: 7, fin2: 8, end: 0, thumb: 7 };
export const dofAt = (f) => { const S = shotAt(f); return { focus: dist(camAt(f).pos, TGT[S.id]), cinf: CINF[S.id] }; };

// ---------- plane in the sky ----------
export const worldAt = (f) => {
  const S = shotAt(f); let plane = null;
  if (S.id === 'land') { const t = ramp(f, 121, 168); plane = { x: lerp(-34, 28, t), y: lerp(38, 40, t), z: -50, yaw: 0, pitch: -0.08, roll: 0.06 }; }
  if (S.id === 'lia1') { const t = ramp(f, 875, 918); plane = { x: lerp(30, -26, t), y: lerp(38, 36, t), z: -50, yaw: Math.PI, pitch: -0.06, roll: -0.05 }; }
  return { loc: S.loc, plane };
};

// ---------- card helpers ----------
const rr = (x0, y0, x1, y1, r) => { const pts = [], c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]; for (const [cx, cy, a] of c) for (let k = 0; k <= 6; k++) { const t = (a + k * 15) * Math.PI / 180; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return pts; };
const INKC = '#241726';
const txt = (p, s, x, y, size, fill = '#fff', stroke = INKC, lw = 14, font = 'Arial Black, Arial') => { const g = p.g; g.save(); g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
/** a prop card: design centre (300,500) lands at world height yc */
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });

const phoneCard = (p, o = {}) => {
  const g = p.g, mode = o.mode || 'face';
  p.poly(rr(160, 220, 440, 780, 50), o.body || '#27344d', 12);
  p.poly(rr(180, 256, 420, 744, 34), mode === 'icon' ? TEAL : mode === 'nosig' ? '#2a2f3c' : (o.screen || '#bfe4ff'), 0);
  p.ell(300, 240, 22, 6, '#10131c', 0);
  if (mode === 'face') {
    const ey = 470, lk = (o.look || 0) * 14, lid = o.sneaky ? 0.5 : 0;
    for (const x of [252, 348]) { p.ell(x, ey, 38, 46, '#ffffff', 7); p.dot(x + lk, ey + 8, 15, INKC); if (lid) { g.save(); g.fillStyle = '#27344d'; g.beginPath(); g.rect(x - 42, ey - 52, 84, 50 * lid + 6); g.fill(); g.restore(); p.stroke([[x - 40, ey - 52 + 50 * lid + 4], [x + 40, ey - 52 + 50 * lid + 4]], 7); } }
    const sm = o.sneaky ? 1 : 0.5; p.stroke([[246, 580], [274, 596 + 6 * sm], [326, 596 + 6 * sm], [354, 580 - 8 * sm]], 8);
    if (o.bubble) { p.poly(rr(196, 300, 404, 380, 30), '#ffffff', 5); txt(p, o.bubble, 300, 340, 52, INKC, null); }
  } else if (mode === 'icon') {
    g.save(); g.beginPath(); rr(200, 330, 400, 530, 36).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); if (iconImg) g.drawImage(iconImg, 200, 330, 200, 200); g.restore();
    p.poly(rr(200, 330, 400, 530, 36), null, 6); txt(p, 'eSIM', 300, 590, 62, '#ffffff', INKC, 10);
    if (o.tick) { p.ell(300, 660, 44, 44, '#2e9b52', 8); p.stroke([[278, 660], [296, 680], [326, 640]], 12, '#ffffff'); }
  } else if (mode === 'nosig') { txt(p, 'No', 300, 440, 70, '#ff6b6b', null); txt(p, 'service', 300, 510, 52, '#ff6b6b', null); }
};
const appIcon = (p, kind) => {
  const cols = { update: '#3b82f6', map: '#2fb36b', photo: '#f59e0b', mail: '#ef5b5b' }; p.ell(300, 500, 150, 150, cols[kind], 12);
  if (kind === 'update') { p.stroke([[300, 420], [300, 540]], 26, '#fff'); p.poly([[236, 520], [364, 520], [300, 600]], '#ffffff', 0); p.stroke([[230, 612], [370, 612]], 18, '#fff'); }
  if (kind === 'map') { p.poly([[256, 500], [344, 500], [300, 610]], '#e53935', 8); p.ell(300, 470, 56, 56, '#e53935', 8); p.dot(300, 470, 20, '#fff'); }
  if (kind === 'photo') { for (const [x, y, rx, ry] of [[250, 520, 50, 38], [310, 490, 60, 50], [360, 525, 46, 36]]) p.ell(x, y, rx, ry, '#ffffff', 0); p.stroke([[300, 560], [300, 470]], 14, '#f59e0b'); p.poly([[270, 480], [330, 480], [300, 440]], '#f59e0b', 0); }
  if (kind === 'mail') { p.poly(rr(230, 450, 370, 550, 10), '#ffffff', 0); p.stroke([[230, 456], [300, 510], [370, 456]], 10, '#ef5b5b'); }
};
const coinCard = (p, k = 0) => { p.ell(300, 500, 70, 70 * (0.35 + 0.65 * Math.abs(Math.cos(k * 3))), '#f2c94c', 9); p.ell(300, 500, 28, 28 * (0.35 + 0.65 * Math.abs(Math.cos(k * 3))), '#c9972a', 4); };
const bubbleCard = (p, s) => { p.poly(rr(100, 400, 500, 600, 70), '#ffffff', 10); p.poly([[210, 590], [160, 680], [290, 595]], '#ffffff', 10); txt(p, s, 300, 500, 120, INKC, null); };
const stampCard = (p) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.2); p.poly(rr(-250, -130, 250, 130, 24), 'rgba(255,245,240,.92)', 0); g.lineWidth = 22; g.strokeStyle = '#d62b2b'; g.beginPath(); rr(-250, -130, 250, 130, 24).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); g.lineWidth = 8; g.beginPath(); rr(-222, -102, 222, 102, 12).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); txt(p, '$60', 0, 6, 190, '#d62b2b', null); g.restore(); };
const receiptCard = (p, u = 1, tot = true) => { const g = p.g; if (u <= 0.02) return; const top = 110, h = 780 * u; g.save(); g.beginPath(); g.rect(0, 0, 600, top + h); g.clip();
  p.poly([[130, top], [470, top], [470, top + 780], [130, top + 780]], '#fffdf5', 9); txt(p, 'ROAMING', 300, top + 52, 50, INKC, null);
  for (let i = 0; i < 9; i++) { p.stroke([[170, top + 120 + i * 56], [300 + (i % 3) * 36, top + 120 + i * 56]], 9, '#b9b3a6'); p.stroke([[360, top + 120 + i * 56], [420, top + 120 + i * 56]], 9, '#d94a3c'); }
  if (tot) { p.poly(rr(160, top + 640, 440, top + 740, 12), '#ffe27a', 6); txt(p, '$60', 300, top + 692, 80, '#d62b2b', null); } g.restore(); };
const diagramCard = (p, ph) => { const g = p.g; p.poly(rr(60, 60, 540, 940, 24), '#fffdf5', 10); txt(p, 'THE BILL', 300, 120, 50, INKC, null);
  const row = (i, y, w, c, lab) => { p.stroke([[110, y], [110 + w, y]], 26, c); if (lab) txt(p, lab, 110 + w + 6, y, 32, INKC, null).valueOf; };
  const show = (n) => ph.rows >= n; g.save();
  p.poly(rr(90, 170, 510, 250, 14), ph.small > 0 ? '#c9f0d2' : '#fffdf5', ph.small > 0 ? 8 : 0); p.stroke([[120, 210], [150, 210]], 22, '#2e9b52'); g.font = '900 38px Arial Black, Arial'; g.fillStyle = INKC; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('"ciao"  tiny', 168, 212);
  const labs = ['updates', 'maps', 'photo backup', 'email sync', 'background', 'background', 'background']; for (let i = 0; i < 7; i++) if (show(i + 1)) { const y = 300 + i * 70, w = 300 + (i % 3) * 40 - (i === 6 ? 40 : 0); p.stroke([[110, y], [110 + w * Math.min(1, ph.rows - i), y]], 30, '#d94a3c'); if (ph.rows - i > 0.9) { g.fillStyle = '#fff'; g.font = '800 26px Arial'; g.fillText(labs[i], 128, y + 1); } }
  if (ph.total > 0) { g.globalAlpha = Math.min(1, ph.total); p.poly(rr(110, 810, 490, 910, 16), '#ffe27a', 7); txt(p, '$60', 300, 862, 80, '#d62b2b', null); g.globalAlpha = 1; } g.restore(); };
const calendarCard = (p, day) => { p.poly(rr(130, 260, 470, 740, 24), '#ffffff', 10); p.poly(rr(130, 260, 470, 360, 24), '#e53935', 10); txt(p, 'DAY', 300, 312, 56, '#ffffff', null); txt(p, String(day), 300, 540, 240, INKC, null); };
const tagCard = (p) => { p.poly([[150, 420], [420, 420], [470, 500], [420, 580], [150, 580]], '#ffffff', 9); p.dot(190, 500, 14, INKC); p.ell(300, 500, 44, 44, '#2e9b52', 8); p.stroke([[278, 500], [296, 520], [326, 478]], 12, '#ffffff'); };
const roamTag = (p) => { p.poly(rr(110, 450, 490, 550, 18), '#e53935', 10); txt(p, 'ROAMING', 300, 500, 66, '#fff', null); };
const coneCard = (p, scoops) => { p.poly([[250, 560], [350, 560], [300, 760]], '#d9a05a', 10); for (let i = 0; i < scoops; i++) p.ell(300, 540 - i * 70, 60, 58, ['#f4a8c4', '#f8d46a'][i % 2], 9); };
const scaleCard = (p, a, hit) => { const g = p.g, px = 300, py = 400, Lh = 220; p.poly([[250, 900], [350, 900], [330, 860], [270, 860]], '#8a7a6a', 8); p.poly([[286, 860], [314, 860], [314, py], [286, py]], '#b0a090', 8);
  const lx = px - Lh * Math.cos(a), ly = py - Lh * Math.sin(a), rx = px + Lh * Math.cos(a), ry = py + Lh * Math.sin(a);
  p.stroke([[lx, ly], [rx, ry]], 20, '#7a6a5a'); p.dot(px, py, 22, '#d4af37');
  const pan = (x, y) => { p.stroke([[x, y], [x - 70, y + 120]], 5); p.stroke([[x, y], [x + 70, y + 120]], 5); p.poly([[x - 90, y + 120], [x + 90, y + 120], [x + 60, y + 150], [x - 60, y + 150]], '#c0a060', 8); return [x, y + 120]; };
  const [bx, by] = pan(lx, ly), [sx, sy] = pan(rx, ry);
  g.save(); g.translate(bx, by - 10); g.rotate(-0.06 + (hit ? 0.1 : 0)); p.poly(rr(-70, -150, 70, 0, 8), '#fffdf5', 8); txt(p, '$60', 0, -75, 62, '#d62b2b', null); g.restore();
  g.save(); g.translate(sx, sy - 6); p.poly(rr(-18, -34, 18, 0, 3), '#fffdf5', 5); p.stroke([[-8, -22], [8, -22]], 4, '#2e9b52'); g.restore(); };
const gridCard = (p, k) => { for (let i = 0; i < 4; i++) { const a = k * 6.28 + i * 1.57; p.dot(300 + Math.cos(a) * 60, 500 + Math.sin(a) * 60, 14 - i * 2, '#ffffff'); } };

// ---------- actors / props ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = LIGHTS[S.light].tint, b = base(S);
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...o }, pos, { tint, ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, pos, s, { tint: '#ffffff', ...extra }));
  const sam = (o, pos, extra = {}) => P('sam', { seed: 5, ...id(5), ...o }, pos, extra);
  const lia = (o, pos, extra = {}) => P('lia', { seed: 8, ...id(8), ...o }, pos, extra);
  const phoneAt = (pos, s, o, extra = {}) => F('ph' + JSON.stringify(o), (p) => phoneCard(p, o), pos, s, extra);
  const icons = (list) => list.forEach(([kind, t0, ang]) => { const t = ramp(f, t0, t0 + 14); if (t <= 0) return; const k = (f - t0) / 30, a = ang + k * 1.2, r = 0.55 + 0.35 * M.easeOut(ramp(f, t0, t0 + 24)); F('ic' + kind + (f % 4 < 2 ? 0 : 1), (p) => appIcon(p, kind), [0.28 + Math.cos(a) * r, 0.95 + 0.9 * M.easeOut(ramp(f, t0, t0 + 24)) + Math.sin(k * 2.4 + ang) * 0.15, 0.2 + Math.sin(a) * r * 0.6], 0.42 * M.back(t), {}); });
  const coins = (n, f0, seed = 1) => { for (let i = 0; i < n; i++) { const t = ((f - f0) * 0.012 + i / n) % 1, a = i * 2.4 + seed; if (f < f0) return; F('cn' + (q(t * 6, 0)) + i, (p) => coinCard(p, i + t * 4), [Math.cos(a) * (0.6 + t * 1.2), 1.0 + t * 4.2, Math.sin(a) * 0.4 + 0.1], 0.2 * (1 - t * 0.5), { alpha: Math.min(1, (1 - t) * 3) }); } };
  const bv = (o, pos, s, extra = {}) => { const oo = { blink: blinkAt(f, 11) ? 1 : 0, bob: q(6 + 6 * Math.sin(f * 0.12), 0), tilt: q(1.5 * Math.sin(f * 0.08), 1), tail: q(8 * Math.sin(f * 0.22), 0), headTilt: q(1.5 * Math.sin(f * 0.05), 1), ...o }; if (s <= 0.01) return; out.push({ key: 'bv' + JSON.stringify(oo), draw: (p) => drawBeaver(p.g, { ...oo, iconImg }), x: pos[0], y: pos[1], z: pos[2], s, tint: '#ffffff', ...extra }); };
  const samAt = SAM0;
  switch (S.id) {
    case 'hook1': { sam({ expr: 'grin', R: 'wave', wv: f * 0.45 }, samAt); break; }
    case 'hook2': { const hit = f >= 93; sam({ expr: hit ? 'shock' : 'grin', R: hit ? 'hang' : 'wave', wv: f * 0.45 }, samAt);
      if (f >= 88) { const t = ramp(f, 88, 94); F('stamp', (p) => stampCard(p), [0.12, 1.2, 1.1], 0.5 * (2.6 - 1.6 * M.back(t)), { alpha: clamp(t * 3) }); } break; }
    case 'land': { sam({ expr: 'neutral', look: 0.2, L: 'hang', R: 'hang' }, [-2.6, 0, -1.0], { s: 0.9 }); break; }
    case 'tap': { const tap = ramp(f, 168, 180); sam({ expr: f < 196 ? 'grin' : 'relief_open', R: 'belly', L: 'hang' }, samAt);
      phoneAt([0.3, 1.0, 0.12], 0.34, { mode: 'face', sneaky: false });
      if (f >= 197) F('bub1', (p) => bubbleCard(p, 'ciao!'), [-0.15 + (f - 197) * 0.02, 1.72 + (f - 197) * 0.02, 0.3], 0.36 * pop(f, 197, 8), {}); break; }
    case 'mom': { const hit = ramp(f, 218, 228); P('mom', { seed: 4, ...id(4), expr: f < 222 ? 'neutral' : 'joy', R: f < 224 ? 'hang' : 'wave', wv: f * 0.4 }, [b, 0, -1.4]);
      phoneAt([b - 0.45, 1.05, -1.3], 0.3, { mode: 'face', bubble: f >= 222 ? 'ciao!' : '', look: 0 });
      const t = ramp(f, 205, 222); if (t < 1) F('bubfly', (p) => bubbleCard(p, 'ciao!'), [b + lerp(1.1, -0.45, t), lerp(2.7, 1.5, M.easeIn(t)) + 0.5 * Math.sin(t * 3.14), lerp(0.5, -1.2, t)], 0.4, {});
      if (f >= 232) F('ht' + q(((f - 232) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 232) / 30) % 1), [b + 0.5, 2.4, -1.4], 0.4, {}); break; }
    case 'pocket': { const t = ramp(f, 263, 322), z = lerp(-3.5, 1.0, M.smooth(t)); const look = clamp(Math.sin(f * 0.2)); sam({ expr: 'smile', step: q((f * 0.045) % 1, 2), look: 0.2 }, [0, 0, z]);
      phoneAt([0.24, 0.92 * (1 + 0.0), z + 0.06], 0.34, { mode: 'face', sneaky: f > 285, look }); break; }
    case 'swarm1': { sam({ expr: 'smile' }, samAt); phoneAt([0.24, 0.95, 0.1], 0.34, { mode: 'face', sneaky: true, look: clamp(Math.sin(f * 0.15)) });
      icons([['update', 325, 0.4], ['map', 346, 1.6], ['photo', 363, 2.8], ['mail', 395, 4.2]]); coins(6, 330, 1); break; }
    case 'swarm2': { sam({ expr: 'smile' }, samAt); phoneAt([0.24, 0.95, 0.1], 0.34, { mode: 'face', sneaky: true, look: clamp(Math.sin(f * 0.15)) });
      icons([['update', 325, 0.4], ['map', 346, 1.6], ['photo', 363, 2.8], ['mail', 395, 4.2], ['update', 421, 5.4], ['map', 447, 0.9], ['photo', 470, 2.1], ['mail', 488, 3.3]]); coins(14, 421, 2);
      if (f >= 447) F('roam', (p) => roamTag(p), [0.7, 1.3, 0.3], 0.35 * pop(f, 447, 10), {}); break; }
    case 'gelato': { const drop = ramp(f, 588, 610), eat = f < 585; sam({ expr: f < 575 ? 'relief_open' : 'dazed', R: 'belly', L: 'hang', ...(eat ? {} : {}) }, [-3.4, 0, -1.8]);
      F('cone' + (drop > 0 ? 1 : 2), (p) => coneCard(p, drop > 0 ? 1 : 2), [-3.05, 1.2, -1.7], 0.3, {});
      if (drop > 0) F('scoop', (p) => p.ell(300, 500, 60, 58, '#f4a8c4', 9), [-3.05, lerp(1.45, 0.1, M.easeIn(drop)), -1.7], 0.3, {});
      phoneAt([-3.0, 0.9, -1.6], 0.3, { mode: 'face', sneaky: true, look: clamp(Math.sin(f * 0.15)) });
      icons([['update', 532, 0.4], ['map', 540, 1.6], ['photo', 548, 2.8], ['mail', 556, 4.2]].map(([k, t, a]) => [k, t, a])); coins(8, 532, 3); break; }
    case 'cal': { const day = 1 + Math.min(6, Math.floor((f - 613) / 8)); F('cal' + day, (p) => calendarCard(p, day), [b, 1.9, -2.2], 0.9 * (f % 8 < 3 ? 1.04 : 1), {});
      if (f >= 650) { const t = ramp(f, 650, 672); F('env', (p) => T.fxEnvelope(p), [b + 0.1, 0.35 + 0.1 * Math.abs(Math.sin(t * 9)), -4.4 + 3.2 * t], 0.5, { blob: false }); } break; }
    case 'bill': { const u = ramp(f, 673, 700), hit = f >= 706, down = M.back(ramp(f, 707, 724));
      sam({ expr: hit ? 'shock' : 'neutral', R: 'hang', L: 'hang' }, [b - 0.95, down * 0.22, -0.5], { roll: down * -(Math.PI / 2) * 0.95 });
      F('rc' + q(u, 2), (p) => receiptCard(p, u, u > 0.95), [b - 0.2, 1.75, -0.2], 0.7, {});
      if (f >= 700) { const t = ramp(f, 700, 706); F('stamp2', (p) => stampCard(p), [b - 0.2, 1.5, 0.8], 0.3 * (2.4 - 1.4 * M.back(t)), { alpha: clamp(t * 3) }); } break; }
    case 'diagram': { const ph = { small: f >= 725 && f < 750 ? 1 : 0, rows: f < 750 ? 0 : ramp(f, 750, 790) * 7, total: ramp(f, 785, 795) };
      F('dg' + [ph.small, q(ph.rows, 1), q(ph.total, 1)].join('|'), (p) => diagramCard(p, ph), [b, 1.9, 0], 1.5, {}); break; }
    case 'ghost': { const k = ramp(f, 796, 874); sam({ expr: 'pained', R: 'hang', L: 'cross' }, [b - 0.2, 0, -0.5]);
      F('rc2', (p) => receiptCard(p, 1, true), [b + 0.7, 0.8, 0.4], 0.45, {});
      const gx = lerp(b - 2.6, b - 1.0, M.smooth(k)); phoneAt([gx, 0.95 + 0.06 * Math.sin(f * 0.2), -1.4], 0.4, { mode: 'face', sneaky: true, look: 1 }, { alpha: 0.9 });
      if (f >= 835) F('ghp' + (f % 6 < 3 ? 0 : 1), (p) => appIcon(p, f % 12 < 6 ? 'mail' : 'photo'), [gx + 0.5, 1.5 + 0.08 * Math.sin(f * 0.3), -1.3], 0.25, {});
      break; }
    case 'lia1': { sam({ expr: 'pained' }, [-6, 0, -1], { s: 0.75, alpha: 0 }); lia({ expr: 'smile' }, [2.5, 0, -2.0], { s: 0.95 }); break; }
    case 'lia2': { lia({ expr: 'grin', R: 'belly', L: 'hang' }, [0.42, 0, 0]); sam({ expr: 'pained', R: 'belly', L: 'hang' }, [-0.42, 0, 0]);
      const t = pop(f, 928, 12); phoneAt([0.7, 1.0, 0.12], 0.32 * t, { mode: 'face' }); phoneAt([-0.14, 1.0, 0.12], 0.32 * t, { mode: 'face', sneaky: true }); break; }
    case 'cabin1': { lia({ expr: 'smile', R: 'belly', L: 'hang' }, [b - 2.0, 0.62, 0], { s: 0.9 });
      phoneAt([b - 1.7, 1.05, 0.05], 0.3, { mode: f >= 962 ? 'icon' : 'face', tick: false });
      if (f >= 962) F('spk' + q(((f - 962) / 36) % 1, 1), (p) => T.fxSparkle(p, ((f - 962) / 36) % 1), [b - 1.7, 1.35, 0.1], 0.7, {});
      if (f >= 962) bv({ pose: 'wave', expr: 'happy', wv: f * 0.35 }, [b - 1.2, 0.95, 0.6], 0.42 * pop(f, 962, 14), { blob: false }); break; }
    case 'cabin2': { lia({ expr: 'relief_open', R: 'belly' }, [b - 2.0, 0.62, 0], { s: 0.9 }); phoneAt([b - 1.7, 1.05, 0.05], 0.3, { mode: 'icon', tick: f >= 1030 });
      if (f >= 1030) F('tk', (p) => T.fxSparkle(p, ((f - 1030) / 40) % 1), [b - 1.7, 1.35, 0.1], 0.6, {});
      bv({ pose: 'thumb', expr: f >= 1030 ? 'wink' : 'happy' }, [b - 1.2, 0.95, 0.6], 0.42, { blob: false }); break; }
    case 'norm1': { lia({ expr: 'smile', R: 'belly' }, SAM0); phoneAt([0.3, 1.0, 0.12], 0.34, { mode: 'icon' });
      const t = pop(f, 1062, 10); F('b2', (p) => bubbleCard(p, 'hi mom!'), [0.15, 2.0, 0.2], 0.45 * t, {}); coins(1, 2000, 5); break; }
    case 'norm2': { lia({ expr: 'grin', R: 'point' }, [2.6, 0, -1.6]); const t = pop(f, 1110, 10); F('pin', (p) => appIcon(p, 'map'), [1.7, 2.2, -1.6], 0.4 * t, {});
      if (f >= 1130) F('tag' + (f % 2), (p) => tagCard(p), [3.7, 1.7, -1.4], 0.45 * pop(f, 1130, 10), {});
      if (f >= 1148 && f < 1156) F('flash', (p) => T.fxBurst(p, ramp(f, 1148, 1156), '#ffffff', 10, 40, 220), [2.6, 1.7, -1.3], 0.8, {});
      if (f >= 1126) bv({ pose: 'point', expr: 'happy' }, [3.1, 0, -0.7], 0.7 * pop(f, 1126, 12)); break; }
    case 'scale': { const crash = f < 1200 ? 0 : M.back(ramp(f, 1200, 1216)); const a = f < 1200 ? 0.02 * Math.sin(f * 0.1) : -0.36 * crash; F('sc' + q(a, 2), (p) => scaleCard(p, a, crash > 0.3), [b, 1.9, 0], 1.55, {}); break; }
    case 'fin1': { sam({ expr: 'smile', R: 'belly', L: 'hang' }, [-0.35, 0, 0]); phoneAt([-0.05, 1.0, 0.12], 0.34, { mode: f >= 1262 ? 'icon' : 'face' });
      if (f >= 1275) F('bd' + q(pop(f, 1275, 12), 1), (p) => { p.poly(rr(100, 380, 500, 620, 40), TEAL, 10); txt(p, 'SiM Claire', 300, 500, 80, '#fff', INKC, 12); }, [0.2, 2.0, 0.5], 0.3 * pop(f, 1275, 12), {});
      if (f >= 1262) F('spk', (p) => T.fxSparkle(p, ((f - 1262) / 36) % 1), [-0.05, 1.3, 0.12], 1.4, {});
      if (f >= 1272) bv({ pose: 'wave', expr: 'laugh', wv: f * 0.4 }, [0.5, 0, 0.25], 0.55 * pop(f, 1272, 12)); break; }
    case 'fin2': { const t = ramp(f, 1330, 1346); sam({ expr: 'joy', R: 'belly', L: 'belly' }, [-0.35, 0, 0]); for (let i = 0; i < 6; i++) F('c' + i, (p) => coinCard(p, i + f * 0.05), [lerp(-1.3 + i * 0.4, -0.65 + (i % 3) * 0.3, M.smooth(t)), lerp(2.2, 0.75 + Math.floor(i / 3) * 0.2, M.smooth(t)), 0.3], 0.24, {});
      bv({ pose: 'thumb', expr: 'wink' }, [0.5, 0, 0.25], 0.55); break; }
    case 'end': { const t = pop(f, 1352, 16); bv({ pose: 'wave', expr: 'laugh', wv: f * 0.3 }, [800, 5.3, -5.4], 5.0 * t); break; }
    case 'thumb': { sam({ expr: 'shock', R: 'cheek', L: 'cheek' }, samAt); phoneAt([0.62, 0.95, 0.15], 0.3, { mode: 'face', sneaky: true, look: 1 }); F('thC', (p) => coinCard(p, 1), [-0.7, 1.9, 0.1], 0.3, {}); F('thC2', (p) => coinCard(p, 2), [0.8, 2.0, 0.1], 0.26, {}); F('thC3', (p) => appIcon(p, 'mail'), [-0.6, 1.2, 0.2], 0.3, {}); F('thC4', (p) => appIcon(p, 'photo'), [0.95, 1.4, 0.1], 0.3, {}); break; }
  }
  return out;
};
export const fxAt = () => [];
