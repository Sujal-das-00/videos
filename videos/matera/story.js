// "Matera" — shot plan timed to voice.mp3 (74.45 s = 2233 frames @ 30 fps). See PLAN.md. Everything is a pure function of the frame number.
// Voice (frames): 0-96 Italy once ordered thousands out | 113-178 Today, tourists pay to sleep in them | 197-261 1952 in Matera | 271-341 families live in caves | 346-420 sharing one room with donkeys and chickens |
// 432-516 disease, children | 528-601 a law: everybody out | 612-673 the shame of Italy | 687-879 farmer loads table, bed, 3 chickens, walks to the concrete apartment | 890-968 donkey looks at the stairs, sits |
// 978-1011 farmer doesn't blame him | 1023-1152 clerk stamps, "nobody will ever live in those caves again" | 1165-1203 almost right | 1216-1290 silent, years pass | 1301-1409 artists | 1419-1455 strange part |
// 1464-1559 because everyone left nobody modernized it | 1567-1675 other towns rebuilt, this one frozen | 1688-1746 abandoned is what saved it | 1759-1859 UNESCO | 1867-1918 hotels | 1928-2069 fly, bus, sunrise walk |
// 2082-2166 the clerk said... | 2175-2227 book one for the night.   Screen note: the camera looks toward -z in every location, so screen-right is +x.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';
import { donkey, chicken, tableCard, bedCard, suitcase, bundle, keyCard, noticeCard, scrollCard, stampTool, stampMark, paperStack, mallet, easel, clockCard, calendarCard, plaque, hotelSign, busCard, planeCard, signBari, cameraCard, paletteCard, dustPuff, pillow, rr, txt, dp } from './props.js';

export const FPS = 30, TOTAL = 2233, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 111, light: 'gold', loc: 'sassi' },
  { id: 'today1', a: 112, b: 166, light: 'gold', loc: 'sassi' },
  { id: 'today2', a: 167, b: 196, light: 'hotel', loc: 'cave', dress: 'hotel' },
  { id: 'date', a: 197, b: 270, light: 'sepia', loc: 'sassi' },
  { id: 'caves', a: 271, b: 345, light: 'sepia', loc: 'sassi' },
  { id: 'crowd', a: 346, b: 431, light: 'cave', loc: 'cave', dress: 'family' },
  { id: 'sick', a: 432, b: 527, light: 'sick', loc: 'cave', dress: 'sick' },
  { id: 'nail', a: 528, b: 575, light: 'sepia', loc: 'sassi' },
  { id: 'out', a: 576, b: 611, light: 'sepia', loc: 'sassi' },
  { id: 'shame', a: 612, b: 686, light: 'sepia', loc: 'sassi' },
  { id: 'load1', a: 687, b: 760, light: 'sepia', loc: 'sassi' },
  { id: 'load2', a: 761, b: 779, light: 'sepia', loc: 'sassi' },
  { id: 'load3', a: 780, b: 839, light: 'sepia', loc: 'sassi' },
  { id: 'walk', a: 840, b: 889, light: 'concrete', loc: 'estate' },
  { id: 'stairs', a: 890, b: 935, light: 'concrete', loc: 'estate' },
  { id: 'sit', a: 936, b: 977, light: 'concrete', loc: 'estate' },
  { id: 'shrug', a: 978, b: 1022, light: 'concrete', loc: 'estate' },
  { id: 'stamp', a: 1023, b: 1084, light: 'office', loc: 'office', view: 'dim' },
  { id: 'clerk', a: 1085, b: 1164, light: 'office', loc: 'office', view: 'dim' },
  { id: 'almost', a: 1165, b: 1215, light: 'dusk', loc: 'sassi' },
  { id: 'silent', a: 1216, b: 1263, light: 'dusk', loc: 'sassi' },
  { id: 'years', a: 1264, b: 1300, light: 'dusk', loc: 'sassi' },
  { id: 'artists1', a: 1301, b: 1360, light: 'gold', loc: 'sassi' },
  { id: 'artists2', a: 1361, b: 1418, light: 'gold', loc: 'sassi' },
  { id: 'strange', a: 1419, b: 1463, light: 'gold', loc: 'sassi' },
  { id: 'left', a: 1464, b: 1514, light: 'gold', loc: 'sassi' },
  { id: 'builder', a: 1515, b: 1566, light: 'gold', loc: 'sassi' },
  { id: 'townb', a: 1567, b: 1621, light: 'cloud', loc: 'townB' },
  { id: 'frozen', a: 1622, b: 1687, light: 'frozen', loc: 'sassi' },
  { id: 'saved', a: 1688, b: 1758, light: 'gold', loc: 'sassi' },
  { id: 'unesco', a: 1759, b: 1866, light: 'bright', loc: 'sassi' },
  { id: 'hotels', a: 1867, b: 1927, light: 'bright', loc: 'sassi' },
  { id: 'fly', a: 1928, b: 1981, light: 'bright', loc: 'sassi' },
  { id: 'bus', a: 1982, b: 2025, light: 'bright', loc: 'sassi' },
  { id: 'sunrise', a: 2026, b: 2081, light: 'sunrise', loc: 'sassi' },
  { id: 'clerk2', a: 2082, b: 2166, light: 'office', loc: 'office', view: 'lit' },
  { id: 'book', a: 2167, b: 2232, light: 'hotel', loc: 'cave', dress: 'hotel' },
  { id: 'thumb', a: 5000, b: 5000, light: 'sepia', loc: 'sassi' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => {
  T.OUTFITS.farmer = { tunic: '#8a6a4a', skin: '#f1c9a0', cap: '#5f5036', moustache: '#3a2a20', stout: true };
  T.OUTFITS.wife = { tunic: '#b55a4a', skin: '#f5c9a0', hair: '#2b211c', dress: '#7a9ab8' };
  T.OUTFITS.grandpa = { tunic: '#6e6a58', skin: '#f3d6bb', beard: '#f4f1ea', brows: '#f4f1ea', cap: '#3d3a36' };
  T.OUTFITS.kid = { tunic: '#d9a441', skin: '#f5c9a0', hair: '#3a2a20' };
  T.OUTFITS.mother = { tunic: '#8a5a7a', skin: '#f5c9a0', hair: '#3a2a20', dress: '#b98aa8' };
  T.OUTFITS.doctor = { tunic: '#f4f1ea', skin: '#f5c9a0', cap: '#f4f1ea', moustache: '#3a2a20' };
  T.OUTFITS.clerk = { tunic: '#3b3f55', skin: '#f1d0b0', hair: '#cfcfcf', moustache: '#8a8a8a', stout: true };
  T.OUTFITS.official = { tunic: '#2a2f44', skin: '#f1d0b0', hair: '#1e1714', toga: '#2f8a4a', moustache: '#1e1714', stout: true };
  T.OUTFITS.artistA = { tunic: '#4a6fa5', skin: '#f5c9a0', cap: '#d62b2b', moustache: '#4a3020' };
  T.OUTFITS.artistB = { tunic: '#c06fb0', skin: '#ecd0b6', cap: '#f4d03f', dress: '#e6a0c8' };
  T.OUTFITS.builder = { tunic: '#e8873a', skin: '#f5c9a0', cap: '#f2c230', moustache: '#3a2a20' };
  T.OUTFITS.host = { tunic: '#f4f1ea', skin: '#f5c9a0', hair: '#1e1714', apron: '#7a1f2b', moustache: '#1e1714' };
  T.OUTFITS.tourist2 = { tunic: '#2aa097', skin: '#ecd0b6', hair: '#3a2a20', dress: '#f0c070', pack: '#f0a02a' };
};

// ---------- light ----------
const GOLD = { az: 40, el: 50, sky: '#e8f2ff', ground: '#c9a070', hemi: 1.1, sun: '#fff0d0', sunI: 2.3, fog: '#f4e6cc', fogNear: 60, fogFar: 520, skyTop: '#3f8ae0', skyHor: '#e0eefc', sat: 1.12, vig: 0.24, shadowExt: 22, tint: '#ffffff', ink: 0 };
export const LIGHTS = {
  gold: GOLD,
  sepia: { ...GOLD, sky: '#f2e4c8', ground: '#b89a6c', hemi: 1.1, sun: '#ffe2b0', sunI: 2.1, fog: '#eed9b4', skyTop: '#d8c08a', skyHor: '#f2e2c0', sat: 0.8, vig: 0.38, gain: '#fff0d6', tint: '#f6e8d0' },
  hotel: { ...GOLD, az: 70, el: 40, sky: '#fff0d8', ground: '#d8b080', hemi: 1.25, sun: '#ffe3b0', sunI: 1.2, fog: '#fbe9c8', fogNear: 30, fogFar: 140, skyTop: '#ffd9a0', skyHor: '#ffe9c4', sat: 1.14, vig: 0.3, shadowExt: 10, tint: '#fff4e4' },
  cave: { ...GOLD, az: 60, el: 38, sky: '#e8d2b0', ground: '#a88a60', hemi: 0.95, sun: '#ffe0a8', sunI: 1.3, fog: '#d8c2a0', fogNear: 20, fogFar: 120, skyTop: '#d8b888', skyHor: '#e8d0a8', sat: 0.9, vig: 0.4, shadowExt: 10, tint: '#f6e6cc' },
  sick: { ...GOLD, az: 60, el: 30, sky: '#7a6a5c', ground: '#5a4a3c', hemi: 0.62, sun: '#ffb870', sunI: 0.55, fog: '#4a3e34', fogNear: 14, fogFar: 70, skyTop: '#5a4a3e', skyHor: '#6a5a4c', sat: 0.62, vig: 0.62, gain: '#fff0e0', shadowExt: 8, tint: '#b8a89a' },
  concrete: { ...GOLD, sky: '#c8d0d6', ground: '#8e9296', hemi: 1.25, sun: '#f0f2f4', sunI: 1.1, fog: '#c4ccd2', fogNear: 40, fogFar: 260, skyTop: '#a8b6c2', skyHor: '#d2dae0', sat: 0.55, vig: 0.4, gain: '#f2f6fa', tint: '#dde2e6', shadowExt: 18 },
  office: { ...GOLD, az: 20, el: 55, sky: '#f0ead8', ground: '#bfa684', hemi: 1.3, sun: '#fff4dc', sunI: 1.4, fog: '#e8e0cc', fogNear: 30, fogFar: 160, skyTop: '#c8d0d8', skyHor: '#e8e4d4', sat: 0.92, vig: 0.34, shadowExt: 12, tint: '#f4f0e4' },
  dusk: { ...GOLD, az: 200, el: 10, sky: '#a8b4d8', ground: '#7a6a7a', hemi: 0.82, sun: '#ffa078', sunI: 1.1, fog: '#8e96b8', fogNear: 30, fogFar: 300, skyTop: '#4a5a98', skyHor: '#e8a888', sat: 0.82, vig: 0.5, gain: '#f4ecf8', tint: '#cfd3ee', sunDisc: '#ffb890', sunSize: 0.004 },
  night: { ...GOLD, az: 200, el: 6, sky: '#4a5688', ground: '#3a3a58', hemi: 0.55, sun: '#8a98d8', sunI: 0.7, fog: '#2a3258', fogNear: 20, fogFar: 200, skyTop: '#141c40', skyHor: '#3a4478', sat: 0.7, vig: 0.62, tint: '#9aa6d8' },
  frozen: { ...GOLD, sky: '#d8ecff', ground: '#9ab0c8', hemi: 1.15, sun: '#e8f4ff', sunI: 1.7, fog: '#dcecf8', skyTop: '#7ab0e8', skyHor: '#e4f2ff', sat: 0.62, vig: 0.3, gain: '#e8f4ff', tint: '#d6e6f8' },
  bright: { ...GOLD, hemi: 1.2, sunI: 2.5, skyTop: '#2f86e8', skyHor: '#d4ecff', sat: 1.22, vig: 0.2, tint: '#ffffff' },
  sunrise: { ...GOLD, az: 250, el: 12, sky: '#ffd8c0', ground: '#d8a888', hemi: 1.0, sun: '#ffb070', sunI: 2.4, fog: '#ffd2b0', fogNear: 40, fogFar: 400, skyTop: '#f4a07a', skyHor: '#ffd8b0', sat: 1.2, vig: 0.3, gain: '#fff0e8', tint: '#ffe8d8', sunDisc: '#fff0c8', sunSize: 0.006 },
  cloud: { ...GOLD, sky: '#dfe4ea', ground: '#a8a498', hemi: 1.25, sun: '#f6f6f2', sunI: 1.3, fog: '#d8dde4', fogNear: 50, fogFar: 380, skyTop: '#b8c6d6', skyHor: '#e6ecf2', sat: 0.8, vig: 0.3, tint: '#f0f2f4' },
};
const hexv = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, t) => '#' + hexv(a).map((v, i) => Math.round(lerp(v, hexv(b)[i], t)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, t) => { const o = { ...A }; for (const k of Object.keys(B)) { if (typeof A[k] === 'number' && typeof B[k] === 'number') o[k] = lerp(A[k], B[k], t); else if (typeof A[k] === 'string' && typeof B[k] === 'string' && A[k][0] === '#' && B[k][0] === '#') o[k] = mixHex(A[k], B[k], t); else if (t > 0.5) o[k] = B[k]; } return o; };
export const lightFor = (S, f) => {
  if (S.id === 'almost') return mixL(LIGHTS.sepia, LIGHTS.dusk, ramp(f, 1165, 1200));
  if (S.id === 'silent') return mixL(LIGHTS.dusk, LIGHTS.night, ramp(f, 1216, 1263) * 0.7);
  if (S.id === 'years') { const t = (f - 1264) / 36; return t < 0.5 ? mixL(LIGHTS.night, LIGHTS.dusk, t * 2) : mixL(LIGHTS.dusk, LIGHTS.gold, (t - 0.5) * 2 * 0.6); }
  if (S.id === 'frozen') return mixL(LIGHTS.gold, LIGHTS.frozen, M.smooth(ramp(f, 1622, 1650)));
  if (S.id === 'saved') return mixL(LIGHTS.frozen, LIGHTS.gold, M.smooth(ramp(f, 1688, 1716)));
  if (S.id === 'sunrise') return mixL(LIGHTS.sunrise, LIGHTS.gold, ramp(f, 2026, 2081) * 0.5);
  if (S.id === 'artists1') return mixL(LIGHTS.dusk, LIGHTS.gold, ramp(f, 1301, 1316));
  return { ...LIGHTS[S.light] };
};

// ---------- locations ----------
const LOCX = { sassi: 0, cave: 200, office: -200, estate: 400, townB: 600 };
const base = (S) => LOCX[S.loc];
const A = (loc, p) => [LOCX[loc] + p[0], p[1], p[2]];
const pop = (f, a, d = 10) => M.back(ramp(f, a, a + d));
const mv = (f, a, b, x0, x1) => lerp(x0, x1, M.smooth(ramp(f, a, b)));

// ---------- cameras ----------
const K = (f, loc, pos, look, fov, extra = {}) => ({ f, pos: A(loc, pos), look: A(loc, look), fov, ...extra });
const CAMS = {
  hook: [K(0, 'sassi', [-1.2, 1.7, 7.5], [0, 1.3, -7], 50), K(48, 'sassi', [-0.3, 1.2, 2.2], [0.1, 1.1, -6], 40), K(111, 'sassi', [0.5, 1.0, -0.4], [0.25, 1.05, -4.8], 34)],
  today1: [K(112, 'sassi', [0.5, 1.2, -0.2], [0, 1.0, -5.6], 42), K(166, 'sassi', [0.3, 1.15, -1.4], [0, 1.0, -5.6], 36)],
  today2: [K(167, 'cave', [0.7, 1.4, 0.4], [0.1, 1.0, -4.6], 38), K(196, 'cave', [0.4, 1.3, -0.6], [0.1, 1.05, -4.6], 32)],
  date: [K(197, 'sassi', [2.0, 1.2, 4.0], [3.0, 1.4, -4], 52), K(270, 'sassi', [2.6, 1.2, 2.8], [3.1, 1.4, -4], 48)],
  caves: [K(271, 'sassi', [0.0, 1.2, 4.6], [0, 1.6, -7.5], 56), K(345, 'sassi', [0.0, 1.3, 3.0], [0, 1.7, -7.5], 56)],
  crowd: [K(346, 'cave', [0.3, 1.1, 4.8], [0.0, 0.8, -4], 46), K(431, 'cave', [0.1, 1.05, 3.8], [0.0, 0.85, -4], 42)],
  sick: [K(432, 'cave', [-0.6, 1.2, 2.0], [-0.6, 0.8, -3.4], 42), K(527, 'cave', [-0.5, 1.1, 1.0], [-0.6, 0.85, -3.4], 36)],
  nail: [K(528, 'sassi', [1.2, 1.1, -1.4], [0, 1.3, -7.0], 36), K(575, 'sassi', [0.7, 1.1, -2.4], [0, 1.35, -7.0], 30)],
  out: [K(576, 'sassi', [0.8, 1.0, 2.0], [0.8, 1.0, -5], 46), K(611, 'sassi', [1.0, 1.0, 1.4], [1.0, 1.0, -5], 44)],
  shame: [K(612, 'sassi', [3.0, 1.4, 3.6], [3.0, 1.5, -2.4], 34), K(686, 'sassi', [3.0, 1.4, 2.6], [3.1, 1.6, -2.4], 30)],
  load1: [K(687, 'sassi', [-0.1, 1.2, 2.4], [-0.1, 0.95, -4.8], 42), K(760, 'sassi', [-0.2, 1.2, 2.0], [-0.2, 0.95, -4.8], 40)],
  load2: [K(761, 'sassi', [-0.2, 1.3, 1.2], [-0.2, 1.1, -4.8], 38), K(779, 'sassi', [-0.2, 1.3, 1.0], [-0.2, 1.15, -4.8], 37)],
  load3: [K(780, 'sassi', [0.0, 1.4, 2.2], [-0.1, 1.15, -4.8], 42), K(839, 'sassi', [-0.1, 1.4, 1.8], [-0.2, 1.2, -4.8], 40)],
  walk: [K(840, 'estate', [-0.2, 1.1, 2.8], [1.1, 0.9, -5], 42), K(889, 'estate', [3.0, 1.2, 2.8], [4.4, 1.0, -5], 42)],
  stairs: [K(890, 'estate', [9.4, 0.5, -2.6], [10.8, 0.7, -7], 42), K(935, 'estate', [9.6, 0.7, -3.2], [11.0, 3.2, -10], 48)],
  sit: [K(936, 'estate', [9.6, 1.0, 1.4], [9.6, 0.75, -6.5], 44), K(977, 'estate', [9.6, 1.0, 0.8], [9.7, 0.75, -6.5], 42)],
  shrug: [K(978, 'estate', [9.6, 1.0, 1.2], [9.5, 0.7, -6.2], 42), K(1022, 'estate', [9.6, 1.0, 0.6], [9.6, 0.75, -6.2], 40)],
  stamp: [K(1023, 'office', [0.2, 1.6, 2.2], [0.0, 0.95, -3.0], 42), K(1084, 'office', [0.1, 1.5, 1.2], [0.0, 1.0, -3], 38)],
  clerk: [K(1085, 'office', [0.6, 1.4, 0.2], [0.6, 1.3, -3.4], 32), K(1164, 'office', [0.8, 1.6, 0.6], [1.0, 1.5, -3.8], 40)],
  almost: [K(1165, 'sassi', [2.2, 1.1, 2.4], [3.2, 1.5, -4], 42), K(1215, 'sassi', [1.8, 1.6, 4.2], [2.6, 2.2, -8], 46)],
  silent: [K(1216, 'sassi', [-8, 1.2, 1.0], [2, 2.0, -8], 50), K(1263, 'sassi', [-3, 1.2, 0.6], [4, 2.0, -8], 46)],
  years: [K(1264, 'sassi', [1.6, 1.3, 3.0], [3.3, 1.9, -4], 48), K(1300, 'sassi', [2.2, 1.4, 2.2], [3.3, 1.9, -3.2], 42)],
  artists1: [K(1301, 'sassi', [-2.2, 0.6, 1.0], [0.5, 1.5, -6], 50), K(1360, 'sassi', [-0.8, 0.7, 0.2], [1.0, 1.4, -5.5], 44)],
  artists2: [K(1361, 'sassi', [0.4, 1.2, 2.6], [1.0, 1.0, -4.6], 44), K(1418, 'sassi', [0.7, 1.2, 1.8], [1.0, 1.0, -4.6], 42)],
  strange: [K(1419, 'sassi', [0.3, 1.2, -0.4], [0.2, 1.2, -4.6], 32), K(1463, 'sassi', [-0.5, 1.2, -0.9], [0.4, 1.25, -4.6], 34)],
  left: [K(1464, 'sassi', [-0.4, 1.0, 0.2], [0.5, 1.1, -4.5], 36), K(1514, 'sassi', [0.2, 1.0, -0.4], [0.8, 1.1, -4.5], 34)],
  builder: [K(1515, 'sassi', [1.4, 1.0, 0.0], [0.2, 1.0, -4.8], 40), K(1566, 'sassi', [1.0, 1.0, -0.4], [0.4, 1.0, -4.8], 36)],
  townb: [K(1567, 'townB', [1.6, 1.6, 4.5], [0, 2.8, -8], 42), K(1621, 'townB', [0.4, 2.2, 3.6], [0, 3.2, -9], 40)],
  frozen: [K(1622, 'sassi', [-0.5, 1.2, 1.4], [-0.5, 1.2, -4.6], 40), K(1687, 'sassi', [-0.4, 1.2, 0.8], [-0.4, 1.2, -4.6], 36)],
  saved: [K(1688, 'sassi', [3.4, 1.5, 2.4], [3.4, 1.9, -2.4], 34), K(1758, 'sassi', [1.0, 1.8, 6.0], [2.4, 2.6, -8], 46)],
  unesco: [K(1759, 'sassi', [0.2, 1.1, -0.4], [0.2, 1.3, -7], 42), K(1866, 'sassi', [0.2, 1.2, -1.2], [0.2, 1.4, -7], 38)],
  hotels: [K(1867, 'sassi', [1.0, 1.3, 0.4], [0.2, 1.7, -7], 44), K(1927, 'sassi', [0.5, 1.2, -1.2], [0.1, 1.7, -7], 38)],
  fly: [K(1928, 'sassi', [-0.4, 0.9, 0.8], [0.4, 3.0, -6], 54), K(1981, 'sassi', [0.6, 1.0, 0.8], [0.4, 2.8, -6], 52)],
  bus: [K(1982, 'sassi', [-0.6, 1.0, 3.2], [0.1, 1.0, -4], 46), K(2025, 'sassi', [0.5, 1.0, 2.6], [0.6, 1.0, -4], 42)],
  sunrise: [K(2026, 'sassi', [-2.4, 1.1, 2.6], [0, 1.2, -5], 42), K(2081, 'sassi', [1.2, 1.2, 1.8], [1.6, 1.2, -5], 38)],
  clerk2: [K(2082, 'office', [0.6, 1.4, 0.8], [0.6, 1.3, -3.4], 34), K(2166, 'office', [0.7, 1.6, 0.9], [0.9, 1.8, -4.4], 38)],
  book: [K(2167, 'cave', [0.7, 1.4, 0.2], [0.1, 1.0, -4.6], 38), K(2232, 'cave', [1.3, 1.7, 2.6], [0.1, 1.0, -4.6], 44)],
  thumb: [K(5000, 'sassi', [0.3, 1.5, -0.2], [0.1, 1.6, -4.4], 38)],
};
const KICKS = [536, 548, 560, 632, 735, 770, 950, 1052, 1580, 1720].map((f) => ({ f, a: 0.05 }));
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0004, kicks: KICKS });
  const b = base(S); c.shadowAt = [c.look[0], 0, c.look[2]];
  const fl = (a, d, v) => (f >= a && f < a + d ? v * (1 - (f - a) / d) : 0);
  c.flash = Math.max(fl(632, 6, 0.55), fl(1052, 6, 0.5), fl(1580, 6, 0.4), fl(1720, 10, 0.5), fl(2060, 4, 0.3), fl(735, 4, 0.2), fl(950, 5, 0.25));
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const TGT = (id) => { const c = CAMS[id]; return c[c.length - 1].look; };
export const dofAt = (f) => { const S = shotAt(f), c = camAt(f); return { focus: Math.min(dist(c.pos, c.look), 60), cinf: ['fly', 'saved', 'silent', 'caves', 'date', 'years', 'hook'].includes(S.id) ? 3 : 6 }; };

// ---------- the world's per-frame state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  let weeds = 0;
  if (f >= 1165 && f < 1216) weeds = lerp(0, 0.12, ramp(f, 1165, 1216));
  else if (f >= 1216 && f < 1264) weeds = lerp(0.12, 0.45, ramp(f, 1216, 1264));
  else if (f >= 1264 && f < 1301) weeds = lerp(0.45, 1.0, M.smooth(ramp(f, 1264, 1300)));
  else if (f >= 1301 && f < 1620) weeds = lerp(1.0, 0.6, ramp(f, 1301, 1620));
  else if (f >= 1620 && f < 1760) weeds = lerp(0.6, 0.25, ramp(f, 1620, 1760));
  else if (f >= 1760) weeds = 0.1;
  const o = S.id === 'townb' ? 1 - M.easeIn(ramp(f, 1580, 1598)) : 1, n = S.id === 'townb' ? M.back(ramp(f, 1598, 1616)) : 0;
  return { loc: S.loc, dress: S.dress, view: S.view, weeds, old: o, box: n };
};

// ---------- card helpers ----------
const INKC = '#241726';
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
/** a prop card: design centre (300,500) lands at world height pos[1] */
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.069 * s, z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const tintOf = (S) => LIGHTS[S.light].tint;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintOf(S), b = base(S);
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...id(o.seed ?? 3), ...o }, [b + pos[0], pos[1], pos[2]], { tint, ...extra }));
  const F = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, [b + pos[0], pos[1], pos[2]], s, { tint: '#ffffff', ...extra }));
  /** a donkey standing on the ground at pos (feet y = pos[1]) */
  const D = (o, pos, s = 1.15, extra = {}) => out.push({ key: 'dk' + JSON.stringify(o), draw: (p) => donkey(p, o), x: b + pos[0], y: pos[1] - 0.1575 * s, z: pos[2], s, tint, ...extra });
  const hen = (o, pos, s = 0.55, extra = {}) => out.push({ key: 'hn' + JSON.stringify(o), draw: (p) => chicken(p, 300, 700, 1, o), x: b + pos[0], y: pos[1] - (1000 - 700) * 0.00225 * s + 0.05625 * s, z: pos[2], s, tint, ...extra });
  const walkPh = (a) => q(((f - a) * 0.045) % 1, 2);
  const coin = (k, pos, s = 0.2) => F('cn' + k, (p) => { p.ell(300, 500, 70, 70 * (0.35 + 0.65 * Math.abs(Math.cos(k * 3))), '#f2c94c', 9); p.ell(300, 500, 28, 28 * (0.35 + 0.65 * Math.abs(Math.cos(k * 3))), '#c9972a', 4); }, pos, s, {});
  const frame = (a) => f - a;

  const SX = 3.4;                                         // the MATERA signpost (x)
  const tumble = (x, y, z) => F('tum', (p) => { for (let i = 0; i < 9; i++) { const a = i * 2.4; p.stroke([[300 + Math.cos(a) * 60, 500 + Math.sin(a) * 60], [300 + Math.cos(a + 1.6) * 80, 500 + Math.sin(a + 1.6) * 80]], 7, '#8a6a3a'); } p.ell(300, 500, 70, 70, null, 6); }, [x, y, z], 0.8, { blob: true });
  const shameMark = (a = 1, s = 0.85) => F('shm', (p) => stampMark(p, { t: 'SHAME', size: 150, a }), [SX, 1.9, -2.15], s, { rot: 0 });
  switch (S.id) {
    case 'hook': {
      const t = ramp(f, 0, 84), fz = lerp(-7.0, -4.3, M.smooth(t)), fx = lerp(0, 0.35, M.smooth(t)), moving = f < 90;
      P('farmer', { seed: 5, expr: f < 60 ? 'stern' : 'relief', L: 'up', R: 'up', step: moving ? walkPh(0) : 0 }, [fx, 0, fz]);
      F('tbl', (p) => tableCard(p), [fx, 1.98, fz + 0.02], 0.8, {});
      hen({ flap: 0.5 + 0.5 * Math.sin(f * 0.8), beakOpen: 1 }, [fx + 0.1, 2.4, fz + 0.04], 0.4, {});
      const wx = mv(f, 0, 111, -6, -2.0), wz = mv(f, 0, 111, -6.6, -5.0);
      P('wife', { seed: 8, expr: 'pained', L: 'up', R: 'up', step: walkPh(5) }, [wx, 0, wz]);
      F('bnd', (p) => bundle(p), [wx, 1.95, wz + 0.02], 0.6, {});
      const gx = mv(f, 0, 111, 6.2, 3.0), gz = mv(f, 0, 111, -6.6, -4.6);
      P('grandpa', { seed: 9, expr: 'neutral', L: 'belly', R: 'belly', step: walkPh(9) }, [gx, 0, gz], { s: 0.95 });
      hen({ flap: 0.3 + 0.3 * Math.sin(f * 0.6) }, [gx - 0.1, 0.85, gz + 0.04], 0.4, {});
      P('official', { seed: 4, expr: 'stern', R: 'point', L: 'hip' }, [1.5, 0, -3.3], { s: 0.95 });
      break; }
    case 'today1': {
      P('tourist', { seed: 5, expr: f < 134 ? 'grin' : 'laugh', R: f < 150 ? 'reach' : 'hang', lift: 0.2 }, [-0.45, 0, -5.4]);
      F('sut', (p) => suitcase(p), [-0.95, 0.32, -5.0], 0.5, { blob: true });
      P('host', { seed: 8, expr: 'smile', R: f > 150 ? 'reach' : 'hang', L: 'belly', lift: 0.1 }, [0.5, 0, -5.5]);
      for (let i = 0; i < 3; i++) { const t0 = 126 + i * 6, t = ramp(f, t0, t0 + 18); if (t > 0 && t < 1) coin(i * 2 + 1, [lerp(-0.2, 0.3, t), 1.2 + 0.4 * Math.sin(t * Math.PI), -5.3], 0.2); }
      if (f >= 148) { const t = ramp(f, 148, 164); F('key', (p) => keyCard(p), [lerp(0.4, -0.2, M.smooth(t)), lerp(1.3, 1.2, t), -5.2], 0.3 * pop(f, 148, 6), {}); }
      if (f >= 132) F('spk' + q(((f - 132) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 132) / 30) % 1), [0.1, 1.5, -5.2], 0.7, {});
      break; }
    case 'today2': {
      P('tourist', { seed: 5, expr: 'snore', L: 'hang', R: 'hang' }, [0.1, 0.5, -4.5], { s: 0.85 });
      F('zzz' + q(((f - 167) / 40) % 1, 1), (p) => T.fxZ(p, ((f - 167) / 40) % 1), [-0.7, 1.75, -4.4], 0.5, {});
      F('spk', (p) => T.fxSparkle(p, ((f - 167) / 36) % 1), [1.0, 1.5, -4.2], 0.5, {});
      break; }
    case 'date': {
      const cal = pop(f, 205, 14);
      F('cal', (p) => calendarCard(p, '1952'), [SX, 3.0, -2.2], 0.55 * cal, { alpha: clamp(cal * 2) });
      P('farmer', { seed: 5, expr: 'neutral', R: 'hang', L: 'hang' }, [SX - 1.3, 0, -3.4], { s: 0.9 });
      P('wife', { seed: 8, expr: 'neutral', R: 'belly', L: 'hang' }, [SX - 2.2, 0, -3.8], { s: 0.85 });
      P('grandpa', { seed: 9, expr: 'neutral', R: 'hang', L: 'hang', step: walkPh(197) }, [mv(f, 197, 270, 8, 4.6), 0, -3.2], { s: 0.9, flip: true });
      break; }
    case 'caves': {
      const pk = (t0) => ramp(f, t0, t0 + 12);
      P('farmer', { seed: 5, expr: 'smile', R: 'wave', L: 'hang', wv: f * 0.4 }, [-0.35, 0, -7.3], { s: 0.9 * (0.4 + 0.6 * M.back(pk(271))), alpha: clamp(pk(271) * 3) });
      P('grandpa', { seed: 9, expr: 'neutral', R: 'hang', L: 'hang' }, [0.5, 0, -7.3], { s: 0.85 * (0.4 + 0.6 * M.back(pk(280))), alpha: clamp(pk(280) * 3) });
      P('kid', { seed: 7, expr: 'laugh', R: 'wave', L: 'hang', wv: f * 0.5 }, [-3.0, 1.9, -7.7], { s: 0.5 * (0.4 + 0.6 * M.back(pk(290))), alpha: clamp(pk(290) * 3), blob: false });
      P('mother', { seed: 4, expr: 'smile', R: 'wave', L: 'hang', wv: f * 0.45 + 1 }, [3.0, 1.9, -7.7], { s: 0.55 * (0.4 + 0.6 * M.back(pk(300))), alpha: clamp(pk(300) * 3), blob: false });
      P('wife', { seed: 8, expr: 'smile', R: 'wave', L: 'hang', wv: f * 0.4 + 2 }, [-6.0, 0, -7.3], { s: 0.9 * (0.4 + 0.6 * M.back(pk(310))), alpha: clamp(pk(310) * 3) });
      P('kid', { seed: 6, expr: 'grin', R: 'up', L: 'hang' }, [6.0, 0, -7.3], { s: 0.55 * (0.4 + 0.6 * M.back(pk(318))), alpha: clamp(pk(318) * 3) });
      break; }
    case 'crowd': {
      P('grandpa', { seed: 9, expr: 'relief', R: 'belly', L: 'hang' }, [-1.8, 0, -4.6], { s: 0.95 });
      P('mother', { seed: 4, expr: 'smile', R: 'belly', L: 'hang' }, [-0.7, 0, -5.0], { s: 0.95 });
      P('kid', { seed: 7, expr: 'laugh', R: 'up', L: 'hang' }, [0.5, 0, -4.4], { s: 0.6 });
      hen({ flap: Math.max(0, Math.sin(f * 0.5)) * 0.6 }, [0.52, 1.14 + 0.03 * Math.sin(f * 0.5), -4.3], 0.4, {});
      hen({ look: 1 }, [-1.25, 1.07, -3.6], 0.4, {});
      D({ pose: 'stand', eye: 'open', mouth: 1, chew: 1, headUp: 0 }, [1.7, 0, -4.4], 1.15, { flip: true });
      break; }
    case 'sick': {
      P('kid', { seed: 7, expr: f > 469 ? 'nervous' : 'dazed', L: 'hang', R: 'hang' }, [-0.1, 0.84, -3.5], { s: 0.55, roll: Math.PI / 2 });
      P('mother', { seed: 4, expr: 'nervous', R: f > 500 ? 'cheek' : 'reach', L: 'hang' }, [-1.3, 0, -4.4], { s: 0.9 });
      P('doctor', { seed: 6, expr: 'nervous', R: 'hang', L: 'belly' }, [0.5, 0, -4.4], { s: 0.9, flip: true });
      if (f % 60 < 24 && f < 500) F('cgh', (p) => T.fxPuff(p, (f % 60) / 24), [-0.45, 1.0, -3.0], 0.3, { alpha: 0.9 });
      break; }
    case 'nail': {
      const sw = [536, 548, 560].some((x) => f >= x - 5 && f < x) ? -0.9 : 0.4;
      F('ntc', (p) => noticeCard(p), [0, 1.55, -7.8], 0.55 * pop(f, 528, 8), {});
      P('official', { seed: 4, expr: 'stern', R: 'up', L: 'hip' }, [-0.75, 0, -6.4]);
      F('ham', (p) => mallet(p, sw), [-0.25, 1.75, -6.3], 0.5, {});
      P('wife', { seed: 8, expr: 'pained', R: 'belly', L: 'hang' }, [1.5, 0, -5.4], { s: 0.9 });
      P('kid', { seed: 7, expr: 'pained', R: 'hang', L: 'hang' }, [2.0, 0, -5.2], { s: 0.6 });
      [536, 548, 560].forEach((x) => { if (f >= x && f < x + 6) F('hb' + x, (p) => T.fxBurst(p, (f - x) / 6, '#fff3b0', 8, 30, 160), [0, 1.55, -7.6], 0.5, {}); });
      break; }
    case 'out': {
      P('official', { seed: 4, expr: 'stern', R: 'point', L: 'hip' }, [-0.9, 0, -5.4]);
      [['wife', 8, 0.9], ['grandpa', 9, 0.9], ['kid', 7, 0.6], ['mother', 4, 0.9]].forEach(([who, seed, s], i) => { const t0 = 580 + i * 5, x = lerp(-0.3 + i * 0.3, 3.2, M.smooth(ramp(f, t0, t0 + 60))), z = -4.2 - i * 0.4;
        P(who, { seed, expr: 'pained', R: 'belly', L: 'belly', step: walkPh(t0) }, [x, 0, z], { s }); F('bn' + i, (p) => bundle(p), [x - 0.05, 0.55 * s + 0.2, z + 0.03], 0.3 * s, {}); });
      break; }
    case 'shame': {
      const hitT = f >= 632, k = M.easeIn(ramp(f, 622, 632));
      P('official', { seed: 4, expr: hitT ? 'smile' : 'stern', R: 'up', L: 'hip' }, [SX - 1.1, 0, -2.0], { s: 0.9 });
      F('st', (p) => stampTool(p, { ink: 1 }), [lerp(SX - 0.55, SX - 0.05, k), lerp(2.6, 1.95, k), -2.1], 0.6, { alpha: f < 646 ? 1 : clamp(1 - (f - 646) / 8) });
      if (hitT) F('shm', (p) => stampMark(p, { t: 'SHAME', size: 150 }), [SX, 1.9, -2.15], 0.85 * (1 + 0.4 * (1 - M.back(ramp(f, 632, 640)))), { alpha: clamp((f - 631) / 3), order: 6, rot: 0 });
      if (f >= 632 && f < 640) F('shb', (p) => T.fxBurst(p, (f - 632) / 8, '#ffffff', 10, 40, 220), [SX, 1.9, -2.1], 0.9, {});
      if (f >= 652) P('kid', { seed: 7, expr: 'pained', R: 'hang', L: 'hang' }, [SX + 1.4, 0, -2.0], { s: 0.6 });
      if (f >= 652) P('wife', { seed: 8, expr: 'pained', R: 'cheek', L: 'hang' }, [SX + 2.0, 0, -2.4], { s: 0.9 });
      break; }
    case 'load1': {
      const lift = ramp(f, 689, 702), fly = M.smooth(ramp(f, 704, 735)), land = f >= 735, sq = land ? M.back(ramp(f, 735, 744)) * 0.35 : 0;
      D({ pose: 'stand', eye: land ? 'wide' : 'open', squat: sq, load: { table: land }, ears: land ? 1 : 0 }, [-0.9, 0, -4.8], 1.15, {});
      P('farmer', { seed: 5, expr: land ? 'grin' : 'stern', L: f < 735 ? 'up' : 'hip', R: f < 735 ? 'up' : 'hip' }, [0.7, 0, -4.6]);
      if (!land) F('tbl', (p) => tableCard(p), [lerp(0.7, -0.9, fly), f < 704 ? lerp(0.36, 1.98, M.smooth(lift)) : lerp(1.98, 1.2, fly) + 0.8 * Math.sin(fly * Math.PI), -4.6], 0.8, {});
      if (f >= 735 && f < 745) F('dst', (p) => dustPuff(p, (f - 735) / 10), [-0.9, 0.6, -4.4], 0.6, {});
      break; }
    case 'load2': {
      const up = M.smooth(ramp(f, 763, 774)), land = f >= 774;
      D({ pose: 'stand', eye: 'wide', squat: 0.55 + (land ? 0.2 : 0), load: { table: true, bed: land }, ears: 1, sway: Math.sin(f * 0.7) }, [-0.9, 0, -4.8], 1.15, {});
      P('farmer', { seed: 5, expr: 'grin', L: land ? 'hip' : 'up', R: land ? 'hip' : 'up' }, [0.7, 0, -4.6]);
      if (!land) F('bed', (p) => bedCard(p), [lerp(0.7, -0.9, up), lerp(1.9, 1.4, up) + 0.6 * Math.sin(up * Math.PI), -4.7], 0.5, {});
      break; }
    case 'load3': {
      const hens = [790, 806, 822].map((t0) => ramp(f, t0, t0 + 12)), n = hens.filter((h) => h >= 1).length;
      D({ pose: 'stand', eye: 'wide', squat: 0.9 + 0.1 * Math.sin(f * 0.9), load: { table: true, bed: true, hens: n }, ears: 1, sway: Math.sin(f * 0.9) }, [-0.9, 0, -4.8], 1.15, {});
      P('farmer', { seed: 5, expr: 'grin', L: 'hip', R: 'hip' }, [0.9, 0, -4.6]);
      hens.forEach((h, i) => { if (h > 0 && h < 1) hen({ flap: 0.8 }, [lerp(1.4 + i * 0.25, -0.9 + (i - 1) * 0.5, h), lerp(0.2, 1.7, M.easeOut(h)) + 0.3 * Math.sin(h * Math.PI), -4.6], 0.5, {}); });
      for (let i = n; i < 3; i++) if (hens[i] <= 0) hen({ look: 1 }, [1.5 + i * 0.35, 0.2, -4.0 + i * 0.1], 0.5, {});
      break; }
    case 'walk': {
      const w = ramp(f, 840, 889), x = lerp(0.2, 3.6, w), wob = Math.sin(f * 0.6);
      D({ pose: 'stand', eye: 'wide', squat: 0.75 + 0.15 * wob, step: walkPh(840) * 1.2, load: { table: true, bed: true, hens: 3 }, sway: wob, ears: 1 }, [x, 0, -5.0], 1.15, {});
      P('farmer', { seed: 5, expr: 'neutral', L: 'hang', R: 'reach', step: walkPh(840) * 1.2 }, [x + 1.5, 0, -4.8]);
      break; }
    case 'stairs': {
      const lk = ramp(f, 896, 912);
      D({ pose: 'stand', eye: 'wide', headUp: lk, squat: 0.75, load: { table: true, bed: true, hens: 3 }, ears: 1 + lk, sway: Math.sin(f * 0.5) * 0.5 }, [10.3, 0, -6.2], 1.15, {});
      P('farmer', { seed: 5, expr: 'dazed', L: 'hang', R: 'hip', look: 0.3 }, [11.8, 0, -5.8], { flip: true });
      if (f >= 912) F('exc', (p) => T.fxExcl(p), [10.6, 2.1, -6.0], 0.35 * pop(f, 912, 8), {});
      break; }
    case 'sit': {
      const pull = f < 948 ? Math.sin(ramp(f, 936, 948) * Math.PI) : 0, sat = f >= 950;
      D({ pose: sat ? 'sit' : 'stand', eye: sat ? 'lid' : 'wide', squat: sat ? 0 : 0.7, load: { table: true, bed: true, hens: sat ? 0 : 3 }, ears: sat ? -1 : 1 }, [10.4, 0, -6.2], 1.15, {});
      P('farmer', { seed: 5, expr: sat ? 'shock' : 'rage', L: 'reach', R: 'reach', tilt: sat ? -6 : -10 * pull }, [8.7 - (sat ? 0.3 : 0), 0, -5.8]);
      if (sat) for (let i = 0; i < 3; i++) { const t = ramp(f, 950 + i * 2, 968 + i * 2); hen({ flap: 0.9 }, [10.4 + (i - 1) * 1.2 * t, lerp(1.7, 0.2, M.easeIn(t)) + 0.8 * Math.sin(t * Math.PI), -6.0 + i * 0.2], 0.5, {}); }
      if (f >= 950 && f < 962) F('dst', (p) => dustPuff(p, (f - 950) / 12), [9.6, 0.5, -5.9], 0.7, {});
      break; }
    case 'shrug': {
      const pat = f >= 1000;
      D({ pose: 'sit', eye: 'lid', load: { table: true, bed: true, hens: 0 }, ears: -1 }, [10.4, 0, -6.2], 1.15, {});
      hen({ look: 0.5 }, [10.55, 1.45, -6.0], 0.5, {});
      P('farmer', { seed: 5, expr: f < 996 ? 'nervous' : 'smile', L: pat ? 'reach' : 'hip', R: 'hip', headTilt: q(8 * Math.sin(ramp(f, 978, 996) * Math.PI), 1) }, [8.7, 0, -5.8]);
      if (f >= 1004) F('ht' + q(((f - 1004) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 1004) / 30) % 1), [9.6, 1.8, -5.8], 0.3, {});
      break; }
    case 'stamp': {
      const hit = f >= 1052, dwn = M.back(ramp(f, 1044, 1052));
      P('clerk', { seed: 6, expr: hit ? 'smile_closed' : 'stern', R: 'up', L: 'hip' }, [0.6, 0, -3.6]);
      F('pap', (p) => paperStack(p, { stamp: hit }), [0.7, 1.03, -2.3], 0.32, {});
      F('stl', (p) => stampTool(p, { ink: 1 }), [0.7, 1.55 - 0.53 * dwn, -2.6], 0.5, {});
      P('farmer', { seed: 5, expr: hit ? 'dazed' : 'neutral', L: 'hang', R: 'hang', look: 0.4 }, [-0.55, 0, -0.9], { s: 0.9 });
      if (f >= 1052 && f < 1060) F('stb', (p) => T.fxBurst(p, (f - 1052) / 8, '#ffffff', 10, 30, 180), [0.7, 1.1, -2.2], 0.5, {});
      break; }
    case 'clerk': {
      P('clerk', { seed: 6, expr: f < 1127 ? 'smile_closed' : 'stern', R: f < 1127 ? 'up' : 'point', L: 'hip', headTilt: q(4 * Math.sin(f * 0.1), 1) }, [0.6, 0, -3.6]);
      F('stl2', (p) => stampTool(p, { ink: 1 }), [-0.5, 0.98, -2.6], 0.4, {});
      break; }
    case 'almost': {
      const tw = ramp(f, 1175, 1215);
      shameMark();
      tumble(lerp(-6, 8, tw), 0.3 + 0.1 * Math.abs(Math.sin(f * 0.4)), -3.6);
      hen({ look: 1 }, [2.2, 0.33, -3.4], 0.6, { flip: true });
      break; }
    case 'silent': {
      shameMark();
      tumble(lerp(-9, 5, ramp(f, 1216, 1263)), 0.3 + 0.12 * Math.abs(Math.sin(f * 0.35)), -3.8);
      break; }
    case 'years': {
      const yr = 1960 + Math.floor(ramp(f, 1264, 1300) * 3.99) * 10;
      F('cal' + yr, (p) => calendarCard(p, String(yr)), [SX - 0.4, 3.2, -3.0], 0.6 * (f % 9 < 2 ? 1.05 : 1), {});
      shameMark(0.8);
      break; }
    case 'artists1': {
      P('artistA', { seed: 5, expr: 'relief_open', look: 0.2, R: 'hang', L: 'hang', step: walkPh(1301) }, [mv(f, 1301, 1350, -4.4, -0.2), 0, -4.4], { s: 0.95 });
      P('artistB', { seed: 8, expr: 'shock', look: 0.3, R: 'up', L: 'hang', step: walkPh(1310) }, [mv(f, 1311, 1356, -6.4, -2.6), 0, -4.0], { s: 0.9 });
      if (f >= 1330) F('spk' + q(((f - 1330) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 1330) / 30) % 1), [-0.4, 2.2, -4.2], 0.9, {});
      break; }
    case 'artists2': {
      const pr = ramp(f, 1361, 1418);
      P('artistA', { seed: 5, expr: 'smile', R: 'reach', L: 'hang', lift: 0.1 }, [0.0, 0, -4.4], { s: 0.95 });
      F('esl', (p) => easel(p, { prog: pr }), [1.0, 0.77, -4.7], 0.85, { blob: true });
      P('artistB', { seed: 8, expr: 'grin', R: 'belly', L: 'point' }, [2.0, 0, -4.2], { s: 0.9 });
      F('pal', (p) => paletteCard(p), [1.55, 0.95, -4.0], 0.3, {});
      if (f >= 1390) F('spk' + q(((f - 1390) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 1390) / 30) % 1), [1.0, 1.9, -4.5], 0.7, {});
      break; }
    case 'strange': {
      P('artistA', { seed: 5, expr: 'squint', R: 'temple', L: 'hang', swirl: f * 0.2 }, [0.2, 0, -4.6], { s: 1.0 });
      F('qst', (p) => T.fxQuest(p), [0.3, 2.1, -4.5], 0.4 * pop(f, 1425, 10), {});
      P('artistB', { seed: 8, expr: 'nervous', R: 'cheek', L: 'hang' }, [-0.5, 0, -4.2], { s: 0.9 });
      break; }
    case 'left': {
      const aha = f >= 1480;
      P('artistA', { seed: 5, expr: aha ? 'grin' : 'dazed', R: aha ? 'up' : 'point', L: 'hang' }, [0.3, 0, -4.4], { s: 1.0 });
      if (aha) F('exc', (p) => T.fxExcl(p), [0.5, 2.1, -4.4], 0.34 * pop(f, 1480, 8), {});
      [[0, 8, 'wife'], [1, 9, 'grandpa'], [2, 7, 'kid']].forEach(([i, sd, who]) => { const x = mv(f, 1464, 1514, 1.6 + i * 0.5, 5.6 + i * 0.5); P(who, { seed: sd, expr: 'neutral', R: 'belly', L: 'hang', step: walkPh(1464) }, [x, 0, -6.4 + i * 0.1], { s: who === 'kid' ? 0.5 : 0.7 }); });
      break; }
    case 'builder': {
      const arr = ramp(f, 1515, 1538), leave = f >= 1548, x = lerp(2.0, 0.6, M.smooth(arr)), lx = leave ? lerp(0.6, 4.0, M.smooth(ramp(f, 1548, 1566))) : x;
      P('builder', { seed: 6, expr: f < 1538 ? 'grin' : f < 1548 ? 'nervous' : 'pained', R: f < 1538 ? 'up' : 'hip', L: 'hip', step: (f < 1538 || leave) ? walkPh(1515) : 0 }, [lx, 0, -4.8]);
      F('mal', (p) => mallet(p, f < 1538 ? 0.5 + 0.25 * Math.sin(f * 0.3) : f < 1548 ? 1.4 : 2.4), [lx + 0.35, f >= 1538 && f < 1548 ? 0.8 : 1.75, -4.7], 0.5, {});
      if (f >= 1536 && f < 1556) F('swt', (p) => T.fxSweat(p, ((f - 1536) / 20) % 1), [lx + 0.5, 1.6, -4.7], 0.4, {});
      break; }
    case 'townb': {
      const hitT = f >= 1580, sw = f < 1580 ? lerp(-0.4, -1.7, ramp(f, 1568, 1578)) : lerp(-1.7, 0.7, M.easeOut(ramp(f, 1578, 1583)));
      P('builder', { seed: 6, expr: hitT ? 'joy' : 'rage', R: 'up', L: 'up' }, [-1.0, 0, -4.2], { s: 1.1 });
      F('mal', (p) => mallet(p, sw), [-0.6, hitT ? 1.6 : 2.2, -4.1], 0.7, {});
      if (f >= 1580 && f < 1604) F('dst', (p) => dustPuff(p, (f - 1580) / 24), [0, 1.6, -7.0], 1.7, {});
      if (f >= 1612) F('flg', (p) => { p.stroke([[300, 400], [300, 700]], 8, '#444'); p.poly([[300, 400], [420, 430], [300, 470]], '#d53b34', 6); }, [3.0, 8.4, -8.0], 0.5, {});
      break; }
    case 'frozen': {
      const stop = ramp(f, 1636, 1664), tick = f < 1664 ? (f - 1622) * (0.5 - 0.5 * stop) : 0;
      F('clk', (p) => clockCard(p, { h: 0.3 + tick * 0.02, m: 1.0 + tick * 0.22, web: f >= 1664 }), [-1.7, 2.3, -7.6], 0.9, {});
      P('artistA', { seed: 5, expr: f < 1650 ? 'smile' : 'neutral', R: 'reach', L: 'hang' }, [-0.6, 0, -4.2], { s: 1.0 });
      F('esl', (p) => easel(p, { prog: 1 }), [0.4, 0.77, -4.6], 0.85, { blob: true });
      if (f >= 1654) F('ice' + q(((f - 1654) / 40) % 1, 1), (p) => T.fxStars(p, ((f - 1654) / 40) % 1), [-0.6, 1.9, -4.2], 0.7, {});
      hen({ flap: f >= 1650 ? 0.0 : 0.5 }, [-1.4, 0.5, -4.2], 0.45, {});
      break; }
    case 'saved': {
      const peel = ramp(f, 1712, 1734);
      if (f < 1742) F('shm3', (p) => stampMark(p, { t: 'SHAME', size: 150, a: 1 - peel * 0.9 }), [SX + 0.5 * peel, 1.9 - 0.9 * M.easeIn(peel), -2.15], 0.85 * (1 + 0.15 * peel), { rot: 0, alpha: clamp(1 - Math.max(0, (f - 1728)) / 12) });
      if (f >= 1716 && f < 1740) F('spb', (p) => T.fxBurst(p, (f - 1716) / 24, '#fff3b0', 12, 40, 300), [SX, 1.9, -2.1], 0.9, {});
      if (f >= 1720) F('spk' + q(((f - 1720) / 40) % 1, 1), (p) => T.fxSparkle(p, ((f - 1720) / 40) % 1), [SX, 2.1, -2.0], 1.2, {});
      P('artistA', { seed: 5, expr: 'joy', R: 'up', L: 'up' }, [SX - 1.2, 0, -3.4], { s: 0.9 });
      P('artistB', { seed: 8, expr: 'joy', R: 'up', L: 'hang' }, [SX + 1.4, 0, -3.2], { s: 0.9 });
      break; }
    case 'unesco': {
      const cal = pop(f, 1766, 12), pl = pop(f, 1780, 14), conf = ramp(f, 1792, 1850);
      P('official', { seed: 4, expr: 'joy', R: 'up', L: 'point' }, [-0.9, 0, -6.2], { s: 0.95 });
      F('plq', (p) => plaque(p, { shine: true }), [0.2, 1.75, -7.8], 0.75 * pl, {});
      F('cal', (p) => calendarCard(p, '1993'), [-0.8, 2.9, -7.7], 0.5 * cal, {});
      for (let i = 0; i < 14; i++) { const a = i * 2.1, x = 0.2 + Math.cos(a) * (0.3 + conf * 1.1), y = 3.0 - conf * 2.6 + Math.sin(a * 3) * 0.3; if (conf > 0 && conf < 1) F('cf' + i + q(conf, 1), (p) => p.ell(300, 500, 26, 14, ['#f2c94c', '#e0457b', '#3ba0e0', '#3d9a52'][i % 4], 0, 0, 360, a * 40), [x, y, -6.0], 0.2, {}); }
      [[0.9, 'tourist', 5], [1.5, 'tourist2', 8]].forEach(([x, who, sd], i) => P(who, { seed: sd, expr: 'joy', R: i % 2 ? 'up' : 'wave', L: i % 2 ? 'hang' : 'up', wv: f * 0.5 + i }, [x, 0, -5.8 - i * 0.2], { s: 0.9 }));
      break; }
    case 'hotels': {
      const sg = M.back(ramp(f, 1868, 1884));
      F('hs', (p) => hotelSign(p), [0.1, 3.3 - 0.8 * (1 - sg), -7.7], 0.8 * sg, {});
      P('doorman', { seed: 6, expr: 'smile', R: f > 1895 ? 'reach' : 'hang', L: 'hip' }, [-0.95, 0, -6.2], { s: 0.95 });
      P('tourist', { seed: 5, expr: 'laugh', R: 'hang', L: 'hang', step: f > 1890 ? walkPh(1890) : 0 }, [mv(f, 1888, 1922, 2.6, 0.5), 0, -5.2]);
      F('sut', (p) => suitcase(p), [mv(f, 1888, 1922, 1.6, -0.2), 0.32, -5.0], 0.5, { blob: true });
      if (f >= 1884) F('spk' + q(((f - 1884) / 40) % 1, 1), (p) => T.fxSparkle(p, ((f - 1884) / 40) % 1), [0.1, 3.0, -7.6], 1.0, {});
      break; }
    case 'fly': {
      const t = ramp(f, 1928, 1981);
      F('pln', (p) => planeCard(p), [lerp(-6, 5, t), lerp(5.2, 3.6, t), -5.5], 2.2, {});
      P('tourist', { seed: 5, expr: 'grin', R: 'point', L: 'hang' }, [-0.6, 0, -3.8]);
      F('suc', (p) => suitcase(p), [-1.4, 0.32, -3.6], 0.5, { blob: true });
      F('bari', (p) => signBari(p), [1.0, 0.38, -3.6], 0.6 * pop(f, 1950, 10), {});
      break; }
    case 'bus': {
      const t = M.smooth(ramp(f, 1982, 2002)), board = f >= 2012;
      F('bus', (p) => busCard(p), [lerp(-3.0, -0.2, t), 0.96, -5.0], 1.7, { blob: true });
      P('tourist', { seed: 5, expr: 'laugh', R: board ? 'wave' : 'hang', L: 'hang', wv: f * 0.4 }, [1.8 - (board ? 1.0 * M.smooth(ramp(f, 2012, 2024)) : 0), 0, -4.4], { alpha: board ? clamp(1 - ramp(f, 2020, 2025)) : 1 });
      F('suc', (p) => suitcase(p), [2.5, 0.32, -4.4], 0.5, { blob: true, alpha: board ? 0 : 1 });
      break; }
    case 'sunrise': {
      const cf = f >= 2058 && f < 2066 ? (f - 2058) / 8 : 0, tx = lerp(-2.2, 1.0, M.smooth(ramp(f, 2026, 2050)));
      P('tourist', { seed: 5, expr: 'relief_open', R: f >= 2050 ? 'reach' : 'hang', L: 'hang', step: f < 2050 ? walkPh(2026) : 0, lift: 0.3 }, [tx, 0, -4.4]);
      if (f >= 2050) F('cam', (p) => cameraCard(p, cf), [tx + 0.55, 1.55, -4.3], 0.35, {});
      F('spk' + q(((f - 2026) / 40) % 1, 1), (p) => T.fxSparkle(p, ((f - 2026) / 40) % 1), [2.4, 2.6, -4.2], 1.0, {});
      break; }
    case 'clerk2': {
      P('clerk', { seed: 6, expr: f < 2100 ? 'smile_closed' : f < 2130 ? 'shock' : 'dazed', R: f < 2100 ? 'up' : 'hang', L: f < 2100 ? 'hip' : 'cross' }, [0.6, 0, -3.6]);
      if (f >= 2120) F('sw', (p) => T.fxSweat(p, ((f - 2120) / 24) % 1), [1.1, 1.7, -3.5], 0.4, {});
      break; }
    case 'book': {
      const th = f >= 2200;
      P('tourist', { seed: 5, expr: th ? 'smile' : 'laugh', L: 'hang', R: th ? 'thumb' : 'hang' }, [0.1, 0.5, -4.5], { s: 0.85 });
      F('key', (p) => keyCard(p), [-1.0, 0.95, -3.9], 0.22, {});
      if (f > 2205) F('zzz' + q(((f - 2167) / 40) % 1, 1), (p) => T.fxZ(p, ((f - 2167) / 40) % 1), [-0.7, 1.75, -4.4], 0.5, {});
      if (f >= 2192) F('spk' + q(((f - 2192) / 36) % 1, 1), (p) => T.fxSparkle(p, ((f - 2192) / 36) % 1), [0.4, 1.5, -4.4], 0.8, {});
      break; }
    case 'thumb': {
      P('farmer', { seed: 5, expr: 'shock', L: 'up', R: 'up' }, [0.3, 0, -4.4]);
      F('tbl', (p) => tableCard(p), [0.3, 1.98, -4.38], 0.8, {});
      hen({ flap: 0.8, beakOpen: 1 }, [0.4, 2.4, -4.36], 0.4, {});
      D({ pose: 'stand', eye: 'wide', squat: 0.2, load: {}, ears: 1 }, [-1.1, 0, -4.0], 1.0, {});
      F('shm', (p) => stampMark(p, { t: 'SHAME', size: 150 }), [0.2, 1.1, -7.7], 1.0, { rot: 0 });
      break; }
  }
  return out;
};
export const fxAt = () => [];
