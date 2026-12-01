// "The Coffee You Never Drink" (Naples, caffè sospeso) — shot plan timed to voice.mp3 (58.20 s = 1746 frames @ 30 fps). See PLAN.md. Pure functions of the frame.
// Voice (frames): 0-24 In Naples | 28-93 you pay for two coffees and drink one | 104-157 the other one? you'll never see it | 175-266 order espresso, charged for two |
// 280-333 "Excuse me, I only got one cup." (TOURIST) | 346-368 he smiles | 378-414 "The other one is suspended." (BARISTA) | 426-459 but it gets weirder | 472-570 stranger walks in |
// 584-622 "Is there a sospeso today?" (STRANGER) | 635-679 barista makes him a coffee | 694-716 no receipt | 728-755 no questions | 765-786 no names | 800-827 "That one was yours," (BARISTA) |
// 834-860 the barista says | 873-941 you just paid for a man you'll never meet | 955-1064 you see, ... old working cafés | 1074-1151 good day / bad day | 1162-1195 nobody agrees when |
// 1205-1224 it faded | 1230-1269 then Naples brought it back | 1282-1332 the point was never the coffee | 1344-1400 never making anyone ask | 1415-1502 if you go, ask the barista | 1512-1549 not every café does |
// 1561-1660 so in Naples you pay for two coffees and drink one | 1672-1738 and somewhere a stranger drinks the other.   Screen note: the camera looks toward -z, screen-right is +x.
import { M, camFromKeys, glideFrom, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';
import { cupCard, saucerCard, coinCard, receiptCard, nameTag, yearCard, xMark, regDisplay, guideBook, coffeeStream, bubble } from './props.js';

export const FPS = 30, TOTAL = 1746, DECK = 0;
export const SHOTS = [
  { id: 'hook1', a: 0, b: 45, light: 'street', loc: 'street' },
  { id: 'hook2', a: 46, b: 103, light: 'warm', loc: 'cafe' },
  { id: 'gap', a: 104, b: 174, light: 'warm', loc: 'cafe' },
  { id: 'order1', cut: true, a: 175, b: 218, light: 'warm', loc: 'cafe' },
  { id: 'order2', cut: true, a: 219, b: 279, light: 'warm', loc: 'cafe' },
  { id: 'excuse', cut: true, a: 280, b: 345, light: 'warm', loc: 'cafe' },
  { id: 'smiles', cut: true, a: 346, b: 377, light: 'warm', loc: 'cafe' },
  { id: 'susp', cut: true, a: 378, b: 425, light: 'warm', loc: 'cafe' },
  { id: 'weird', a: 426, b: 471, light: 'warm', loc: 'cafe' },
  { id: 'enter', cut: true, a: 472, b: 583, light: 'warm', loc: 'cafe' },
  { id: 'ask', cut: true, a: 584, b: 634, light: 'warm', loc: 'cafe' },
  { id: 'make', a: 635, b: 693, light: 'warm', loc: 'cafe' },
  { id: 'n1', cut: true, a: 694, b: 727, light: 'warm', loc: 'cafe' },
  { id: 'n2', cut: true, a: 728, b: 764, light: 'warm', loc: 'cafe' },
  { id: 'n3', cut: true, a: 765, b: 799, light: 'warm', loc: 'cafe' },
  { id: 'yours', cut: true, a: 800, b: 872, light: 'warm', loc: 'cafe' },
  { id: 'paid', cut: true, a: 873, b: 954, light: 'glow', loc: 'cafe' },
  { id: 'fb1', cut: true, a: 955, b: 1073, light: 'sepia', loc: 'cafe' },
  { id: 'fb2', cut: true, a: 1074, b: 1161, light: 'sepia', loc: 'cafe' },
  { id: 'fb3', cut: true, a: 1162, b: 1204, light: 'sepia', loc: 'cafe' },
  { id: 'faded', cut: true, a: 1205, b: 1281, light: 'sepia', loc: 'cafe' },
  { id: 'point', cut: true, a: 1282, b: 1411, light: 'glow', loc: 'cafe' },
  { id: 'go1', a: 1412, b: 1511, light: 'street', loc: 'street' },
  { id: 'go2', cut: true, a: 1512, b: 1560, light: 'street', loc: 'street' },
  { id: 'end1', a: 1561, b: 1671, light: 'warm', loc: 'cafe' },
  { id: 'end2', cut: true, a: 1672, b: 1745, light: 'glow', loc: 'cafe' },
  { id: 'thumb', a: 5000, b: 5000, light: 'warm', loc: 'cafe' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.tourist = { tunic: '#e0583c', skin: '#f1c9a0', hair: '#5a3a22', pack: '#2a6fa5' };
  T.OUTFITS.barista = { tunic: '#f4f1ea', skin: '#e8bd94', hair: '#1e1714', apron: '#2a2f44', moustache: '#1e1714', stout: true };
  T.OUTFITS.stranger = { tunic: '#6e5a46', skin: '#e3b88f', cap: '#4a4034', moustache: '#8a8a82' };
  T.OUTFITS.nonna = { tunic: '#3c3c4a', skin: '#f0cfae', hair: '#e8e4dc', dress: '#5a4a6a' };
  T.OUTFITS.docker = { tunic: '#8a8d78', skin: '#e8bd94', cap: '#3a3a3a', moustache: '#2a2018', stout: true };
  T.OUTFITS.fisher = { tunic: '#4a6a8a', skin: '#e3b88f', cap: '#d8c070', moustache: '#4a4036' };
  T.OUTFITS.oldbar = { tunic: '#e8e0cc', skin: '#e0b48a', hair: '#cfcac0', apron: '#7a1f2b', moustache: '#cfcac0', stout: true };
  T.OUTFITS.student = { tunic: '#3f8f6a', skin: '#f1c9a0', hair: '#2b211c', pack: '#d6a62a' };
};

// ---------- light ----------
const BASE = { az: 40, el: 50, sky: '#fff6e6', ground: '#e8c898', hemi: 1.55, sun: '#fff0d8', sunI: 2.1, fog: '#fbe9c8', fogNear: 40, fogFar: 160, skyTop: '#ffd9a0', skyHor: '#ffe9c4', sat: 1.12, vig: 0.22, shadowExt: 12, tint: '#fffaf0', ink: 0 };
export const LIGHTS = {
  warm: BASE,
  glow: { ...BASE, hemi: 1.3, sunI: 1.9, sat: 1.25, vig: 0.38, tint: '#fff0d0', gain: '#fff0dc' },
  sepia: { ...BASE, sky: '#f2e4c8', ground: '#b89a6c', hemi: 1.05, sun: '#ffe2b0', sunI: 1.3, fog: '#eed9b4', sat: 0.7, vig: 0.5, gain: '#fff0d6', tint: '#f2e2c8' },
  street: { az: 50, el: 46, sky: '#c4daf2', ground: '#b09a78', hemi: 1.25, sun: '#fff1dc', sunI: 2.4, fog: '#f3e4cc', fogNear: 50, fogFar: 260, skyTop: '#3f86d8', skyHor: '#f6e8cc', sat: 1.22, vig: 0.26, shadowExt: 24, tint: '#ffffff', ink: 0 },
  grey: { ...BASE, sky: '#c8c8c4', ground: '#8a8478', hemi: 0.8, sun: '#cfd4d8', sunI: 0.6, fog: '#b8b6ae', sat: 0.4, vig: 0.62, gain: '#e8ecf0', tint: '#bfc0c0' },
};
const hexv = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, t) => '#' + hexv(a).map((v, i) => Math.round(lerp(v, hexv(b)[i], t)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, t) => { const o = { ...A }; for (const k of Object.keys(B)) { if (typeof A[k] === 'number' && typeof B[k] === 'number') o[k] = lerp(A[k], B[k], t); else if (typeof A[k] === 'string' && typeof B[k] === 'string' && A[k][0] === '#' && B[k][0] === '#') o[k] = mixHex(A[k], B[k], t); else if (t > 0.5) o[k] = B[k]; } return o; };
export const lightFor = (S, f) => {
  if (S.id === 'faded') { const d = f < 1230 ? M.smooth(ramp(f, 1205, 1228)) : 1 - M.smooth(ramp(f, 1236, 1266)); return mixL(LIGHTS.sepia, LIGHTS.grey, d); }
  if (S.id === 'fb1') return mixL(LIGHTS.warm, LIGHTS.sepia, M.smooth(ramp(f, 955, 972)));
  if (S.id === 'point') return mixL(LIGHTS.sepia, LIGHTS.glow, M.smooth(ramp(f, 1282, 1300)));
  return { ...LIGHTS[S.light] };
};
const tintOf = (S, f) => lightFor(S, f).tint;

// ---------- helpers ----------
const LOCX = { cafe: 0, street: 200 };
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));
const pop = (f, a, d = 8) => M.back(ramp(f, a, a + d));
/** lip-flap openness 0..3 while f is inside [a,b] (closed on the last frames) */
const tal = (f, a, b, seed = 0) => (f < a || f > b - 2 ? 0 : [2, 0, 3, 1, 2, 3, 0, 2, 1, 3, 2, 1][(Math.floor((f - a) / 3) + seed) % 12]);
const nod = (f, a, amp = 3, sp = 0.45) => q(amp * Math.sin((f - a) * sp), 0);

// ---------- cameras (cafe: tourist near x=-0.6 z=-1.6; barista behind the counter x=0.5 z=-4.1; counter front z=-2.6, top 0.85) ----------
const CAMS = {
  hook1: [K(0, 'street', [0.9, 1.0, -22], [0, 2.4, -44], 54), K(45, 'street', [0.4, 1.15, -33.5], [0, 1.7, -44], 38)],
  hook2: [K(46, 'cafe', [-0.9, 1.25, 1.2], [0.0, 1.0, -3.2], 40), K(103, 'cafe', [-0.3, 1.2, 0.2], [0.1, 1.0, -3.2], 32)],
  gap: [K(104, 'cafe', [-1.9, 1.0, -0.1], [-0.2, 1.1, -3.0], 36), K(157, 'cafe', [0.8, 1.35, 0.4], [0.2, 1.15, -3.2], 34), K(174, 'cafe', [1.0, 1.4, 0.6], [0.3, 1.2, -3.2], 34)],
  order1: [K(175, 'cafe', [-1.2, 1.2, 1.4], [-0.5, 1.6, -3.2], 42), K(218, 'cafe', [-0.4, 1.25, 1.2], [-0.4, 1.0, -3.2], 36)],
  order2: [K(219, 'cafe', [1.6, 1.3, 1.6], [2.0, 1.0, -3.2], 38), K(257, 'cafe', [2.1, 1.15, -0.4], [2.6, 1.05, -3.3], 30), K(279, 'cafe', [0.9, 1.25, 0.8], [0.0, 1.2, -2.9], 34)],
  excuse: [K(280, 'cafe', [-0.1, 1.3, 1.0], [-0.4, 1.2, -1.8], 36), K(333, 'cafe', [-0.1, 1.28, 0.2], [-0.45, 1.25, -1.8], 31), K(345, 'cafe', [0.1, 1.3, 0.4], [-0.2, 1.2, -2.2], 34)],
  smiles: [K(346, 'cafe', [-0.4, 1.4, -0.2], [0.5, 1.2, -4.0], 28), K(377, 'cafe', [-0.3, 1.38, -0.5], [0.5, 1.22, -4.0], 25)],
  susp: [K(378, 'cafe', [-0.5, 1.2, 0.0], [0.5, 1.3, -4.0], 32), K(395, 'cafe', [-0.3, 1.5, 0.0], [0.5, 3.4, -4.0], 40), K(425, 'cafe', [0.2, 1.4, 0.4], [0.3, 1.6, -4.0], 38)],
  weird: [K(426, 'cafe', [-0.9, 1.3, 0.2], [-0.4, 1.25, -1.8], 33), K(450, 'cafe', [-0.4, 1.3, -0.4], [-0.3, 1.25, -1.8], 28), K(471, 'cafe', [1.0, 1.3, 0.2], [4.8, 1.2, -1.0], 40, { roll: 3 })],
  enter: [K(472, 'cafe', [-2.6, 1.2, 3.0], [3.2, 1.2, -1.2], 50), K(540, 'cafe', [-1.2, 1.2, 2.6], [2.4, 1.2, -1.6], 44), K(583, 'cafe', [-0.2, 1.3, 2.4], [1.3, 1.2, -1.8], 38)],
  ask: [K(584, 'cafe', [0.7, 0.95, 0.3], [1.2, 1.15, -1.6], 30), K(622, 'cafe', [0.8, 1.0, -0.2], [1.25, 1.2, -1.6], 24), K(634, 'cafe', [0.5, 1.3, 0.5], [0.8, 1.3, -3.4], 34)],
  make: [K(635, 'cafe', [-0.4, 1.35, -0.2], [-0.8, 1.35, -3.6], 36), K(665, 'cafe', [-0.9, 1.1, -0.6], [-1.1, 1.2, -3.3], 28), K(693, 'cafe', [0.8, 1.2, 0.2], [1.0, 1.0, -2.6], 30)],
  n1: [K(694, 'cafe', [0.4, 1.05, -0.6], [0.5, 0.98, -2.7], 28), K(727, 'cafe', [0.5, 1.1, -0.9], [0.5, 1.0, -2.7], 24)],
  n2: [K(728, 'cafe', [0.0, 1.4, 1.2], [0.2, 1.3, -3.4], 38), K(764, 'cafe', [0.3, 1.35, 0.6], [0.3, 1.3, -3.4], 32)],
  n3: [K(765, 'cafe', [1.7, 1.3, 0.2], [1.1, 1.25, -1.8], 28), K(799, 'cafe', [1.5, 1.3, -0.2], [1.1, 1.25, -1.8], 25)],
  yours: [K(800, 'cafe', [0.3, 1.35, -0.2], [0.5, 1.3, -4.0], 28), K(840, 'cafe', [-0.9, 1.2, 0.8], [0.0, 1.2, -2.6], 38), K(872, 'cafe', [-0.5, 1.3, 0.4], [-0.5, 1.25, -1.6], 30)],
  paid: [K(873, 'cafe', [-0.5, 1.25, 0.5], [-0.6, 1.25, -1.6], 31), K(954, 'cafe', [-0.5, 1.28, -0.05], [-0.55, 1.3, -1.6], 24)],
  fb1: [K(955, 'cafe', [-3.0, 1.2, 0.8], [1.0, 1.2, -4.0], 50), K(1020, 'cafe', [-1.4, 1.2, 0.4], [1.0, 1.2, -3.6], 42), K(1073, 'cafe', [0.4, 1.3, 0.8], [0.8, 1.25, -3.6], 38)],
  fb2: [K(1074, 'cafe', [-0.6, 1.3, 1.0], [-0.2, 1.2, -2.8], 34), K(1161, 'cafe', [0.2, 1.3, 0.0], [0.0, 1.2, -2.8], 28)],
  fb3: [K(1162, 'cafe', [-2.0, 1.4, 1.0], [-1.2, 1.7, -2.4], 38), K(1182, 'cafe', [2.0, 1.4, 1.0], [1.2, 1.7, -2.4], 38, { ease: 'easeOut' }), K(1204, 'cafe', [0.0, 1.5, 1.5], [0.0, 1.7, -2.6], 44)],
  faded: [K(1205, 'cafe', [0.0, 1.4, 3.0], [0.0, 1.6, -4.0], 52), K(1250, 'cafe', [0.0, 1.7, 2.6], [0.0, 1.6, -4.0], 48), K(1281, 'cafe', [-1.0, 1.4, 2.0], [0.4, 1.3, -3.4], 46)],
  point: [K(1282, 'cafe', [0.3, 1.05, -0.9], [0.4, 0.98, -2.8], 24), K(1332, 'cafe', [0.4, 1.1, -0.6], [0.5, 1.0, -2.8], 22), K(1343, 'cafe', [0.3, 1.2, 0.5], [0.3, 1.25, -2.4], 30), K(1411, 'cafe', [0.5, 1.45, 3.0], [0.2, 1.3, -2.6], 44)],
  go1: [K(1412, 'street', [0.3, 1.0, -22], [0, 1.6, -44], 44), K(1511, 'street', [0.3, 1.2, -30], [0, 2.0, -44], 36)],
  go2: [K(1512, 'street', [1.4, 1.2, -34], [1.2, 1.6, -44], 36), K(1560, 'street', [1.0, 1.3, -37], [0.6, 1.8, -44], 32)],
  end1: [K(1561, 'cafe', [-0.9, 1.25, 1.2], [0.0, 1.0, -3.2], 40), K(1660, 'cafe', [-0.5, 1.3, 0.4], [0.1, 1.15, -3.0], 30), K(1671, 'cafe', [-0.5, 1.3, 0.8], [0.1, 1.2, -3.0], 34)],
  end2: [K(1672, 'cafe', [0.3, 1.3, 0.6], [0.8, 1.2, -2.4], 32), K(1745, 'cafe', [0.4, 1.9, 5.5], [0.3, 1.8, -3.0], 50)],
  thumb: [K(5000, 'cafe', [-0.4, 1.25, 0.6], [-0.2, 1.2, -2.6], 34)],
};
const FOVT = Object.fromEntries(['hook2','gap','order1','order2','excuse','smiles','susp','weird','ask','make','n1','n2','n3','yours','paid','fb2','fb3','point','end1'].map((k) => [k, 46]).concat([['enter', 52], ['faded', 52], ['fb1', 52], ['end2', 50]]));
const KEYFOV = Object.fromEntries(Object.entries(CAMS).map(([k, ks]) => [k, ks.reduce((a, c) => a + c.fov, 0) / ks.length]));
const ZOOM = { hook2: 1.92, gap: 1.84, order1: 1.46, order2: 2.13, excuse: 2.47, smiles: 1.47, susp: 1.19, weird: 3.44, enter: 1.57, ask: 3.97, make: 2.42, n1: 3.1, n2: 1.65, n3: 3.24, yours: 1.6, paid: 3.61, fb1: 1.63, fb2: 2.27, fb3: 1.92, faded: 1.52, point: 1.42, end1: 1.94, end2: 0.96, thumb: 1.4 };
const KICKS = [[266, 0.05], [800, 0.04], [1050, 0.04]].map(([f, a]) => ({ f, a }));
const rawCam = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  if (FOVT[S.id]) c.fov *= FOVT[S.id] / KEYFOV[S.id]; // wider lens + longer distance: the set carries the picture
  const z = ZOOM[S.id] ?? 1.5; if (S.loc === 'cafe') c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * z);   // wider: show the room, keep characters small like the references
  c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = Math.max(fl(955, 6, 0.6), fl(1205, 4, 0.2), fl(1230, 5, 0.3), fl(1561, 4, 0.2));
  return c;
};
const prevShot = (S) => SHOTS[SHOTS.indexOf(S) - 1];
export const camAt = (f) => { const S = shotAt(f); return glideFrom(rawCam, f, S, prevShot(S)); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// lens blur only on the intimate medium shots (reference: ~1/3 of frames, 8-14 px at 1080); wides and group shots stay sharp
const BLUR = { excuse: 11, smiles: 11, susp: 10, ask: 10, n1: 11, n3: 10, paid: 10, point: 10, make: 8 };
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: BLUR[S.id] ?? 0 }; };

// ---------- the world's per-frame state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  let tally = 3, dust = 0;
  if (f >= 800 && f < 955) tally = 4;
  if (f >= 955) tally = 0;
  if (f >= 1110 && f < 1205) tally = 1;
  if (f >= 1205 && f < 1230) { tally = 1; dust = M.smooth(ramp(f, 1205, 1228)); }
  if (f >= 1230 && f < 1282) { tally = Math.round(lerp(1, 14, ramp(f, 1240, 1275))); dust = 1 - M.smooth(ramp(f, 1236, 1266)); }
  if (f >= 1282) tally = 14;
  if (f >= 1635) tally = 15;
  const swing = f >= 395 && f < 470 ? Math.exp(-(f - 395) / 40) : (f >= 1672 ? 0.4 * Math.exp(-(f - 1672) / 50) : 0);
  return { loc: S.loc, tally, dust, swing };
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
  const stm = () => q((f * 0.02) % 1, 1);
  const cup = (k, pos, s = 0.34, o = {}) => F('cp' + k + JSON.stringify(o), (p) => cupCard(p, o), pos, s, { blob: false });
  const coin = (k, pos, s = 0.18) => F('cn' + k, (p) => coinCard(p, k), pos, s, {});
  const spark = (pos, a, s = 0.7) => { if (f >= a) F('sp' + q(((f - a) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 30) % 1), pos, s, {}); };
  const COUNTER = 0.9;     // y of the marble top for cup cards (card centre = cup body)
  const TX = -0.6, TZ = -1.6, BX = 0.5, BZ = -4.1;
  const TP = { tourist: { who: 'tourist', seed: 5 }, barista: { who: 'barista', seed: 8 }, stranger: { who: 'stranger', seed: 9 } };
  switch (S.id) {
    case 'hook1': {
      const x = mv(f, 0, 45, 0.2, 0.0), z = mv(f, 0, 45, -41.0, -38.2);
      P('tourist', { seed: 5, expr: 'grin', R: 'wave', L: 'hang', wv: f * 0.5, step: walkPh(0) }, [x, 0, z]);
      P('barista', { seed: 8, expr: 'smile', R: 'wave', L: 'hip', wv: f * 0.4 + 1 }, [-1.7, 0, -43.0], { s: 0.9 });
      break; }
    case 'hook2': {
      const t = ramp(f, 46, 66);
      P('tourist', { seed: 5, expr: f < 80 ? 'smile' : f < 90 ? 'grin' : 'relief', R: f < 62 ? 'reach' : f < 86 ? 'up' : 'reach', L: f < 86 ? 'hip' : 'lift', lift: f >= 90 ? 0.4 : 0.1, headTilt: nod(f, 46, 3), look: -0.3 }, [TX, 0, TZ]);
      P('barista', { seed: 8, expr: f < 74 ? 'smile' : 'smile_closed', R: f < 74 ? 'hang' : 'reach', L: 'hip', headTilt: nod(f, 50, 2) }, [BX, 0, BZ], { s: 1.02 });
      for (let i = 0; i < 2; i++) { const tt = ramp(f, 52 + i * 8, 62 + i * 8); if (tt > 0 && f < 100) coin(i, [lerp(TX + 0.3, TX + 0.55 + i * 0.2, tt), lerp(1.4, COUNTER, M.easeIn(tt)) + 0.2 * Math.sin(tt * Math.PI), -2.7 + 0.1 * i], 0.18); }
      if (f >= 66 && f < 90) coin(5, [TX + 0.75, 1.62, TZ], 0.16);
      if (f >= 66 && f < 90) coin(6, [TX + 0.95, 1.7, TZ], 0.16);
      if (f >= 78) cup('c1', [lerp(BX - 0.2, TX + 0.1, M.smooth(ramp(f, 76, 90))), COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      break; }
    case 'gap': {
      const who = f < 131;
      P('tourist', { seed: 5, expr: who ? 'dazed' : 'nervous', R: f < 131 ? 'hang' : 'cheek', L: 'hang', look: 0.7 * Math.sin((f - 104) * 0.18), headTilt: who ? nod(f, 104, 4, 0.3) : -4 }, [TX, 0, TZ]);
      if (f >= 108) F('qm', (p) => T.fxQuest(p), [TX + 0.15, 2.0, TZ], 0.4 * pop(f, 108, 8), {});
      P('barista', { seed: 8, expr: f < 131 ? 'smile_closed' : 'smile', R: f < 131 ? 'reach' : 'cheek', L: 'hip', headTilt: nod(f, 110, 2, 0.2), look: -0.4 }, [BX, 0, BZ], { s: 1.02 });
      cup('c1', [TX + 0.15, COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      if (f >= 140) F('sh' + q(((f - 140) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 140) / 30) % 1), [BX + 0.5, 1.7, BZ], 0.5, {});
      break; }
    case 'order1': {
      const pt = f >= 180 && f < 205;
      P('tourist', { seed: 5, expr: 'grin', R: pt ? 'point' : 'hip', L: 'hang', headTilt: nod(f, 175, 3, 0.35) }, [TX, 0, TZ]);
      P('barista', { seed: 8, expr: 'smile', R: f > 200 ? 'up' : 'hip', L: 'hip', headTilt: nod(f, 188, 4, 0.5) }, [BX - 0.6 + mv(f, 195, 212, 0, -0.9), 0, BZ], { s: 1.02 });
      if (f >= 205) F('stm' + stm(), (p) => T.fxSteam(p, ((f - 205) / 40) % 1), [-1.6, 1.4, -3.1], 0.7, { alpha: 0.9 });
      break; }
    case 'order2': {
      const reg = f >= 232, dsp = pop(f, 240, 8);
      P('barista', { seed: 8, expr: f < 262 ? 'smile_closed' : 'smile', R: reg && f < 262 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 230, 2, 0.3) }, [mv(f, 219, 238, -0.4, 2.6), 0, BZ], { s: 1.02 });
      if (f >= 240) F('rd', (p) => regDisplay(p), [3.2, 1.55, -3.4], 0.42 * dsp, {});
      P('tourist', { seed: 5, expr: f < 258 ? 'smile' : 'shock', R: 'hang', L: 'hang', look: 0.6 }, [mv(f, 219, 238, TX, 1.5), 0, -1.6]);
      cup('c1', [mv(f, 219, 238, TX + 0.1, 1.5), COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      if (f >= 262 && f < 272) F('bst', (p) => T.fxBurst(p, (f - 262) / 10, '#ffffff', 10, 40, 200), [1.6, 1.7, -1.6], 0.6, {});
      break; }
    case 'excuse': {
      const a = f >= 296 && f < 330;
      P('tourist', { seed: 5, expr: f < 292 ? 'nervous' : f < 300 ? 'stern' : 'pained', R: a ? 'point' : 'hip', L: 'hip', talk: tal(f, 280, 333, 1), headTilt: a ? nod(f, 280, 5, 0.55) : -3, tilt: q(2 * Math.sin((f - 280) * 0.3), 1), look: 0.5 }, [mv(f, 280, 333, TX, TX + 0.3), 0, TZ + 0.2]);
      cup('c1', [0.25, COUNTER + 0.14, -2.8], 0.3, { steam: -1, fill: 0 });
      P('barista', { seed: 8, expr: 'smile_closed', R: 'hip', L: 'hip', headTilt: nod(f, 280, 1, 0.2), look: -0.4 }, [BX, 0, BZ], { s: 1.02 });
      if (f >= 300) F('sw' + q(((f - 300) / 20) % 1, 1), (p) => T.fxSweat(p, ((f - 300) / 20) % 1), [TX + 0.5, 1.55, TZ], 0.3, {});
      break; }
    case 'smiles': {
      P('barista', { seed: 8, expr: f < 356 ? 'smile_closed' : 'smile', R: 'hip', L: f > 360 ? 'reach' : 'hip', headTilt: q(5 * Math.sin(ramp(f, 346, 372) * Math.PI), 0) }, [BX, 0, BZ + 0.4], { s: 1.05 });
      P('tourist', { seed: 5, expr: 'stern', R: 'hip', L: 'hip', look: 0.6 }, [TX - 0.6, 0, -2.0], { s: 1.0 });
      break; }
    case 'susp': {
      const up = f >= 384 && f < 420;
      P('barista', { seed: 8, expr: f < 392 ? 'smile' : 'smile_closed', R: up ? 'up' : 'hip', L: 'hip', talk: tal(f, 378, 414, 4), headTilt: nod(f, 378, 4, 0.5), look: up ? 0.2 : 0 }, [BX, 0, BZ], { s: 1.02 });
      P('tourist', { seed: 5, expr: f < 400 ? 'stern' : 'dazed', R: 'hip', L: 'hip', look: 0.5 }, [TX - 0.2, 0, TZ]);
      break; }
    case 'weird': {
      P('tourist', { seed: 5, expr: f < 440 ? 'laugh' : f < 456 ? 'dazed' : 'nervous', R: f < 440 ? 'hang' : 'cheek', L: 'hang', headTilt: f < 440 ? nod(f, 426, 4, 0.7) : -5, look: f > 456 ? 0.9 : 0 }, [TX, 0, TZ]);
      P('barista', { seed: 8, expr: 'smile_closed', R: 'hip', L: 'hip', look: 0.8 }, [BX, 0, BZ], { s: 1.02 });
      break; }
    case 'enter': {
      const x = mv(f, 472, 548, 6.2, 1.5), z = mv(f, 472, 548, -0.7, -1.6), wlk = f < 552;
      P('stranger', { seed: 9, expr: f < 520 ? 'dazed' : 'nervous', R: 'belly', L: 'belly', step: wlk ? walkPh(472) * 0.8 : 0, look: f < 500 ? -0.5 : 0.4, headTilt: -4 }, [x, 0, z], { s: 0.97, flip: x > 2 });
      P('tourist', { seed: 5, expr: 'dazed', R: 'cheek', L: 'hang', look: 0.9, headTilt: -3 }, [TX, 0, TZ]);
      P('barista', { seed: 8, expr: 'smile', R: 'hip', L: f > 540 ? 'reach' : 'hip', look: 0.5 }, [BX, 0, BZ], { s: 1.02 });
      if (f >= 480 && f < 492) F('bell', (p) => T.fxBurst(p, (f - 480) / 12, '#ffe27a', 8, 30, 150), [5.6, 2.8, -0.7], 0.5, {});
      break; }
    case 'ask': {
      P('stranger', { seed: 9, expr: 'nervous', R: 'belly', L: 'belly', talk: tal(f, 584, 622, 7), headTilt: q(-6 + 2 * Math.sin((f - 584) * 0.4), 0), look: -0.5 }, [1.5, 0, -1.6], { s: 0.97 });
      P('barista', { seed: 8, expr: 'smile', R: 'cheek', L: 'hip', headTilt: nod(f, 600, 3, 0.3), look: 0.4 }, [BX + 0.4, 0, BZ], { s: 1.02 });
      P('tourist', { seed: 5, expr: 'dazed', R: 'hang', L: 'hang', look: 0.9 }, [TX + 0.1, 0, TZ - 0.4], { s: 0.97 });
      break; }
    case 'make': {
      const pr = f >= 640, mx = mv(f, 635, 648, 1.0, -1.2);
      P('barista', { seed: 8, expr: f < 645 ? 'smile' : 'smile_closed', R: f >= 650 && f < 670 ? 'reach' : 'up', L: 'hip', headTilt: nod(f, 640, 3, 0.35) }, [mx, 0, BZ], { s: 1.02 });
      if (f >= 645 && f < 690) F('st2' + stm(), (p) => T.fxSteam(p, ((f - 645) / 40) % 1), [-1.1, 1.3, -3.2], 0.6, { alpha: 0.9 });
      if (f >= 650 && f < 664) F('cs', (p) => coffeeStream(p, ramp(f, 650, 656)), [-1.1, 1.1, -2.9], 0.34, {});
      const s = M.smooth(ramp(f, 666, 688));
      if (f >= 664) cup('c2', [lerp(-1.1, 1.5, s), COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      P('stranger', { seed: 9, expr: f < 676 ? 'nervous' : 'relief_open', R: 'belly', L: f > 676 ? 'reach' : 'belly', look: -0.4 }, [1.5, 0, -1.6], { s: 0.97 });
      P('tourist', { seed: 5, expr: 'dazed', R: 'hang', L: 'hang', look: 0.9 }, [TX, 0, TZ - 0.4], { s: 0.97 });
      break; }
    case 'n1': {
      const k = pop(f, 698, 8);
      P('barista', { seed: 8, expr: 'smile_closed', R: 'up', L: 'hip', headTilt: nod(f, 694, 3, 0.4) }, [BX + 0.8, 0, BZ], { s: 1.02 });
      F('rc', (p) => receiptCard(p, { x: ramp(f, 708, 718) }), [0.4, 1.15, -2.6], 0.33 * k, {});
      break; }
    case 'n2': {
      const k = pop(f, 732, 8);
      P('barista', { seed: 8, expr: 'smile', R: 'hip', L: 'hip', headTilt: q(7 * Math.sin((f - 728) * 0.3), 0), tilt: q(3 * Math.sin((f - 728) * 0.3), 1) }, [BX, 0, BZ], { s: 1.02 });
      P('stranger', { seed: 9, expr: 'smile', R: 'belly', L: 'belly', look: -0.3 }, [1.4, 0, -1.8], { s: 0.97 });
      F('qx', (p) => { T.fxQuest(p); xMark(p, ramp(f, 742, 752)); }, [BX - 0.4, 2.2, BZ], 0.45 * k, {});
      P('tourist', { seed: 5, expr: 'nervous', R: 'cheek', L: 'hang', look: 0.8 }, [TX, 0, TZ - 0.3], { s: 0.97 });
      break; }
    case 'n3': {
      const k = pop(f, 769, 8);
      P('stranger', { seed: 9, expr: 'smile', R: 'wave', L: 'belly', wv: f * 0.3, headTilt: nod(f, 765, 3, 0.4) }, [1.2, 0, -1.6], { s: 0.97 });
      F('nt', (p) => nameTag(p, { x: ramp(f, 780, 790) }), [1.1, 2.15, -1.55], 0.42 * k, {});
      cup('c2', [1.55, COUNTER + 0.14, -2.7], 0.3, { steam: Number(stm()) });
      break; }
    case 'yours': {
      const pt = f >= 806 && f < 850;
      P('barista', { seed: 8, expr: 'smile', R: pt ? 'point' : 'hip', L: 'hip', talk: tal(f, 800, 827, 3), headTilt: nod(f, 800, 5, 0.5), look: -0.5, flip: false }, [BX, 0, BZ], { s: 1.02 });
      P('tourist', { seed: 5, expr: f < 830 ? 'dazed' : 'relief_open', R: f > 830 ? 'belly' : 'hang', L: 'hang', look: 0.6, headTilt: q(-3 + 3 * Math.sin((f - 800) * 0.2), 0) }, [TX, 0, TZ]);
      P('stranger', { seed: 9, expr: f < 835 ? 'smile' : 'relief_open', R: 'belly', L: f > 835 ? 'lift' : 'belly', lift: 0.5, look: -0.6 }, [0.9, 0, -1.7], { s: 0.97 });
      cup('c2', [f > 835 ? 0.78 : 1.2, f > 835 ? 1.55 : COUNTER + 0.14, f > 835 ? -1.65 : -2.7], 0.28, { steam: Number(stm()) });
      break; }
    case 'paid': {
      const sm = f > 925;
      P('tourist', { seed: 5, expr: f < 900 ? 'shock' : sm ? 'smile' : 'relief_open', R: f > 898 ? 'belly' : 'hang', L: 'hang', look: f > 910 ? -0.7 : 0.2, headTilt: sm ? 4 : 0 }, [TX, 0, TZ]);
      P('stranger', { seed: 9, expr: 'smile', R: 'belly', L: 'lift', lift: 0.5, look: 0.5 }, [1.0, 0, -3.0], { s: 0.95 });
      cup('c2', [0.88, 1.5, -2.95], 0.26, { steam: Number(stm()) });
      if (f >= 930) F('ht' + q(((f - 930) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 930) / 30) % 1), [TX + 0.25, 1.9, TZ], 0.34, {});
      spark([TX - 0.2, 1.7, TZ - 0.1], 910, 0.8);
      break; }
    case 'fb1': {
      const wlk = (a, x0, x1, z) => ({ x: mv(f, a, a + 46, x0, x1), z });
      const w1 = wlk(960, -5.0, -1.2, -1.7), w2 = wlk(985, -6.0, -0.2, -2.0), w3 = wlk(1010, -5.5, 1.1, -1.8);
      P('docker', { seed: 4, expr: 'smile', R: 'belly', L: 'hang', step: f < 1010 ? walkPh(960) : 0 }, [w1.x, 0, w1.z], { s: 0.98 });
      P('fisher', { seed: 6, expr: 'grin', R: 'hang', L: 'belly', step: f < 1031 ? walkPh(985) : 0 }, [w2.x, 0, w2.z], { s: 0.96 });
      P('docker', { seed: 7, expr: 'neutral', R: 'belly', L: 'belly', step: f < 1056 ? walkPh(1010) : 0 }, [w3.x, 0, w3.z], { s: 1.0, flip: true });
      P('oldbar', { seed: 3, expr: 'smile', R: f > 1020 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 955, 3, 0.3) }, [0.4, 0, BZ], { s: 1.04 });
      break; }
    case 'fb2': {
      const pay = f >= 1090 && f < 1130;
      P('fisher', { seed: 6, expr: f < 1090 ? 'grin' : 'laugh', R: pay ? 'up' : 'hip', L: 'hip', headTilt: nod(f, 1080, 4, 0.5) }, [-0.8, 0, -1.7]);
      for (let i = 0; i < 3; i++) { const t = ramp(f, 1092 + i * 5, 1106 + i * 5); if (t > 0 && t < 1) coin(10 + i, [lerp(-0.4, 0.2, t), lerp(1.5, COUNTER, M.easeIn(t)) + 0.3 * Math.sin(t * Math.PI), -2.8], 0.17); }
      P('docker', { seed: 4, expr: f < 1120 ? 'pained' : 'relief_open', R: f < 1120 ? 'hip' : 'lift', L: f < 1120 ? 'hip' : 'hang', lift: 0.5, headTilt: f < 1120 ? -4 : 3, look: -0.5 }, [0.9, 0, -1.9], { s: 0.98 });
      P('oldbar', { seed: 3, expr: 'smile', R: f > 1112 ? 'reach' : 'hip', L: 'hip' }, [0.4, 0, BZ], { s: 1.04 });
      if (f >= 1118) cup('c3', [lerp(0.5, 0.95, M.smooth(ramp(f, 1118, 1136))), COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      if (f >= 1124) spark([0.9, 1.8, -1.9], 1124, 0.6);
      break; }
    case 'fb3': {
      const on = f < 1182;
      P('fisher', { seed: 6, expr: 'stubborn', R: 'point', L: 'hip', talk: tal(f, 1166, 1200, 2), headTilt: nod(f, 1162, 5, 0.6) }, [-1.2, 0, -2.0], { s: 1.0 });
      P('docker', { seed: 4, expr: 'rage', R: 'point', L: 'hip', talk: tal(f, 1168, 1202, 5), headTilt: nod(f, 1162, -5, 0.6), flip: true }, [1.3, 0, -2.0], { s: 1.0 });
      F('y1', (p) => yearCard(p, '1860?'), [-1.2, 2.45, -2.1], 0.4 * pop(f, 1166, 8), {});
      F('y2', (p) => yearCard(p, '1940?', '#e0e6d8'), [1.3, 2.45, -2.1], 0.4 * pop(f, 1180, 8), {});
      if (f >= 1190) F('qm', (p) => T.fxQuest(p), [0, 1.8, -2.2], 0.5 * pop(f, 1190, 8), {});
      break; }
    case 'faded': {
      const bye = f < 1230, ret = f >= 1232;
      P('oldbar', { seed: 3, expr: f < 1224 ? 'dazed' : 'relief_open', R: f > 1250 ? 'up' : 'hang', L: 'hip', headTilt: bye ? -4 : 3 }, [0.4, 0, BZ], { s: 1.04 });
      if (bye) { const o = (x0, x1, who, sd) => P(who, { seed: sd, expr: 'dazed', R: 'hang', L: 'hang', step: walkPh(1205) }, [mv(f, 1205, 1228, x0, x1), 0, -2.0], { alpha: clamp(1 - ramp(f, 1218, 1228)) });
        o(-1.0, -5.6, 'fisher', 6); o(0.6, 5.8, 'docker', 4); }
      if (ret) { [['student', 10, -4.2, -1.4, 1], ['fisher', 6, 4.6, 0.4, -1], ['docker', 4, -5, 1.1, 1], ['tourist', 5, 5.2, -2.6, -1], ['student', 11, -3.4, 2.2, 1]].forEach(([who, sd, x0, x1, fl], i) => { const t0 = 1234 + i * 5; const t = ramp(f, t0, t0 + 30);
        P(who, { seed: sd, expr: 'smile', R: i % 2 ? 'up' : 'hip', L: 'hip', step: t < 1 ? walkPh(t0) : 0 }, [lerp(x0, x1, M.smooth(t)), 0, -1.6 - (i % 3) * 0.45], { s: 0.96, flip: fl < 0, alpha: clamp(t * 4) }); }); }
      if (f >= 1260) spark([0.4, 2.2, -3.5], 1260, 1.2);
      break; }
    case 'point': {
      const wide = f >= 1343, k = ramp(f, 1343, 1411);
      cup('c4', [0.5, COUNTER + 0.14, -2.8], 0.34, { steam: Number(stm()), glow: wide ? 0 : 1 });
      if (!wide) spark([0.5, 1.4, -2.8], 1288, 0.8);
      P('barista', { seed: 8, expr: 'smile', R: 'reach', L: 'hip', headTilt: nod(f, 1282, 2, 0.2) }, [BX + 0.9, 0, BZ], { s: 1.02 });
      P('tourist', { seed: 5, expr: wide ? 'smile' : 'relief', R: wide && f > 1370 ? 'wave' : 'hang', L: 'hang', wv: f * 0.2, look: 0.5, headTilt: wide ? nod(f, 1343, 3, 0.2) : 0 }, [TX - 0.2, 0, -1.5]);
      if (wide) P('stranger', { seed: 9, expr: 'smile', R: f > 1370 ? 'lift' : 'belly', L: 'belly', lift: 0.3, look: -0.5 }, [TX + 1.1, 0, -1.9], { s: 0.97 });
      if (wide) spark([0.1, 2.0, -1.8], 1350, 1.0);
      break; }
    case 'go1': {
      const x = 0.15, z = mv(f, 1412, 1511, -40, -34.5);
      P('tourist', { seed: 5, expr: f < 1440 ? 'grin' : 'smile', R: f > 1438 ? 'point' : 'hang', L: 'hip', step: f < 1480 ? walkPh(1412) : 0, headTilt: nod(f, 1438, 2, 0.4) }, [x, 0, z]);
      F('gb', (p) => guideBook(p), [x - 0.5, 1.2, z + 0.05], 0.3 * pop(f, 1416, 8), {});
      if (f >= 1440) F('bb', (p) => bubble(p, 'SOSPESO?'), [x + 0.1, 2.3, z], 0.6 * pop(f, 1440, 8), {});
      break; }
    case 'go2': {
      P('tourist', { seed: 5, expr: f < 1530 ? 'nervous' : 'dazed', R: f > 1520 ? 'wave' : 'hang', L: 'hang', wv: f * 0.15, headTilt: nod(f, 1512, 4, 0.5) }, [0.9, 0, -37.0]);
      F('sg', (p) => { p.poly([[60, 400], [540, 400], [540, 600], [60, 600]], '#f2e2b8', 10); p.ell(300, 500, 90, 90, null, 0); T.fxQuest && 0; xMark(p, ramp(f, 1520, 1534)); }, [-1.4, 2.0, -37.2], 0.5 * pop(f, 1516, 8), {});
      break; }
    case 'end1': {
      const pay = f >= 1566 && f < 1600, sip = f >= 1612;
      P('tourist', { seed: 5, expr: f < 1612 ? 'smile' : 'relief', R: sip ? 'lift' : pay ? 'up' : 'hip', L: sip ? 'lift' : 'hip', lift: sip ? 0.5 : 0.1, headTilt: nod(f, 1561, 3, 0.4), look: -0.2 }, [TX, 0, TZ]);
      for (let i = 0; i < 2; i++) { const t = ramp(f, 1570 + i * 8, 1582 + i * 8); if (t > 0 && t < 1) coin(20 + i, [lerp(TX + 0.3, TX + 0.6 + i * 0.2, t), lerp(1.4, COUNTER, M.easeIn(t)) + 0.2 * Math.sin(t * Math.PI), -2.7], 0.18); }
      P('barista', { seed: 8, expr: 'smile', R: f > 1626 && f < 1650 ? 'up' : 'hip', L: 'hip', headTilt: nod(f, 1561, 2, 0.3), look: -0.3 }, [BX, 0, BZ], { s: 1.02 });
      if (f >= 1600 && !sip) cup('c5', [lerp(0.3, TX + 0.2, M.smooth(ramp(f, 1600, 1612))), COUNTER + 0.14, -2.8], 0.3, { steam: Number(stm()) });
      if (sip) cup('c5', [TX + 0.38, 1.35, TZ + 0.3], 0.26, { steam: Number(stm()) });
      if (f >= 1630) cup('gh', [0.2, 1.4, -2.2], 0.3 * pop(f, 1630, 10), { steam: Number(stm()), glow: 1 });
      break; }
    case 'end2': {
      const arr = ramp(f, 1676, 1706), x = lerp(5.4, 1.0, M.smooth(arr));
      P('nonna', { seed: 12, expr: f < 1710 ? 'dazed' : 'relief_open', R: f > 1712 ? 'lift' : 'belly', L: 'belly', lift: 0.5, step: arr < 1 ? walkPh(1676) * 0.8 : 0, flip: x > 2, look: -0.3 }, [x, 0, -1.7], { s: 0.92 });
      P('barista', { seed: 8, expr: 'smile', R: f > 1700 ? 'reach' : 'hip', L: 'hip', headTilt: nod(f, 1676, 2, 0.3) }, [BX + 0.4, 0, BZ], { s: 1.02 });
      P('tourist', { seed: 5, expr: 'smile', R: 'wave', L: 'hang', wv: f * 0.2, look: 0.6 }, [TX - 0.9, 0, TZ - 0.6], { s: 0.9 });
      if (f >= 1704) cup('c6', [lerp(0.4, 1.1, M.smooth(ramp(f, 1704, 1720))), f < 1720 ? COUNTER + 0.14 : 1.45, f < 1720 ? -2.8 : -1.55], 0.3, { steam: Number(stm()), glow: f < 1720 ? 1 : 0 });
      spark([1.0, 1.9, -1.7], 1710, 1.0);
      break; }
    case 'thumb': {
      P('tourist', { seed: 5, expr: 'dazed', R: 'cheek', L: 'hang', look: 0.5 }, [TX, 0, TZ]);
      P('barista', { seed: 8, expr: 'smile', R: 'up', L: 'hip' }, [BX, 0, BZ], { s: 1.02 });
      cup('c1', [0.1, COUNTER + 0.14, -2.8], 0.3, { steam: 0.3 });
      break; }
  }
  return out;
};
export const fxAt = () => [];
