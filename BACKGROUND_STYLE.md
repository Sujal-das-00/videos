# Background style guide (measured from the reference study, 2026-12-01)

Sources: mromidev/claude-animated-shorts (depth, lighting, outlines, textures reports; 38 reference frames and 20 contact sheets) plus `tools/bgstats.py` / `tools/lookstats.py` / `tools/edgestats.py` on those frames. Numbers are medians over the 38 frames unless noted.

## 1. How the reference designs a background
- **A dressed corner of one specific place, not a corridor.** The background is a near wall 58 % of the time (mid distance 23 %, far 20 %). Rooms are seen from inside a corner: back wall plus side wall plus a strong floor pattern in perspective (green/teal-and-white checker, plank deck, tile with confetti speckles).
- **Colour blocking with 2-3 dominant hues, usually complementary**: yellow wall + teal furniture + red accents; indigo night + warm window glow; green tile wall + a yellow diagonal light shaft. Dominant saturation about 0.48, 4 colourful clusters per frame, darkest cluster about 0.13 (rich darks, no grey).
- **Value structure**: top third 0.36, middle third 0.44 (the subject band is the brightest), bottom third 0.33 (floor is darker than the middle). Corners darken to 0.66 of the centre (strong vignette). Day tone median luma 0.57; shadows are lifted and violet (not black or brown).
- **Many readable story props per scene** (6-12): wall clock, calendar, framed pictures, round pendant lamp, rug, stacks of cash, scattered papers, signs. Props have bold outlines and simple bevelled shapes. Walls carry a pattern (tile rows, wallpaper dots, wainscot, posters); nothing is a blank plane.
- **Light**: a key from the side-back, coloured bounce, windows that glow, light shafts and pools drawn as flat translucent diagonal shapes that also tint the characters, sun disc/bloom only on real emissives.

## 2. Depth and blur
- Lens blur on about a third of the frames only: close-up 4.2, medium 4.0, full 2.7, wide 1.9 (sigma at 720p; about 12 px / 12 px / 8 px / 6 px radius at 1080p). Establishing and most full shots are sharp.
- A blurred foreground object in 38 % of medium and close shots (rope, hat brim, lamp, window bars), at 0.3-0.5 x the focus distance, covering 10-25 % of a frame edge.
- Aerial perspective: skyline objects are pulled about 40 % toward the horizon colour; fog colour = horizon colour; day sky is deep blue at the top (#5e93d9) over a pale horizon (low/upper luminance 1.28).
- Camera at about 0.8 x character height; horizon at 0.45 of the frame; characters in the middle third.

## 3. Outlines
- World ink: near-black (#0b0a0c), crisp, about 3 px wide at 1080p for silhouettes and depth jumps, about 2.2 px for creases, nearly constant with distance; none on wall/floor joints indoors; drawn before the blur so it blurs with the background.
- Painted texture lines (grout, planks, mortar) are soft dark tints 1.2-2 px wide, never a second line on a geometry edge.
- Characters: their own thick-thin plum outline (about 4.6 px), flat fills with a crisp lavender crescent along the lower-left edge.

## 4. Where the airport hall stands now (6 stills) and what to change
| | reference | airport now |
|---|---|---|
| bottom third luma | 0.33 | 0.55 (floor too pale) |
| corner/centre | 0.66 | 0.82 |
| dominant saturation | 0.48 | 0.37 |
| darkest cluster | 0.13 | 0.24 |

Planned rebuild (not done yet): bold teal-and-cream checker floor with confetti flecks (darker, in perspective); colour-blocked walls (mustard back wall, teal wainscot, cream upper side walls); round pendant lamps; an animated wall clock; a striped-awning coffee kiosk and more props; violet haze fog (fog near 10 m, far 70 m); vignette raised (vig about 1.3); keep the sun pools so the subject band stays the brightest.

## 5. Result of the airport rebuild (8 stills, `tools/bgstats.py`)
| | reference | before | now |
|---|---|---|---|
| bottom third luma | 0.33 | 0.55 | 0.41 |
| corner/centre | 0.66 | 0.82 | **0.65** |
| colourful clusters | 4 | 2-4 | **4.5** |
| top third luma | 0.36 | 0.36 | 0.37 |
| dominant saturation | 0.48 | 0.37 | 0.39 |
| darkest cluster | 0.13 | 0.24 | 0.19 |
Done: bold teal-and-cream checker floor with confetti, mustard back wall above the teal wainscot, round pendant lamps, a wall clock whose hands turn, a striped-awning coffee kiosk, violet haze (fog 10-75 m), vignette 0.8, saturation 1.25, hemi 1.9. Still short of the reference: the floor is lighter than its 0.33, saturation is a little low, and the middle band (0.41) is not yet the brightest third (0.44). Only the airport uses this look; the other videos are unchanged.

## 6. Background blur and background elements, matched (2026-12-02, `tools/blurstats.py`)
Measured on both reference sets with one tool at one scale (every frame resampled to 540 px wide; blur = defocus sigma at 720 px from the gradient ratio at edges; background = 6-30 % of the height). "YOURS" = 95 frames from ~/Documents/Ref-1..3.mp4 (one every 2 s).

| | repo refs | your refs | airport before | airport now |
|---|---|---|---|---|
| frames with a clearly blurred background (sigma720 > 1.2) | 13 % | 13 % | 38 % | **10 %** |
| background sigma when blurred | 1.52 | 1.66 | 1.61 | 1.9 (insert lens then lowered 10 to 8 px) |
| background sigma p90 | 1.36 | 1.24 | 1.86 | **1.24** |
| flat (calm) share of the background | 0.67 | 0.59 | 0.59 | **0.65** |
| big colour shapes in the background band | 20.5 | 22 | 19 | 18.5 |
| fine-detail share | 0.15 | 0.18 | 0.19 | 0.23 |
| background saturation | 0.45 | 0.36 | 0.52 | 0.57 |

Changes: lens blur only in the prop inserts (8 px at 1080p) plus a light lens (3 px, near x4) in the medium shots so the foreground suitcase goes soft while the room stays sharp; the back wall now has a real window opening onto a 3D apron in depth (tarmac with taxi lines, three parked jets, a terminal with jet bridges, a control tower, a hangar, hills in the haze; the small jet taxis across the window); haze fog 15-260 m in the horizon colour, deeper sky; calmer ceiling (low-contrast boards, half the beams in a soft colour); less saturated mustard wall; saturation 1.15.
Still above the references: fine detail (0.23 vs 0.15-0.18) and background saturation (0.57 vs 0.36-0.45), mostly the yellow SIM CARDS sign and the coloured blocks in the upper band.
