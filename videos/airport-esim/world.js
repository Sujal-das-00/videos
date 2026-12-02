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
  // Look: warm terrazzo floor, teal wainscot + sand upper wall, orange band, warm wood ceiling with violet beams, sun from the right-back (az -60, el 34, matches story.js)
  // coming through skylights: bright floor pools + light shafts + drifting dust. Walls do not cast shadows so the sun reaches the hall.
  const A = L.airport, ND = (m) => { m.userData.ndSkip = true; return m; };
  const SUN = { az: -60, el: 34 }, sd = [Math.cos(SUN.el * Math.PI / 180) * Math.cos(SUN.az * Math.PI / 180), Math.sin(SUN.el * Math.PI / 180), Math.cos(SUN.el * Math.PI / 180) * Math.sin(SUN.az * Math.PI / 180)]; // toward the sun
  const toFloor = (x, y, z) => { const s = y / sd[1]; return [x - sd[0] * s, 0.014, z - sd[2] * s]; };   // follow a light ray from (x,y,z) down to the floor
  const checker = () => { const [c, g] = cv(512, 512); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#0f4c58' : '#dcc79c'; g.fillRect(i * 256, j * 256, 256, 256); }
    for (let i = 0; i < 260; i++) { const x = R() * 512, y = R() * 512; if (((x / 256) | 0) + ((y / 256) | 0) & 1) continue; g.fillStyle = ['#d94a3c', '#f2c230', '#3a8ad9', '#2f8f88', '#9a5aa8'][(R() * 5) | 0]; g.globalAlpha = 0.75; g.fillRect(x, y, 3 + R() * 3, 2 + R() * 3); g.globalAlpha = 1; }
    g.strokeStyle = 'rgba(15,40,50,.28)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); return c; };
  const terrazzo = () => { const [c, g] = cv(512, 512); g.fillStyle = '#ecd5b0'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#e0c196' : '#f0dcba'; g.fillRect(i * 128, j * 128, 128, 128); }
    for (let i = 0; i < 700; i++) { g.fillStyle = ['rgba(190,140,96,.35)', 'rgba(255,248,230,.5)', 'rgba(120,90,70,.25)', 'rgba(47,143,136,.22)'][(R() * 4) | 0]; g.beginPath(); g.ellipse(R() * 512, R() * 512, 1 + R() * 3, 1 + R() * 2, R() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#2f8f88'; g.fillRect(249, 0, 14, 512); g.fillStyle = '#e2a62a'; g.fillRect(246, 0, 3, 512); g.fillRect(263, 0, 3, 512);
    g.strokeStyle = 'rgba(150,100,60,.2)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } return c; };
  const slats = () => { const [c, g] = cv(512, 512); g.fillStyle = '#c9a888'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c4a283' : '#cead8e'; g.fillRect(i * 64, 0, 62, 512); g.fillStyle = 'rgba(90,60,40,.22)'; g.fillRect(i * 64 + 62, 0, 2, 512); } for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(90,50,24,.18)'; g.fillRect(R() * 512, R() * 512, 1.5, 10 + R() * 40); } return c; };
  const apron = () => { const [c, g] = cv(512, 512); const sk = g.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, '#2f7fe0'); sk.addColorStop(0.45, '#7fb8f0'); sk.addColorStop(0.78, '#f6dcb4'); sk.addColorStop(1, '#ffd2a0'); g.fillStyle = sk; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(50 + i * 90, 90 + (i % 3) * 55, 62, 22, 0, 0, 7); g.ellipse(90 + i * 90, 78 + (i % 3) * 55, 40, 18, 0, 0, 7); g.fill(); }
    g.fillStyle = '#9aa8b4'; g.fillRect(0, 420, 512, 92); g.fillStyle = '#6a7884'; g.fillRect(0, 420, 512, 6); g.fillStyle = '#f2c230'; for (let i = 0; i < 8; i++) g.fillRect(i * 70 + 10, 470, 36, 5);
    [[30, 392, 60, 30, '#c9d3dd'], [120, 380, 90, 42, '#aab8c6'], [330, 388, 70, 34, '#d6dee6'], [430, 396, 50, 26, '#bcc8d4']].forEach(([x, y, w, h, cc]) => { g.fillStyle = cc; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + h - 5, w, 5); }); return c; };
  put(tbox(18, 0.1, 60, 3), lam(P.tex(checker(), 1.25, 1.25)), 0, -0.05, -6, A, { cast: false });
  const wall = (w, h, d, y, x, z, tex, hh) => put(tbox(w, h, d, 4), lam(P.tex(tex, 3, 1)), x, y, z, A, { cast: false });
  const teal = wallTex(176, 50, 46), mustard = wallTex(42, 66, 64);   // back wall in pieces around the window opening (x -8.3..0.7, y 1.3..5.5)
  wall(18, 1.3, 0.3, 0.65, 0, -22, teal); wall(0.7, 1.7, 0.3, 2.15, -8.65, -22, teal); wall(8.3, 1.7, 0.3, 2.15, 4.85, -22, teal);
  wall(0.7, 4, 0.3, 5, -8.65, -22, mustard); wall(8.3, 4, 0.3, 5, 4.85, -22, mustard); wall(9, 1.5, 0.3, 6.25, -3.8, -22, mustard);
  for (const x of [-9, 9]) { wall(0.3, 3, 60, 1.5, x, -6, wallTex(176, 48, 44)); wall(0.3, 4, 60, 5, x, -6, wallTex(36, 60, 82)); }
          // big window onto the apron
  for (let i = -2; i <= 2; i++) put(tbox(0.12, 4.4, 0.12, 1), col('#e8e0d0'), -3.8 + i * 1.8, 3.4, -21.7, A, { cast: false });
  for (const y of [1.25, 5.55]) put(tbox(9.3, 0.18, 0.2, 1), col('#1f6a64'), -3.8, y, -21.7, A, { cast: false });
  put(tbox(18, 0.3, 60, 4), lam(P.tex(slats(), 4, 18), { color: '#d9bfa6' }), 0, 7, -6, A, { cast: false });
  put(tbox(0.34, 0.5, 60, 2), col('#e2a62a'), -9, 3.1, -6, A, { cast: false }); put(tbox(0.34, 0.5, 60, 2), col('#e2a62a'), 9, 3.1, -6, A, { cast: false }); put(tbox(0.7, 0.5, 0.34, 2), col('#e2a62a'), -8.65, 3.1, -21.85, A, { cast: false }); put(tbox(8.3, 0.5, 0.34, 2), col('#e2a62a'), 4.85, 3.1, -21.85, A, { cast: false });
  for (let i = -2; i < 8; i += 2) put(tbox(18, 0.35, 0.5, 2), col('#8a6e66'), 0, 6.75, 2 - i * 4.5, A, { cast: false });
  const glow = (c, k = 3) => { const m = bas(c); m.color.multiplyScalar(k); return m; };
  for (let i = -2; i < 6; i++) put(new THREE.PlaneGeometry(0.9, 0.5), glow('#fff3d0', 2.2), 0, 6.83, -2 - i * 5, A, { cast: false }).rotation.x = Math.PI / 2;     // ceiling lights
  put(new THREE.PlaneGeometry(5, 1.1), new THREE.MeshBasicMaterial({ map: P.tex(sign('ARRIVALS', '#1f6ac0', '#ffffff', 640, 160), 1, 1) }), 0, 5.6, -21.7, A, { cast: false });
  // hanging signs (they sway a little: world.update)
  const hang = [];
  [['DEPARTURES', '#2f8f88'], ['EXIT', '#d94a3c'], ['TAXI', '#f2c230']].forEach(([t, bg], i) => { const z = -3 - i * 6, gr = new THREE.Group(); gr.position.set(-3.6, 6.7, z); A.add(gr);
    put(tbox(0.04, 0.9, 0.04, 1), col('#3a3358'), 0, -0.45, 0, gr, { cast: false }); const pl = put(new THREE.PlaneGeometry(2.2, 0.7), new THREE.MeshBasicMaterial({ map: P.tex(sign(t, bg, '#ffffff', 512, 160), 1, 1), side: THREE.DoubleSide }), 0, -1.2, 0, gr, { cast: false }); hang.push([gr, i]); });
  // the SIM-card counter (right, z = -6) and its sign
  const Cn = new THREE.Group(); Cn.position.set(1.8, 0, -6.2); A.add(Cn);
  put(tbox(3.6, 1.0, 1.0, 2), col('#e8932a'), 0, 0.5, 0, Cn); put(tbox(3.8, 0.1, 1.2, 2), col('#fff4e0'), 0, 1.05, 0, Cn); put(tbox(3.6, 2.2, 0.2, 2), col('#2f8f88'), 0, 2.1, -0.7, Cn);
  put(new THREE.PlaneGeometry(3.0, 0.9), new THREE.MeshBasicMaterial({ map: P.tex(sign('SIM CARDS', '#ffd84a', '#22303c', 640, 180), 1, 1) }), 0, 3.5, -0.55, Cn, { cast: false });
  for (let i = 0; i < 6; i++) put(tbox(0.28, 0.4, 0.05, 1), col(['#d94a3c', '#3a8ad9', '#3aa86a', '#f2c230'][i % 4]), -1.2 + i * 0.45, 2.1, -0.58, Cn, { cast: false });
  // departures board (flaps change a row every few seconds)
  const bd = cv(512, 320), rows = ['DXB 09:40  GATE 12', 'LHR 09:55  GATE 07', 'JFK 10:10  GATE 21', 'HND 10:25  GATE 03', 'SIN 10:40  GATE 15'], stat = ['ON TIME', 'BOARDING', 'DELAYED', 'ON TIME', 'GATE OPEN'];
  const boardTex = new THREE.CanvasTexture(bd[0]); boardTex.colorSpace = THREE.SRGBColorSpace;
  const drawBoard = (n) => { const g = bd[1]; g.fillStyle = '#10202e'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#ffd84a'; g.font = '900 30px Arial'; g.textAlign = 'left'; g.fillText('DEPARTURES', 18, 38);
    for (let i = 0; i < 5; i++) { const k = (i + n) % 5; g.fillStyle = i === 0 ? '#ffffff' : '#9fe0d6'; g.font = '700 22px Arial'; g.fillText(rows[k], 18, 82 + i * 46); g.fillStyle = stat[k] === 'DELAYED' ? '#ff8a6a' : '#7ae0a0'; g.fillText(stat[k], 340, 82 + i * 46); } boardTex.needsUpdate = true; };
  drawBoard(0); put(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ map: boardTex }), 8.82, 3.9, -9, A, { cast: false }).rotation.y = -Math.PI / 2;
  // round pendant lamps (as in the reference rooms)
  for (const z of [0.5, -6.5, -13]) for (const x of [-4.6, 4.6]) { put(cyl(0.012, 0.012, 1.2, 5), col('#3a3358'), x, 6.2, z, A, { cast: false }); put(new THREE.SphereGeometry(0.4, 14, 10), glow('#fff1cc', 1.6), x, 5.5, z, A, { cast: false }); }
  // wall clock: the hands really turn (world.update redraws it every 15 frames)
  const ck = cv(256, 256), ckTex = new THREE.CanvasTexture(ck[0]); ckTex.colorSpace = THREE.SRGBColorSpace;
  const drawClock = (f) => { const g = ck[1], m = (f / 600) * 360, h = m / 12 + 100; g.clearRect(0, 0, 256, 256); g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
    g.strokeStyle = '#2a2a3a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); g.stroke(); }
    const hand = (deg, len, w) => { const a = deg * Math.PI / 180; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); }; hand(h, 56, 10); hand(m, 84, 7); g.fillStyle = '#d94a3c'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); ckTex.needsUpdate = true; };
  drawClock(0); put(new THREE.CircleGeometry(0.55, 28), new THREE.MeshBasicMaterial({ map: ckTex, transparent: true }), 8.2, 5.0, -21.72, A, { cast: false });
  // coffee kiosk with a striped awning (right of the counter)
  const stripes = (() => { const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff4e0' : '#d94a3c'; g.fillRect(i * 32, 0, 32, 64); } return c; })();
  const Ks = new THREE.Group(); Ks.position.set(6.4, 0, -4.6); A.add(Ks);
  put(tbox(2.6, 1.05, 1.1, 2), col('#2f8f88'), 0, 0.52, 0, Ks); put(tbox(2.8, 0.1, 1.3, 2), col('#fff4e0'), 0, 1.1, 0, Ks); for (const dx of [-1.2, 1.2]) put(tbox(0.08, 1.4, 0.08, 1), col('#3a3358'), dx, 1.8, 0.5, Ks, { cast: false });
  put(tbox(2.9, 0.1, 1.6, 2), lam(P.tex(stripes, 1, 1)), 0, 2.55, 0.35, Ks, { cast: false }).rotation.x = 0.28; put(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(sign('COFFEE', '#2f8f88', '#fff4e0', 512, 160), 1, 1) }), 0, 0.62, 0.56, Ks, { cast: false });
  for (const dx of [-0.7, 0, 0.7]) put(cyl(0.1, 0.08, 0.2, 10), col('#fff4e0'), dx, 1.25, 0.1, Ks, { cast: false });
  // ---- outside the glass: a real apron in depth (reference backgrounds are layered: detailed near ground, mid objects, big far shapes in haze) ----
  const tarmac = (() => { const [c, g] = cv(512, 512); g.fillStyle = '#8f98a2'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '40,50,60'},${0.04 + R() * 0.06})`; g.fillRect(R() * 512, R() * 512, 2 + R() * 6, 2 + R() * 6); }
    g.strokeStyle = 'rgba(60,70,80,.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); return c; })();
  put(tbox(160, 0.1, 160, 8), lam(P.tex(tarmac, 1, 1)), 0, -0.06, -102.2, A, { cast: false });
  for (let i = 0; i < 14; i++) put(tbox(3.0, 0.02, 0.3, 1), bas('#f2c230'), -30 + i * 5, 0.0, -40, A, { cast: false });                       // taxi line
  put(tbox(160, 0.02, 0.3, 1), bas('#f6f2e6'), 0, 0.0, -58, A, { cast: false });
  put(tbox(160, 0.1, 60, 4), col('#7fae58'), 0, -0.04, -210, A, { cast: false });                                                            // grass beyond the runway
  const jet = (x, z, sc, ry, tail) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(sc); A.add(g);
    put(cyl(0.42, 0.42, 4.6, 14), col('#f6f7fa'), 0, 1.0, 0, g, { cast: false }).rotation.z = Math.PI / 2; put(new THREE.SphereGeometry(0.42, 12, 10), col('#f6f7fa'), 2.3, 1.0, 0, g, { cast: false });
    put(tbox(0.7, 0.95, 0.12, 1), col(tail), -2.0, 1.65, 0, g, { cast: false }); put(tbox(1.1, 0.07, 3.6, 1), col('#c9d1d9'), 0.2, 0.85, 0, g, { cast: false }); put(tbox(0.5, 0.05, 1.5, 1), col('#c9d1d9'), -2.0, 1.2, 0, g, { cast: false });
    for (const dz of [-0.9, 0.9]) put(cyl(0.16, 0.16, 0.5, 10), col('#9aa2aa'), 0.6, 0.6, dz, g, { cast: false }).rotation.z = Math.PI / 2;
    put(tbox(4.6, 0.12, 0.02, 1), col(tail), 0, 0.8, 0.43, g, { cast: false }); put(tbox(4.6, 0.12, 0.02, 1), col(tail), 0, 0.8, -0.43, g, { cast: false }); };
  jet(10, -46, 2.2, 0.35, '#2f8f88'); jet(-22, -60, 2.4, -0.25, '#3a8ad9'); jet(26, -78, 2.6, 0.5, '#f2c230');
  // terminal across the apron with jet bridges, a control tower, a hangar, and hills far away in the haze
  put(tbox(90, 11, 12, 4), col('#ece4d4'), 6, 5.5, -135, A, { cast: false }); put(tbox(90, 3.2, 12.2, 4), col('#2a5a78'), 6, 6.5, -135, A, { cast: false }); put(tbox(92, 0.8, 13, 4), col('#e2a62a'), 6, 11.2, -135, A, { cast: false });
  for (const x of [-14, 4, 22]) { put(tbox(1.6, 1.6, 14, 2), col('#d9dee4'), x, 3.2, -83, A, { cast: false }); put(tbox(0.3, 3.2, 0.3, 1), col('#6a727a'), x, 1.6, -77, A, { cast: false }); }
  put(cyl(2.4, 3.2, 40, 16), col('#e8e2d6'), -30, 20, -105, A, { cast: false }); put(cyl(6.2, 4.6, 5, 16), col('#2f8f88'), -30, 42.5, -105, A, { cast: false }); put(cyl(6.8, 6.8, 0.8, 16), col('#3a3358'), -30, 45.4, -105, A, { cast: false });
  put(new THREE.CylinderGeometry(9, 9, 30, 20, 1, false, 0, Math.PI), col('#c94a3a'), 40, 0, -120, A, { cast: false }).rotation.set(Math.PI / 2, Math.PI / 2, 0);
  for (const [x, r, c] of [[-70, 70, '#8fb0c4'], [-10, 90, '#9bb8cc'], [60, 80, '#8fb0c4'], [120, 66, '#a3bfd0']]) put(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col(c), x, -4, -235, A, { cast: false });
  // detail that gives the ink pass real edges to follow (the reference world is full of trims, frames and mouldings)
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const z = 4 - i * 6.5; put(tbox(0.5, 7, 0.5, 2), col('#f2e6cc'), sx * 8.72, 3.5, z, A, { cast: false }); put(tbox(0.7, 0.6, 0.7, 1), col('#1f6a64'), sx * 8.68, 0.3, z, A, { cast: false }); put(tbox(0.65, 0.25, 0.65, 1), col('#e2a62a'), sx * 8.7, 6.4, z, A, { cast: false }); }
  for (const sx of [-1, 1]) put(tbox(0.2, 0.28, 60, 2), col('#1f6a64'), sx * 8.82, 0.14, -6, A, { cast: false });                 // skirting
  put(tbox(18, 0.28, 0.2, 2), col('#1f6a64'), 0, 0.14, -21.85, A, { cast: false });
  for (const sx of [-1, 1]) put(tbox(0.16, 0.12, 60, 2), col('#fff4e0'), sx * 8.83, 3.0, -6, A, { cast: false });                 // cream rail on top of the teal wainscot
  put(tbox(8.3, 0.12, 0.16, 2), col('#fff4e0'), 4.85, 3.0, -21.85, A, { cast: false });
  [['ROME', '#d94a3c', 1.6], ['BALI', '#2f8f88', 4.2], ['TOKYO', '#3a8ad9', 6.8]].forEach(([t, bg, x]) => { put(tbox(1.5, 2.0, 0.1, 1), col('#fff4e0'), x, 4.5, -21.8, A, { cast: false }); put(new THREE.PlaneGeometry(1.26, 1.76), new THREE.MeshBasicMaterial({ color: bg }), x, 4.5, -21.73, A, { cast: false }); put(new THREE.PlaneGeometry(1.2, 0.375), new THREE.MeshBasicMaterial({ map: P.tex(sign(t, bg, '#ffffff', 512, 160), 1, 1) }), x, 4.5, -21.7, A, { cast: false }); });   // travel posters
  put(tbox(3.9, 2.5, 0.12, 2), col('#fff4e0'), 1.8, 2.1, -6.95, A, { cast: false }); put(tbox(3.9, 0.12, 1.3, 1), col('#fff4e0'), 1.8, 1.1, -6.2, A, { cast: false }); put(tbox(3.7, 0.18, 1.1, 1), col('#a85a1a'), 1.8, 0.09, -6.2, A, { cast: false });   // counter: cream frame, top and base trim
  // zig-zag stanchions + red belts (the long queue)
  const post = (x, z) => { put(cyl(0.05, 0.05, 1.0, 8), col('#d9dee2'), x, 0.5, z, A); put(cyl(0.16, 0.16, 0.04, 10), col('#9aa2aa'), x, 0.02, z, A); };
  for (let r = 0; r < 6; r++) for (const x of [-3.4, -1.6, 0.2]) post(x, -5.0 - r * 2.6);
  for (let r = 0; r < 6; r++) { put(tbox(1.8, 0.05, 0.04, 1), col('#d0302c'), -2.5, 0.95, -5.0 - r * 2.6, A, { cast: false }); put(tbox(1.8, 0.05, 0.04, 1), col('#d0302c'), -0.7, 0.95, -5.0 - r * 2.6, A, { cast: false }); }
  for (const [x, z] of [[-6.5, -4], [6.2, -2.2]]) { put(tbox(1.6, 0.14, 0.5, 1), col('#3a7d8a'), x, 0.5, z, A); for (const dx of [-0.6, 0.6]) put(tbox(0.1, 0.5, 0.4, 1), col('#3a3358'), x + dx, 0.25, z, A); }   // benches
  put(tbox(0.9, 0.06, 0.6, 1), col('#aab2ba'), -6.4, 0.5, -8, A); put(tbox(0.06, 0.9, 0.6, 1), col('#aab2ba'), -6.85, 0.95, -8, A);      // luggage cart
  put(cyl(0.7, 0.55, 0.9, 12), col('#a8502a'), -7.4, 0.45, -10.5, A); put(new THREE.SphereGeometry(0.85, 12, 10), col('#3f8a4a'), -7.4, 1.55, -10.5, A);
  put(cyl(0.6, 0.48, 0.8, 12), col('#a8502a'), 7.4, 0.4, -5.5, A); put(new THREE.SphereGeometry(0.75, 12, 10), col('#4a9a4a'), 7.4, 1.4, -5.5, A);
  // a parked plane just outside the glass; it creeps along the apron (world.update)
  const plane = new THREE.Group(); plane.position.set(-3.8, -1.1, -31); plane.scale.setScalar(1.7); A.add(plane);
  put(cyl(0.42, 0.42, 4.6, 14), col('#f6f7fa'), 0, 2.0, 0, plane, { cast: false }).rotation.z = Math.PI / 2; put(new THREE.SphereGeometry(0.42, 12, 10), col('#f6f7fa'), 2.3, 2.0, 0, plane, { cast: false });
  put(tbox(0.7, 0.95, 0.12, 1), col('#d94a3c'), -2.0, 2.65, 0, plane, { cast: false }); put(tbox(1.1, 0.07, 3.0, 1), col('#c9d1d9'), 0.2, 1.8, 0, plane, { cast: false }); put(tbox(0.5, 0.05, 1.5, 1), col('#c9d1d9'), -2.0, 2.2, 0, plane, { cast: false });
  for (let i = 0; i < 9; i++) put(tbox(0.12, 0.1, 0.02, 1), col('#2a3a52'), -1.5 + i * 0.4, 2.15, 0.43, plane, { cast: false });
  put(tbox(4.6, 0.12, 0.02, 1), col('#2f8f88'), 0, 1.78, 0.43, plane, { cast: false });
  // ---- sun through skylights: ceiling glow, floor pools (follow the real light direction), shafts and dust ----
  const addMat = (c, o = 1) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o, side: THREE.DoubleSide }); return ND(m); };
  const quad = (pts, mat, order = 1) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, mat); m.userData.ndSkip = true; m.renderOrder = order; m.frustumCulled = false; A.add(m); return m; };
  const sky = [[5.1, -11.8, 3.2, 2.6], [2.7, -16.0, 3.0, 2.4], [6.6, -7.2, 2.4, 2.0]];   // x, z, width, depth of each skylight (y = 7)
  sky.forEach(([x, z, w, d], k) => { const y = 6.83, c = [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]];
    quad(c, ND(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.5), side: THREE.DoubleSide })), 0);                                                    // bright ceiling opening
    const f = c.map(([a, b, cc]) => toFloor(a, b, cc));
    quad(f, addMat('#ffcf8a', k === 0 ? 0.55 : 0.4), 1);                                                                                           // the pool of light on the floor
    for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4], fa = f[e], fb = f[(e + 1) % 4]; quad([a, b, fb, fa], addMat('#ffd9a0', 0.05), 0); } });     // faint shaft walls
  // dust motes drifting in the beam of the first skylight
  const NM = 70, mg = new THREE.BufferGeometry(), mp = new Float32Array(NM * 12), seeds = Array.from({ length: NM }, () => [R(), R(), R(), R()]);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: NM }, () => [0, 0, 1, 0, 1, 1, 0, 1]).flat(), 2)); mg.setIndex(Array.from({ length: NM }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat());
  const dotTex = (() => { const [c, g] = cv(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); return t; })();
  const moteMat = addMat('#fff0c8', 0.55); moteMat.map = dotTex;
  const moteMesh = new THREE.Mesh(mg, moteMat); moteMesh.userData.ndSkip = true; moteMesh.renderOrder = 1; moteMesh.frustumCulled = false; A.add(moteMesh);
  const motes = (f) => { for (let i = 0; i < NM; i++) { const [a, b, c, d] = seeds[i], t = a;  // t along the shaft (0 top .. 1 floor)
      const sx = 5.1 + (b - 0.5) * 2.8, sz = -11.8 + (c - 0.5) * 2.2, y = 6.9 * (1 - t), p = toFloor(sx, 6.83, sz);
      const x = sx + (p[0] - sx) * t + 0.15 * Math.sin(f * 0.02 + d * 20), z = sz + (p[2] - sz) * t + 0.12 * Math.cos(f * 0.017 + d * 13), yy = (y + 0.2 * Math.sin(f * 0.03 + d * 9) + 0.0007 * ((f * 7 + d * 900) % 900) * 0) , r = 0.012 + 0.012 * d;
      const o = i * 12; mp[o] = x - r; mp[o + 1] = yy - r; mp[o + 2] = z; mp[o + 3] = x + r; mp[o + 4] = yy - r; mp[o + 5] = z; mp[o + 6] = x + r; mp[o + 7] = yy + r; mp[o + 8] = z; mp[o + 9] = x - r; mp[o + 10] = yy + r; mp[o + 11] = z; }
    mg.attributes.position.needsUpdate = true; };
  // window light on the far floor: the glass panes cast bright diagonal bars
  for (let i = 0; i < 5; i++) { const x0 = -7.4 + i * 1.8 + 0.07, x1 = x0 + 1.66; quad([toFloor(x0, 1.3, -21.8), toFloor(x1, 1.3, -21.8), toFloor(x1, 5.5, -21.8), toFloor(x0, 5.5, -21.8)], addMat('#ffd9a0', 0.32), 1); }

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
  put(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({ map: P.tex(sign('HOTEL', '#1f3a2a', '#f2e2b8', 512, 140), 1, 1) }), 2.8, 3.6, -8.8, Lb, { cast: false });
  put(tbox(16, 2.6, 0.2, 2), col('#2f8f88'), 0, 1.3, -8.8, Lb, { cast: false }); put(tbox(16, 0.3, 0.24, 2), col('#e2a62a'), 0, 2.75, -8.8, Lb, { cast: false });
  for (const [x, c1] of [[-5, '#d94a3c'], [-3.2, '#f2c230'], [4.8, '#3a8ad9'], [6.4, '#3aa86a']]) { put(tbox(1.0, 1.3, 0.06, 1), col('#3a3358'), x, 4.1, -8.78, Lb, { cast: false }); put(tbox(0.8, 1.1, 0.07, 1), col(c1), x, 4.1, -8.74, Lb, { cast: false }); }
  put(tbox(4.5, 0.04, 3.2, 1), col('#d94a3c'), 0.4, 0.02, -3.6, Lb, { cast: false });
  put(tbox(2.6, 0.5, 1.0, 1), col('#c0604a'), -3.2, 0.3, -5, Lb); put(tbox(2.6, 0.7, 0.3, 1), col('#c0604a'), -3.2, 0.75, -5.5, Lb);
  put(cyl(0.7, 0.55, 0.9, 12), col('#7a4a2a'), -5.6, 0.45, -7, Lb); put(new THREE.SphereGeometry(0.85, 12, 10), col('#3f8a4a'), -5.6, 1.55, -7, Lb);
  for (const x of [-2, 1.5, 5]) { put(cyl(0.02, 0.02, 1.0, 6), col('#222'), x, 5.5, -3, Lb); put(new THREE.SphereGeometry(0.22, 10, 8), bas('#fff2c0'), x, 4.95, -3, Lb, { cast: false }); }

  let boardN = -1;
  return { update: (S, f = 0) => { for (const [k, g] of Object.entries(L)) g.visible = k === S.loc;
    if (S.loc !== 'airport') return;
    for (const [g, i] of hang) { g.rotation.z = 0.035 * Math.sin(f * 0.045 + i * 2); g.rotation.x = 0.02 * Math.sin(f * 0.037 + i); }
    plane.position.x = -14 + f * 0.012;   // taxis slowly across the window
    const bn = Math.floor(f / 150); if (bn !== boardN) { boardN = bn; drawBoard(bn % 5); }
    if (f % 15 === 0 || f < 2) drawClock(f);
    motes(f); } };
}
