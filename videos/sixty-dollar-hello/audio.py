"""Sound for The Sixty Dollar Hello (46.03 s): playful bed -> stamp sting -> hush while the phone sneaks -> tense coin-tick build -> carefree gelato ->
held silence on the second stamp -> creeping drone for the receipt -> warm lift for the eSIM -> comic scale crash -> warm ending.
Calm and sparse, drum-free (voice is never edited; levels are locked to the voice by tools/mix.py). Run:  npm run audio -- sixty-dollar-hello"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1381 / 30
F = lambda frame: frame / 30
score = Score(bpm=100, key="C", scale="major_pent", seed=7, drums=False, fade_in=2.0)
score.sections([
    (0.00, 3.00, "light"),          # hook: sunny Rome, a wave
    (3.00, 4.10, "drone"),          # stamp lands, a beat of nothing
    (4.10, 8.50, "light"),          # landing, the ciao reaches Mom
    (8.50, 10.90, "drone"),         # "my phone had been busy too": hush
    (10.90, 17.70, "build"),        # icons swarm out, coins tick away
    (17.70, 20.40, "light"),        # gelato, carefree
    (20.40, 23.50, "drone"),        # the week passes, the bill arrives
    (23.50, 24.40, "silent"),       # held beat after the second stamp
    (24.40, 29.00, "drone"),        # receipt diagram, the phone creeps
    (29.00, 38.60, "warm"),         # Lia, the eSIM: warm and clear
    (38.60, 41.40, "light"),        # the scale gag
    (41.40, DURATION, "warm"),      # "next time" and the end card
])
fx = Foley(seed=9)
# --- hook / landing ---
fx.stamp(F(92), 0.6); fx.sting(F(92), 0.4)                                   # $60 stamp #1
fx.whoosh(F(128), 1.6, 0.18, -0.6, 0.6, 0.6)                                 # the plane overhead
fx.pop(F(176), 560, 0.2); fx.swish(F(197), 0.25, 0.2); fx.pop(F(199), 700, 0.2)   # tap, "ciao!" bubble
fx.chime(F(223), 0.25); fx.sparkle(F(232), 0.14, 3, 0.6, 2600)                # Mom's phone buzzes, heart
# --- the phone gets busy ---
for fr, f0 in [(325, 520), (346, 600), (363, 680), (395, 760), (421, 540), (447, 620), (470, 700), (488, 780)]: fx.pop(F(fr), f0, 0.16)   # each icon pops out
fx.coin(F(334), 2300, 0.16); fx.coin(F(372), 2500, 0.16); fx.coin(F(430), 2700, 0.16); fx.coin(F(500), 2900, 0.16)                  # coins tick away
fx.pop(F(447), 380, 0.18)                                                      # ROAMING tag
fx.paper(F(590), 0.25, 0.2); fx.boing(F(596), 0.3)                             # the scoop falls
# --- the bill ---
fx.paper(F(615), 0.3, 0.18); fx.slide(F(655), 0.5, 0.2)                        # calendar flips, envelope slides under the door
fx.paper(F(676), 0.5, 0.3)                                                     # receipt unrolls
fx.stamp(F(706), 0.7); fx.boom(F(706), 0.4, 1.4)                               # $60 stamp #2, then silence
fx.thunk(F(716), 70, 0.35, 0.25)                                               # Sam hits the floor
fx.pop(F(750), 600, 0.12); fx.pop(F(765), 640, 0.12); fx.pop(F(778), 680, 0.12)   # bars appear on the receipt
fx.cloth(F(820), 0.5, 0.12)                                                    # the phone creeps behind Sam
# --- Lia and the eSIM ---
fx.whoosh(F(880), 1.4, 0.16, 0.6, -0.6, 0.6)                                   # her plane
fx.pop(F(930), 560, 0.16); fx.pop(F(931), 600, 0.12)                           # two phones held up
fx.sparkle(F(962), 0.2, 5, 0.8, 2400); fx.chime(F(964), 0.3)                    # the Simclaire eSIM
fx.sparkle(F(1030), 0.16, 4, 0.7, 2600)                                        # installed tick
fx.pop(F(1062), 600, 0.14); fx.pop(F(1110), 640, 0.14); fx.pop(F(1130), 680, 0.14); fx.shutter(F(1148), 0.25)   # chat, map, price tick, selfie
# --- the scale and the ending ---
fx.thunk(F(1204), 70, 0.6, 0.4); fx.boing(F(1210), 0.4)                        # Sam's receipt crashes the scale
fx.sparkle(F(1262), 0.16, 4, 0.7, 2600); fx.pop(F(1275), 640, 0.16)           # Sam taps the eSIM, badge pops
fx.coins(F(1332), 4, 0.08, 0.2, 2500)                                          # he keeps his coins
fx.chime(F(1352), 0.45)                                                        # end card
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
