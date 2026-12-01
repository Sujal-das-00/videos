// Sets for "A Hundred Dollars, A Millionaire". The camera looks toward -z, so screen-right is +x.
//   exchange x = 0    a bright currency-exchange booth: tiled floor, teller counter with a glass partition, big LED rate board (S.cc 0..3 picks the country), door glow
//   hanoi    x = 200  a Hanoi street corner: yellow shophouses, wires + red lanterns, low plastic stools, a bia hoi keg, string lights (glow at night)
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { exchange: grp(0), hanoi: grp(200) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(77);

  // ---------- textures ----------
  const wall = (hue, sat, lig) => { const [c, g] = cv(512, 512); g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,255,240' : '90,80,60'},${.03 + R() * .05})`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 40, 4 + R() * 26, R() * 3, 0, 7); g.fill(); } return c; };
  const tileFloor = () => { const [c, g] = cv(512, 512); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#e9efe6' : '#3f8f8a'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(30,60,60,.3)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } return c; };
  const sign = (txt, bg, fg, w = 512, h = 160) => { const [c, g] = cv(w, h); g.fillStyle = '#23323a'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${Math.floor(h * 0.46)}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40); return c; };
  const [bc, bg_] = cv(768, 512); const boardTex = new THREE.CanvasTexture(bc); boardTex.colorSpace = THREE.SRGBColorSpace; let lastCC = -1;
  const ROWS = [['VIETNAM', '2,630,000', 'DONG'], ['INDONESIA', '1,790,000', 'RUPIAH'], ['UZBEKISTAN', '1,200,000', 'SOM'], ['LAOS', '2,200,000', 'KIP']];
  const drawBoard = (cc) => { const g = bg_; g.fillStyle = '#0d1a1a'; g.fillRect(0, 0, 768, 512); g.fillStyle = '#7dffb0'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('$100  =', 384, 90);
    g.font = '900 120px Arial Black, Arial'; g.fillStyle = '#ffd84a'; g.fillText(ROWS[cc][1], 384, 250); g.font = '900 78px Arial Black, Arial'; g.fillStyle = '#ffffff'; g.fillText(ROWS[cc][2], 384, 345); g.font = '700 46px Arial'; g.fillStyle = '#7dffb0'; g.fillText(ROWS[cc][0] + '  (about)', 384, 430);
    for (let i = 0; i < 4; i++) { g.fillStyle = i === cc ? '#ffd84a' : '#2a4a4a'; g.fillRect(250 + i * 70, 470, 56, 12); } boardTex.needsUpdate = true; };
  drawBoard(0);
  const matFloor = lam(P.tex(tileFloor(), 5, 5)), matWall = lam(P.tex(wall(168, 38, 80), 2, 1)), matWall2 = lam(P.tex(wall(46, 60, 82), 2, 1)), matMarble = lam(P.tex(P.marble(6), 2, 1));
  const matTeal = col('#2f8f88'), matBrass = new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 0.8, roughness: 0.35 });

  // =========================== EXCHANGE (x = 0) ===========================
  const E = L.exchange;
  put(tbox(16, 0.1, 18, 3), matFloor, 0, -0.05, -3, E, { cast: false });
  put(tbox(16, 6.2, 0.3, 4), matWall, 0, 3.1, -7.9, E); put(tbox(0.3, 6.2, 18, 4), matWall2, -7, 3.1, -3, E); put(tbox(0.3, 6.2, 18, 4), matWall2, 7, 3.1, -3, E);
  put(tbox(16, 0.3, 18, 4), col('#f0ece0'), 0, 6.2, -3, E, { cast: false });
  const K = new THREE.Group(); K.position.y = -0.2; E.add(K);
  put(tbox(8.0, 1.0, 1.0, 3), matTeal, 0, 0.5, -3.1, K); put(tbox(8.3, 0.09, 1.3, 3), matMarble, 0, 1.045, -3.1, K); put(tbox(8.0, 0.08, 0.2, 2), matBrass, 0, 0.25, -2.5, K, { cast: false });
  const glass = new THREE.MeshBasicMaterial({ color: '#cfeef5', transparent: true, opacity: 0.18, side: THREE.DoubleSide });
  for (const x of [-3.9, -1.3, 1.3, 3.9]) put(tbox(0.08, 1.5, 0.08, 1), matBrass, x, 1.95, -3.4, K);
  put(tbox(8, 0.08, 0.08, 1), matBrass, 0, 2.7, -3.4, K);
  put(tbox(1.3, 0.1, 0.1, 1), matBrass, -2.6, 1.28, -3.4, K, { cast: false }); put(tbox(1.3, 0.1, 0.1, 1), matBrass, 2.6, 1.28, -3.4, K, { cast: false });   // pass-through slots
  put(tbox(3.4, 2.3, 0.1, 1), col('#23323a'), 0, 3.4, -7.7, E); put(new THREE.PlaneGeometry(3.2, 2.1), new THREE.MeshBasicMaterial({ map: boardTex }), 0, 3.4, -7.64, E, { cast: false });
  put(new THREE.PlaneGeometry(4.2, 0.9), new THREE.MeshLambertMaterial({ map: P.tex(sign('EXCHANGE', '#f2e2b8', '#1f6a64'), 1, 1) }), 0, 5.1, -7.7, E, { cast: false });
  for (const [x, t] of [[-5, 'BUY'], [5, 'SELL']]) put(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshLambertMaterial({ map: P.tex(sign(t, '#2f8f88', '#ffffff', 256, 112), 1, 1) }), x, 3.2, -7.7, E, { cast: false });
  put(cyl(0.7, 0.55, 0.9, 12), col('#7a4a2a'), 5.2, 0.45, -5.4, E); put(new THREE.SphereGeometry(0.8, 12, 10), col('#3f8a4a'), 5.2, 1.5, -5.4, E);   // potted plant
  for (const x of [-3.5, 0.2, 3.6]) { put(cyl(0.02, 0.02, 1.0, 6), col('#222'), x, 5.7, -3.4, E); put(new THREE.SphereGeometry(0.22, 10, 8), bas('#fff7d0'), x, 5.15, -3.4, E, { cast: false }); }
  put(new THREE.PlaneGeometry(4.0, 3.2), bas('#fff0c8'), 6.8, 2.0, -0.6, E, { cast: false }).rotation.y = -Math.PI / 2;   // bright doorway on the right
  for (const x of [-2.4, -0.6, 1.2, 3.0]) put(cyl(0.05, 0.05, 1.0, 8), matBrass, x, 0.5, 0.6, E);   // queue posts (foreground blur)
  put(tbox(5.6, 0.04, 0.04, 1), col('#b0362a'), 0.3, 0.9, 0.6, E, { cast: false });

  // =========================== HANOI (x = 200) ===========================
  const H = L.hanoi;
  const matAsph = lam(P.tex(P.asphalt(21), 6, 14)), fac = [0, 1, 2, 3].map((k) => lam(P.tex(P.facade(60 + k, [['#f0cf7a', '#6b4a38', '#ffd98a'], ['#9fc99a', '#5a4a58', '#ffe6a0'], ['#e9a46a', '#5a4038', '#ffd98a'], ['#c9d0a0', '#5a5a58', '#ffd98a']][k], 3, 5), 1, 1)));
  put(tbox(11, 0.2, 80, 3), matAsph, 0, -0.1, -28, H, { cast: false });
  const glow = [];
  for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const w = 5.5, h = 9 + (i * 3) % 4, z = 2 - i * w; put(tbox(0.8, h, w, 4), fac[(i + (sd > 0 ? 1 : 0)) % 4], sd * 3.5, h / 2, z, H);
    put(tbox(1.0, 0.1, 2.2, 1), col('#3a3a3a'), sd * 3.0, 3.4, z, H, { cast: false }); put(tbox(0.05, 0.5, 2.2, 1), col('#3a3a3a'), sd * 2.6, 3.65, z, H, { cast: false });
    put(tbox(0.04, 0.04, 5.2, 1), col('#222'), sd * 3.0, 6.0 + (i % 2) * 0.3, z, H, { cast: false });
    put(new THREE.SphereGeometry(0.22, 8, 6), col('#d62b2b'), sd * 2.9, 2.9, z + 1.0, H, { cast: false });   // red lantern
    const bulb = put(new THREE.SphereGeometry(0.1, 8, 6), bas('#fff2a0'), sd * 1.5, 4.0, z, H, { cast: false }); glow.push(bulb); }
  for (let i = 0; i < 6; i++) put(tbox(7.0, 0.03, 0.03, 1), col('#222'), 0, 5.6 + (i % 2) * 0.2, 1 - i * 5.5, H, { cast: false });   // wires
  const stool = (x, z, c) => { put(cyl(0.22, 0.2, 0.05, 12), col(c), x, 0.4, z, H); for (const dx of [-0.12, 0.12]) put(cyl(0.025, 0.025, 0.4, 6), col(c), x + dx, 0.2, z, H, { cast: false }); };
  [[-1.2, -3.2, '#d62b2b'], [0.2, -3.0, '#2e6fa8'], [1.4, -3.4, '#d62b2b'], [-0.8, -4.6, '#2e6fa8'], [0.9, -4.8, '#d62b2b'], [2.0, -5.0, '#2e6fa8']].forEach(([x, z, c]) => stool(x, z, c));
  put(cyl(0.35, 0.35, 0.7, 12), col('#b9b2a2'), 2.2, 0.35, -7.6, H); put(cyl(0.3, 0.3, 0.8, 14), col('#8a8f94'), 2.2, 1.1, -7.6, H); put(cyl(0.02, 0.02, 0.22, 6), matBrass, 1.88, 0.95, -7.6, H, { cast: false });   // keg + tap
  put(new THREE.PlaneGeometry(2.6, 0.8), new THREE.MeshLambertMaterial({ map: P.tex(sign('BIA HOI', '#f2d24a', '#7a2a22', 512, 160), 1, 1) }), 1.6, 2.6, -8.3, H, { cast: false });
  const mb = (x, z, c, r = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; H.add(g); put(tbox(1.5, 0.5, 0.45, 1), col(c), 0, 0.55, 0, g); put(tbox(0.5, 0.8, 0.45, 1), col(c), 0.7, 0.85, 0, g); for (const dx of [-0.6, 0.7]) put(cyl(0.22, 0.22, 0.14, 12), col('#222'), dx, 0.22, 0, g).rotation.x = Math.PI / 2; };
  mb(-2.4, -5.8, '#d9a441', 1.4); mb(2.6, -3.0, '#c0392b', 1.7);
  put(new THREE.ConeGeometry(34, 20, 5), col('#8a9aa0'), 10, 6, -110, H, { cast: false }); put(new THREE.PlaneGeometry(300, 40), bas('#f0e2c8'), 0, 20, -120, H, { cast: false });

  return {
    update: (S, f) => {
      L.exchange.visible = S.loc === 'exchange'; L.hanoi.visible = S.loc === 'hanoi';
      const cc = S.cc ?? 0; if (cc !== lastCC) { lastCC = cc; drawBoard(cc); }
      glow.forEach((b) => { b.visible = (S.night ?? 0) > 0.2; });
    },
  };
}
