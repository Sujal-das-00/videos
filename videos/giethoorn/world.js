// The 3D set for Giethoorn — HOUSE LOOK translated to an exterior (STYLE.md §4, reference: videos/airport-esim/world.js).
//   canal (x = 0): a water street with brick quays, thatched cottages with a boat at every front door, arched wooden footbridges, willows,
//                  a rental dock (hut, jetty, chalkboard, clock, flag), moored boats, lily pads; the canal vanishes into haze (opening onto depth).
//   bog   (x = 500): flat peat land with channels that can be cut (plugs sink), cottages that pop up on the islands and little bridges (worldAt: cut, build, bridges).
// Camera looks toward -z on the canal (screen-right = +x). Sun az/el MUST match LIGHTS in story.js. Everything additive: ndSkip + depthWrite false.
import * as P from '../../engine/paint.js';
import { M, clamp, ramp, lerp } from '../../engine/motion.js';
import { WH, QY, PATH_X0, PATH_X1, HOUSE_FRONT, DOCK_Z, BRIDGES, BR_HW, bridgeY, HOUSES_R, HOUSES_L, BOAT_LEN, BOAT_BEAM, MOOR_X } from './layout.js';
export function build({ THREE, scene, add, tbox, waterNd }) {
  const root = new THREE.Group(); scene.add(root);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const col = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const grp = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); root.add(g); return g; };
  const L = { canal: grp(0), bog: grp(500) };
  const put = (geo, mat, x, y, z, parent, o = {}) => add(geo, mat, x, y, z, parent, o);
  const cyl = (r0, r1, h, seg = 12) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const R = P.rng(77);
  const ND = (m) => { m.userData.ndSkip = true; return m; };
  const SUN = { az: -60, el: 38 };
  const rad = (d) => d * Math.PI / 180;
  const sd = [Math.cos(rad(SUN.el)) * Math.cos(rad(SUN.az)), Math.sin(rad(SUN.el)), Math.cos(rad(SUN.el)) * Math.sin(rad(SUN.az))];
  const toPlane = (x, y, z, Y) => { const s = (y - Y) / sd[1]; return [x - sd[0] * s, Y, z - sd[2] * s]; };
  const addMat = (c, o = 1) => ND(new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o, side: THREE.DoubleSide }));
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  // merge many small pieces into one mesh (items: { geo, m: Matrix4, c: colour|null })
  const mergeGeo = (items) => { const pos = [], nor = [], uv = [], cl = [], idx = []; let base = 0; const useC = items.some((i) => i.c);
    for (const it of items) { const g = it.geo.clone(); g.applyMatrix4(it.m); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = it.c ? new THREE.Color(it.c) : new THREE.Color('#ffffff');
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (useC) cl.push(c.r, c.g, c.b); }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + base); else for (let i = 0; i < p.count; i++) idx.push(i + base); base += p.count; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (useC) G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); G.setIndex(idx); return G; };
  const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.IcosahedronGeometry(1, 1), CONE = new THREE.ConeGeometry(1, 1, 7);
  const bx = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => ({ geo: BOX, m: M4(x, y, z, rx, ry, rz, w, h, d), c });
  const bl = (x, y, z, r, c, sy = 1) => ({ geo: SPH, m: M4(x, y, z, 0, 0, 0, r, r * sy, r), c });

  // ------------------------------------------------------------------ textures ----------------------------------------------------------
  const brickPath = () => { const [c, g] = cv(512, 512), pal = ['#b9573f', '#c8694e', '#d98a6a', '#a64a36', '#cf7a58']; g.fillStyle = '#e4d3b4'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 64, y = j * 64, h = (i + j) % 2 === 0;
      for (let k = 0; k < 2; k++) { g.fillStyle = pal[(R() * 5) | 0]; if (h) g.fillRect(x + 2, y + k * 32 + 2, 60, 28); else g.fillRect(x + k * 32 + 2, y + 2, 28, 60); } }
    g.fillStyle = 'rgba(40,24,16,.08)'; for (let i = 0; i < 140; i++) g.fillRect(R() * 512, R() * 512, 6 + R() * 18, 3 + R() * 10); return c; };
  const brickWall = (base = '#b4583c') => { const [c, g] = cv(512, 512); g.fillStyle = '#ddd0b2'; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 32; g.fillStyle = base; g.globalAlpha = 0.82 + R() * 0.18; g.fillRect(x + 2, y + 2, 60, 28); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 80; i++) g.fillRect(R() * 512, R() * 512, 10 + R() * 30, 4 + R() * 10); return c; };
  const plaster = (h, s, l) => { const [c, g] = cv(512, 512); g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${.03 + R() * .05})`; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 30, 4 + R() * 16, R() * 3, 0, 7); g.fill(); } return c; };
  const thatch = (base = '#c9a25a') => { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${R() > 0.5 ? '90,60,20' : '255,235,170'},${0.1 + R() * 0.18})`; g.lineWidth = 2 + R() * 4; g.beginPath(); const x = R() * 512; g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 16, 512); g.stroke(); }
    for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(70,45,15,.09)'; g.fillRect(0, y, 512, 6); } return c; };
  const grass = (a = '#7cab4c') => { const [c, g] = cv(512, 512); g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) { g.fillStyle = ['#5f8f3c', '#93c05a', '#6aa044', '#a8cd6a'][(R() * 4) | 0]; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(R() * 512, R() * 512, 5 + R() * 20, 3 + R() * 8, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; return c; };
  const peatTex = () => { const [c, g] = cv(512, 512); g.fillStyle = '#6b4a33'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { g.fillStyle = ['#4f3624', '#7e5a3e', '#5d4130', '#8a6646'][(R() * 4) | 0]; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(R() * 512, R() * 512, 6 + R() * 22, 3 + R() * 9, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; return c; };
  const planks = () => { const [c, g] = cv(512, 512); g.fillStyle = '#a8784a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#9b6c42' : '#b08052'; g.fillRect(0, i * 64, 512, 61); g.fillStyle = 'rgba(40,24,10,.3)'; g.fillRect(0, i * 64 + 61, 512, 3); } return c; };
  const winTex = (curtain) => { const [c, g] = cv(128, 128); g.fillStyle = '#3d5a78'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(8, 8, 40, 30); g.fillStyle = curtain; g.fillRect(0, 0, 30, 128); g.fillRect(98, 0, 30, 128); g.fillStyle = '#f4efe4'; g.fillRect(60, 0, 8, 128); g.fillRect(0, 58, 128, 8); return c; };
  const signTex = (txt, bg, fg, w = 512, h = 160) => { const [c, g] = cv(w, h); g.fillStyle = '#1d2b3a'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = fg; g.font = `900 ${Math.floor(h * 0.46)}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 40); return c; };
  const dotTex = (() => { const [c, g] = cv(32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const MAT = { brick: lam(P.tex(brickPath(), 1, 1)), brickTop: lam(P.tex(brickPath(), 2.2 / 2.4, 490 / 2.4)), plank: lam(P.tex(planks(), 1, 1)), grass: lam(P.tex(grass(), 1, 1)), grassB: lam(P.tex(grass('#6f9a47'), 1, 1)), peat: lam(P.tex(peatTex(), 1, 1)),
    thatch: lam(P.tex(thatch(), 1, 1), { side: THREE.DoubleSide }), thatchOld: lam(P.tex(thatch('#a99468'), 1, 1), { side: THREE.DoubleSide }), vc: col('#ffffff', { vertexColors: true }), white: col('#f6f0e2'), wood: col('#7a5434'), woodD: col('#4a3a2a'), cream: col('#d9cdb4') };
  const WALLS = [['#b4583c', 'brick'], ['#e8d9b0', 'plaster'], ['#c46a46', 'brick'], ['#efe6d0', 'plaster'], ['#d9a860', 'plaster'], ['#a64a36', 'brick']];
  const PLH = [38, 44, 34, 46, 40, 36];
  const WALLMAT = WALLS.map(([c, k], i) => k === 'brick' ? lam(P.tex(brickWall(c), 1.4, 1.2)) : lam(P.tex(plaster(PLH[i], 48, 82), 1.2, 1)));
  const DOORS = ['#2f7f5a', '#c0504a', '#2a5da8', '#d9a441', '#6a4a8a'], SHUT = ['#2f7f5a', '#2a5da8', '#c0504a', '#3a8a8f', '#d98a3a'], FLOW = ['#e8453c', '#f2c230', '#f07aa8', '#ffffff', '#b07ae0'];
  const WIN = ['#e8c8c0', '#c8d8e8', '#f0e0a8'].map((c) => lam(P.tex(winTex(c), 1, 1)));

  // ------------------------------------------------------------------ the canal ----------------------------------------------------------
  const A = L.canal, ZMIN = -450, ZMAX = 40, ZC = (ZMIN + ZMAX) / 2, ZL = ZMAX - ZMIN;
  // water: calm green-teal with soft glints (shader, fogged, no ink)
  const U = { t: { value: 0 }, deep: { value: new THREE.Color('#2b8c82') }, shal: { value: new THREE.Color('#7fd2b4') }, glint: { value: new THREE.Color('#ffffff') } };
  const seaMat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U }, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec2 p = vW.xz*vec2(.5,.22) + vec2(t*.03, -t*.05); float n = noise(p)*.6 + noise(p*2.3+7.)*.4;
        vec3 c = mix(deep, shal, .3 + .3*n + .1*smoothstep(1.5, 3.2, abs(vW.x)));
        float streak = smoothstep(.74, .8, noise(vW.xz*vec2(1.6,.55) + vec2(t*.2, -t*.35))); c = mix(c, glint, streak*.3);
        gl_FragColor = vec4(c,1.);
        #include <fog_fragment>
      }` });
  const capNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(.5,1.,.5,min(vD, 3.5)); }` });   // flat ground/water seen at a grazing angle: constant depth so the ink pass draws no lines across it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(WH * 2 + 1.2, ZL), seaMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, ZC); water.userData.nd = capNd; water.receiveShadow = false; A.add(water);
  // banks: brick path on each side (bold herringbone), coping stone along the edge, grass beyond, mooring posts
  for (const sx of [-1, 1]) {
    put(tbox(PATH_X1 - PATH_X0, QY + 0.4, ZL, 2.4), MAT.brick, sx * (PATH_X0 + PATH_X1) / 2, QY / 2 - 0.2, ZC, A, { cast: false });
    { const pt = put(new THREE.PlaneGeometry(PATH_X1 - PATH_X0 - 0.34, ZL), MAT.brickTop, sx * (PATH_X0 + 0.34 + (PATH_X1 - PATH_X0 - 0.34) / 2), QY + 0.012, ZC, A, { cast: false }); pt.rotation.x = -Math.PI / 2; pt.userData.nd = capNd; }
    put(tbox(0.34, 0.16, ZL, 2), MAT.cream, sx * (PATH_X0 + 0.17), QY + 0.02, ZC, A, { cast: false });                                   // coping stone the ink can follow
    put(tbox(0.16, 1.2, ZL, 2), col('#b9a98c'), sx * (PATH_X0 - 0.06), -0.1, ZC, A, { cast: false });                                       // stone quay wall (lit) below the waterline
    const gp = put(new THREE.PlaneGeometry(600, ZL + 200), MAT.grass, sx * (PATH_X1 + 300), QY - 0.004, ZC, A, { cast: false }); gp.userData.nd = capNd; gp.rotation.x = -Math.PI / 2; MAT.grass.map.repeat.set(150, 60); MAT.grass.map.wrapS = MAT.grass.map.wrapT = THREE.RepeatWrapping;
    for (let z = 12; z > -140; z -= 4.5) put(cyl(0.1, 0.12, 0.42, 8), MAT.woodD, sx * (PATH_X0 + 0.14), QY + 0.21, z + 1.3 * ((z * 7) % 3), A);
    for (let z = 12; z > -140; z -= 9) { put(tbox(0.12, 2.6, 0.12, 1), MAT.woodD, sx * (PATH_X0 + 0.34), QY + 1.3, z + 3, A, { cast: false }); put(new THREE.SphereGeometry(0.17, 10, 8), bas('#fff3c8'), sx * (PATH_X0 + 0.34), QY + 2.68, z + 3, A, { cast: false }); }   // lanterns
  }
  // the village sign + a "no cars" sign near the start of the walk (the hook's first view)
  put(tbox(0.12, 2.0, 0.12, 1), MAT.woodD, 4.3, QY + 1.0, 4.2, A); put(new THREE.PlaneGeometry(1.8, 0.55), bas('#ffffff', { map: P.tex(signTex('GIETHOORN', '#2a5da8', '#ffffff'), 1, 1), side: THREE.DoubleSide }), 4.3, QY + 1.72, 4.26, A, { cast: false });
  put(tbox(0.12, 2.0, 0.12, 1), MAT.woodD, 4.95, QY + 1.0, -5.4, A); { const sg2 = put(new THREE.PlaneGeometry(1.8, 0.55), bas('#ffffff', { map: P.tex(signTex('GIETHOORN', '#2a5da8', '#ffffff'), 1, 1), side: THREE.DoubleSide }), 4.88, QY + 1.8, -5.4, A, { cast: false }); sg2.rotation.y = -Math.PI / 2; }
  put(tbox(0.12, 1.6, 0.12, 1), MAT.woodD, 5.0, QY + 0.8, 3.4, A);
  { const [c, g] = cv(256, 256); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#d62b2b'; g.lineWidth = 22; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.fillStyle = '#241726'; g.fillRect(70, 118, 116, 36); g.fillRect(88, 92, 80, 30); g.beginPath(); g.arc(88, 158, 14, 0, 7); g.arc(168, 158, 14, 0, 7); g.fill(); g.strokeStyle = '#d62b2b'; g.lineWidth = 18; g.beginPath(); g.moveTo(48, 208); g.lineTo(208, 48); g.stroke();
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), bas('#ffffff', { map: P.tex(c, 1, 1) })); m.position.set(5.0, QY + 1.7, 3.47); A.add(m); }

  // ---- cottages: thatched, a gable toward the canal, painted door, shuttered windows, flower boxes, picket fence ----
  const roofGeo = (w, over, wh, rise, zf, zb) => { const xr = w / 2 + over, yp = wh + rise, y0 = wh - 0.12, g = new THREE.BufferGeometry(), V = [];
    V.push(xr, y0, zf, 0, yp, zf, 0, yp, zb, xr, y0, zb, -xr, y0, zf, 0, yp, zf, 0, yp, zb, -xr, y0, zb);
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); const lz = (zf - zb) / 1.8, ls = Math.hypot(xr, rise) / 1.8;
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1 * ls, 0, 1 * ls, lz, 0, lz, 0, 0, 1 * ls, 0, 1 * ls, lz, 0, lz], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); g.computeVertexNormals(); return g; };
  const gableGeo = (w, wh, rise) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, wh, 0, w / 2, wh, 0, 0, wh + rise, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.6], 2)); g.setIndex([0, 1, 2]); g.computeVertexNormals(); return g; };
  const house = (parent, side, z, i, sc = 1, x0 = HOUSE_FRONT) => {
    const g = new THREE.Group(); g.position.set(side * x0, QY, z); g.rotation.y = -side * Math.PI / 2; g.scale.setScalar(sc); parent.add(g);
    const w = 4.0 + (i % 3) * 0.5, d = 6.2, wh = 2.4, rise = 2.5, wi = (i * 3 + (side > 0 ? 0 : 2)) % WALLS.length, dc = DOORS[i % 5], sc2 = SHUT[(i + 2) % 5];
    put(tbox(w, wh, d, 2), WALLMAT[wi], 0, wh / 2, -d / 2, g);
    put(gableGeo(w, wh, rise * (w / 2) / (w / 2 + 0.4)), WALLMAT[wi], 0, 0, 0.0, g, { cast: false });
    put(roofGeo(w, 0.42, wh, rise, 0.6, -d - 0.35), i % 4 === 3 ? MAT.thatchOld : MAT.thatch, 0, 0, 0, g);
    put(tbox(0.55, 1.5, 0.55, 1), col('#a64a36'), w * 0.22, wh + rise * 0.78, -d * 0.62, g, { cast: false });
    put(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 14), col('#f6f0e2'), 0, wh + 0.9, 0.05, g, { cast: false }).rotation.x = Math.PI / 2;      // round loft hatch under the gable
    put(new THREE.CircleGeometry(0.2, 12), col('#3d5a78'), 0, wh + 0.9, 0.09, g, { cast: false });
    put(tbox(1.05, 1.95, 0.12, 1), MAT.white, 0, 0.975, 0.05, g, { cast: false }); put(tbox(0.82, 1.8, 0.1, 1), col(dc), 0, 0.9, 0.1, g, { cast: false }); put(tbox(1.5, 0.16, 0.7, 1), col('#a9a49a'), 0, 0.08, 0.4, g);   // door + step
    put(new THREE.SphereGeometry(0.05, 8, 6), col('#f2c230'), 0.28, 0.9, 0.17, g, { cast: false });
    for (const sx of [-1, 1]) { const wx = sx * (w * 0.5 - 0.95), wy = 1.45;
      put(tbox(1.0, 1.05, 0.1, 1), MAT.white, wx, wy, 0.05, g, { cast: false }); put(new THREE.PlaneGeometry(0.82, 0.88), WIN[(i + (sx > 0 ? 1 : 0)) % 3], wx, wy, 0.11, g, { cast: false });
      for (const s2 of [-1, 1]) put(tbox(0.34, 1.0, 0.06, 1), col(sc2), wx + s2 * 0.72, wy, 0.06, g, { cast: false });
      put(tbox(1.05, 0.2, 0.3, 1), MAT.wood, wx, 0.86, 0.2, g, { cast: false });
      const fl = []; for (let k = 0; k < 5; k++) fl.push(bl(wx - 0.4 + k * 0.2, 1.0, 0.22, 0.12, FLOW[(i + k) % 5], 0.8)); put(mergeGeo(fl), MAT.vc, 0, 0, 0, g, { cast: false }); }
    // front garden: picket fence along the path, low hedge, flower bed, a small tree (all merged)
    return g; };
  const front = (side, z, i) => { const g = house(A, side, z, i);
    // fence + hedge + flowers live in world space beside the path (merged, one draw call each)
    const fen = []; for (let k = 0; k < 11; k++) fen.push(bx(0, 0.42, z - 4.1 + k * 0.82, 0.06, 0.8, 0.13, '#f6f0e2')); fen.push(bx(0, 0.28, z, 0.05, 0.07, 8.4, '#f6f0e2'), bx(0, 0.6, z, 0.05, 0.07, 8.4, '#f6f0e2'));
    put(mergeGeo(fen), MAT.vc, side * (PATH_X1 + 0.12), QY, 0, A, { cast: false });
    const hed = [], fls = []; for (let k = 0; k < 6; k++) { hed.push(bl(0, 0.3, z - 3 + k * 1.15, 0.55, '#4f8a3c', 0.7)); }
    for (let k = 0; k < 9; k++) fls.push(bl(0, 0.46, z - 3.4 + k * 0.85 + ((k * 7) % 3) * 0.1, 0.16, FLOW[(i + k) % 5], 0.8));
    put(mergeGeo(hed), MAT.vc, side * (PATH_X1 + 0.7), QY, 0, A); put(mergeGeo(fls), MAT.vc, side * (PATH_X1 + 0.7), QY + 0.4, 0, A, { cast: false });
    return g; };
  HOUSES_R.forEach((z, i) => front(1, z, i)); HOUSES_L.forEach((z, i) => front(-1, z, i + 3));
  // thick roofs need a back drop of orchard trees + far tree line (merged, fogged)
  const willow = (x, z, s = 1) => { const t = [], gr = ['#5f9a46', '#78b455', '#4a8a3e', '#8cc062']; t.push({ geo: cyl(0.22, 0.34, 3.0, 8), m: M4(0, 1.5, 0, 0, 0, 0, s, s, s), c: '#5a3d28' });
    for (let k = 0; k < 6; k++) { const a = k * 1.05, r = 0.9 + (k % 2) * 0.5; t.push(bl(Math.cos(a) * r * s, (3.5 + (k % 3) * 0.5) * s, Math.sin(a) * r * s, (1.6 + (k % 2) * 0.4) * s, gr[k % 4], 0.8)); }
    for (let k = 0; k < 16; k++) { const a = k * 0.4, r = 1.9 * s; t.push({ geo: CONE, m: M4(Math.cos(a) * r, 2.2 * s, Math.sin(a) * r, Math.PI, 0, 0, 0.14 * s, 2.2 * s, 0.14 * s), c: gr[(k + 1) % 4] }); }
    const m = put(mergeGeo(t), MAT.vc, x, QY, z, A); return m; };
  const poplar = (x, z, h = 9) => { const m = put(mergeGeo([{ geo: cyl(0.2, 0.3, 2.4, 6), m: M4(0, 1.2, 0, 0, 0, 0, 1, 1, 1), c: '#5a3d28' }, bl(0, h * 0.55, 0, 1.15, '#4f8a3c', h * 0.42), bl(0, h * 0.4, 0, 1.4, '#5f9a46', h * 0.3)]), MAT.vc, x, QY, z, A); return m; };
  for (const [x, z, s] of [[7.6, 5.5, 0.75], [-7.6, 1.0, 0.8], [7.7, -4.5, 0.7], [-7.6, -8.0, 0.8], [7.6, -17.5, 0.8], [-7.6, -26.5, 0.75], [7.7, -35.5, 0.8], [-7.6, -44.5, 0.8], [7.6, -53.5, 0.75], [-7.6, -62.5, 0.8], [7.7, -80.5, 0.8], [-7.6, -89.5, 0.75]]) willow(x, z, s);
  for (let k = 0; k < 20; k++) for (const sx of [-1, 1]) poplar(sx * (22 + (k % 4) * 6 + R() * 6), -k * 9 + 8 + R() * 4, 8 + R() * 4);
  // far land: a windmill in the haze, rows of low houses
  const wm = new THREE.Group(); wm.position.set(-34, QY, -118); wm.scale.setScalar(1.1); A.add(wm); put(new THREE.CylinderGeometry(3.2, 4.6, 14, 10), col('#efe6d0'), 0, 7, 0, wm, { cast: false }); put(new THREE.ConeGeometry(4.0, 4.0, 10), col('#4a3a2a'), 0, 16, 0, wm, { cast: false });
  const blades = new THREE.Group(); blades.position.set(0, 13, 4.6); wm.add(blades); for (let k = 0; k < 4; k++) { const b = put(tbox(1.2, 11, 0.15, 1), col('#f4efe4'), 0, 0, 0, blades, { cast: false }); b.position.y = 5.5; b.rotation.z = 0; const pv = new THREE.Group(); blades.add(pv); pv.rotation.z = k * Math.PI / 2; pv.add(b); }
  for (let k = 0; k < 16; k++) for (const sx of [-1, 1]) put(tbox(6 + (k % 3), 4 + (k % 2), 5, 3), col(['#c8694e', '#e8d9b0', '#d9a860'][k % 3]), sx * (16 + (k % 5) * 4), QY + 2.2, -112 - k * 5, A, { cast: false });
  // ---- bridges: arched wooden footbridges (deck, arch beams, white rails), one merged mesh per material ----
  const bridge = (parent, z, sc = [1, 1, 1], dz = 0) => { const g = new THREE.Group(); g.position.set(0, 0, z); g.scale.set(...sc); parent.add(g);
    const deck = [], beam = [], rail = [], N = 14; for (let k = 0; k < N; k++) { const x0 = -BR_HW + (2 * BR_HW * k) / N, x1 = -BR_HW + (2 * BR_HW * (k + 1)) / N, y0 = bridgeY(x0), y1 = bridgeY(x1), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, len = Math.hypot(x1 - x0, y1 - y0) + 0.03, ang = Math.atan2(y1 - y0, x1 - x0);
      deck.push(bx(mx, my - 0.08, 0, len, 0.16, 2.0, null, 0, 0, ang)); for (const s of [-1, 1]) { beam.push(bx(mx, my - 0.34, s * 0.88, len, 0.3, 0.2, null, 0, 0, ang)); rail.push(bx(mx, my + 0.78, s * 0.94, len, 0.09, 0.09, null, 0, 0, ang)); rail.push(bx(mx, my + 0.4, s * 0.94, len, 0.06, 0.06, null, 0, 0, ang)); }
      if (k % 2 === 0) for (const s of [-1, 1]) rail.push(bx(x0, y0 + 0.4, s * 0.94, 0.1, 0.8, 0.1, null)); }
    put(mergeGeo(deck), MAT.plank, 0, 0, 0, g); put(mergeGeo(beam), col('#7a5a3a'), 0, 0, 0, g); put(mergeGeo(rail), MAT.white, 0, 0, 0, g, { cast: false }); return g; };
  const bridgeGroups = BRIDGES.map((z) => bridge(A, z));
  // ---- boats: whisper boats (electric, quiet) moored at every front door; the hero boat and tour boats are built the same way ----
  const hullCols = ['#f4f1e6', '#2f86d6', '#2f9f88', '#d9a441', '#c0504a', '#7a5ab0'];
  const hullShape = (L, B, sc = 1) => { const sh = new THREE.Shape(), h = B / 2 * sc, l = L / 2 * sc; sh.moveTo(0, l); sh.bezierCurveTo(h * 0.8, l - 0.5, h, l - 1.2, h, l - 1.9); sh.lineTo(h * 0.9, -l); sh.lineTo(-h * 0.9, -l); sh.lineTo(-h, l - 1.9); sh.bezierCurveTo(-h, l - 1.2, -h * 0.8, l - 0.5, 0, l); return sh; };
  const extr = (shape, depth, bev = 0.04) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };
  const HULL = extr(hullShape(BOAT_LEN, BOAT_BEAM), 0.5, 0.1), RIM = (() => { const sh = hullShape(BOAT_LEN, BOAT_BEAM, 1.0); sh.holes.push(new THREE.Path(hullShape(BOAT_LEN, BOAT_BEAM, 0.86).getPoints(12).reverse())); return extr(sh, 0.12, 0.02); })();
  const makeBoat = (c = '#f4f1e6', stripe = '#2f9f88', parent = A) => { const g = new THREE.Group(); parent.add(g);
    put(HULL, [col('#c9a26a'), col(c)], 0, -0.2, 0, g); put(RIM, [col(stripe), col(stripe)], 0, 0.4, 0, g, { cast: false });
    for (const z of [-0.95, 0.9]) put(tbox(BOAT_BEAM * 0.84, 0.1, 0.34, 1), MAT.wood, 0, 0.46, z, g, { cast: false });
    put(tbox(0.3, 0.34, 0.34, 1), col('#7d8590'), 0, 0.6, BOAT_LEN * 0.44, g, { cast: false }); const tiller = put(cyl(0.025, 0.025, 0.9, 6), col('#2a2a30'), 0, 0.66, BOAT_LEN * 0.3, g, { cast: false }); tiller.rotation.x = Math.PI / 2.4;
    return g; };
  const moored = [];
  HOUSES_R.forEach((z, i) => { const b = makeBoat(hullCols[i % 6], hullCols[(i + 2) % 6]); b.position.set(MOOR_X, 0.06, z + 0.5); moored.push(b);
    put(tbox(1.5, 0.1, 1.2, 1), MAT.plank, PATH_X0 - 0.75, QY - 0.05, z, A, { cast: false });                                                  // little jetty at the door
    for (const dz of [-0.5, 0.5]) put(cyl(0.06, 0.06, 1.0, 6), MAT.woodD, PATH_X0 - 1.45, QY - 0.2, z + dz, A, { cast: false });
    for (let s = 0; s < 3; s++) put(tbox(0.55, 0.16, 1.1, 1), MAT.cream, PATH_X0 + 0.28, QY - 0.1 - s * 0.14, z, A, { cast: false });
    put(tbox(0.08, 1.6, 0.08, 1), MAT.woodD, PATH_X0 + 0.12, QY + 0.8, z + 0.85, A, { cast: false }); put(new THREE.PlaneGeometry(0.5, 0.5), bas('#ffffff', { map: P.tex(signTex('P', '#1f5fb8', '#ffffff', 128, 128), 1, 1), side: THREE.DoubleSide }), PATH_X0 + 0.12, QY + 1.55, z + 0.9, A, { cast: false }); });
  HOUSES_L.forEach((z, i) => { const b = makeBoat(hullCols[(i + 3) % 6], hullCols[(i + 5) % 6]); b.position.set(-MOOR_X, 0.06, z + 0.5); moored.push(b);
    put(tbox(1.5, 0.1, 1.2, 1), MAT.plank, -PATH_X0 + 0.75, QY - 0.05, z, A, { cast: false }); for (const dz of [-0.5, 0.5]) put(cyl(0.06, 0.06, 1.0, 6), MAT.woodD, -PATH_X0 + 1.45, QY - 0.2, z + dz, A, { cast: false });
    for (let s = 0; s < 3; s++) put(tbox(0.55, 0.16, 1.1, 1), MAT.cream, -PATH_X0 - 0.28, QY - 0.1 - s * 0.14, z, A, { cast: false });
    put(tbox(0.08, 1.6, 0.08, 1), MAT.woodD, -PATH_X0 - 0.12, QY + 0.8, z + 0.85, A, { cast: false }); put(new THREE.PlaneGeometry(0.5, 0.5), bas('#ffffff', { map: P.tex(signTex('P', '#1f5fb8', '#ffffff', 128, 128), 1, 1), side: THREE.DoubleSide }), -PATH_X0 - 0.12, QY + 1.55, z + 0.9, A, { cast: false }); });
  const hero = makeBoat('#f4f1e6', '#2f9f88'), tour = [0, 1, 2, 3, 4].map((k) => makeBoat(hullCols[(k + 1) % 6], '#ffffff'));
  // V-shaped wake of the hero boat (additive, trails behind: +z local)
  const wake = new THREE.Group(); hero.add(wake); const wakeMats = [];
  for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([s * 0.6, 0.12, -1.0, s * 0.8, 0.12, -1.0, s * 3.4, 0.12, 6.0, s * 2.7, 0.12, 6.0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = addMat('#eaffff', 0.55); wakeMats.push(m); const me = new THREE.Mesh(g, m); me.userData.ndSkip = true; me.renderOrder = 2; me.frustumCulled = false; wake.add(me); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.7, 0.12, 1.6, 0.7, 0.12, 1.6, 1.1, 0.12, 5.5, -1.1, 0.12, 5.5], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = addMat('#c8f4f0', 0.3); wakeMats.push(m); const me = new THREE.Mesh(g, m); me.userData.ndSkip = true; me.renderOrder = 2; me.frustumCulled = false; wake.add(me); }
  // ---- the rental dock (right bank, z = DOCK_Z): jetty, hut with striped awning + clock, chalkboard A-frame, flag with goat horns ----
  const dk = A, dz = DOCK_Z, jetty = put(tbox(1.15, 0.12, 2.1, 1), MAT.plank, PATH_X0 - 0.57, QY - 0.06, dz, dk); for (const [x, z] of [[-1.2, -0.95], [-1.2, 0.95], [0.0, -0.95]]) put(cyl(0.07, 0.07, 1.1, 6), MAT.woodD, PATH_X0 - 0.55 + x * 0.45, QY - 0.2, dz + z, dk);
  const hx = 7.3, hut = new THREE.Group(); hut.position.set(hx, QY, dz); dk.add(hut);
  put(tbox(3.2, 2.5, 3.0, 1.5), col('#3f7a8a'), 0, 1.25, 0, hut); put(tbox(3.6, 0.2, 3.4, 1), col('#7a4a2a'), 0, 2.6, 0, hut); put(roofGeo(3.2, 0.5, 2.55, 1.2, 1.8, -1.8), MAT.thatch, 0, 0, 0, hut);
  const hutFront = -1.62; put(tbox(0.12, 1.5, 1.0, 1), MAT.white, hutFront, 1.0, 0, hut, { cast: false });
  const aw = [], stripes = ['#d94a3c', '#f6f0e2']; for (let k = 0; k < 8; k++) aw.push(bx(hutFront - 0.42, 0, -1.4 + k * 0.4, 0.8, 0.06, 0.4, stripes[k % 2], 0, 0, 0.32)); put(mergeGeo(aw), MAT.vc, 0, 1.62, 0, hut, { cast: false });
  
  put(new THREE.PlaneGeometry(1.5, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(signTex('BOATS', '#f2c230', '#241726'), 1, 1), side: THREE.DoubleSide }), hutFront - 0.1, 2.12, -0.55, hut, { cast: false }).rotation.y = -Math.PI / 2;
  const ck = cv(256, 256), ckTex = new THREE.CanvasTexture(ck[0]); ckTex.colorSpace = THREE.SRGBColorSpace;
  const drawClock = (min) => { const g = ck[1], m = min * 6, h = (10 * 60 + min) / 2; g.clearRect(0, 0, 256, 256); g.fillStyle = '#2a2a3a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
    g.strokeStyle = '#2a2a3a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); g.stroke(); }
    const hand = (deg, len, w) => { const a = deg * Math.PI / 180; g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); }; hand(h, 56, 10); hand(m, 84, 7); g.fillStyle = '#d94a3c'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); ckTex.needsUpdate = true; };
  drawClock(45); const clk = put(new THREE.CircleGeometry(0.42, 28), new THREE.MeshBasicMaterial({ map: ckTex, transparent: true }), hutFront - 0.11, 2.12, 1.0, hut, { cast: false }); clk.rotation.y = -Math.PI / 2;
  // chalkboard A-frame on the path
  const bd = cv(384, 512), bdTex = new THREE.CanvasTexture(bd[0]); bdTex.colorSpace = THREE.SRGBColorSpace;
  const drawBoard = (n) => { const g = bd[1]; g.fillStyle = '#2d3b36'; g.fillRect(0, 0, 384, 512); g.strokeStyle = '#8a5a34'; g.lineWidth = 18; g.strokeRect(9, 9, 366, 494); g.fillStyle = '#f6f0e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px Arial Black, Arial'; g.fillText('BOATS', 192, 70);
    const row = (y, a, b, on) => { if (!on) return; g.font = '900 40px Arial Black, Arial'; g.fillStyle = '#ffe066'; g.fillText(a, 192, y); g.font = '800 32px Arial'; g.fillStyle = '#f6f0e2'; g.fillText(b, 192, y + 46); };
    row(160, 'TRAIN →', 'STEENWIJK', n >= 1); row(290, 'BUS 70 →', 'GIETHOORN', n >= 2); if (n >= 3) { g.font = '900 54px Arial Black, Arial'; g.fillStyle = '#7fe0c0'; g.fillText('BEFORE 11!', 192, 440); } bdTex.needsUpdate = true; };
  drawBoard(0); const board = new THREE.Group(); board.position.set(4.7, QY, dz + 1.3); board.rotation.y = -0.55; dk.add(board);
  put(new THREE.PlaneGeometry(0.9, 1.2), new THREE.MeshBasicMaterial({ map: bdTex, side: THREE.DoubleSide }), 0, 0.9, 0.05, board, { cast: false }); put(tbox(1.0, 1.3, 0.08, 1), MAT.wood, 0, 0.85, 0, board);
  // flag pole at the jetty: a banner with two goat horns, waving
  const pole = put(cyl(0.05, 0.06, 5.2, 8), MAT.white, 2.2, QY + 2.6, dz - 1.1, dk), flagC = cv(256, 160);
  { const g = flagC[1]; g.fillStyle = '#1f5fb8'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 142, 256, 18); g.strokeStyle = '#f6f0e2'; g.lineWidth = 16; g.lineCap = 'round';
    for (const s of [-1, 1]) { let px = 128 + s * 16, py = 124; for (let k = 1; k <= 24; k++) { const t = k / 24, u = 1 - t, x = u * u * u * (128 + s * 16) + 3 * u * u * t * (128 + s * 96) + 3 * u * t * t * (128 + s * 84) + t * t * t * (128 + s * 40), y = u * u * u * 124 + 3 * u * u * t * 110 + 3 * u * t * t * 40 + t * t * t * 22; g.lineWidth = 26 * (1 - t) + 5; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; }
      g.strokeStyle = '#b99a62'; g.lineWidth = 4; for (let k = 1; k <= 4; k++) { const x = 128 + s * (24 + k * 15), y = 112 - k * 17; g.beginPath(); g.moveTo(x - 7, y + 4); g.lineTo(x + 7, y - 4); g.stroke(); } g.strokeStyle = '#f6f0e2'; } }
  const flagTex = new THREE.CanvasTexture(flagC[0]); flagTex.colorSpace = THREE.SRGBColorSpace; const flagGeo = new THREE.PlaneGeometry(1.7, 1.05, 12, 4), flagBase = Float32Array.from(flagGeo.attributes.position.array);
  const flag = put(flagGeo, new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide }), 2.2 + 0.9, QY + 4.55, dz - 1.1, dk, { cast: false });
  // lily pads + duckweed on the quiet water, ripple rings by the moored boats
  const lil = []; for (let k = 0; k < 90; k++) { const z = 12 - k * 1.6 - R() * 2, x = (R() > 0.5 ? 1 : -1) * (1.5 + R() * 1.2); lil.push({ geo: new THREE.CircleGeometry(0.18 + R() * 0.16, 10), m: M4(x, 0.03, z, -Math.PI / 2, 0, 0), c: ['#3f8a46', '#4f9a52', '#5aa45a'][k % 3] }); }
  const lp = put(mergeGeo(lil), MAT.vc, 0, 0, 0, A, { cast: false }); lp.userData.nd = capNd;
  const rings = []; for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.46, 24), addMat('#ffffff', 0.35)); m.rotation.x = -Math.PI / 2; m.userData.ndSkip = true; m.renderOrder = 2; m.frustumCulled = false; A.add(m); rings.push(m); }

  // ---- light through the trees: dappled pools on path + water (projected along the sun), faint shafts, drifting pollen ----
  const POOLS = [[4.3, -6.4, 2.6, 2.2, QY], [4.2, 3.0, 2.4, 2.0, QY], [-4.4, -20, 2.2, 2.0, QY], [4.4, -34, 2.4, 2.0, QY], [-4.3, -48, 2.2, 2.0, QY], [4.3, -60, 2.4, 2.0, QY], [-4.3, -8, 2.2, 2.0, QY], [4.3, -16, 2.2, 2.0, QY], [-4.3, -30, 2.2, 2.0, QY]];
  const pg = [], pi = [], sg = [], si = []; POOLS.forEach(([cx, cz, w, d, Y], k) => { const H = 8, s = (H - Y) / sd[1], gx = cx + sd[0] * s, gz = cz + sd[2] * s;
    const top = [[gx - w / 2, H, gz - d / 2], [gx + w / 2, H, gz - d / 2], [gx + w / 2, H, gz + d / 2], [gx - w / 2, H, gz + d / 2]], bot = top.map(([a, b, c]) => toPlane(a, b, c, Y + 0.012));
    const b0 = pg.length / 3; bot.forEach((p) => pg.push(...p)); pi.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
    for (let e = 0; e < 4; e++) { const a = top[e], b = top[(e + 1) % 4], fa = bot[e], fb = bot[(e + 1) % 4], s0 = sg.length / 3; sg.push(...a, ...b, ...fb, ...fa); si.push(s0, s0 + 1, s0 + 2, s0, s0 + 2, s0 + 3); } });
  const mk = (pos, idx, mat, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.userData.ndSkip = true; m.renderOrder = order; m.frustumCulled = false; A.add(m); return m; };
  mk(pg, pi, addMat('#ffcf8a', 0.34), 1);
  const NM = 150, mg = new THREE.BufferGeometry(), mp = new Float32Array(NM * 24), seeds = Array.from({ length: NM }, () => [R(), R(), R(), R()]);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: NM * 2 }, () => [0, 0, 1, 0, 1, 1, 0, 1]).flat(), 2));
  mg.setIndex(Array.from({ length: NM * 2 }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat());
  const moteMat = addMat('#fff0c8', 0.6); moteMat.map = dotTex; const motes = new THREE.Mesh(mg, moteMat); motes.userData.ndSkip = true; motes.renderOrder = 1; motes.frustumCulled = false; A.add(motes);
  const moveMotes = (f) => { for (let i = 0; i < NM; i++) { const [a, b, c, d] = seeds[i], x = (a - 0.5) * 9 + 0.5 * Math.sin(f * 0.012 + d * 20), z = 10 - b * 112 + 0.4 * Math.cos(f * 0.01 + d * 13), y = 0.8 + c * 3.4 + 0.25 * Math.sin(f * 0.02 + d * 9), r = 0.014 + 0.014 * d, o = i * 24;
      mp.set([x - r, y - r, z, x + r, y - r, z, x + r, y + r, z, x - r, y + r, z, x, y - r, z - r, x, y - r, z + r, x, y + r, z + r, x, y + r, z - r], o); } mg.attributes.position.needsUpdate = true; };

  { let ci = 0; for (const c of scene.children) if (c.isMesh && c.renderOrder === -1 && c.userData.ndSkip && c.geometry.type === 'PlaneGeometry') { if (ci++ % 4) c.visible = false; } }
  // ------------------------------------------------------------------ the bog (x = 500): peat land, channels (plugs sink), houses and bridges pop up --------------------------------
  const B = L.bog, WL = 0.15, TOP = 0.42;
  let bogMud = null; const bogW = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), seaMat); bogW.rotation.x = -Math.PI / 2; bogW.position.set(0, WL, -3); bogW.userData.nd = capNd; B.add(bogW);
  MAT.far = lam(P.tex(grass('#8a8f4a'), 120, 120)); { const fg = put(new THREE.PlaneGeometry(3000, 3000), MAT.far, 0, WL - 0.02, -3, B, { cast: false }); fg.rotation.x = -Math.PI / 2; fg.userData.ndSkip = true; }
  { const ring = []; for (let k = 0; k < 90; k++) { const a = k / 90 * Math.PI * 2 + R() * 0.05, r = 62 + R() * 40, h = 5 + R() * 7; ring.push(bl(Math.cos(a) * r, h * 0.5, -3 + Math.sin(a) * r, 2.2 + R() * 1.6, ['#5f8a3c', '#6f9a46', '#527a36'][k % 3], h / 3.4)); } put(mergeGeo(ring), MAT.vc, 0, 0, 0, B, { cast: false }); }
  const bogG = new THREE.Group(); bogG.visible = false;
  const CH = { V1: -3, V2: 3 }, CHW = 2.3, ZH = -4, XE = 11, ZE0 = -16, ZE1 = 10;
  const plotX = [[-XE, CH.V1 - CHW / 2], [CH.V1 + CHW / 2, CH.V2 - CHW / 2], [CH.V2 + CHW / 2, XE]], plotZ = [[ZE0, ZH - CHW / 2], [ZH + CHW / 2, ZE1]], plotM = [];
  for (const [a, b] of plotX) for (const [c, d] of plotZ) { const m = put(tbox(b - a, TOP + 0.3, d - c, 3), MAT.peat, (a + b) / 2, (TOP - 0.3) / 2, (c + d) / 2, B); plotM.push(m); }
  { const mud = new THREE.Mesh(new THREE.CircleGeometry(1.15, 20), bas('#3d2a1a')); mud.rotation.x = -Math.PI / 2; mud.position.set(0, TOP + 0.012, 3.0); mud.scale.set(1.2, 1, 0.8); mud.rotation.z = 0; B.add(mud); bogMud = mud; }
  const plugs = []; const addPlug = (x, z, w, d, order) => { const m = put(tbox(w, TOP + 0.3, d, 3), MAT.peat, x, (TOP - 0.3) / 2, z, B, { cast: false }); plugs.push({ m, order, h: TOP + 0.3, y0: (TOP - 0.3) / 2 }); };
  for (const cx of [CH.V1, CH.V2]) for (let j = 0; j < 8; j++) { const z0 = ZE0 + j * ((ZE1 - ZE0) / 8) + 0.01, z1 = z0 + (ZE1 - ZE0) / 8 - 0.02; if (z0 + 1 > ZH - CHW / 2 && z1 - 1 < ZH + CHW / 2) { addPlug(cx, (z0 + z1) / 2, CHW, z1 - z0, j / 8 * 0.7 + (cx > 0 ? 0.12 : 0)); } else addPlug(cx, (z0 + z1) / 2, CHW, z1 - z0, j / 8 * 0.7 + (cx > 0 ? 0.12 : 0)); }
  for (let j = 0; j < 6; j++) { const x0 = -XE + j * (2 * XE / 6) + 0.01, x1 = x0 + 2 * XE / 6 - 0.02; addPlug((x0 + x1) / 2, ZH, x1 - x0, CHW, 0.3 + j / 6 * 0.5); }
  const bogHouses = [[-8.0, 7.4], [0, -10.2], [7, -10.2], [7, 5.5], [-8.0, -10.2]].map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, TOP, z); B.add(g); const h = house(g, 1, 0, i + 1, 0.55, 0); h.rotation.y = (i % 2 ? 1 : -1) * 0.3 + Math.PI / 2 * 0; g.userData.i = i; return g; });
  const bogBridges = [[CH.V1, 1.5], [CH.V2, -10.2], [CH.V1, -10.2]].map(([x, z]) => { const g = bridge(B, z, [0.3, 0.32, 0.4]); g.position.set(x, TOP - 0.5 * 0.32, z); return g; });

  // ------------------------------------------------------------------ per-frame update ----------------------------------------------------------
  let boardN = -1, clockN = -1;
  return { update: (S, f = 0) => {
    for (const [k, g] of Object.entries(L)) g.visible = k === (S.loc || 'canal');
    U.t.value = f / 30;
    if ((S.loc || 'canal') === 'bog') {
      const cut = S.cut || 0; plugs.forEach((p) => { const k = M.smooth(ramp(cut, p.order * 0.75, p.order * 0.75 + 0.3)); p.m.scale.y = Math.max(0.001, 1 - k * 0.9); p.m.position.y = p.y0 - (p.h * (1 - Math.max(0.001, 1 - k * 0.9))) / 2; });
      bogHouses.forEach((g, i) => { const k = M.back(ramp(S.build || 0, i * 0.15, i * 0.15 + 0.3)); g.scale.setScalar(Math.max(0.001, k)); });
      bogBridges.forEach((g, i) => { const k = M.back(ramp(S.bridges || 0, i * 0.2, i * 0.2 + 0.4)); const sy = Math.max(0.001, 0.32 * k); g.scale.y = sy; g.position.y = TOP - 0.5 * sy; });
      MAT.peat.color.set('#ffffff').lerp(new THREE.Color('#8fbf6a'), clamp(S.grass || 0)); if (bogMud) bogMud.visible = !!S.mudOn; return; }
    moored.forEach((b, i) => { b.position.y = 0.06 + 0.035 * Math.sin(f * 0.07 + i * 1.7); b.rotation.z = 0.025 * Math.sin(f * 0.05 + i); b.rotation.x = 0.015 * Math.sin(f * 0.043 + i * 2); });
    const hb = S.boat; hero.visible = !!hb; if (hb) { hero.position.set(hb.x, 0.06 + 0.04 * Math.sin(f * 0.11) + (hb.bob || 0), hb.z); hero.rotation.set(0.02 * Math.sin(f * 0.09), hb.yaw || 0, (hb.roll || 0) + 0.03 * Math.sin(f * 0.13)); const sp = clamp((hb.speed || 0) / 0.09); wakeMats.forEach((m, k) => { m.opacity = (k < 2 ? 0.55 : 0.3) * sp; }); }
    tour.forEach((t, i) => { const tb = S.tour && S.tour[i]; t.visible = !!tb; if (tb) { t.position.set(tb.x, 0.06 + 0.035 * Math.sin(f * 0.09 + i), tb.z); t.rotation.set(0, tb.yaw || 0, 0.03 * Math.sin(f * 0.1 + i)); } });
    flag.rotation.y = 0.08 * Math.sin(f * 0.05); { const p = flagGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = flagBase[i * 3], u = (x + 0.85) / 1.7; p.setZ(i, 0.16 * u * Math.sin(f * 0.16 - x * 3.2)); p.setX(i, x + 0.04 * u * Math.sin(f * 0.16 - x * 3.2 + 1)); } p.needsUpdate = true; flagGeo.computeVertexNormals(); }
    blades.rotation.z = -f * 0.012;
    const bn = Math.round(S.board || 0); if (bn !== boardN) { boardN = bn; drawBoard(bn); }
    const cm = Math.round(S.clock ?? 45); if (cm !== clockN) { clockN = cm; drawClock(cm); }
    rings.forEach((m, i) => { const ph = ((f + i * 19) % 90) / 90, bi = Math.min(moored.length - 1, [0, 1, 2, 3, 4, 5, 6, 7][i]), b = moored[bi]; m.position.set(b.position.x, 0.04, b.position.z); m.scale.setScalar(1 + ph * 2.2); m.material.opacity = 0.35 * (1 - ph); });
    moveMotes(f); } };
}
