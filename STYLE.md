# STYLE.md — the house look (approved by the user on 2026-12-02)

Every new video must look and move like **`videos/airport-esim`**, the reference implementation. Read this file before you build any `story.js` or `world.js`.
`npm run new -- <slug>` already starts from these defaults (`videos/_template`). The numbers come from measuring 20 viral reference shorts (github.com/mromidev/claude-animated-shorts, `references/reports/*.md`) and the user's own references (`~/Documents/Ref-1..3.mp4`). See `LOOK_GAP.md` and `BACKGROUND_STYLE.md` for the measurements behind each rule.

## 0. Ten rules
1. **Continuous camera, almost no cuts.** Shots in the same place glide into each other (`glideFrom`). Hard cut only on a flash sting. A change of place gets an 8-frame dissolve (`xfadeAt`). Target: ≤ 2 detected cuts per 10 s.
2. **Wide, not close.** Shot mix target: close-up 3 %, medium 25 %, full 30 %, wide 20 %, prop inserts about 20 %. Characters are small; the set carries the picture.
3. **Props get inserts reached by push-ins** (camera glides in to the prop, holds and glides out, inside the parent shot). Never cut to an insert.
4. **Blur is rare.** The background is clearly blurred on only about 13 % of frames (mostly the prop inserts, 8 px at 1080p). Medium shots get a light lens (3 px, near ×4) so a foreground object near the lens goes soft.
5. **A foreground object** (suitcase, plant, chair back) in about a third of the medium shots, partly out of frame and blurred.
6. **Premium light**: one sun from the side-back, cast shadows, sunbeams through skylights or windows as floor pools + faint shafts + drifting dust, cool violet fill, warm floor bounce, an S-curve grade with violet shadows and warm highlights, a lifted warm black, and a vignette.
7. **Edge shading like the reference**: characters use `edge: 1` (flat fill plus a crisp lavender crescent on the lower-left of the head and body, thick-thin plum outline). World ink is near-black, about 3 px, at strength 1.0. The set has trims and frames for the ink to follow.
8. **Backgrounds are a dressed corner of one specific place.** Use a bold floor pattern in perspective, colour-blocked walls in 2-3 complementary hues, 6-12 story props, and an opening (window, door, arch) onto a layered scene in haze. Never a blank wall or a flat painted backdrop.
9. **Calm crowd, lively world.** Extras hold still (no constant jiggle) but react on the story beats: heads turn to the speaker, a few gasp, someone glances. The world keeps moving: signs sway, a board flips, a clock turns, dust drifts, people cross the far background, a vehicle moves past the window.
10. **Measure, don't guess.** Run the tools in §8 on stills and hit the targets before telling the user it is done.

## 1. Camera (story.js)
- `rawCam(f)` = the shot's own keys via `camFromKeys` → scale the distance with a per-shot `ZOOM` and the lens with `FOVT` (target fov 44-54) / `KEYFOV`.
  Then `camAt(f) = glideFrom(rawCam, f, S, prevShot(S))` and blend in the inserts (`INS` list with `insW` envelope; see airport `story.js` lines ~105-130).
- Size every shot from its target frame fraction: visible character height = 2.1 / (2 · distance · tan(fov/2)). Close-up ≥ 0.58, medium 0.42-0.58, full 0.25-0.42, wide 0.12-0.25.
  Compute the ZOOM table with `node tools/zoomcalc.mjs <video> '{"shotId": 0.4, ...}'` (prints the multiplier for each shot's ZOOM) and check with `node tools/shotmix.mjs <video>`.
- Mark `cut: true` on a shot only if the stage changes (people appear, disappear or move) or on a flash sting. Before gliding, make the set persistent: everyone standing in a place is drawn in every shot of that place (airport: queue, clerk, woman, man).
- Insert push-ins: ramp in about 0.5 of the insert length (≤ 28 f), out ≤ 26 f, distance about 2-3.5 m from the prop, fov 30-34, slight lateral drift. Keep the move peak ≤ 40 px/f (the reference's typical glide is 14, snap zooms reach about 40).
- Dissolves at place changes: `export const xfadeAt = (f) => …{ from: a - 1, t }` (engine renders both and mixes). Remove white flashes at those frames.
- Every hold creeps (camFromKeys creep). Kicks are 7-frame flip-shakes. Rolls are 3-5° on drama only.

## 2. Light and grade (LIGHTS preset; all engine keys are opt-in and default to off)
Hall preset of the airport (start every interior from it, then recolour):
```js
const BASE = { az: -60, el: 34, sky: '#c2d0ff', ground: '#f6d2a4', hemi: 1.9, sun: '#ffdca8', sunI: 2.5, fog: '#cfd2ea', fogNear: 15, fogFar: 260,
  skyTop: '#3f80d6', skyHor: '#c9d6ee', sat: 1.15, vig: 0.8, shadowExt: 16, tint: '#ffffff',
  ink: 1.0, con: 0.3, shT: '#1c1236', hiT: '#fff0d8', lift: '#160a0c', cardShade: 0.9, cardLav: '#d6ccff' };
```
- `con` S-curve, `shT` violet added to the shadows, `hiT` warm highlight tint, `lift` warm black, `cardShade`/`cardLav` light-aware card gradient. Every one of them is neutral when missing, so old videos render pixel-identical.
- Sun from the side-back (az about -60, el 30-40); world.js uses the same az/el for its sunbeams (`SUN` + `toFloor`).
- Walls do not cast shadows (`cast: false`) so the sun reaches the interior. Signs use `MeshBasicMaterial` (self-lit, always readable).
- Characters inside a sunbeam get a warm HDR tint (`tintRGB` from `poolTint(x, z)`), those outside get a slightly cool one.
- Fog = the horizon colour, near 15 m, far about 260 m, so distant layers fade about 40 % toward the haze.
- Targets (interior, `tools/lookstats.py`): luma p50 about 0.45, lit chroma C* p50 about 28 (p90 about 55), highlight share about 0.2, warm lifted black, corner/centre about 0.66.

## 3. Characters (cast)
- Pass `edge: 1` in every `romanFront` option set (the airport's `P()` does it). The thick-thin outline is already in the cast.
- Expression swaps get a shaped blink automatically: wrap `actorsAt` as `build(f, T, depth)` and post-process at depth 0 (airport `story.js` lines ~300-316).
- Lip flaps only on quoted lines (`tal`). Narration gets nods and expressions.
- Extras: `bob: 0, tilt: 0`, a slow integer `headTilt`, and beat reactions (`BEATS`, `qExpr`). Glances use a 170-frame cycle so never everyone moves at once.

## 4. Sets and backgrounds (world.js)
- **Floor**: a bold pattern in perspective, for example a teal-and-cream checker with confetti flecks (`checker()` in airport `world.js`), planks or big tiles. The floor is darker than the subject band.
- **Walls**: colour-blocked: a darker wainscot below (teal), a warm field above (sand or mustard), an accent band (orange), a cream rail, skirting, pilasters with base and cap. Posters, a clock, framed pictures.
- **Ceiling**: calm, low-contrast boards and a few beams; round pendant lamps and glowing light panels (`glow(color, k)` = Basic material × k).
- **Opening onto depth**: build the wall in pieces around a real window or door and put a 3D scene behind it: near ground with detail (tarmac, taxi lines), mid objects (jets, terminal), far big shapes (tower, hangar, hills), all fading into the fog.
- **Sunbeams**: skylight quads in the ceiling (HDR white), floor pools by projecting each corner along the sun (`toFloor`), faint shaft walls, dust motes as one merged quad mesh with a round texture. Everything additive gets `ndSkip`, `depthWrite: false` and a low `renderOrder` (never a transparent plane that writes depth in front of cards).
- **Micro-animation in `update(S, f)`**: hanging signs sway (±2°), a departures board flips a row every 150 f, the clock redraws every 15 f, the jet taxis across the window, the dust drifts.
- Story props: 6-12 per place (kiosk with striped awning, benches, plants, carts, stanchions with belts).
- Background-band targets (`tools/bgstats.py`, `tools/blurstats.py`): flat share about 0.6-0.67, about 20 big shapes, top-third luma about 0.36, middle band brightest (about 0.44), bottom about 0.33, 4 colourful clusters, background saturation 0.36-0.45 (keep big signs and coloured blocks out of the upper band if it runs high).

## 5. Outline and ink
- World ink 1.0, near-black, crisp, about 3 px; no lines on wall-floor joints; drawn before the lens blur. Measured width with `tools/edgestats.py` on edge-mask renders (`HASH="#e"`).
- Painted texture lines (grout, boards) are soft tints, never a second line on a geometry edge.

## 6. Engine features this look uses (all opt-in, other videos unchanged)
`engine/motion.js`: `glideFrom`. `engine/main.js`: grade keys (`con`, `shT`, `hiT`), `cardShade`/`cardLav`, `tintRGB`, `xfadeAt` dissolve, `near` in `dofAt`. `engine/cast/roman.js`: `edge` option.
After any engine change, re-render one frame of another video and pixel-diff it against a render from before the change (max diff must be 0).

## 7. Build order for a new video
1. `npm run new -- <slug> "Title"` (template already has the preset, glide, inserts, dissolve, edge style, blink-on-swap, pool tint, sunbeam helpers).
2. Timing, then the set (§4), then the shots (§1) with the ZOOM/FOVT tables, inserts and dissolves.
3. Smoke test all frames (camAt/actorsAt for every frame with a stub T; no NaN, no exception).
4. Stills contact sheet → fix → measure (§8) → audio → captions/overlay if asked → thumbnail → youtube.md → dry run → memory → push command.

## 8. Measuring (run on 8-20 stills)
```bash
node tools/camstats.mjs <video>          # cuts per 10 s, move speeds, push-ins
node tools/shotmix.mjs <video>           # close / medium / full / wide shares, blur share
python3 tools/lookstats.py now=<stills dir>     # tone, chroma, vignette, hue spread
python3 tools/bgstats.py now=<stills dir>       # background value structure, colour clusters
python3 tools/blurstats.py now=<stills dir>     # background blur share and strength, background elements
```
Compare with the reference columns in `LOOK_GAP.md`, `BACKGROUND_STYLE.md` §5-6.
