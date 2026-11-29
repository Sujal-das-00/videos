#!/usr/bin/env python3
"""Level-locked mix:  python3 mix.py voice.mp3 music.wav sfx.wav [--out mix_raw.wav]
Voice is untouched (gain 1.0). Music = exactly 50 % of the voice's gated RMS (-6.02 dB).
SFX = 50 % of the voice's gated RMS, additionally capped so SFX peaks stay <= 0.7x the voice peak.
No ducking, no compression: one linear gain per stem. finish.sh adds the single overall gain + peak limiter."""
import sys, subprocess, wave, numpy as np
SR = 48000
args = [a for a in sys.argv[1:] if not a.startswith("--")]
out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "mix_raw.wav"
if out in args: args.remove(out)
voice_f, music_f, sfx_f = args[:3]

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def gated_rms(x, abs_gate_db=-50.0):
    """RMS over 400 ms blocks (100 ms hop). Blocks below the absolute gate, or more than 10 dB under the
    mean of the remaining blocks, are ignored (BS.1770-style two-stage gate, no K-weighting)."""
    b, h = int(.4 * SR), int(.1 * SR)
    if len(x) < b: return float(np.sqrt(np.mean(x ** 2)) + 1e-12)
    p = np.array([np.mean(x[i:i + b] ** 2) for i in range(0, len(x) - b + 1, h)])
    keep = p > 10 ** (abs_gate_db / 10)
    if not keep.any(): return float(np.sqrt(p.mean()) + 1e-12)
    keep &= p > p[keep].mean() * 10 ** (-10 / 10)
    return float(np.sqrt(p[keep].mean()))

db = lambda v: 20 * np.log10(max(v, 1e-12))
voice, music, sfx = load(voice_f), load(music_f), load(sfx_f)
N = len(voice)
fit = lambda s: np.pad(s, (0, max(0, N - len(s))))[:N]
music, sfx = fit(music), fit(sfx)

vr, vp = gated_rms(voice), float(np.abs(voice).max())
gm = 0.5 * vr / gated_rms(music)
gs = 0.5 * vr / gated_rms(sfx)
sp = float(np.abs(sfx).max()) * gs
if sp > 0.7 * vp: gs *= 0.7 * vp / sp                       # peak cap
mix = voice + music * gm + sfx * gs

print(f"voice  gated RMS {db(vr):6.2f} dBFS  peak {db(vp):6.2f} dBFS")
print(f"music  gated RMS {db(gated_rms(music * gm)):6.2f} dBFS  = {db(gated_rms(music*gm)) - db(vr):+.2f} dB vs voice  (target -6.02)")
print(f"sfx    gated RMS {db(gated_rms(sfx * gs)):6.2f} dBFS  = {db(gated_rms(sfx*gs)) - db(vr):+.2f} dB vs voice  (<= -6.02)   peak {np.abs(sfx*gs).max() / vp:.2f}x voice peak (<= 0.70)")
print(f"mix peak {db(float(np.abs(mix).max())):.2f} dBFS (finish.sh applies one linear gain + limiter)")
fade = int(.04 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_f32le", out], input=mix.astype(np.float32).tobytes(), check=True)
print("wrote", out, f"{N / SR:.2f}s")
