"""One import for a video's audio.py:   from kit import Score, Foley, render_stems"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, midi_hz, secs                       # noqa: E402,F401
from music import Score, MOODS, KEYS, SCALES            # noqa: E402,F401
from foley import Foley, render_stems                    # noqa: E402,F401
