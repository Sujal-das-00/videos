# Don't tip in Japan — cartoon short (1080×1920, 30 fps, 38.27 s)

Flat 2D bean-head characters in an inked 3D Tokyo street, drawn with three.js in headless Chrome. Every frame is a pure
function of its frame number, so frames can be rendered on any machine, in any order, in parallel.

## Render it on a new laptop (one command)
Install once: **Node 18+**, **Google Chrome**, **ffmpeg** (Windows: `winget install ffmpeg` · macOS: `brew install ffmpeg` · Linux: `sudo apt install ffmpeg`).
```bash
git clone https://github.com/Sujal-das-00/videos.git japan-tipping
cd japan-tipping
node run.mjs            # same as: npm start
```
That one command checks the laptop, installs what is missing, renders all 1148 frames on all CPU cores, opens a **live monitor**
in your browser and, at the end, encodes `out/Japan-Tipping.mp4` (with a frozen/black-frame check and loudness check).

* **Live speed in the terminal:** a progress line with %, s/frame, frames/min, ETA and elapsed.
* **Live speed in the browser:** http://localhost:8765 — progress per shot, s/frame chart, newest frame, and a 30 fps playback of what is rendered so far.
* **Watch from your phone / another laptop** on the same Wi-Fi: `node run.mjs --lan` prints an address like `http://192.168.1.23:8765`.
* **Stopped or crashed?** Run the same command again; finished frames are kept.

### Make it faster
| command | what it does |
|---|---|
| `node run.mjs --bench` | times one frame on CPU vs GPU so you can pick |
| `node run.mjs --gpu` | use the GPU (often 5–20× faster than CPU) |
| `node run.mjs --workers 3` | more parallel Chrome renderers (default is auto from cores + RAM; ~2.5 GB RAM each) |


## Slow? Check this first (speed troubleshooting)
1. **Which renderer is Chrome using?** The first lines of a run print `WebGL renderer: …`. `SwiftShader`/`llvmpipe` = software (CPU), which is slow
   (about 8–10 s per frame per CPU on an old laptop). A name like `NVIDIA…`, `Intel(R) Iris/UHD…`, `Apple M…`, `AMD Radeon…` = real GPU = fast.
2. **Use the GPU:** `node run.mjs --bench` (CPU vs GPU timing), then `node run.mjs --gpu --workers 2`. With a GPU, 1–2 workers is enough
   because workers share the same GPU; more workers only help in CPU mode.
3. **Still says SwiftShader with `--gpu`?** Update the graphics driver, make sure Chrome (not a remote desktop session) is on the real GPU
   (Windows: Settings → Display → Graphics → Google Chrome → High performance), and try: `CHROME_ARGS="--use-angle=d3d11" node run.mjs --gpu`
   (Windows), `CHROME_ARGS="--use-angle=metal"` (macOS), `CHROME_ARGS="--use-angle=gl"` or `--use-gl=egl` (Linux).
4. **Laptop settings:** plug in the charger and pick the High-performance power plan; close heavy apps and browser tabs (the dashboard tab is light).
5. **CPU mode on many threads:** try `--workers 3` or `4`; watch the dashboard's frames/min and keep the number that is highest.

### Other options
`--no-encode` frames only · `--encode-only` just make the MP4 from `frames/` · `--title "Name"` · `--no-open` · `--port N` · `--dry` check only.
If Chrome is somewhere unusual: `CHROME="/path/to/chrome" node run.mjs`.

## Split between two laptops
```bash
node render.mjs frames 0-573        # laptop A
node render.mjs frames 574-1147     # laptop B
```
Copy every `fNNNN.jpg` into one `frames/` folder (zip them, or use a GitHub Release / cloud drive — frames are not committed), then `node run.mjs --encode-only`.

## What is in the repo
| path | what |
|---|---|
| `run.mjs` | the one-command runner (checks, parallel render, monitor, encode) |
| `dashboard.mjs` | live monitor (also `npm run watch`) |
| `web/` | engine (`main.js`), the Tokyo world, cast (`roman.js` → `toon.js`), shot plan + cameras (`story.js`), painters, vendored three.js r160 |
| `voice.mp3`, `script.txt` | ElevenLabs narration (never edited) and its text |
| `mix_raw.wav` | finished sound mix (voice + music + SFX at −6 dB vs voice); rebuild with `python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav` (needs numpy) |
| `render.mjs`, `finish.sh` | single-process frame renderer; `finish.sh` is the old bash encoder (run.mjs does the same in Node) |
| `thumb.py`, `out/thumbnail.png` | thumbnail composer and result (frame 5000 is the thumbnail still, not part of the video) |
| `PLAN.md` | shot table and what the reference videos taught |

After editing the cast (`web/roman.js`) rebuild the bundle: `cat web/toonbase.js web/roman.js > web/toon.js`.
