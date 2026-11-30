# WORKFLOW.md — what this project is and how to work on it (handoff for the next agent)

Read this first. It is the single source of context: goal, pipeline, repo layout, commands, rules, lessons, current status.
Last updated: 2026-11-30.

## 1. What we are making
Vertical (1080×1920, 30 fps) **animated cartoon "story shorts"** for YouTube Shorts / Reels, mostly **travel** topics (hidden destinations with a story,
survival/tips like "don't tip in Japan", money tips, soft eSIM tie-ins for the user's travel/eSIM brand). Look: flat 2D bean-head characters (canvas "cards")
standing in an inked, painted 3D world (three.js, black outlines, depth-of-field, gliding cameras). The **voiceover drives everything**: the picture is timed
to it, never the other way round. The user records the voice (ElevenLabs), we do everything else.

Two machines are involved:
* **Authoring machine** (this one, an old i3 laptop, ~9–13 s per frame in software WebGL): write scripts, build the 3D set/shots, build sound, look-check
  stills, thumbnail, metadata. It is too slow for full renders.
* **Render machine** (the user's faster laptop, 16 threads): clones the GitHub repo and runs `node run.mjs <video>` to render all frames and encode the MP4.
  Frames are pure functions of the frame number, so they are identical on every machine.

GitHub repo: `https://github.com/Sujal-das-00/videos` (**public** — do not commit secrets or personal info). Authoring clone lives at `~/shorts/videos`.
**Only commit/push when the user asks.** The user usually answers an offer ("Push it") — then `git push origin main`.

## 2. The pipeline (per video) — do these in order, ask the user at the gates
1. **Ideas** (10 original ideas, mixed pillars, each: title, hook line, twist, why it animates, true/legend). **Verify every factual claim with web search**
   and flag disputed numbers ("say about a meter"). No real living people, no brand mascots, nothing political/graphic. Offer 2 top picks.
2. **Script**: two versions (natural / high-retention hook), ~3 words per second of ElevenLabs speech (30–45 s ≈ 90–130 words), twist = last words,
   numbers as words, plain spoken English. Also give an ElevenLabs v3 tagged version when the user wants emotion. Recommend one.
3. **User uploads `voice.mp3`** (ElevenLabs, no music). Put it in `videos/<name>/`. Write the final spoken text (no tags) to `script.txt`.
4. **Timing**: `python3 tools/timing.py videos/<name>/voice.mp3 videos/<name>/script.txt --out videos/<name>/work` → `phrases.json`, `words.json`
   (silence-aligned estimates, ±0.3 s; no ASR installed). Total frames = round(duration × 30); set `TOTAL` in `story.js`.
5. **Shot plan** (`PLAN.md`) — one shot per phrase or merge small ones; every sentence illustrated literally with props; vary shot sizes; light/colour
   changes per beat; pictures land 0–3 frames **before** their words; the twist line gets a sting/stop.
6. **Build**: `world.js` (3D set) + `story.js` (shots, lights, cameras, actors, fx). Characters can be added via `export const setup = (T) => {T.OUTFITS.x = {...}}`.
7. **Look-check stills**: `node tools/render.mjs <name> "0,60,120,…"` then `python3 tools/sheet.py videos/<name>/frames videos/<name>/stills/contact_sheet.jpg 7`
   and **look at the sheet** (Read the image). Fix traps (see §6). Send the contact sheet to the user (SendUserFile).
8. **Sound**: write `audio.py` (see §5) → `npm run audio -- <name>` → `mix_raw.wav`. Sound is levelled against the voice by `tools/mix.py`.
9. **Captions** (when the user wants them): `python3 tools/captions.py videos/<name>` → `captions.ass` (burned in at encode, no re-render).
10. **Thumbnail**: a `thumb` shot (frame 5000) in `story.js`, render it with `OUT=videos/<name>/stills node tools/render.mjs <name> 5000 1 0.98`, then
    `python3 tools/thumb.py videos/<name>/stills/f5000.jpg videos/<name>/out/thumbnail.png "HOOK|WORDS!" "TAG"`.
11. **YouTube metadata** in `videos/<name>/youtube.md`: high-CTR title (+1 alternate), description with hashtags (#shorts …), optional soft eSIM line
    (~1 video in 3), and on request a time-synced Hindi dub script (video is English → dub is Hindi).
12. **Commit** (and push on request). Render + encode on the render machine: `node run.mjs <name>`. The user reviews the MP4; iterate on their notes.

## 3. Repo layout
```
engine/            shared: main.js (renderer, toon materials, ink + lens post, cards, sky, lights), motion.js, paint.js (painted textures),
                   cast/ (toonbase.js = Pen library, roman.js = outfits/expressions/fx props; toon.js is GENERATED), lib/three.module.js (r160)
audio/             shared sound engine (python: numpy + scipy): dsp.py, music.py (instruments + Score), foley.py (SFX + render_stems), kit.py (one import)
tools/             render.mjs (frames via Playwright+Chrome) · dashboard.mjs (live monitor) · mix.py · build-audio.mjs · captions.py · new-video.mjs
                   thumb.py · timing.py · sheet.py · build-cast.mjs
assets/fonts/      LiberationSans-Bold.ttf for captions (SIL OFL)
videos/<name>/     story.js · world.js · script.txt · voice.mp3 · audio.py · mix_raw.wav · captions.ass · video.json · PLAN.md · youtube.md · out/thumbnail.png
videos/_template/  starting point — `npm run new -- <slug> "Title"` copies it
run.mjs            ONE COMMAND for any laptop: checks → parallel render → live monitor → encode (+captions)
```
Ignored by git: `node_modules`, `engine/cast/toon.js`, `videos/*/frames|stills|ref|work`, `music.wav`, `sfx.wav`, `mix.wav`, `*.mp4`.
`mix_raw.wav` and `captions.ass` ARE committed (render machines need no Python). `work/` (timing json) is local-only — regenerate with timing.py.

## 4. Commands
```bash
npm run new -- my-video "My Video"      # scaffold a video from videos/_template
node tools/render.mjs <video> "a-b|1,2,3" [step] [quality]   # frames → videos/<video>/frames (env OUT=dir to redirect)
npm run audio -- <video>                 # audio.py → music.wav + sfx.wav → mix.py → mix_raw.wav   (video.json "sfxDb" = SFX level vs voice)
python3 tools/captions.py videos/<video> # captions.ass from work/words.json (video.json: captionKeys, captionSize, captionY, captionFont)
node run.mjs <video> [--workers N] [--gpu] [--lan] [--bench] [--dry] [--no-encode] [--encode-only] [--no-captions] [--title "X"]
```
`run.mjs` shows a live terminal progress line and a dashboard at http://localhost:8765 (`--lan` for phone). It resumes automatically. With no video name and
several videos it lists them; **with exactly one video it starts rendering that video** — pass `--dry` when you only want a check.
Speed: the first lines print the WebGL renderer; SwiftShader/llvmpipe = CPU. `--gpu` (+ `CHROME_ARGS="--use-angle=d3d11|metal|gl"`) on a real GPU is far faster.
Chrome is auto-detected (or `CHROME=/path`); ffmpeg must be on PATH and should have libass for captions.

## 5. Sound rules and the sound engine
Rules (from the cartoon-audio-short skill + user feedback):
* **The voice is never edited.** Music = exactly **−6.02 dB** (gated RMS) vs the voice. SFX ≤ that; peaks ≤ 0.7× voice peak. **No ducking/compression**; one
  linear gain to ≈ −14 LUFS + −1 dBFS peak limiter happens at encode (run.mjs). Static EQ is fine (a fixed dip where speech lives is already in the music master).
* The user wants **calm, smooth, not busy**: SFX sparse and soft (Blue Grotto uses `"sfxDb": -12`, ≈5 dB under the music, ~16 cues), music **drum-free**
  (`Score(drums=False, fade_in=3.0)`) when the theme is gentle; the opening must not be loud or mismatched. Do not add "unnecessary" effects.
* I (the agent) **cannot hear audio**. I verify numerically (`render_stems` prints peak/RMS/crest/band balance; mix.py prints level lock) and ask the user to
  listen and give notes. Early test showed 79 % of energy under 100 Hz — keep bass moderate (phones can't play sub-bass; harmonics matter).
Engine: `Score(bpm, key, scale, seed, drums, fade_in)` + `score.sections([(t0, t1, mood)])`, moods `drive groove light warm build drone silent`; `drone`/`silent`
after music = hard stop (use for the twist). `Foley` has steps, whoosh, swish, cloth, paper, coin(s), register, pen, stamp, shutter, thunk, boom, sting, hiss,
slide, engine_idle, bell, sparkle, pop, boing, riser, chime, splash, lap, creak, chain, thunder, air beds. A video's `audio.py` is only the cue table; copy
`videos/blue-grotto/audio.py` (calm) or the template. `japan-tipping/audio.py` is the OLD standalone script (its `mix_raw.wav` is final; do not regenerate).

## 6. Engine lessons / traps (hard-won)
* **Narrow vertical frame**: horizontal half-width ≈ distance × tan(vfov/2) × 0.5625 → only ~±1–2 m at 4–6 m. **Stack characters in depth**, lead runners with the
  camera (camera in front looking back), don't line them up laterally.
* **Screen direction**: camera looking toward +z → screen-right is −x. Cards always face the camera (yaw only); direction is conveyed with `flip`, `facing`, `look`.
* Building facades must face the street; materials are single-sided (use DoubleSide for planes seen from behind). Lamps/poles must not stand in front of staging spots.
* Cards: 2.25 m tall; for seated/boat passengers use `s` (scale ≈ 0.6); lying down = `roll: ±π/2` (pivot at the feet). Card keys must change when the pose changes.
* Each card tint comes from the light preset (`tint`); `camAt` may return `flash`, `shadowAt`; DOF via `dofAt` (focus distance + `cinf` px).
* A cave/water set needs `userData.nd = waterNd` on water meshes; sky/clouds/billboards are skipped by the ink pass. Run `cat` of cast is automatic (build-cast).
* Frame 5000 = thumbnail pseudo-frame (`thumb` shot, excluded from the video). `shotAt` must fall back to the last real shot.
* Software WebGL ≈ 9–13 s/frame on this machine; two parallel renders give no speed-up here. Don't run heavy Python while rendering.
* `ffmpeg -frames:v` is an OUTPUT option (place after the inputs). Paths in ffmpeg filters must be relative (Windows drive colons break them).
* Don't run `node run.mjs` (no `--dry`) casually in a repo with one video — it starts a real render.

## 7. Status (2026-11-30)
* **japan-tipping** ("Don't tip in Japan", 38.27 s, 1148 f): complete in the repo (set, story, old audio, thumbnail "DON'T TIP! / IN JAPAN", youtube.md incl. Hindi dub).
  Frames/MP4 are rendered on the user's other laptop. No captions yet (can add: run timing.py then captions.py).
* **blue-grotto** ("lie down to enter this cave", Capri, 37.80 s, 1134 f): complete and pushed — voice, set, 8 shots, calm sound, captions, thumbnail
  ("LIE DOWN TO ENTER! / BLUE GROTTO"), youtube.md. Awaiting the user's render/review notes. Known weak spots: plain beige cliffs, simple diagram card,
  a near oar crossing a face in the finale, taxi-style crude props in japan-tipping.
* Idea bank not yet used: Matera "shame of Italy", Kolmanskop, Craco, Longyearbyen burials, Singapore gum, airplane window hole, roaming bill skit,
  airport SIM vs eSIM, Lisbon $300; and: Giethoorn (no roads), Tristan da Cunha, ATM currency-conversion trap, power banks in checked bags,
  Italian coperto, Greek toilet-paper bin, eSIM + bank-code skit, "is your phone eSIM-compatible", Vietnam $700 week (needs price research).
  Facts for those were web-checked on 2026-11-30 (sources in the earlier chat); re-verify before scripting.

## 8. User preferences (follow these)
* English by default; concise answers; show contact sheets/thumbnails (SendUserFile) instead of long descriptions.
* **Don't ask unnecessary questions; don't stop mid-task** ("it's too much time"). Ask only for the idea pick / push approval / voice upload.
* Calm, smooth sound; captions only when asked (then "viral" style); thumbnails use 2–3 bold words + small tag.
* Render happens elsewhere → keep everything committed so `git pull && node run.mjs <video>` works; don't depend on this machine's local state.
* Keep the repo public-safe: no emails, tokens or personal details; the ElevenLabs voice files are committed (user accepted a public repo).
