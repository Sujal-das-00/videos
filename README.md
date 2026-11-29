# Don't tip in Japan — cartoon short (1080×1920, 30 fps, 38.27 s)

Flat 2D bean-head characters in an inked 3D Tokyo street, drawn with three.js in headless Chrome. Every frame is a pure
function of its frame number, so frames can be rendered on any machine, in any order, in parallel.

## Clone and render
```bash
git clone <your-repo-url> japan-tipping && cd japan-tipping
npm install                      # installs playwright only (uses your installed Chrome)
npm run test-frame               # renders frames/f0000.jpg (about 10 s on CPU)
npm run render                   # all 1148 frames  (resume after a stop:  npm run render:resume)
bash finish.sh "Japan Tipping"   # -> out/Japan-Tipping.mp4  (needs ffmpeg; on Windows use Git Bash or WSL)
```
Needs: Node 18+, Google Chrome (or `npx playwright install chromium`), ffmpeg. No Python needed to render.
If Chrome is somewhere unusual: `CHROME="/path/to/chrome" npm run render`.

## Faster: a laptop with a GPU
`GPU=1 npm run render` uses the GPU instead of software WebGL (often 5–20× faster). Render all frames on that one machine
so GPU/CPU differences can't show as a flicker between frames.

## Split between two machines (CPU-only)
```bash
node render.mjs frames 0-573        # machine A
node render.mjs frames 574-1147     # machine B
```
Copy every `fNNNN.jpg` into one `frames/` folder (1148 files, f0000…f1147) — zip them, or use a GitHub Release / cloud drive
(frames are not committed), then run `finish.sh`.

## Watch progress
`python3 dashboard.py . 8765` → http://localhost:8765 (s/frame, ETA, live preview).

## What is in the repo
| path | what |
|---|---|
| `web/` | engine (`main.js`), the Tokyo world, cast (`roman.js` → `toon.js`), shot plan + cameras (`story.js`), painters, vendored three.js r160 |
| `voice.mp3`, `script.txt` | ElevenLabs narration (never edited) and its text |
| `mix_raw.wav` | finished sound mix (voice + music + SFX at −6 dB vs voice); rebuild with `python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav` (needs numpy) |
| `audio.py`, `mix.py` | synthesized music/SFX cue table and the level-locking mixer |
| `render.mjs`, `finish.sh` | frame renderer and final encode + QA |
| `thumb.py`, `out/thumbnail.png` | thumbnail composer and result (frame 5000 is the thumbnail still, not part of the video) |
| `PLAN.md` | shot table and what the reference videos taught |

After editing the cast (`web/roman.js`) rebuild the bundle: `cat web/toonbase.js web/roman.js > web/toon.js`.
