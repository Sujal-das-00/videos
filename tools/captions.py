#!/usr/bin/env python3
"""Viral-style captions:  python3 tools/captions.py videos/<video>   ->  videos/<video>/captions.ass
Reads work/words.json + work/phrases.json (from tools/timing.py), snaps word boundaries to real energy dips in the voice,
groups 1-3 words per card, pops each card in, highlights the word being spoken (yellow) and makes key words bigger/mint
(video.json -> "captionKeys": ["blue", ...]). run.mjs burns captions.ass in at encode time (no re-render needed)."""
import sys, os, json, re, subprocess, numpy as np

vd = sys.argv[1]; W = json.load(open(os.path.join(vd, "work", "words.json"))); PH = json.load(open(os.path.join(vd, "work", "phrases.json")))["segments"]
META = json.load(open(os.path.join(vd, "video.json"))) if os.path.exists(os.path.join(vd, "video.json")) else {}
KEYS = {k.lower() for k in META.get("captionKeys", [])}
SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(vd, "voice.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32); hop = int(0.01 * SR)
env = np.array([np.sqrt(np.mean(x[i:i + hop * 2] ** 2) + 1e-12) for i in range(0, len(x) - hop * 2, hop)])
env = np.convolve(env, np.ones(3) / 3, "same")


def syll(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w)); n -= 1 if w.endswith("e") and n > 1 and not w.endswith("le") else 0
    return max(1, n)


# 1) refine word times inside each speech segment: syllable-proportional guess, then snap each boundary to the nearest energy minimum (+-90 ms)
words = []
for a, b in PH:
    seg = [w for w in W if w["s"] >= a - 0.02 and w["e"] <= b + 0.02]
    if not seg: continue
    sy = np.array([syll(w["w"]) + (0.4 if re.search(r"[.,!?…]$", w["w"]) else 0) for w in seg], float); cum = np.concatenate([[0], np.cumsum(sy)]) / sy.sum()
    bounds = [a + (b - a) * c for c in cum]
    for i in range(1, len(seg)):
        c = int(bounds[i] / 0.01); lo, hi = max(0, c - 9), min(len(env) - 1, c + 9)
        bounds[i] = (lo + int(np.argmin(env[lo:hi + 1]))) * 0.01 + 0.005
    for i in range(1, len(seg)): bounds[i] = max(bounds[i], bounds[i - 1] + 0.09)
    for i in range(len(seg) - 1, 0, -1): bounds[i] = min(bounds[i], bounds[i + 1] - 0.09) if i + 1 < len(bounds) else min(bounds[i], b - 0.09)
    for i, w in enumerate(seg): words.append({"w": w["w"], "s": round(bounds[i], 3), "e": round(bounds[i + 1], 3)})

# 2) cards: up to 3 words / 16 characters, break after punctuation
cards, cur = [], []
MAXC = META.get("captionMaxChars")      # optional: never let a card get wider than this many characters (default: old behaviour)
for w in words:
    if MAXC and cur and sum(len(x["w"]) for x in cur) + len(cur) + len(w["w"]) > int(MAXC): cards.append(cur); cur = []
    cur.append(w); chars = sum(len(c["w"]) for c in cur) + len(cur) - 1
    if len(cur) >= 3 or re.search(r"[.!?…]$", w["w"]) or (re.search(r",$", w["w"]) and len(cur) >= 2) or chars > 15: cards.append(cur); cur = []
if cur: cards.append(cur)

# 3) ASS
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h}:{m:02d}:{s:05.2f}"
YEL, MINT, WHITE = "&H003FD2FF&", "&H00C8FF6E&", "&H00FFFFFF&"
FONT = META.get("captionFont", "Liberation Sans"); SIZE = int(META.get("captionSize", 108)); Y = int(META.get("captionY", 1290))   # font bundled in assets/fonts (SIL OFL)
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Viral,{FONT},{SIZE},{WHITE},{WHITE},&H00181018&,&H96000000&,-1,0,0,0,100,100,0,0,1,10,5,5,60,60,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for ci, card in enumerate(cards):
    end_card = card[-1]["e"] + (0.12 if ci + 1 >= len(cards) or cards[ci + 1][0]["s"] - card[-1]["e"] > 0.2 else 0)
    if ci + 1 < len(cards): end_card = min(end_card, cards[ci + 1][0]["s"])
    for wi, w in enumerate(card):
        t0 = card[0]["s"] if wi == 0 else w["s"]; t1 = card[wi + 1]["s"] if wi + 1 < len(card) else end_card
        if t1 - t0 < 0.03: continue
        parts = []
        for j, v in enumerate(card):
            txt = re.sub(r"[^\w'’!?.,…-]", "", v["w"]).upper(); key = re.sub(r"[^\w']", "", v["w"]).lower() in KEYS
            col = YEL if j == wi else (MINT if key else WHITE); sc = "{\\fs%d}" % (round(SIZE * 1.18) if key else SIZE)
            parts.append(f"{{\\c{col}}}{sc}{txt}")
        pop = "{\\fscx72\\fscy72\\t(0,110,\\fscx108\\fscy108)\\t(110,190,\\fscx100\\fscy100)}" if wi == 0 else ""
        ev.append(f"Dialogue: 0,{ts(t0)},{ts(t1)},Viral,,0,0,0,,{{\\an5\\pos(540,{Y})}}{pop}" + " ".join(parts))
open(os.path.join(vd, "captions.ass"), "w", encoding="utf-8").write(head + "\n".join(ev) + "\n")
print(f"{len(words)} words -> {len(cards)} cards -> {len(ev)} caption events  (font {FONT}, key words: {sorted(KEYS) or 'none'})  wrote {vd}/captions.ass")
