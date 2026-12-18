#!/usr/bin/env python3
"""8-bit (chiptune) soundtrack + sound effects for the 最後の15分 boss-fight Shorts. Original tunes, numpy only.

  python3 last15_chip.py OUT_DIR MID_SECONDS NAME
    → OUT_DIR/chip_NAME.wav   opening (9 s: heartbeat → suspense → boss sting) + battle loop (MID_SECONDS)
                              + ending (10.8 s: victory fanfare → drum roll → bright book theme)
    → OUT_DIR/sfx8/*.wav      tick, hit, pop, chime (coin), whoosh, riser
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 44100
OPEN, END = 9.0, 10.8
STING = 6.5  # the boss appears
BOOKAT = 5.4  # seconds into the ending when the big book lands
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}


def hz(name):
    if name is None:
        return 0.0
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((NOTE[n] + (o - 4) * 12 - 9) / 12)


def env(n, a=0.004, r=0.03, decay=0.0):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)[: len(e[:na])]
    e[-nr:] *= np.linspace(1, 0, nr)[-len(e[-nr:]):]
    if decay:
        e *= np.exp(-np.arange(n) / SR * decay)
    return e


def square(f, dur, duty=0.5, vol=0.2, decay=3.0, vib=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = f * t + (vib * np.sin(2 * np.pi * 6 * t) if vib else 0)
    return vol * np.where((ph % 1.0) < duty, 1.0, -1.0) * env(n, decay=decay)


def tri(f, dur, vol=0.3, decay=2.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return vol * (2 * np.abs(2 * ((f * t) % 1.0) - 1) - 1) * env(n, decay=decay)


def noise(dur, vol=0.2, decay=30.0, seed=1, step=1):
    n = int(dur * SR)
    r = np.random.default_rng(seed).uniform(-1, 1, n // step + 1)
    return vol * np.repeat(r, step)[:n] * env(n, a=0.001, decay=decay)


def kick(vol=0.5):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 150 * np.exp(-t * 28) + 42
    return vol * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)


class Track:
    def __init__(self, seconds):
        self.b = np.zeros(int(seconds * SR) + SR)

    def add(self, t, sig):
        i = int(t * SR)
        if i < 0 or i >= len(self.b):
            return
        sig = sig[: len(self.b) - i]
        self.b[i : i + len(sig)] += sig


def opening(tr):
    if STING < 1:  # fast cut: the boss is on screen from the first frame
        return sting(tr)
    heartbeat(tr)
    sting(tr)


def heartbeat(tr):
    # 0–2.3 heartbeat speeding up towards the calendar slam (1.27 s), then a low hit
    t = 0.05
    gap = 0.34
    while t < 1.22:
        tr.add(t, square(55, 0.07, 0.5, 0.22, 20))
        tr.add(t + 0.1, square(49, 0.07, 0.5, 0.16, 20))
        t += gap
        gap *= 0.86
    tr.add(1.27, kick(0.7)); tr.add(1.27, noise(0.35, 0.3, 9, 3, 6)); tr.add(1.27, square(55, 0.9, 0.5, 0.2, 3))
    # 2.3–4.7 suspense: minor-second tremolo rising in volume over a pulsing bass
    steps = int((STING - 2.3) / 0.09375)
    for i in range(steps):
        tt = 2.3 + i * 0.09375
        v = 0.04 + 0.11 * i / steps
        tr.add(tt, square(hz("A4") if i % 2 == 0 else hz("A#4"), 0.085, 0.25, v, 6))
        if i % 4 == 0:
            tr.add(tt, tri(hz("A2"), 0.3, 0.32, 5))
    # riser into the sting
    n = int(0.85 * SR); tt = np.arange(n) / SR
    f = 220 * 2 ** (tt / 0.85 * 2)
    tr.add(STING - 0.85, 0.1 * np.where((np.cumsum(f) / SR) % 1 < 0.5, 1.0, -1.0) * np.linspace(0.2, 1, n))


def sting(tr):
    # boss sting: crash + falling chromatic run, then a menacing bass riff until the opening ends
    tr.add(STING, noise(0.7, 0.34, 5, 7, 4)); tr.add(STING, kick(0.8))
    run = ["E6", "D#6", "D6", "C#6", "C6", "B5", "A#5", "A5", "G#5", "G5", "F#5", "F5", "E5"]
    for i, nn in enumerate(run):
        tr.add(STING + i * 0.045, square(hz(nn), 0.06, 0.25, 0.16, 8))
    riff = ["A2", "A2", "C3", "A2", "D3", "A2", "D#3", "D3"]
    s16 = 0.09375
    t = STING + 0.63
    i = 0
    while t < OPEN - 0.02:
        nn = riff[i % 8]
        tr.add(t, tri(hz(nn), s16 * 1.9, 0.42, 6)); tr.add(t, square(hz(nn) * 2, s16 * 0.9, 0.125, 0.07, 10))
        if i % 4 == 0: tr.add(t, kick(0.5))
        if i % 4 == 2: tr.add(t, noise(0.09, 0.16, 35, 9, 3))
        t += s16 * 2; i += 1


CH = [("A", ["A", "C", "E"]), ("F", ["F", "A", "C"]), ("G", ["G", "B", "D"]), ("E", ["E", "G#", "B"])]
LEAD_A = [["A5", "C6", "E6", "C6", "A5", "C6", "B5", "A5"], ["F5", "A5", "C6", "A5", "F5", "A5", "G5", "F5"],
          ["G5", "B5", "D6", "B5", "G5", "B5", "A5", "G5"], ["E5", "G#5", "B5", "E6", "D6", "B5", "G#5", "E5"]]
LEAD_B = [[("E6", 2), ("D6", 1), ("C6", 1), ("B5", 2), ("A5", 2)], [("C6", 2), ("A5", 1), ("F5", 1), ("A5", 2), ("C6", 2)],
          [("D6", 2), ("B5", 1), ("G5", 1), ("B5", 2), ("D6", 2)], [("E6", 1), ("D6", 1), ("B5", 1), ("G#5", 1), ("E5", 4)]]


def battle(tr, t0, seconds, vol=1.0):
    """160 BPM, A minor: triangle bass, square lead (A/B phrases), fast arpeggio, noise drums."""
    e8 = 60 / 160 / 2
    bar = e8 * 8
    nbars = int(np.ceil(seconds / bar))
    for b in range(nbars):
        root, tones = CH[b % 4]
        bt = t0 + b * bar
        phrase_b = (b // 4) % 2 == 1
        for i in range(8):
            t = bt + i * e8
            if t >= t0 + seconds: break
            octv = 3 if i in (2, 5, 7) else 2
            tr.add(t, tri(hz(f"{root}{octv}"), e8 * 0.95, 0.34 * vol, 5))
            for j in range(2):  # 16th arpeggio
                tr.add(t + j * e8 / 2, square(hz(f"{tones[(i * 2 + j) % 3]}4"), e8 / 2 * 0.9, 0.125, 0.045 * vol, 12))
            if i % 4 == 0: tr.add(t, kick(0.42 * vol))
            if i % 4 == 2: tr.add(t, noise(0.1, 0.15 * vol, 30, b * 8 + i, 3))
            tr.add(t, noise(0.03, 0.05 * vol, 90, 100 + i, 1))
            if not phrase_b:
                tr.add(t, square(hz(LEAD_A[b % 4][i]), e8 * 0.92, 0.25, 0.115 * vol, 5))
        if phrase_b:
            t = bt
            for nn, ln in LEAD_B[b % 4]:
                if t < t0 + seconds:
                    tr.add(t, square(hz(nn), e8 * ln * 0.94, 0.25, 0.125 * vol, 2.5, vib=0.004))
                t += e8 * ln


def ending(tr, t0):
    # 0–1.9 victory fanfare (C major)
    e = 0.11
    seq = [("G4", 0), ("C5", 1), ("E5", 2), ("G5", 3), ("C6", 4, 4), ("F5", 8), ("A5", 9), ("C6", 10), ("D6", 11, 3), ("G5", 14), ("B5", 15), ("D6", 16)]
    for it in seq:
        nn, st = it[0], it[1]
        ln = it[2] if len(it) > 2 else 1
        tr.add(t0 + st * e, square(hz(nn), e * ln * 0.95, 0.5, 0.15, 3))
        tr.add(t0 + st * e, square(hz(nn) / 2, e * ln * 0.95, 0.25, 0.07, 3))
    for nn in ("G5", "C6", "E6", "G6"):
        tr.add(t0 + 17 * e, square(hz(nn), 0.75, 0.5, 0.075, 2.2, vib=0.004))
    tr.add(t0, kick(0.7)); tr.add(t0, noise(0.5, 0.25, 7, 3, 4)); tr.add(t0 + 17 * e, noise(0.6, 0.2, 6, 4, 4))
    # 1.9–4.6 key message: soft pulse, then a snare roll into the book
    for i in range(min(9, int((BOOKAT - 1.95) / 0.36))):
        tr.add(t0 + 1.95 + i * 0.36, tri(hz("C3") if i % 2 == 0 else hz("G2"), 0.3, 0.3, 5))
        tr.add(t0 + 1.95 + i * 0.36, square(hz(["E5", "G5", "C6", "G5", "E5", "G5", "C6", "G5", "E5"][i]), 0.16, 0.25, 0.06, 8))
    for i in range(16):
        tr.add(t0 + BOOKAT - 0.75 + i * 0.045, noise(0.045, 0.06 + 0.012 * i, 60, 300 + i, 2))
    # 4.6–10 the book: bright, bouncy theme (C G Am F), final chord held
    tb = t0 + BOOKAT
    tr.add(tb, kick(0.8)); tr.add(tb, noise(0.6, 0.26, 6, 8, 4))
    e8 = 60 / 132 / 2
    chords = [("C", ["C", "E", "G"]), ("G", ["G", "B", "D"]), ("A", ["A", "C", "E"]), ("F", ["F", "A", "C"])]
    lead = [["E5", "G5", "C6", "G5", "E6", "C6", "G5", "C6"], ["D5", "G5", "B5", "G5", "D6", "B5", "G5", "B5"],
            ["C5", "E5", "A5", "E5", "C6", "A5", "E5", "A5"], ["F5", "A5", "C6", "A5", "F6", "E6", "D6", "C6"]]
    for b in range(5):
        root, tones = chords[b % 4]
        for i in range(8):
            t = tb + (b * 8 + i) * e8
            if t > t0 + END - 1.2: break
            tr.add(t, tri(hz(f"{root}{3 if i % 2 else 2}"), e8 * 0.9, 0.32, 5))
            tr.add(t, square(hz(lead[b % 4][i]), e8 * 0.9, 0.5, 0.11, 5))
            tr.add(t, square(hz(f"{tones[i % 3]}4"), e8 * 0.5, 0.125, 0.04, 12))
            if i % 4 == 0: tr.add(t, kick(0.4))
            if i % 4 == 2: tr.add(t, noise(0.09, 0.13, 32, 500 + i, 3))
    tf = t0 + END - 1.2
    for nn in ("C4", "G4", "C5", "E5", "G5", "C6"):
        tr.add(tf, square(hz(nn), 1.6, 0.5, 0.06, 1.4, vib=0.003))
    tr.add(tf, kick(0.6)); tr.add(tf, noise(0.5, 0.18, 7, 9, 4))


def write(path, sig, peak=0.89):
    sig = np.tanh(sig * 1.4)
    sig = sig / max(1e-9, np.max(np.abs(sig))) * peak
    st = np.stack([sig, sig], 1)
    with wave.open(str(path), "w") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())


def sfx(out):
    out.mkdir(parents=True, exist_ok=True)
    pad = lambda s, d=0.6: np.concatenate([s, np.zeros(max(0, int(d * SR) - len(s)))])
    write(out / "tick.wav", pad(square(1760, 0.03, 0.5, 0.5, 60)))
    n = int(0.22 * SR); t = np.arange(n) / SR
    drop = 0.5 * np.where((np.cumsum(420 * np.exp(-t * 14) + 60) / SR) % 1 < 0.5, 1.0, -1.0) * np.exp(-t * 12)
    hit = np.zeros(n); hit += drop; hit += noise(0.22, 0.5, 16, 2, 5)
    write(out / "hit.wav", pad(hit))
    write(out / "pop.wav", pad(np.concatenate([square(880, 0.04, 0.5, 0.5, 10), square(1320, 0.06, 0.5, 0.5, 14)])))
    write(out / "chime.wav", pad(np.concatenate([square(hz("B5"), 0.07, 0.5, 0.5, 4), square(hz("E6"), 0.42, 0.5, 0.5, 6)]), 0.8))
    n = int(0.3 * SR)
    write(out / "whoosh.wav", pad(noise(0.3, 0.5, 0, 3, 1)[:n] * np.sin(np.linspace(0, np.pi, n)) ** 2))
    n = int(0.8 * SR); t = np.arange(n) / SR
    f = 180 * 2 ** (t / 0.8 * 2.6)
    write(out / "riser.wav", pad(0.5 * np.where((np.cumsum(f) / SR) % 1 < 0.25, 1.0, -1.0) * np.linspace(0.15, 1, n), 1.0))


if __name__ == "__main__":
    out, mid, name = Path(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
    if len(sys.argv) > 4 and sys.argv[4] == "fast":
        OPEN, STING = 2.8, 0.0
        name += "_fast"
    if len(sys.argv) > 4 and sys.argv[4] == "ad":  # ~25 s paid version: fast opening, 8 s ending with the books at 3.2 s
        OPEN, STING, END, BOOKAT = 2.8, 0.0, 8.0, 3.2
        name += "_ad"
    total = OPEN + mid + END
    tr = Track(total)
    opening(tr)
    battle(tr, OPEN, mid, 0.8)
    ending(tr, OPEN + mid)
    write(out / f"chip_{name}.wav", tr.b[: int((total + 0.3) * SR)])
    sfx(out / "sfx8")
    print(name, round(total, 2), "s")
