# Look gap: our shorts vs the measured reference (2026-12-01)

Reference = `github.com/mromidev/claude-animated-shorts` (the repo behind the video "How to Make Viral Animated Shorts Using Claude").
It ships seven measured reports (`references/reports/*.md`), 38 reference frames and 20 contact sheets, all measured from 20 viral shorts (32,337 frames).
The video itself could not be downloaded here (old `yt-dlp`), but it is the tutorial for the repo, so the repo's numbers are the data.

Ours = `airport-esim`, `millionaire-100`, `naples-suspended-coffee`: camera numbers from `story.js` (every frame), picture numbers from 19-21 rendered frames each (one per 3 s, mid-shot).

Tools (re-run after every fix): `node tools/camstats.mjs <video>` · `node tools/shotmix.mjs <video>` · `python3 tools/lookstats.py LABEL=<frames dir> ...`

## 1. Camera and editing

| Measure | Reference | airport | millionaire | naples |
|---|---|---|---|---|
| **Hard cuts per 10 s** | **0-1 per whole video** (continuous moves, flashes, dissolves) | 3.2 (18) | 4.0 (25) | 6.0 (35) |
| Hold / drift / move (px/f at 720p) | 10 / 24 / 65 % | 6 / 19 / 74 | 5 / 18 / 77 | 3 / 16 / 81 |
| Median speed | 3.6 px/f | 5.0 | 6.3 | 6.8 |
| Move peak (median) | 13.7 px/f | 13.6 | 17.1 | 20.6 |
| Move attack / release | 10 f / 10 f | 27 / 29 | 23 / 19 | 15 / 15 |
| Quiet-frame push-in (share of zoom that pushes in) | 83 %, median 0.14 %/f | 70 %, 0.14 | 63 %, 0.13 | 87 %, 0.13 |
| Roll moves per 10 s | 3.2 | 0.7 | 2.2 | 1.4 |

Reading: our camera *glide quality* is already close to the reference (speeds, push-ins). What differs is **editing**: we cut to a new set-up every 2-3 s; the reference lives in one continuous space and flies the camera from subject to subject.

## 2. Shot size, DOF, composition

| Measure | Reference | airport | millionaire | naples |
|---|---|---|---|---|
| **Close-up share** (character > 58 % of frame height) | **3 %** | 38 % | 59 % | 52 % |
| Medium (42-58 %) | 27 % | 34 | 19 | 24 |
| Full (25-42 %) | 28 % | 11 | 19 | 15 |
| Wide + extreme wide | 20 % | 16 | 3 | 10 |
| Inserts (prop close-ups) | 22 % | ~few | few | few |
| DOF on (share of frames) | **~1/3** (CU/MS/inserts, 8-14 px), wides sharp | **100 %** (3-9 px) | 100 % (7) | 100 % (6.6) |
| Foreground objects in MS/CU | 38 % | none | none | none |
| Background sharpness vs subject (top-22 % / mid gradient energy, lower = blurrier) | 0.36 | 0.46 | **1.12** | 0.62 |
| Camera height | 0.79 x character, eye level 82 % | 1.3 m | 1.35 | 1.28 (ok) |

## 3. Colour, tone, light (reference "day" numbers from its grade report; frame-set numbers from `lookstats.py`)

| Measure | Reference | airport | millionaire | naples |
|---|---|---|---|---|
| Lit chroma C*ab p50 (ref day 33.8) | 32 | **4.3** | **14.7** | 34 (ok) |
| Saturation S p50 | 0.48 | **0.09** | 0.41 | 0.54 |
| Luma p50 (ref day 0.57) | 0.32 (mixed frames) | 0.69 | 0.37 | 0.36 |
| Highlight share Y > 0.7 | 0.12 | **0.46** | 0.12 | 0.12 |
| Vignette corner/centre (ref day 0.86, all 0.66) | 0.66 | **1.14** | 0.90 | 0.79 |
| Hue spread: orange / blue / red / violet share of saturated pixels | 26 / 33 / 12 / 5 % | 43 / 39 / 6 / 5 | 29 / **55** / 4 / 2 | **84** / 3 / 6 / 1 |
| Black point (RGB, ref is lifted & warm) | 15,12,11 | 1,21,0 | 10,20,3 | 20,17,0 |

Reading: airport is washed out (white hall, almost no colour); Naples is one-colour (orange/yellow); millionaire is a blue-teal wash. The reference always has **complementary contrast** (orange light against blue shadow / sky) and violet-tinted shadows.

## 4. Characters (reference characters report vs `engine/cast/roman.js`)
Already matched from the vendored spec: bean head, stick limbs (5.8 u stroke), plum thick-thin outline, 14 expressions, blinks every 0.5-2.3 s. Not the problem.
Open items: **blink on every expression swap**, **walk bob 3-7 % and lean 1-7 deg**, **faces rendered at brightness ~0.93** (ours go slightly grey under tint), **no idle sway on extras** (ours breathe/sway nonstop; the reference holds still except on acting beats).

## 5. Ranked fixes (impact on "looks plain")
1. **Fewer, longer, wider shots + one continuous world.** Target mix CU 3 / MS 27 / FS 28 / WS 20 / insert 22. Replace most hard cuts with camera moves through a connected set (airport hall to curb to lobby on one stage, or crossfade 6-8 f). Biggest change.
2. **Characters smaller, environment bigger.** The set carries the picture: depth cues (floor receding, ceiling/props, far background), characters in the middle third.
3. **Colour grade per light preset.** Warm key + violet/blue shadow, lifted warm blacks, vignette 0.85 day, saturation to lit C* ~34, sky top #5e93d9 over pale horizon. Airport and millionaire first.
4. **DOF on about a third of the frames only** (CU, MS, inserts, 8-14 px), wides sharp, plus foreground objects (rail, shoulder, prop) in 1/3 of MS/CU that the DOF blurs.
5. **Insert shots (22 %)**: the prop doing the joke (phone, bill, cup) as its own shot.
6. **Light shafts / window light pools** that also tint the characters (the reference's signature), bloom only on emissives.
7. Character polish: blink on swaps, walk bob/lean, face brightness, still extras.

Caveats: ink fraction from `lookstats.py` uses my own ink mask (thin dark lines) and is not comparable to the repo's 2.3 %; reference frames in the repo are 38 mixed day/night/interior stills, so the report's per-lighting tables are used for tone targets; the camera "cut" detector flags jumps > 150 px/f or a shot-id change with a > 60 px/f jump.

## 6. Progress log

### 2026-12-01: fixes 1 + 2 (continuous camera, wider shots) + fix 4 (limited blur), all three videos
New engine helper `glideFrom` in `engine/motion.js`: instead of a hard cut, the camera glides from the previous shot's last pose into the next shot's pose (18-48 f, length scales with distance) when both shots are in the same place and the shot has no `cut: true` flag. Each story keeps a `FOVT` (lens) + `ZOOM` (distance) table that gives every shot a target size, `BLUR` limits lens blur to the intimate medium shots, and `airport-esim` now has a persistent set (queue, clerk, woman and man are always drawn in the hall, the woman walks between her spots) so nobody pops in during a glide. Airport hall also got wall colour, an orange band, ceiling beams and hanging signs for the wide frames.

| | before (cuts/10 s · CU % · MS · FS · WS+EWS · blur on) | after |
|---|---|---|
| airport-esim | 3.2 · 38 · 34 · 11 · 16 · 100 % | **1.4 · 4 · 21 · 38 · 37 · 37 %** |
| millionaire-100 | 4.0 · 59 · 19 · 19 · 3 · 100 % | **1.1 · 4 · 15 · 50 · 32 · 25 %** |
| naples-suspended-coffee | 6.0 · 52 · 24 · 15 · 10 · 100 % | **3.8 · 7 · 21 · 47 · 25 · 31 %** |
| reference | 0-1 per video · 3 · 27 · 28 · 20 · ~33 % | |

Camera speed stats stay in the reference range (median 5.6-6.8 px/f, move peak 14-20 px/f). Remaining cuts are real changes of place, flash stings, or (Naples) shots whose characters move or appear between shots.
Open: Naples needs a restaging pass (persistent barista/tourist/stranger like the airport hall) to lose its remaining cuts; place changes should become 6-8 f crossfades; colour grade (fix 3), insert shots (5), light pools (6) are not started.
