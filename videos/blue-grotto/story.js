// "Blue Grotto" — shot plan timed to voice.mp3 (37.80 s = 1134 frames @ 30 fps). See PLAN.md.
// Phrases (frames): 0-52 can't walk into this cave | 62-110 lie down to get in | 123-197 It's the Blue Grotto, on Capri, in Italy |
// 210-280 squeezes into a tiny rowboat | 290-346 boatman says: heads down! | 360-444 entrance a meter high, lie flat | 451-506 pulls the boat along a chain |
// 519-569 cave opens up | 580-613 glowing blue! | 627-780 where is the light coming from / not the little entrance / huge opening under water |
// 790-931 sunlight passes through the sea / reds fade / only blue | 932-1018 waves too rough, cave closes | 1028-1133 best view in Capri is from flat on your back.
import { M, camFromKeys, idle, blinkAt, q, clamp, lerp, ramp } from '../../engine/motion.js';

export const FPS = 30, TOTAL = 1134, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 122, light: 'sunny' },
  { id: 'harbor', a: 123, b: 209, light: 'sunny' },
  { id: 'boat', a: 210, b: 345, light: 'sunny' },
  { id: 'entrance', a: 346, b: 518, light: 'sunny' },
  { id: 'reveal', a: 519, b: 674, light: 'cave' },
  { id: 'diagram', a: 675, b: 931, light: 'diagram' },
  { id: 'storm', a: 932, b: 1027, light: 'storm' },
  { id: 'finale', a: 1028, b: 1133, light: 'cave' },
  { id: 'thumb', a: 5000, b: 5000, light: 'sunny' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 2];
export const smooth = M.smooth;
export const setup = (T) => { T.OUTFITS.boatman = { tunic: '#2a5da8', skin: '#e8c4a0', cap: '#f4f1ea', moustache: '#3a2a20', stout: true }; };

const SUN = { az: 120, el: 55, sky: '#bfe3ff', ground: '#cdbb98', hemi: 1.45, sun: '#fff3dc', sunI: 2.6, fog: '#cfeaf6', fogNear: 120, fogFar: 1400, skyTop: '#2f86e6', skyHor: '#cdeaf8', sat: 1.18, vig: 0.2, shadowExt: 40, tint: '#ffffff' };
export const LIGHTS = {
  sunny: SUN,
  cave: { ...SUN, az: 60, el: 70, sky: '#4aa8ff', ground: '#1b4f9a', hemi: 1.6, sun: '#7ad8ff', sunI: 0.6, fog: '#0b3a86', fogNear: 14, fogFar: 120, skyTop: '#0a2c70', skyHor: '#1d6fc8', sat: 1.3, gain: '#e8f6ff', vig: 0.34, tint: '#cfeaff' },
  diagram: { ...SUN, hemi: 1.6, sunI: 1.5, sky: '#e9f3ff', fog: '#e4f0fa', fogNear: 900, fogFar: 3000, skyTop: '#5aa0e8', skyHor: '#eaf6ff', vig: 0.12, tint: '#ffffff' },
  storm: { ...SUN, az: 200, el: 25, sky: '#8896a6', ground: '#56606a', hemi: 1.2, sun: '#c8d4e0', sunI: 1.0, fog: '#7c8896', fogNear: 20, fogFar: 260, skyTop: '#48515e', skyHor: '#9aa6b4', sat: 0.8, vig: 0.34, tint: '#c3cbd8' },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'entrance' && f > 470) { const k = ramp(f, 470, 515); L.hemi = lerp(1.45, 0.5, k); L.tint = '#8fa6c8'; L.vig = lerp(0.2, 0.5, k); }
  return L;
};

// ---------- the boat ----------
const boatAt = (f) => {
  let x = 0, z = 0, yaw = Math.PI / 2, storm = 0;
  if (f < 123) { z = lerp(-6, -22, ramp(f, 0, 122)); }
  else if (f < 346) { x = 5.2; z = 0.5; }
  else if (f < 519) { const t = M.smooth(ramp(f, 346, 519)); x = lerp(5.2, 0, t); z = lerp(0.5, -33.5, t); }
  else if (f < 932) { z = lerp(-33.5, -50, ramp(f, 519, 760)); }
  else if (f < 1028) { x = -3; z = -18; yaw = Math.PI / 2 + 0.35; storm = M.smooth(ramp(f, 932, 960)); }
  else z = -50;
  return { x, z, yaw, storm };
};
export const worldAt = (f) => { const b = boatAt(f); return { boat: { x: b.x, z: b.z, yaw: b.yaw }, storm: b.storm }; };

// ---------- cameras ----------
const CAMS = {
  hook: [{ f: 0, pos: [4.6, 1.8, -0.5], look: [0.4, 1.1, -9.5], fov: 40 }, { f: 56, pos: [3.4, 1.3, -4], look: [0, 1.0, -15], fov: 34, ease: 'smooth' }, { f: 122, pos: [-3.4, 1.0, -14], look: [0, 0.8, -21], fov: 30 }],
  harbor: [{ f: 123, pos: [-8, 4.5, 14], look: [4, 2.2, -8], fov: 46 }, { f: 209, pos: [1, 2.2, 10], look: [8, 2.0, 0], fov: 38 }],
  boat: [{ f: 210, pos: [1.6, 1.9, 6.5], look: [5.2, 0.9, 0.5], fov: 34 }, { f: 330, pos: [2.6, 1.7, 3.8], look: [5.2, 0.9, 0.2], fov: 28 }, { f: 345, pos: [2.8, 1.6, 3.6], look: [5.2, 0.8, 0.2], fov: 26 }],
  entrance: [{ f: 346, pos: [1.6, 1.4, 6], look: [4.8, 0.8, -1], fov: 34 }, { f: 400, pos: [5, 0.9, -12], look: [0, 1.2, -34], fov: 36, ease: 'smooth' }, { f: 450, pos: [2.2, 0.8, -26], look: [0, 0.8, -34], fov: 40 }, { f: 515, pos: [0.4, 1.0, -28.5], look: [0, 0.8, -40], fov: 46 }],
  reveal: [{ f: 519, pos: [0.3, 1.1, -35], look: [0, 0.9, -48], fov: 50 }, { f: 600, pos: [1.2, 1.5, -41], look: [0, 1.1, -50], fov: 40 }, { f: 674, pos: [1.0, 1.4, -43], look: [0, 1.1, -50], fov: 32 }],
  diagram: [{ f: 675, pos: [500, 3.8, 17.5], look: [500, 3.8, 0], fov: 36 }, { f: 931, pos: [500.3, 3.8, 16.2], look: [500, 3.8, 0], fov: 34 }],
  storm: [{ f: 932, pos: [6, 2.0, 2], look: [-1, 1.4, -24], fov: 44 }, { f: 1027, pos: [4, 1.6, -4], look: [-2, 1.3, -24], fov: 38 }],
  finale: [{ f: 1028, pos: [4.6, 1.5, -44], look: [0, 1.0, -50], fov: 40 }, { f: 1100, pos: [3.2, 0.9, -48.6], look: [0, 0.9, -50.6], fov: 34 }, { f: 1133, pos: [2.6, 0.8, -49.2], look: [0, 0.85, -50.7], fov: 28 }],
  thumb: [{ f: 5000, pos: [1.6, 1.0, -44], look: [0, 1.2, -50], fov: 36 }],
};
const KICKS = [{ f: 340, a: 0.03 }, { f: 519, a: 0.04 }, { f: 580, a: 0.03 }, { f: 940, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0005, kicks: KICKS });
  if (S.id === 'reveal' || S.id === 'finale' || S.id === 'thumb') {       // inside the cave the camera rides along with the boat
    const B = boatAt(S.id === 'thumb' ? 1100 : f);
    if (S.id === 'reveal') { const k = M.smooth(ramp(f, 519, 674)); c.pos = [B.x + lerp(0.2, 0.9, k), lerp(1.3, 1.5, k), B.z + lerp(5.0, 3.4, k)]; c.look = [B.x, 1.0, B.z - 8]; c.fov = lerp(50, 38, k); }
    else if (S.id === 'thumb') { c.pos = [B.x + 0.5, 1.5, B.z + 6.4]; c.look = [B.x, 1.9, B.z - 1.0]; c.fov = 38; }
    else { const k = S.id === 'thumb' ? 1 : M.smooth(ramp(f, 1028, 1133)); c.pos = [B.x + lerp(4.4, 3.4, k), lerp(1.55, 1.2, k), B.z + lerp(0.6, 0.15, k)]; c.look = [B.x, lerp(1.0, 0.8, k), B.z - 0.6]; c.fov = lerp(40, 30, k); }
  }
  c.flash = f >= 519 && f < 526 ? (1 - (f - 519) / 7) * 0.9 : f >= 675 && f < 679 ? 0.5 * (1 - (f - 675) / 4) : 0;
  c.shadowAt = S.id === 'diagram' ? [500, 3, 0] : [0, 0, S.id === 'reveal' || S.id === 'finale' ? -50 : -10]; if (S.id === 'reveal' || S.id === 'finale') c.shadowAt = [0, 0, -50];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), B = boatAt(f);
  const tgt = S.id === 'diagram' ? [500, 3.4, 0] : S.id === 'harbor' ? [6, 1.5, -2] : S.id === 'storm' ? [-3, 1.2, -18] : [B.x, 0.9, B.z];
  const cinf = { hook: 5, harbor: 3, boat: 8, entrance: 6, reveal: 5, diagram: 0, storm: 4, finale: 9, thumb: 6 }[S.id];
  return { focus: dist(C.pos, tgt), cinf };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const FXC = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const SIT = 0.62;

// the cutaway diagram (drawn on a card): sun, sea, cliff, tiny entrance, big underwater opening, colour-filtering rays
const diagram = (p, ph) => {
  const g = p.g; g.save();
  const sky = g.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, '#6fb4f0'); sky.addColorStop(1, '#d8efff'); g.fillStyle = sky; g.fillRect(0, 0, 600, 420);
  const sea = g.createLinearGradient(0, 420, 0, 1000); sea.addColorStop(0, '#2fa9d6'); sea.addColorStop(1, '#0c4a8f'); g.fillStyle = sea; g.fillRect(0, 420, 600, 580);
  p.poly([[330, 250], [600, 250], [600, 1000], [330, 1000], [330, 700], [250, 640], [250, 330], [330, 330]], '#d6c3a0', 8);              // cliff with the cave chamber carved in
  p.poly([[250, 330], [520, 330], [520, 430], [250, 430]], '#12306f', 0); p.poly([[250, 430], [520, 430], [520, 560], [250, 560]], '#19b8f0', 0);   // cave air + glowing water
  g.fillStyle = '#3a8ccc'; g.fillRect(0, 420, 250, 6);
  // sun
  g.fillStyle = '#ffe066'; g.beginPath(); g.arc(500, 110, 56, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#241726'; g.stroke();
  // openings
  p.poly([[250, 372], [330, 372], [330, 422], [250, 422]], '#0d2550', 6);                                                                  // tiny entrance (just above the waterline)
  p.poly([[250, 470], [330, 470], [330, 700], [250, 700]], '#7de8ff', 6);                                                                  // big underwater opening
  const pulse = (x, y, w, h, a) => { if (a > 0.02) { g.globalAlpha = a * (0.6 + 0.4 * Math.sin(ph.t * 12)); g.lineWidth = 12; g.strokeStyle = '#ffd23f'; g.strokeRect(x - 10, y - 10, w + 20, h + 20); g.globalAlpha = 1; } };
  pulse(250, 372, 80, 50, ph.small); pulse(250, 470, 80, 230, ph.big);
  // rays: sun -> sea surface -> down through the big opening -> up into the cave
  const ray = (col, w, a, prog, pts) => { if (a <= 0.01 || prog <= 0) return; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
    let len = 0, tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); let rem = tot * prog; g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const k = Math.min(1, rem / d); g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k); rem -= d; if (rem <= 0) break; } g.stroke(); g.globalAlpha = 1; };
  const path = (dx) => [[470 - 0, 150], [120 + dx, 420], [150 + dx, 560], [285, 590], [380, 520], [420, 440]];
  ray('#ff4a3a', 16, ph.red, ph.rays, path(-18)); ray('#ffd23f', 16, ph.yellow, ph.rays, path(0)); ray('#3ab8ff', 16, ph.blue, ph.rays, path(18));
  // labels
  g.font = '900 44px Arial Black, Arial'; g.textAlign = 'center'; g.lineJoin = 'round'; const lab = (t, x, y, col = '#fff') => { g.lineWidth = 10; g.strokeStyle = '#241726'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  lab('SUN', 500, 40, '#ffe066'); if (ph.small > 0.2) lab('tiny entrance', 130, 345, '#ffe066'); if (ph.big > 0.2) lab('big opening', 130, 740, '#7de8ff'); if (ph.redOn) lab('reds fade', 120, 640, '#ff8a7a'); if (ph.blue > 0.5 && ph.blueIn) lab('only blue', 410, 600, '#6fd2ff');
  if (ph.blueIn > 0) { g.globalAlpha = ph.blueIn * 0.45; g.fillStyle = '#7fe8ff'; g.fillRect(250, 430, 270, 130); g.globalAlpha = 1; }
  g.restore();
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), L = LIGHTS[S.light], out = [], B = boatAt(f), tint = (lightFor(S, f)).tint;
  const P = (who, o, pos, extra = {}) => out.push(R(T, who, { blink: blinkAt(f, o.seed ?? 3), ...o }, pos, { tint, ...extra }));
  const id = (seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1) }; };
  const inBoat = (lx, lz) => [B.x + lx * Math.cos(B.yaw) + lz * Math.sin(B.yaw), 0.3 + 0.05 * Math.sin(f * 0.11), B.z - lx * Math.sin(B.yaw) + lz * Math.cos(B.yaw)];
  const crew = (lie, expr, sc = SIT, popAt = [0, 0, 0]) => {
    const who = ['tourist', 'tourB', 'tourA'], lx = [0.1, 0.85, 1.4], lz = [-0.05, 0.12, -0.1];
    who.forEach((w, i) => {
      const s = sc * (f >= popAt[i] ? 1 : 0) * (popAt[i] ? M.back(ramp(f, popAt[i], popAt[i] + 12)) : 1); if (s <= 0.01) return;
      const pos = inBoat(lx[i], lz[i]), ly = clamp(lie, 0, 1);
      P(w, { seed: 5 + i, expr, look: -0.3, ...(ly > 0.5 ? {} : id(5 + i)), L: 'hang', R: 'hang' }, [pos[0], pos[1] + (ly > 0.5 ? 0.3 : 0.12), pos[2]], { s, roll: ly * (Math.PI / 2) * (i % 2 ? -1 : 1) + (ly > 0.5 ? 0.03 * Math.sin(f * 0.1 + i) : 0), blob: false });
    });
  };
  const boatman = (pose, expr, extra = {}) => { const pos = inBoat(-1.25, 0.05); P('boatman', { seed: 13, expr, look: 0, ...id(13), ...extra, ...pose }, pos, { s: 0.68, blob: false }); };
  switch (S.id) {
    case 'hook': {
      const lie = ramp(f, 62, 82); crew(lie, lie > 0.5 ? 'grin' : f < 40 ? 'nervous' : 'neutral'); boatman({ L: 'hang', R: 'hang' }, 'grin');
      if (f > 66 && f < 110) out.push(FXC('ex' + q(ramp(f, 66, 74), 1), (p) => T.fxExcl(p), [B.x, 2.0, B.z - 0.3], 0.32 * M.back(ramp(f, 66, 74)), { tint }));
      break;
    }
    case 'harbor': {
      P('boatman', { seed: 13, expr: 'grin', look: -0.4, ...id(13), L: 'hang', R: 'wave', wv: f * 0.4 }, [6.4, 0.4, -1.5], { s: 0.9 });
      P('tourist', { seed: 5, expr: 'relief', look: 0.3, ...id(5) }, [9, 0.4, 2.6], { s: 0.9 }); P('tourB', { seed: 6, expr: 'smile', ...id(6) }, [9.6, 0.4, 4.2], { s: 0.9 }); P('tourA', { seed: 7, expr: 'grin', ...id(7), L: 'point' }, [8.6, 0.4, 5.6], { s: 0.9 });
      break;
    }
    case 'boat': {
      crew(f >= 338 ? ramp(f, 338, 350) : 0, f >= 326 ? 'shock' : f < 270 ? 'nervous' : 'relief', SIT, [212, 240, 266]);
      const hd = f >= 326 && f < 345;
      boatman(hd ? { L: 'point', R: 'point' } : { L: 'hang', R: 'hang' }, hd ? 'shock' : 'grin', hd ? { tilt: 8 } : {});
      if (f >= 326 && f < 346) out.push(FXC('hd' + q(ramp(f, 326, 334), 1), (p) => T.fxBurst(p, ramp(f, 326, 346), '#fff3b0', 10, 40, 200), [B.x, 2.1, B.z], 0.55 * M.back(ramp(f, 326, 334)), { tint }));
      break;
    }
    case 'entrance': {
      crew(1, 'neutral'); const pull = f >= 451 && f < 507;
      boatman(pull ? { L: 'reach', R: 'reach', lift: q(0.1 + 0.1 * Math.sin((f - 451) * 0.45), 2) } : { L: 'hang', R: 'hang' }, pull ? 'pained' : 'grin');
      break;
    }
    case 'reveal': {
      const up = ramp(f, 540, 575); crew(1 - up, f < 580 ? 'shock' : 'relief_open'); boatman({ L: 'hang', R: 'hang' }, f < 580 ? 'shock' : 'grin');
      if (f >= 560) out.push(FXC('sp' + q(((f - 560) / 30) % 1, 1), (p) => T.fxSparkle(p, ((f - 560) / 30) % 1), [B.x, 2.0, B.z - 1.5], 2.4, { tint: '#ffffff' }));
      if (f >= 640) out.push(FXC('q' + q(M.back(ramp(f, 640, 652)), 1), (p) => T.fxQuest(p), [B.x - 0.2, 2.3, B.z], 0.35 * M.back(ramp(f, 640, 652)), { tint: '#ffffff' }));
      break;
    }
    case 'diagram': {
      const ph = { t: f / 30, small: f >= 675 && f < 717 ? 1 : 0, big: f >= 717 && f < 790 ? 1 : 0, rays: ramp(f, 790, 850), red: f < 850 ? 1 : 1 - ramp(f, 850, 878) * 0.97, yellow: 1 - ramp(f, 820, 860) * 0.9, blue: 1, redOn: f >= 847 && f < 931, blueIn: f >= 879 ? ramp(f, 879, 915) : 0 };
      const key = [q(ph.t, 1), ph.small, ph.big, q(ph.rays, 2), q(ph.red, 2), q(ph.yellow, 2), ph.redOn, q(ph.blueIn, 2)].join('|');
      out.push(FXC('dg' + key, (p) => diagram(p, ph), [500, 0.2, 0], 3.9, { tint: '#ffffff' }));
      break;
    }
    case 'storm': {
      for (const [x, who, sd] of [[6.6, 'tourist', 5], [7.9, 'tourB', 6]]) P(who, { seed: sd, expr: 'shock', ...id(sd), L: 'cheek', R: 'cheek' }, [x, 0.4, -0.5 + (x > 7 ? 1 : 0)], { s: 0.85 });
      const t = ramp(f, 960, 985); out.push(FXC('cl' + q(t, 1), (p) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(-0.12); p.poly([[-250, -120], [250, -120], [250, 120], [-250, 120]], '#e2453c', 12); g.font = '900 92px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('CLOSED', 0, 6, 440); g.restore(); }, [1.6, 0.4, -12.0], 2.0 * M.back(t), { tint: '#ffffff' }));
      for (let i = 0; i < 5; i++) out.push(FXC('rain' + q(((f * 0.07) + i * 0.2) % 1, 1) + i, (p) => { for (let k = 0; k < 9; k++) p.stroke([[100 + k * 50 + ((f * 9 + i * 77) % 40), 100 + ((k * 91 + f * 31) % 700)], [80 + k * 50 + ((f * 9 + i * 77) % 40), 160 + ((k * 91 + f * 31) % 700)]], 6, '#dfe9f5'); }, [1 + i * 1.4, 1.2, -2 - i], 1.6, { tint: '#ffffff' }));
      break;
    }
    case 'finale': {
      const lie = ramp(f, 1034, 1064); crew(lie, lie > 0.6 ? 'relief' : 'grin'); boatman({ L: 'hang', R: 'hang' }, 'smile_closed');
      out.push(FXC('sp' + q(((f - 1028) / 36) % 1, 1), (p) => T.fxSparkle(p, ((f - 1028) / 36) % 1), [B.x, 2.0, B.z - 1.2], 2.6, { tint: '#ffffff' }));
      if (f >= 1084) out.push(FXC('ht' + q(((f - 1084) / 30) % 1, 1), (p) => T.fxHeart(p, ((f - 1084) / 30) % 1), [B.x - 0.4, 1.9, B.z], 0.4, { tint: '#ffffff' }));
      break;
    }
    case 'thumb': { crew(1, 'relief_open'); out.push(FXC('sp', (p) => T.fxSparkle(p, 0.4), [0, 2.0, -48.8], 2.6, { tint: '#ffffff' })); break; }
  }
  return out;
};
export const fxAt = () => [];
