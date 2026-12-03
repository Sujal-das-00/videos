"""Sound for Longyearbyen (65.23 s, 1957 f): curious + energetic but calm and sparse. Light bed (no drums), a hush for the "You see," permafrost explanation,
warm bells for the mainland, a soft airport/ice/freezer SFX set. Run:  npm run audio -- longyearbyen   (stems -> mix_raw.wav, levels locked to the voice)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1957 / 30
F = lambda frame: frame / 30
score = Score(bpm=104, key="D", scale="major_pent", seed=9, drums=False, fade_in=2.0)   # gentle bed, no percussion
score.sections([
    (0.00, 3.30, "warm"),          # the dead catch a flight: curious, open
    (3.30, 14.30, "light"),        # the two-shot banter
    (14.30, 23.80, "groove"),      # "But it gets weirder": the plane, the lift, the legroom joke (soft pulse, no drums)
    (23.80, 35.20, "light"),       # the wild part: seven graves, the 1998 dig
    (35.20, 46.20, "drone"),       # "You see,": music stops for the permafrost explanation, only the ice and the hush
    (46.20, 49.60, "warm"),        # since 1950, somewhere warmer
    (49.60, 62.60, "light"),       # "that's the dream" / "no work is the best news"
    (62.60, DURATION, "warm"),     # this is Longyearbyen, Norway
])
fx = Foley(seed=7)
# beds: very quiet snow wind under the cemetery + plane scenes, a cold hush for the permafrost cut-away
fx.air(F(98), F(430) - F(98), 0.05, "wind"); fx.air(F(724), F(1062) - F(724), 0.05, "wind"); fx.air(F(1486), F(1957) - F(1486), 0.05, "wind")
fx.air(F(1062), F(1388) - F(1062), 0.035, "night")
fx.engine_idle(F(0), 3.0, 0.07)                                                         # small airliner idling at the apron
# hook: trolley, lift, coffin in, then the cut to the cemetery
fx.steps(F(8), 1.2, 0.5, 0.12); fx.slide(F(46), 1.1, 0.2)                              # trolley rolls up, the lift rises
fx.thunk(F(88), 90, 0.4, 0.3); fx.whoosh(F(94), 0.45, 0.25)
fx.riser(F(130), 1.5, 0.12)                                                             # "what's under the snow is the reason"
fx.pop(F(180), 560, 0.16); fx.pop(F(246), 480, 0.16)                                    # tourist asks, Rolf answers (soft ticks)
fx.thunk(F(262), 130, 0.4, 0.2); fx.sparkle(F(266), 0.22, 3, 0.3, 3600); fx.creak(F(268), 0.5, 0.12, 380)             # the shovel clanks off the frozen ground
fx.cloth(F(392), 0.35, 0.22); fx.cloth(F(405), 0.35, 0.22); fx.cloth(F(417), 0.3, 0.2)  # Rolf polishes the shovel
fx.sparkle(F(420), 0.14, 3, 0.5, 2600)
# the plane scenes
fx.whoosh(F(430), 0.5, 0.22); fx.steps(F(432), 1.2, 0.5, 0.1); fx.slide(F(488), 1.5, 0.18)  # wheelchair rolls, the lift rises
fx.pop(F(560), 620, 0.16)                                                               # he waves from the door
fx.sting(F(649), 0.22); fx.pop(F(662), 520, 0.18)                                       # cut into the cabin: squeezed in
fx.boing(F(676), 0.2); fx.engine_idle(F(692), 1.3, 0.1); fx.whoosh(F(700), 0.7, 0.22)  # the coffin has the legroom, plane rolls away
# the wild part
fx.whoosh(F(724), 0.5, 0.22)
for i in range(7): fx.pop(F(784 + i * 16), 520 + 40 * i, 0.14)                          # seven helmets light up
fx.thunk(F(925), 80, 0.3, 0.25); fx.thunk(F(945), 80, 0.3, 0.25); fx.thunk(F(965), 80, 0.3, 0.25)   # digging
fx.sparkle(F(990), 0.16, 4, 0.8, 2400); fx.pop(F(1022), 700, 0.16)                      # the vial glows, a question mark
# permafrost: "You see," - stop, then ice
fx.sting(F(1062), 0.28); fx.chime(F(1072), 0.28)                                        # night-blue, aurora
fx.hiss(F(1190), 0.9, 0.18); fx.creak(F(1182), 1.2, 0.22, 190)                          # the freezer door swings open
fx.thunk(F(1212), 70, 0.3, 0.35); fx.sparkle(F(1260), 0.12, 4, 0.8, 3000)               # frost on the coffin
fx.pop(F(1344), 640, 0.14)                                                              # a sleeping germ in ice
# mainland: warm bells
fx.whoosh(F(1388), 0.45, 0.2); fx.bell(F(1394), 523, 0.22, 2.2, 0.2); fx.bell(F(1430), 659, 0.18, 2.0, -0.2)
# the dream / best news
fx.whoosh(F(1486), 0.45, 0.2); fx.pop(F(1522), 700, 0.16); fx.pop(F(1632), 600, 0.16)
# the dead catch a flight: a plane crosses the sky, Zzz, the shovel shines, the sign pops up
fx.whoosh(F(1692), 1.8, 0.2, 0.6, -0.6); fx.sparkle(F(1814), 0.16, 4, 0.8, 2600); fx.sparkle(F(1852), 0.12, 3, 0.5, 3000)
fx.pop(F(1892), 480, 0.2); fx.chime(F(1930), 0.3)
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
