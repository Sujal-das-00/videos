"""Sound for Giethoorn (73.87 s = 2216 f): calm, sunny, drum-free bed; sparse soft effects tied to what happens on screen (water, footsteps, shovels, bridge bumps,
boat hop, duck, chalk). The voice is never touched. Run:  npm run audio -- giethoorn   (stems -> mix_raw.wav, levels locked to the voice)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 2216 / 30
F = lambda frame: frame / 30
score = Score(bpm=100, key="C", scale="major_pent", seed=7, drums=False, fade_in=3.0)
score.sections([
    (0.00, 20.0, "warm"),          # the water village: soft pad, gentle plucks
    (20.0, 31.0, "light"),         # but it gets weirder (goat horns legend)
    (31.0, 48.8, "light"),         # bridge gag, boat ride
    (48.8, 60.0, "warm"),          # "You see," centuries ago: warm and slow
    (60.0, 67.0, "light"),         # how to visit
    (67.0, DURATION, "warm"),      # he found something better
])
fx = Foley(seed=9)
# water bed under the canal scenes (very quiet), nothing in the bog
fx.lap(F(0), F(1467), 0.06, 0.5); fx.lap(F(1802), F(414), 0.06, 0.5)
fx.steps(F(224), 2.4, 0.30, 0.28)                                                       # tourist walks in dragging the suitcase
fx.swish(F(420), 0.3, 0.22)                                                             # Jaap sweeps a hand over the canal
fx.swish(F(540), 0.3, 0.22)                                                             # points at the boat
fx.sparkle(F(648), 0.16, 4, 0.8, 2400)                                                  # the GIETHOORN sign
for k in range(5): fx.thunk(F(700 + 14 * k), 90, 0.22, 0.18)                           # settlers dig
fx.pop(F(736), 460, 0.30, 0.16); fx.sparkle(F(742), 0.18, 4, 0.8, 2400)                 # goat horns pop out of the mud
fx.swish(F(765), 0.3, 0.2)                                                              # horns lifted up
fx.sparkle(F(872), 0.18, 4, 0.8, 2400)                                                  # the flag
fx.steps(F(936), 2.0, 0.30, 0.25); fx.thunk(F(960), 70, 0.22, 0.2); fx.thunk(F(978), 70, 0.22, 0.2)   # suitcase bumps over the first bridge
fx.thunk(F(1002), 70, 0.25, 0.2); fx.slide(F(1013), 0.5, 0.25); fx.thunk(F(1031), 80, 0.3, 0.25)       # second bridge wins
fx.bell(F(1072), 700, 0.16, 1.2, 0.0)                                                   # phone: no road found
fx.coin(F(1128), 2600, 0.18, 0.0, 0.4)                                                  # the key
fx.thunk(F(1152), 80, 0.28, 0.2); fx.splash(F(1155), 0.2, 0.6)                          # steps into the boat
fx.lap(F(1176), F(300), 0.09, 0.9)                                                      # wake
fx.pop(F(1236), 520, 0.22, 0.12); fx.pop(F(1252), 470, 0.22, 0.12); fx.pop(F(1268), 540, 0.22, 0.12)   # the duck complains
fx.whoosh(F(1372), 0.7, 0.14, -0.3, 0.3)                                                # under the bridge
for t in (1590, 1610, 1630, 1648): fx.splash(F(t), 0.14, 0.7)                            # channels fill with water
for k in range(5): fx.pop(F(1658 + 8 * k), 480 + 40 * k, 0.2, 0.14)                     # houses pop up on their islands
fx.creak(F(1750), 0.5, 0.2); fx.sparkle(F(1792), 0.16, 4, 0.8, 2400)                    # bridges appear
fx.paper(F(1832), 0.3, 0.2); fx.paper(F(1870), 0.3, 0.2); fx.paper(F(1908), 0.3, 0.2)   # chalk on the board
fx.whoosh(F(1925), 0.8, 0.12, 0.5, -0.5); fx.whoosh(F(1945), 0.8, 0.12, 0.5, -0.5)      # the tour boats arrive
fx.coin(F(1992), 2600, 0.18, 0.0, 0.4)                                                  # rent a boat
fx.lap(F(1965), F(251), 0.09, 0.9)
fx.sparkle(F(2086), 0.16, 4, 0.8, 2400); fx.chime(F(2166), 0.3)
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
