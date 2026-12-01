// Sets for "The Airport Queue vs the QR Code". The camera looks toward -z, so screen-right is +x.
//   airport x = 0    arrivals hall: shiny floor, big glass wall, ARRIVALS sign, a SIM-card counter (right, z=-6) with a zig-zag stanchion queue, benches, luggage carts
//   road    x = 200  a sunny city street with a yellow taxi
//   lobby   x = 400  a cosy hotel lobby: desk, plant, sofa
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { airport: grp(0), road: grp(200), lobby: grp(400) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(91);
  const sign = (txt, bg, fg, w = 512, h = 160) => { const [c, g] = cv(w, h); g.fillStyle = '#1d2b3a'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${Math.floor(h * 0.46)}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40); return c; };
  const floorTex = () => { const [c, g] = cv(512, 512); g.fillStyle = '#d9dee2'; g.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#cfd5da' : '#e4e8eb'; g.fillRect(i * 128, j * 128, 128, 128); } g.fillStyle = '#f2c230'; g.fillRect(250, 0, 12, 512); g.strokeStyle = 'rgba(60,70,80,.25)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } return c; };
  const wallTex = (h, s, l) => { const [c, g] = cv(512, 512); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${.03 + R() * .04})`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 30, 4 + R() * 18, R() * 3, 0, 7); g.fill(); } return c; };
  const skyTex = () => { const [c, g] = cv(512, 512); const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, '#6fb4f0'); sk.addColorStop(1, '#eaf6ff'); g.fillStyle = sk; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(60 + i * 100, 120 + (i % 2) * 60, 60, 22, 0, 0, 7); g.fill(); } g.fillStyle = '#9fb4c4'; g.fillRect(0, 440, 512, 72); return c; };

  // =========================== AIRPORT (x = 0) ===========================
  const A = L.airport;
  put(tbox(18, 0.1, 40, 3), lam(P.tex(floorTex(), 6, 14)), 0, -0.05, -14, A, { cast: false });
  put(tbox(18, 7, 0.3, 4), lam(P.tex(wallTex(192, 40, 64), 3, 1)), 0, 3.5, -22, A);
  put(new THREE.PlaneGeometry(9, 4.2), new THREE.MeshBasicMaterial({ map: P.tex(skyTex(), 1, 1) }), -3.8, 3.4, -21.8, A, { cast: false });          // big window onto the apron
  for (let i = -2; i <= 2; i++) put(tbox(0.12, 4.4, 0.12, 1), col('#d9dee2'), -3.8 + i * 1.8, 3.4, -21.7, A, { cast: false });
  put(tbox(0.3, 7, 40, 4), lam(P.tex(wallTex(192, 38, 62), 3, 1)), -9, 3.5, -14, A); put(tbox(0.3, 7, 40, 4), lam(P.tex(wallTex(192, 38, 62), 3, 1)), 9, 3.5, -14, A);
  put(tbox(18, 0.3, 40, 4), col('#eef2f4'), 0, 7, -14, A, { cast: false });
  for (let i = 0; i < 6; i++) put(new THREE.PlaneGeometry(0.9, 0.5), bas('#fffbe8'), 0, 6.9, -2 - i * 5, A, { cast: false }).rotation.x = Math.PI / 2;     // ceiling lights
  // set dressing for wide shots: orange wall band, dark ceiling beams, hanging signs (the set carries the picture)
  put(tbox(0.34, 0.5, 40, 2), col('#e2a62a'), -9, 4.6, -14, A, { cast: false }); put(tbox(0.34, 0.5, 40, 2), col('#e2a62a'), 9, 4.6, -14, A, { cast: false }); put(tbox(18, 0.5, 0.34, 2), col('#e2a62a'), 0, 4.1, -21.85, A, { cast: false });
  for (let i = 0; i < 8; i++) put(tbox(18, 0.35, 0.5, 2), col('#2f4a63'), 0, 6.75, 2 - i * 4.5, A, { cast: false });
  [['DEPARTURES', '#2f8f88'], ['EXIT', '#d94a3c'], ['TAXI', '#f2c230']].forEach(([t, bg], i) => { const z = -3 - i * 6; put(tbox(0.04, 0.7, 0.04, 1), col('#2f4a63'), -3.6, 6.2, z, A, { cast: false }); put(new THREE.PlaneGeometry(2.2, 0.7), new THREE.MeshLambertMaterial({ map: P.tex(sign(t, bg, '#ffffff', 512, 160), 1, 1), side: THREE.DoubleSide }), -3.6, 5.5, z, A, { cast: false }).rotation.y = Math.PI / 2 * 0; });
  put(new THREE.PlaneGeometry(5, 1.1), new THREE.MeshLambertMaterial({ map: P.tex(sign('ARRIVALS', '#1f6ac0', '#ffffff', 640, 160), 1, 1) }), 0, 5.6, -21.7, A, { cast: false });
  // the SIM-card counter (right, z = -6) and its sign
  const Cn = new THREE.Group(); Cn.position.set(2.6, 0, -6.2); A.add(Cn);
  put(tbox(3.6, 1.0, 1.0, 2), col('#e2a62a'), 0, 0.5, 0, Cn); put(tbox(3.8, 0.1, 1.2, 2), col('#f4efe4'), 0, 1.05, 0, Cn); put(tbox(3.6, 2.2, 0.2, 2), col('#f4efe4'), 0, 2.1, -0.7, Cn);
  put(new THREE.PlaneGeometry(3.0, 0.9), new THREE.MeshLambertMaterial({ map: P.tex(sign('SIM CARDS', '#ffd84a', '#22303c', 640, 180), 1, 1) }), 0, 3.5, -0.55, Cn, { cast: false });
  for (let i = 0; i < 6; i++) put(tbox(0.28, 0.4, 0.05, 1), col(['#d94a3c', '#3a8ad9', '#3aa86a', '#f2c230'][i % 4]), -1.2 + i * 0.45, 2.1, -0.58, Cn, { cast: false });
  // zig-zag stanchions + red belts (the long queue)
  const post = (x, z) => { put(cyl(0.05, 0.05, 1.0, 8), col('#b9c0c6'), x, 0.5, z, A); put(cyl(0.16, 0.16, 0.04, 10), col('#8a929a'), x, 0.02, z, A); };
  for (let r = 0; r < 6; r++) for (const x of [-3.4, -1.6, 0.2]) post(x, -5.0 - r * 2.6);
  for (let r = 0; r < 6; r++) { put(tbox(1.8, 0.05, 0.04, 1), col('#c0302c'), -2.5, 0.95, -5.0 - r * 2.6, A, { cast: false }); put(tbox(1.8, 0.05, 0.04, 1), col('#c0302c'), -0.7, 0.95, -5.0 - r * 2.6, A, { cast: false }); }
  for (const [x, z] of [[-6.5, -4], [6.2, -2.2]]) { put(tbox(1.6, 0.14, 0.5, 1), col('#6a727a'), x, 0.5, z, A); for (const dx of [-0.6, 0.6]) put(tbox(0.1, 0.5, 0.4, 1), col('#6a727a'), x + dx, 0.25, z, A); }   // benches
  put(tbox(0.9, 0.06, 0.6, 1), col('#aab2ba'), -6.4, 0.5, -8, A); put(tbox(0.06, 0.9, 0.6, 1), col('#aab2ba'), -6.85, 0.95, -8, A);      // luggage cart
  put(cyl(0.7, 0.55, 0.9, 12), col('#6a4a2a'), -7.4, 0.45, -10.5, A); put(new THREE.SphereGeometry(0.85, 12, 10), col('#3f8a4a'), -7.4, 1.55, -10.5, A);

  // =========================== ROAD (x = 200) ===========================
  const Rd = L.road, fac = [['#f0cf7a', '#e9a46a', '#9fc99a', '#d9806a'], ['#c9d0a0', '#f0cf7a', '#e9a46a', '#9fc99a']];
  put(tbox(14, 0.2, 80, 3), lam(P.tex(P.asphalt(21), 6, 14)), 0, -0.1, -28, Rd, { cast: false }); put(tbox(0.18, 0.02, 60, 1), bas('#f2c230'), 0, 0.02, -28, Rd, { cast: false });
  for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) { const w = 7, h = 8 + (i * 3) % 5, z = 2 - i * w; put(tbox(2.0, h, w, 4), col(fac[sd > 0 ? 0 : 1][i % 4]), sd * 5.5, h / 2, z, Rd);
    for (let k = 0; k < 3; k++) put(tbox(0.06, 0.9, 1.0, 1), col('#3a4a5a'), sd * 4.46, 2.4 + k * 2.3, z - 1.5 + (k % 2) * 2.5, Rd, { cast: false }); }
  put(new THREE.PlaneGeometry(300, 60), new THREE.MeshBasicMaterial({ map: P.tex(skyTex(), 1, 1) }), 0, 24, -110, Rd, { cast: false });
  const taxi = new THREE.Group(); taxi.position.set(0.2, 0, -7.5); Rd.add(taxi);
  put(tbox(2.0, 0.7, 4.2, 1), col('#f2c230'), 0, 0.65, 0, taxi); put(tbox(1.8, 0.6, 2.1, 1), col('#f2c230'), 0, 1.25, -0.2, taxi); put(tbox(1.6, 0.45, 0.05, 1), col('#cfe4f0'), 0, 1.28, 0.86, taxi, { cast: false }); put(tbox(0.6, 0.22, 0.3, 1), bas('#fff7b0'), 0, 1.7, -0.2, taxi, { cast: false });
  for (const dx of [-1.0, 1.0]) for (const dz of [-1.3, 1.3]) put(cyl(0.34, 0.34, 0.22, 14), col('#222'), dx, 0.34, dz, taxi).rotation.z = Math.PI / 2;

  // =========================== LOBBY (x = 400) ===========================
  const Lb = L.lobby;
  put(tbox(16, 0.1, 18, 3), col('#a8785a'), 0, -0.05, -3, Lb, { cast: false }); put(tbox(16, 6, 0.3, 4), lam(P.tex(wallTex(30, 40, 82), 2, 1)), 0, 3, -9, Lb); put(tbox(0.3, 6, 18, 4), lam(P.tex(wallTex(30, 40, 78), 2, 1)), -7, 3, -3, Lb); put(tbox(0.3, 6, 18, 4), lam(P.tex(wallTex(30, 40, 78), 2, 1)), 7, 3, -3, Lb);
  put(tbox(16, 0.3, 18, 4), col('#f3ece0'), 0, 6, -3, Lb, { cast: false }); put(tbox(4.4, 1.0, 1.0, 2), col('#7a4a2a'), 2.8, 0.5, -6.2, Lb); put(tbox(4.6, 0.1, 1.2, 2), col('#d9c9a8'), 2.8, 1.05, -6.2, Lb);
  put(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshLambertMaterial({ map: P.tex(sign('HOTEL', '#1f3a2a', '#f2e2b8', 512, 140), 1, 1) }), 2.8, 3.6, -8.8, Lb, { cast: false });
  put(tbox(2.6, 0.5, 1.0, 1), col('#c0604a'), -3.2, 0.3, -5, Lb); put(tbox(2.6, 0.7, 0.3, 1), col('#c0604a'), -3.2, 0.75, -5.5, Lb);
  put(cyl(0.7, 0.55, 0.9, 12), col('#7a4a2a'), -5.6, 0.45, -7, Lb); put(new THREE.SphereGeometry(0.85, 12, 10), col('#3f8a4a'), -5.6, 1.55, -7, Lb);
  for (const x of [-2, 1.5, 5]) { put(cyl(0.02, 0.02, 1.0, 6), col('#222'), x, 5.5, -3, Lb); put(new THREE.SphereGeometry(0.22, 10, 8), bas('#fff2c0'), x, 4.95, -3, Lb, { cast: false }); }

  return { update: (S) => { for (const [k, g] of Object.entries(L)) g.visible = k === S.loc; } };
}
