// "The Sixty Dollar Hello" sets. Smooth painted Lambert materials (reference look: soft shaded 3D world, no ink lines; characters stay outlined cards).
// Locations sit far apart on the x axis and are shown only when the shot asks for them (S.loc):
//   piazza  x = 0      a sunny Rome square (fountain, gelato cart, arena in the distance, a plane overhead)
//   kitchen x = 200    Mom's kitchen at home
//   room    x = -200   Sam's hotel room (door, bed, rug)
//   cabin   x = 400    plane cabin with an oval window
//   stage   x = 600    plain studio floor for the receipt / scale / diagram gags
//   endcard x = 800    Simclaire end card set (teal, beaver icon)
import * as P from '../../engine/paint.js';
import { iconCanvas, TEAL } from './brand.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM, grad }) {
  const root = new THREE.Group(); scene.add(root);
  const R = P.rng(11);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (name, x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); g.userData.name = name; return g; };
  const L = { piazza: grp('piazza', 0), kitchen: grp('kitchen', 200), room: grp('room', -200), cabin: grp('cabin', 400), stage: grp('stage', 600), endcard: grp('endcard', 800) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);

  // ---------- painted textures ----------
  const cobble = (seed) => { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#b9a58a'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 12; j++) for (let i = -1; i < 12; i++) { const x = i * 46 + (j % 2) * 23 + r() * 4, y = j * 44 + r() * 3, h = 34 + r() * 8; g.fillStyle = `hsl(${32 + r() * 12},${14 + r() * 10}%,${52 + r() * 18}%)`; g.beginPath(); g.roundRect(x, y, 42, h, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 5, y + 4, 28, 4); }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(60,40,30,${.04 + r() * .07})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); } return c; };
  const facadeIt = (seed, wall, trim, shut, cols, rows) => { const [c, g] = cv(512, 768), r = P.rng(seed); g.fillStyle = wall; g.fillRect(0, 0, 512, 768);
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,244,224' : '110,70,40'},${0.04 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 768, 4 + r() * 28, 3 + r() * 20, r() * 3, 0, 7); g.fill(); }
    const cw = 512 / cols, rh = 768 / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = i * cw + cw * 0.28, y = j * rh + rh * 0.18, w = cw * 0.44, h = rh * 0.6;
      g.fillStyle = '#4a5f86'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill();
      g.fillStyle = 'rgba(180,215,255,.35)'; g.fillRect(x + 4, y + w * 0.5, w * 0.35, h * 0.5);
      g.fillStyle = shut; g.fillRect(x - w * 0.46, y + w * 0.12, w * 0.4, h - w * 0.06); g.fillRect(x + w * 1.06, y + w * 0.12, w * 0.4, h - w * 0.06);
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.5; for (let k = 1; k < 7; k++) { const yy = y + w * 0.12 + k * (h - w * 0.06) / 7; g.beginPath(); g.moveTo(x - w * 0.46, yy); g.lineTo(x - w * 0.06, yy); g.moveTo(x + w * 1.06, yy); g.lineTo(x + w * 1.46, yy); g.stroke(); }
      g.fillStyle = trim; g.fillRect(x - 8, y + h, w + 16, 9);
      if (r() < 0.4) { g.fillStyle = '#7a4a34'; g.fillRect(x - 6, y + h + 9, w + 12, 12); for (let k = 0; k < 6; k++) { g.fillStyle = ['#e0457b', '#f2c94c', '#ffffff', '#e0457b'][k % 4]; g.beginPath(); g.arc(x + k * (w / 5), y + h + 6, 6, 0, 7); g.fill(); } } }
    for (let j = 1; j < rows; j++) { g.fillStyle = 'rgba(90,60,40,.25)'; g.fillRect(0, j * rh - 2, 512, 4); }
    g.fillStyle = trim; g.fillRect(0, 0, 512, 14); return c; };
  const arena = () => { const [c, g] = cv(1024, 384); g.fillStyle = '#d9bb8c'; g.fillRect(0, 0, 1024, 384); const r = P.rng(5);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '120,80,50'},${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 384, 6 + r() * 26, 4 + r() * 16, 0, 0, 7); g.fill(); }
    for (let t = 0; t < 3; t++) for (let i = 0; i < 24; i++) { const x = i * (1024 / 24) + 6, y = 26 + t * 118, w = 24, h = 84; g.fillStyle = '#4a3a34'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(80,50,30,.4)'; for (let t = 1; t < 4; t++) g.fillRect(0, t * 118 - 6, 1024, 8); return c; };
  const stripes = (a, b, n = 8) => { const [c, g] = cv(256, 64); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n, 64); } return c; };

  // =========================== PIAZZA (Rome) ===========================
  const PZ = L.piazza;
  const matCobble = lam(P.tex(cobble(3)));
  put(tbox(160, 0.2, 160, 3.2), matCobble, 0, -0.1, -20, PZ, { cast: false });
  put(new THREE.CylinderGeometry(9, 9, 0.04, 40), lam(P.tex(cobble(7), 3, 3), { color: '#f2e6d0' }), 6, 0.01, -7, PZ, { cast: false });
  const FAC = [facadeIt(31, '#e3a977', '#f4e6cf', '#4e7a58', 4, 5), facadeIt(32, '#ecc57e', '#f7ecd8', '#3f6b8a', 4, 5), facadeIt(33, '#e2917a', '#f4e6cf', '#5c7a4a', 4, 5), facadeIt(34, '#efd8a6', '#f7ecd8', '#8a4a3a', 4, 5)].map((c) => lam(P.tex(c)));
  const roofM = col('#b85a38');
  const bld = (x, z, w, h, d, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); PZ.add(g); put(tbox(w, h, d, 9), FAC[i % FAC.length], 0, h / 2, 0, g); put(tbox(w + 0.7, 0.5, d + 0.7, 2), col('#f1e2c6'), 0, h + 0.25, 0, g); const rf = put(new THREE.CylinderGeometry(0.01, Math.max(w, d) * 0.62, 1.6, 4, 1), roofM, 0, h + 1.3, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); return g; };
  { let x = -56, i = 0; while (x < 56) { const w = 7 + R() * 5, h = 13 + R() * 6; bld(x + w / 2, -24, w, h, 10, i++); x += w + 0.3; } }
  { let z = 10, i = 1; while (z > -32) { const d = 7 + R() * 4, h = 11 + R() * 5; bld(-21, z - d / 2, 10, h, d, i++); bld(21, z - d / 2 - 1, 10, h, d, i++); z -= d + 0.3; } }
  // the arena (generic ancient amphitheatre) far behind the square
  { const g = new THREE.Group(); g.position.set(-18, 0, -96); PZ.add(g); const am = lam(P.tex(arena(), 3, 1), { side: THREE.DoubleSide });
    put(new THREE.CylinderGeometry(40, 42, 30, 64, 1, true, -1.9, 3.9), am, 0, 15, 0, g, { cast: false }); put(new THREE.CylinderGeometry(40, 40, 6, 64, 1, true, -1.9, 3.9), am, 0, 33, 0, g, { cast: false }); }
  // fountain
  { const g = new THREE.Group(); g.position.set(6, 0, -7); PZ.add(g); const st = col('#e8dcc4'), wt = col('#5cc6e6', { emissive: new THREE.Color('#1c6a86'), emissiveIntensity: 0.5 });
    put(new THREE.CylinderGeometry(3.4, 3.6, 0.9, 32), st, 0, 0.45, 0, g); put(new THREE.CylinderGeometry(3.0, 3.0, 0.1, 32), wt, 0, 0.86, 0, g, { cast: false });
    put(new THREE.CylinderGeometry(0.5, 0.7, 2.2, 14), st, 0, 1.9, 0, g); put(new THREE.CylinderGeometry(1.5, 0.6, 0.5, 24), st, 0, 2.7, 0, g); put(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 24), wt, 0, 2.96, 0, g, { cast: false });
    put(new THREE.CylinderGeometry(0.25, 0.4, 1.4, 12), st, 0, 3.6, 0, g); put(new THREE.SphereGeometry(0.4, 14, 10), st, 0, 4.4, 0, g);
    put(new THREE.ConeGeometry(0.45, 1.8, 12, 1, true), bas('#d9f4ff', { transparent: true, opacity: 0.6, side: THREE.DoubleSide }), 0, 5.2, 0, g, { cast: false }); }
  // gelato cart
  { const g = new THREE.Group(); g.position.set(-5.2, 0, -3.2); g.rotation.y = 0.35; PZ.add(g);
    put(tbox(2.4, 1.1, 1.3, 1), col('#f6c9d6'), 0, 0.75, 0, g); put(tbox(2.5, 0.12, 1.4, 1), col('#ffffff'), 0, 1.35, 0, g);
    for (const x of [-0.9, 0.9]) for (const z of [-0.7, 0.7]) { const w = put(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 16), col('#2a2630'), x, 0.34, z, g); w.rotation.x = Math.PI / 2; }
    for (const [x, z] of [[-1.15, -0.6], [1.15, -0.6]]) put(tbox(0.08, 1.5, 0.08, 1), col('#7a5a3a'), x, 2.0, z, g);
    const aw = put(new THREE.BoxGeometry(2.9, 0.07, 1.9), lam(P.tex(stripes('#ffffff', '#e04a5a'), 1, 1)), 0, 2.78, 0.05, g); aw.rotation.x = 0.12;
    put(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('GELATO', '#ffffff', '#e04a5a')) }), 0, 1.95, 0.72, g, { cast: false });
    for (let i = 0; i < 3; i++) put(new THREE.SphereGeometry(0.22, 12, 10), col(['#f8d46a', '#e87a9a', '#6ac4a2'][i]), -0.6 + i * 0.6, 1.55, 0.2, g); }
  // cafe umbrellas, trees, lamps
  const umb = (x, z, c1) => { const g = new THREE.Group(); g.position.set(x, 0, z); PZ.add(g); put(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), col('#6a5a4a'), 0, 1.3, 0, g); put(new THREE.ConeGeometry(1.9, 0.7, 16), lam(P.tex(stripes('#ffffff', c1, 8))), 0, 2.8, 0, g); put(new THREE.CylinderGeometry(0.7, 0.7, 0.06, 16), col('#f1e8d8'), 0, 0.78, 0, g); put(new THREE.CylinderGeometry(0.06, 0.06, 0.78, 8), col('#6a5a4a'), 0, 0.39, 0, g); };
  umb(13.5, 1.5, '#2f8a7a'); umb(15.5, -3.5, '#e04a5a'); umb(-10.5, 2.5, '#e0a02a');
  const cyp = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); PZ.add(g); put(new THREE.CylinderGeometry(0.12, 0.18, 1.2, 8), col('#5a4030'), 0, 0.6, 0, g); put(new THREE.ConeGeometry(0.95, 5.6, 14), col('#3f6b3a'), 0, 3.6, 0, g); };
  [[-12, -12], [-12, 1], [16.5, -14], [16.5, 6], [-9, -20], [24, -20]].forEach(([x, z], i) => cyp(x, z, 1 + (i % 3) * 0.15));
  const pine = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); PZ.add(g); put(new THREE.CylinderGeometry(0.2, 0.3, 4.4, 8), col('#6a4a32'), 0, 2.2, 0, g); [[0, 5.3, 0, 2.3], [-1.4, 4.7, 0.5, 1.6], [1.5, 4.9, -0.4, 1.7]].forEach(([x2, y, z2, r]) => { const s2 = put(new THREE.SphereGeometry(r, 14, 10), col('#4f8a3c'), x2, y, z2, g); s2.scale.y = 0.62; }); };
  pine(-14, -6, 1.1); pine(19, -9, 1.2);
  for (const x of [-9, 3, 12.5]) { const g = new THREE.Group(); g.position.set(x, 0, 6.6); PZ.add(g); put(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), col('#2a2630'), 0, 1.8, 0, g); put(new THREE.SphereGeometry(0.28, 12, 8), bas('#fff0b8'), 0, 3.8, 0, g, { cast: false }); }
  // plane in the sky
  const plane = new THREE.Group(); PZ.add(plane);
  { const wh = col('#f4f6f8'), tl = col(TEAL); const fus = put(new THREE.CylinderGeometry(1.1, 1.1, 9, 16), wh, 0, 0, 0, plane); fus.rotation.z = Math.PI / 2; const nose = put(new THREE.SphereGeometry(1.1, 16, 10), wh, 4.5, 0, 0, plane); nose.scale.x = 1.6; const tail = put(new THREE.ConeGeometry(1.1, 3, 16), wh, -5.8, 0.2, 0, plane); tail.rotation.z = Math.PI / 2;
    put(tbox(2.6, 0.18, 12.5, 1), wh, 0.4, -0.35, 0, plane); put(tbox(1.4, 0.14, 4.6, 1), wh, -5.4, 0.2, 0, plane); put(tbox(1.8, 2.2, 0.16, 1), tl, -5.2, 1.5, 0, plane);
    for (const z of [-3.2, 3.2]) { const e = put(new THREE.CylinderGeometry(0.5, 0.5, 1.8, 12), col('#c9ced6'), 1.0, -0.9, z, plane); e.rotation.z = Math.PI / 2; } }
  plane.scale.setScalar(2.3); plane.visible = false;

  // =========================== KITCHEN (Mom, x = 200) ===========================
  const KT = L.kitchen;
  put(tbox(14, 0.2, 14, 1.2), lam(P.tex(P.planks(3), 1, 1), { color: '#e6c8a0' }), 0, -0.1, 0, KT, { cast: false });
  put(tbox(14, 6, 0.3, 4), col('#f2d89c'), 0, 3, -5, KT); put(tbox(0.3, 6, 14, 4), col('#efd29a'), -6, 3, 0, KT); put(tbox(0.3, 6, 14, 4), col('#efd29a'), 6, 3, 0, KT);
  put(tbox(3.2, 2.4, 0.1, 1), bas('#bfe6ff'), -1.4, 3.2, -4.8, KT, { cast: false }); put(tbox(3.5, 0.18, 0.2, 1), col('#ffffff'), -1.4, 1.95, -4.8, KT); for (const x of [-3.2, 0.4]) put(tbox(0.7, 2.6, 0.12, 1), col('#e06a7a'), x, 3.2, -4.7, KT);
  put(tbox(5, 1.0, 1.4, 1), col('#ffffff'), 3.2, 0.5, -4.1, KT); put(tbox(5.1, 0.1, 1.5, 1), col('#b88a58'), 3.2, 1.03, -4.1, KT);
  put(tbox(1.4, 3.2, 1.2, 1), col('#e8eef2'), -4.9, 1.6, -4.1, KT);
  put(tbox(2.2, 0.1, 1.4, 1), col('#c8925a'), 3.6, 1.05, -2.6, KT); for (const [x, z] of [[2.8, -2.1], [4.4, -2.1], [2.8, -3.1], [4.4, -3.1]]) put(tbox(0.1, 1.05, 0.1, 1), col('#8a5a34'), x, 0.52, z, KT);
  for (const x of [2.9, 4.3]) { put(tbox(0.7, 0.1, 0.7, 1), col('#e0457b'), x, 0.62, -1.6, KT); put(tbox(0.7, 0.7, 0.08, 1), col('#e0457b'), x, 1.0, -1.3, KT); }
  { const c = put(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 24), bas('#ffffff'), 3.6, 4.4, -4.8, KT, { cast: false }); c.rotation.x = Math.PI / 2; const k = put(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 24), bas('#fff7e0'), 3.6, 4.4, -4.78, KT, { cast: false }); k.rotation.x = Math.PI / 2; }
  put(new THREE.CylinderGeometry(0.22, 0.28, 0.4, 14), col('#d94a3c'), 3.0, 1.28, -4.1, KT); put(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12), col('#6ac4a2'), 4.2, 1.28, -4.1, KT);

  // =========================== HOTEL ROOM (Sam, x = -200) ===========================
  const RM = L.room;
  put(tbox(14, 0.2, 14, 1.2), lam(P.tex(P.planks(8), 1, 1), { color: '#d8b48a' }), 0, -0.1, 0, RM, { cast: false });
  put(tbox(14, 6, 0.3, 4), col('#d9c3a6'), 0, 3, -5, RM); put(tbox(0.3, 6, 14, 4), col('#cdb596'), -6, 3, 0, RM); put(tbox(0.3, 6, 14, 4), col('#cdb596'), 6, 3, 0, RM);
  { put(tbox(2.0, 3.6, 0.2, 1), col('#6a4a30'), 0, 1.8, -4.8, RM); put(tbox(1.7, 3.3, 0.1, 1), col('#a8794a'), 0, 1.75, -4.68, RM); put(tbox(1.7, 0.05, 0.12, 1), bas('#120f14'), 0, 0.03, -4.62, RM, { cast: false }); put(new THREE.SphereGeometry(0.1, 10, 8), col('#e8c04a'), 0.6, 1.6, -4.58, RM); }
  put(tbox(3.4, 0.7, 5.2, 1), col('#ffffff'), 4.0, 0.45, -1.6, RM); put(tbox(3.5, 0.3, 5.3, 1), col('#5c8aa8'), 4.0, 0.95, -1.6, RM); put(tbox(3.0, 0.3, 1.0, 1), col('#ffffff'), 4.0, 1.2, -3.7, RM);
  put(tbox(3.2, 0.06, 4.4, 1), col('#c0504a'), -1.0, 0.04, 0.6, RM, { cast: false });
  put(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), col('#4a3a30'), -4.5, 1.3, -3.5, RM); put(new THREE.ConeGeometry(0.7, 0.9, 16, 1, true), bas('#ffe9b0', { side: THREE.DoubleSide }), -4.5, 2.8, -3.5, RM, { cast: false });
  put(tbox(3.0, 2.4, 0.1, 1), bas('#bfe0f4'), -3.4, 3.4, -4.8, RM, { cast: false });

  // =========================== PLANE CABIN (Lia, x = 400) ===========================
  const CB = L.cabin;
  put(tbox(14, 0.2, 14, 2), col('#7a8a96'), 0, -0.1, 0, CB, { cast: false });
  put(tbox(0.3, 6, 14, 4), col('#eef1f4'), -3.4, 3, 0, CB); put(tbox(14, 0.3, 14, 4), col('#eef1f4'), 0, 6, 0, CB);
  { const win = put(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 28), bas('#7ec4f4'), -3.2, 2.5, 0, CB, { cast: false }); win.rotation.z = Math.PI / 2; win.scale.set(1, 1, 1.35);
    const fr = put(new THREE.TorusGeometry(1.0, 0.1, 8, 28), col('#dfe4e8'), -3.26, 2.5, 0, CB, { cast: false }); fr.rotation.y = Math.PI / 2; fr.scale.set(1, 1.35, 1);
    const cl = put(new THREE.SphereGeometry(0.5, 10, 8), bas('#ffffff'), -3.1, 2.4, 0.2, CB, { cast: false }); cl.scale.set(0.3, 0.4, 1.0); }
  for (const z of [-2.4, 0.0, 2.4]) { put(tbox(1.2, 0.18, 1.0, 1), col(TEAL), -2.1, 0.7, z, CB); put(tbox(0.25, 1.3, 1.0, 1), col(TEAL), -2.75, 1.3, z, CB); }
  put(tbox(1.4, 0.7, 7, 1), col('#f4f6f8'), -3.0, 5.2, 0, CB);

  // =========================== STAGE (receipt / scale gags, x = 600) ===========================
  const SG = L.stage;
  put(tbox(60, 0.2, 60, 2), col('#efe2c8'), 0, -0.1, 0, SG, { cast: false }); put(tbox(60, 24, 0.4, 4), col('#d9e8ea'), 0, 12, -8, SG, { cast: false });

  // =========================== END CARD SET (x = 800) ===========================
  const EC = L.endcard;
  { const [bc, bg] = cv(256, 512); bg.fillStyle = TEAL; bg.fillRect(0, 0, 256, 512);
    put(new THREE.PlaneGeometry(40, 70), new THREE.MeshBasicMaterial({ map: P.tex(bc) }), 0, 12, -6, EC, { cast: false });
    put(new THREE.PlaneGeometry(8.4, 8.4), new THREE.MeshBasicMaterial({ map: P.tex(iconCanvas) }), 0, 10.2, -5.9, EC, { cast: false });
    const [tc, tg] = cv(1024, 512); tg.textAlign = 'center'; tg.textBaseline = 'middle'; tg.lineJoin = 'round'; tg.font = '900 190px Arial Black, Arial'; tg.lineWidth = 26; tg.strokeStyle = '#173735'; tg.strokeText('SiM Claire', 512, 170); tg.fillStyle = '#ffffff'; tg.fillText('SiM Claire', 512, 170);
    tg.font = '800 52px Arial'; tg.lineWidth = 10; tg.strokeText('Travel eSIMs for 150+ destinations', 512, 330); tg.fillStyle = '#ffd37a'; tg.fillText('Travel eSIMs for 150+ destinations', 512, 330);
    tg.font = '900 110px Arial Black, Arial'; tg.lineWidth = 18; tg.strokeText('simclaire.com', 512, 450); tg.fillStyle = '#ffffff'; tg.fillText('simclaire.com', 512, 450);
    put(new THREE.PlaneGeometry(9.4, 4.7), new THREE.MeshBasicMaterial({ map: P.tex(tc), transparent: true }), 0, 4.6, -5.8, EC, { cast: false }); }

  const update = (S, f) => {
    for (const k of Object.keys(L)) L[k].visible = (S.loc || 'piazza') === k;
    const pl = S.plane; plane.visible = !!pl && (S.loc || 'piazza') === 'piazza';
    if (pl) { plane.position.set(pl.x, pl.y, pl.z); plane.rotation.set(pl.roll || 0, pl.yaw || 0, pl.pitch || 0);  }
  };
  return { update };
}
