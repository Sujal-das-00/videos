#!/usr/bin/env node
// One command: check the laptop -> render all frames on all CPU cores -> encode the MP4, with a live speed monitor.
//   node run.mjs <video>         e.g.  node run.mjs japan-tipping      (or: npm start -- japan-tipping)
//   node run.mjs                 lists the videos (and runs the only one if there is just one)
// Options:
//   --workers N     parallel Chrome renderers (default: auto from CPU cores + RAM)
//   --gpu           use the GPU instead of software WebGL (try --bench first)
//   --lan           let other devices on your Wi-Fi open the live dashboard (prints the address)
//   --port N        dashboard port (default 8765)       --no-open  do not open the browser
//   --bench         time one frame (software vs GPU) and exit
//   --dry           only check the laptop and print the plan
//   --no-captions   encode without the burned-in captions (captions.ass)
//   --no-overlay    encode without the brand watermark (overlay.png)
//   --no-encode     render frames only                  --encode-only  skip rendering, just encode frames/ -> MP4
//   --title "Name"  output name (default "Japan Tipping")  --chunk N  frames per work unit (default 36)
import { spawn, spawnSync, execSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
import { fileURLToPath } from 'url'; import { startDashboard } from './tools/dashboard.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), has = (f) => argv.includes(f), val = (f, d) => { const i = argv.indexOf(f); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const C = { b: (s) => `\x1b[1m${s}\x1b[0m`, g: (s) => `\x1b[32m${s}\x1b[0m`, y: (s) => `\x1b[33m${s}\x1b[0m`, r: (s) => `\x1b[31m${s}\x1b[0m`, d: (s) => `\x1b[2m${s}\x1b[0m` };
const die = (m) => { console.log(C.r('✗ ' + m)); process.exit(1); };
const fmt = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s}s`; };
const VALUE_FLAGS = new Set(['--workers', '--port', '--title', '--chunk', '--total']);
const positional = argv.filter((a, i) => !a.startsWith('--') && !VALUE_FLAGS.has(argv[i - 1]));
const videos = fs.existsSync(path.join(ROOT, 'videos')) ? fs.readdirSync(path.join(ROOT, 'videos')).filter((n) => !n.startsWith('_') && fs.existsSync(path.join(ROOT, 'videos', n, 'story.js'))) : [];
const VIDEO = positional[0] || (videos.length === 1 ? videos[0] : null);
if (!VIDEO) { console.log(C.b('\nVideos in this repo:') + '\n  ' + (videos.join('\n  ') || '(none yet - create one with: npm run new -- my-video)') + '\n\nRun one:  node run.mjs <video>'); process.exit(0); }
if (!videos.includes(VIDEO)) die(`no such video "${VIDEO}". Available: ${videos.join(', ') || 'none'}`);
const VDIR = path.join(ROOT, 'videos', VIDEO), RENDER = path.join(ROOT, 'tools', 'render.mjs');
let META = {}; try { META = JSON.parse(fs.readFileSync(path.join(VDIR, 'video.json'), 'utf8')); } catch {}
// one-time migration: older layout kept frames/ in the repo root
if (VIDEO === 'japan-tipping' && fs.existsSync(path.join(ROOT, 'frames')) && !fs.existsSync(path.join(VDIR, 'frames'))) { fs.renameSync(path.join(ROOT, 'frames'), path.join(VDIR, 'frames')); console.log(C.g('✓ moved existing frames/ into videos/japan-tipping/frames')); }
process.chdir(VDIR);
const story = fs.readFileSync('story.js', 'utf8');
const TOTAL = +val('--total', story.match(/TOTAL\s*=\s*(\d+)/)[1]);
const TITLE = val('--title', META.title || VIDEO);
const OUTNAME = TITLE.replace(/[<>:"\/\\|?*]+/g, '').replace(/\s+/g, '-');   // never put characters like ':' in the file name (Windows turns it into a hidden stream and no .mp4 appears)
const FR = 'frames', pad = (n) => `f${String(n).padStart(4, '0')}.jpg`;
const have = () => { const s = new Set(); try { for (const n of fs.readdirSync(FR)) { const m = /^f(\d{4})\.jpg$/.exec(n); if (m && fs.statSync(path.join(FR, n)).size > 0) s.add(+m[1]); } } catch {} return s; };

// ---------- 1. check the laptop ----------
console.log(C.b(`\n=== ${TITLE}: render ${TOTAL} frames (1080x1920 @ 30 fps) ===`));
const nodeMajor = +process.versions.node.split('.')[0]; if (nodeMajor < 18) die(`Node ${process.versions.node} is too old; install Node 18+`);
const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }); if (ff.error || ff.status !== 0) die('ffmpeg not found. Install it (Windows: winget install ffmpeg · macOS: brew install ffmpeg · Linux: sudo apt install ffmpeg) and run again.');
for (const f of ['voice.mp3', 'mix_raw.wav', 'story.js', 'world.js', RENDER, path.join(ROOT, 'engine', 'main.js')]) if (!fs.existsSync(f)) die(`missing ${path.relative(ROOT, path.resolve(f))} (is this the full repo? mix_raw.wav comes from: npm run audio -- ${VIDEO})`);
if (!fs.existsSync(path.join(ROOT, 'node_modules', 'playwright'))) { console.log('Installing playwright (one-time)…'); const r = spawnSync('npm', ['install'], { stdio: 'inherit', shell: true, cwd: ROOT }); if (r.status !== 0) die('npm install failed'); }
const CHROMES = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean);
let chrome = CHROMES.find((c) => fs.existsSync(c));
if (!chrome) { console.log(C.y('Chrome not found - downloading Playwright\'s Chromium (about 150 MB, one-time)…')); const r = spawnSync('npx', ['playwright', 'install', 'chromium'], { stdio: 'inherit', shell: true, cwd: ROOT }); if (r.status !== 0) die('could not get a browser. Install Google Chrome or set CHROME=/path/to/chrome'); }
const cpus = os.cpus().length, memGB = os.totalmem() / 2 ** 30;
const auto = Math.max(1, Math.min(Math.floor(cpus / 4), Math.floor(memGB / 2.5), 4));
const workers = Math.max(1, +val('--workers', auto)), GPU = has('--gpu');
console.log(`${C.g('✓')} ${os.cpus()[0].model.trim()} · ${cpus} threads · ${memGB.toFixed(1)} GB RAM · ${process.platform}`);
console.log(`${C.g('✓')} browser: ${chrome || 'Playwright Chromium'} · ffmpeg ok · mode: ${GPU ? 'GPU' : 'CPU (software WebGL)'} · workers: ${workers}${has('--workers') ? '' : C.d(' (auto)')}`);

{ const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3'], { encoding: 'utf8' }); const want = Math.round(parseFloat(pr.stdout) * 30);
  if (want && Math.abs(want - TOTAL) > 1 && !has('--total')) console.log(C.y(`! voice.mp3 is ${(want / 30).toFixed(2)} s = ${want} frames but story.js says TOTAL = ${TOTAL}. Update TOTAL (and the shot list) so picture and sound end together.`)); }
// ---------- helpers ----------
const renderChunk = (a, b, id) => new Promise((resolve) => {
  const p = spawn(process.execPath, [RENDER, VIDEO, `${a}-${b}`, '1', '0.95'], { env: { ...process.env, RESUME: '1', ...(GPU ? { GPU: '1' } : {}) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; const onData = (d) => { for (const l of String(d).split('\n')) { if (/^ERR|page error|Error:/.test(l)) err += l + '\n'; const m = /^renderer: (.*)/.exec(l); if (m && !rendererShown) { rendererShown = true; const soft = /swiftshader|llvmpipe|software/i.test(m[1]); console.log(`\n  WebGL renderer: ${m[1]} ${soft ? (GPU ? C.y('<- still software! the GPU is not being used (see README: GPU troubleshooting)') : C.d('(software = CPU)')) : C.g('<- real GPU')}`); } } };
  p.stdout.on('data', onData); p.stderr.on('data', onData); children.add(p);
  p.on('close', (code) => { children.delete(p); resolve({ code, err }); });
});
const children = new Set(); let rendererShown = false;
const cleanup = () => { for (const c of children) try { c.kill(); } catch {} try { fs.unlinkSync('render.lock'); } catch {} };
process.on('SIGINT', () => { cleanup(); console.log(C.y('\nStopped. Run the same command again to resume where it left off.')); process.exit(130); });
process.on('exit', cleanup);

if (has('--bench')) {
  console.log('\nBenchmark: one frame each (startup excluded)…');
  for (const mode of ['CPU', 'GPU']) {
    const r = spawnSync(process.execPath, [RENDER, VIDEO, '40'], { env: { ...process.env, OUT: path.join(os.tmpdir(), 'bench_frames'), ...(mode === 'GPU' ? { GPU: '1' } : {}) }, encoding: 'utf8' });
    const m = /done 1 frames, ([\d.]+) s\/frame/.exec(r.stdout || ''), rr = /renderer: (.*)/.exec(r.stdout || ''); console.log(`  ${mode}: ${m ? m[1] + ' s/frame' : C.r('failed')}   [${rr ? rr[1] : '?'}]`);
  }
  console.log('Use the faster one (add --gpu for GPU). For CPU mode try --workers 2 or 3 on a many-core CPU.'); process.exit(0);
}
if (has('--dry')) { console.log(`\nPlan: ${TOTAL - have().size} of ${TOTAL} frames left → ${workers} worker(s) → encode out/${OUTNAME}.mp4`); process.exit(0); }

// ---------- 2. render ----------
if (!has('--encode-only')) {
  const dash = startDashboard({ proj: VDIR, port: +val('--port', 8765), lan: has('--lan') });
  console.log(`\n${C.b('Live monitor:')} ${dash.urls.join('   ')}${has('--lan') ? C.d('   (open the 2nd address from your phone / other laptop on the same Wi-Fi)') : C.d('   (add --lan to watch from another device)')}`);
  if (!has('--no-open')) { try { if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', dash.urls[0]], { detached: true, stdio: 'ignore' }).unref(); else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [dash.urls[0]], { detached: true, stdio: 'ignore' }).unref(); } catch {} }
  fs.mkdirSync(FR, { recursive: true }); fs.writeFileSync('render.lock', JSON.stringify({ pid: process.pid, start: Date.now(), workers }));
  const done0 = have(), chunk = +val('--chunk', 36), queue = [];
  for (let a = 0; a < TOTAL;) { if (done0.has(a)) { a++; continue; } let b = a; while (b + 1 < TOTAL && !done0.has(b + 1) && b + 1 - a < chunk - 1) b++; queue.push([a, b, 0]); a = b + 1; }
  console.log(`${done0.size ? `Resuming: ${done0.size} frames already done, ` : ''}${TOTAL - done0.size} to render in ${queue.length} chunks.\n`);
  const t0 = Date.now(); let failed = false;
  const tick = setInterval(() => {
    const h = have(), n = Math.min(h.size, TOTAL);
    const mt = []; try { for (const f of h) mt.push(fs.statSync(path.join(FR, pad(f))).mtimeMs); } catch {} mt.sort((x, y) => x - y);
    const w = Math.min(30, mt.length - 1), spf = w > 5 ? (mt[mt.length - 1] - mt[mt.length - 1 - w]) / w / 1000 : 0;
    const left = spf ? (TOTAL - n) * spf : 0, bar = '█'.repeat(Math.round(n / TOTAL * 28)).padEnd(28, '░');
    process.stdout.write(`\r${bar} ${(n / TOTAL * 100).toFixed(1).padStart(5)}%  ${n}/${TOTAL}  ${spf ? spf.toFixed(1) + ' s/frame · ' + (60 / spf).toFixed(1) + ' fr/min' : 'warming up…'}  ETA ${spf ? fmt(left) + ' (≈' + new Date(Date.now() + left * 1000).toTimeString().slice(0, 5) + ')' : '–'}  elapsed ${fmt((Date.now() - t0) / 1000)}   `);
  }, 2000);
  await Promise.all(Array.from({ length: workers }, async () => {
    while (queue.length && !failed) {
      const job = queue.shift(), r = await renderChunk(job[0], job[1]);
      if (r.code !== 0) { if (job[2] < 2) { job[2]++; queue.push(job); } else { failed = true; console.log(C.r(`\n✗ frames ${job[0]}-${job[1]} failed 3 times:\n${r.err}`)); } }
    }
  }));
  clearInterval(tick); process.stdout.write('\n');
  if (failed) die('render stopped on an error. Fix it and run the same command again (finished frames are kept).');
  console.log(C.g(`✓ all ${TOTAL} frames rendered in ${fmt((Date.now() - t0) / 1000)}`));
  if (has('--lan')) console.log(C.d('Dashboard stays up until this window closes.'));
}

// ---------- 3. encode ----------
if (!has('--no-encode')) {
  const h = have(), missing = []; for (let i = 0; i < TOTAL; i++) if (!h.has(i)) missing.push(i);
  if (missing.length) die(`${missing.length} frames missing (first: ${missing.slice(0, 8).join(', ')}). Render them first.`);
  fs.mkdirSync('out', { recursive: true });
  const out = `out/${OUTNAME}.mp4`, ffm = (a, o = {}) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8', maxBuffer: 1 << 26, ...o });
  const assOk = /\bass\b/.test(spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8' }).stdout || '');
  const useCaps = fs.existsSync('captions.ass') && !has('--no-captions') && assOk;
  if (fs.existsSync('captions.ass') && !has('--no-captions') && !assOk) console.log(C.y('! this ffmpeg has no subtitle renderer (libass): encoding WITHOUT captions. Install a full ffmpeg build to get them.'));
  const fontsRel = path.relative(process.cwd(), path.join(ROOT, 'assets', 'fonts')).split(path.sep).join('/');
  const useOv = fs.existsSync('overlay.png') && !has('--no-overlay');   // optional brand watermark (tools/watermark.py -> overlay.png, a transparent 1080x1920 PNG), burned in at encode like the captions
  const ovIn = useOv ? ['-loop', '1', '-framerate', '30', '-i', 'overlay.png'] : [];
  const assF = `ass=captions.ass:fontsdir=${fontsRel}`;
  const vfArgs = useOv ? ['-filter_complex', useCaps ? `[0:v][2:v]overlay=0:0:shortest=1:format=auto[o];[o]${assF}[v]` : '[0:v][2:v]overlay=0:0:shortest=1:format=auto[v]', '-map', '[v]'] : [...(useCaps ? ['-vf', assF] : []), '-map', '0:v:0'];
  console.log(useCaps ? C.g('  captions: burning in captions.ass') : '  captions: none');
  console.log(useOv ? C.g('  overlay: burning in overlay.png') : '  overlay: none');
  console.log('Encoding… (one linear gain to about -14 LUFS + a -1 dBFS peak limiter; the voice is never edited)');
  const lu = (f, extra = []) => { const r = ffm(['-i', f, ...extra, '-af', 'ebur128', '-f', 'null', '-']); const m = [...(r.stderr || '').matchAll(/I:\s+(-?\d+(?:\.\d+)?)\s+LUFS/g)]; return m.length ? +m[m.length - 1][1] : null; };
  const I = lu('mix_raw.wav'); if (I == null) die('could not measure loudness');
  const gain = (-14 - I).toFixed(2); console.log(`  measured ${I} LUFS → gain ${gain} dB`);
  let r = ffm(['-y', '-i', 'mix_raw.wav', '-af', `volume=${gain}dB,alimiter=limit=0.891:attack=2:release=50:level=disabled`, '-ar', '48000', '-ac', '2', 'mix.wav']); if (r.status) die('audio step failed\n' + r.stderr.slice(-400));
  r = ffm(['-y', '-framerate', '30', '-i', `${FR}/f%04d.jpg`, '-i', 'mix.wav', ...ovIn, ...vfArgs, '-map', '1:a:0', '-frames:v', String(TOTAL), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  if (r.status) die('video encode failed\n' + r.stderr.slice(-600));
  const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,r_frame_rate', '-of', 'compact', out], { encoding: 'utf8' }); console.log('  ' + pr.stdout.trim().replace(/\n/g, ' | '));
  const qa = ffm(['-i', out, '-vf', 'freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05', '-an', '-f', 'null', '-']), bad = (qa.stderr || '').split('\n').filter((l) => /freeze_start|black_start/.test(l));
  console.log(bad.length ? C.y(`  QA: ${bad.length} frozen/black span(s):\n    ` + bad.join('\n    ')) : C.g('  QA: no frozen or black spans'));
  console.log(`  final loudness: ${lu(out)} LUFS`);
  ffm(['-y', '-i', out, '-vf', 'fps=2,scale=180:-1,tile=10x4', '-frames:v', '1', 'out/qa_sheet.jpg']);
  console.log(C.g(`\n✓ DONE → ${path.resolve(out)}`) + C.d('   (contact sheet: out/qa_sheet.jpg)'));
}
