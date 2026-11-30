// Renders the beaver's sheet / logo comparison / motion test:   node characters/simclaire-beaver/render.mjs <sheet|logo|motion> [outDir]
//   sheet  -> sheet.png (character sheet)   logo -> logo-compare.png   motion -> motion.mp4 (4 s loop-able demo, needs ffmpeg)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
const HERE = path.dirname(fileURLToPath(import.meta.url)), what = process.argv[2] || 'sheet', outDir = process.argv[3] || HERE;
fs.mkdirSync(outDir, { recursive: true });
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const p = path.join(HERE, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const CH = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean).find((c) => fs.existsSync(c));
const b = await chromium.launch(CH ? { executablePath: CH } : {});
const pg = await b.newPage({ viewport: { width: 2400, height: 2000 } }); pg.on('pageerror', (e) => console.log('ERR', e.message));
const base = `http://localhost:${srv.address().port}/sheet.html`;
const shot = async (mode, file, extra = '') => { await pg.goto(`${base}?mode=${mode}${extra}`); await pg.waitForFunction(() => window.ready, null, { timeout: 30000 }); const el = await pg.$('#c'); await el.screenshot({ path: path.join(outDir, file) }); console.log('wrote', path.join(outDir, file)); };
if (what === 'sheet') await shot('sheet', 'character-sheet.png');
else if (what === 'logo') await shot('logo', 'logo-compare.png');
else if (what === 'motion') {
  await pg.goto(`${base}?mode=frame&t=0`); await pg.waitForFunction(() => window.ready); const fr = path.join(outDir, '_frames'); fs.mkdirSync(fr, { recursive: true });
  const N = 120; for (let i = 0; i < N; i++) { await pg.evaluate((t) => window.frame(t), i / 30); const el = await pg.$('#c'); await el.screenshot({ path: path.join(fr, `f${String(i).padStart(3, '0')}.png`) }); }
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', path.join(fr, 'f%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.join(outDir, 'motion-test.mp4')]);
  fs.rmSync(fr, { recursive: true, force: true }); console.log('wrote', path.join(outDir, 'motion-test.mp4'));
}
await b.close(); srv.close();
