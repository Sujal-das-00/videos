"""Sound for Blue Grotto (37.80 s): sunny groove -> comic squeeze -> hushed cave entry (music dies on 'heads down!') -> riser -> awe at the glowing blue
-> storm gag -> warm ending. Run:  npm run audio -- blue-grotto   (stems -> mix_raw.wav, levels locked to the voice)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "audio"))
from kit import Score, Foley, render_stems

DURATION = 1134 / 30
F = lambda frame: frame / 30
score = Score(bpm=96, key="G", scale="major_pent", seed=4, drums=False, fade_in=3.0)   # calm acoustic bed, no percussion, smooth swell-in
score.sections([
    (0.00, 10.70, "warm"),         # soft pad, gentle plucks: sunny Capri
    (10.70, 17.30, "drone"),       # music stops on "heads down!": hushed, only the cave and the chain
    (17.30, 19.36, "build"),       # "and then the cave opens up..." (pad + rising plucks, no drums)
    (19.36, 31.00, "warm"),        # glowing blue: awe, bells, pad
    (31.00, 34.27, "light"),       # waves too rough
    (34.27, DURATION, "warm"),     # best view in Capri
])
fx = Foley(seed=6)
# Calm and sparse: a few soft, meaningful sounds only. SFX sit well under the music (video.json: sfxDb).
fx.lap(F(0), F(500), 0.07, 0.5); fx.lap(F(519), F(410), 0.05, 0.4)                     # very quiet water bed
fx.swish(F(66), 0.3, 0.22)                                                              # everyone lies down
fx.bell(F(124), 523, 0.22, 2.0, 0.3)                                                    # "It's the Blue Grotto"
fx.pop(F(214), 520, 0.2); fx.pop(F(242), 560, 0.2); fx.pop(F(268), 600, 0.2)            # three people squeeze in
fx.swish(F(338), 0.3, 0.25)                                                             # "heads down!"
fx.splash(F(488), 0.22, 0.7)                                                            # boat slips under the rock
fx.chain(F(452), F(52), 0.20, 0.30)                                                     # a few soft chain clinks
fx.chime(F(521), 0.35)                                                                  # the cave opens up
fx.sparkle(F(582), 0.18, 4, 0.8, 2400)                                                  # "glowing blue!"
fx.sparkle(F(880), 0.16, 4, 0.8, 2400)                                                  # "only blue gets through"
fx.thunder(F(934), 0.35, 2.5)                                                           # the sea gets rough
fx.chime(F(1110), 0.4)                                                                  # warm ending
render_stems(os.path.dirname(os.path.abspath(__file__)), DURATION, score, fx)
