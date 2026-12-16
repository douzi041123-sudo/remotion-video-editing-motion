"""Synthesises an original 30 s / 120 BPM soundtrack plus sound effects -> public/audio.mp3"""
import os, subprocess, tempfile, wave
import numpy as np
SR, DUR = 44100, 30.0
N = int(SR * DUR)
mix = np.zeros(N, np.float32)
rng = np.random.default_rng(7)

def add(sig, at, gain=1.0):
    i = int(at * SR)
    n = min(len(sig), N - i)
    if n > 0: mix[i:i + n] += sig[:n].astype(np.float32) * gain
def T(d): return np.arange(int(SR * d)) / SR
def pluck(f, d=.32):
    t = T(d); return (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t)) * np.exp(-9*t)
def kick():
    t = T(.22); return np.sin(2*np.pi*(48*t + 9*(1-np.exp(-28*t)))) * np.exp(-14*t)
def noise(d, k): t = T(d); return rng.standard_normal(len(t)) * np.exp(-k*t)
def hat(): return np.diff(noise(.05, 90), prepend=0)
def sweep(a, b, d): t = T(d); return np.sin(2*np.pi*(a*t + (b-a)*t*t/(2*d))) * np.sin(np.pi*t/d)
def bell(f, d=.9): t = T(d); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.76*t)) * np.exp(-5*t)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [(48, [60, 64, 67, 71]), (45, [60, 64, 69, 72]), (41, [60, 65, 69, 72]), (43, [59, 62, 67, 74])]
PAT = [0, 2, 1, 3, 2, 1, 3, 2]
def silent(t): return 6.0 <= t < 8.0 or 14.0 <= t < 14.5 or 25.0 <= t < 26.0
for b in range(int(DUR * 4)):                      # eighth notes
    t = b * .25
    if t < 5 or silent(t): continue
    root, ch = CH[int(t // 2) % 4]
    full = t >= 9
    add(pluck(hz(ch[PAT[b % 8]] + 12)), t, .09)
    if b % 2 == 0:
        add(pluck(hz(root), .42), t, .2)
        if full: add(kick(), t, .42 if b % 4 == 0 else .18)
    elif full: add(hat(), t, .07)
    if full and b % 4 == 2: add(noise(.12, 32), t, .07)
# typing + pencil
for i in range(14): add(noise(.02, 220), .04 + i * .045, .16)
for a in (.85, 1.0, 1.15, 1.3): add(np.convolve(noise(.18, 9), np.ones(6)/6, 'same'), a, .12)
add(sweep(900, 180, .36), 1.5, .16); add(kick(), 1.86, .7)
for d in (2.45, 2.95, 3.4, 3.9): add(sweep(300, 900, .12), d - .12, .12); add(kick(), d, .35)
for s in (6.6, 6.93): add(np.diff(noise(.16, 16), prepend=0), s, .34)
add(noise(.4, 11), 7.52, .16); add(bell(410, .5), 7.52, .22)
for s, f in ((9.38, 880), (10.72, 988), (11.46, 1175)): add(bell(f, .4), s, .14)
for i in range(6): add(np.sign(np.sin(2*np.pi*(90+i*140)*T(.05))), 11.55 + i*.065, .05)
for i in range(6): add(noise(.02, 200), 12.6 + i*.2, .14)
add(sweep(420, 240, .22), 13.85, .16)
for s in (14.35, 14.6): add(kick(), s, .55); add(noise(.03, 150), s, .25)
add(noise(.1, 40), 14.75, .3)
add(sweep(200, 1500, .9), 16.2, .06); add(sweep(400, 2600, .25), 17.12, .12); add(bell(1320), 17.36, .16)
for i in range(10): add(pluck(hz(84 + i % 5), .1), 20.5 + i*.1, .06)
add(sweep(180, 900, 1.6), 24.0, .07)
add(kick(), 25.95, .95); add(noise(.12, 30), 25.95, .3)
for f in (1318, 1568, 2093): add(bell(f, 1.2), 26.05, .12)
for i, m in enumerate((72, 76, 79, 84)): add(bell(hz(m), 1.2), 28.75 + i*.07, .12)
t = np.arange(N) / SR
mix *= np.clip((DUR - t) / .5, 0, 1)
mix = np.tanh(mix * 1.25) * .8
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio.mp3')
with tempfile.TemporaryDirectory() as d:
    p = os.path.join(d, 'a.wav')
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-b:a', '160k', out], check=True)
print('wrote', os.path.normpath(out))
