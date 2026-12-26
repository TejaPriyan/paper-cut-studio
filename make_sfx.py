"""Synthesises all paper-craft Foley SFX (with natural variations) and looping BGM beds into public/sfx/.

Zero external dependencies — uses only the Python standard library.
Rerun anytime (`python make_sfx.py`) to regenerate or tweak audio.
"""
import math
import os
import random
import struct
import wave

R = 44100
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "sfx")
os.makedirs(OUT_DIR, exist_ok=True)


def save_mono(name: str, samples: list[float], peak_amp: int = 21000) -> None:
    peak = max((abs(v) for v in samples), default=1.0) or 1.0
    scale = peak_amp / peak
    path = os.path.join(OUT_DIR, f"{name}.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(R)
        w.writeframes(
            b"".join(
                struct.pack("<h", max(-32767, min(32767, int(v * scale))))
                for v in samples
            )
        )


def save_stereo(name: str, left: list[float], right: list[float], peak_amp: int = 18000) -> None:
    peak = max(
        max((abs(v) for v in left), default=1.0),
        max((abs(v) for v in right), default=1.0),
    ) or 1.0
    scale = peak_amp / peak
    path = os.path.join(OUT_DIR, f"{name}.wav")
    frames = bytearray()
    for l, r in zip(left, right):
        li = max(-32767, min(32767, int(l * scale)))
        ri = max(-32767, min(32767, int(r * scale)))
        frames += struct.pack("<hh", li, ri)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(R)
        w.writeframes(bytes(frames))


def filtered_noise(dur: float, lp: float, hp: float, env, rng: random.Random) -> list[float]:
    n = int(R * dur)
    out = [0.0] * n
    low = 0.0
    slow = 0.0
    inv_n = 1.0 / max(1, n)
    for i in range(n):
        x = rng.uniform(-1.0, 1.0)
        low += lp * (x - low)
        slow += hp * (low - slow)
        out[i] = (low - slow) * env(i * inv_n)
    return out


# ---------------- 1. Paper Foley SFX (+ natural variations) ----------------
def build_sfx() -> None:
    # Rustle (+ 2 subtle variants)
    for idx, (seed, dur, lp, hp) in enumerate(
        [(7, 0.50, 0.70, 0.25), (19, 0.44, 0.78, 0.30), (31, 0.54, 0.62, 0.22)], start=1
    ):
        rng = random.Random(seed)
        grains = [rng.random() ** 3 for _ in range(60)]
        s = filtered_noise(dur, lp, hp, lambda t, g=grains: g[int(t * 59)] * (1.0 - t), rng)
        save_mono("rustle" if idx == 1 else f"rustle_{idx}", s)

    # Whoosh (+ variant)
    for idx, (seed, dur, lp, hp) in enumerate([(8, 0.60, 0.12, 0.02), (24, 0.52, 0.16, 0.03)], start=1):
        rng = random.Random(seed)
        s = filtered_noise(dur, lp, hp, lambda t: math.sin(math.pi * t) ** 2, rng)
        save_mono("whoosh" if idx == 1 else f"whoosh_{idx}", s)

    # Splash (+ variant)
    for idx, (seed, dur, lp) in enumerate([(9, 0.55, 0.35), (27, 0.48, 0.42)], start=1):
        rng = random.Random(seed)
        s = filtered_noise(dur, lp, 0.05, lambda t: min(1.0, t * 20.0) * (1.0 - t) ** 2, rng)
        save_mono("splash" if idx == 1 else f"splash_{idx}", s)

    # Zip (brass zipper teeth)
    rng = random.Random(10)
    save_mono(
        "zip",
        filtered_noise(0.55, 0.80, 0.30, lambda t: 1.0 if (t * (20.0 + 16.0 * t)) % 1.0 < 0.3 else 0.05, rng),
    )

    # Pop (+ 2 pitch variants so consecutive pops sound lively)
    for idx, (f0, drop, decay) in enumerate(
        [(650.0, 1800.0, 34.0), (740.0, 2100.0, 38.0), (570.0, 1500.0, 31.0)], start=1
    ):
        n = int(R * 0.13)
        s = [
            math.sin(2.0 * math.pi * (f0 - drop * i / R) * i / R) * math.exp(-i / R * decay)
            for i in range(n)
        ]
        save_mono("pop" if idx == 1 else f"pop_{idx}", s)

    # Thud (soft cardboard drop)
    rng = random.Random(11)
    save_mono(
        "thud",
        [
            math.sin(2.0 * math.pi * (102.0 - 45.0 * i / R) * i / R) * math.exp(-i / R * 18.0)
            + rng.uniform(-0.25, 0.25) * math.exp(-i / R * 70.0)
            for i in range(int(R * 0.28))
        ],
    )

    # Boom (firework burst)
    rng = random.Random(12)
    save_mono(
        "boom",
        [
            math.sin(2.0 * math.pi * (110.0 - 60.0 * i / R) * i / R) * math.exp(-i / R * 9.0)
            + rng.uniform(-0.6, 0.6) * math.exp(-i / R * 16.0)
            for i in range(int(R * 0.55))
        ],
    )

    # Crackle (firework sparkles)
    rng = random.Random(13)
    ticks = [rng.random() ** 9 for _ in range(400)]
    save_mono("crackle", filtered_noise(0.70, 0.90, 0.40, lambda t: ticks[int(t * 399)] * (1.0 - t), rng))

    # --- Brand-new Foley SFX ---
    # Tear (crisp paper ripping)
    rng = random.Random(42)
    rip_grains = [0.25 + 0.75 * (rng.random() ** 2) for _ in range(90)]
    tear_n = int(R * 0.48)
    tear = []
    low = slow = 0.0
    for i in range(tear_n):
        t = i / tear_n
        x = rng.uniform(-1.0, 1.0)
        lp = 0.45 + 0.45 * t
        hp = 0.22 + 0.28 * t
        low += lp * (x - low)
        slow += hp * (low - slow)
        env = min(1.0, t * 18.0) * (1.0 - t * 0.85) * rip_grains[int(t * 89)]
        # Add subtle fibrous snap pulses
        snap = 0.25 * math.sin(2.0 * math.pi * (1400 + 1800 * t) * i / R) * (1.0 if (t * 28) % 1 < 0.15 else 0.0)
        tear.append((low - slow) * env + snap * env)
    save_mono("tear", tear)

    # Snip (scissors cut)
    rng = random.Random(43)
    snip_n = int(R * 0.18)
    snip = []
    low = 0.0
    for i in range(snip_n):
        t = i / R
        x = rng.uniform(-1.0, 1.0)
        low += 0.85 * (x - low)
        metallic = (
            0.35 * math.sin(2.0 * math.pi * 3420.0 * t) * math.exp(-t * 32.0)
            + 0.22 * math.sin(2.0 * math.pi * 5180.0 * t) * math.exp(-t * 45.0)
        )
        slice_noise = (x - low) * math.exp(-t * 26.0) * (1.0 if t < 0.09 else 0.2)
        snip.append(metallic + slice_noise)
    save_mono("snip", snip)

    # Tape (washi/masking tape peel)
    rng = random.Random(44)
    save_mono(
        "tape",
        filtered_noise(
            0.38,
            0.82,
            0.36,
            lambda t: min(1.0, t * 14.0) * (1.0 - t) * (0.4 + 0.6 * (1.0 if (t * (32 + 22 * t)) % 1 < 0.4 else 0.2)),
            rng,
        ),
    )

    # Shutter (Polaroid click-clack + short whir)
    rng = random.Random(45)
    shut_n = int(R * 0.42)
    shutter = [0.0] * shut_n
    for i in range(shut_n):
        t = i / R
        click1 = (math.sin(2 * math.pi * 1900 * t) * 0.5 + rng.uniform(-0.8, 0.8)) * math.exp(-t * 140.0)
        click2 = 0.0
        if t > 0.045:
            t2 = t - 0.045
            click2 = (math.sin(2 * math.pi * 1250 * t2) * 0.5 + rng.uniform(-0.6, 0.6)) * math.exp(-t2 * 110.0)
        whir = 0.0
        if 0.08 < t < 0.38:
            tw = t - 0.08
            whir = (
                0.22 * math.sin(2 * math.pi * (280 + 90 * tw) * tw)
                + 0.10 * math.sin(2 * math.pi * 560 * tw)
                + 0.06 * rng.uniform(-1, 1)
            ) * math.sin(math.pi * tw / 0.30)
        shutter[i] = click1 + click2 + whir
    save_mono("shutter", shutter)

    # Boing (playful spring jump)
    boing_n = int(R * 0.38)
    boing = []
    phase = 0.0
    for i in range(boing_n):
        t = i / R
        freq = 190.0 + 260.0 * (1.0 - math.exp(-t * 9.0)) + 28.0 * math.sin(2.0 * math.pi * 18.0 * t) * math.exp(-t * 6.0)
        phase += 2.0 * math.pi * freq / R
        env = min(1.0, t * 80.0) * math.exp(-t * 7.5)
        boing.append((math.sin(phase) + 0.25 * math.sin(2.0 * phase)) * env)
    save_mono("boing", boing)

    # Rocket (ignition rumble + rising paper jet whoosh)
    rng = random.Random(46)
    rk_n = int(R * 1.15)
    rocket = [0.0] * rk_n
    low = slow = 0.0
    for i in range(rk_n):
        t = i / rk_n
        x = rng.uniform(-1.0, 1.0)
        low += (0.08 + 0.22 * t) * (x - low)
        slow += 0.015 * (low - slow)
        rumble = math.sin(2 * math.pi * (55 + 35 * t) * i / R) * 0.45 * (1.0 - 0.4 * t)
        env = min(1.0, t * 8.0) * math.sin(math.pi * min(1.0, t * 0.92 + 0.08))
        rocket[i] = ((low - slow) * 1.4 + rumble) * env
    save_mono("rocket", rocket)

    # Stamp (passport rubber stamp thump)
    rng = random.Random(47)
    st_n = int(R * 0.22)
    stamp = [
        (
            math.sin(2 * math.pi * (140 - 70 * i / R) * i / R) * math.exp(-i / R * 26.0)
            + 0.45 * rng.uniform(-1, 1) * math.exp(-i / R * 95.0)
        )
        for i in range(st_n)
    ]
    save_mono("stamp", stamp)

    # Spin (newspaper / rapid paper flutter spin)
    rng = random.Random(48)
    save_mono(
        "spin",
        filtered_noise(
            0.55,
            0.35,
            0.08,
            lambda t: math.sin(math.pi * t) * (0.45 + 0.55 * (0.5 + 0.5 * math.sin(2 * math.pi * (6 + 10 * t) * t))),
            rng,
        ),
    )

    # Sparkle (bright festive chime arpeggio C6-E6-G6-C7)
    sp_n = int(R * 0.65)
    sparkle = [0.0] * sp_n
    for idx, freq in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        start = int(idx * 0.065 * R)
        for j in range(sp_n - start):
            t = j / R
            env = min(1.0, t * 180.0) * math.exp(-t * 8.5)
            sparkle[start + j] += (math.sin(2 * math.pi * freq * t) + 0.22 * math.sin(4 * math.pi * freq * t)) * env * 0.4
    save_mono("sparkle", sparkle)

    # Cheer (playful party horn + shimmer)
    ch_n = int(R * 0.65)
    cheer = [0.0] * ch_n
    for i in range(ch_n):
        t = i / R
        f = 523.25 * (1.0 + 0.08 * min(1.0, t * 6.0)) + 14.0 * math.sin(2 * math.pi * 12 * t)
        env = min(1.0, t * 25.0) * math.exp(-max(0.0, t - 0.22) * 5.5)
        horn = (
            0.55 * math.sin(2 * math.pi * f * t)
            + 0.30 * math.sin(4 * math.pi * f * t)
            + 0.15 * math.sin(6 * math.pi * f * t)
        )
        cheer[i] = horn * env
    save_mono("cheer", cheer)

    # Coin (bright arcade double-chime B5 -> E6)
    coin_n = int(R * 0.36)
    coin = [0.0] * coin_n
    for i in range(coin_n):
        t = i / R
        f = 987.77 if t < 0.075 else 1318.51
        lt = t if t < 0.075 else t - 0.075
        env = min(1.0, lt * 260.0) * math.exp(-lt * 11.0)
        sq = math.sin(2 * math.pi * f * t) + 0.32 * math.sin(6 * math.pi * f * t)
        coin[i] = sq * env
    save_mono("coin", coin)

    # Powerup (rising retro arpeggio)
    pw_n = int(R * 0.52)
    powerup = [0.0] * pw_n
    notes_pw = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
    step_pw = pw_n // len(notes_pw)
    for idx_n, freq in enumerate(notes_pw):
        s0 = idx_n * step_pw
        for j in range(min(step_pw + 1200, pw_n - s0)):
            t = j / R
            env = min(1.0, t * 220.0) * math.exp(-t * 14.0)
            powerup[s0 + j] += (math.sin(2 * math.pi * freq * t) + 0.28 * math.sin(6 * math.pi * freq * t)) * env * 0.65
    save_mono("powerup", powerup)

    # Pow (punchy comic impact + crisp paper slap)
    rng = random.Random(51)
    pow_n = int(R * 0.30)
    pow_s = [
        math.sin(2 * math.pi * (240.0 * math.exp(-i / R * 28.0) + 55.0) * i / R) * math.exp(-i / R * 16.0)
        + 0.7 * rng.uniform(-1, 1) * math.exp(-i / R * 42.0)
        for i in range(pow_n)
    ]
    save_mono("pow", pow_s)

    # Jingle (magical snowglobe chime shimmer)
    jg_n = int(R * 0.75)
    jingle = [0.0] * jg_n
    for idx_j, freq in enumerate([1567.98, 1975.53, 2349.32, 2637.02, 3135.96]):
        s0 = int(idx_j * 0.055 * R)
        for j in range(jg_n - s0):
            t = j / R
            env = min(1.0, t * 220.0) * math.exp(-t * 6.5)
            jingle[s0 + j] += (math.sin(2 * math.pi * freq * t) + 0.18 * math.sin(4 * math.pi * freq * t)) * env * 0.35
    save_mono("jingle", jingle)

    # Steam (cozy gentle coffee cup hiss)
    rng = random.Random(52)
    save_mono("steam", filtered_noise(0.55, 0.85, 0.55, lambda t: math.sin(math.pi * t) ** 1.4 * 0.65, rng))

    # Fanfare (gold trophy brass-bell triad C5-E5-G5-C6)
    ff_n = int(R * 0.85)
    fanfare = [0.0] * ff_n
    for idx_f, (start_t, freq) in enumerate([(0.0, 523.25), (0.11, 659.25), (0.22, 783.99), (0.34, 1046.5)]):
        s0 = int(start_t * R)
        decay = 4.2 if idx_f == 3 else 10.0
        for j in range(ff_n - s0):
            t = j / R
            env = min(1.0, t * 140.0) * math.exp(-t * decay)
            w = (
                0.55 * math.sin(2 * math.pi * freq * t)
                + 0.30 * math.sin(4 * math.pi * freq * t)
                + 0.18 * math.sin(6 * math.pi * freq * t)
            )
            fanfare[s0 + j] += w * env * 0.48
    save_mono("fanfare", fanfare)

    # Paper UI click (crisp tactile soft paper tap for website interactions)
    rng = random.Random(53)
    save_mono("paper_click", filtered_noise(0.075, 0.72, 0.28, lambda t: (1.0 - t) ** 2.4, rng), peak_amp=14000)


# ---------------- 2. Procedural Acoustic-Craft BGM Loops ----------------
def midi_to_hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def synth_marimba(midi: float, dur: float = 0.42) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 320.0)
        body = math.sin(2 * math.pi * f * t) * math.exp(-t * 8.5)
        over = 0.28 * math.sin(2 * math.pi * f * 3.98 * t) * math.exp(-t * 28.0)
        warm = 0.14 * math.sin(2 * math.pi * f * 2.0 * t) * math.exp(-t * 14.0)
        out[i] = (body + over + warm) * atk
    return out


def synth_pluck(midi: float, dur: float = 0.50) -> list[float]:
    """Warm ukulele/acoustic pluck."""
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 260.0)
        s = (
            math.sin(2 * math.pi * f * t) * math.exp(-t * 5.5)
            + 0.42 * math.sin(4 * math.pi * f * t) * math.exp(-t * 9.0)
            + 0.18 * math.sin(6 * math.pi * f * t) * math.exp(-t * 14.0)
            + 0.08 * math.sin(8 * math.pi * f * t) * math.exp(-t * 22.0)
        )
        out[i] = s * atk * 0.65
    return out


def synth_bass(midi: float, dur: float = 0.46) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 140.0)
        s = (
            math.sin(2 * math.pi * f * t) * math.exp(-t * 5.0)
            + 0.30 * math.sin(4 * math.pi * f * t) * math.exp(-t * 9.5)
        )
        out[i] = s * atk * 0.85
    return out


def synth_bell(midi: float, dur: float = 0.65) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 400.0)
        s = (
            math.sin(2 * math.pi * f * t) * math.exp(-t * 5.2)
            + 0.25 * math.sin(2 * math.pi * f * 2.0 * t) * math.exp(-t * 9.0)
            + 0.12 * math.sin(2 * math.pi * f * 3.0 * t) * math.exp(-t * 15.0)
        )
        out[i] = s * atk * 0.55
    return out


def synth_kick() -> list[float]:
    n = int(R * 0.18)
    return [
        math.sin(2 * math.pi * (120.0 * math.exp(-i / R * 24.0) + 46.0) * i / R) * math.exp(-i / R * 20.0)
        for i in range(n)
    ]


def synth_woodblock(freq: float = 820.0) -> list[float]:
    n = int(R * 0.08)
    return [
        (math.sin(2 * math.pi * freq * i / R) + 0.35 * math.sin(2 * math.pi * freq * 1.48 * i / R))
        * math.exp(-i / R * 48.0)
        for i in range(n)
    ]


def synth_shaker(seed: int = 101) -> list[float]:
    rng = random.Random(seed)
    return filtered_noise(0.065, 0.92, 0.55, lambda t: math.sin(math.pi * t) * (1.0 - t * 0.5), rng)


def mix_loop(left: list[float], right: list[float], note: list[float], start_idx: int, gain: float, pan: float = 0.0) -> None:
    """Wrap-around additive mixer so tail seamlessly loops from end back into start."""
    total = len(left)
    gl = gain * math.cos((pan + 1.0) * math.pi / 4.0)
    gr = gain * math.sin((pan + 1.0) * math.pi / 4.0)
    for j, v in enumerate(note):
        idx = (start_idx + j) % total
        left[idx] += v * gl
        right[idx] += v * gr


def build_bgm_playful() -> None:
    """12.0s seamless loop at 120 BPM (24 beats = 6 bars of 4/4). Bright indie marimba + ukulele."""
    dur = 12.0
    total = int(R * dur)
    beat_s = 0.5  # 120 BPM -> 15 frames per beat at 30fps!
    L = [0.0] * total
    Rr = [0.0] * total

    kick = synth_kick()
    wood_hi = synth_woodblock(940.0)
    wood_lo = synth_woodblock(680.0)
    shaker = synth_shaker(101)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_note(kind: str, midi: int) -> list[float]:
        key = (kind, midi)
        if key not in cache:
            cache[key] = {"m": synth_marimba, "p": synth_pluck, "b": synth_bass, "c": synth_bell}[kind](midi)
        return cache[key]

    # 6-bar upbeat progression in C major: C | G | Am | F | Dm | G7
    bars = [
        (48, [60, 64, 67], [72, 76, 79, 76, 74, 72, 67, 72]),
        (43, [59, 62, 67], [71, 74, 79, 74, 76, 74, 71, 67]),
        (45, [60, 64, 69], [72, 76, 81, 79, 76, 72, 69, 72]),
        (41, [57, 60, 65], [69, 72, 77, 76, 72, 69, 65, 69]),
        (50, [62, 65, 69], [74, 77, 81, 79, 77, 74, 72, 74]),
        (43, [59, 62, 65, 67], [71, 74, 77, 79, 83, 79, 74, 71]),
    ]

    for bar_i, (bass_m, chord, melody) in enumerate(bars):
        b0 = bar_i * 4
        # Drums & shaker
        for b in range(4):
            t0 = int((b0 + b) * beat_s * R)
            t_and = int((b0 + b + 0.5) * beat_s * R)
            if b in (0, 2):
                mix_loop(L, Rr, kick, t0, 0.55, 0.0)
            if b in (1, 3):
                mix_loop(L, Rr, wood_hi if b == 1 else wood_lo, t0, 0.34, 0.25 if b == 1 else -0.25)
            mix_loop(L, Rr, shaker, t_and, 0.16, 0.35 if b % 2 else -0.35)

        # Bass on beats 1, 2.5, 3
        for offset, vel in [(0.0, 0.65), (1.5, 0.42), (2.0, 0.55), (3.5, 0.35)]:
            mix_loop(L, Rr, get_note("b", bass_m), int((b0 + offset) * beat_s * R), vel, -0.1)

        # Ukulele strum on offbeats
        for offset in (0.5, 1.5, 2.5, 3.5):
            for ci, m in enumerate(chord):
                mix_loop(L, Rr, get_note("p", m), int(((b0 + offset) * beat_s + ci * 0.012) * R), 0.26, -0.35 + ci * 0.18)

        # Playful marimba melody on eighth notes
        for step_i, m in enumerate(melody):
            if step_i in (0, 2, 3, 4, 6, 7):
                vel = 0.44 if step_i in (0, 4) else 0.32
                mix_loop(L, Rr, get_note("m", m), int((b0 + step_i * 0.5) * beat_s * R), vel, 0.22 if step_i % 2 else -0.18)

    save_stereo("bgm_playful", L, Rr, peak_amp=16500)


def build_bgm_party() -> None:
    """7.0s seamless celebratory loop (16 beats = 4 bars at ~137.14 BPM) for NewYearBurst & BirthdayBurst."""
    dur = 7.0
    total = int(R * dur)
    beat_s = dur / 16.0
    L = [0.0] * total
    Rr = [0.0] * total

    kick = synth_kick()
    wood = synth_woodblock(980.0)
    shaker = synth_shaker(202)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_note(kind: str, midi: int) -> list[float]:
        key = (kind, midi)
        if key not in cache:
            cache[key] = {"m": synth_marimba, "p": synth_pluck, "b": synth_bass, "c": synth_bell}[kind](midi)
        return cache[key]

    # 4 festive bars in F major: F | C | Dm | Bb -> C turnaround
    bars = [
        (41, [65, 69, 72], [77, 81, 84, 81, 79, 77, 72, 77]),
        (48, [64, 67, 72], [76, 79, 84, 79, 81, 79, 76, 72]),
        (50, [62, 65, 69], [74, 77, 81, 79, 77, 74, 72, 74]),
        (46, [62, 65, 70], [74, 77, 82, 81, 79, 76, 79, 81]),
    ]

    for bar_i, (bass_m, chord, mel) in enumerate(bars):
        b0 = bar_i * 4
        for b in range(4):
            t0 = int((b0 + b) * beat_s * R)
            mix_loop(L, Rr, kick, t0, 0.58 if b % 2 == 0 else 0.38, 0.0)
            if b in (1, 3):
                mix_loop(L, Rr, wood, t0, 0.36, 0.3)
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.22, -0.3)
        for offset, vel in [(0.0, 0.65), (1.5, 0.45), (2.0, 0.58), (3.0, 0.45)]:
            mix_loop(L, Rr, get_note("b", bass_m), int((b0 + offset) * beat_s * R), vel, -0.08)
        for offset in (0.5, 1.5, 2.5, 3.5):
            for ci, m in enumerate(chord):
                mix_loop(L, Rr, get_note("p", m), int(((b0 + offset) * beat_s + ci * 0.01) * R), 0.25, -0.3 + ci * 0.22)
        for step_i, m in enumerate(mel):
            if step_i in (0, 1, 3, 4, 6, 7):
                mix_loop(L, Rr, get_note("c", m), int((b0 + step_i * 0.5) * beat_s * R), 0.34, 0.28 if step_i % 2 else -0.25)

    save_stereo("bgm_party", L, Rr, peak_amp=16000)


def build_bgm_cosmic() -> None:
    """8.0s dreamy craft-adventure loop (16 beats = 4 bars at 120 BPM) for Space & Travel templates."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total

    kick = synth_kick()
    wood = synth_woodblock(760.0)
    shaker = synth_shaker(303)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_note(kind: str, midi: int) -> list[float]:
        key = (kind, midi)
        if key not in cache:
            cache[key] = {"m": synth_marimba, "p": synth_pluck, "b": synth_bass, "c": synth_bell}[kind](midi)
        return cache[key]

    # Dreamy Lydian-tinted adventure progression: Cmaj7 | D6 | Em7 | Gmaj7
    bars = [
        (48, [60, 64, 67, 71], [76, 79, 83, 79, 76, 74, 71, 74]),
        (50, [62, 66, 69, 71], [78, 81, 83, 81, 78, 74, 71, 74]),
        (52, [64, 67, 71, 74], [79, 83, 86, 83, 79, 76, 74, 76]),
        (43, [59, 62, 66, 67], [74, 78, 83, 81, 79, 78, 74, 71]),
    ]

    for bar_i, (bass_m, chord, mel) in enumerate(bars):
        b0 = bar_i * 4
        for b in range(4):
            t0 = int((b0 + b) * beat_s * R)
            if b in (0, 2):
                mix_loop(L, Rr, kick, t0, 0.48, 0.0)
            if b == 3:
                mix_loop(L, Rr, wood, t0, 0.25, 0.22)
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.14, 0.3 if b % 2 else -0.3)
        for offset in (0.0, 2.0):
            mix_loop(L, Rr, get_note("b", bass_m), int((b0 + offset) * beat_s * R), 0.58, -0.05)
        for offset in (0.0, 1.5, 3.0):
            for ci, m in enumerate(chord):
                mix_loop(L, Rr, get_note("p", m), int(((b0 + offset) * beat_s + ci * 0.025) * R), 0.22, -0.35 + ci * 0.2)
        for step_i, m in enumerate(mel):
            mix_loop(L, Rr, get_note("c", m), int((b0 + step_i * 0.5) * beat_s * R), 0.28 if step_i % 2 == 0 else 0.18, -0.3 + (step_i % 4) * 0.2)

    save_stereo("bgm_cosmic", L, Rr, peak_amp=15500)


def build_bgm_chill() -> None:
    """8.0s warm lo-fi paper-scrapbook loop (16 beats = 4 bars at 120 BPM). Cozy kalimba + mellow bass."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total

    kick = synth_kick()
    shaker = synth_shaker(404)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_note(kind: str, midi: int) -> list[float]:
        key = (kind, midi)
        if key not in cache:
            cache[key] = {"m": synth_marimba, "p": synth_pluck, "b": synth_bass, "c": synth_bell}[kind](midi)
        return cache[key]

    # Warm jazzy major7 progression: Fmaj7 | Em7 | Dm7 | Cmaj7
    bars = [
        (41, [60, 64, 65, 69], [72, 76, 77, 76, 72, 69]),
        (40, [59, 62, 64, 67], [71, 74, 76, 74, 71, 67]),
        (38, [57, 60, 62, 65], [69, 72, 74, 72, 69, 65]),
        (48, [59, 60, 64, 67], [71, 72, 76, 79, 76, 72]),
    ]

    for bar_i, (bass_m, chord, mel) in enumerate(bars):
        b0 = bar_i * 4
        mix_loop(L, Rr, kick, int(b0 * beat_s * R), 0.42, 0.0)
        mix_loop(L, Rr, kick, int((b0 + 2.5) * beat_s * R), 0.30, 0.0)
        for b in range(4):
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.12, 0.25 if b % 2 else -0.25)
        mix_loop(L, Rr, get_note("b", bass_m), int(b0 * beat_s * R), 0.60, -0.08)
        mix_loop(L, Rr, get_note("b", bass_m), int((b0 + 2.0) * beat_s * R), 0.45, -0.08)
        for offset in (0.0, 2.0):
            for ci, m in enumerate(chord):
                mix_loop(L, Rr, get_note("p", m), int(((b0 + offset) * beat_s + ci * 0.03) * R), 0.24, -0.3 + ci * 0.2)
        for idx_m, m in enumerate(mel):
            pos = b0 + [0.5, 1.0, 1.5, 2.5, 3.0, 3.5][idx_m]
            mix_loop(L, Rr, get_note("m", m), int(pos * beat_s * R), 0.28, 0.25 if idx_m % 2 else -0.22)

    save_stereo("bgm_chill", L, Rr, peak_amp=15000)


def build_bgm_retro() -> None:
    """8.0s upbeat funky pop-craft groove (16 beats = 4 bars at 120 BPM) for Vinyl & Magazine."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total

    kick = synth_kick()
    wood_hi = synth_woodblock(1040.0)
    wood_lo = synth_woodblock(740.0)
    shaker = synth_shaker(505)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_note(kind: str, midi: int) -> list[float]:
        key = (kind, midi)
        if key not in cache:
            cache[key] = {"m": synth_marimba, "p": synth_pluck, "b": synth_bass, "c": synth_bell}[kind](midi)
        return cache[key]

    # Funky disco-pop in G major: G | Em | C | D7
    bars = [
        (43, [62, 67, 71], [74, 79, 83, 79, 78, 74, 71, 74]),
        (40, [64, 67, 71], [76, 79, 83, 79, 76, 74, 71, 76]),
        (48, [64, 67, 72], [76, 79, 84, 83, 79, 76, 72, 76]),
        (50, [62, 66, 69, 72], [74, 78, 81, 84, 81, 78, 74, 72]),
    ]

    for bar_i, (bass_m, chord, mel) in enumerate(bars):
        b0 = bar_i * 4
        for b in range(4):
            t0 = int((b0 + b) * beat_s * R)
            mix_loop(L, Rr, kick, t0, 0.60, 0.0)
            if b in (1, 3):
                mix_loop(L, Rr, wood_hi if b == 1 else wood_lo, t0, 0.40, 0.28 if b == 1 else -0.28)
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.22, -0.3 if b % 2 else 0.3)
        # Bouncy octave disco bass
        for step_b in range(8):
            m = bass_m if step_b % 2 == 0 else bass_m + 12
            mix_loop(L, Rr, get_note("b", m), int((b0 + step_b * 0.5) * beat_s * R), 0.52 if step_b % 2 == 0 else 0.36, -0.05)
        for offset in (0.5, 1.5, 2.5, 3.5):
            for ci, m in enumerate(chord):
                mix_loop(L, Rr, get_note("p", m), int(((b0 + offset) * beat_s + ci * 0.009) * R), 0.26, -0.35 + ci * 0.2)
        for step_i, m in enumerate(mel):
            if step_i in (0, 1, 2, 4, 5, 7):
                mix_loop(L, Rr, get_note("c", m), int((b0 + step_i * 0.5) * beat_s * R), 0.30, 0.28 if step_i % 2 else -0.24)

    save_stereo("bgm_retro", L, Rr, peak_amp=16500)


def synth_rhodes(midi: float, dur: float = 0.95) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 160.0)
        trem = 0.88 + 0.12 * math.sin(2 * math.pi * 4.2 * t)
        s = (
            math.sin(2 * math.pi * f * t) * math.exp(-t * 2.6)
            + 0.18 * math.sin(4 * math.pi * f * t) * math.exp(-t * 7.5)
            + 0.08 * math.sin(6 * math.pi * f * t) * math.exp(-t * 16.0)
        )
        out[i] = s * atk * trem * 0.55
    return out


def synth_chiptune(midi: float, dur: float = 0.24) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 400.0)
        sq = (
            math.sin(2 * math.pi * f * t)
            + 0.33 * math.sin(6 * math.pi * f * t)
            + 0.18 * math.sin(10 * math.pi * f * t)
        )
        out[i] = sq * atk * math.exp(-t * 9.5) * 0.45
    return out


def synth_brass(midi: float, dur: float = 0.85) -> list[float]:
    f = midi_to_hz(midi)
    n = int(R * dur)
    out = [0.0] * n
    for i in range(n):
        t = i / R
        atk = 1.0 - math.exp(-t * 42.0)
        s = (
            0.55 * math.sin(2 * math.pi * f * t)
            + 0.30 * math.sin(4 * math.pi * f * t)
            + 0.18 * math.sin(6 * math.pi * f * t)
            + 0.08 * math.sin(8 * math.pi * f * t)
        )
        out[i] = s * atk * math.exp(-t * 2.1) * 0.5
    return out


def build_bgm_lofi() -> None:
    """8.0s cozy Lo-Fi Rain & Rhodes loop (4 bars at 120 BPM) for CozyCup & Scrapbook."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    rng = random.Random(606)
    rain_l = filtered_noise(dur, 0.28, 0.08, lambda _t: 0.065, rng)
    rain_r = filtered_noise(dur, 0.26, 0.07, lambda _t: 0.065, random.Random(607))
    L = list(rain_l)
    Rr = list(rain_r)
    for _ in range(90):
        idx = rng.randint(0, total - 1)
        val = rng.uniform(0.05, 0.14) * rng.choice([-1, 1])
        L[idx] += val
        Rr[idx] += val * 0.8

    kick = synth_kick()
    shaker = synth_shaker(608)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_n(k: str, m: int) -> list[float]:
        key = (k, m)
        if key not in cache:
            cache[key] = {"r": synth_rhodes, "b": synth_bass, "c": synth_bell}[k](m)
        return cache[key]

    bars = [
        (45, [57, 60, 64, 67], [76, 72, 71, 69]),
        (41, [57, 60, 64, 65], [72, 74, 72, 69]),
        (48, [59, 60, 64, 67], [76, 79, 76, 74]),
        (43, [59, 62, 65, 67], [74, 71, 69, 71]),
    ]
    for bi, (bm, ch, mel) in enumerate(bars):
        b0 = bi * 4
        mix_loop(L, Rr, kick, int(b0 * beat_s * R), 0.36, 0.0)
        mix_loop(L, Rr, kick, int((b0 + 2.5) * beat_s * R), 0.26, 0.0)
        for b in (1, 3):
            mix_loop(L, Rr, shaker, int((b0 + b) * beat_s * R), 0.14, 0.2 if b == 1 else -0.2)
        mix_loop(L, Rr, get_n("b", bm), int(b0 * beat_s * R), 0.55, -0.05)
        for ci, m in enumerate(ch):
            mix_loop(L, Rr, get_n("r", m), int((b0 * beat_s + ci * 0.04) * R), 0.28, -0.3 + ci * 0.2)
        for mi, m in enumerate(mel):
            mix_loop(L, Rr, get_n("c", m), int((b0 + mi + 0.5) * beat_s * R), 0.18, 0.28 if mi % 2 else -0.28)
    save_stereo("bgm_lofi", L, Rr, peak_amp=15000)


def build_bgm_arcade() -> None:
    """8.0s upbeat 8-bit chiptune-craft loop (4 bars at 120 BPM) for Arcade & Comic."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total
    kick = synth_kick()
    wood = synth_woodblock(1180.0)
    shaker = synth_shaker(707)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_n(k: str, m: int) -> list[float]:
        key = (k, m)
        if key not in cache:
            cache[key] = {"q": synth_chiptune, "b": synth_bass}[k](m)
        return cache[key]

    bars = [
        (48, [60, 64, 67, 72], [72, 76, 79, 84, 79, 76, 74, 76]),
        (45, [57, 60, 64, 69], [72, 76, 81, 79, 76, 72, 74, 72]),
        (41, [57, 60, 65, 69], [69, 72, 77, 81, 77, 74, 72, 69]),
        (43, [59, 62, 67, 71], [71, 74, 79, 83, 79, 74, 76, 79]),
    ]
    for bi, (bm, arp, mel) in enumerate(bars):
        b0 = bi * 4
        for b in range(4):
            t0 = int((b0 + b) * beat_s * R)
            mix_loop(L, Rr, kick, t0, 0.58 if b % 2 == 0 else 0.32, 0.0)
            if b in (1, 3):
                mix_loop(L, Rr, wood, t0, 0.35, 0.25 if b == 1 else -0.25)
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.2, 0.3)
        for s in range(8):
            mix_loop(L, Rr, get_n("b", bm if s % 2 == 0 else bm + 12), int((b0 + s * 0.5) * beat_s * R), 0.45, -0.08)
            mix_loop(L, Rr, get_n("q", arp[s % len(arp)]), int((b0 + s * 0.5) * beat_s * R), 0.22, -0.35)
            mix_loop(L, Rr, get_n("q", mel[s]), int((b0 + s * 0.5) * beat_s * R), 0.34, 0.30)
    save_stereo("bgm_arcade", L, Rr, peak_amp=16000)


def build_bgm_acoustic() -> None:
    """8.0s sunny acoustic guitar & shaker travel groove (4 bars at 120 BPM)."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total
    kick = synth_kick()
    shaker = synth_shaker(808)
    wood = synth_woodblock(720.0)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_n(k: str, m: int) -> list[float]:
        key = (k, m)
        if key not in cache:
            cache[key] = {"p": synth_pluck, "b": synth_bass, "m": synth_marimba}[k](m)
        return cache[key]

    bars = [
        (43, [55, 59, 62, 67], [71, 74, 79, 74, 71, 67]),
        (50, [57, 62, 66, 69], [74, 78, 81, 78, 74, 69]),
        (40, [55, 59, 64, 67], [71, 76, 79, 76, 74, 71]),
        (48, [55, 60, 64, 67], [72, 76, 79, 76, 74, 72]),
    ]
    for bi, (bm, ch, mel) in enumerate(bars):
        b0 = bi * 4
        for b in range(4):
            if b in (0, 2):
                mix_loop(L, Rr, kick, int((b0 + b) * beat_s * R), 0.46, 0.0)
            if b in (1, 3):
                mix_loop(L, Rr, wood, int((b0 + b) * beat_s * R), 0.24, -0.2)
            mix_loop(L, Rr, shaker, int((b0 + b + 0.5) * beat_s * R), 0.18, 0.35 if b % 2 else -0.35)
        for off in (0.0, 1.5, 2.0, 3.5):
            mix_loop(L, Rr, get_n("b", bm), int((b0 + off) * beat_s * R), 0.54, -0.05)
        for off in (0.0, 0.75, 1.5, 2.0, 2.75, 3.5):
            for ci, m in enumerate(ch):
                mix_loop(L, Rr, get_n("p", m), int(((b0 + off) * beat_s + ci * 0.014) * R), 0.24, -0.35 + ci * 0.22)
        for mi, m in enumerate(mel):
            pos = b0 + [0.0, 0.5, 1.0, 2.0, 2.5, 3.0][mi]
            mix_loop(L, Rr, get_n("m", m), int(pos * beat_s * R), 0.28, 0.24)
    save_stereo("bgm_acoustic", L, Rr, peak_amp=16000)


def build_bgm_jazz() -> None:
    """8.0s swung cafe jazz upright bass + warm Rhodes chords (4 bars at 120 BPM)."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total
    shaker = synth_shaker(909)
    wood = synth_woodblock(920.0)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_n(k: str, m: int) -> list[float]:
        key = (k, m)
        if key not in cache:
            cache[key] = {"r": synth_rhodes, "b": synth_bass, "m": synth_marimba}[k](m)
        return cache[key]

    bars = [
        ([50, 53, 55, 57], [60, 64, 65, 69], [77, 76, 72, 74]),
        ([43, 47, 50, 53], [59, 62, 65, 69], [74, 71, 69, 71]),
        ([48, 52, 55, 57], [59, 62, 64, 67], [76, 79, 76, 72]),
        ([45, 48, 52, 55], [60, 64, 67, 71], [72, 74, 76, 72]),
    ]
    for bi, (walk, ch, mel) in enumerate(bars):
        b0 = bi * 4
        for b in range(4):
            mix_loop(L, Rr, get_n("b", walk[b]), int((b0 + b) * beat_s * R), 0.62, -0.1)
            mix_loop(L, Rr, shaker, int((b0 + b) * beat_s * R), 0.16, 0.3)
            if b in (1, 3):
                mix_loop(L, Rr, shaker, int((b0 + b + 0.66) * beat_s * R), 0.14, 0.32)
                mix_loop(L, Rr, wood, int((b0 + b) * beat_s * R), 0.22, -0.25)
        for off in (0.0, 1.66, 3.0):
            for ci, m in enumerate(ch):
                mix_loop(L, Rr, get_n("r", m), int(((b0 + off) * beat_s + ci * 0.015) * R), 0.24, -0.28 + ci * 0.18)
        for mi, m in enumerate(mel):
            mix_loop(L, Rr, get_n("m", m), int((b0 + mi + 0.33) * beat_s * R), 0.25, 0.26)
    save_stereo("bgm_jazz", L, Rr, peak_amp=15500)


def build_bgm_epic() -> None:
    """8.0s heroic cinematic build & triumph brass groove (4 bars at 120 BPM) for Trophy & Space."""
    dur = 8.0
    total = int(R * dur)
    beat_s = 0.5
    L = [0.0] * total
    Rr = [0.0] * total
    kick = synth_kick()
    shaker = synth_shaker(1010)
    cache: dict[tuple[str, int], list[float]] = {}

    def get_n(k: str, m: int) -> list[float]:
        key = (k, m)
        if key not in cache:
            cache[key] = {"h": synth_brass, "b": synth_bass, "c": synth_bell}[k](m)
        return cache[key]

    bars = [
        (48, [60, 67, 72], [72, 74, 76, 79]),
        (41, [57, 65, 69], [77, 76, 74, 72]),
        (45, [57, 64, 69], [76, 79, 81, 79]),
        (43, [59, 67, 74], [79, 81, 83, 84]),
    ]
    for bi, (bm, ch, mel) in enumerate(bars):
        b0 = bi * 4
        for s in range(8):
            vel = 0.58 if s % 2 == 0 else 0.30
            mix_loop(L, Rr, kick, int((b0 + s * 0.5) * beat_s * R), vel, 0.0)
            mix_loop(L, Rr, shaker, int((b0 + s * 0.5) * beat_s * R), 0.16, 0.28 if s % 2 else -0.28)
        for off in (0.0, 2.0):
            mix_loop(L, Rr, get_n("b", bm), int((b0 + off) * beat_s * R), 0.65, 0.0)
            for ci, m in enumerate(ch):
                mix_loop(L, Rr, get_n("h", m), int((b0 + off) * beat_s * R), 0.26, -0.3 + ci * 0.3)
        for mi, m in enumerate(mel):
            mix_loop(L, Rr, get_n("c", m), int((b0 + mi) * beat_s * R), 0.30, 0.22 if mi % 2 else -0.22)
    save_stereo("bgm_epic", L, Rr, peak_amp=16500)


if __name__ == "__main__":
    build_sfx()
    build_bgm_playful()
    build_bgm_party()
    build_bgm_cosmic()
    build_bgm_chill()
    build_bgm_retro()
    build_bgm_lofi()
    build_bgm_arcade()
    build_bgm_acoustic()
    build_bgm_jazz()
    build_bgm_epic()
    wavs = sorted(f for f in os.listdir(OUT_DIR) if f.endswith(".wav"))
    print(f"Generated {len(wavs)} WAV files in {OUT_DIR}: {', '.join(wavs)}")
