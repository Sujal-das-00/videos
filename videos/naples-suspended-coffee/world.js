// Naples sets. Locations sit far apart on x and show only when the shot asks (S.loc). The camera looks toward -z, so screen-right is +x.
//   cafe   x = 0    a warm Neapolitan bar: tiled floor, marble-topped counter, chrome espresso machine, back-bar shelves, chalk tally board,
//                   the hanging SOSPESO sign, pendant lamps, a street glimpse through the door and window.  S.tally (0..14) draws chalk marks, S.dust (0..1) adds a faded look.
//   street x = 200  a narrow alley: tall painted facades, balconies and laundry lines, cobbles, a Vespa, the café front with its awning at the far end, Vesuvius in the haze.
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { cafe: grp(0), street: grp(200) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 16) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(31);

  // ---------- painted textures ----------
  const checker = () => { const [c, g] = cv(512, 512); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#efe3cc' : '#a8553c'; g.fillRect(i * 64, j * 64, 64, 64); g.fillStyle = 'rgba(60,40,30,.10)'; g.fillRect(i * 64 + 4, j * 64 + 4, 3, 56); }
    g.strokeStyle = 'rgba(70,45,30,.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } return c; };
  const wainscot = () => { const [c, g] = cv(512, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#2f7a8a' : '#e9efe6'; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = 'rgba(30,50,60,.35)'; g.lineWidth = 3; g.strokeRect(i * 64 + 2, j * 64 + 2, 60, 60); } return c; };
  const wall = (hue = 36, sat = 70, lig = 78) => { const [c, g] = cv(512, 512); g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,235,200' : '120,70,40'},${.03 + R() * .06})`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 40, 4 + R() * 26, R() * 3, 0, 7); g.fill(); } return c; };
  const wood = () => { const [c, g] = cv(512, 256); g.fillStyle = '#9a6a42'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#a8754a' : '#8e5f3a'; g.fillRect(i * 86, 0, 84, 256); g.fillStyle = 'rgba(30,15,8,.35)'; g.fillRect(i * 86 + 82, 0, 4, 256); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(30,15,8,${.1 + R() * .15})`; g.beginPath(); const x = R() * 512; g.moveTo(x, 0); g.lineTo(x + R() * 8 - 4, 256); g.stroke(); } return c; };
  const sign = (txt, bg, fg, w = 512, h = 192) => { const [c, g] = cv(w, h); g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20);
    g.fillStyle = fg; g.font = `900 ${Math.floor(h * 0.42)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40);
    g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(24, 24, w - 48, h - 48); return c; };
  // chalk board (redrawn when the tally changes)
  const [bc, bg_] = cv(512, 768); const boardTex = new THREE.CanvasTexture(bc); boardTex.colorSpace = THREE.SRGBColorSpace;
  let lastTally = -1;
  const drawBoard = (n) => { const g = bg_; g.fillStyle = '#26332c'; g.fillRect(0, 0, 512, 768); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${.015 + R() * .02})`; g.fillRect(R() * 512, R() * 768, 30 + R() * 80, 2); }
    g.fillStyle = '#f3f0e4'; g.font = '700 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('CAFFÈ', 256, 82); g.fillText('SOSPESO', 256, 142);
    g.strokeStyle = '#f3f0e4'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 170); g.lineTo(452, 170); g.stroke();
    for (let k = 0; k < n; k++) { const gx = k % 3, gy = Math.floor(k / 3), x0 = 70 + gx * 130, y0 = 220 + gy * 110; g.beginPath(); for (let s = 0; s < 4; s++) { g.moveTo(x0 + s * 24, y0); g.lineTo(x0 + s * 24 + 2, y0 + 74); } g.moveTo(x0 - 8, y0 + 56); g.lineTo(x0 + 92, y0 + 16); g.stroke(); }
    boardTex.needsUpdate = true; };
  drawBoard(3);
  const viewTex = (night = false) => { const [c, g] = cv(512, 512); const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, '#7fc0f4'); sk.addColorStop(1, '#fff2d0'); g.fillStyle = sk; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6; i++) { const x = i * 90 - 20, h = 180 + R() * 160; g.fillStyle = ['#e8b88a', '#d98c62', '#f0cf8a', '#c9786a'][i % 4]; g.fillRect(x, 512 - h, 88, h); g.fillStyle = '#4a3a34'; for (let k = 0; k < 4; k++) g.fillRect(x + 14 + (k % 2) * 40, 512 - h + 24 + Math.floor(k / 2) * 60, 22, 36); } return c; };

  const matFloor = lam(P.tex(checker(), 5, 5)), matWain = lam(P.tex(wainscot(), 4, 1)), matWall = lam(P.tex(wall(), 2, 1)), matWall2 = lam(P.tex(wall(24, 62, 72), 2, 1));
  const matWood = lam(P.tex(wood(), 1, 1)), matMarble = lam(P.tex(P.marble(5), 2, 1)), matChrome = new THREE.MeshStandardMaterial({ color: '#d9e0e6', metalness: 0.85, roughness: 0.28 });
  const matBoard = lam(boardTex), matFrame = col('#5a3a22'), matCup = col('#fbf6ee'), matGold = col('#d9a441');

  // =========================== CAFE (x = 0) ===========================
  const C = L.cafe;
  put(tbox(16, 0.1, 18, 3), matFloor, 0, -0.05, -3, C, { cast: false });
  put(tbox(16, 6.2, 0.3, 4), matWall, 0, 3.1, -7.9, C);                                    // back wall
  put(tbox(16, 1.5, 0.12, 4), matWain, 0, 0.75, -7.7, C, { cast: false });
  put(tbox(0.3, 6.2, 18, 4), matWall2, -7.0, 3.1, -3, C); put(tbox(0.3, 6.2, 18, 4), matWall2, 7.0, 3.1, -3, C);
  put(tbox(16, 0.3, 18, 4), col('#d9c7a6'), 0, 6.2, -3, C, { cast: false });                  // ceiling
  for (let i = 0; i < 5; i++) put(tbox(0.4, 0.4, 18, 2), matWood, -6 + i * 3, 5.9, -3, C);    // beams
  // counter (a lowered group so the barista shows above it)
  const K = new THREE.Group(); K.position.y = -0.2; C.add(K);
  put(tbox(8.0, 1.0, 1.0, 3), matWood, 0, 0.5, -3.1, K); put(tbox(8.3, 0.09, 1.3, 3), matMarble, 0, 1.045, -3.1, K);
  for (let i = -3; i <= 3; i++) put(tbox(0.1, 0.9, 0.06, 1), col('#c9964a'), i * 1.05, 0.5, -2.58, K, { cast: false });
  put(tbox(8.0, 0.08, 0.2, 2), col('#c9964a'), 0, 0.45, -2.47, K, { cast: false });         // foot rail
  // back bar + shelves
  put(tbox(10, 1.0, 0.7, 3), matWood, 0, 0.5, -7.35, C); put(tbox(10.2, 0.08, 0.8, 3), matMarble, 0, 1.04, -7.35, C);
  const bottle = (x, y, z, c, h = 0.5) => { put(cyl(0.07, 0.09, h, 10), col(c), x, y + h / 2, z, C); put(cyl(0.03, 0.05, 0.14, 8), col(c), x, y + h + 0.05, z, C, { cast: false }); };
  for (let lv = 0; lv < 3; lv++) { const y = 1.9 + lv * 0.95; put(tbox(8.6, 0.07, 0.4, 2), matWood, -0.6, y, -7.6, C);
    for (let i = 0; i < 16; i++) { const x = -4.7 + i * 0.52 + (lv % 2) * 0.2; if (lv === 1 && i % 4 === 2) put(tbox(0.34, 0.46, 0.3, 1), [col('#c0392b'), col('#2e6fa8'), col('#d9a441')][i % 3], x, y + 0.26, -7.6, C);
      else bottle(x, y + 0.035, -7.6, ['#2e7a4a', '#a8432c', '#d9a441', '#3a5a9a', '#7a3a6a'][(i + lv) % 5], 0.42 + (i % 3) * 0.08); } }
  // espresso machine (left of centre) with cups on top, steam pipe
  put(tbox(1.5, 0.7, 0.8, 1), matChrome, -1.7, 1.45, -3.15, K); put(tbox(1.56, 0.12, 0.86, 1), col('#b0362a'), -1.7, 1.86, -3.15, K);
  put(new THREE.SphereGeometry(0.26, 14, 10, 0, 6.3, 0, 1.57), matChrome, -1.7, 1.92, -3.15, K);
  for (let i = 0; i < 2; i++) { put(cyl(0.07, 0.07, 0.2, 10), col('#222'), -2.0 + i * 0.6, 1.0 + 0.5, -2.74, K); put(cyl(0.11, 0.11, 0.05, 12), col('#444'), -2.0 + i * 0.6, 1.5, -2.74, K); }
  put(cyl(0.025, 0.025, 0.5, 8), matChrome, -0.85, 1.35, -2.85, K);                              // steam wand
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) put(cyl(0.08, 0.06, 0.09, 10), matCup, -2.2 + i * 0.22, 2.24 + r * 0, -3.15 + (r - 1) * 0.2, K);
  // cups & saucers & sugar on the counter (static)
  for (let i = 0; i < 5; i++) { put(cyl(0.13, 0.13, 0.025, 14), matCup, 2.4 + i * 0.01, 1.1 + i * 0.1, -3.0, K); put(cyl(0.07, 0.05, 0.08, 12), matCup, 2.4 + i * 0.01, 1.17 + i * 0.1, -3.0, K); }
  put(cyl(0.09, 0.09, 0.16, 10), matGold, 1.4, 1.17, -3.35, K); put(cyl(0.09, 0.09, 0.02, 10), col('#fff'), 1.4, 1.26, -3.35, K);
  put(tbox(0.5, 0.35, 0.4, 1), col('#b9b2a2'), 3.4, 1.25, -3.3, K);                               // cash register
  put(tbox(0.4, 0.1, 0.3, 1), col('#2a2a2a'), 3.4, 1.45, -3.3, K);
  // chalk tally board, hanging SOSPESO sign, pendant lamps
  put(tbox(1.9, 2.5, 0.1, 1), matFrame, 4.0, 3.2, -7.7, C); put(new THREE.PlaneGeometry(1.7, 2.3), matBoard, 4.0, 3.2, -7.64, C, { cast: false });
  const hang = new THREE.Group(); hang.position.set(0, 4.3, -2.3); C.add(hang);
  put(tbox(0.04, 1.0, 0.04, 1), col('#222'), -0.7, 0.5, 0, hang); put(tbox(0.04, 1.0, 0.04, 1), col('#222'), 0.7, 0.5, 0, hang);
  const signM = new THREE.MeshLambertMaterial({ map: P.tex(sign('SOSPESO', '#f2e2b8', '#8a2a22'), 1, 1), side: THREE.DoubleSide });
  put(new THREE.PlaneGeometry(2.0, 0.75), signM, 0, -0.05, 0, hang, { cast: false });
  for (const x of [-3.5, 0.2, 3.6]) { put(cyl(0.02, 0.02, 1.2, 6), col('#222'), x, 5.6, -3.4, C); put(new THREE.ConeGeometry(0.45, 0.4, 14, 1, true), col('#2c3b2e', { side: THREE.DoubleSide }), x, 4.95, -3.4, C); put(new THREE.SphereGeometry(0.16, 10, 8), bas('#fff3b0'), x, 4.85, -3.4, C, { cast: false }); }
  // street glimpse: door (right wall) and window (left wall)
  const view = new THREE.MeshBasicMaterial({ map: P.tex(viewTex(), 1, 1) });
  put(new THREE.PlaneGeometry(4.0, 3.2), view, 6.8, 2.0, -0.6, C, { cast: false }).rotation.y = -Math.PI / 2;
  put(new THREE.PlaneGeometry(3.4, 2.6), view, -6.8, 2.5, -2.0, C, { cast: false }).rotation.y = Math.PI / 2;
  put(tbox(0.2, 3.4, 0.2, 1), matFrame, 6.7, 1.7, 1.4, C); put(tbox(0.2, 3.4, 0.2, 1), matFrame, 6.7, 1.7, -2.6, C); put(tbox(0.2, 0.2, 4.2, 1), matFrame, 6.7, 3.45, -0.6, C);
  put(tbox(0.2, 2.8, 0.2, 1), matFrame, -6.7, 2.5, -0.3, C); put(tbox(0.2, 2.8, 0.2, 1), matFrame, -6.7, 2.5, -3.7, C); put(tbox(0.2, 0.2, 3.6, 1), matFrame, -6.7, 3.9, -2.0, C); put(tbox(0.2, 0.2, 3.6, 1), matFrame, -6.7, 1.15, -2.0, C);
  // foreground round tables (soft blur depth) + stools at the counter
  for (const [x, z] of [[-3.6, 0.9], [3.8, 0.2]]) { put(cyl(0.5, 0.5, 0.05, 16), matMarble, x, 0.86, z, C); put(cyl(0.06, 0.1, 0.84, 8), col('#222'), x, 0.42, z, C); put(cyl(0.3, 0.3, 0.04, 12), col('#222'), x, 0.02, z, C); put(cyl(0.09, 0.09, 0.05, 10), matCup, x - 0.12, 0.915, z, C); }
  for (const x of [-3, -1, 1, 3]) { put(cyl(0.2, 0.18, 0.08, 12), col('#a33a2c'), x, 0.72, -1.8, C); put(cyl(0.03, 0.03, 0.7, 6), col('#222'), x, 0.36, -1.8, C); }
  const dust = [];   // cobwebs / dust veil for the "faded" beat
  for (let i = 0; i < 10; i++) { const m = put(new THREE.PlaneGeometry(0.25 + R() * 0.3, 0.2 + R() * 0.2), new THREE.MeshBasicMaterial({ color: '#d8d0c4', transparent: true, opacity: 0.16, side: THREE.DoubleSide }), -4 + R() * 8, 1.2 + R() * 3.5, -3 + R() * -4, C, { cast: false }); m.rotation.set(R(), R(), R()); m.visible = false; dust.push(m); }

  // =========================== STREET (x = 200) ===========================
  const S = L.street;
  const matCob = lam(P.tex(P.stone(4, 28, 22, 70, 64, 40), 6, 20)), matFac = [0, 1, 2, 3].map((k) => lam(P.tex(P.facade(40 + k, [['#e9b98a', '#6b5a58', '#ffd98a'], ['#d9806a', '#5a4a58', '#ffe6a0'], ['#f0d08a', '#6a5a58', '#ffd98a'], ['#c9d9a0', '#5a5a58', '#ffd98a']][k], 4, 6), 1, 1)));
  put(tbox(12, 0.2, 80, 3), matCob, 0, -0.1, -30, S, { cast: false });
  for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const w = 7.5, h = 11 + (i * 3) % 4, z = 2 - i * w; put(tbox(0.8, h, w, 4), matFac[(i + (sd > 0 ? 2 : 0)) % 4], sd * 3.9, h / 2, z, S);
    for (let b = 0; b < 2; b++) { put(tbox(0.9, 0.1, 2.4, 1), col('#3a3a3a'), sd * (3.4), 3.6 + b * 3.2, z + (b ? 1.6 : -1.6), S, { cast: false }); put(tbox(0.05, 0.5, 2.4, 1), col('#3a3a3a'), sd * 3.0, 3.9 + b * 3.2, z + (b ? 1.6 : -1.6), S, { cast: false }); }
    put(tbox(0.04, 0.04, 7.8, 1), col('#6a5a50'), sd * 3.45, 8.0, z, S, { cast: false }); const lc = ['#f0f0f0', '#d94a3c', '#3a8ad9', '#f2c94c'];
    for (let k = 0; k < 4; k++) put(tbox(0.04, 0.5 + (k % 2) * 0.2, 0.7, 1), col(lc[(k + i) % 4]), sd * 3.45, 7.6, z - 2.6 + k * 1.7, S, { cast: false }); }
  for (let i = 0; i < 6; i++) put(tbox(7.8, 0.03, 0.03, 1), col('#6a5a50'), 0, 9.5 - i * 0.1, 2 - i * 7.5, S, { cast: false });      // laundry lines across
  // café front at the end
  const front = new THREE.Group(); front.position.set(0, 0, -44); S.add(front);
  put(tbox(8, 7, 0.6, 4), matFac[0], 0, 3.5, 0, front); put(tbox(2.4, 3.4, 0.2, 1), bas('#ffeab0'), 0, 1.7, 0.4, front, { cast: false }); put(tbox(1.4, 1.6, 0.2, 1), bas('#ffeab0'), -2.6, 2.2, 0.4, front, { cast: false });
  const aw = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => put(tbox(1.0, 0.1, 1.6, 1), col(i % 2 ? '#fff' : '#b0362a'), -3.5 + i, 3.7, 1.0, front)); aw.forEach((m) => { m.rotation.x = 0.35; });
  put(new THREE.PlaneGeometry(3.4, 0.9), new THREE.MeshLambertMaterial({ map: P.tex(sign('CAFFÈ', '#1f3a2a', '#f2e2b8'), 1, 1) }), 0, 4.5, 0.5, front, { cast: false });
  put(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshLambertMaterial({ map: P.tex(sign('SOSPESO', '#f2e2b8', '#8a2a22'), 1, 1) }), 2.6, 2.4, 0.5, front, { cast: false });
  // a Vespa
  const vp = new THREE.Group(); vp.position.set(-2.4, 0, -9); vp.rotation.y = 0.4; S.add(vp);
  put(tbox(1.5, 0.5, 0.5, 1), col('#47a8a0'), 0, 0.55, 0, vp); put(tbox(0.6, 0.7, 0.5, 1), col('#47a8a0'), 0.7, 0.85, 0, vp); put(tbox(0.5, 0.12, 0.4, 1), col('#222'), -0.1, 0.9, 0, vp);
  for (const x of [-0.6, 0.7]) put(cyl(0.22, 0.22, 0.14, 14), col('#222'), x, 0.22, 0, vp).rotation.x = Math.PI / 2;
  // Vesuvius in the haze, beyond the street
  put(new THREE.ConeGeometry(34, 22, 5), col('#8a8a9a'), 18, 8, -120, S, { cast: false }); put(new THREE.ConeGeometry(34, 7, 5), col('#6a6a82'), 18, 18, -120, S, { cast: false });
  put(new THREE.PlaneGeometry(300, 40), bas('#e9d8c0'), 0, 20, -125, S, { cast: false });

  return {
    update: (St, f) => {
      L.cafe.visible = St.loc === 'cafe'; L.street.visible = St.loc === 'street';
      const n = Math.round(St.tally ?? 3); if (n !== lastTally) { lastTally = n; drawBoard(n); }
      hang.rotation.z = (St.swing ?? 0) * Math.sin(f * 0.35) * 0.3;
      const d = St.dust ?? 0; dust.forEach((m, i) => { m.visible = d > i / 10 * 0.9 + 0.05; });
    },
  };
}
