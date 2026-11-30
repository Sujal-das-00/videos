#!/usr/bin/env python3
"""Level-locked mix:  python3 tools/mix.py voice.mp3 music.wav sfx.wav [--out mix_raw.wav] [--no-music]
Voice is untouched (gain 1.0, centred). Music = 50 % of the voice's gated RMS (-6.02 dB) by default, or --music-db N (video.json "musicDb"; -20 = 10 % of the voice).
SFX = -6.02 dB by default, or --sfx-db N (a video can ask for calmer effects via "sfxDb" in video.json), additionally capped so SFX peaks stay <= 0.7x the voice peak.
Stems may be mono or stereo (stereo is kept). No ducking, no compression: one linear gain per stem.
The result is written as 16-bit stereo scaled to a -1 dBFS peak; run.mjs then applies the single loudness gain + limiter."""
import sys, subprocess, numpy as np
SR = 48000
argv = sys.argv[1:]; opt = {}
no_music = "--no-music" in argv                              # video.json "music": false -> voice + SFX only
if no_music: argv.remove("--no-music")
for k in ("--out", "--sfx-db", "--music-db"):
    if k in argv: i = argv.index(k); opt[k] = argv[i + 1]; del argv[i:i + 2]
args = argv; out = opt.get("--out", "mix_raw.wav"); sfx_db = float(opt.get("--sfx-db", -6.02)); music_db = float(opt.get("--music-db", -6.02))   # SFX level vs voice (gated RMS); music default -6.02
voice_f, music_f, sfx_f = args[:3]


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()


def mono(x): return x.mean(0)


def gated_rms(x, abs_gate_db=-50.0):
    """RMS over 400 ms blocks (100 ms hop); blocks below the absolute gate or 10 dB under the mean of the rest are ignored."""
    b, h = int(.4 * SR), int(.1 * SR)
    if len(x) < b: return float(np.sqrt(np.mean(x ** 2)) + 1e-12)
    p = np.array([np.mean(x[i:i + b] ** 2) for i in range(0, len(x) - b + 1, h)])
    keep = p > 10 ** (abs_gate_db / 10)
    if not keep.any(): return float(np.sqrt(p.mean()) + 1e-12)
    keep &= p > p[keep].mean() * 10 ** (-10 / 10)
    return float(np.sqrt(p[keep].mean()))


db = lambda v: 20 * np.log10(max(v, 1e-12))
voice, music, sfx = load(voice_f), load(music_f), load(sfx_f)
N = voice.shape[1]
fit = lambda s: np.pad(s, ((0, 0), (0, max(0, N - s.shape[1]))))[:, :N]
music, sfx = fit(music), fit(sfx)
v, m, s_ = mono(voice), mono(music), mono(sfx)
vr, vp = gated_rms(v), float(np.abs(v).max())
gm = 0.0 if no_music else 10 ** (music_db / 20) * vr / gated_rms(m)
gs = 10 ** (sfx_db / 20) * vr / gated_rms(s_)
sp = float(np.abs(s_).max()) * gs
if sp > 0.7 * vp: gs *= 0.7 * vp / sp                      # peak cap
mix = voice + music * gm + sfx * gs
print(f"voice  gated RMS {db(vr):6.2f} dBFS  peak {db(vp):6.2f} dBFS")
print(f"music  gated RMS {db(gated_rms(m * gm)):6.2f} dBFS  = {db(gated_rms(m*gm)) - db(vr):+.2f} dB vs voice  (target {music_db:+.2f})")
print(f"sfx    gated RMS {db(gated_rms(s_ * gs)):6.2f} dBFS  = {db(gated_rms(s_*gs)) - db(vr):+.2f} dB vs voice  (target {sfx_db:+.1f})   peak {np.abs(s_*gs).max() / vp:.2f}x voice peak (<= 0.70)")
pk = float(np.abs(mix).max()); scale = min(1.0, 0.891 / pk)   # constant scale only if needed to avoid clipping; ratios are unchanged
mix *= scale; fade = int(.04 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade)
print(f"mix peak {db(pk * scale):.2f} dBFS (constant scale {db(scale):+.2f} dB; run.mjs adds the one linear loudness gain + limiter)")
pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
import wave
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", out, f"{N / SR:.2f}s stereo")
