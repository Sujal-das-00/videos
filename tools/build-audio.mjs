// npm run audio -- <video>   -> runs videos/<video>/audio.py (music.wav + sfx.wav) then tools/mix.py (-> mix_raw.wav, levels locked to the voice)
// Needs Python 3 with numpy + scipy and ffmpeg. Only the authoring machine needs this; render machines just use the committed mix_raw.wav.
import { spawnSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const v = process.argv[2]; const dir = v && path.join(ROOT, 'videos', v);
if (!v || !fs.existsSync(path.join(dir, 'audio.py'))) { console.log('usage: npm run audio -- <video>      (videos/<video>/audio.py must exist)'); process.exit(2); }
if (!fs.existsSync(path.join(dir, 'voice.mp3'))) { console.log(`videos/${v}/voice.mp3 is missing: record the narration first (the sound is levelled against it)`); process.exit(2); }
const py = process.platform === 'win32' ? 'python' : 'python3';
let r = spawnSync(py, ['audio.py'], { cwd: dir, stdio: 'inherit' }); if (r.status) process.exit(r.status);
let meta = {}; try { meta = JSON.parse(fs.readFileSync(path.join(dir, 'video.json'), 'utf8')); } catch {}
r = spawnSync(py, [path.join(ROOT, 'tools', 'mix.py'), 'voice.mp3', 'music.wav', 'sfx.wav', '--out', 'mix_raw.wav', ...(meta.sfxDb != null ? ['--sfx-db', String(meta.sfxDb)] : []), ...(meta.musicDb != null ? ['--music-db', String(meta.musicDb)] : []), ...(meta.music === false ? ['--no-music'] : [])], { cwd: dir, stdio: 'inherit' }); if (r.status) process.exit(r.status);
console.log(`\nDone: videos/${v}/mix_raw.wav  (commit it; \`node run.mjs ${v}\` encodes with it)`);
