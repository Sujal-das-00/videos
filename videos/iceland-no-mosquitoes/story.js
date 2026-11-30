// "Iceland: the country with no mosquitoes" — shot plan timed to voice.mp3 (71.63 s = 2149 frames @ 30 fps). See PLAN.md. Pure function of the frame number.
// Word frames: Iceland 0 | Zero 88 mosquitoes 103 Ever 139 | Then 162 one man 171-180 ruined 189 | With wine 227-239 | Antarctica 266 none 298 | but 318 excuse 363 | freezer 399 |
// lakes 458 marshes 473 summer 489 all night 512-520 | A mosquito buffet 537-562 | And still 588 nothing 620 | Why 648 | Nobody really knows 671-699 | scientists 720 weather 746 |
// freezes 801 thaws 822 freezes 832 thaws 853 | egg 897 wakes 902 | excited 932 | frozen 982 again 1000 | Rude 1023 | water 1078 | tastes 1119 weird 1132 |
// far 1203 everywhere 1214 | looked 1261 ocean 1280 went 1294 nope 1304 | proof 1357 | aren't talking 1391-1401 | October 1444 2025 1473 | ropes 1540 garden 1562 |
// moths 1595 Moths! 1616 | catches 1665 three 1679 mosquitoes 1686 | first 1721 history 1753 | How 1785 there 1807 | cargo 1843 shipment 1854 | mailed 1878 themselves 1891 |
// So that's it 1923-1936 | whole country 1958-1968 | safe 1984 recorded 2029 | defeated 2059 meet 2126 moth 2139.
// Screen note: the camera looks toward -z in every location, so screen-right is +x.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';

export const FPS = 30, TOTAL = 2149, DECK = 0;
export const SHOTS = [
  { id: 'trophy', a: 0, b: 85, light: 'day', loc: 'iceland' },
  { id: 'zero', a: 86, b: 160, light: 'studio', loc: 'stage' },
  { id: 'sil', a: 161, b: 224, light: 'dusk', loc: 'iceland' },
  { id: 'wine', a: 225, b: 264, light: 'dusk', loc: 'iceland' },
  { id: 'ant1', a: 265, b: 317, light: 'ice', loc: 'ice' },
  { id: 'ant2', a: 318, b: 384, light: 'ice', loc: 'ice' },
  { id: 'fridge', a: 385, b: 426, light: 'ice', loc: 'ice' },
  { id: 'lakes', a: 427, b: 536, light: 'midnight', loc: 'iceland' },
  { id: 'buf1', a: 537, b: 587, light: 'buffet', loc: 'buffet' },
  { id: 'buf2', a: 588, b: 647, light: 'buffet', loc: 'buffet' },
  { id: 'why', a: 648, b: 670, light: 'studio', loc: 'stage' },
  { id: 'know', a: 671, b: 713, light: 'studio', loc: 'stage' },
  { id: 'weather', a: 714, b: 769, light: 'studio', loc: 'stage' },
  { id: 'dial', a: 770, b: 868, light: 'studio', loc: 'stage' },
  { id: 'egg1', a: 869, b: 924, light: 'warm', loc: 'stage' },
  { id: 'egg2', a: 925, b: 963, light: 'warm', loc: 'stage' },
  { id: 'egg3', a: 964, b: 1022, light: 'cold', loc: 'stage' },
  { id: 'rude', a: 1023, b: 1054, light: 'cold', loc: 'stage' },
  { id: 'water', a: 1055, b: 1099, light: 'studio', loc: 'stage' },
  { id: 'yuck', a: 1100, b: 1148, light: 'studio', loc: 'stage' },
  { id: 'far', a: 1149, b: 1246, light: 'ocean', loc: 'ocean' },
  { id: 'nope', a: 1247, b: 1329, light: 'ocean', loc: 'ocean' },
  { id: 'proof', a: 1330, b: 1372, light: 'studio', loc: 'stage' },
  { id: 'talk', a: 1373, b: 1423, light: 'interrog', loc: 'stage' },
  { id: 'oct', a: 1424, b: 1500, light: 'night', loc: 'iceland' },
  { id: 'rope', a: 1501, b: 1584, light: 'night', loc: 'iceland' },
  { id: 'moths', a: 1585, b: 1615, light: 'night', loc: 'iceland' },
  { id: 'mothsX', a: 1616, b: 1650, light: 'night', loc: 'iceland' },
  { id: 'three', a: 1651, b: 1714, light: 'night', loc: 'iceland' },
  { id: 'first', a: 1715, b: 1783, light: 'dawn', loc: 'iceland' },
  { id: 'how', a: 1784, b: 1822, light: 'studio', loc: 'stage' },
  { id: 'cargo', a: 1823, b: 1870, light: 'ocean', loc: 'ocean' },
  { id: 'mailed', a: 1871, b: 1922, light: 'studio', loc: 'stage' },
  { id: 'sothat', a: 1923, b: 1951, light: 'dawn', loc: 'iceland' },
  { id: 'country', a: 1952, b: 1983, light: 'dawn', loc: 'iceland' },
  { id: 'safe', a: 1984, b: 2058, light: 'studio', loc: 'stage' },
  { id: 'final', a: 2059, b: 2148, light: 'dawn', loc: 'iceland' },
  { id: 'thumb', a: 5000, b: 5000, light: 'day', loc: 'iceland' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.olaf = { tunic: '#b4433f', skin: '#ffffff', hair: '#e0b868', cap: '#2c4a78', moustache: '#d0a850', stout: true };
  T.OUTFITS.sciA = { tunic: '#f4f6f8', skin: '#ffffff', hair: '#3a2a20', moustache: '#3a2a20' };
  T.OUTFITS.sciB = { tunic: '#f4f6f8', skin: '#ffffff', hair: '#9a9aa4', stout: true };
  T.OUTFITS.waitW = { tunic: '#f4f1ea', skin: '#ffffff', hair: '#1e1714', apron: '#27396e' };
};

// ---------- light ----------
const BASE = { az: 50, el: 52, sky: '#e8f2ff', ground: '#c9d6b0', hemi: 1.1, sun: '#fff0d0', sunI: 2.4, fog: '#e6f1fb', fogNear: 80, fogFar: 700, skyTop: '#4a8fe0', skyHor: '#d9ecff', sat: 1.18, vig: 0.22, shadowExt: 24, tint: '#ffffff', ink: 0 };
export const LIGHTS = {
  day: BASE,
  studio: { ...BASE, az: 30, el: 62, sky: '#ffffff', ground: '#e8dcc4', hemi: 1.5, sun: '#fff4e0', sunI: 1.6, fog: '#eef6f6', fogNear: 60, fogFar: 300, skyTop: '#d9ecf2', skyHor: '#f2fafa', sat: 1.12, vig: 0.18, shadowExt: 14 },
  warm: { ...BASE, az: 30, el: 55, sky: '#fff0d0', ground: '#e8d0a0', hemi: 1.5, sun: '#ffd9a0', sunI: 2.0, fog: '#fff0d8', fogNear: 60, fogFar: 300, skyTop: '#ffd890', skyHor: '#fff2d0', sat: 1.25, vig: 0.2, shadowExt: 14, tint: '#fff2dc' },
  cold: { ...BASE, az: 30, el: 55, sky: '#cfe6ff', ground: '#bcd0e4', hemi: 1.4, sun: '#d8ecff', sunI: 1.4, fog: '#d8ecfa', fogNear: 50, fogFar: 260, skyTop: '#8fc0ea', skyHor: '#dff0ff', sat: 1.0, vig: 0.26, shadowExt: 14, tint: '#d4e8ff', gain: '#e8f4ff' },
  ice: { ...BASE, az: 80, el: 38, sky: '#f0f8ff', ground: '#f4faff', hemi: 1.6, sun: '#ffffff', sunI: 1.8, fog: '#eaf4fb', fogNear: 40, fogFar: 380, skyTop: '#9ccdf0', skyHor: '#f4fbff', sat: 1.08, vig: 0.2, tint: '#f2f8ff' },
  dusk: { ...BASE, az: 250, el: 14, sky: '#f4cfc0', ground: '#8f9a78', hemi: 0.95, sun: '#ffb070', sunI: 1.6, fog: '#e6b4a0', fogNear: 30, fogFar: 380, skyTop: '#4a5a9a', skyHor: '#f6b88a', sat: 1.15, vig: 0.4, tint: '#d8c4d8', gain: '#ffe8e0' },
  midnight: { ...BASE, az: 200, el: 9, sky: '#ffe2c0', ground: '#98b878', hemi: 1.15, sun: '#ffb870', sunI: 2.2, fog: '#ffd8b0', fogNear: 60, fogFar: 600, skyTop: '#5b8fd8', skyHor: '#ffcf90', sat: 1.25, vig: 0.26, tint: '#fff0dc' },
  night: { ...BASE, az: 40, el: 40, sky: '#27386a', ground: '#3a4a60', hemi: 0.62, sun: '#8aa8ff', sunI: 0.7, fog: '#16204a', fogNear: 25, fogFar: 260, skyTop: '#070b24', skyHor: '#26386c', sat: 1.1, vig: 0.42, tint: '#a8b8f0', gain: '#e0e8ff' },
  dawn: { ...BASE, az: 260, el: 16, sky: '#ffe2c0', ground: '#a8c080', hemi: 1.1, sun: '#ffd9a0', sunI: 2.2, fog: '#ffe6c8', fogNear: 60, fogFar: 600, skyTop: '#6f9ad8', skyHor: '#ffd2a0', sat: 1.25, vig: 0.28, tint: '#fff0e0' },
  buffet: { ...BASE, az: 20, el: 60, sky: '#f6e4cc', ground: '#c8a070', hemi: 1.35, sun: '#ffe3b0', sunI: 1.6, fog: '#f2dcc0', fogNear: 30, fogFar: 160, skyTop: '#f6d8b8', skyHor: '#f6e2c8', sat: 1.15, vig: 0.3, shadowExt: 14, tint: '#fff0e0' },
  ocean: { ...BASE, el: 50, sky: '#e0f0ff', ground: '#9ac8e8', hemi: 1.3, fog: '#d6eaf8', fogNear: 60, fogFar: 900, skyTop: '#3f84dc', skyHor: '#d6ecfc', sat: 1.22, vig: 0.2 },
  interrog: { ...BASE, az: 0, el: 80, sky: '#1c2430', ground: '#2a3040', hemi: 0.5, sun: '#ffeec8', sunI: 2.4, fog: '#10141c', fogNear: 6, fogFar: 40, skyTop: '#0c1018', skyHor: '#1c2430', sat: 0.9, vig: 0.55, shadowExt: 8, tint: '#ece4d4' },
};
export const lightFor = (S, f) => {
  if (S.id === 'dial') return { ...LIGHTS[(f >= 799 && f < 820) || (f >= 830 && f < 851) ? 'cold' : f >= 820 ? 'warm' : 'studio'] };
  return { ...LIGHTS[S.light] };
};

// ---------- locations ----------
const LOCX = { iceland: 0, ice: 200, stage: 400, buffet: 600, ocean: 800 };
const base = (S) => LOCX[S.loc];
const pop = (f, a, d = 10) => M.back(ramp(f, a, a + d));
const K = (b, f, pos, look, fov, extra = {}) => ({ f, pos: [pos[0] + b, pos[1], pos[2]], look: [look[0] + b, look[1], look[2]], fov, ...extra });

// ---------- cameras (positions relative to the shot's location) ----------
const CAMS = {
  trophy: [K(0, 0, [2.6, 1.3, 5.6], [0, 1.1, -1.5], 40), K(0, 85, [0.9, 1.2, 3.4], [0, 1.1, -1.5], 32)],
  zero: [K(400, 86, [0, 1.7, 7.0], [0, 1.6, 0], 38), K(400, 160, [0, 1.7, 5.4], [0, 1.6, 0], 32)],
  sil: [K(0, 161, [0.2, 0.9, 4.2], [1.0, 1.25, -8], 44), K(0, 224, [0.5, 0.9, 3.6], [1.0, 1.25, -3], 40)],
  wine: [K(0, 225, [1.7, 1.5, 3.2], [0.4, 1.4, -0.6], 36), K(0, 264, [1.2, 1.5, 2.2], [0.3, 1.4, -0.6], 30)],
  ant1: [K(200, 265, [2.6, 1.1, 6.4], [0, 1.2, -1.2], 40), K(200, 317, [1.2, 1.1, 4.6], [0, 1.2, -1.2], 34)],
  ant2: [K(200, 318, [0.6, 1.3, 3.2], [0, 1.3, 0], 34), K(200, 384, [0.2, 1.3, 2.4], [0, 1.3, 0], 28)],
  fridge: [K(200, 385, [1.4, 1.7, 5.0], [0, 1.7, -3], 42), K(200, 426, [0, 2.4, 11.0], [0, 2.3, -3], 40)],
  lakes: [K(0, 427, [-2.0, 1.3, 7], [-8, 1.0, -26], 48), K(0, 480, [3.0, 1.6, 7], [14, 0.9, -24], 44), K(0, 536, [4.0, 1.4, 5], [-16, 6, -150], 42)],
  buf1: [K(600, 537, [0, 1.6, 4.6], [0, 1.5, -4], 38), K(600, 587, [0.4, 1.5, 2.6], [0, 1.4, -4], 32)],
  buf2: [K(600, 588, [0.4, 1.5, 2.8], [0, 1.4, -4], 32), K(600, 647, [0, 2.4, 8.5], [0, 1.4, -4], 40)],
  why: [K(400, 648, [0, 1.5, 4.6], [0, 1.4, 0], 34), K(400, 670, [0, 1.5, 3.4], [0, 1.45, 0], 28)],
  know: [K(400, 671, [0, 1.5, 6.4], [0, 1.3, 0], 38), K(400, 713, [0, 1.5, 5.4], [0, 1.3, 0], 34)],
  weather: [K(400, 714, [0, 1.5, 6.4], [0, 1.35, 0], 38), K(400, 769, [0, 1.5, 5.4], [0, 1.35, 0], 34)],
  dial: [K(400, 770, [0, 1.6, 5.6], [0, 1.5, 0], 36), K(400, 868, [0, 1.6, 4.4], [0, 1.5, 0], 30)],
  egg1: [K(400, 869, [0.8, 1.0, 5.2], [0, 0.9, 0], 34), K(400, 924, [0.2, 1.0, 3.6], [0, 0.95, 0], 28)],
  egg2: [K(400, 925, [-0.6, 0.9, 3.6], [0, 1.0, 0], 32), K(400, 963, [0.4, 1.1, 4.0], [0, 1.1, 0], 34)],
  egg3: [K(400, 964, [0.2, 1.0, 4.2], [0, 1.0, 0], 32), K(400, 1022, [0, 1.0, 3.0], [0, 1.0, 0], 26)],
  rude: [K(400, 1023, [0, 1.0, 4.6], [0, 1.0, 0], 28), K(400, 1054, [0, 1.0, 3.8], [0, 1.0, 0], 26)],
  water: [K(400, 1055, [0.4, 1.4, 5.0], [0, 1.4, 0], 36), K(400, 1099, [0, 1.4, 3.8], [0, 1.4, 0], 30)],
  yuck: [K(400, 1100, [0, 1.4, 3.6], [0, 1.4, 0], 32), K(400, 1148, [0, 1.4, 2.6], [0, 1.4, 0], 26)],
  far: [K(800, 1149, [0.4, 1.4, 6.0], [0, 1.2, -4], 46), K(800, 1200, [0, 2.4, -2], [0, 1.2, -60], 44), K(800, 1246, [0, 1.5, -44], [0, 1.4, -70], 30)],
  nope: [K(800, 1247, [0.4, 1.3, 3.4], [0, 1.2, 0], 36), K(800, 1303, [0.2, 1.3, 3.0], [0, 1.2, 0], 32), K(800, 1329, [0.2, 1.4, 4.4], [0, 1.2, 0], 40)],
  proof: [K(400, 1330, [0, 1.4, 5.0], [0, 1.3, 0], 34), K(400, 1372, [0, 1.4, 3.8], [0, 1.3, 0], 28)],
  talk: [K(400, 1373, [0.8, 1.2, 5.6], [0, 1.2, 0], 36), K(400, 1423, [0.3, 1.2, 4.4], [0, 1.2, 0], 30)],
  oct: [K(0, 1424, [1.0, 1.6, 8.0], [3, 2.0, -3], 40), K(0, 1500, [2.4, 1.6, 5.4], [3, 1.8, -3], 36)],
  rope: [K(0, 1501, [0.2, 1.6, 5.6], [0, 1.7, -1], 40), K(0, 1584, [0.1, 1.6, 4.8], [0, 1.8, -1], 36)],
  moths: [K(0, 1585, [0.2, 1.7, 5.6], [0, 2.0, -1], 40), K(0, 1615, [0.1, 1.7, 4.8], [0, 2.0, -1], 36)],
  mothsX: [K(0, 1616, [0, 1.8, 3.2], [0, 1.7, -0.5], 32), K(0, 1650, [0, 1.8, 2.8], [0, 1.7, -0.5], 30)],
  three: [K(0, 1651, [0, 1.8, 5.4], [0, 1.9, -1.2], 36), K(0, 1714, [0, 1.8, 4.2], [0, 1.9, -1.2], 30)],
  first: [K(0, 1715, [0.8, 1.2, 5.6], [0, 0.95, -0.5], 38), K(0, 1783, [0.3, 1.2, 4.4], [0, 0.95, -0.5], 32)],
  how: [K(400, 1784, [0, 1.4, 6.2], [0, 1.3, 0], 38), K(400, 1822, [0, 1.4, 5.0], [0, 1.3, 0], 32)],
  cargo: [K(800, 1823, [-3.0, 2.6, 8.0], [4, 3.2, -18], 44), K(800, 1870, [4.0, 2.6, 7.0], [-6, 3.2, -18], 40)],
  mailed: [K(400, 1871, [0, 1.3, 6.2], [0, 1.0, 0], 38), K(400, 1922, [0, 1.3, 4.8], [0, 1.0, 0], 32)],
  sothat: [K(0, 1923, [-0.4, 1.4, 5.2], [0.05, 1.2, -1.0], 40), K(0, 1951, [-0.1, 1.4, 4.4], [0.05, 1.2, -1.0], 36)],
  country: [K(0, 1952, [0, 5.0, 14], [0, 3, -20], 50), K(0, 1983, [0, 16, 30], [0, 2, -30], 54)],
  safe: [K(400, 1984, [0, 1.7, 6.0], [0, 1.6, 0], 36), K(400, 2058, [0, 1.7, 4.8], [0, 1.6, 0], 30)],
  final: [K(0, 2059, [-1.2, 1.6, 6.0], [0.1, 1.5, -1.0], 38), K(0, 2110, [-0.2, 1.5, 4.2], [0.2, 1.5, -1.0], 32), K(0, 2148, [0.1, 1.6, 3.2], [0.25, 1.55, -1.0], 28)],
  thumb: [K(0, 5000, [0.2, 1.4, 3.6], [0, 1.3, -0.5], 38)],
};
const KICKS = [{ f: 88, a: 0.05 }, { f: 139, a: 0.06 }, { f: 239, a: 0.03 }, { f: 399, a: 0.03 }, { f: 1000, a: 0.05 }, { f: 1304, a: 0.04 }, { f: 1616, a: 0.07 }, { f: 1686, a: 0.06 }, { f: 1753, a: 0.05 }, { f: 1878, a: 0.04 }, { f: 2139, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0004, kicks: KICKS });
  c.shadowAt = [base(S), 0, S.loc === 'iceland' ? -2 : S.loc === 'stage' ? 0 : -1];
  const fl = (a, d, k) => (f >= a && f < a + d ? k * (1 - (f - a) / d) : 0);
  c.flash = Math.max(fl(88, 6, 0.6), fl(139, 6, 0.7), fl(1616, 7, 0.85), fl(1686, 7, 0.8), fl(1753, 6, 0.5), fl(1000, 5, 0.4), fl(2139, 8, 0.4));
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const CINF = { trophy: 6, zero: 0, sil: 6, wine: 8, ant1: 6, ant2: 8, fridge: 6, lakes: 5, buf1: 6, buf2: 6, why: 8, know: 6, weather: 6, dial: 0, egg1: 7, egg2: 7, egg3: 7, rude: 9, water: 7, yuck: 8, far: 4, nope: 7, proof: 7, talk: 7, oct: 5, rope: 7, moths: 7, mothsX: 8, three: 8, first: 7, how: 7, cargo: 5, mailed: 7, sothat: 6, country: 3, safe: 0, final: 8, thumb: 6 };
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: dist(c.pos, c.look), cinf: CINF[S.id] ?? 6 }; };

// ---------- world state (what world.js shows) ----------
export const worldAt = (f) => {
  const S = shotAt(f); let fridge = 0, ship = null;
  if (S.id === 'fridge') fridge = f < 399 ? 1.7 * M.smooth(ramp(f, 385, 399)) : f < 416 ? 1.7 : 1.7 * (1 - M.smooth(ramp(f, 416, 426)));
  if (S.id === 'cargo') { const t = ramp(f, 1823, 1870); ship = { x: lerp(34, -34, t), z: -20, yaw: 0 }; }
  return { loc: S.loc, fridgeOn: S.id === 'fridge', sun: S.id === 'lakes' && f > 500, rope: (S.id === 'rope' && f >= 1512) || S.id === 'moths' || S.id === 'mothsX' || S.id === 'three', aurora: S.light === 'night', fridge, ship };
};

// ---------- card helpers ----------
const rr = (x0, y0, x1, y1, r) => { const pts = [], c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]; for (const [cx, cy, a] of c) for (let k = 0; k <= 6; k++) { const t = (a + k * 15) * Math.PI / 180; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return pts; };
const INKC = '#241726';
const txt = (p, s, x, y, size, fill = '#fff', stroke = INKC, lw = 14, font = 'Arial Black, Arial') => { const g = p.g; g.save(); g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
/** a prop card: design centre (300,500) lands at world height pos[1] (1000 design px = 2.138 * s metres) */
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const standY = (s, baseY) => (baseY - 500) * 0.002138 * s;          // world height of the card centre so that design row baseY sits on the ground

const star = (p, cx, cy, r, fill = '#ffd23f') => p.poly([[cx, cy - r], [cx + r * 0.28, cy - r * 0.28], [cx + r, cy], [cx + r * 0.28, cy + r * 0.28], [cx, cy + r], [cx - r * 0.28, cy + r * 0.28], [cx - r, cy], [cx - r * 0.28, cy - r * 0.28]], fill, 4);
const flake = (p, cx, cy, r, col = '#ffffff', w = 7) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; p.stroke([[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx - Math.cos(a) * r, cy - Math.sin(a) * r]], w, col); } };

// ---- the mosquito (modes: smug shock zip yuck cold wave) ----
const mosq = (p, o = {}) => {
  const g = p.g, mode = o.mode || 'smug', w = o.w || 0, cx = o.cx ?? 300, cy = o.cy ?? 500, k = o.k ?? 1, lx = (o.look || 0) * 9;
  g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-300, -500);
  const body = mode === 'cold' ? '#6f93b6' : mode === 'yuck' ? '#6f9a44' : '#4b4b58', head = mode === 'cold' ? '#8fb6d6' : mode === 'yuck' ? '#8fb85a' : '#5c5c6c';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[300 + s * 22, 548 + i * 12], [300 + s * (76 + i * 16), 592 + i * 30], [300 + s * (96 + i * 22), 676 + i * 22]], 6);
  for (const s of [-1, 1]) { g.save(); g.translate(300 + s * 26, 478); g.rotate(s * (w ? 1.15 : 0.7)); g.globalAlpha = 0.8; p.ell(0, -74, 32, w ? 70 : 92, '#e6f4ff', 7); g.restore(); }
  p.ell(300, 566, 40, 92, body, 9);
  for (let i = 0; i < 3; i++) p.stroke([[263, 538 + i * 30], [337, 538 + i * 30]], 6, '#cfcfda');
  p.stroke([[286, 372], [262, 300]], 5); p.stroke([[314, 372], [338, 300]], 5); p.dot(262, 298, 7); p.dot(338, 298, 7);
  p.ell(300, 430, 68, 64, head, 9);
  const ey = 420, big = mode === 'shock' ? 1.25 : 1;
  for (const x of [270, 330]) { p.ell(x, ey, 25 * big, 30 * big, '#ffffff', 6); p.dot(x + lx, ey + 5, (mode === 'shock' ? 7 : 11), INKC); }
  if (mode === 'smug' || mode === 'wave') for (const x of [270, 330]) { g.save(); g.fillStyle = head; g.beginPath(); g.rect(x - 28, ey - 34, 56, 30); g.fill(); g.restore(); p.stroke([[x - 28, ey - 4], [x + 28, ey - 8]], 6); }
  if (mode === 'yuck') for (const x of [270, 330]) { p.stroke([[x - 20, ey - 8], [x + 20, ey + 8]], 7); p.stroke([[x - 20, ey + 8], [x + 20, ey - 8]], 7); }
  p.stroke([[300, 458], [300, 498], [306, 556]], 7);                                      // the proboscis
  if (mode === 'zip') { p.stroke([[300, 466], [300, 540]], 12, '#c9c9d4'); for (let i = 0; i < 6; i++) p.stroke([[290, 470 + i * 12], [310, 470 + i * 12]], 4); p.dot(300, 548, 8, '#ffd23f'); }
  if (mode === 'shock') { p.ell(358, 388, 9, 15, '#9fd4ff', 4); }
  if (mode === 'cold') { g.save(); g.globalAlpha = 0.45; p.poly(rr(212, 330, 388, 700, 22), '#bfe8ff', 6); g.restore(); flake(p, 238, 360, 18, '#ffffff', 5); flake(p, 366, 650, 16, '#ffffff', 5); for (const x of [250, 300, 350]) p.poly([[x - 12, 700], [x + 12, 700], [x, 740]], '#cdeeff', 4); }
  g.restore();
};
const penguin = (p, o = {}) => {
  const g = p.g, cold = o.mode === 'cold', st = o.step || 0, sh = cold ? Math.sin((o.t || 0) * 60) * 5 : 0;
  g.save(); g.translate(sh, 0);
  for (const [x, dy] of [[262, st ? -14 : 0], [338, st ? 0 : -14]]) p.poly([[x - 28, 760 + dy], [x + 28, 760 + dy], [x + 18, 735 + dy], [x - 18, 735 + dy]], '#f59a23', 7);
  p.ell(300, 560, 112, 176, '#262b3d', 10); p.ell(300, 596, 72, 130, '#ffffff', 6);
  p.poly([[196, 520], [160, 610], [200, 600], [214, 560]], '#262b3d', 7); p.poly([[404, 520], [440, 610], [400, 600], [386, 560]], '#262b3d', 7);
  p.ell(300, 400, 82, 78, '#262b3d', 10);
  for (const x of [272, 328]) { p.ell(x, 392, 21, 25, '#ffffff', 5); p.dot(x + (o.look || 0) * 7, 398, 9, INKC); }
  p.poly([[274, 430], [326, 430], [300, 470]], '#f59a23', 6);
  if (cold) { p.stroke([[220, 330], [250, 308]], 6, '#9fd4ff'); flake(p, 360, 330, 15, '#bfe8ff', 5); }
  g.restore();
};
const moth = (p, o = {}) => {
  const fl = 0.35 + 0.65 * Math.abs(Math.cos((o.ph || 0) * 3.2));
  for (const s of [-1, 1]) {
    p.poly([[300 + s * 14, 480], [300 + s * 150 * fl, 380], [300 + s * 190 * fl, 470], [300 + s * 120 * fl, 560], [300 + s * 12, 540]], '#cfa87a', 8);
    p.poly([[300 + s * 14, 540], [300 + s * 120 * fl, 575], [300 + s * 100 * fl, 640], [300 + s * 14, 585]], '#b98a58', 7);
    p.ell(300 + s * 100 * fl, 468, 20 * fl + 3, 20, '#6a4a30', 4); p.ell(300 + s * 100 * fl, 468, 9 * fl + 1, 9, '#f2e0b8', 0);
  }
  p.ell(300, 520, 18, 66, '#7a5a3c', 8); p.dot(300, 452, 18, '#7a5a3c');
  p.stroke([[292, 440], [268, 395], [250, 388]], 4); p.stroke([[308, 440], [332, 395], [350, 388]], 4);
  p.dot(293, 450, 4, '#ffffff'); p.dot(307, 450, 4, '#ffffff');
};
const trophy = (p, o = {}) => {
  const g = p.g, cr = o.crack || 0, gap = cr >= 1;
  p.poly(rr(150, 700, 450, 880, 12), '#8a5a34', 10); p.poly(rr(168, 716, 432, 864, 8), '#b37a44', 5); txt(p, 'PERFECT', 300, 770, 50, '#ffe27a', INKC, 8); txt(p, 'RECORD', 300, 828, 50, '#ffe27a', INKC, 8);
  p.poly(rr(210, 650, 390, 700, 10), '#c9971f', 8); p.poly([[276, 580], [324, 580], [334, 650], [266, 650]], '#e8b830', 8);
  const cupL = [[176, 260], [300, 260], [300, 560], [254, 560], [202, 470]], cupR = [[300, 260], [424, 260], [398, 470], [346, 560], [300, 560]];
  const handles = () => { for (const s of [-1, 1]) { g.save(); g.lineWidth = 12; g.strokeStyle = INKC; g.lineCap = 'round'; g.beginPath(); if (s > 0) g.arc(428, 350, 50, -1.3, 1.3); else g.arc(172, 350, 50, Math.PI - 1.3, Math.PI + 1.3); g.stroke(); g.restore(); } };
  if (!gap) { handles(); p.poly([[176, 260], [424, 260], [398, 470], [346, 560], [254, 560], [202, 470]], '#f2c230', 10); }
  else { for (const [pts, dx, rot] of [[cupL, -22, -0.1], [cupR, 22, 0.1]]) { g.save(); g.translate(300 + dx, 560); g.rotate(rot); g.translate(-300, -560); p.poly(pts, '#f2c230', 10); g.restore(); } }
  txt(p, '1', 300, 380, 150, '#ffffff', INKC, 10);
  if (cr > 0 && !gap) { const pts = [[300, 262], [286, 320], [318, 372], [290, 430], [312, 490], [296, 556]]; p.stroke(pts.slice(0, Math.max(2, Math.ceil(pts.length * cr))), 9, INKC); }
  if (gap) for (const [x, y, r] of [[200, 640, 14], [236, 690, 10], [380, 650, 12], [420, 690, 9]]) p.poly([[x, y - r], [x + r, y + r * 0.6], [x - r, y + r * 0.6]], '#f2c230', 5);
};
const scoreboard = (p, o = {}) => {
  p.poly(rr(70, 280, 530, 720, 26), '#1f2a44', 12); p.poly(rr(92, 302, 508, 698, 16), '#0f1730', 4);
  txt(p, 'MOSQUITOES', 300, 360, 54, '#ffffff', null);
  txt(p, '0', 300, 548, 320, '#ffd23f', '#7a5a00', 14);
  for (let i = 0; i < 6; i++) p.dot(120 + i * 72, 668, 8, (o.k || 0) % 2 === i % 2 ? '#ffd23f' : '#665a2a');
};
const zeros = (p, o = {}) => {
  const g = p.g, sc = (o.sc || 0) % 1;
  p.poly(rr(90, 220, 510, 780, 24), '#fffdf5', 10); p.poly(rr(90, 220, 510, 300, 24), '#c0392b', 10); txt(p, 'MOSQUITOES', 300, 262, 42, '#ffffff', null);
  g.save(); g.beginPath(); g.rect(100, 310, 400, 460); g.clip();
  for (let i = -1; i < 6; i++) { const y = 340 + (i + sc) * 92; p.stroke([[130, y + 40], [470, y + 40]], 5, '#cdbf9a'); txt(p, '0', 190, y, 70, INKC, null); txt(p, '0', 300, y, 70, INKC, null); txt(p, '0', 410, y, 70, INKC, null); }
  g.restore();
};
const stampWord = (p, word) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.14); const sz = word.length > 6 ? 92 : 200; p.poly(rr(-250, -110, 250, 110, 22), 'rgba(255,245,240,.94)', 0); g.lineWidth = 20; g.strokeStyle = '#d62b2b'; g.beginPath(); rr(-250, -110, 250, 110, 22).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); txt(p, word, 0, 6, sz, '#d62b2b', null); g.restore(); };
const bottle = (p, o = {}) => {
  const g = p.g; g.save(); g.translate(300, 540); g.rotate(o.tilt || 0); g.translate(-300, -540);
  p.poly(rr(240, 430, 360, 820, 26), '#2f5d3a', 10); p.poly(rr(278, 270, 322, 440, 12), '#2f5d3a', 9); p.poly(rr(274, 244, 326, 286, 8), '#c9a46a', 7);
  p.poly(rr(252, 560, 348, 720, 8), '#f4ecd6', 6); txt(p, 'WINE', 300, 640, 42, '#8e1f3a', null); p.stroke([[262, 450], [262, 520]], 8, '#6fa87a');
  g.restore();
};
const drop = (p) => { p.poly([[300, 440], [340, 520], [300, 570], [260, 520]], '#8e1f3a', 8); };
const bubble = (p, s, size = 110, col = '#ffffff') => { p.poly(rr(60, 400, 540, 600, 70), col, 10); p.poly([[200, 590], [160, 680], [290, 595]], col, 10); txt(p, s, 300, 500, size, INKC, null); };
const sign = (p, s, size = 76, col = '#e8c27a') => { p.poly(rr(60, 380, 540, 620, 28), col, 12); p.stroke([[110, 440], [490, 440]], 4, 'rgba(120,80,30,.35)'); txt(p, s, 300, 500, size, INKC, null, 0, 'Arial Black, Arial'); p.poly([[270, 620], [330, 620], [330, 760], [270, 760]], '#8a5a34', 8); };
const noSign = (p) => { const g = p.g; p.poly([[286, 560], [314, 560], [314, 880], [286, 880]], '#8a5a34', 8); p.ell(300, 400, 160, 160, '#ffffff', 14); mosq(p, { cx: 300, cy: 400, k: 0.36 }); g.save(); g.lineWidth = 26; g.strokeStyle = '#d62b2b'; g.beginPath(); g.arc(300, 400, 142, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(200, 300); g.lineTo(400, 500); g.stroke(); g.restore(); };
const menu = (p) => { p.poly(rr(110, 330, 490, 720, 16), '#fffdf5', 10); txt(p, 'MENU', 300, 392, 62, INKC, null); mosq(p, { cx: 300, cy: 520, k: 0.5, w: 1 }); p.poly(rr(130, 640, 470, 704, 10), '#c0392b', 7); txt(p, 'ALL YOU CAN BITE', 300, 672, 34, '#fff', null); };
const tumble = (p, ph) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(ph); p.ell(0, 0, 70, 70, null, 8); for (let i = 0; i < 6; i++) { const a = i * 1.05; p.stroke([[Math.cos(a) * -64, Math.sin(a) * -64], [Math.cos(a) * 64, Math.sin(a) * 64]], 6, '#9a7a4a'); } g.restore(); };
const board = (p, o = {}) => {
  p.poly(rr(60, 300, 540, 740, 14), '#2f5a44', 14); p.poly(rr(80, 320, 520, 720, 8), '#3a6a52', 3); txt(p, 'WEATHER?', 300, 360, 48, '#ffffff', null, 0);
  if (o.a) { p.ell(180, 520, 52, 36, '#e8f0f8', 6); p.ell(224, 540, 52, 34, '#e8f0f8', 6); p.ell(150, 546, 40, 28, '#e8f0f8', 6); p.poly([[196, 560], [220, 560], [196, 620], [226, 620], [186, 690], [200, 630], [176, 630]], '#ffd23f', 5); }
  if (o.b) { p.ell(330, 540, 42, 42, '#ffd23f', 8); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.stroke([[330 + Math.cos(a) * 54, 540 + Math.sin(a) * 54], [330 + Math.cos(a) * 72, 540 + Math.sin(a) * 72]], 7, '#ffd23f'); } }
  if (o.c) { flake(p, 452, 540, 48, '#ffffff', 9); }
};
const dial = (p, o = {}) => {
  const mode = o.mode || 'mid', k = o.k ?? 0.5;
  p.poly(rr(80, 250, 520, 760, 30), mode === 'cold' ? '#d4ecff' : mode === 'warm' ? '#ffe9bd' : '#fffdf5', 12);
  txt(p, mode === 'cold' ? 'FREEZE' : mode === 'warm' ? 'THAW' : 'ICELAND', 300, 322, 64, mode === 'cold' ? '#1c5e8a' : mode === 'warm' ? '#c0541c' : INKC, null);
  flake(p, 170, 480, 56, '#5fb4e8', 12); p.ell(430, 480, 44, 44, '#ffc42e', 9); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.stroke([[430 + Math.cos(a) * 58, 480 + Math.sin(a) * 58], [430 + Math.cos(a) * 78, 480 + Math.sin(a) * 78]], 8, '#ffc42e'); }
  p.poly(rr(278, 400, 322, 640, 22), '#ffffff', 8); p.dot(300, 660, 36, '#ffffff'); p.dot(300, 660, 26, k > 0.5 ? '#e5482d' : '#3d8fe0');
  const top = 640 - 230 * clamp(k); p.poly(rr(288, top, 312, 640, 10), k > 0.5 ? '#e5482d' : '#3d8fe0', 0);
};
const egg = (p, o = {}) => {
  const g = p.g, st = o.st || 'sleep', ice = o.ice || 0, t = o.t || 0;
  p.ell(300, 580, 120, 150, '#f6eedc', 10); for (const [x, y] of [[250, 520], [350, 640], [330, 500], [260, 650], [370, 560]]) p.dot(x, y, 9, '#d9c9a8');
  const ey = 560;
  if (st === 'sleep') { for (const x of [262, 338]) p.stroke([[x - 22, ey], [x, ey + 14], [x + 22, ey]], 7); p.stroke([[282, 618], [300, 626], [318, 618]], 6); txt(p, 'z', 400 + Math.sin(t * 4) * 8, 430, 70, '#ffffff', INKC, 10); txt(p, 'Z', 440, 380, 90, '#ffffff', INKC, 10); }
  if (st === 'wake') { for (const x of [262, 338]) { p.ell(x, ey, 22, 20 + 10 * Math.min(1, o.open || 0), '#ffffff', 6); p.dot(x, ey + 3, 8, INKC); } p.ell(300, 624, 18, 14 + 16 * Math.min(1, o.open || 0), '#7a2d2d', 6); p.stroke([[190, 600], [140, 540], [130, 470]], 8); p.stroke([[410, 600], [460, 540], [470, 470]], 8); }
  if (st === 'excited') { for (const x of [262, 338]) { p.ell(x, ey, 30, 34, '#ffffff', 6); star(p, x, ey, 20, '#ffd23f'); } p.poly([[258, 612], [342, 612], [322, 664], [278, 664]], '#7a2d2d', 6); p.stroke([[190, 600], [130, 520], [124, 440]], 8); p.stroke([[410, 600], [470, 520], [476, 440]], 8); }
  if (st === 'rude') { for (const x of [262, 338]) { p.ell(x, ey, 26, 18, '#ffffff', 6); p.dot(x + 12, ey, 8, INKC); p.stroke([[x - 30, ey - 22], [x + 30, ey - 22]], 8); } p.stroke([[270, 628], [330, 628]], 8); }
  if (ice > 0) { g.save(); g.beginPath(); g.rect(0, 760 - 440 * ice, 600, 440); g.clip(); g.globalAlpha = 0.58; p.poly(rr(150, 400, 450, 760, 26), '#9fdcff', 8); g.globalAlpha = 1;
    for (const x of [190, 260, 340, 410]) p.poly([[x - 14, 756], [x + 14, 756], [x, 800]], '#bfe8ff', 5); g.restore(); if (ice > 0.2) { flake(p, 200, 440, 20, '#ffffff', 5); flake(p, 400, 700, 16, '#ffffff', 5); } }
};
const glass = (p, o = {}) => {
  const g = p.g; p.poly([[200, 340], [400, 340], [374, 760], [226, 760]], 'rgba(200,236,255,.55)', 10); p.poly([[210, 430], [390, 430], [372, 750], [228, 750]], '#6fc4ee', 0); p.stroke([[212, 430], [388, 430]], 6, '#bfe8ff');
  for (let i = 0; i < 6; i++) p.dot(250 + ((i * 53 + (o.ph || 0) * 40) % 110), 700 - ((i * 77 + (o.ph || 0) * 120) % 230), 7 - (i % 3), '#e8f8ff');
  txt(p, 'H₂O', 300, 560, 56, '#ffffff', '#1c5e8a', 10);
};
const folder = (p, o = {}) => {
  p.poly(rr(100, 330, 500, 760, 22), '#d8b062', 10); p.poly([[120, 330], [250, 330], [280, 300], [120, 300]], '#d8b062', 8); p.poly(rr(100, 380, 500, 760, 18), '#ecc87a', 10);
  p.poly(rr(160, 430, 440, 520, 10), '#ffffff', 7); txt(p, 'PROOF', 300, 476, 66, '#c0392b', null); txt(p, '(empty)', 300, 640, 54, '#8a6a30', null);
  if (o.web) for (let i = 0; i < 5; i++) p.stroke([[440, 380], [440 - 70 * Math.cos(i * 0.4), 380 + 70 * Math.sin(i * 0.4 + 0.2) + 20]], 3, '#ffffff');
};
const jar = (p, o = {}) => {
  p.poly(rr(170, 320, 430, 780, 36), 'rgba(205,236,255,.5)', 10); p.poly(rr(196, 270, 404, 340, 12), '#d94a3c', 9);
  for (let i = 0; i < 3; i++) mosq(p, { cx: 240 + i * 62, cy: 520 + (i % 2) * 60 + Math.sin((o.ph || 0) * 6 + i) * 18, k: 0.3, mode: 'shock', w: ((o.w || 0) + i) % 2 });
  p.stroke([[190, 380], [190, 700]], 6, 'rgba(255,255,255,.7)');
};
const parcel = (p, o = {}) => {
  const g = p.g;
  p.poly(rr(110, 420, 490, 770, 12), '#c9965a', 11); p.poly(rr(110, 420, 490, 460, 8), '#b3824a', 7); p.stroke([[300, 420], [300, 770]], 40, '#ead4a0');
  p.poly(rr(130, 560, 250, 690, 6), '#ffffff', 6); p.stroke([[146, 584], [232, 584]], 4, '#999'); p.stroke([[146, 604], [220, 604]], 4, '#999'); txt(p, 'ICELAND', 190, 654, 24, INKC, null);
  txt(p, 'FRAGILE', 400, 520, 44, '#d62b2b', null); g.save(); g.translate(410, 680); g.rotate(-0.2); p.ell(0, 0, 46, 46, null, 6); txt(p, 'POST', 0, 0, 22, '#2a5da8', null); g.restore();
  const n = o.n ?? 3; for (let i = 0; i < n; i++) mosq(p, { cx: 205 + i * 95, cy: 392, k: 0.3, mode: o.mode || 'smug', w: ((o.w || 0) + i) % 2 });
};
const calendar = (p, o = {}) => {
  p.poly(rr(110, 300, 490, 740, 24), '#ffffff', 10); p.poly(rr(110, 300, 490, 400, 24), '#e53935', 10); txt(p, 'OCTOBER', 300, 352, 54, '#ffffff', null);
  if (o.year) txt(p, '2025', 300, 556, 150, INKC, null); else txt(p, '?', 300, 556, 240, '#c9c0b0', null);
  p.poly([[250, 690], [350, 690], [324, 740], [276, 740]], '#e8783a', 5);
};

// ---------- actors / props ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], b = base(S), L = lightFor(S, f), tint = L.tint;
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...o }, [pos[0] + b, pos[1], pos[2]], { tint, ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [pos[0] + b, pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  const w2 = (f % 4 < 2) ? 0 : 1;
  const ahead = (d, dx = 0, dy = 0) => { const c = camAt(f), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(...fw), u = fw.map((v) => v / n), r = [-u[2], 0, u[0]], rn = Math.hypot(r[0], r[2]) || 1;
    return [c.pos[0] + u[0] * d + (r[0] / rn) * dx - b, c.pos[1] + u[1] * d + dy, c.pos[2] + u[2] * d + (r[2] / rn) * dx]; };
  const olaf = (o, pos, extra = {}) => P('olaf', { seed: 4, ...id(4), ...o }, pos, extra);
  const sciA = (o, pos, extra = {}) => P('sciA', { seed: 6, ...id(6), ...o }, pos, extra);
  const sciB = (o, pos, extra = {}) => P('sciB', { seed: 9, ...id(9), ...o }, pos, extra);
  const mq = (key, o, pos, s, extra = {}) => F('mq' + key + JSON.stringify(o), (p) => mosq(p, o), pos, s, extra);
  const quest = (x, y, z, a, s = 0.4) => { if (f >= a) F('q' + q(pop(f, a, 10), 1), (p) => T.fxQuest(p), [x, y, z], s * pop(f, a, 10), {}); };
  const sparkle = (x, y, z, a, s = 1.4) => { if (f >= a) F('sp' + q(((f - a) / 36) % 1, 1), (p) => T.fxSparkle(p, ((f - a) / 36) % 1), [x, y, z], s, {}); };
  switch (S.id) {
    case 'trophy': { const s = 1.15; F('trophy0', (p) => trophy(p), [0, standY(s, 880) + 0.0, -1.5], s, {}); sparkle(0, 1.6, -1.2, 10, 1.6); break; }
    case 'zero': { const t = pop(f, 86, 8), s = 2.0; F('score' + (f % 2 ? 'a' : 'b'), (p) => scoreboard(p, { k: f % 2 }), [0, 1.7, 0], s * t, {});
      if (f >= 137) { const u = ramp(f, 137, 142); F('everS', (p) => stampWord(p, 'EVER'), [0.05, 1.55, 0.8], 0.82 * (2.6 - 1.6 * M.back(u)), { alpha: clamp(u * 3) }); } break; }
    case 'sil': { const t = ramp(f, 161, 224), z = lerp(-9, -2.2, M.smooth(t)); olaf({ expr: 'grin', step: q((f * 0.05) % 1, 2), L: 'hang', R: 'up' }, [1.0, 0, z], { tint: '#262c48', s: 1 });
      F('trS', (p) => trophy(p), [-1.1, standY(0.42, 880), 0.6], 0.42, {}); break; }
    case 'wine': { olaf({ expr: 'grin', look: -0.3, L: 'hang', R: 'up' }, [0.55, 0, -1.3], { tint: '#9aa6c8' });
      const t = pop(f, 225, 10), bob = 0.04 * Math.sin(f * 0.25); { const A = ahead(2.2, -0.15, 0.05 + bob); F('btl', (p) => bottle(p, { tilt: 0.1 * Math.sin(f * 0.2) }), A, 0.5 * t, {}); const B = ahead(2.2, -0.15, 0.6); sparkle(B[0], B[1], B[2], 236, 1.0); } break; }
    case 'ant1': { const s = 1.15, t = pop(f, 265, 10);
      F('nos', (p) => noSign(p), [-0.7, standY(0.85, 880), -0.4], 0.85 * t, {}); F('peng1' + w2, (p) => penguin(p, { mode: 'cold', t: f / 30, look: -0.5 }), [0.5, standY(s, 760), -0.6], s, {}); break; }
    case 'ant2': { const t = pop(f, 318, 10); mq('cold', { mode: 'cold', w: w2 }, [-0.15, 1.2, 0], 1.0 * t, {});
      if (f >= 352) F('bExc', (p) => bubble(p, 'too cold!', 92), [0.3, 2.15, 0.3], 0.5 * pop(f, 352, 10), {});
      F('peng2' + w2, (p) => penguin(p, { mode: 'cold', t: f / 30, look: 0.7 }), [0.62, standY(0.55, 760), -0.2], 0.55, {}); break; }
    case 'fridge': { const s = 1.0; const walk = ramp(f, 399, 416), z = lerp(5.0, -4.2, M.smooth(walk));
      F('pgF' + q(walk, 2) + (f % 8 < 4 ? 0 : 1), (p) => penguin(p, { step: f % 10 < 5 ? 1 : 0, mode: f < 399 ? 'cold' : 'x', t: f / 30 }), [0, standY(s, 760), z], s, { alpha: z < -4.0 ? 0 : 1 }); break; }
    case 'lakes': { const lab = f < 470 ? 'LAKES' : f < 486 ? 'MARSHES' : 'LIGHT ALL NIGHT', a = f < 470 ? 454 : f < 486 ? 468 : 484, sz = lab.length > 9 ? 42 : 80;
      F('lk' + lab, (p) => sign(p, lab, sz), ahead(3.6, 0, 0.35), 0.62 * pop(f, a, 9), {}); break; }
    case 'buf1': { const wy = 0; P('waitW', { seed: 9, ...id(9), expr: 'grin', L: 'hang', R: 'point' }, [-0.2, 0, -2.2]);
      if (f >= 540) F('menu', (p) => menu(p), [0.5, 1.75, -1.4], 0.5 * pop(f, 540, 10), {}); break; }
    case 'buf2': { P('waitW', { seed: 9, ...id(9), expr: f < 620 ? 'dazed' : 'snore', L: 'hang', R: 'hang' }, [-0.3, 0, -2.2]);
      const tx = lerp(-4.2, 4.4, ramp(f, 590, 647)); F('tum' + q(f * 0.2, 1), (p) => tumble(p, f * 0.2), [tx, 0.5, -0.5], 0.4, {});
      if (f >= 622) F('zzz' + q(((f - 622) / 40) % 1, 1), (p) => T.fxZ(p, ((f - 622) / 40) % 1), [-0.2, 2.3, -2.2], 0.6, {}); break; }
    case 'why': { sciA({ expr: 'shock', L: 'cheek', R: 'cheek' }, [0, 0, 0], { s: 1.0 }); quest(0.5, 2.15, 0, 652, 0.38); break; }
    case 'know': { const sh = (a) => 0.05 * Math.sin(ramp(f, a, a + 14) * 3.14);
      sciA({ expr: 'neutral', L: 'hang', R: 'hang', bob: q(sh(671), 3) }, [-0.75, 0, 0]); sciB({ expr: 'dazed', L: 'hang', R: 'hang', bob: q(sh(696), 3) }, [0.75, 0, 0]);
      quest(-0.75, 2.6, 0, 676, 0.36); quest(0.75, 2.6, 0, 696, 0.36); break; }
    case 'weather': { sciA({ expr: 'smile', L: 'hang', R: 'point', look: 0.4 }, [-0.62, 0, 0], { s: 0.9 });
      F('bd' + [f >= 722, f >= 734, f >= 745].join(), (p) => board(p, { a: f >= 722, b: f >= 734, c: f >= 745 }), [0.5, 1.5, -0.3], 1.0 * pop(f, 714, 10), {}); break; }
    case 'dial': { const mode = f < 799 ? 'mid' : (f >= 799 && f < 820) || (f >= 830 && f < 851) ? 'cold' : 'warm'; const k = mode === 'cold' ? 0.12 : mode === 'warm' ? 0.9 : 0.5;
      const flip = [799, 820, 830, 851].find((a) => f >= a && f < a + 6), sq = flip != null ? 1 + 0.08 * Math.sin(ramp(f, flip, flip + 6) * 3.14) : 1;
      F('dial' + mode, (p) => dial(p, { mode, k }), [0, 1.55, 0], 1.3 * sq, {}); break; }
    case 'egg1': { const op = ramp(f, 902, 916), st = f < 902 ? 'sleep' : 'wake', s = 1.55;
      F('egg1' + st + q(op, 1) + (st === 'sleep' ? q(((f / 30) % 2) / 2, 1) : 0), (p) => egg(p, { st, open: op, t: f / 30 }), [0, standY(s, 745), 0], s * (st === 'wake' ? 1 + 0.04 * Math.sin(op * 6) : 1), {}); break; }
    case 'egg2': { const u = Math.abs(Math.sin((f - 925) * 0.28)), s = 1.55; F('egg2' + (f % 2), (p) => egg(p, { st: 'excited' }), [0, standY(s, 745) + 0.55 * u, 0], s * (1 + 0.06 * (1 - u)), {}); sparkle(0, 1.6, 0.4, 932, 1.4); break; }
    case 'egg3': { const ice = ramp(f, 982, 1000), s = 1.6, sh = f < 1000 ? 0.04 * Math.sin(f * 1.7) : 0; F('egg3' + q(ice, 1) + (f % 2), (p) => egg(p, { st: ice > 0.5 ? 'rude' : 'excited', ice }), [sh, standY(s, 745), 0], s, {});
      for (let i = 0; i < 7; i++) { const t = ((f * 0.02) + i / 7) % 1; F('sn' + i + q(t, 1), (p) => flake(p, 300, 500, 40, '#ffffff', 9), [-1.3 + i * 0.45, 3.2 - t * 3.0, 0.4], 0.12, { alpha: 0.9 }); } break; }
    case 'rude': { const s = 1.8; F('egg4', (p) => egg(p, { st: 'rude', ice: 1 }), [0, standY(s, 745), 0], s, {}); break; }
    case 'water': { sciB({ expr: 'smile', L: 'hang', R: 'hang' }, [-0.42, 0, -0.3], { s: 0.8 }); F('gl' + q(f * 0.05, 1), (p) => glass(p, { ph: f / 30 }), [0.34, 1.4, 0.2], 0.78 * pop(f, 1055, 10), {}); break; }
    case 'yuck': { const taste = ramp(f, 1119, 1130); mq('y' + (f % 2), { mode: f < 1119 ? 'smug' : 'yuck', w: w2 }, [0.1, 1.4, 0], 1.45, {});
      F('gl2', (p) => glass(p, { ph: 0 }), [-0.7, 1.15, 0.1], 0.7, {});
      if (f >= 1132) for (let i = 0; i < 3; i++) F('sp' + i, (p) => T.fxDrip(p), [0.65 + i * 0.22, 1.4 - 0.5 * ramp(f, 1132, 1146) + i * 0.1, 0.3], 0.14, {}); break; }
    case 'far': { F('esign', (p) => sign(p, 'EVERYWHERE', 64), [0, 1.9, -66], 3.2, {});
      mq('farM', { mode: 'smug', w: w2 }, [0.3, 0.9 + 0.1 * Math.sin(f * 0.2), 0.2], f < 1200 ? 0.9 : 0.01, { alpha: f < 1200 ? 1 : 0 }); break; }
    case 'nope': { const turn = ramp(f, 1304, 1312), gone = ramp(f, 1312, 1329); const look = f < 1261 ? 0 : f < 1304 ? -1 : 0;
      mq('np' + w2 + q(turn, 1), { mode: f < 1294 ? 'smug' : 'shock', w: w2, look }, [lerp(0, 3.4, M.smooth(gone)), 1.1 + 0.12 * Math.sin(f * 0.3) + gone * 1.2, lerp(0.2, -5.0, M.smooth(gone))], 1.35 * (1 - gone * 0.7) * (f < 1304 ? 1 : 1 + 0.3 * Math.sin(turn * 3.14)), {});
      if (f >= 1300) F('npb', (p) => bubble(p, 'NOPE.', 120, '#ffffff'), [-0.55, 2.55, 0.4], 0.6 * pop(f, 1300, 8), {});
      if (f >= 1306) F('spd', (p) => T.fxSpeed(p, ((f - 1306) / 20) % 1), [0.4, 1.4, 0.5], 1.6, { alpha: 1 - ramp(f, 1318, 1329) }); break; }
    case 'proof': { sciA({ expr: 'pained', L: 'up', R: 'hang' }, [-0.42, 0, 0], { s: 0.8 }); F('fd' + q(ramp(f, 1352, 1370), 1), (p) => folder(p, { web: f > 1352 }), [0.3, 1.3 - 0.05 * Math.sin(f * 0.3), 0.1], 0.72 * pop(f, 1330, 10), {});
      if (f >= 1357) F('dust' + q(ramp(f, 1357, 1370), 1), (p) => T.fxDust(p, ramp(f, 1357, 1370)), [0.3, 0.3, 0.3], 0.45, {}); break; }
    case 'talk': { const z = f >= 1391 ? 1 : 0; mq('tk' + z + w2, { mode: z ? 'zip' : 'smug', w: w2 }, [0, 1.15 + 0.05 * Math.sin(f * 0.2), 0], 1.35, {});
      sciA({ expr: 'pained', L: 'cross', R: 'cross', look: 0.3 }, [-0.62, 0, -0.6], { s: 0.7 }); sciB({ expr: 'pained', L: 'cross', R: 'cross', look: -0.3 }, [0.62, 0, -0.6], { s: 0.7 });
      if (f >= 1400) F('swt', (p) => T.fxSweat(p, ((f - 1400) / 20) % 1), [-0.58, 1.7, -0.4], 0.22, {}); break; }
    case 'oct': { if (f >= 1444) F('cal' + (f >= 1473), (p) => calendar(p, { year: f >= 1473 }), [3.0, 1.8 + 0.04 * Math.sin(f * 0.1), -0.2], 1.2 * pop(f, 1444, 10), {}); break; }
    case 'rope': { const drip = f >= 1512; olaf({ expr: 'grin', L: 'hang', R: 'up' }, [-0.45, 0, 0.9], { tint: '#b0bde8', s: 0.85 });
      F('btl2', (p) => bottle(p, { tilt: 1.35 }), [-0.3, 2.45, 0.2], 0.42, {});
      for (let i = 0; i < 4; i++) { const t = ((f * 0.03) + i / 4) % 1; if (f >= 1512) F('dr' + i + q(t, 1), (p) => drop(p), [-0.5 + i * 0.35, 2.1 - t * 1.4, -0.9], 0.12 * (1 - t * 0.2), {}); } break; }
    case 'moths': { olaf({ expr: 'smile', L: 'belly', R: 'belly' }, [-0.5, 0, 0.9], { tint: '#b0bde8', s: 0.85 });
      for (let i = 0; i < 4; i++) { const ph = f * 0.07 + i * 1.7, mx = Math.cos(ph) * 0.8 + 0.1, my = 2.5 + Math.sin(ph * 1.7) * 0.4; F('mt' + i + (f % 4 < 2), (p) => moth(p, { ph: f * 0.4 + i }), [mx, my, -0.6 + Math.sin(ph) * 0.5], 0.32 * pop(f, 1585 + i * 3, 8), {}); } break; }
    case 'mothsX': { const t = pop(f, 1616, 10); F('mX' + (f % 6 < 3), (p) => moth(p, { ph: f * 0.5 }), [0, 1.75, 0.3], 1.5 * t, {}); olaf({ expr: 'joy', L: 'up', R: 'up' }, [-0.85, 0, 0.4], { tint: '#b0bde8', s: 0.7 }); sparkle(0.1, 2.2, 0.5, 1618, 1.6); break; }
    case 'three': { olaf({ expr: f >= 1686 ? 'shock' : 'grin', L: f >= 1686 ? 'cheek' : 'hang', R: f >= 1686 ? 'cheek' : 'up' }, [-0.6, 0, 1.2], { tint: '#b0bde8', s: 0.7 });
      [[1665, -0.5], [1679, 0.0], [1686, 0.5]].forEach(([a, x], i) => { if (f >= a) mq('c' + i + w2 + (f > 1700), { mode: 'shock', w: w2 }, [x, 1.8 + 0.03 * Math.sin(f * 0.3 + i), -0.7], 0.6 * pop(f, a, 8), {}); });
      if (f >= 1686) F('exc', (p) => T.fxExcl(p), [0.1, 2.5, 0.1], 0.35 * pop(f, 1686, 8), {}); break; }
    case 'first': { const cr = ramp(f, 1734, 1752), s = 0.95, brk = f >= 1753;
      F('trF' + q(cr, 1) + brk, (p) => trophy(p, { crack: brk ? 1 : cr }), [0, standY(s, 880), -0.5], s, {});
      if (f >= 1721) mq('fm' + w2, { mode: 'smug', w: w2 }, [0.0, 1.55, -0.3], 0.42 * pop(f, 1721, 10), {}); break; }
    case 'how': { sciA({ expr: 'shock', L: 'hang', R: 'hang' }, [-0.85, 0, -0.5], { s: 0.8 }); sciB({ expr: 'dazed', L: 'hang', R: 'hang' }, [0.85, 0, -0.5], { s: 0.8 });
      F('jar' + w2, (p) => jar(p, { ph: f / 30, w: w2 }), [0, 1.3, 0.2], 1.25, {}); quest(0, 2.6, 0.2, 1801, 0.36); break; }
    case 'cargo': { const sp = worldAt(f).ship; for (let i = 0; i < 3; i++) mq('cg' + i + w2, { mode: 'wave', w: w2 }, [sp.x - 1.4 + i * 3.4, 6.5 + 0.2 * Math.sin(f * 0.3 + i), sp.z + 1.6], 2.0, {});
      if (f >= 1843) F('cgS', (p) => sign(p, 'CARGO', 90, '#f2b13a'), [0.0, 5.8, -9], 1.8 * pop(f, 1843, 10), {}); break; }
    case 'mailed': { const fall = ramp(f, 1871, 1884), y = lerp(5.0, 0, M.easeIn(fall)), s = 1.2, sq = f >= 1884 ? 1 + 0.08 * Math.sin(ramp(f, 1884, 1892) * 6.28) * (1 - ramp(f, 1884, 1892)) : 1;
      F('pc' + q(fall, 1) + (f >= 1891) + w2, (p) => parcel(p, { n: f >= 1891 ? 3 : 0, mode: 'wave', w: w2 }), [0, standY(s, 770) + y, 0], s * sq, {});
      if (f >= 1884) F('dus' + q(ramp(f, 1884, 1896), 1), (p) => T.fxDust(p, ramp(f, 1884, 1896)), [0, 0.2, 0.6], 0.7, {});
      if (f >= 1905) F('dlv', (p) => stampWord(p, 'DELIVERED'), [0.0, 2.0, 0.8], 0.45 * pop(f, 1905, 10), {}); break; }
    case 'sothat': { olaf({ expr: 'dazed', L: 'hip', R: 'hip', look: -0.4 }, [0.5, 0, -1.2]);
      F('trB', (p) => trophy(p, { crack: 1 }), [-0.5, standY(0.7, 880), -0.5], 0.7, {}); break; }
    case 'country': { if (f >= 1958) F('icS', (p) => sign(p, 'ICELAND', 90, '#e8c27a'), [0, 4.2, 4.0], 3.4 * pop(f, 1958, 10), {}); break; }
    case 'safe': { const t = pop(f, 1984, 8); F('zr' + q(((f - 1984) * 0.018) % 1, 2), (p) => zeros(p, { sc: ((f - 1984) * 0.018) % 1 }), [0, 1.7, 0], 1.6 * t, {}); break; }
    case 'final': { const land = ramp(f, 2096, 2126), sit = f >= 2126;
      olaf({ expr: sit ? 'relief' : 'smile', L: 'hang', R: 'reach', lift: q(0.15, 2) }, [-0.25, 0, -0.5], { tint: '#fff0e0' });
      const mx = sit ? 0.3 : lerp(2.6, 0.3, M.smooth(land)), my = sit ? 1.5 : lerp(2.9, 1.5, M.smooth(land)) + 0.2 * Math.sin(f * 0.25);
      if (f >= 2090) F('mf' + (f % 8 < 4) + sit, (p) => moth(p, { ph: sit ? 0.2 + Math.sin(f * 0.05) * 0.1 : f * 0.45 }), [mx, my, -0.2], 0.3, {});
      if (f >= 2139) F('htf' + q(((f - 2139) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 2139) / 30) % 1), [0.3, 2.0, 0], 0.3, {}); break; }
    case 'thumb': { olaf({ expr: 'shock', L: 'cheek', R: 'cheek' }, [-0.5, 0, 0], { s: 0.95 }); mq('th', { mode: 'smug', w: 0 }, [0.5, 1.45, 0.3], 1.2, {}); break; }
  }
  return out;
};
export const fxAt = () => [];
