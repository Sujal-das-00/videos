// "A Hundred Dollars, A Millionaire" — shot plan timed to voice.mp3 (63.24 s = 1897 frames @ 30 fps). See PLAN.md. Pure functions of the frame.
// Voice (frames): 0-109 a man hands over $100... | 120-188 teller slides a brick | 197-291 "Congratulations, sir. In Vietnam, you're a millionaire." (TELLER) | 304-338 friend squints |
// 348-426 "One million dong is about thirty-eight dollars." (FRIEND) | 435-462 man grins | 471-509 "I got two point six." (MAN) | 519-551 but it gets weirder | 561-691 Indonesia 1.8M rupiah |
// 702-774 Uzbekistan six giant notes | 784-845 Laos 2M kip | 854-913 millionaire x3 | 923-959 wallet won't close | 970-1003 "That's not real money," (FRIEND) | 1040-1066 shrugs |
// 1074-1202 "You see, a million is just a big number. What matters is what it buys." (MAN) | 1214-1300 Hanoi, a beer | 1310-1403 brewed that morning, 5-10k dong a glass | 1412-1481 a hundred glasses |
// 1491-1545 a round for the street | 1556-1620 by midnight, everyone knows his name | 1633-1661 counts what's left | 1671-1701 still a millionaire | 1712-1891 loop: hands over $100, walks home with sixty bucks.
// Screen note: the camera looks toward -z, so screen-right is +x.
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';
import { brickCard, fanCard, billCard, walletCard, phoneCard, glassCard, bigNum, tag, coinCard, bubble, xMark } from './props.js';

export const FPS = 30, TOTAL = 1897, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 109, light: 'bank', loc: 'exchange' },
  { id: 'slide', a: 110, b: 196, light: 'bank', loc: 'exchange' },
  { id: 'cong', a: 197, b: 303, light: 'bank', loc: 'exchange' },
  { id: 'squint', a: 304, b: 347, light: 'bank', loc: 'exchange' },
  { id: 'dong', a: 348, b: 434, light: 'bank', loc: 'exchange' },
  { id: 'grin', a: 435, b: 470, light: 'bank', loc: 'exchange' },
  { id: 'two6', a: 471, b: 518, light: 'bank', loc: 'exchange' },
  { id: 'weird', cut: true, a: 519, b: 560, light: 'bank', loc: 'exchange' },
  { id: 'indo', cut: true, a: 561, b: 701, light: 'bank', loc: 'exchange' },
  { id: 'uz', cut: true, a: 702, b: 783, light: 'bank', loc: 'exchange' },
  { id: 'laos', cut: true, a: 784, b: 853, light: 'bank', loc: 'exchange' },
  { id: 'mill', cut: true, a: 854, b: 922, light: 'bank', loc: 'exchange' },
  { id: 'wallet', a: 923, b: 969, light: 'bank', loc: 'exchange' },
  { id: 'notreal', a: 970, b: 1073, light: 'bank', loc: 'exchange' },
  { id: 'yousee', a: 1074, b: 1213, light: 'bank', loc: 'exchange' },
  { id: 'hanoi1', a: 1214, b: 1309, light: 'day', loc: 'hanoi' },
  { id: 'brewed', a: 1310, b: 1411, light: 'day', loc: 'hanoi' },
  { id: 'million', a: 1412, b: 1490, light: 'day', loc: 'hanoi' },
  { id: 'round', a: 1491, b: 1555, light: 'day', loc: 'hanoi' },
  { id: 'midnight', a: 1556, b: 1632, light: 'night', loc: 'hanoi' },
  { id: 'counts', a: 1633, b: 1711, light: 'night', loc: 'hanoi' },
  { id: 'end', a: 1712, b: 1896, light: 'bank', loc: 'exchange' },
  { id: 'thumb', a: 5000, b: 5000, light: 'bank', loc: 'exchange' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.man = { tunic: '#3a6fa5', skin: '#f1c9a0', hair: '#3a2a20' };
  T.OUTFITS.friend = { tunic: '#e0a030', skin: '#ecd0b6', hair: '#1e1714', moustache: '#1e1714' };
  T.OUTFITS.tellerVN = { tunic: '#f4f1ea', skin: '#e8bd94', hair: '#1e1714', apron: '#2f8f88' };
  T.OUTFITS.tellerID = { tunic: '#c9803a', skin: '#d9a67a', cap: '#222222' };
  T.OUTFITS.tellerUZ = { tunic: '#2a4a8a', skin: '#e3b88f', cap: '#1e1714', moustache: '#1e1714' };
  T.OUTFITS.tellerLA = { tunic: '#a33a4a', skin: '#d9a67a', hair: '#1e1714' };
  T.OUTFITS.seller = { tunic: '#e8e0cc', skin: '#e0b48a', cap: '#c8b060', apron: '#7a1f2b', moustache: '#2a2018', stout: true };
  T.OUTFITS.local1 = { tunic: '#4a8a6a', skin: '#e3b88f', cap: '#d8c070' };
  T.OUTFITS.local2 = { tunic: '#c0604a', skin: '#e8bd94', hair: '#2b211c' };
  T.OUTFITS.local3 = { tunic: '#6a6a9a', skin: '#d9a67a', cap: '#222222', moustache: '#2a2018' };
};

// ---------- light ----------
const BASE = { az: 40, el: 50, sky: '#f4faff', ground: '#cfe0d8', hemi: 1.5, sun: '#fff6e0', sunI: 1.9, fog: '#eef6f4', fogNear: 40, fogFar: 160, skyTop: '#cfe9f0', skyHor: '#f4faff', sat: 1.1, vig: 0.22, shadowExt: 12, tint: '#fbfffd', ink: 0 };
export const LIGHTS = {
  bank: BASE,
  day: { ...BASE, az: 60, el: 46, sky: '#fff3d8', ground: '#c9b07a', hemi: 1.4, sun: '#ffeec8', sunI: 2.3, fog: '#f3e4c8', fogNear: 50, fogFar: 260, skyTop: '#4f98e0', skyHor: '#f6e6c4', sat: 1.2, tint: '#fff8ea', shadowExt: 22 },
  night: { ...BASE, az: 200, el: 8, sky: '#4a5688', ground: '#3a3a58', hemi: 0.8, sun: '#8a98d8', sunI: 0.7, fog: '#2a3258', fogNear: 18, fogFar: 160, skyTop: '#141c40', skyHor: '#3a4478', sat: 1.0, vig: 0.5, tint: '#c8d0f0', shadowExt: 14 },
};
const hexv = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, t) => '#' + hexv(a).map((v, i) => Math.round(lerp(v, hexv(b)[i], t)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, t) => { const o = { ...A }; for (const k of Object.keys(B)) { if (typeof A[k] === 'number' && typeof B[k] === 'number') o[k] = lerp(A[k], B[k], t); else if (typeof A[k] === 'string' && typeof B[k] === 'string' && A[k][0] === '#' && B[k][0] === '#') o[k] = mixHex(A[k], B[k], t); else if (t > 0.5) o[k] = B[k]; } return o; };
export const lightFor = (S, f) => {
  if (S.id === 'round') return mixL(LIGHTS.day, LIGHTS.night, M.smooth(ramp(f, 1500, 1555)) * 0.7);
  if (S.id === 'midnight') return mixL(mixL(LIGHTS.day, LIGHTS.night, 0.7), LIGHTS.night, M.smooth(ramp(f, 1556, 1580)));
  return { ...LIGHTS[S.light] };
};
const tintOf = (S, f) => lightFor(S, f).tint;

// ---------- helpers ----------
const LOCX = { exchange: 0, hanoi: 200 };
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);

// ---------- cameras (exchange: man x=-0.7 z=-1.6, friend x=0.9 z=-1.5, teller behind the counter x=0.3 z=-4.1; hanoi: stools around z=-3..-5) ----------
const CAMS = {
  hook: [K(0, 'exchange', [-1.4, 1.3, 1.6], [0.0, 1.1, -3.2], 42), K(60, 'exchange', [-0.8, 1.2, 0.8], [0.0, 1.0, -3.0], 36), K(109, 'exchange', [0.2, 1.3, 1.4], [-0.3, 1.2, -2.2], 40)],
  slide: [K(110, 'exchange', [0.5, 1.2, 0.2], [0.0, 1.0, -2.8], 30), K(165, 'exchange', [-0.3, 1.15, -0.2], [-0.4, 1.0, -2.7], 24), K(196, 'exchange', [-0.4, 1.3, 0.6], [-0.5, 1.2, -1.8], 32)],
  cong: [K(197, 'exchange', [0.2, 1.4, 0.0], [0.3, 1.3, -4.0], 30), K(291, 'exchange', [0.0, 1.35, -0.6], [0.3, 1.3, -4.0], 26), K(303, 'exchange', [-0.2, 1.3, 0.6], [-0.4, 1.2, -1.8], 32)],
  squint: [K(304, 'exchange', [1.4, 1.3, 0.4], [0.9, 1.25, -1.6], 28), K(347, 'exchange', [1.2, 1.3, -0.2], [0.9, 1.25, -1.6], 24)],
  dong: [K(348, 'exchange', [0.1, 1.3, 1.0], [0.4, 1.2, -1.6], 38), K(426, 'exchange', [0.4, 1.3, 0.4], [0.9, 1.25, -1.6], 30), K(434, 'exchange', [-0.2, 1.3, 0.5], [-0.5, 1.2, -1.6], 30)],
  grin: [K(435, 'exchange', [-0.2, 1.3, 0.0], [-0.7, 1.25, -1.6], 28), K(470, 'exchange', [-0.4, 1.3, -0.3], [-0.7, 1.28, -1.6], 24)],
  two6: [K(471, 'exchange', [-0.4, 1.35, 0.4], [-0.7, 1.3, -1.6], 32), K(518, 'exchange', [-0.5, 1.3, -0.2], [-0.7, 1.35, -1.6], 26)],
  weird: [K(519, 'exchange', [-1.0, 1.3, 0.6], [-0.6, 1.3, -2.0], 34, { roll: -3 }), K(545, 'exchange', [-0.4, 1.3, 0.0], [-0.6, 1.3, -2.0], 26, { roll: 4 }), K(560, 'exchange', [0.0, 1.4, 1.0], [0.1, 1.2, -3.0], 40, { roll: 0 })],
  indo: [K(561, 'exchange', [-0.6, 1.2, 1.2], [0.2, 1.1, -3.0], 36), K(640, 'exchange', [0.0, 1.1, 0.2], [0.2, 1.0, -2.8], 26), K(701, 'exchange', [-0.5, 1.3, 0.8], [-0.4, 1.25, -1.8], 32)],
  uz: [K(702, 'exchange', [0.6, 1.2, 1.2], [0.2, 1.1, -3.0], 36), K(774, 'exchange', [-0.2, 1.2, 0.2], [-0.3, 1.15, -2.0], 28), K(783, 'exchange', [-0.2, 1.3, 0.2], [-0.5, 1.2, -1.8], 28)],
  laos: [K(784, 'exchange', [-0.4, 1.3, 1.2], [0.1, 1.2, -3.0], 36), K(853, 'exchange', [-0.4, 1.3, 0.2], [-0.5, 1.3, -1.8], 28)],
  mill: [K(854, 'exchange', [-1.0, 1.2, 0.4], [-0.6, 1.3, -1.8], 34), K(880, 'exchange', [0.2, 1.3, 0.4], [-0.6, 1.3, -1.8], 28), K(901, 'exchange', [-1.1, 1.0, 0.2], [-0.6, 1.4, -1.8], 32), K(922, 'exchange', [-0.4, 1.3, 0.6], [-0.6, 1.3, -1.8], 26)],
  wallet: [K(923, 'exchange', [-0.3, 1.1, 0.8], [-0.6, 1.0, -1.8], 34), K(969, 'exchange', [-0.4, 1.2, 0.2], [-0.5, 1.0, -1.8], 28)],
  notreal: [K(970, 'exchange', [1.0, 1.3, 0.6], [0.9, 1.25, -1.6], 28), K(1030, 'exchange', [0.2, 1.3, 1.4], [0.1, 1.2, -1.6], 40), K(1073, 'exchange', [-0.4, 1.3, 0.6], [-0.7, 1.25, -1.6], 28)],
  yousee: [K(1074, 'exchange', [-0.4, 1.35, 0.6], [-0.7, 1.3, -1.6], 30), K(1140, 'exchange', [-0.2, 1.4, 1.2], [-0.2, 1.4, -1.6], 36), K(1213, 'exchange', [-0.1, 1.35, 0.4], [-0.4, 1.3, -1.6], 26)],
  hanoi1: [K(1214, 'hanoi', [-1.6, 1.2, 1.4], [0.6, 1.2, -4.0], 46), K(1309, 'hanoi', [-0.4, 1.2, 0.0], [0.5, 1.15, -4.0], 38)],
  brewed: [K(1310, 'hanoi', [1.0, 1.3, -2.4], [2.0, 1.2, -7.4], 34), K(1360, 'hanoi', [1.4, 1.2, -4.0], [2.1, 1.1, -7.4], 26), K(1411, 'hanoi', [0.8, 1.3, -1.6], [0.4, 1.1, -3.6], 32)],
  million: [K(1412, 'hanoi', [0.3, 1.4, -0.4], [0.4, 1.0, -3.4], 36), K(1490, 'hanoi', [0.0, 1.6, 0.4], [0.4, 1.1, -3.4], 40)],
  round: [K(1491, 'hanoi', [-1.4, 1.2, 0.4], [0.6, 1.3, -4.2], 42), K(1555, 'hanoi', [0.2, 1.6, 2.4], [0.8, 1.3, -4.4], 52)],
  midnight: [K(1556, 'hanoi', [-0.6, 1.1, 0.8], [0.6, 1.3, -4.2], 46), K(1632, 'hanoi', [0.6, 1.3, 0.2], [0.4, 1.3, -4.2], 34)],
  counts: [K(1633, 'hanoi', [0.2, 1.1, -0.9], [0.3, 0.9, -3.4], 28), K(1700, 'hanoi', [0.1, 1.2, -0.4], [0.3, 1.0, -3.4], 24), K(1711, 'hanoi', [0.1, 1.2, 0.2], [0.3, 1.2, -3.4], 28)],
  end: [K(1712, 'exchange', [-1.4, 1.3, 1.6], [0.0, 1.1, -3.2], 42), K(1780, 'exchange', [-0.4, 1.3, 1.0], [-0.2, 1.1, -2.2], 34), K(1820, 'exchange', [1.0, 1.3, 2.4], [3.0, 1.3, -1.6], 42), K(1896, 'exchange', [1.8, 1.5, 4.2], [4.6, 1.5, -1.6], 48)],
  thumb: [K(5000, 'exchange', [-0.7, 1.25, 0.9], [-0.55, 1.2, -1.8], 36)],
};
const FOVT = Object.fromEntries(['hook','slide','cong','squint','dong','grin','two6','weird','indo','uz','laos','mill','wallet','notreal','yousee','brewed','million','counts'].map((k) => [k, 46]).concat([['hanoi1', 52], ['round', 52], ['midnight', 52], ['end', 50]]));
const KEYFOV = Object.fromEntries(Object.entries(CAMS).map(([k, ks]) => [k, ks.reduce((a, c) => a + c.fov, 0) / ks.length]));
const ZOOM = { hook: 2.32, slide: 2.86, cong: 2.66, squint: 3.65, dong: 3.06, grin: 4.09, two6: 3.63, weird: 3.55, indo: 3.22, uz: 3.69, laos: 3.57, mill: 2.75, wallet: 3.01, notreal: 1.9, yousee: 1.86, hanoi1: 2.56, brewed: 3.58, million: 1.74, round: 1.48, midnight: 2.39, counts: 2.43, end: 2.48, thumb: 1.35 };
const KICKS = [[291, 0.04], [854, 0.05], [880, 0.05], [901, 0.05], [923, 0.04], [1412, 0.03]].map(([f, a]) => ({ f, a }));
const rawCam = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  if (FOVT[S.id]) c.fov *= FOVT[S.id] / KEYFOV[S.id]; // wider lens + longer distance: the set carries the picture
  const z = ZOOM[S.id] ?? 1.95; c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * z);
  c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = Math.max(fl(519, 4, 0.3), fl(561, 4, 0.35), fl(702, 4, 0.35), fl(784, 4, 0.35), fl(854, 3, 0.2), fl(880, 3, 0.2), fl(901, 3, 0.2), fl(1214, 5, 0.3), fl(1712, 4, 0.2));
  return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
export const camAt = (f) => { const S = shotAt(f); return glideFrom(rawCam, f, S, prevShot(S)); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// lens blur only on the intimate medium shots (reference: ~1/3 of frames, 8-14 px at 1080); wides and group shots stay sharp
const BLUR = { squint: 11, grin: 11, two6: 11, yousee: 10, wallet: 10, dong: 8, counts: 10 };
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: BLUR[S.id] ?? 0 }; };

// ---------- the world's per-frame state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  let cc = 0;
  if (f >= 561 && f < 702) cc = 1; else if (f >= 702 && f < 784) cc = 2; else if (f >= 784 && f < 854) cc = 3;
  else if (f >= 854 && f < 923) cc = Math.min(3, Math.floor((f - 854) / 17)); else if (f >= 923 && f < 970) cc = 3;
  return { loc: S.loc, cc, night: S.id === 'midnight' || S.id === 'counts' || (S.id === 'round' && f > 1520) ? 1 : 0 };
};

// ---------- cards ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintOf(S, f), b = LOCX[S.loc];
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), ...o }, [b + pos[0], pos[1], pos[2]], { tint, ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const walkPh = (a) => q(((f - a) * 0.05) % 1, 2);
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  const COUNTER = 0.95, MX = -0.7, MZ = -1.6, FRX = 0.9, FRZ = -1.5, TX = 0.3, TZ = -4.1;
  const tellerOf = ['tellerVN', 'tellerID', 'tellerUZ', 'tellerLA'][worldAt(f).cc];
  const CURS = ['vn', 'id', 'uz', 'la'];
  let hasT = false, hasM = false, hasF = false;
  const teller = (o) => { hasT = true; P(tellerOf, { seed: 8, ...o }, [TX, 0, TZ], { s: 1.02 }); };
  const man = (o, pos = [MX, 0, MZ], ex = {}) => { hasM = true; P('man', { seed: 5, ...o }, pos, ex); };
  const friend = (o, pos = [FRX, 0, FRZ], ex = {}) => { hasF = true; P('friend', { seed: 7, ...o }, pos, ex); };
  switch (S.id) {
    case 'hook': {
      const fly = ramp(f, 36, 56), toMan = f >= 86;
      man({ expr: f < 80 ? 'smile' : 'grin', R: f < 36 ? 'up' : f < 86 ? 'reach' : 'lift', L: 'hip', lift: 0.3, headTilt: nod(f, 0, 3, 0.3), look: 0.4, step: toMan ? walkPh(86) : 0 }, [mv(f, 86, 109, MX, MX + 0.5), 0, MZ]);
      if (f < 36) F('bl', (p) => billCard(p), [MX + 0.5, 1.75, MZ], 0.3, {});
      else if (f < 60) F('bl', (p) => billCard(p), [lerp(MX + 0.5, 0.0, fly), lerp(1.75, COUNTER, M.easeIn(fly)), lerp(MZ, -2.7, fly)], 0.3, {});
      teller({ expr: f < 60 ? 'smile' : 'grin', R: f > 60 && f < 90 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 40, 3, 0.4) });
      if (f >= 64 && f < 86) F('br', (p) => brickCard(p, { cur: 'vn', n: Math.min(6, 1 + Math.floor((f - 64) / 3)) }), [lerp(0.2, -0.3, M.smooth(ramp(f, 70, 86))), COUNTER + 0.1, -2.8], 0.3 * pop(f, 64, 6), {});
      if (f >= 86) F('br', (p) => brickCard(p, { cur: 'vn', n: 6 }), [MX + 0.5 + 0.05, 1.3, MZ + 0.05], 0.3, {});
      spark([MX + 0.6, 1.9, MZ], 90, 0.9);
      break; }
    case 'slide': {
      const s = M.smooth(ramp(f, 124, 168));
      teller({ expr: 'smile', R: f > 130 && f < 170 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 120, 3, 0.4) });
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [lerp(0.2, -0.45, s), COUNTER + 0.1, -2.75], 0.36, {});
      man({ expr: f < 168 ? 'dazed' : 'laugh', R: 'hang', L: 'hang', look: 0.5 }, [MX, 0, MZ]);
      spark([-0.4, 1.4, -2.7], 170, 0.8);
      break; }
    case 'cong': {
      const t1 = tal(f, 197, 231, 1) || tal(f, 238, 291, 4), pt = f >= 264;
      teller({ expr: 'grin', R: f < 238 ? 'up' : pt ? 'point' : 'hip', L: 'hip', talk: t1, headTilt: nod(f, 197, 4, 0.5), look: -0.3 });
      man({ expr: f < 264 ? 'dazed' : 'relief_open', R: 'cross', L: 'cross', look: 0.5 }, [MX, 0, MZ]);
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [MX + 0.1, 1.05, MZ + 0.1], 0.3, {});
      friend({ expr: f < 280 ? 'neutral' : 'smile_closed', R: 'hip', L: 'hip', look: -0.5, alpha: 1 }, [mv(f, 230, 254, 3.0, FRX), 0, FRZ]);
      if (f >= 264 && f < 274) F('bst', (p) => T.fxBurst(p, (f - 264) / 10, '#fff3b0', 10, 40, 200), [0.2, 1.8, -3.9], 0.8, {});
      break; }
    case 'squint': {
      friend({ expr: 'squint', R: 'cheek', L: 'hip', headTilt: nod(f, 304, 3, 0.3), look: -0.6 });
      man({ expr: 'neutral', R: 'cross', L: 'cross', look: 0.6 });
      F('ph', (p) => phoneCard(p, '?'), [FRX + 0.5, 1.5, FRZ + 0.1], 0.36 * pop(f, 318, 10), {});
      break; }
    case 'dong': {
      friend({ expr: 'stubborn', R: 'point', L: 'hip', talk: tal(f, 348, 426, 2), headTilt: nod(f, 348, 4, 0.5), look: -0.6 });
      man({ expr: f < 400 ? 'dazed' : 'nervous', R: 'cross', L: 'cross', look: 0.5 });
      F('ph', (p) => phoneCard(p, '38'), [FRX + 0.15, 1.9, FRZ + 0.15], 0.4 * pop(f, 372, 8), {});
      if (f >= 385) F('sw' + q(((f - 385) / 20) % 1, 1), (p) => T.fxSweat(p, ((f - 385) / 20) % 1), [MX + 0.35, 1.55, MZ], 0.3, {});
      break; }
    case 'grin': {
      man({ expr: 'grin', R: 'cross', L: 'hip', headTilt: nod(f, 435, 3, 0.4), tilt: q(2 * Math.sin((f - 435) * 0.3), 1), look: 0.3 });
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [MX + 0.35, 1.0, MZ + 0.1], 0.3, {});
      friend({ expr: 'stubborn', R: 'hip', L: 'hip', look: -0.5 });
      spark([MX - 0.1, 1.95, MZ], 440, 0.9);
      break; }
    case 'two6': {
      man({ expr: 'smile', R: 'up', L: 'hip', talk: tal(f, 471, 509, 6), headTilt: nod(f, 471, 4, 0.5), look: 0.3 });
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [MX + 0.55, 1.95, MZ], 0.3, {});
      F('bn', (p) => bigNum(p, '2.6M'), [MX - 0.05, 2.35, MZ], 0.45 * pop(f, 478, 8), {});
      friend({ expr: 'dazed', R: 'hip', L: 'hip', look: -0.5 });
      break; }
    case 'weird': {
      man({ expr: f < 535 ? 'dazed' : 'shock', R: 'up', L: 'hang', headTilt: q(5 * Math.sin((f - 519) * 0.4), 0), look: 0.4 }, [MX, 0, MZ]);
      F('ex', (p) => T.fxExcl(p), [MX + 0.1, 2.0, MZ], 0.38 * pop(f, 535, 8), {});
      friend({ expr: 'nervous', R: 'hip', L: 'hip', look: -0.6 });
      break; }
    case 'indo': {
      const n = Math.min(9, 1 + Math.floor(Math.max(0, f - 580) / 10));
      teller({ expr: 'grin', R: f > 590 && f < 660 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 561, 4, 0.5) });
      F('br', (p) => brickCard(p, { cur: 'id', n }), [lerp(0.2, -0.5, M.smooth(ramp(f, 590, 640))), COUNTER + 0.1 + n * 0.012, -2.75], 0.36, {});
      man({ expr: f < 600 ? 'dazed' : 'joy', R: f > 650 ? 'up' : 'hang', L: 'hang', look: 0.5, headTilt: nod(f, 600, 3, 0.5) }, [MX, 0, MZ]);
      friend({ expr: 'dazed', R: 'hip', L: 'hip', look: -0.6 }, [FRX + 0.3, 0, FRZ - 0.4], { s: 0.95 });
      if (f >= 650) F('bn', (p) => bigNum(p, '1.8M'), [MX - 0.05, 2.3, MZ], 0.42 * pop(f, 650, 8), {});
      break; }
    case 'uz': {
      const k = Math.min(6, Math.max(0, Math.floor((f - 733) / 7) + 1));
      teller({ expr: 'grin', R: 'reach', L: 'hip', headTilt: nod(f, 702, 4, 0.5) });
      if (k > 0) F('fan', (p) => fanCard(p, { cur: 'uz', k, big: 1 }), [-0.4, COUNTER + 0.35, -2.7], 0.5, {});
      man({ expr: f < 733 ? 'nervous' : 'shock', R: 'hang', L: 'hang', look: 0.5 }, [MX, 0, MZ]);
      friend({ expr: 'dazed', R: 'cheek', L: 'hip', look: -0.6 }, [FRX + 0.3, 0, FRZ - 0.4], { s: 0.95 });
      if (f >= 760) spark([-0.4, 2.1, -2.6], 760, 0.8);
      break; }
    case 'laos': {
      teller({ expr: 'grin', R: f > 800 && f < 830 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 784, 4, 0.5) });
      F('br', (p) => brickCard(p, { cur: 'la', n: 8 }), [lerp(0.2, -0.45, M.smooth(ramp(f, 800, 836))), COUNTER + 0.15, -2.75], 0.38, {});
      man({ expr: f < 820 ? 'dazed' : 'laugh', R: 'up', L: 'hang', look: 0.5, headTilt: nod(f, 800, 4, 0.5) }, [MX, 0, MZ]);
      friend({ expr: 'dazed', R: 'cheek', L: 'hip', look: -0.6 }, [FRX + 0.3, 0, FRZ - 0.4], { s: 0.95 });
      break; }
    case 'mill': {
      const m = Math.min(3, Math.floor((f - 854) / 20)), c = CURS[m];
      man({ expr: 'laugh', R: 'up', L: 'up', headTilt: nod(f, 854, 5, 0.9), step: 0 }, [MX, 0, MZ]);
      F('mc' + c, (p) => (c === 'uz' ? fanCard(p, { cur: 'uz', k: 6 }) : brickCard(p, { cur: c, n: 8 })), [MX + 0.0, 2.05 + 0.04 * Math.sin((f - 854) * 0.7), MZ], 0.42 * pop(f, 854 + m * 20, 6), {});
      spark([MX, 2.3, MZ], 854 + m * 20, 0.9);
      friend({ expr: 'dazed', R: 'hip', L: 'hip', look: -0.6 });
      break; }
    case 'wallet': {
      const open = M.smooth(ramp(f, 923, 950)), sit = f >= 940, shake = f >= 940 && f < 962 ? Math.sin(f * 1.6) * 0.05 : 0;
      F('wl', (p) => walletCard(p, { open: f < 960 ? open : 1 }), [MX + 0.7 + shake, 1.0, MZ + 0.2], 0.5, {});
      man({ expr: f < 940 ? 'dazed' : f < 962 ? 'pained' : 'relief', R: sit ? 'reach' : 'hang', L: sit ? 'reach' : 'hang', lift: 0.2, headTilt: nod(f, 940, 3, 0.9), look: 0.6 }, [MX, 0, MZ]);
      friend({ expr: f > 950 ? 'laugh' : 'dazed', R: f > 944 ? 'reach' : 'hip', L: 'hip', look: -0.7 }, [FRX - 0.1, 0, FRZ]);
      if (f >= 944) F('ex', (p) => T.fxSweat(p, ((f - 944) / 20) % 1), [MX + 0.4, 1.55, MZ], 0.3, {});
      break; }
    case 'notreal': {
      const flick = f >= 1004 && f < 1032;
      friend({ expr: 'stubborn', R: flick ? 'reach' : 'point', L: 'hip', talk: tal(f, 970, 1003, 3), headTilt: nod(f, 970, 5, 0.6), look: -0.6 });
      if (flick) F('nt', (p) => brickCard(p, { cur: 'la', n: 1 }), [lerp(FRX + 0.6, MX + 0.2, ramp(f, 1004, 1030)), 1.5 + 0.2 * Math.sin(ramp(f, 1004, 1030) * Math.PI), FRZ], 0.22, {});
      man({ expr: f < 1040 ? 'nervous' : 'smile', R: f > 1040 ? 'hip' : 'cross', L: f > 1040 ? 'hip' : 'cross', headTilt: f > 1040 ? q(8 * Math.sin(ramp(f, 1040, 1066) * Math.PI), 0) : 0, look: 0.6 });
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [MX + 0.55, 1.0, MZ + 0.1], 0.3, {});
      break; }
    case 'yousee': {
      const tp = f >= 1090 && f < 1130;
      man({ expr: f < 1140 ? 'smile' : 'grin', R: tp ? 'temple' : f > 1150 ? 'up' : 'hip', L: 'hip', talk: tal(f, 1074, 1086, 1) || tal(f, 1093, 1143, 5) || tal(f, 1153, 1202, 8), swirl: f * 0.2, headTilt: nod(f, 1074, 4, 0.5), look: 0.3 });
      F('t1', (p) => tag(p, 'BIG NUMBER', '#fff'), [MX - 0.05, 2.45, MZ], 0.5 * pop(f, 1096, 8) * (f < 1150 ? 1 : 0), {});
      F('t2', (p) => tag(p, 'WHAT IT BUYS', '#ffe27a'), [MX - 0.05, 2.45, MZ], 0.5 * pop(f, 1156, 8), {});
      friend({ expr: f < 1150 ? 'dazed' : 'smile', R: 'hip', L: 'hip', look: -0.6 });
      break; }
    case 'hanoi1': {
      const x = mv(f, 1214, 1270, -3.2, 0.1);
      man({ expr: f < 1270 ? 'smile' : 'grin', R: 'hip', L: 'hip', step: f < 1272 ? walkPh(1214) : 0, headTilt: nod(f, 1270, 3, 0.4) }, [x, 0, -3.4]);
      P('seller', { seed: 3, expr: 'smile', R: f > 1280 ? 'up' : 'hip', L: 'hip', headTilt: nod(f, 1214, 3, 0.3), look: -0.4 }, [2.0, 0, -7.2], { s: 1.0 });
      if (f >= 1286) F('bq', (p) => bubble(p, 'BEER!'), [0.1, 2.35, -3.4], 0.5 * pop(f, 1286, 8), {});
      break; }
    case 'brewed': {
      const sl = M.smooth(ramp(f, 1372, 1405));
      P('seller', { seed: 3, expr: 'smile', R: f > 1330 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 1310, 3, 0.4), look: -0.4 }, [2.0, 0, -7.2], { s: 1.0 });
      F('g', (p) => glassCard(p, { foam: 1 }), [lerp(1.7, 0.7, sl), lerp(1.2, 0.95, sl), lerp(-7.0, -3.6, sl)], 0.3, {});
      F('t1', (p) => tag(p, 'BREWED TODAY', '#fff3b0'), [1.0, 2.9, -6.8], 0.55 * pop(f, 1316, 8) * (f < 1344 ? 1 : 0), {});
      F('t2', (p) => tag(p, '5-10K DONG', '#ffe27a'), [1.0, 2.9, -6.8], 0.5 * pop(f, 1348, 8), {});
      man({ expr: 'grin', R: 'reach', L: 'hip', lift: 0.1, look: 0.4 }, [0.3, 0, -3.4]);
      break; }
    case 'million': {
      const n = Math.min(100, Math.floor(M.smooth(ramp(f, 1420, 1476)) * 100)), rows = Math.min(12, 1 + Math.floor(n / 9));
      man({ expr: f < 1440 ? 'grin' : 'laugh', R: 'up', L: 'hip', headTilt: nod(f, 1412, 4, 0.5), look: 0.3 }, [0.3, 0, -3.4]);
      for (let i = 0; i < rows; i++) F('gl' + i, (p) => glassCard(p, { foam: 1 }), [-0.9 + (i % 4) * 0.55, 0.95 + Math.floor(i / 4) * 0.34, -3.0], 0.22, { alpha: clamp((f - 1416 - i * 4) / 3) });
      F('bn', (p) => bigNum(p, String(n)), [0.3, 2.45, -3.4], 0.5 * pop(f, 1420, 8), {});
      break; }
    case 'round': {
      const pt = f >= 1500;
      man({ expr: 'laugh', R: pt ? 'point' : 'up', L: 'hip', headTilt: nod(f, 1491, 4, 0.5), look: 0.5 }, [0.3, 0, -3.4]);
      [['local1', 3, -1.8, -4.4], ['local2', 4, 1.9, -4.6], ['local3', 6, -0.6, -6.0], ['local2', 9, 2.4, -6.4]].forEach(([who, sd, x, z], i) => { const t = ramp(f, 1505 + i * 6, 1530 + i * 6);
        P(who, { seed: sd, expr: 'joy', R: 'up', L: 'up', step: t < 1 && t > 0 ? walkPh(1505) : 0, headTilt: nod(f, 1505 + i * 4, 4, 0.7) }, [lerp(x > 0 ? 6 : -6, x, M.smooth(t)), 0, z], { s: 0.96, flip: x > 0, alpha: clamp(t * 4) }); });
      for (let i = 0; i < 5; i++) { const t = ramp(f, 1500 + i * 6, 1530 + i * 6); if (t > 0 && t < 1) F('rg' + i, (p) => glassCard(p, { foam: 1 }), [lerp(0.7, -1.8 + i * 0.9, t), 1.4 + 0.5 * Math.sin(t * Math.PI), lerp(-3.2, -5.2, t)], 0.24, {}); }
      break; }
    case 'midnight': {
      man({ expr: 'joy', R: 'up', L: 'up', headTilt: nod(f, 1556, 5, 0.5), look: 0.2 }, [0.3, 0, -3.4]);
      [['local1', 3, -1.4, -3.8], ['local2', 4, 1.9, -4.2], ['local3', 6, -0.4, -5.4], ['seller', 3, 2.3, -6.0]].forEach(([who, sd, x, z], i) => { P(who, { seed: sd, expr: 'laugh', R: 'up', L: i % 2 ? 'up' : 'hip', headTilt: nod(f, 1556 + i * 3, 5, 0.6), look: -0.3 }, [x, 0, z], { s: 0.96 });
        const pp = ramp(f, 1570 + i * 12, 1580 + i * 12); if (pp > 0) F('nm' + i, (p) => bubble(p, i % 2 ? 'HEY, MILLION!' : 'MR. MILLION!'), [x, 2.45 + 0.08 * i, z], 0.34 * pop(f, 1570 + i * 12, 8), {}); });
      spark([0.3, 2.2, -3.4], 1560, 1.2);
      break; }
    case 'counts': {
      const flipX = f >= 1665;
      man({ expr: f < 1665 ? 'nervous' : 'relief_open', R: 'reach', L: 'reach', lift: 0.1, headTilt: nod(f, 1633, 3, 0.4), look: 0.4 }, [0.3, 0.0, -3.4]);
      F('br', (p) => brickCard(p, { cur: 'vn', n: f < 1665 ? 2 + Math.floor((f - 1633) / 12) % 3 : 4 }), [0.8, 1.15, -3.3], 0.3, {});
      if (f >= 1646) F('t1', (p) => tag(p, '≈ $60 LEFT', '#fff'), [0.3, 2.35, -3.4], 0.5 * pop(f, 1646, 8) * (f < 1671 ? 1 : 0), {});
      if (f >= 1671) F('t2', (p) => tag(p, 'STILL A MILLIONAIRE', '#ffe27a'), [0.3, 2.35, -3.4], 0.42 * pop(f, 1671, 8), {});
      spark([0.3, 2.0, -3.4], 1675, 1.0);
      break; }
    case 'end': {
      const fly = ramp(f, 1730, 1750), out = f >= 1790;
      man({ expr: out ? 'grin' : 'smile', R: f < 1730 ? 'up' : out ? 'lift' : 'reach', L: 'hip', lift: 0.3, step: out ? walkPh(1790) : 0, headTilt: nod(f, 1712, 3, 0.3), look: 0.4 }, [out ? mv(f, 1790, 1860, MX + 0.2, 6.2) : MX, 0, MZ]);
      if (f < 1730) F('bl', (p) => billCard(p), [MX + 0.5, 1.75, MZ], 0.3, {});
      else if (f < 1760) F('bl', (p) => billCard(p), [lerp(MX + 0.5, 0.0, fly), lerp(1.75, COUNTER, M.easeIn(fly)), lerp(MZ, -2.7, fly)], 0.3, {});
      teller({ expr: 'smile', R: f > 1750 && f < 1790 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 1730, 3, 0.4) });
      if (f >= 1760 && f < 1790) F('br', (p) => brickCard(p, { cur: 'vn', n: 6 }), [lerp(0.2, -0.3, M.smooth(ramp(f, 1762, 1786))), COUNTER + 0.1, -2.8], 0.3 * pop(f, 1760, 6), {});
      if (out) F('br', (p) => brickCard(p, { cur: 'vn', n: 3 }), [(out ? mv(f, 1790, 1860, MX + 0.2, 6.2) : MX) + 0.55, 1.35, MZ + 0.05], 0.28, {});
      if (f >= 1840) F('t1', (p) => tag(p, '≈ $60 LEFT', '#ffe27a'), [mv(f, 1790, 1860, MX + 0.2, 6.2) - 0.1, 2.5, MZ], 0.5 * pop(f, 1840, 8), {});
      friend({ expr: 'laugh', R: 'hip', L: 'hip', look: 0.6, headTilt: nod(f, 1760, 4, 0.5) }, [FRX + 0.4, 0, FRZ - 0.4], { s: 0.97 });
      if (out) spark([mv(f, 1790, 1860, MX + 0.2, 6.2), 2.1, MZ], 1800, 0.9);
      break; }
    case 'thumb': {
      man({ expr: 'joy', R: 'up', L: 'hip', look: 0.3 }, [MX, 0, MZ]);
      F('br', (p) => brickCard(p, { cur: 'vn', n: 7 }), [MX + 0.55, 1.95, MZ], 0.3, {});
      friend({ expr: 'dazed', R: 'hip', L: 'hip', look: -0.5 });
      break; }
  }
  // persistent set: everyone who is standing there stays drawn, so the camera can glide between shots without anybody popping in
  if (S.loc === 'exchange' && !['end', 'thumb'].includes(S.id)) {
    if (!hasM) man({ expr: 'dazed', R: 'hang', L: 'hang', look: 0.5 });
    if (!hasT) teller({ expr: 'smile', R: 'hip', L: 'hip', headTilt: nod(f, 40, 3, 0.4) });
    if (!hasF && f >= 254) friend({ expr: 'dazed', R: 'hip', L: 'hip', look: -0.6 });
  }
  if (S.loc === 'hanoi' && !out.some((x) => x.key.startsWith('seller'))) P('seller', { seed: 3, expr: 'smile', R: 'hip', L: 'hip', headTilt: nod(f, 1310, 3, 0.4), look: -0.4 }, [2.0, 0, -7.2], { s: 1.0 });
  return out;
};
export const fxAt = () => [];
