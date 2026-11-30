// Blue Grotto set: a sunny Capri cove (sea, limestone cliffs, pastel town, pier, rowboats), the tiny cave mouth, and the glowing cave inside.
// Axes: the cove camera looks toward -z; the cliff wall is at z = -34 with the cave mouth at x = 0; the cave chamber lies behind it (z -40..-82).
import * as P from '../../engine/paint.js';
export function build({ THREE, T, M, scene, add, tbox, toon, texM, waterNd }) {
  const world = new THREE.Group(); scene.add(world);
  const R = P.rng(21);
  const U = { t: { value: 0 }, deep: { value: new THREE.Color('#16a0c8') }, shal: { value: new THREE.Color('#6fdce6') }, glint: { value: new THREE.Color('#ffffff') }, amp: { value: 1 } };
  // ---- sea ----
  const seaMat = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U }, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float t, amp; uniform vec3 deep, shal, glint; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec2 p = vW.xz*vec2(.22,.22) + vec2(t*.08, -t*.12*amp);
        float n = noise(p)*.6 + noise(p*2.1+7.)*.4; float near = smoothstep(60., 0., length(vW.xz-vec2(0.,-20.)));
        vec3 c = mix(deep, shal, .25 + .5*n + .35*near);
        float streak = smoothstep(.70, .76, noise(vW.xz*vec2(.7,.5)*(1.+amp*.3) + vec2(t*.3*amp, -t*.5*amp)));
        c = mix(c, glint, streak*(.55+.25*amp));
        gl_FragColor = vec4(c,1.);
        #include <fog_fragment>
      }`,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), seaMat); sea.rotation.x = -Math.PI / 2; sea.userData.nd = waterNd; sea.receiveShadow = false; world.add(sea);
  // ---- rock ----
  const ROCKS = ['#d6c3a0', '#c2ad86', '#e2d3b2', '#b39e78'].map((c) => toon({ color: c }));
  const crag = (x, y, z, sx, sy, sz, i = 0, parent = world) => { const m = add(new THREE.IcosahedronGeometry(1, 1), ROCKS[i % ROCKS.length], x, y, z, parent); m.scale.set(sx, sy, sz); m.rotation.set(R() * 0.5, R() * 6, R() * 0.4); return m; };
  // solid cliff wall with the cave mouth at x = 0 (opening 2.4 m wide, 1.1 m above the water), faceted crags in front for texture
  const WALL = toon({ color: '#c9b48c' });
  add(tbox(90, 34, 10, 6), WALL, -46.2, 17, -34, world); add(tbox(90, 34, 10, 6), WALL, 46.2, 17, -34, world); add(tbox(2.4, 34, 10, 6), WALL, 0, 18.1, -34, world);
  for (let x = -90; x <= 90; x += 7) { if (Math.abs(x) < 4) continue; const h = 8 + R() * 14; crag(x + R() * 3, h * 0.5, -29.5 + R() * 2.5, 4 + R() * 3, h, 3 + R() * 2, (x / 7) | 0); }
  for (let i = 0; i < 12; i++) crag(-70 + i * 12 + R() * 4, 20 + R() * 8, -44 - R() * 8, 9, 16 + R() * 8, 9, i);   // taller background cliffs
  // Capri hill with pastel houses (left)
  const hill = add(new THREE.SphereGeometry(48, 24, 14), toon({ color: '#8dbb6a' }), -92, -14, -70, world, { cast: false }); hill.scale.set(1.3, 0.8, 1);
  const PAST = ['#f4e3c1', '#f2b8a0', '#f7d68a', '#bfe0d4', '#e9c9e0'].map((c) => toon({ color: c }));
  for (let i = 0; i < 26; i++) { const a = R() * 2.4 - 1.2, r = 20 + R() * 28, hx = -92 + Math.sin(a) * r * 1.2, hy = 20 + Math.cos(a) * r * 0.5 - 8, w = 3 + R() * 3; add(tbox(w, 3 + R() * 2, w, 3), PAST[i % 5], hx, hy, -62 + R() * 12, world); }
  // far island + sky haze are handled by fog; a distant headland:
  add(new THREE.SphereGeometry(60, 20, 10), toon({ color: '#9fbfd6' }), 110, -10, -240, world, { cast: false }).scale.set(2.2, 0.7, 1);
  // ---- pier + sign (cove, right) ----
  const pier = new THREE.Group(); pier.position.set(9, 0, 1); world.add(pier);
  add(tbox(4.5, 0.25, 16, 1.5), M.plank, 0, 0.35, 0, pier);
  for (let z = -7; z <= 7; z += 3.5) for (const x of [-2, 2]) add(new THREE.CylinderGeometry(0.16, 0.18, 1.8, 8), M.beam, x, -0.2, z, pier);
  const signMat = new THREE.MeshBasicMaterial({ map: P.tex(P.paperSign('BLUE GROTTO', '#1d6fb8', '#ffffff')), side: THREE.DoubleSide });
  const sign = add(new THREE.PlaneGeometry(3.2, 1.6), signMat, 0, 3.0, -6.5, pier, { cast: false }); add(tbox(0.12, 2.6, 0.12, 1), M.beam, -1.2, 1.5, -6.5, pier); add(tbox(0.12, 2.6, 0.12, 1), M.beam, 1.2, 1.5, -6.5, pier);
  // ---- rowboats ----
  const WHITE = toon({ color: '#f4f1e6' }), BLUE = toon({ color: '#2f86d6' }), WOOD = toon({ color: '#b98a54' }), OAR = toon({ color: '#8a5a34' });
  const makeBoat = (len = 3.6) => {
    const g = new THREE.Group();
    const hull = add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), WHITE, 0, 0.5, 0, g); hull.scale.set(len / 2, 0.5, 0.95);   // bowl below the rim at y = 0.5
    const inner = add(new THREE.SphereGeometry(0.95, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), WOOD, 0, 0.51, 0, g, { cast: false }); inner.scale.set(len / 2 * 0.95, 0.46, 0.9); inner.material = WOOD.clone(); inner.material.side = THREE.BackSide;
    add(tbox(len * 0.9, 0.08, 0.1, 1), BLUE, 0, 0.5, 0.0, g, { cast: false });
    for (const x of [-0.9, 0.2, 1.1]) add(tbox(0.14, 0.06, 1.5, 1), WOOD, x, 0.3, 0, g);
    for (const s of [-1, 1]) { const o = add(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), OAR, 0.2, 0.7, s * 1.15, g); o.rotation.x = s * 1.2; add(tbox(0.16, 0.04, 0.5, 1), OAR, 0.2, 0.32, s * 2.1, g); }
    world.add(g); return g;
  };
  const hero = makeBoat(3.6);
  const extra = [[18, 0, -6, 0.5], [-16, 0, -14, -0.4], [26, 0, -22, 0.2], [-8, 0, 12, 0.3]].map(([x, y, z, ry]) => { const b = makeBoat(3.4); b.position.set(x, y, z); b.rotation.y = ry; return b; });
  // ---- inside the cave ----
  const CAVE = new THREE.Group(); CAVE.position.set(0, 0, -60); world.add(CAVE);
  const mk = (stops, w = 256) => { const c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, w, w); return P.tex(c); };
  const caveWater = add(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: mk([[0, '#7ff2ff'], [0.35, '#19b8f0'], [0.75, '#0a56c8'], [1, '#05308a']]) }), 0, 0.03, 0, CAVE, { cast: false }); caveWater.rotation.x = -Math.PI / 2; caveWater.userData.nd = waterNd;
  const domeGeo = new THREE.SphereGeometry(23, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2); domeGeo.scale(1, 0.55, 1);
  { const pos = domeGeo.attributes.position, col = new Float32Array(pos.count * 3), lo = new THREE.Color('#5fe6ff'), hi = new THREE.Color('#0a3a9a'), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const k = Math.min(1, Math.max(0, pos.getY(i) / 12.6)); c.copy(lo).lerp(hi, Math.pow(k, 0.7)); col.set([c.r, c.g, c.b], i * 3); } domeGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  add(domeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), 0, 0, 0, CAVE, { cast: false });
  for (let i = 0; i < 18; i++) { const a = R() * 6.28, r = 8 + R() * 12; if (Math.abs(Math.cos(a) * r) < 6 && Math.sin(a) * r > -2) continue; const st = add(new THREE.ConeGeometry(0.7 + R() * 0.9, 2 + R() * 3, 6), toon({ color: '#1c56b0' }), Math.cos(a) * r, 11.6 - r * 0.28 - 1, Math.sin(a) * r, CAVE); st.rotation.x = Math.PI; }
  const pool = add(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: '#b8fbff', transparent: true, opacity: 0.55 }), 0, 0.06, 20 - 20, CAVE, { cast: false }); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.06, 8);   // the bright patch where the underwater light comes in
  for (let i = 0; i < 30; i++) { const a = R() * 6.28, r = 15 + R() * 6, cx = Math.cos(a) * r, cz = Math.sin(a) * r; if (Math.abs(cx) < 9 && cz > -14) continue; crag(cx, 0.3, cz, 2 + R() * 3, 1.5 + R() * 2.5, 2 + R() * 3, i, CAVE).material = toon({ color: '#2c5a9c' }); }
  CAVE.userData.rocks = true;
  const cave2sea = add(new THREE.PlaneGeometry(10, 12), new THREE.MeshBasicMaterial({ color: '#27d0ff' }), 0, 0.02, -34, world, { cast: false }); cave2sea.rotation.x = -Math.PI / 2; cave2sea.userData.nd = waterNd;   // glowing water seen through the mouth
  const update = (S, f) => {
    U.t.value = f / 30; U.amp.value = 1 + (S.storm || 0) * 3.5;
    const b = S.boat || { x: 0, z: 8, yaw: 0 }, amp = 0.05 + (S.storm || 0) * 0.18, rollAmp = 0.03 + (S.storm || 0) * 0.16;
    hero.position.set(b.x, b.y ?? 0.1 + amp * Math.sin(f * 0.11), b.z); hero.rotation.set(rollAmp * Math.sin(f * 0.09 + 1), b.yaw, rollAmp * 1.2 * Math.sin(f * 0.13));
    extra.forEach((e, i) => { e.position.y = 0.06 * Math.sin(f * 0.1 + i * 2); e.rotation.z = 0.04 * Math.sin(f * 0.08 + i); });
  };
  return { update };
}
