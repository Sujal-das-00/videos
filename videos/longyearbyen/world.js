// The 3D set for Longyearbyen — HOUSE LOOK on a snowy Arctic exterior (STYLE.md §4; outdoor traps from WORKFLOW §6 / giethoorn/world.js).
//   strip  (x = 0)    snowy airstrip, terminal, windsock, a small BLUE airliner (lit cargo door, scissor lift) + a cut-away cabin with a cargo hold full of luggage
//   cem    (x = 500)  Rolf's red hut BEHIND the cast (GRAVEDIGGER sign on the roof, "GRAVES DUG: 0" board), irregular white crosses (the seven miners: taller, gold plates, lanterns,
//                     in a row to the left), fence, the coloured town on stilts, fjord + three mountain layers in haze, a second plane that crosses the sky, a roadside welcome sign
//   ground (x = 1000) the permafrost cut-away: wavy snow cap, topsoil, gravel with outlined pebbles, ICE layer with thick veins, bedrock; a real FREEZER door; aurora + stars
//   main   (x = 1500) a warm green churchyard on the mainland
// Camera looks toward -z (screen-right = +x). Light = low side sun from the right (LIGHTS in story.js, az -20): the sun is off-frame, its glow bleeds in from the right edge.
import * as P from '../../engine/paint.js';
import { M, clamp, ramp, lerp } from '../../engine/motion.js';
export function build({ THREE, scene, add, tbox }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const glow = (c, k = 3) => { const m = bas(c); m.color.multiplyScalar(k); return m; };
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { strip: grp(488), cem: grp(500), ground: grp(1000), main: grp(1500), cabin: grp(2000) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(63);
  const ND = (m) => { m.userData.ndSkip = true; return m; };
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const mergeGeo = (items) => { const pos = [], nor = [], uv = [], cl = [], idx = []; let base = 0;
    for (const it of items) { const g = it.geo.clone(); g.applyMatrix4(it.m); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = new THREE.Color(it.c || '#ffffff');
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); cl.push(c.r, c.g, c.b); }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); else for (let i = 0; i < p.count; i++) idx.push(i + base); base += p.count; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); G.setIndex(idx); return G; };
  const BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 6), PRISM = new THREE.CylinderGeometry(1, 1, 1, 3), SPH = new THREE.IcosahedronGeometry(1, 1);
  const bx = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => ({ geo: BOX, m: M4(x, y, z, rx, ry, rz, w, h, d), c });
  const bl = (x, y, z, r, c, sy = 1) => ({ geo: SPH, m: M4(x, y, z, 0, 0, 0, r, r * sy, r), c });
  const capNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(.5,1.,.5,min(vD, 3.5)); }` });   // flat ground at a grazing angle: constant depth so the ink pass draws no lines across it
  const MAT = { vc: col('#ffffff', { vertexColors: true }), vcb: bas('#ffffff', { vertexColors: true }) };

  // ------------------------------------------------------------------ textures ----------------------------------------------------------
  const dotTex = (() => { const [c, g] = cv(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  // snow: near-white with sculpted WIND RIPPLES: each ripple is a bright crest with a soft BLUE shadow side (reference: the snowman field); fine sparkle; seamless (integer wave counts)
  const snowTex = () => { const [c, g] = cv(512, 512); g.fillStyle = '#f2f3fc'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 15; j++) { const y0 = j * 34 + R() * 12, n = 2 + ((R() * 3) | 0), A0 = 4 + R() * 7, ph = R() * 6.28; const path = (dy) => { g.beginPath(); for (let x = 0; x <= 512; x += 8) { const y = y0 + dy + A0 * Math.sin(x / 512 * Math.PI * 2 * n + ph); x ? g.lineTo(x, y) : g.moveTo(x, y); } };
      g.lineCap = 'round'; path(8); g.strokeStyle = 'rgba(150,184,236,.42)'; g.lineWidth = 16; g.stroke(); path(0); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 8; g.stroke(); }
    for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(160,190,238,.14)'; g.beginPath(); g.ellipse(R() * 512, R() * 512, 30 + R() * 60, 6 + R() * 12, 0, 0, 7); g.fill(); }
    g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; for (let i = 0; i < 260; i++) g.fillRect(R() * 512, R() * 512, 2, 2); g.globalAlpha = 1; return c; };
  const boardsTex = (base, seam) => { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.10)'; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = seam; g.fillRect(i * 32, 0, 3, 256); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + R() * 0.06})`; g.fillRect(R() * 256, R() * 256, 2, 10 + R() * 40); }
    for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(40,10,10,.32)'; g.beginPath(); g.ellipse(R() * 256, R() * 256, 4 + R() * 3, 6 + R() * 5, 0, 0, 7); g.fill(); }
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,230,200,.10)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,40,.35)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 60; i++) g.fillRect(R() * 256, 200 + R() * 56, 2 + R() * 4, 2 + R() * 3); return c; };
  const sign = (txt, bg, fg, w = 512, h = 160) => { const [c, g] = cv(w, h); g.fillStyle = '#241726'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${Math.floor(h * (txt.length > 9 ? 0.36 : 0.46))}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40); return c; };
  const signPlane = (txt, bg, fg, w, h, x, y, z, parent, cw = 512, ch = 160) => put(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: P.tex(sign(txt, bg, fg, cw, ch), 1, 1), side: THREE.DoubleSide }), x, y, z, parent, { cast: false });
  // permafrost layers: each box gets a texture with CLEAR structure and an inked edge so the cut reads as drawn strata, not noise
  const strat = (kind) => { const [c, g] = cv(512, 512); const base = { cap: '#f4f1ff', soil: '#5a3f58', gravel: '#9a7a84', ice: '#7a8fd0', deep: '#4a5896' }[kind]; g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    if (kind === 'cap') { g.fillStyle = '#c9c4ee'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 420 + 40 * Math.sin(x * 0.03) + (x / 32 % 2) * 22); g.lineTo(512, 512); g.fill(); for (let x = 20; x < 512; x += 70) { g.fillStyle = '#e4f4ff'; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 12, 470); g.lineTo(x + 6, 512); g.fill(); } }
    if (kind === 'soil') { for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(120,90,130,.5)'; g.lineWidth = 3; g.beginPath(); const x = R() * 512, y = R() * 512; g.moveTo(x, y); g.lineTo(x + 20 + R() * 30, y + (R() - 0.5) * 8); g.stroke(); } }
    if (kind === 'gravel') for (let i = 0; i < 46; i++) { g.fillStyle = ['#d8c2c8', '#b89aa4', '#e8d8dc', '#a88a98'][i % 4]; g.strokeStyle = '#3a2a3a'; g.lineWidth = 3; g.beginPath(); g.ellipse(R() * 512, R() * 512, 14 + R() * 20, 10 + R() * 14, R() * 3, 0, 7); g.fill(); g.stroke(); }
    if (kind === 'ice' || kind === 'deep') { for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(214,240,255,.9)'; g.strokeStyle = '#2a3a78'; g.lineWidth = 3; const x = R() * 440, y = R() * 460, w = 70 + R() * 150; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y - 10 - R() * 14); g.lineTo(x + w + 30, y + 14 + R() * 18); g.lineTo(x + 20, y + 28 + R() * 14); g.closePath(); g.fill(); g.stroke(); }
      for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(R() * 512, R() * 512, 3, 3); } }
    g.fillStyle = '#241726'; g.fillRect(0, 0, 512, 6); g.fillRect(0, 506, 512, 6); return c; };
  const freezerDoor = () => { const [c, g] = cv(320, 420), rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = '#241726'; rr(2, 2, 316, 416, 44); g.fill(); g.fillStyle = '#eef4ff'; rr(12, 12, 296, 396, 36); g.fill(); g.fillStyle = '#cfe0f6'; rr(26, 26, 268, 150, 22); g.fill();
    g.fillStyle = '#e8453c'; rr(26, 190, 268, 56, 12); g.fill(); g.fillStyle = '#fff'; g.font = '900 44px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FREEZER', 160, 220);
    g.strokeStyle = '#3a8ad9'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(160 + Math.cos(a) * 12, 102 + Math.sin(a) * 12); g.lineTo(160 + Math.cos(a) * 54, 102 + Math.sin(a) * 54); g.stroke(); }
    g.fillStyle = '#1d2b3a'; rr(90, 270, 140, 56, 10); g.fill(); g.fillStyle = '#7fe0ff'; g.font = '800 40px Arial'; g.fillText('-18°C', 160, 299);
    g.fillStyle = '#9aa6bc'; rr(262, 120, 30, 220, 12); g.fill(); g.fillStyle = '#d8e0ee'; rr(266, 124, 14, 212, 6); g.fill(); return c; };

  // ------------------------------------------------------------------ shared dressing ----------------------------------------------------------
  const HOUSE = ['#d6453a', '#e8b23a', '#3a6fb8', '#4aa072', '#e0783a', '#7a5ab0', '#2f9fa8', '#d95a8a'];
  const townItems = (items, side, z0, n, gap = 9) => { for (let i = 0; i < n; i++) { const w = 4.6 + (i % 3) * 1.1, h = 3.0 + (i % 2) * 0.8, d = 5.2, x = side * (7 + (i % 3) * 2.2), z = z0 - i * gap, wall = HOUSE[(i * 3 + (side > 0 ? 1 : 0)) % HOUSE.length], y0 = 1.1;
      items.push(bx(x, y0 + h / 2, z, w, h, d, wall));
      items.push({ geo: PRISM, m: M4(x, y0 + h + 0.4, z, -Math.PI / 2, 0, 0, (w + 0.8) / 1.732, d + 0.8, (w + 0.8) / 1.732 * 0.5), c: '#f4f6ff' });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) items.push(bx(x + sx * (w / 2 - 0.3), y0 / 2, z + sz * (d / 2 - 0.3), 0.18, y0, 0.18, '#3a3550'));
      items.push(bx(x - side * (w / 2 + 0.01), y0 + h * 0.55, z, 0.04, 1.0, 1.1, '#ffe08a'));
      items.push(bx(x, y0 + h + 1.6, z, 0.5, 1.0, 0.5, '#6a5a72')); } };
  // three mountain layers (far pale pink -> near deep violet) overlap into ridges; snow caps are emissive so they stay bright
  const mountains = (parent) => { const rock = [], caps = [];
    for (const [z0, z1, n, hmin, hmax, rmin, rmax, cols, capc] of [[-390, -370, 20, 70, 120, 55, 90, ['#a58cc4', '#b898c8'], '#ffe2d4'], [-310, -290, 24, 52, 96, 40, 72, ['#7a70b4', '#6e68ae'], '#ffeadc'], [-250, -236, 24, 40, 80, 34, 60, ['#4d4a94', '#58549c', '#46448c'], '#fff1e6']])
      for (let i = 0; i < n; i++) { const x = -470 + (i + R() * 0.8) * (940 / n), z = lerp(z0, z1, R()), r = rmin + R() * (rmax - rmin), h = hmin + R() * (hmax - hmin);
        rock.push({ geo: CONE, m: M4(x, h / 2 - 4, z, 0, R() * 3, 0, r, h, r), c: cols[i % cols.length] }); caps.push({ geo: CONE, m: M4(x, h * 0.78 - 4, z, 0, 0, 0, r * 0.44, h * 0.46, r * 0.44), c: capc }); }
    const m = put(mergeGeo(rock), MAT.vc, 0, 0, 0, parent, { cast: false }); m.userData.ndSkip = true; const m2 = put(mergeGeo(caps), MAT.vcb, 0, 0, 0, parent, { cast: false }); m2.userData.ndSkip = true; };
  const fjord = (parent) => { const w = put(new THREE.PlaneGeometry(1600, 90), col('#46689f'), 0, -0.45, -170, parent, { cast: false }); w.rotation.x = -Math.PI / 2; w.userData.ndSkip = true; return w; };
  const ground = (parent) => { const mat = lam(P.tex(snowTex(), 14, 14)); mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; mat.map.anisotropy = 8;
    const NS = 150, SZ = 130, geo = new THREE.PlaneGeometry(SZ, SZ, NS, NS), pa = geo.attributes.position, sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    for (let i = 0; i < pa.count; i++) { const wx = pa.getX(i), wz = -pa.getY(i) - 25, amp = 0.26 * sm((Math.min(Math.hypot(wx, wz + 2), Math.hypot(wx + 14, wz + 4) - 2.5) - 9) / 18); pa.setZ(i, amp * (Math.sin(wx * 0.21 + 1) * Math.cos(wz * 0.17) + 0.6 * Math.sin(wx * 0.47 + wz * 0.31) + 0.35 * Math.sin(wx * 0.11 - wz * 0.23))); }
    geo.computeVertexNormals(); const g1 = put(geo, mat, 0, 0, -25, parent, { cast: false }); g1.rotation.x = -Math.PI / 2; g1.userData.ndSkip = true;
    for (const [zc, dep] of [[-42.5, 165], [-357.5, 285]]) { const g = put(new THREE.PlaneGeometry(1600, dep), mat, 0, -0.3, zc, parent, { cast: false }); g.rotation.x = -Math.PI / 2; g.userData.ndSkip = true; } };
  // soft snow drifts (irregular, different sizes: no repeating pillows)
  const drifts = (parent, list) => { const items = []; const SM = new THREE.SphereGeometry(1, 28, 14); for (const [x, z, w, h, d, rot] of list) items.push({ geo: SM, m: M4(x, -0.04, z, 0, rot || 0, 0, w, h, d), c: '#f4f6ff' }); const dm = put(mergeGeo(items), MAT.vc, 0, 0, 0, parent, { cast: false }); dm.userData.ndSkip = true; };
  const flakes = (parent, n, box, speed) => { const mg = new THREE.BufferGeometry(), mp = new Float32Array(n * 12), seeds = Array.from({ length: n }, () => [R(), R(), R(), R()]);
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [0, 0, 1, 0, 1, 1, 0, 1]).flat(), 2));
    mg.setIndex(Array.from({ length: n }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat());
    const mat = ND(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85, side: THREE.DoubleSide })); mat.map = dotTex; const m = new THREE.Mesh(mg, mat); m.userData.ndSkip = true; m.renderOrder = 1; m.frustumCulled = false; parent.add(m);
    return (f, k = 1) => { m.visible = k > 0.01; mat.opacity = 0.85 * clamp(k); for (let i = 0; i < n; i++) { const [a, b, c, d] = seeds[i], y = (box.y1 - ((f * speed * (0.6 + d) + a * 40 * box.y1) % box.y1)), x = box.x0 + a * (box.x1 - box.x0) + 0.5 * Math.sin(f * 0.02 + d * 20), z = box.z0 + b * (box.z1 - box.z0), r = 0.016 + 0.02 * d, o = i * 12;
        mp.set([x - r, y - r, z, x + r, y - r, z, x + r, y + r, z, x - r, y + r, z], o); } mg.attributes.position.needsUpdate = true; }; };
  // sun glow bleeding in from the right edge of the frame (the sun itself is off-frame: the key light comes from there); a moon disc at blue hour
  const skyHalo = (parent) => { const halo = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), ND(new THREE.MeshBasicMaterial({ map: dotTex, color: '#ffbe80', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9, fog: false, side: THREE.DoubleSide }))); halo.position.set(150, 40, -340); halo.renderOrder = -2; halo.frustumCulled = false; parent.add(halo);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(14, 40), ND(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.94, 1).multiplyScalar(1.7), fog: false }))); moon.position.set(48, 88, -345); moon.renderOrder = -2; moon.frustumCulled = false; moon.visible = false; parent.add(moon);
    parent.userData.halo = [halo, moon]; };
  const hide4 = () => { let ci = 0; for (const c of scene.children) if (c.isMesh && c.renderOrder === -1 && c.userData.ndSkip && c.geometry.type === 'PlaneGeometry') { if (ci++ % 4) c.visible = false; } };
  hide4();

  // ---- houses from the house-model reference: painted brick/board facade with cream-framed LIT windows, a scalloped copper roof under a blanket of snow (tiles show at the eaves), cream gable trim, chimney with a snow cap ----
  const facadeTex = (base, brick) => { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    if (brick) { for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + R() * 0.1})`; g.fillRect(i * 32 + (j % 2 ? 16 : 0) + 1, j * 16 + 1, 30, 14); } g.fillStyle = 'rgba(70,50,20,.4)'; for (let j = 0; j < 16; j++) g.fillRect(0, j * 16, 256, 1.5); }
    else for (let i = 0; i < 8; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(40,25,15,.4)'; g.fillRect(i * 32, 0, 2, 256); }
    for (const y of [24, 142]) { g.fillStyle = '#f0e6cc'; g.fillRect(78, y, 100, 104); const gl = g.createLinearGradient(0, y, 0, y + 90); gl.addColorStop(0, '#fff0c0'); gl.addColorStop(1, '#ffc878'); g.fillStyle = gl; g.fillRect(90, y + 12, 76, 80); g.fillStyle = '#f0e6cc'; g.fillRect(126, y + 12, 4, 80); g.fillRect(90, y + 50, 76, 4); g.fillStyle = '#d4c49e'; g.fillRect(72, y + 104, 112, 10); }
    const gr = g.createLinearGradient(0, 180, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,24,30,.35)'); g.fillStyle = gr; g.fillRect(0, 180, 256, 76); return c; };
  const scaleTex = () => { const [c, g] = cv(256, 256); g.fillStyle = '#8a4a22'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { g.fillStyle = ['#c9702e', '#d98438', '#b8602a', '#e09a48'][(i + j * 3) & 3]; g.beginPath(); g.arc(i * 32 + (j % 2 ? 16 : 0) + 16, j * 16 + 4, 16, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(60,25,10,.5)'; g.lineWidth = 1.5; g.stroke(); } return c; };
  const roofGeo = (w, over, wh, rise, zf, zb) => { const xr = w / 2 + over, yp = wh + rise, y0 = wh - 0.12, g = new THREE.BufferGeometry(), V = [];
    V.push(xr, y0, zf, 0, yp, zf, 0, yp, zb, xr, y0, zb, -xr, y0, zf, 0, yp, zf, 0, yp, zb, -xr, y0, zb);
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); const lz = (zf - zb) / 1.8, ls = Math.hypot(xr, rise) / 1.8;
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, ls, 0, ls, lz, 0, lz, 0, 0, ls, 0, ls, lz, 0, lz], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); g.computeVertexNormals(); return g; };
  const ROOFM = lam(P.tex(scaleTex(), 1, 1), { side: THREE.DoubleSide }), SNOWM = col('#f6f8ff', { side: THREE.DoubleSide }), CREAM = col('#efe6cc');
  // a gabled roof group: ridge along local z, width across x; origin at the wall top
  const gableRoof = (parent, cx, cy, cz, w, d, rise, rotY = 0, chimney = true, wallCol = '#d9c9a8') => { const g0 = new THREE.Group(); g0.position.set(cx, cy, cz); g0.rotation.y = rotY; parent.add(g0); const over = 0.45, xr = w / 2 + over;
    put(roofGeo(w, over, 0, rise, d / 2 + 0.4, -d / 2 - 0.4), ROOFM, 0, 0, 0, g0, { cast: true });
    put(roofGeo(w, 0.04, 0, rise + 0.07, d / 2 + 0.3, -d / 2 - 0.3), SNOWM, 0, 0.07, 0, g0, { cast: false });
    { const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, 0.02, 0, w / 2, 0.02, 0, 0, rise * 0.97, 0], 3)); tg.setIndex([0, 1, 2]); tg.computeVertexNormals();
      for (const [zz, ry] of [[d / 2 + 0.01, 0], [-d / 2 - 0.01, Math.PI]]) { const gm = put(tg, col(wallCol, { side: THREE.DoubleSide }), 0, 0, zz, g0, { cast: false }); gm.rotation.y = ry; } }   // the gable end walls (without them the roof end is open)
    const L0 = Math.hypot(xr, rise), an = Math.atan(rise / xr); for (const zz of [d / 2 + 0.42, -d / 2 - 0.42]) for (const s of [-1, 1]) { const bgd = put(tbox(L0, 0.13, 0.15, 1), CREAM, s * xr / 2, rise / 2 - 0.06, zz, g0, { cast: false }); bgd.rotation.z = -s * an; }   // cream bargeboards
    if (chimney) { put(tbox(0.55, 1.3, 0.55, 1), col('#8a5a4a'), w * 0.18, rise * 0.8 + 0.2, -d * 0.2, g0); put(new THREE.SphereGeometry(1, 12, 6), SNOWM, w * 0.18, rise * 0.8 + 0.88, -d * 0.2, g0).scale.set(0.38, 0.12, 0.38); }
    return g0; };
  const townHouses = (parent, side, z0, n, gap) => { const WALL = [['#e6b84a', 1], ['#d9503f', 0], ['#3f6fb8', 0], ['#4aa072', 0], ['#e0783a', 0], ['#8a5ab0', 0], ['#2f9fa8', 0], ['#e8cf6a', 1]];
    for (let i = 0; i < n; i++) { const w = 4.8 + (i % 3) * 1.0, h = 3.2 + (i % 2) * 0.8, d = 5.4, x = side * (7.5 + (i % 3) * 2.4), z = z0 - i * gap, y0 = 1.1, [wc, br] = WALL[(i * 3 + (side > 0 ? 1 : 0)) % 8];
      const g0 = new THREE.Group(); g0.position.set(x, y0, z); parent.add(g0);
      put(tbox(w, h, d, 3.2), lam(P.tex(facadeTex(wc, br), 1, 1)), 0, h / 2, 0, g0);
      gableRoof(g0, 0, h, 0, w, d, 2.1, 0, true, wc);
      if (i % 2 === 0) { put(tbox(1.7, 0.08, 1.0, 1), col('#8a5a34'), 0, 2.2, d / 2 + 0.5, g0, { cast: false }).rotation.x = 0.1; for (const sx of [-0.75, 0.75]) put(tbox(0.1, 2.2, 0.1, 1), col('#8a5a34'), sx, 1.1, d / 2 + 0.95, g0, { cast: false }); put(tbox(1.0, 1.9, 0.06, 1), col('#6a3a24'), 0, 0.95, d / 2 + 0.03, g0, { cast: false }); }   // porch canopy on posts + door
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(tbox(0.18, y0, 0.18, 1), col('#3a3550'), sx * (w / 2 - 0.3), -y0 / 2, sz * (d / 2 - 0.3), g0, { cast: false }); } };

  // A painted matte backdrop built from the real references (snow mountains): big SHARP massifs, each flank two-toned by the sun on the right (warm cream lit face / cool blue shaded face),
  // dark rock streaks and white snow gullies running down the slopes, dark conifers on the lower slopes, mist drifting between the layers, atmospheric haze toward the horizon.
  const paintedRange = (parent, z = -340) => { const K = 3, [c, g] = cv(2048 * K, 512 * K); g.scale(K, K);
    { const gl = g.createRadialGradient(1560, 400, 10, 1560, 400, 640); gl.addColorStop(0, 'rgba(255,236,190,.9)'); gl.addColorStop(0.45, 'rgba(255,216,170,.32)'); gl.addColorStop(1, 'rgba(255,200,160,0)'); g.fillStyle = gl; g.fillRect(0, 0, 2048, 512); }
    const tree = (x, y, h, shade) => { for (let j = 0; j < 3; j++) { const ty = y - j * h * 0.32, w = h * (0.34 - j * 0.07); g.fillStyle = shade; g.beginPath(); g.moveTo(x, ty - h * 0.42); g.lineTo(x + w, ty); g.lineTo(x - w, ty); g.closePath(); g.fill(); g.fillStyle = 'rgba(236,244,255,.85)'; g.beginPath(); g.moveTo(x, ty - h * 0.42); g.lineTo(x + w * 0.55, ty - h * 0.18); g.lineTo(x - w * 0.15, ty - h * 0.2); g.closePath(); g.fill(); } };
    const massif = (base, amp, nMain, lit, litMid, shade, shadeMid, bottom, haze, treeN, treeCol) => { const peaks = [];
      for (let i = 0; i < nMain; i++) { const x = (i + 0.3 + R() * 0.4) * (2048 / nMain), h = amp * (0.62 + R() * 0.38), s = 0.95 + R() * 0.6; peaks.push([x, h, s]); for (let k = 0; k < 7; k++) peaks.push([x + (R() - 0.5) * 1000, h * (0.28 + R() * 0.55), 0.9 + R() * 1.4]); }
      const ridgeAt = (x) => { let m = 0; for (const [px, h, s] of peaks) { const v = h - s * Math.abs(x - px); if (v > m) m = v; } return base - m + 3 * Math.sin(x * 0.13) + 2 * Math.sin(x * 0.41 + 1) + 1.2 * Math.sin(x * 0.9); };
      const litAt = (x) => ridgeAt(x + 3) - ridgeAt(x - 3) >= 0;
      const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mix = (A0, B0, t) => `rgb(${(A0[0] + (B0[0] - A0[0]) * t) | 0},${(A0[1] + (B0[1] - A0[1]) * t) | 0},${(A0[2] + (B0[2] - A0[2]) * t) | 0})`;
      const cL = [hx(lit), hx(litMid)], cS = [hx(shade), hx(shadeMid)], cB = hx(bottom);
      for (let x = 0; x < 2048; x += 0.5) { const y = ridgeAt(x); for (let d = 0; d < 210; d += 1.5) { const lt = litAt(x + d * 0.5), t = d / 210, cc = lt ? cL : cS, col2 = t < 0.4 ? mix(cc[0], cc[1], t / 0.4) : mix(cc[1], cB, Math.min(1, (t - 0.4) / 0.5)); g.fillStyle = col2; g.fillRect(x, y + d, 0.6, 1.8); } g.fillStyle = `rgb(${cB[0]},${cB[1]},${cB[2]})`; g.fillRect(x, y + 208, 0.6, 512 - y - 208); }
      g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = R() * 2048, y0 = ridgeAt(x) + 4; if (y0 > base - 14) continue; const lt = litAt(x), dir = lt ? 1 : -1, len = 22 + R() * Math.min(92, base - y0), rock = R() > 0.38;
        g.strokeStyle = rock ? (lt ? 'rgba(150,96,80,.38)' : 'rgba(40,58,100,.5)') : 'rgba(255,255,255,.42)'; g.lineWidth = rock ? 0.6 + R() * 1.6 : 0.9 + R() * 2.2; g.beginPath(); let px = x, py = y0; g.moveTo(px, py); for (let k = 0; k < 4; k++) { px += dir * (2 + R() * 9); py += len / 4; g.lineTo(px, py); } g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x < 2048; x += 1.5) { const y = ridgeAt(x); if (y < base - 10) { g.lineTo(x, y); } else g.moveTo(x, y); } g.stroke();
      for (let i = 0; i < treeN; i++) { const x = R() * 2048, ry = ridgeAt(x); tree(x, ry + (base - ry) * (0.55 + R() * 0.45), 7 + R() * 16, treeCol); }
      g.save(); g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 2) g.lineTo(x, ridgeAt(x)); g.lineTo(2048, 512); g.closePath(); g.clip(); const hz = g.createLinearGradient(0, base - amp * 0.35, 0, 512); hz.addColorStop(0, 'rgba(255,214,190,0)'); hz.addColorStop(1, `rgba(255,214,190,${haze})`); g.fillStyle = hz; g.fillRect(0, 0, 2048, 512); g.restore();
      g.save(); g.shadowColor = 'rgba(255,244,236,.5)'; g.shadowBlur = 24; for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,244,238,.28)'; g.beginPath(); g.ellipse(R() * 2048, base - 4 - R() * amp * 0.25, 160 + R() * 160, 6 + R() * 5, 0, 0, 7); g.fill(); } g.restore(); };
    massif(462, 150, 5, '#fff0dc', '#f0cdb8', '#a8b8e0', '#9aa8d2', '#b4a4c8', 0.5, 70, '#3c5870');
    massif(488, 120, 6, '#fff4e4', '#e8c4ae', '#8ea4d4', '#7f92c4', '#8480ac', 0.3, 150, '#2e4a60');
    massif(506, 80, 7, '#f6e6d4', '#d8aa96', '#6a82bc', '#5a72ac', '#566494', 0.12, 340, '#1f3a4c');
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(1800, 450), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false })); m.position.set(0, 219, z); m.userData.ndSkip = true; m.renderOrder = -2; m.frustumCulled = false; parent.add(m); return m; };
  // painted fuselage: the texture wraps the whole tube (u = round the circumference, 0 = the camera side; v = along the axis, tail at the top of the image): livery stripes, window frames with glass,
  // panel lines, rivets and the airline name. Detail is PAINTED, not modelled: fewer objects, more material.
  const fuselageTex = () => { const [c, g] = cv(2048, 2048), W = 2048, H = 2048;
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#fafbff'); gr.addColorStop(0.22, '#eef2fc'); gr.addColorStop(0.5, '#f2f5fd'); gr.addColorStop(0.72, '#b5bfd6'); gr.addColorStop(0.9, '#eef2fc'); gr.addColorStop(1, '#fafbff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#2f5fb0'; g.fillRect(0, 70, W, 120); g.fillStyle = '#e8453c'; g.fillRect(0, 190, W, 26); g.fillStyle = '#2f5fb0'; g.fillRect(0, 0, W, 70);                                  // the tail ring: blue + red band round the rear fuselage
    g.strokeStyle = 'rgba(90,110,150,.28)'; g.lineWidth = 3; for (let y = 330; y < H; y += 260) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = 'rgba(90,110,150,.4)'; for (let y = 330; y < H; y += 260) for (let x = 0; x < W; x += 24) g.fillRect(x, y + 8, 3, 3);
    const win = (x, y) => { g.fillStyle = '#26354f'; g.beginPath(); g.ellipse(x, y, 20, 30, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(140,190,235,.6)'; g.beginPath(); g.ellipse(x - 5, y - 8, 7, 11, 0, 0, 7); g.fill(); };
    for (let i = 0; i < 5; i++) win(88, ((-4.4 + 1.3 * i + 6) / 12) * H);
    g.save(); g.translate(190, H * 0.40); g.rotate(Math.PI / 2); g.fillStyle = '#1d2f6a'; g.font = '800 104px Arial'; g.textAlign = 'center'; g.fillText('Arctic Air', 0, 0); g.restore();
    g.strokeStyle = 'rgba(90,110,150,.55)'; g.lineWidth = 4; for (const xw of [-1.7, 5.9]) { const y = ((xw + 6) / 12) * H; g.beginPath(); g.roundRect(30, y - 70, 130, 140, 24); g.stroke(); }                 // emergency / service door outlines
    return c; };

  // ------------------------------------------------------------------ the small airliner (nose +x). exterior = blue body, white cheat line, red tail, lit cargo door. cut = true: the near wall is open, we look into the cabin + the cargo hold ----------------------------------------------------------
  const makePlane = (parent, cut) => { const g = new THREE.Group(); parent.add(g); const Lf = 12, Rr = 1.3, CY = 1.5, BODY = cut ? '#f2ead8' : '#e6edfb';
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(Rr, Rr, Lf, 48, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2), cut ? col(BODY, { side: THREE.DoubleSide }) : lam(P.tex(fuselageTex(), 1, 1), { side: THREE.DoubleSide })); shell.rotation.z = Math.PI / 2; shell.position.y = CY; shell.castShadow = true; shell.receiveShadow = true; g.add(shell);
    const slab = (pts, y0, th, colr, parent = g) => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))); const ge = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); ge.rotateX(-Math.PI / 2); return put(ge, col(colr), 0, y0, 0, parent, { cast: true }); };
    const fin = (pts, colr) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); ge.translate(0, 0, -0.08); return put(ge, col(colr), 0, 0, 0, g, { cast: true }); };
    fin([[-5.0, CY + 0.9], [-9.3, CY + 0.9], [-10.4, CY + 5.0], [-9.0, CY + 5.0]], '#1d2f6a'); fin([[-9.0, CY + 5.0], [-10.4, CY + 5.0], [-10.12, CY + 4.5], [-8.9, CY + 4.5]], '#e8453c');
    { const logo = (() => { const [c, g2] = cv(256, 256); g2.fillStyle = '#f2b82a'; g2.beginPath(); g2.arc(128, 128, 122, 0, 7); g2.fill(); g2.strokeStyle = '#1d2f6a'; g2.lineWidth = 10; g2.beginPath(); g2.arc(128, 128, 108, 0, 7); g2.stroke(); g2.lineCap = 'round'; g2.lineWidth = 17; g2.beginPath(); g2.moveTo(50, 152); g2.quadraticCurveTo(98, 64, 128, 126); g2.quadraticCurveTo(158, 64, 206, 152); g2.stroke(); g2.beginPath(); g2.moveTo(128, 126); g2.lineTo(128, 196); g2.stroke(); return c; })();
      for (const s of [-1, 1]) { const lp = put(new THREE.CircleGeometry(0.66, 32), new THREE.MeshBasicMaterial({ map: P.tex(logo, 1, 1), side: THREE.DoubleSide }), -7.9, CY + 3.2, s * 0.11, g, { cast: false }); if (s < 0) lp.rotation.y = Math.PI; } }   // the airline roundel on the fin
    for (const s of [-1, 1]) slab([[-8.2, s * 0.3], [-10.6, s * 3.6], [-11.4, s * 3.6], [-10.2, s * 0.3]], CY + 0.35, 0.1, '#e4e9f6');                                                              // swept tailplanes
    put(new THREE.SphereGeometry(Rr, 18, 12), col(BODY), Lf / 2, CY, 0, g).scale.set(1.5, 1, 1);
    put(cyl(0.42, Rr, 4.2, 18), col(BODY), -Lf / 2 - 2.1, CY + 0.15, 0, g).rotation.z = Math.PI / 2;
    if (!cut) for (const s of [-1, 1]) { const cw = put(tbox(0.7, 0.3, 0.07, 1), bas('#1d2a44'), Lf / 2 + 0.55, CY + 0.42, s * 0.5, g, { cast: false }); cw.rotation.y = -s * 0.75; }              // cockpit windows
    if (!cut) {
      for (const s of [-1, 1]) { slab([[1.0, s * 1.1], [-3.4, s * 8.2], [-4.5, s * 8.2], [-2.6, s * 1.1]], 0.92, 0.13, '#e8edf8'); slab([[-3.3, s * 8.2], [-4.2, s * 8.2], [-4.5, s * 8.8], [-3.9, s * 8.9]], 0.92, 0.13, '#2f5fb0');   // swept wing + blue winglet
        put(tbox(1.5, 0.4, 0.2, 1), col('#e4e9f6'), -0.3, 0.92, s * 3.0, g); const en = put(cyl(0.52, 0.52, 2.3, 28), col('#f6f8ff'), -0.1, 0.52, s * 3.0, g); en.rotation.z = Math.PI / 2;
        put(cyl(0.56, 0.56, 0.2, 28), col('#cfd6e6'), 1.08, 0.52, s * 3.0, g).rotation.z = Math.PI / 2; put(cyl(0.42, 0.42, 0.05, 24), bas('#2a3042'), 1.2, 0.52, s * 3.0, g).rotation.z = Math.PI / 2; put(cyl(0.12, 0.12, 0.08, 14), bas('#9aa6c0'), 1.23, 0.52, s * 3.0, g).rotation.z = Math.PI / 2; }
      for (const [x, z] of [[4.2, 0], [-1.2, 1.2], [-1.2, -1.2]]) { put(cyl(0.06, 0.06, 0.9, 6), col('#6a6f7a'), x, 0.5, z, g); put(cyl(0.28, 0.28, 0.2, 12), col('#2a2a30'), x, 0.26, z, g).rotation.x = Math.PI / 2; }
      put(tbox(2.1, 1.7, 0.1, 1), col('#ffffff'), 2.6, 1.5, 1.34, g, { cast: false }); put(new THREE.PlaneGeometry(1.8, 1.4), ND(glow('#ffd88a', 1.25)), 2.6, 1.5, 1.4, g, { cast: false });   // the cargo/passenger door: a warm lit doorway
      { const dp = put(tbox(1.95, 1.55, 0.1, 1), col('#eef2fc'), 2.6, 1.5, 1.46, g, { cast: false }); dp.userData.doorPanel = true; }
      { const dt = (() => { const [c, g2] = cv(256, 440), rr = (x, y, w2, h2, r) => { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w2, y, x + w2, y + h2, r); g2.arcTo(x + w2, y + h2, x, y + h2, r); g2.arcTo(x, y + h2, x, y, r); g2.arcTo(x, y, x + w2, y, r); g2.closePath(); };
          g2.fillStyle = '#9aa4b8'; rr(2, 2, 252, 436, 46); g2.fill(); g2.fillStyle = '#2c2a32'; rr(14, 14, 228, 412, 38); g2.fill(); g2.fillStyle = '#4a4a56'; g2.fillRect(150, 40, 80, 360); g2.fillStyle = '#8a4e4e'; g2.fillRect(30, 40, 46, 330); g2.fillStyle = '#d8d2c0'; g2.fillRect(90, 50, 50, 30); g2.fillStyle = '#6a6a78'; g2.fillRect(86, 120, 56, 230); g2.fillStyle = '#26262e'; g2.beginPath(); g2.ellipse(110, 200, 22, 34, 0, 0, 7); g2.fill(); return c; })();
        put(new THREE.PlaneGeometry(1.0, 1.72), new THREE.MeshBasicMaterial({ map: P.tex(dt, 1, 1), transparent: true, alphaTest: 0.3 }), 4.7, 1.5, 1.38, g, { cast: false });
        const stripe = (() => { const [c, g2] = cv(64, 256); g2.fillStyle = '#ffffff'; g2.fillRect(0, 0, 64, 256); g2.fillStyle = '#d93a30'; for (let y = -64; y < 320; y += 64) { g2.beginPath(); g2.moveTo(0, y); g2.lineTo(64, y + 32); g2.lineTo(64, y + 64); g2.lineTo(0, y + 32); g2.fill(); } return c; })();
        for (let k = 0; k < 4; k++) { put(tbox(0.92, 0.07, 0.32, 1), col('#d4dae8'), 4.7, 0.585 - 0.15 * k, 1.62 + 0.31 * k, g, { cast: false }); put(tbox(0.92, 0.15, 0.04, 1), col('#98a2b8'), 4.7, 0.5 - 0.15 * k, 1.78 + 0.31 * k, g, { cast: false }); }
        put(tbox(1.0, 0.06, 0.3, 1), col('#e4e9f6'), 4.7, 0.64, 1.5, g, { cast: false });
        for (const s of [-1, 1]) { const st = put(tbox(0.06, 0.3, 1.5, 1), col('#f4f7ff'), 4.7 + s * 0.5, 0.36, 2.14, g, { cast: false }); st.rotation.x = 0.4; const hr = put(tbox(0.05, 0.05, 1.55, 1), lam(P.tex(stripe, 1, 1)), 4.7 + s * 0.56, 1.1, 2.1, g, { cast: false }); hr.rotation.x = 0.52; put(tbox(0.04, 0.5, 0.04, 1), col('#b4bccc'), 4.7 + s * 0.56, 0.85, 2.7, g, { cast: false }); }
        put(tbox(0.22, 0.09, 0.07, 1), bas('#ff7a2a'), 4.7, 0.07, 2.8, g, { cast: false }); put(cyl(0.06, 0.06, 0.08, 10), bas('#ffd23a'), 4.2, 0.34, 2.45, g, { cast: false }).rotation.x = Math.PI / 2; }
      put(new THREE.PlaneGeometry(1.1, 0.5), bas('#1d2b3a'), Lf / 2 + 0.55, CY + 0.35, 0.95, g, { cast: false }); }
    if (cut) { for (let i = 0; i < 7; i++) put(new THREE.PlaneGeometry(0.5, 0.36), bas('#9fd0ff'), -4.2 + i * 1.3, CY + 0.35, -Rr * 0.96, g, { cast: false });
      put(tbox(Lf - 0.8, 0.12, Rr * 1.05, 2), col('#9aa0b8'), 0, CY - 0.06, -Rr * 0.5, g, { cast: false }); put(tbox(Lf - 0.8, 0.02, 0.5, 2), col('#c24a4a'), 0, CY + 0.01, -0.45, g, { cast: false });
      const seats = []; for (let i = 0; i < 7; i++) { const x = -4.4 + i * 1.3; seats.push(bx(x, CY + 0.28, -0.7, 0.8, 0.36, 0.8, '#2a5da8'), bx(x - 0.38, CY + 0.78, -0.7, 0.14, 0.9, 0.8, '#2a5da8'), bx(x - 0.38, CY + 1.2, -0.7, 0.16, 0.2, 0.5, '#f6f7fc')); }
      put(mergeGeo(seats), MAT.vc, 0, 0, 0, g, { cast: false });
      for (let i = 0; i < 4; i++) put(tbox(0.9, 0.05, 0.24, 1), glow('#fff4d8', 1.6), -3.6 + i * 2.4, CY + 1.22, -0.9, g, { cast: false });
      // the cargo hold under the cabin: luggage in bright colours fills the lower half of the picture
      put(tbox(Lf - 0.8, 0.1, Rr * 1.0, 2), col('#7a7f98'), 0, 0.5, -Rr * 0.5, g, { cast: false });
      const bags = []; const cs = ['#d6453a', '#e8b23a', '#3a6fb8', '#4aa072', '#e0783a', '#d95a8a', '#7a5ab0']; let x = -5.0; for (let i = 0; i < 12; i++) { const w = 0.6 + R() * 0.5, h = 0.3 + R() * 0.25; bags.push(bx(x + w / 2, 0.55 + h / 2, -0.8 - R() * 0.2, w, h, 0.6, cs[i % 7])); x += w + 0.1; }
      put(mergeGeo(bags), MAT.vc, 0, 0, 0, g, { cast: false }); }
    return g; };

  // =========================== STRIP (x = 0) ===========================  (deliberately sparse: ground, painted backdrop, the plane, the loader)
  { const A = L.strip;
    // smooth snow drifts (high-poly, same snow colour: they read as drifts, not rocks)
    { const items = []; for (const [x, z, w, h, d, rot] of [[-9, 3.5, 3.4, 0.55, 1.6, 0.2], [8, 4.0, 3.8, 0.6, 1.8, -0.3], [-3.5, 1.2, 1.7, 0.3, 0.9, 0.4], [4.4, 1.6, 1.4, 0.26, 0.8, -0.2], [-16, -2, 4.2, 0.8, 2.0, 0.1], [17, -3, 4.6, 0.9, 2.2, -0.1]]) items.push({ geo: new THREE.SphereGeometry(1, 28, 14), m: M4(x, -0.05, z, 0, rot, 0, w, h, d), c: '#ece6f8' });
      { const dm = put(mergeGeo(items), MAT.vc, 0, 0, 0, A, { cast: false }); dm.userData.ndSkip = true; } }
    A.userData.plane = makePlane(A, false); A.userData.plane.position.set(0, 0, -6);
    // the belt loader: a slanted rubber conveyor with yellow side rails, two legs and small wheels; built along local +x, foot at the origin, top 3.4 m away at the door sill
    A.userData.loader = new THREE.Group(); A.add(A.userData.loader); { const ld = A.userData.loader, sl = 0.16;
      const belt = (() => { const [c, g] = cv(256, 64); g.fillStyle = '#3a3a48'; g.fillRect(0, 0, 256, 64); for (let x = 0; x < 256; x += 16) { g.fillStyle = '#5a5a6c'; g.fillRect(x, 0, 6, 64); } return c; })();
      const b = put(tbox(3.4, 0.12, 1.0, 2), lam(P.tex(belt, 1, 1)), 1.7, 0.56, 0, ld, { cast: true }); b.rotation.z = sl;
      for (const z of [-0.56, 0.56]) { const r = put(tbox(3.4, 0.14, 0.07, 1), col('#f2b82a'), 1.7, 0.69, z, ld); r.rotation.z = sl; }
      for (const [x, y] of [[0.9, 0.24], [2.6, 0.38]]) { put(cyl(0.06, 0.06, y * 2, 8), col('#6a6f7a'), x, y, 0.4, ld); put(cyl(0.06, 0.06, y * 2, 8), col('#6a6f7a'), x, y, -0.4, ld); }
      for (const x of [0.5, 2.9]) for (const z of [-0.5, 0.5]) put(cyl(0.16, 0.16, 0.12, 14), col('#2a2a30'), x, 0.16, z, ld).rotation.x = Math.PI / 2;
      }
    A.userData.stairs = new THREE.Group(); A.add(A.userData.stairs); { const st = A.userData.stairs, steel = '#cfd6e6';
      for (let i = 0; i < 4; i++) { put(tbox(0.34, 0.175 * (i + 1), 1.0, 1), col(steel), 0.2 + 0.34 * i, 0.0875 * (i + 1), 0, st); put(tbox(0.06, 0.03, 1.0, 1), bas('#ffcf2a'), 0.35 + 0.34 * i, 0.175 * (i + 1) + 0.02, 0, st); }
      put(tbox(0.7, 0.12, 1.1, 1), col(steel), 1.78, 0.64, 0, st); put(tbox(0.7, 0.04, 1.1, 1), bas('#ffcf2a'), 1.78, 0.71, 0, st);
      for (const z of [-0.52, 0.52]) { const r = put(tbox(1.7, 0.05, 0.05, 1), col('#aab4c8'), 0.85, 0.98, z, st); r.rotation.z = 0.33; for (const x of [0.2, 0.9, 1.6]) put(tbox(0.05, 0.9, 0.05, 1), col('#aab4c8'), x, 0.45 + 0.14 * x, z, st); put(tbox(0.7, 0.05, 0.05, 1), col('#aab4c8'), 1.78, 1.2, z, st); } }
    A.userData.lift = new THREE.Group(); A.add(A.userData.lift); A.userData.lift.position.set(1.3, 0, -3.6);
    put(tbox(2.6, 0.14, 1.7, 2), col('#d9a441'), 0, 0.07, 0, A.userData.lift); for (const [z] of [[0.5], [0.5], [-0.5], [-0.5]]) put(tbox(0.12, 1, 0.12, 1), col('#6a6f7a'), 0, -0.5, z, A.userData.lift);
    A.userData.snow = flakes(A, 120, { x0: -10, x1: 10, y1: 7, z0: -16, z1: 8 }, 0.012); }

  // =========================== CEMETERY (x = 500) — the cast stands near z = -2.4, Rolf's hut is right behind them ===========================
  { const A = L.cem; ground(A); paintedRange(A); skyHalo(A);
    { const rd = put(tbox(9, 0.05, 160, 6), col('#8a90b4'), 0, 0.01, -90, A, { cast: false }); rd.userData.nd = capNd; }
    townHouses(A, -1, -26, 5, 17); townHouses(A, 1, -33, 5, 17);
    for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) { put(cyl(0.06, 0.06, 3.2, 6), col('#2a2f46'), sx * 4.2, 1.6, -14 - i * 11, A, { cast: false }); put(new THREE.SphereGeometry(0.22, 8, 6), glow('#ffe9a8', 2.6), sx * 4.2, 3.3, -14 - i * 11, A, { cast: false }); }
    // crosses: white (self-lit, so they stay white in any grade), irregular spacing and a slight lean, none behind the cast. THE SEVEN MINERS: a row to the left, taller, big gold plates, lanterns.
    { const items = []; const cross = (x, z, s, lean, plate) => { const L0 = lean; items.push(bx(x, 0.9 * s, z, 0.15, 1.8 * s, 0.15, '#fff6ee', 0, 0, L0), bx(x + Math.sin(L0) * 0.4 * s, 1.3 * s, z, 0.82 * s, 0.14, 0.15, '#fff6ee', 0, 0, L0), bx(x, 1.84 * s, z, 0.22, 0.08, 0.22, '#ffffff', 0, 0, L0));
        if (plate) items.push(bx(x, 0.72 * s, z + 0.09, 0.46, 0.34, 0.05, '#f2c230')); };
      const blocked = (x, z) => (x < 3.4) || (x > 3.4 && x < 13 && z > -4.2 && z < -0.6) || (x > 0 && x < 5.6 && z > -3.1 && z < -1.6);   // hut footprint, the seven/dig area, the tourist's walking corridor
      for (let i = 0; i < 40; i++) { const x = (R() - 0.2) * 22, z = -0.6 - R() * 9.4; if (blocked(x, z)) continue; cross(x, z, 0.78 + R() * 0.3, (R() - 0.5) * 0.16, false); }
      for (let i = 0; i < 7; i++) { const x = 6.2 + 0.95 * i, z = -3.2; cross(x, z, 1.12, (R() - 0.5) * 0.05, true); }
      put(mergeGeo(items), MAT.vcb, 0, 0, 0, A); }
    { const items = []; const fence = (x0, x1, z) => { for (let x = x0; x <= x1; x += 0.9) items.push(bx(x, 0.5, z, 0.2, 1.0, 0.08, '#fff6ee')); items.push(bx((x0 + x1) / 2, 0.8, z, x1 - x0, 0.1, 0.08, '#fff6ee'), bx((x0 + x1) / 2, 0.3, z, x1 - x0, 0.1, 0.08, '#fff6ee')); };
      fence(-3.5, 15, -10.8); const fm = put(mergeGeo(items), MAT.vcb, 0, 0, 0, A, { cast: false }); fm.userData.ndSkip = true; }                                                                                      // fence: no ink pass (thin pickets alias into stripes)
    // Rolf's hut (centred, behind the cast): red boards, white trim, blue door at the left, warm window at the right, GRAVEDIGGER sign standing on the roof, a chalk board "GRAVES DUG: 0"
    const HZ = -4.8; put(tbox(4.6, 3.0, 2.8, 3), lam(P.tex(boardsTex('#e0583a', '#a03a28'), 1, 1)), 0, 1.5, HZ, A); gableRoof(A, 0, 3.0, HZ, 2.8, 4.6, 1.0, Math.PI / 2, false, '#e0583a');
    put(tbox(1.8, 0.08, 0.7, 1), col('#8a5a34'), -1.6, 2.15, HZ + 1.75, A, { cast: false }).rotation.x = 0.12; for (const sx of [-2.4, -0.9]) put(tbox(0.1, 2.15, 0.1, 1), col('#8a5a34'), sx, 1.07, HZ + 1.95, A, { cast: false });
    put(tbox(1.0, 1.9, 0.12, 1), col('#f4f1ea'), -1.6, 0.95, HZ + 1.42, A, { cast: false }); put(tbox(0.8, 1.75, 0.1, 1), col('#2a5da8'), -1.6, 0.9, HZ + 1.46, A, { cast: false });
    put(tbox(1.1, 0.9, 0.1, 1), glow('#ffd27a', 1.9), 1.6, 1.5, HZ + 1.44, A, { cast: false }); put(tbox(1.3, 1.1, 0.06, 1), col('#f4f1ea'), 1.6, 1.5, HZ + 1.42, A, { cast: false });
    { const [c, g] = cv(512, 192); g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 512, 192); g.fillStyle = '#25382f'; g.fillRect(14, 14, 484, 164); g.fillStyle = '#f4f1ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px Arial'; g.fillText('GRAVES DUG TODAY', 256, 56); g.font = '900 96px Arial Black, Arial'; g.fillText('0', 256, 130);
      put(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ map: P.tex(c, 1, 1) }), 0.0, 2.5, HZ + 1.43, A, { cast: false }); }
    A.userData.hang = new THREE.Group(); A.userData.hang.position.set(0, 3.45, HZ + 0.9); A.add(A.userData.hang); signPlane('GRAVEDIGGER', '#f4f1ea', '#241726', 2.7, 0.58, 0, 0.22, 0.12, A.userData.hang, 768, 160);
    put(tbox(0.1, 0.5, 0.1, 1), col('#3a3550'), -1.3, -0.1, 0, A.userData.hang); put(tbox(0.1, 0.5, 0.1, 1), col('#3a3550'), 1.3, -0.1, 0, A.userData.hang);
    for (let i = 0; i < 3; i++) put(tbox(0.07, 1.5, 0.05, 1), col('#8a5a34'), 2.5 + i * 0.12, 0.8, HZ + 1.47, A, { cast: false }).rotation.z = -0.12;   // spare shovels against the wall
    drifts(A, [[-1.2, -3.3, 1.6, 0.34, 0.7, 0.1], [1.5, -3.35, 1.4, 0.3, 0.6, -0.1], [-2.6, -1.0, 1.2, 0.35, 0.8, 0.3], [3.0, -1.3, 1.5, 0.4, 0.9, -0.2], [6.8, 0.5, 2.2, 0.5, 1.2], [-1.2, 2.2, 1.0, 0.3, 0.7], [13, -4, 3.2, 0.7, 1.6], [3, -9.5, 4.0, 0.8, 1.6]]);
    // the welcome sign for the last shot: LONGYEARBYEN / NORWAY on a tall board BEHIND the cemetery fence, posts behind the board, high enough to clear the hut roof
    { const sg = new THREE.Group(); sg.position.set(0, 0, -11.8); A.add(sg); A.userData.signG = sg; for (const x of [-3.8, 3.8]) put(tbox(0.3, 7.6, 0.3, 1), col('#3a3550'), x, 3.8, -0.4, sg);
      put(tbox(8.8, 4.6, 0.3, 2), col('#f4f1ea'), 0, 5.4, -0.05, sg); signPlane('LONGYEARBYEN', '#2a5da8', '#ffffff', 8.2, 2.3, 0, 6.3, 0.13, sg, 1024, 296); signPlane('NORWAY', '#d6453a', '#ffffff', 5.0, 1.3, 0, 4.2, 0.13, sg, 640, 160); }
    A.userData.sky = makePlane(A, false); A.userData.sky.scale.setScalar(1.6);
    A.userData.snow = flakes(A, 170, { x0: -12, x1: 12, y1: 8, z0: -22, z1: 9 }, 0.012); }

  // =========================== CABIN INTERIOR (x = 2000): camera inside the plane, in the aisle, looking across at the seats, windows and overhead bins ===========================
  { const A = L.cabin, RR = 2.3, CYI = 1.7;
    const shell = put(new THREE.CylinderGeometry(RR, RR, 20, 44, 1, true), col('#efe6d2', { side: THREE.DoubleSide }), 0, CYI, 0, A, { cast: false }); shell.rotation.z = Math.PI / 2; shell.userData.ndSkip = true;
    put(tbox(20, 0.12, 3.0, 2), col('#707792'), 0, -0.06, 0, A, { cast: false }); put(tbox(20, 0.03, 0.8, 2), col('#a8404a'), 0, 0.02, 0.35, A, { cast: false });                       // floor + aisle carpet
    const sky = (() => { const [c, g] = cv(128, 192); const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#6fa6ee'); gr.addColorStop(1, '#d8ecff'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192); for (const [x, y, r] of [[30, 120, 34], [78, 138, 40], [104, 108, 26]]) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.fill(); } return c; })();
    const seats = [], X0 = -7.2; for (let i = 0; i < 10; i++) { const x = X0 + 1.6 * i; seats.push(bx(x, 0.25, -1.0, 1.1, 0.5, 1.0, '#2a5da8'), bx(x - 0.5, 0.95, -1.0, 0.2, 1.3, 1.0, '#2a5da8'), bx(x - 0.5, 1.7, -1.0, 0.24, 0.3, 0.6, '#f6f7fc'), bx(x, 0.52, -1.52, 1.1, 0.06, 0.06, '#c9ccd8'));   // seat, tall backrest, white headrest
      put(new THREE.PlaneGeometry(0.62, 0.86), new THREE.MeshBasicMaterial({ map: P.tex(sky, 1, 1) }), x, 2.0, -2.26, A, { cast: false });                                                 // window with sky + cloud
      put(tbox(0.78, 1.02, 0.06, 1), col('#f2ead8'), x, 2.0, -2.3, A, { cast: false }); }
    put(mergeGeo(seats), MAT.vc, 0, 0, 0, A, { cast: false });
    put(tbox(20, 0.6, 0.85, 2), col('#e6dcc4'), 0, 3.15, -1.55, A, { cast: false });                                                                                            // overhead bin
    put(tbox(20, 0.05, 0.34, 1), glow('#fff4d8', 1.6), 0, 3.92, -0.5, A, { cast: false });                                                                                        // ceiling light strip
    for (let i = 0; i < 10; i++) put(tbox(0.4, 0.05, 0.22, 1), bas('#2a2f46'), X0 + 1.6 * i, 2.9, -1.1, A, { cast: false }); }                                                       // reading lights

  // =========================== GROUND (x = 1000): the permafrost cut-away ===========================
  { const A = L.ground, BW = 16, TOPH = 0.9;
    const cut = (kind, y0, y1, tile = 4) => { const h = y0 - y1; return put(tbox(BW, h, 6, tile), lam(P.tex(strat(kind), 1, 1)), 0, (y0 + y1) / 2, -3, A, { cast: false }); };
    cut('cap', 0, -TOPH); cut('soil', -TOPH, -2.0); cut('gravel', -2.0, -3.4); cut('ice', -3.4, -7.0); cut('deep', -7.0, -10);
    put(tbox(BW, 0.2, 14, 4), col('#34417a'), 0, -10.1, 2, A, { cast: false });
    // the FREEZER door (rounded, "FREEZER" label, snowflake, -18°C display, chrome handle) in the ice layer; hinge at the left edge, swings toward the camera; frosty lit interior behind it
    const [ic, ig] = cv(256, 320); { const gr = ig.createRadialGradient(128, 150, 20, 128, 160, 190); gr.addColorStop(0, '#f2fbff'); gr.addColorStop(1, '#7fb4e4'); ig.fillStyle = gr; ig.fillRect(0, 0, 256, 320); for (let s = 0; s < 3; s++) { ig.fillStyle = '#9fc4e8'; ig.fillRect(0, 70 + s * 90, 256, 14); } for (let i = 0; i < 110; i++) { ig.fillStyle = 'rgba(255,255,255,.8)'; ig.fillRect(R() * 256, R() * 320, 3, 3); } }
    put(new THREE.PlaneGeometry(2.5, 3.3), new THREE.MeshBasicMaterial({ map: P.tex(ic, 1, 1) }), 0, -5.2, 0.04, A, { cast: false });
    A.userData.door = new THREE.Group(); A.userData.door.position.set(-1.25, -5.2, 0.08); A.add(A.userData.door);
    put(tbox(2.5, 3.3, 0.2, 1), col('#dfe9f6'), 1.25, 0, 0.1, A.userData.door, { cast: false });
    { const t = new THREE.CanvasTexture(freezerDoor()); t.colorSpace = THREE.SRGBColorSpace; put(new THREE.PlaneGeometry(2.6, 3.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4 }), 1.25, 0, 0.215, A.userData.door, { cast: false }); }
    const [ac, ag] = cv(8, 128); { const gr = ag.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(120,255,190,0)'); gr.addColorStop(0.35, 'rgba(120,255,190,.9)'); gr.addColorStop(0.7, 'rgba(120,200,255,.55)'); gr.addColorStop(1, 'rgba(120,120,255,0)'); ag.fillStyle = gr; ag.fillRect(0, 0, 8, 128); }
    const auTex = new THREE.CanvasTexture(ac); A.userData.aurora = [];
    for (let k = 0; k < 3; k++) { const geo = new THREE.PlaneGeometry(70, 14, 40, 1), m = new THREE.Mesh(geo, ND(new THREE.MeshBasicMaterial({ map: auTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 - k * 0.1, side: THREE.DoubleSide }))); m.position.set(-8 + k * 9, 9 + k * 1.6, -26 - k * 6); m.renderOrder = -2; m.frustumCulled = false; m.userData.ndSkip = true; A.add(m); A.userData.aurora.push({ m, base: Float32Array.from(geo.attributes.position.array), geo, k }); }
    { const n = 140, items = []; for (let i = 0; i < n; i++) items.push(bx(-40 + R() * 80, 1 + R() * 26, -48, 0.12 + R() * 0.16, 0.12 + R() * 0.16, 0.01, '#ffffff')); const st = new THREE.Mesh(mergeGeo(items), MAT.vcb); st.userData.ndSkip = true; st.renderOrder = -3; st.frustumCulled = false; A.add(st); }
    A.userData.snow = flakes(A, 90, { x0: -8, x1: 8, y1: 9, z0: -2, z1: 6 }, 0.01); }

  // =========================== MAIN (x = 1500): a warm green churchyard ===========================
  { const A = L.main; { const [c, g] = cv(512, 512); g.fillStyle = '#7fb85a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { g.fillStyle = ['#5f9a3f', '#9ad06a', '#6aa84a', '#b6dc7a'][i % 4]; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(R() * 512, R() * 512, 5 + R() * 16, 3 + R() * 7, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
      const mat = lam(P.tex(c, 100, 100)); mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping; const gr = put(new THREE.PlaneGeometry(600, 600), mat, 0, 0, -120, A, { cast: false }); gr.rotation.x = -Math.PI / 2; gr.userData.nd = capNd; }
    const items = []; for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 40, z = -4 - R() * 22; items.push(bl(x, 0.14, z, 0.14, ['#f2c230', '#e8453c', '#ffffff', '#c06fe0', '#f07aa8'][i % 5], 0.8)); }
    { const leafTex = (() => { const [c, g] = cv(512, 512); g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const x = R() * 512, y = R() * 512, r = 4 + R() * 9, tone = R(); g.fillStyle = tone > 0.62 ? 'rgba(255,255,255,.55)' : tone > 0.25 ? 'rgba(150,150,150,.5)' : 'rgba(70,70,70,.55)'; g.beginPath(); g.ellipse(x, y, r, r * 0.55, R() * 3.14, 0, 7); g.fill(); } return c; })();
      const leaf = [], LG = new THREE.IcosahedronGeometry(1, 2), TR = new THREE.CylinderGeometry(0.22, 0.38, 2.6, 8); const greens = ['#3f8a3a', '#4f9a3f', '#5faa46', '#6fb84e'], lights = ['#8cc858', '#a4d868', '#b8e072'];
      for (let t = 0; t < 12; t++) { const sx = t % 2 ? 1 : -1, fx = [[-5.8, -9.5, 1.25], [6.6, -13, 1.1], [-12, -17, 1.0]][t], x = fx ? fx[0] : sx * (6 + R() * 22), z = fx ? fx[1] : -7 - R() * 40, s = fx ? fx[2] : 0.85 + R() * 0.7;
        leaf.push({ geo: TR, m: M4(x, 1.3 * s, z, 0, 0, 0, s, s, s), c: '#6a4a32' });
        for (let k = 0; k < 4; k++) { const a2 = k * 1.57 + R(), tl = 0.6; leaf.push({ geo: TR, m: M4(x + Math.cos(a2) * 0.7 * s, 3.1 * s, z + Math.sin(a2) * 0.7 * s, Math.sin(a2) * tl, 0, -Math.cos(a2) * tl, 0.4 * s, 0.9 * s, 0.4 * s), c: '#6a4a32' }); }
        for (let k = 0; k < 150; k++) { const u = R() * 6.28, v = Math.acos(2 * R() - 1), r = 0.35 + 0.65 * Math.cbrt(R()), px = x + Math.sin(v) * Math.cos(u) * 3.3 * s * r, py = 4.6 * s + Math.cos(v) * 2.5 * s * r, pz = z + Math.sin(v) * Math.sin(u) * 3.3 * s * r, lite = Math.cos(v) * 0.5 + Math.cos(u) * Math.sin(v) * 0.5 + R() * 0.4 > 0.35;
          leaf.push({ geo: LG, m: M4(px, py, pz, 0, 0, 0, (0.38 + R() * 0.4) * s, (0.32 + R() * 0.3) * s, (0.38 + R() * 0.4) * s), c: lite ? lights[(R() * 3) | 0] : greens[(R() * 4) | 0] }); } }
      { const lm = put(mergeGeo(leaf), lam(P.tex(leafTex, 3, 3), { vertexColors: true }), 0, 0, 0, A); lm.userData.ndSkip = true; } }
    items.push(bx(-6, 2.2, -18, 5, 4.4, 5, '#f4f1ea'), { geo: PRISM, m: M4(-6, 5.2, -18, -Math.PI / 2, 0, 0, 3.3, 5.6, 1.9), c: '#c8452f' }, bx(-6, 7.0, -20.2, 1.4, 3.6, 1.4, '#f4f1ea'), { geo: CONE, m: M4(-6, 9.6, -20.2, 0, 0, 0, 1.2, 2.2, 1.2), c: '#c8452f' }, bx(-6, 3.0, -15.46, 1.0, 1.9, 0.1, '#6a4a2a'));
    for (let i = 0; i < 6; i++) items.push(bx(-2 + i * 1.5, 0.35, -6.5, 0.3, 0.7, 0.3, '#a9a49a'));
    put(mergeGeo(items), MAT.vc, 0, 0, 0, A);
    for (const [x, r, c] of [[-60, 40, '#8fc08a'], [20, 55, '#7fb87a'], [90, 45, '#9acb8a']]) put(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), col(c), x, -6, -150, A, { cast: false });
    const sun = new THREE.Mesh(new THREE.CircleGeometry(7, 28), ND(glow('#fff1b0', 2.4))); sun.position.set(26, 22, -140); sun.userData.ndSkip = true; A.add(sun); }

  // ------------------------------------------------------------------ per-frame update ----------------------------------------------------------
  const HALO = { dusk: ['#ffbe80', 0.5], eerie: ['#c890e0', 0.7], gold: ['#ffe2a0', 1.0], blue: ['#7f98ff', 0.35] };
  return { update: (S, f = 0) => {
    const loc = S.loc || 'field', fld = loc === 'field';
    for (const [k, g] of Object.entries(L)) g.visible = fld ? (k === 'strip' || k === 'cem') : k === loc;
    if (fld) {
      { const [h, mo] = L.cem.userData.halo, hc = HALO[S.lightName] || HALO.dusk; h.material.color.set(hc[0]); h.material.opacity = hc[1]; mo.visible = S.lightName === 'blue'; }
      { const A = L.strip, pl = A.userData.plane, p = S.plane || { x: 1.2, y: 0, z: -7, yaw: -1.07 }; pl.position.set(p.x, p.y, p.z ?? -7); pl.rotation.set(0, p.yaw || 0, p.pitch || 0);
        pl.traverse((o) => { if (o.userData.prop) o.rotation.x = f * 0.9; if (o.userData.doorPanel) { const k = Math.max(0.04, 1 - (S.doorOpen || 0)); o.scale.y = k; o.position.y = 2.275 - 0.775 * k; } });
        A.userData.loader.visible = true; A.userData.loader.position.set(-1.76, 0, -2.42); A.userData.loader.rotation.y = 0.5; A.userData.stairs.visible = false; A.userData.lift.visible = false; A.userData.snow(f, 0.8); }
      { const A = L.cem, sp = S.skyPlane; A.userData.sky.visible = !!sp; if (sp) { A.userData.sky.position.set(sp.x, sp.y, sp.z); A.userData.sky.rotation.z = sp.pitch || 0; A.userData.sky.rotation.y = Math.PI; }
        { const k = clamp(S.sign ?? 0), g = A.userData.signG; g.scale.setScalar(Math.max(0.001, M.back(k))); g.visible = k > 0.001; }
        A.userData.hang.rotation.z = 0.03 * Math.sin(f * 0.045); A.userData.hang.rotation.x = 0.015 * Math.sin(f * 0.037); A.userData.snow(f, S.snow ?? 0.5); } }
    if (loc === 'ground') { const A = L.ground; A.userData.door.rotation.y = -(S.door || 0) * 1.9; A.userData.snow(f, 0.7);
      for (const { m, base, geo, k } of A.userData.aurora) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, 2 * Math.sin(x * 0.18 + f * 0.03 + k * 2)); p.setY(i, y + 0.9 * Math.sin(x * 0.12 + f * 0.022 + k)); } p.needsUpdate = true; } }
  } };
}
