"""Sound for Matera (74.45 s): a very quiet, drum-free music bed (video.json "musicDb": -20 = 10 % of the voice) with a few soft, meaningful sound effects
(video.json "sfxDb": -18). The voice is never edited; tools/mix.py locks both stems against it. Run:  npm run audio -- matera"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 2233 / 30
F = lambda frame: frame / 30
score = Score(bpm=84, key="D", scale="major_pent", seed=11, drums=False, fade_in=3.0)   # calm acoustic bed, no percussion, smooth swell-in
score.sections([
    (0.00, 5.90, "light"),         # the absurd hook: a gentle, curious pluck
    (5.90, 14.00, "warm"),         # 1952, the cave families
    (14.00, 17.30, "drone"),       # disease: hushed, almost nothing
    (17.30, 22.80, "build"),       # the law, "everybody out", the shame
    (22.80, 33.90, "light"),       # the donkey gag
    (33.90, 46.90, "drone"),       # the clerk, the silent town, years pass
    (46.90, 56.20, "build"),       # "but here's the strange part", artists, nobody modernized it
    (56.20, 69.20, "warm"),        # saved, UNESCO, hotels, the trip
    (69.20, 72.90, "drone"),       # the clerk's line comes back
    (72.90, DURATION, "warm"),     # book one for the night
])
fx = Foley(seed=13)
# --- hook / today ---
fx.steps(F(8), 2.4, 0.5, 0.10)                                                            # farmer carries the table out
fx.coins(F(126), 3, 0.09, 0.22, 2500); fx.sparkle(F(132), 0.16, 3, 0.6, 2600); fx.bell(F(150), 880, 0.12, 1.4)   # tourist pays, gets the key
fx.sparkle(F(172), 0.12, 3, 0.8, 2400)                                                    # asleep in a cave bed
fx.pop(F(205), 620, 0.16)                                                                 # "1952" calendar pops
for fr, f0 in [(271, 520), (280, 560), (290, 600), (300, 640), (310, 580), (318, 620)]: fx.pop(F(fr), f0, 0.10)   # families greet from the doors and windows
fx.pop(F(380), 480, 0.10)                                                                 # hen hops on the kid's head
# --- the law ---
for fr in (536, 548, 560): fx.thunk(F(fr), 90, 0.35, 0.22)                                # hammer on the notice
fx.swish(F(580), 0.4, 0.14)                                                               # "everybody out"
fx.whoosh(F(624), 0.5, 0.18, -0.4, 0.4, 0.5); fx.stamp(F(632), 0.5); fx.thunk(F(632), 70, 0.3, 0.3)   # SHAME stamp
# --- loading the donkey ---
fx.swish(F(704), 0.45, 0.16); fx.thunk(F(735), 70, 0.5, 0.3); fx.boing(F(739), 0.18)       # table lands
fx.swish(F(763), 0.3, 0.14); fx.thunk(F(774), 80, 0.4, 0.25)                               # bed lands
for fr, f0 in [(790, 700), (806, 740), (822, 780)]: fx.pop(F(fr), f0, 0.12)                # three chickens hop on
fx.steps(F(840), 1.7, 0.42, 0.10)                                                         # the walk
fx.pop(F(912), 480, 0.14)                                                                 # "!" at the stairs
fx.thunk(F(950), 60, 0.55, 0.45); fx.boing(F(954), 0.22); fx.swish(F(952), 0.3, 0.14)      # the donkey sits down
fx.sparkle(F(1004), 0.10, 3, 0.6, 2400)                                                   # a pat, a heart
# --- the clerk ---
fx.paper(F(1046), 0.3, 0.14); fx.stamp(F(1052), 0.6); fx.thunk(F(1052), 70, 0.35, 0.3)    # stamp on the papers
# --- the silent town ---
fx.air(F(1165), 4.5, 0.05, "night")                                                       # a thin wind through the empty street
for k in range(4): fx.pop(F(1266 + k * 9), 360 + k * 40, 0.08)                            # calendar pages: years pass
# --- artists ---
fx.steps(F(1301), 1.7, 0.5, 0.08); fx.sparkle(F(1330), 0.12, 3, 0.7, 2500); fx.sparkle(F(1390), 0.12, 3, 0.7, 2500)
fx.pop(F(1425), 700, 0.12)                                                                # "?"
fx.pop(F(1480), 760, 0.12)                                                                # "!"
fx.steps(F(1515), 0.9, 0.5, 0.08); fx.steps(F(1548), 0.6, 0.5, 0.08)                      # the builder arrives, gives up
# --- other towns, frozen, saved ---
fx.whoosh(F(1572), 0.4, 0.15, -0.4, 0.4, 0.5); fx.thunk(F(1580), 70, 0.5, 0.35); fx.paper(F(1588), 0.5, 0.12); fx.pop(F(1612), 420, 0.14)   # old house falls, grey box rises
fx.bell(F(1636), 330, 0.10, 2.2); fx.hiss(F(1654), 0.7, 0.07)                              # the clock stops, frost
fx.sparkle(F(1716), 0.2, 5, 0.9, 2400); fx.chime(F(1722), 0.3)                            # "abandoned is what saved it": the sticker peels off
# --- UNESCO, hotels, the trip ---
fx.pop(F(1766), 600, 0.14); fx.chime(F(1782), 0.3); fx.sparkle(F(1794), 0.16, 6, 1.0, 2600)
fx.bell(F(1870), 660, 0.14, 1.6); fx.creak(F(1894), 0.45, 0.10)                           # hotel sign, a door opens
fx.whoosh(F(1930), 1.7, 0.14, -0.5, 0.5, 0.6)                                             # the plane
fx.engine_idle(F(1990), 0.9, 0.08); fx.hiss(F(2006), 0.4, 0.08)                           # the bus arrives and opens its door
fx.steps(F(2026), 0.8, 0.5, 0.08); fx.shutter(F(2058), 0.22)                              # sunrise walk, a photo
fx.thunk(F(2100), 70, 0.25, 0.25)                                                         # the clerk's face falls
fx.sparkle(F(2192), 0.12, 4, 0.8, 2500); fx.chime(F(2204), 0.3)                           # book one for the night
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
