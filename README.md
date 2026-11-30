# Cartoon shorts (1080×1920, 30 fps)

Flat 2D bean-head characters in an inked 3D world, drawn with three.js in headless Chrome. **One shared engine, one folder per video.**

```
engine/            shared renderer, ink + lens post, characters (cast/), painters, motion helpers, three.js
audio/             shared sound engine (instruments, composer, SFX library, reverb)  — authoring machine only
tools/             render.mjs · dashboard.mjs · mix.py · build-audio.mjs · new-video.mjs · thumb.py · timing.py
videos/
  japan-tipping/   story.js · world.js · script.txt · voice.mp3 · audio.py · mix_raw.wav · PLAN.md · youtube.md · out/thumbnail.png
  _template/       starting point for a new video
run.mjs            one command: check laptop → render on all cores → live monitor → encode MP4
package.json       one node_modules for everything (playwright)
```

## Render a video (any laptop)
Install once: Node 18+, Google Chrome, ffmpeg. Then:
```bash
git clone https://github.com/Sujal-das-00/videos.git && cd videos
node run.mjs japan-tipping        # lists videos if you give no name
```
Live speed: terminal progress line + http://localhost:8765 (`--lan` to watch from your phone). Resume = run the same command again.
Faster: `node run.mjs --bench`, then `--gpu` and/or `--workers N`. Slow? see "speed troubleshooting" below.
Old repo layout had `frames/` in the root — `run.mjs` moves it into `videos/japan-tipping/frames` automatically on the first run.

## Make a new video (authoring machine)
```bash
npm run new -- my-video "My Video"        # copies videos/_template → videos/my-video
# 1 script.txt + voice.mp3 (ElevenLabs)   2 python3 tools/timing.py … (phrase times)
# 3 story.js (shots/cameras/actors) + world.js (the 3D set)   4 node tools/render.mjs my-video "0,60,120"  (look-check stills)
# 5 audio.py (music sections + SFX cues), then:  npm run audio -- my-video     → mix_raw.wav (levels locked to the voice)
# 6 commit + push, then render anywhere:  node run.mjs my-video
```

## Sound engine (audio/)
`from kit import Score, Foley, render_stems` in a video's `audio.py`.
* **Score** — cuts music to picture: `(start, end, mood)` sections (`drive groove light warm build drone silent`) start on a downbeat; koto/kalimba/marimba/bell, pad, bass, taiko/kick/clap/hat/shaker, risers, fills, hard stop for the twist.
* **Foley** — footsteps, whooshes, paper, coins, register, bells, sparkles, pops, boing, thunk/boom/sting, hiss, slide, engine idle, quiet air/night/wind beds.
* Plate/room/hall reverb, static EQ (a fixed dip where speech lives — not ducking), stereo. `tools/mix.py` locks music to −6 dB and SFX ≤ −6 dB (peaks ≤ 0.7× voice) against the voice; `run.mjs` adds the one linear gain to ≈ −14 LUFS + −1 dBFS limiter.
* Needs Python 3 + numpy + scipy on the authoring machine only; render machines use the committed `mix_raw.wav`.

## Speed troubleshooting
First run lines print `WebGL renderer: …`. SwiftShader/llvmpipe = CPU (slow). Real GPU names = fast. `GPU=1`/`--gpu`; if it still says SwiftShader update the driver / set Chrome to High performance (Windows Graphics settings) / try `CHROME_ARGS="--use-angle=d3d11|metal|gl"`. Plug in the charger. CPU mode on many threads: try `--workers 3`.

## Notes
Frames are pure functions of the frame number (identical on every machine; split ranges across laptops with `node tools/render.mjs <video> 0-573`). After editing `engine/cast/roman.js` nothing else is needed — `engine/cast/toon.js` is rebuilt automatically.
