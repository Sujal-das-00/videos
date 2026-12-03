# WORKFLOW.md — what this project is and how to work on it (handoff for the next agent)

Read this first. It is the single source of context: goal, pipeline, repo layout, commands, rules, lessons, current status.
Last updated: 2026-11-30 (added §1b script & visual strategy).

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

## 1b. Script & visual strategy (decided 2026-11-30 — supersedes older length/hook rules below)
The channel was stuck at ~1.3k; analysis of 5 popular Shorts (426K–7.0M views, 64–74 s, same bean-head look as ours) showed the problem is the **script design,
not the art style**. Rules now:
* **Length 60–70 s** (~200–220 words at ElevenLabs speed 1.05–1.1). Older "30–45 s / 90–130 words" no longer applies.
* **Six-beat formula**: (1) hook = an absurd action *already happening*, stated as fact — not a question; (2) someone doubts or mocks the hero (a fair,
  honest conflict, not a cartoon bully); (3) "But it gets weirder" escalation ~15–35 s, with one exaggeration joke; (4) strange behaviour continues, stakes build;
  (5) held-back reason at ~50–60 s introduced with **"You see,"** (the real mechanism/twist); (6) last line calls back to / loops into the hook.
* **A named or clearly-roled character who talks** (farmer, clerk, admiral…) — story built on dialogue and conflict.
* **Visuals: the character must act the story out.** Every line needs a *physical verb + a prop or place* ("roaming is expensive" → "he unrolls his phone bill
  and it reaches the floor"). Avoid presentation poses (point/wave/logo/idle) as the main action — that is what made old videos feel "element-oriented".
  Abstract lines that cannot be acted out get rewritten.
* **Pillars**: P1 hidden destination with a story (ends with how to visit), P2 budget trips, P3 tips/survival, P4 eSIM. **P1 and P2 are top-of-funnel (tofu): no brand.**
  The SiM Claire beaver is a brand integration — only occasionally in P3 and in P4, and **only when the user explicitly says so**. Don't build content around it.
* Facts: real facts told as a story are preferred (easy to defend for a travel brand); legend/parable only if clearly flagged. Still verify every claim.
* Model script for P1: Matera (hook → mock by clerk → donkey joke → "You see, because everyone left nobody modernized it" → clerk's line returns as last words).

## 1c. House look — MANDATORY for every new video (approved by the user 2026-12-02)
**Read `STYLE.md` before writing any story.js or world.js.** Every video must look and move like `videos/airport-esim` (the reference implementation).
`npm run new` starts from a template that already has the whole look wired (premium light + grade, gliding camera without cuts, wide shot mix, prop
push-in inserts, 8-frame dissolves between places, rare blur + blurred foreground object, edge-shaded characters, sunbeam pools/shafts/dust, calm extras
that react on beats, blink on every expression swap, micro-animation in the set, a window/door onto a layered scene in haze).
The look is measured, not guessed: hit the targets in `STYLE.md` §8 with `tools/camstats.mjs`, `shotmix.mjs`, `zoomcalc.mjs`, `lookstats.py`,
`bgstats.py`, `blurstats.py`, `edgestats.py` before calling a video done. Background: `LOOK_GAP.md` (measured gap + progress log) and
`BACKGROUND_STYLE.md` (how the reference backgrounds are designed).

## 2. The pipeline (per video) — do these in order, ask the user at the gates
1. **Ideas** (10 original ideas, mixed pillars, each: title, hook line, twist, why it animates, true/legend). **Verify every factual claim with web search**
   and flag disputed numbers ("say about a meter"). No real living people, no brand mascots, nothing political/graphic. Offer 2 top picks.
2. **Script** (follow §1b): hook options (3), then the voiceover, then a table of what the character *does* per beat (action + prop/set).
   Numbers as words, plain spoken English. **Always deliver, in chat (not an .md file), a paste-ready ElevenLabs block with the script**: Option 1 = Eleven v3
   with emotion tags in square brackets; Option 2 = Multilingual v2 with `<break time="0.5s" />` pauses and no tags (v2 would read brackets aloud).
   Include settings (voice, speed 1.05–1.1, stability ~45–55 %, export without music).
3. **User uploads `voice.mp3`** (ElevenLabs, no music). Put it in `videos/<name>/`. Write the final spoken text (no tags) to `script.txt`.
4. **Timing** (script now ~60–70 s, so ~1800–2100 frames): `python3 tools/timing.py videos/<name>/voice.mp3 videos/<name>/script.txt --out videos/<name>/work` → `phrases.json`, `words.json`
   (silence-aligned estimates, ±0.3 s; no ASR installed). Total frames = round(duration × 30); set `TOTAL` in `story.js`.
5. **Shot plan** (`PLAN.md`) — one shot per phrase or merge small ones; every sentence illustrated literally with props; vary shot sizes; light/colour
   changes per beat; pictures land 0–3 frames **before** their words; the twist line gets a sting/stop.
6. **Build** (follow `STYLE.md`): `world.js` (3D set: §4 of STYLE.md) + `story.js` (shots, lights, cameras, actors, fx: §1-3). Characters can be added via `export const setup = (T) => {T.OUTFITS.x = {...}}`.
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
python3 tools/watermark.py videos/<video>  # overlay.png: small white SiMClaire logo + name + 3-word tagline top-right (video.json "watermark"); run.mjs burns it in at encode (opt-in: only videos that have overlay.png; --no-overlay skips)
python3 tools/captions.py videos/<video> # captions.ass from work/words.json (video.json: captionKeys, captionSize, captionY, captionFont)
node run.mjs <video> [--workers N] [--gpu] [--lan] [--bench] [--dry] [--no-encode] [--encode-only] [--no-captions] [--title "X"]
```
`run.mjs` shows a live terminal progress line and a dashboard at http://localhost:8765 (`--lan` for phone). It resumes automatically. With no video name and
several videos it lists them; **with exactly one video it starts rendering that video** — pass `--dry` when you only want a check.
Speed: the first lines print the WebGL renderer; SwiftShader/llvmpipe = CPU. `--gpu` (+ `CHROME_ARGS="--use-angle=d3d11|metal|gl"`) on a real GPU is far faster.
Chrome is auto-detected (or `CHROME=/path`); ffmpeg must be on PATH and should have libass for captions.

## 5. Sound rules and the sound engine
Rules (from the cartoon-audio-short skill + user feedback):
* **The voice is never edited.** Music = **−6.02 dB** (gated RMS) vs the voice by default; a video can set `"musicDb"` in video.json (Matera uses **−20 = 10 % of the voice**, the user asked for a very subtle bed). Keep SFX near or under the music in that case (`"sfxDb": -20`). Check the mix.py printout. SFX ≤ that; peaks ≤ 0.7× voice peak. **No ducking/compression**; one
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
* **Card scale**: a card is 2.25 m tall but the drawn figure is only ~1.5 m (feet 0, hang-hand 0.55, 'up' hand 1.6, head top 1.55). Put cameras at y≈1.0–1.3 and props relative to that, not 2.25 m. Door/arch heights of ~2.7 m look right.
* **Camera framing**: half-width ≈ distance × tan(fov/2) × 0.5625, and the camera yaw matters: actors must sit where the camera LOOKS, not just near its x. Stay ~4–6 m for one or two people; wide for donkeys (1.5 m wide card). A headless smoke test of story.js (call actorsAt/camAt for every frame with a stub T) catches exceptions and NaNs without WebGL.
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

* **House-look traps** (2026-12-02): never put a transparent plane that writes depth in front of cards — additive light pieces get `userData.ndSkip`, `depthWrite: false`;
  walls `cast: false` or the sun never reaches an interior; signs on `MeshBasicMaterial` or they go grey in shade; a glide between shots pops if a character
  exists in one shot but not the next (make the set persistent or mark `cut: true`); insert push-ins faster than ~25 f read as snap zooms; vignette > 1 turns
  the corners black; engine features must stay opt-in — after an engine edit, pixel-diff one frame of another video (max diff 0).

* **Outdoor traps** (giethoorn, 2026-12-02): the ink pass draws black lines across any big flat surface seen at a grazing angle beyond ~5-15 m (far water, ground, brick path look "dark purple") — give those meshes `userData.nd` = a constant-depth material (`capNd` in giethoorn/world.js) or `userData.ndSkip = true` for the horizon-level ground (a capped depth also defeats the distance fade, so a horizon line appears: use ndSkip there). Engine clouds are flat slabs: hide most of them from world.js. A solid extruded hull reads better than a half-sphere bowl; sink the hull 0.2 m so the waterline cuts it. FX cards are positioned by their visual centre (`FX` subtracts 1.069 m x scale): add that back when you place a prop on the ground. Camera shots that ride a moving boat need `longGlide` (a glide over most of the shot) or they read as cuts in `camstats.mjs`.

## 7. Status (2026-11-30)
* **japan-tipping** ("Don't tip in Japan", 38.27 s, 1148 f): complete in the repo (set, story, old audio, thumbnail "DON'T TIP! / IN JAPAN", youtube.md incl. Hindi dub).
  Frames/MP4 are rendered on the user's other laptop. No captions yet (can add: run timing.py then captions.py).
* **blue-grotto** ("lie down to enter this cave", Capri, 37.80 s, 1134 f): complete and pushed — voice, set, 8 shots, calm sound, captions, thumbnail
  ("LIE DOWN TO ENTER! / BLUE GROTTO"), youtube.md. Awaiting the user's render/review notes. Known weak spots: plain beige cliffs, simple diagram card,
  a near oar crossing a face in the finale, taxi-style crude props in japan-tipping.
* Other video folders exist under `videos/videos/` (from git history): `sixty-dollar-hello` (video 3, roaming-bill skit, Simclaire promo), `iceland-no-mosquitoes`
  (video 5), `matera` (voice/story/world present; a new-strategy rewrite was drafted in chat), `simclaire-promo`. Their status is not tracked here — check the folder/git log.
  The earlier videos were made under the old 30–45 s rules; new ones follow §1b.
* **matera** (new strategy, 74.45 s, 2233 f): script from the user's ElevenLabs voice, 37 shots, new sets (cave town, cave room, clerk's office, concrete estate, town B), donkey/chicken/prop cards (`props.js`), quiet music (10 %), captions, SiMClaire watermark, thumbnail "SHAME OF ITALY?", youtube.md. Look-checked on ~60 stills; full render NOT done on this machine (render with `node run.mjs matera`). Nothing committed yet.
* Idea bank not yet used: Matera "shame of Italy", Kolmanskop, Craco, Longyearbyen burials, Singapore gum, airplane window hole, roaming bill skit,
  airport SIM vs eSIM, Lisbon $300; and: Giethoorn (no roads), Tristan da Cunha, ATM currency-conversion trap, power banks in checked bags,
  Italian coperto, Greek toilet-paper bin, eSIM + bank-code skit, "is your phone eSIM-compatible", Vietnam $700 week (needs price research).
  Facts for those were web-checked on 2026-11-30 (sources in the earlier chat); re-verify before scripting.

* **airport-esim** (P4, 55.8 s): the house-look reference (2026-12-02). Pushed by the user; renders on the other machine with `node run.mjs airport-esim`.
  millionaire-100 and naples-suspended-coffee only have the earlier camera/shot-size pass (not the full house look).

* **giethoorn** (P1, 73.87 s = 2216 f, 2026-12-02): "This Dutch village has no roads" — Tourist + Jaap (boat rental), Giethoorn canal set (water street, thatched cottages, boat at every door, arched footbridges, rental dock with chalkboard/clock/flag) and a `bog` place reused twice (goat-horn legend, peat -> canals -> islands -> bridges). House look, 8 dissolves/cuts (1.1 per 10 s), no captions, no brand. Files: `world.js`, `story.js`, `layout.js`, `props.js`, `audio.py` + `mix_raw.wav`, `PLAN.md`, `youtube.md`, `out/thumbnail.png`. Nothing committed; not rendered here (`node run.mjs giethoorn` on the render machine).

* **longyearbyen** (P1/P3, 65.23 s = 1957 f, 2026-12-03): "In this city, the dead have to catch a flight…" — TOURIST (yellow parka) + ROLF the gravedigger (fictional, introduced only in the picture: gabled copper-tile hut behind the cast with a GRAVEDIGGER roof sign, a "GRAVES DUG TODAY: 0" board, porch canopy, ROLF name tag). Four places: **strip** (airstrip, a white airliner from photo references: swept wings, underwing engines, big navy tail fin with a roundel, painted fuselage with small oval windows + "Arctic Air", a tall rounded passenger door with the folding airstair and striped handrails, a belt loader at the cargo door, a cut-away cabin with a luggage hold), **cem** (hut, white crosses, the seven gold-plated ones, snow-roofed houses from the house-model reference, painted mountains), **ground** (permafrost strata + FREEZER door + aurora), **main** (churchyard, leafy round-canopy trees). 22 shots, 6 dissolves, one side light (az -20) with beat grades (dusk / eerie / night / warm / gold / blue), sparse sound (-16 dB), thumbnail "NO BURIALS!", `youtube.md` (no brand).
  **Look rules learned from the user's reference photos** (they supplied real snow, mountains, plane, plane tail, plane door + airstair, trees, coffin, house): snow = near-white with wind ripples and soft BLUE shadows on a gently sculpted ground (no flat mauve); mountains = large SHARP massifs, warm lit face vs cool blue shaded face on a diagonal split, fine rock gullies, conifers on the slopes, mist between layers (painted 3x-resolution backdrop in `world.js paintedRange`); plane = white body, swept wings, big nacelles, tall fin with logo; coffin = dark wood, bevelled lid, silver handles; houses = textured facade with framed lit windows, scalloped copper roof under snow, cream gable trim, porch canopy; trees = many small leaf clusters with a painted leaf texture, no per-blob outline. Detail is PAINTED into textures, not modelled as many separate shapes.
  **Camera + staging update (2026-12-03, not rendered):** airstrip (loc 'strip', x 488) and cemetery (loc 'cem', x 500) are now ONE snowfield 12 m apart (`loc 'field'`), so hook -> snow and polish -> ill are long continuous glides (`longGlide`), not cuts; only the 5 real place changes dissolve (into the cabin, out of it, permafrost, mainland, back): `camstats` hardCuts 5 (0.77 per 10 s). The cabin shot is now a real INTERIOR (camera in the aisle, seats, windows with sky, overhead bins, coffin on two seats, wide 80° lens). The seven miners' crosses and the dig moved to the RIGHT of the hut; each cross has a big floating miner helmet above it (no lanterns). The welcome sign stands behind the fence (posts behind the board), the last camera rises above the hut roof so "LONGYEARBYEN / NORWAY" is unobstructed (checked by `collide.mjs`).
  **Captions (2026-12-03):** `videos/longyearbyen/captions.ass` (viral style: 70 cards, current word yellow, key words bigger/mint via `video.json captionKeys`, size 104, y 1290); `run.mjs` burns it in at encode, no re-render of frames; regenerate with `python3 tools/captions.py videos/longyearbyen`. `video.json` thumbnail text is now "NO|BURIALS!".
  **Logic check (no WebGL):** `node videos/longyearbyen/collide.mjs` runs every frame and flags characters standing inside the fuselage, wing, engines, belt loader, airstairs, hut, porch posts or the miners' crosses (currently clean). `node` smoke test of camAt/actorsAt for all frames passed.
  Contrast tuned against Ref-1..3 (`tools/lookstats.py`); the snow/mountain rework after the photo references has NOT been re-measured. Known gaps: only ~70 stills were look-checked (last full 0-24.5 s checkpoint sheet was before the final plane-lettering / tree fixes), no motion review, no full render on this machine; close-ups 14 % (target 3 %); the cabin shot is a horizontal strip in a vertical frame. The user asked to stop rendering here (software WebGL is ~12 s/frame): render on the render machine with `git pull && node run.mjs longyearbyen`.

## 8. User preferences (follow these)
* English by default; concise answers; show contact sheets/thumbnails (SendUserFile) instead of long descriptions.
* **Give scripts and ideas in chat, not in .md files.** Every script comes with its ElevenLabs block (see §2 step 2).
* If a script feels flat ("not very engaging"), rework it with the cartoon-audio-short skill's structure before showing it.
* **Don't ask unnecessary questions; don't stop mid-task** ("it's too much time"). Ask only for the idea pick / push approval / voice upload.
* **Animation style: the house look in `STYLE.md` every time** (the user approved the airport-esim result: "the animation is good").
* Calm, smooth sound; captions only when asked (then "viral" style); thumbnails use 2–3 bold words + small tag.
* Render happens elsewhere → keep everything committed so `git pull && node run.mjs <video>` works; don't depend on this machine's local state.
* Keep the repo public-safe: no emails, tokens or personal details; the ElevenLabs voice files are committed (user accepted a public repo).
