// Matera sets — soft painted Lambert look (no ink lines; the characters stay outlined cards). Locations sit far apart on the x axis and are shown only when the shot asks (S.loc):
//   sassi  x = 0     the cave town: three stone terraces of arched doorways, a cobbled street, the MATERA signpost, weeds that grow over the "years"
//   cave   x = 200   one vaulted cave room that can be dressed as: family (crowded), sick (a cot, one candle), hotel (white bed, lamps)
//   office x = -200  the clerk's office: desk, flag, big window onto the town (dark/empty or lit/busy)
//   estate x = 400   the "brand new concrete apartment": grey block, steep concrete stairs, bare road
//   townB  x = 600   another old town being rebuilt (old arched house collapses, grey box rises)
// Camera looks toward -z in every location, so screen-right is +x.
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM, grad }) {
  const root = new THREE.Group(); scene.add(root);
  const R = P.rng(21);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (name, x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); g.userData.name = name; return g; };
  const L = { sassi: grp('sassi', 0), cave: grp('cave', 200), office: grp('office', -200), estate: grp('estate', 400), townB: grp('townB', 600) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);

  // ---------- painted textures ----------
  const sand = (seed, hue = 36, sat = 30, lig = 70) => { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++) { const y = j * 64 + r() * 6; let x = (j % 2) * 40 - 20 + r() * 20; while (x < 512) { const w = 70 + r() * 70; g.fillStyle = `hsl(${hue + r() * 10 - 4},${sat - 4 + r() * 10}%,${lig - 5 + r() * 12}%)`; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, 58, 10); g.fill(); g.fillStyle = 'rgba(255,248,230,.18)'; g.fillRect(x + 8, y + 6, w - 20, 5); x += w; } }
    g.strokeStyle = 'rgba(90,60,30,.28)'; g.lineWidth = 3; for (let j = 0; j <= 8; j++) { g.beginPath(); g.moveTo(0, j * 64); g.lineTo(512, j * 64); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,215' : '110,80,50'},${0.04 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3); } return c; };
  const cobble = (seed) => { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = '#9b8a72'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 11; j++) for (let i = -1; i < 11; i++) { const x = i * 50 + (j % 2) * 25 + r() * 4, y = j * 47 + r() * 3, h = 38 + r() * 8; g.fillStyle = `hsl(${30 + r() * 10},${12 + r() * 10}%,${56 + r() * 16}%)`; g.beginPath(); g.roundRect(x, y, 46, h, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 5, y + 4, 26, 4); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(50,35,25,${.04 + r() * .06})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); } return c; };
  const concrete = (seed, base = 176) => { const [c, g] = cv(512, 512), r = P.rng(seed); g.fillStyle = `rgb(${base},${base + 2},${base})`; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) { const v = base - 22 + r() * 44; g.fillStyle = `rgba(${v},${v},${v},${.05 + r() * .09})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 22, 2 + r() * 14, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(40,40,40,.3)'; g.lineWidth = 3; g.strokeRect(2, 2, 508, 508); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(40,36,30,.08)'; g.fillRect(40 + i * 120, 0, 10 + r() * 8, 512); } return c; };
  const blockFacade = (seed) => { const [c, g] = cv(1024, 512), r = P.rng(seed); g.fillStyle = '#a9aaa8'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1800; i++) { const v = 150 + r() * 50; g.fillStyle = `rgba(${v},${v},${v},${.06 + r() * .08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 3 + r() * 24, 2 + r() * 14, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = 30 + i * 124, y = 30 + j * 120; g.fillStyle = '#3a4650'; g.fillRect(x, y, 70, 82); g.fillStyle = 'rgba(190,215,235,.35)'; g.fillRect(x + 4, y + 4, 24, 74); g.fillStyle = '#8a8c8a'; g.fillRect(x - 6, y + 82, 82, 8); if (r() < 0.25) { g.fillStyle = '#c8b050'; g.fillRect(x + 8, y + 44, 54, 30); } }
    g.fillStyle = 'rgba(50,40,30,.18)'; for (let i = 0; i < 8; i++) g.fillRect(24 + i * 124, 0, 6, 512); return c; };
  const viewTex = (lit) => { const [c, g] = cv(1024, 512), r = P.rng(7); const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, lit ? '#6fb2ee' : '#9fb0bd'); sk.addColorStop(1, lit ? '#e8f2ff' : '#cfd6da'); g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = lit ? '#c9a275' : '#9a8d80'; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 300); g.lineTo(260, 250); g.lineTo(520, 200); g.lineTo(800, 150); g.lineTo(1024, 120); g.lineTo(1024, 512); g.fill();
    for (let t = 0; t < 4; t++) for (let i = 0; i < 9; i++) { const x = 70 + i * 100 + t * 25 - (t * 10), y = 300 - t * 52 - i * 12 + 30; g.fillStyle = lit ? '#ffe8a8' : '#4a423c'; g.beginPath(); g.moveTo(x, y + 36); g.lineTo(x, y + 14); g.arc(x + 14, y + 14, 14, Math.PI, 0); g.lineTo(x + 28, y + 36); g.fill(); if (lit && i % 3 === t % 3) { g.fillStyle = '#7a1f2b'; g.fillRect(x - 4, y - 18, 36, 14); } }
    if (lit) for (let i = 0; i < 14; i++) { g.fillStyle = ['#e0457b', '#f2c94c', '#3ba0e0'][i % 3]; g.fillRect(40 + i * 70, 470 - (i % 4) * 8, 10, 22); }
    else for (let i = 0; i < 30; i++) { g.fillStyle = '#5f7a48'; g.beginPath(); g.arc(20 + r() * 980, 470 + r() * 30, 6 + r() * 8, 0, 7); g.fill(); } return c; };

  const archShape = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; };
  const archGeo = (w, h) => new THREE.ShapeGeometry(archShape(w, h), 18);
  const matDark = bas('#17110d'), matDark2 = bas('#2a1c14'), matSurr = col('#f0dfbd'), matWood = col('#7a4a2a'), matWin = bas('#3b4a58');
  /** an arched doorway on a wall facing +z: surround, dark opening, optional plank door leaf */
  const doorway = (parent, x, y, z, w, h, o = {}) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    put(archGeo(w + 0.5, h + 0.28), matSurr, 0, -0.02, 0.012, g, { cast: false }); put(archGeo(w, h), o.lit ? bas('#ffe6b0') : matDark, 0, 0, 0.03, g, { cast: false }); if (!o.window) put(archGeo(w * 0.78, h * 0.86), o.lit ? bas('#ffd488') : matDark2, 0, 0, 0.045, g, { cast: false });
    if (o.door) put(new THREE.PlaneGeometry(w * 0.9, h * 0.86), matWood, 0, h * 0.43, 0.06, g, { cast: false });
    if (!o.window) put(tbox(w + 0.9, 0.12, 0.34, 1), col('#e3cfa6'), 0, -0.04, 0.17, g); return g; };

  // =========================== SASSI (the cave town, x = 0) ===========================
  const SA = L.sassi;
  const matSand = lam(P.tex(sand(5), 1, 1)), matSand2 = lam(P.tex(sand(9, 33, 26, 66), 1, 1)), matSandTop = col('#e6d2a6'), matCob = lam(P.tex(cobble(3), 1, 1));
  put(tbox(160, 0.2, 80, 3.4), matCob, 0, -0.1, -4, SA, { cast: false });                                     // street
  const tier = (zc, d, hh, x0 = 0, w = 80, m = matSand) => put(tbox(w, hh, d, 3.4), m, x0, hh / 2, zc, SA);
  tier(-10, 4, 5.6);                                                  // tier 1: front face z = -8
  put(tbox(80, 0.25, 4.2, 2), matSandTop, 0, 5.72, -10, SA, { cast: false });
  tier(-15, 6, 11.4, 0, 80, matSand2);                                // tier 2: front face z = -12
  put(tbox(80, 0.25, 6.2, 2), matSandTop, 0, 11.52, -15, SA, { cast: false });
  tier(-21, 6, 17.2);                                                 // tier 3: front face z = -18
  put(tbox(80, 0.25, 6.2, 2), matSandTop, 0, 17.32, -21, SA, { cast: false });
  const DOORX = [-18, -12, -6, 0, 6, 12, 18];                          // tier 1 doorways (the farmer's is x = 0)
  const doors1 = DOORX.map((x, i) => doorway(SA, x, 0, -7.98, 1.9, 2.7, { door: i % 3 === 1 }));
  [-15, -9, -3, 3, 9, 15].forEach((x) => doorway(SA, x, 1.9, -7.98, 0.95, 1.45, { window: true }));
  [-16, -9.5, -3, 3.5, 10, 16.5].forEach((x, i) => { doorway(SA, x, 5.74, -11.98, 1.9, 2.7, { door: i % 2 === 0 }); doorway(SA, x + 3.2, 7.4, -11.98, 0.95, 1.5, { window: true }); });
  [-14, -7.5, -1, 5.5, 12, 18].forEach((x, i) => { doorway(SA, x, 11.54, -17.98, 1.9, 2.7, { door: i % 2 === 1 }); doorway(SA, x + 3.2, 13.2, -17.98, 0.95, 1.5, { window: true }); });
  // flat-roofed little houses and chimneys along the skyline, bell tower
  for (let i = 0; i < 12; i++) { const w = 3 + R() * 3, h = 1.4 + R() * 2.2, x = -34 + i * 6.4 + R() * 2; put(tbox(w, h, 3 + R() * 2, 2.4), i % 2 ? matSand : matSand2, x, 17.4 + h / 2, -22 - R() * 2, SA); }
  { const g = new THREE.Group(); g.position.set(-10, 17.4, -23); SA.add(g); put(tbox(3.2, 11, 3.2, 2.4), matSand2, 0, 5.5, 0, g); put(archGeo(1.3, 2.6), matDark, 0, 6.2, 1.62, g, { cast: false }); put(new THREE.ConeGeometry(2.4, 2.6, 4), col('#b2653b'), 0, 12.3, 0, g).rotation.y = Math.PI / 4; }
  // far ravine wall + hills
  put(tbox(360, 42, 6, 9), lam(P.tex(sand(11, 28, 24, 60), 1, 1)), 0, 21, -120, SA, { cast: false });
  put(tbox(360, 6, 80, 9), col('#b99a6c'), 0, 40, -150, SA, { cast: false });
  // street dressing
  const pot = (x, z, c = '#c0663a', s = 1) => { put(new THREE.CylinderGeometry(0.3 * s, 0.22 * s, 0.55 * s, 14), col(c), x, 0.28 * s, z, SA); put(new THREE.SphereGeometry(0.3 * s, 10, 8), col('#4f8a3c'), x, 0.7 * s, z, SA); };
  [[-9, -6.8], [-3, -6.9], [3, -6.8], [9.2, -6.9], [-14.8, -6.8], [15.2, -6.8]].forEach(([x, z], i) => pot(x, z, ['#c0663a', '#d98a52', '#b8523a'][i % 3], 1 + (i % 2) * 0.25));
  { const g = new THREE.Group(); g.position.set(-17.5, 0, -3.5); SA.add(g); put(new THREE.CylinderGeometry(0.22, 0.34, 3.4, 10), col('#5a4030'), 0, 1.7, 0, g); for (const [x, y, z, r] of [[0, 4.2, 0, 1.9], [-1.4, 3.7, 0.5, 1.4], [1.4, 3.9, -0.4, 1.5]]) { const s2 = put(new THREE.SphereGeometry(r, 14, 10), col('#7d9a5a'), x, y, z, g); s2.scale.y = 0.65; } }
  { const g = new THREE.Group(); g.position.set(14, 0, -2.6); g.rotation.y = -0.4; SA.add(g); put(tbox(2.6, 0.2, 1.4, 1), col('#8a5a2c'), 0, 0.75, 0, g); for (const x of [-1.0, 1.0]) { const w = put(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 18), col('#6a4220'), x, 0.55, 0.78, g); w.rotation.x = Math.PI / 2; const w2 = put(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 18), col('#6a4220'), x, 0.55, -0.78, g); w2.rotation.x = Math.PI / 2; } put(tbox(0.12, 0.7, 1.4, 1), col('#8a5a2c'), -1.3, 1.15, 0, g); put(tbox(0.12, 0.7, 1.4, 1), col('#8a5a2c'), 1.3, 1.15, 0, g); }
  // the MATERA signpost (a real sign in the street)
  const sign = new THREE.Group(); sign.position.set(3.4, 0, -2.4); SA.add(sign);
  put(tbox(0.22, 2.6, 0.22, 1), col('#6a4220'), 0, 1.3, 0, sign); put(new THREE.PlaneGeometry(2.3, 0.95), new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('MATERA', '#f6efd9', '#3a2a1c')) }), 0, 1.9, 0.14, sign, { cast: false }); put(tbox(2.4, 1.05, 0.12, 1), col('#7a4a2a'), 0, 1.9, 0.05, sign);
  // weeds that take the town back (grow with worldAt.weeds)
  const weeds = [];
  for (let i = 0; i < 80; i++) { const g = new THREE.Group(); const x = -24 + R() * 48, z = -7.4 + R() * 9; g.position.set(x, 0, z); SA.add(g); const n = 5 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, c = put(new THREE.ConeGeometry(0.07, 0.5 + R() * 0.55, 5), col(['#5a8a3a', '#6e9a42', '#4a7a32'][k % 3]), Math.cos(a) * 0.16, 0.3, Math.sin(a) * 0.16, g, { cast: false }); c.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); } g.userData.k = i / 80; g.scale.setScalar(0.001); weeds.push(g); }
  // cobwebs / dust sheets are cards; nothing else here

  // =========================== CAVE ROOM (x = 200): family | sick | hotel dressing ===========================
  const CV = L.cave;
  const matRock = lam(P.tex(sand(15, 32, 26, 64), 1, 1), { side: THREE.DoubleSide });
  put(tbox(14, 0.2, 18, 2), lam(P.tex(P.tiles(5), 1, 1), { color: '#d8c6a4' }), 0, -0.1, -2, CV, { cast: false });
  put(tbox(0.4, 1.4, 16, 3), matSand, -3.9, 0.7, -2, CV); put(tbox(0.4, 1.4, 16, 3), matSand, 3.9, 0.7, -2, CV);
  { const vault = put(new THREE.CylinderGeometry(3.9, 3.9, 16, 32, 1, true, Math.PI / 2, Math.PI), matRock, 0, 1.4, -2, CV, { cast: false }); vault.rotation.x = Math.PI / 2; }
  put(tbox(8.4, 6.4, 0.4, 3), matSand2, 0, 3.2, -8.3, CV);                                                       // back wall
  put(tbox(8.4, 6.4, 0.4, 3), matSand2, 0, 3.2, 6.5, CV, { cast: false });                                       // front wall behind the camera
  { const w = doorway(CV, 0, 2.6, -8.08, 1.7, 2.3, { window: true }); put(archGeo(1.45, 2.0), bas('#bfe4ff'), 0, 2.6, -8.03, CV, { cast: false }); }   // a window onto the sky
  // family dressing
  const FAM = new THREE.Group(); CV.add(FAM);
  put(tbox(2.4, 0.12, 1.2, 1), col('#a8743c'), -1.2, 0.9, -3.6, FAM); for (const [x, z] of [[-2.2, -4.1], [-0.2, -4.1], [-2.2, -3.1], [-0.2, -3.1]]) put(tbox(0.12, 0.9, 0.12, 1), col('#7a4a2a'), x, 0.45, z, FAM);
  put(tbox(1.6, 0.14, 0.5, 1), col('#8a5a2c'), -1.2, 0.5, -2.2, FAM); put(tbox(0.12, 0.5, 0.4, 1), col('#7a4a2a'), -1.9, 0.25, -2.2, FAM); put(tbox(0.12, 0.5, 0.4, 1), col('#7a4a2a'), -0.5, 0.25, -2.2, FAM);
  put(new THREE.CylinderGeometry(0.34, 0.28, 0.4, 14), col('#6a6a72'), -1.0, 1.16, -3.6, FAM); put(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 12), col('#d98a52'), -1.8, 1.13, -3.6, FAM);
  put(tbox(2.6, 0.32, 1.8, 1), col('#d9bf78'), 2.8, 0.16, -5.6, FAM); for (let i = 0; i < 9; i++) { const s = put(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 5), col('#c9a85a'), 1.6 + R() * 2.4, 0.4, -6.4 + R() * 1.6, FAM); s.rotation.z = R() * 3; }
  put(tbox(3.0, 0.5, 1.2, 1), col('#8a5a2c'), -2.8, 0.25, -6.6, FAM); put(tbox(2.8, 0.2, 1.1, 1), col('#c9744a'), -2.8, 0.58, -6.6, FAM);
  for (let i = 0; i < 7; i++) put(new THREE.SphereGeometry(0.1, 8, 6), col(i % 2 ? '#f4efe2' : '#c9a85a'), -3.4 + i * 0.03, 3.4 - i * 0.15, -5.9 + (i % 2) * 0.1, FAM);
  { const f = put(new THREE.SphereGeometry(0.28, 10, 8), bas('#ff9a3a'), 2.6, 1.0, -7.7, FAM, { cast: false }); f.scale.y = 1.4; put(tbox(1.5, 0.3, 0.5, 1), col('#6a5a4a'), 2.6, 0.2, -7.8, FAM); }
  put(tbox(0.6, 0.6, 0.6, 1), col('#7a4a2a'), 3.0, 0.3, -2.4, FAM);
  // sick-room dressing (one low cot, a stool, a candle; everything else bare)
  const SICK = new THREE.Group(); CV.add(SICK);
  put(tbox(2.3, 0.4, 1.1, 1), col('#7a4a2a'), -0.6, 0.35, -3.5, SICK); put(tbox(2.1, 0.22, 0.95, 1), col('#e8e4da'), -0.6, 0.66, -3.5, SICK); put(tbox(0.7, 0.18, 0.7, 1), col('#ffffff'), -1.4, 0.82, -3.5, SICK); put(tbox(1.4, 0.2, 0.96, 1), col('#a85a50'), -0.2, 0.8, -3.5, SICK);
  put(tbox(0.5, 0.5, 0.5, 1), col('#8a5a2c'), 1.2, 0.25, -3.2, SICK); put(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 8), col('#f6efd9'), 1.2, 0.63, -3.2, SICK); { const fl = put(new THREE.SphereGeometry(0.07, 8, 6), bas('#ffcc66'), 1.2, 0.82, -3.2, SICK, { cast: false }); fl.scale.y = 1.6; }
  put(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 10), col('#4a8aa0'), 1.55, 0.6, -3.1, SICK); put(tbox(1.6, 0.12, 0.6, 1), col('#a8743c'), 2.8, 0.7, -6.8, SICK);
  // hotel dressing: a big white bed, lamps, rug, flowers, a picture, curtains
  const HOT = new THREE.Group(); CV.add(HOT);
  put(tbox(3.0, 0.4, 2.5, 1), col('#6a3d22'), 0, 0.2, -5.2, HOT); put(tbox(2.8, 0.3, 2.3, 1), col('#ffffff'), 0, 0.55, -5.2, HOT); put(tbox(3.1, 1.5, 0.2, 1), col('#6a3d22'), 0, 0.95, -6.4, HOT);
  put(tbox(1.5, 0.14, 1.3, 1), col('#d8c08a'), 0.75, 0.74, -4.6, HOT); put(tbox(0.8, 0.2, 0.7, 1), col('#f6f2ea'), -0.6, 0.78, -4.6, HOT);
  put(new THREE.CylinderGeometry(1.7, 1.7, 0.04, 28), col('#b8523a'), 0, 0.03, -3.2, HOT, { cast: false });
  for (const x of [-2.0, 2.0]) { put(tbox(0.7, 0.7, 0.7, 1), col('#7a4a2a'), x, 0.35, -5.6, HOT); put(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), col('#c9a24a'), x, 0.95, -5.6, HOT); put(new THREE.SphereGeometry(0.26, 12, 10), bas('#ffe6a8'), x, 1.38, -5.6, HOT, { cast: false }); }
  put(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 10), col('#4f8a9a'), 2.0, 0.88, -5.6, HOT); for (let i = 0; i < 5; i++) put(new THREE.SphereGeometry(0.1, 8, 6), col(['#e0457b', '#f2c94c', '#ffffff'][i % 3]), 1.88 + i * 0.06, 1.2 + (i % 2) * 0.1, -5.6, HOT);
  put(tbox(1.0, 0.8, 0.08, 1), col('#c9a24a'), -2.6, 3.0, -8.0, HOT); put(tbox(0.84, 0.64, 0.05, 1), col('#7ab0d8'), -2.6, 3.0, -7.96, HOT, { cast: false });
  for (const x of [-1.3, 1.3]) put(tbox(0.7, 2.8, 0.1, 1), col('#b8523a'), x, 2.5, -8.0, HOT);

  // =========================== OFFICE (the clerk, x = -200) ===========================
  const OF = L.office;
  put(tbox(16, 0.2, 14, 1.4), lam(P.tex(P.planks(8), 1, 1), { color: '#c9a374' }), 0, -0.1, -1, OF, { cast: false });
  put(tbox(16, 7, 0.3, 4), col('#d9cdb4'), 0, 3.5, -7, OF); put(tbox(0.3, 7, 14, 4), col('#cfc2a6'), -8, 3.5, -1, OF); put(tbox(0.3, 7, 14, 4), col('#cfc2a6'), 8, 3.5, -1, OF);
  put(tbox(16, 1.1, 0.4, 1), col('#7a5a3a'), 0, 0.55, -6.8, OF, { cast: false });
  const viewDim = lam(P.tex(viewTex(false), 1, 1)), viewLit = lam(P.tex(viewTex(true), 1, 1)); viewDim.fog = viewLit.fog = false;
  const view = put(new THREE.PlaneGeometry(5.2, 2.9), viewDim, 1.8, 2.6, -6.78, OF, { cast: false });
  put(tbox(5.5, 0.18, 0.3, 1), col('#6a4220'), 1.8, 1.08, -6.72, OF); put(tbox(5.5, 0.18, 0.3, 1), col('#6a4220'), 1.8, 4.12, -6.72, OF); put(tbox(0.18, 3.2, 0.3, 1), col('#6a4220'), -0.95, 2.6, -6.72, OF); put(tbox(0.18, 3.2, 0.3, 1), col('#6a4220'), 4.55, 2.6, -6.72, OF); put(tbox(0.12, 3.0, 0.3, 1), col('#6a4220'), 1.8, 2.6, -6.72, OF);
  put(tbox(3.4, 0.16, 1.6, 1), col('#7a4a2a'), 0.6, 0.8, -2.2, OF); for (const [x, z] of [[-1.0, -1.5], [2.2, -1.5], [-1.0, -2.9], [2.2, -2.9]]) put(tbox(0.18, 0.8, 0.18, 1), col('#5a3a20'), x, 0.4, z, OF);
  put(tbox(3.4, 0.7, 0.1, 1), col('#6a4220'), 0.6, 0.45, -1.4, OF);
  for (let i = 0; i < 4; i++) put(tbox(0.7, 0.07 + i * 0.03, 0.5, 1), col(['#fbf7ea', '#f2ead0', '#e8dfc0', '#fbf7ea'][i]), -0.6 + i * 0.18, 0.9 + i * 0.05, -2.4, OF);
  put(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 12), col('#2a2630'), 1.9, 1.1, -2.4, OF);
  put(tbox(2.8, 3.4, 0.5, 1), col('#6a4a2a'), -6.3, 1.7, -6.5, OF); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) put(tbox(0.5, 0.36, 0.1, 1), col(['#d9b56a', '#a8c0a0', '#c9806a', '#b0b8c8'][(i + j) % 4]), -7.2 + j * 0.6, 0.6 + i * 0.8, -6.2, OF, { cast: false });
  { const fl = new THREE.Group(); fl.position.set(5.6, 0, -6.4); OF.add(fl); put(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), col('#7a5a3a'), 0, 2.1, 0, fl); for (let i = 0; i < 3; i++) put(new THREE.PlaneGeometry(1.0, 1.4), bas(['#3d9a52', '#ffffff', '#d53b34'][i], { side: THREE.DoubleSide }), 0.5 + i * 0.5 - 0.5, 3.5, 0.02, fl, { cast: false }); }

  // =========================== ESTATE (the brand-new concrete apartment, x = 400) ===========================
  const ES = L.estate;
  put(tbox(160, 0.2, 80, 3), lam(P.tex(P.asphalt(21), 1, 1), { color: '#bcbcbc' }), 0, -0.1, -4, ES, { cast: false });
  put(tbox(160, 0.3, 6, 2), lam(P.tex(concrete(4, 190), 1, 1)), 0, 0.01, -6.5, ES, { cast: false });
  const matConc = lam(P.tex(concrete(5), 1, 1)), matBlock = lam(P.tex(blockFacade(6), 1, 1));
  put(tbox(34, 20, 14, 8), matConc, 24, 10, -20, ES);                                                         // the block (front face z = -13)
  put(new THREE.PlaneGeometry(33.4, 19.6), matBlock, 24, 10, -12.98, ES, { cast: false });
  put(tbox(10, 11, 12, 8), matConc, -4, 5.5, -26, ES); put(new THREE.PlaneGeometry(9.8, 10.8), matBlock, -4, 5.5, -19.98, ES, { cast: false });
  // the steep concrete stairs up to the entrance (12 steps, 0.32 m rise, 0.42 m run); stairs run along -z, top at z = -12.6, x = 12
  for (let i = 0; i < 12; i++) put(tbox(4.6, 0.32 * (i + 1), 0.42, 2), matConc, 12, 0.16 * (i + 1), -7.6 - i * 0.42 + 0.0, ES);
  for (const s of [-1, 1]) { put(tbox(0.14, 0.14, 6.12, 1), col('#444a50'), 12 + s * 2.4, 2.9, -10.0, ES).rotation.x = 0.67; for (let i = 0; i < 6; i++) { const z = -8.0 - i * 0.8, yr = 1.0 + (-7.6 - z) * 0.7917; put(tbox(0.08, 1.0, 0.08, 1), col('#444a50'), 12 + s * 2.4, yr - 0.5, z, ES); } }
  put(tbox(4.6, 0.3, 3.0, 2), matConc, 12, 3.9, -13.4, ES); put(tbox(2.6, 3.0, 0.2, 1), bas('#2a3a48'), 12, 5.4, -12.9, ES, { cast: false });   // landing + glass door
  put(tbox(6, 0.4, 2.4, 1), matConc, 12, 7.2, -12.0, ES);
  for (const x of [-12, -6, 0]) { put(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), col('#444'), x, 2.1, -4.5, ES); put(new THREE.SphereGeometry(0.3, 10, 8), bas('#e8e8d0'), x, 4.3, -4.5, ES, { cast: false }); }

  // =========================== TOWN B (an old town being rebuilt, x = 600) ===========================
  const TB = L.townB;
  put(tbox(120, 0.2, 60, 3), matCob, 0, -0.1, -4, TB, { cast: false });
  put(tbox(8, 9, 6, 3), matSand2, -14, 4.5, -10, TB); put(tbox(8, 9, 6, 3), matSand, 14, 4.5, -10, TB);
  put(tbox(16, 12, 10, 8), matConc, -20, 6, -30, TB, { cast: false });
  const oldHouse = new THREE.Group(); oldHouse.position.set(0, 0, -10); TB.add(oldHouse);
  put(tbox(7, 6.2, 5, 3), matSand, 0, 3.1, 0, oldHouse); put(tbox(7.6, 0.4, 5.6, 2), col('#f1e2c6'), 0, 6.4, 0, oldHouse); put(new THREE.ConeGeometry(4.8, 2.4, 4), col('#b2653b'), 0, 7.8, 0, oldHouse).rotation.y = Math.PI / 4;
  doorway(oldHouse, -1.6, 0, 2.52, 1.6, 2.8, { door: true }); doorway(oldHouse, 1.6, 2.2, 2.52, 1.0, 1.6, { window: true }); doorway(oldHouse, -1.6, 4.0, 2.52, 1.0, 1.6, { window: true }); doorway(oldHouse, 1.6, 4.0, 2.52, 1.0, 1.6, { window: true });
  const newBox = new THREE.Group(); newBox.position.set(0, 0, -10); TB.add(newBox);
  put(tbox(7.4, 7.2, 5.2, 3), matConc, 0, 3.6, 0, newBox); put(new THREE.PlaneGeometry(7.0, 6.8), matBlock, 0, 3.6, 2.62, newBox, { cast: false });
  put(tbox(7.8, 0.4, 5.6, 1), col('#8a8c8a'), 0, 7.4, 0, newBox);

  // =========================== per-frame state ===========================
  const setVis = (g, v) => { g.visible = v; };
  const sunCol = bas('#fff3b0');
  return {
    update: (S, f) => {
      for (const [k, g] of Object.entries(L)) g.visible = k === S.loc;
      const w = S.weeds ?? 0; for (const g of weeds) { const t = Math.max(0, Math.min(1, w * 1.5 - g.userData.k * 0.5)); g.scale.setScalar(Math.max(0.001, t)); }
      setVis(FAM, S.dress === 'family'); setVis(SICK, S.dress === 'sick'); setVis(HOT, S.dress === 'hotel');
      view.material = S.view === 'lit' ? viewLit : viewDim;
      const o = S.old ?? 1, n = S.box ?? 0;
      oldHouse.visible = o > 0.02; oldHouse.scale.set(1 + (1 - o) * 0.12, Math.max(0.02, o), 1 + (1 - o) * 0.12); newBox.visible = n > 0.02; newBox.scale.set(1, Math.max(0.02, n), 1);
    },
  };
}
