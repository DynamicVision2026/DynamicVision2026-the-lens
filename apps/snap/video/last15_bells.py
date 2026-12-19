#!/usr/bin/env python3
"""Original festive bed for the cookie-tree Short: sleigh-bell shaker, celesta-like bell melody, pizzicato bass.
   usage: last15_bells.py OUT.wav SECONDS   (48 kHz stereo; plain loop, quiet enough to sit under dialogue)."""
import sys, wave
import numpy as np

SR = 48000
out, total = sys.argv[1], float(sys.argv[2])
n = int(SR * (total + 0.5))
mix = np.zeros(n)
BPM = 132
E8 = 60 / BPM / 2
rng = np.random.default_rng(7)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(sig, t, g=1.0):
    i = int(t * SR)
    if i >= n:
        return
    j = min(n, i + len(sig))
    mix[i:j] += sig[: j - i] * g


def bell(m, d=0.9):
    t = np.arange(int(SR * d)) / SR
    f = hz(m)
    env = np.exp(-t * 5.5)
    return env * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + 0.18 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16))


def pluck(m, d=0.35):
    t = np.arange(int(SR * d)) / SR
    f = hz(m)
    return np.exp(-t * 9) * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t))


def shaker(d=0.07, g=1.0):
    k = int(SR * d)
    s = rng.standard_normal(k) * np.exp(-np.arange(k) / SR * 60)
    s = np.diff(np.concatenate([[0], s]))  # brighter
    return s * g


# C major: C-Am-F-G loop, original 2-bar motif per chord
chords = [(48, [0, 4, 7]), (45, [0, 3, 7]), (41, [0, 4, 7]), (43, [0, 4, 7])]
motifs = [[76, 79, 81, 79, 76, 74, 72, None], [72, 76, 79, 76, 81, 79, 76, None], [77, 76, 74, 72, 74, 76, 77, None], [79, 77, 76, 74, 71, 74, 79, None]]
bar = E8 * 8
t = 0.0
k = 0
while t < total:
    root, iv = chords[k % 4]
    for i in range(8):
        tt = t + i * E8
        add(shaker(g=0.9 if i % 2 else 0.5), tt, 0.05)
        if i in (0, 4):
            add(pluck(root - 12 if i == 0 else root - 5), tt, 0.32)
        if i in (2, 6):
            for c in iv:
                add(pluck(root + 12 + c, 0.25), tt, 0.06)
        m = motifs[k % 4][i]
        if m is not None and (k // 4) % 2 == 0 or (m is not None and i % 2 == 0):
            add(bell(m), tt, 0.16)
    t += bar
    k += 1
# fade in/out, normalise
fi = int(0.05 * SR)
mix[:fi] *= np.linspace(0, 1, fi)
fo = int(0.8 * SR)
mix[n - fo:] *= np.linspace(1, 0, fo)
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.7
st = np.stack([mix, np.roll(mix, 90)], axis=1)
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, total)
