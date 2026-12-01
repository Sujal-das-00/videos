// usage: node tools/shotmix.mjs <video> ...   Shot-size mix and DOF usage from story.js, classed like the reference study (depth report 4.1):
// visible character height fraction of the frame = CH / (2 * dist * tan(fov/2)), CH = 2.1 m. CU >= .58, MS .42-.58, FS .25-.42, WS .12-.25, EWS < .12.
import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), CH = 2.1;
for (const video of process.argv.slice(2)) {
  const T = new Proxy({ OUTFITS: {} }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  const s = await import(path.join(ROOT, 'videos', video, 'story.js')); if (s.setup) s.setup(T);
  const cnt = { CU: 0, MS: 0, FS: 0, WS: 0, EWS: 0 }; let dofOn = 0, dofSum = 0, n = 0, rolls = 0, hs = [];
  for (let f = 0; f < s.TOTAL; f++) {
    const c = s.camAt(f), d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])), fr = CH / (2 * d * Math.tan((c.fov * Math.PI) / 360));
    cnt[fr >= 0.58 ? 'CU' : fr >= 0.42 ? 'MS' : fr >= 0.25 ? 'FS' : fr >= 0.12 ? 'WS' : 'EWS']++;
    const dof = s.dofAt(f); if (dof.cinf > 0) { dofOn++; dofSum += dof.cinf; } n++; if (Math.abs(c.roll || 0) > 1.5) rolls++; hs.push(c.pos[1]);
  }
  const pc = (k) => +((cnt[k] / n) * 100).toFixed(0);
  console.log(JSON.stringify({ video, CU: pc('CU'), MS: pc('MS'), FS: pc('FS'), WS: pc('WS'), EWS: pc('EWS'), dofOnPct: +((dofOn / n) * 100).toFixed(0), dofMeanCinf: +(dofSum / Math.max(1, dofOn)).toFixed(1), tiltPct: +((rolls / n) * 100).toFixed(0), camHeightMedian: +hs.sort((a, b) => a - b)[n >> 1].toFixed(2) }));
}
