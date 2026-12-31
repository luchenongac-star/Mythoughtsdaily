"""Original upbeat 132 BPM piece (generated, royalty-free). Writes public/audio/recap-chill.mp3"""
import numpy as np, wave, subprocess, os, tempfile
SR = 44100; BEAT = 60 / 132; DUR = 30
n = SR * DUR; out = np.zeros((n, 2)); rng = np.random.default_rng(3)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(sig, start, gain, pan=0.0):
    i = int(start * SR); sig = sig[: max(0, n - i)] * gain
    out[i:i + len(sig), 0] += sig * (1 - pan); out[i:i + len(sig), 1] += sig * (1 + pan)
def key(m, length, decay):  # soft electric-piano tone
    t = np.arange(int(length * SR)) / SR; f = hz(m)
    s = np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t)*np.exp(-t*3) + .12*np.sin(6*np.pi*f*t)*np.exp(-t*5)
    return s * np.minimum(1, t/.012) * np.exp(-t*decay) * np.minimum(1, (length-t)/.1)
chords = [(53,57,60,64), (52,55,59,62), (50,53,57,60), (48,52,55,59)]  # Fmaj7 Em7 Dm7 Cmaj7
tune = [(76,72,69,72), (74,71,67,71), (72,69,65,69), (71,72,76,79)]
for bar in range(int(DUR / (4*BEAT)) + 1):
    t0 = bar*4*BEAT; c = chords[bar % 4]
    for k, m in enumerate(c): add(key(m, 4*BEAT, .7), t0 + k*.025, .11, (k-1.5)*.15)
    add(key(c[0]-12, 2*BEAT, .9), t0, .22); add(key(c[0]-12, 1.5*BEAT, 1.2), t0 + 2.5*BEAT, .16)
    for k, m in enumerate(tune[bar % 4]): add(key(m, 1.6*BEAT, 2.2), t0 + k*BEAT + (.5*BEAT if k == 3 else 0), .09, .25)
    for b in range(4):  # four-on-the-floor kick, clap on 2 and 4, off-beat hat
        t = np.arange(int(.16*SR))/SR
        add(np.sin(2*np.pi*(110*np.exp(-t*16))*t)*np.exp(-t*20), t0 + b*BEAT, .45)
        if b % 2: add(rng.uniform(-1,1,len(t))*np.exp(-t*30), t0 + b*BEAT, .13)
        add(rng.uniform(-1,1,2200)*np.linspace(1,0,2200), t0 + (b+.5)*BEAT, .06, .3)
        add(key(c[0]-12, .5*BEAT, 3), t0 + (b+.5)*BEAT, .18)
for k in range(24):  # build-up into the drop at beat 6
    t = np.arange(int(.09*SR))/SR
    add(rng.uniform(-1,1,len(t))*np.exp(-t*35), k*BEAT/4, .04 + .007*k)
for b in range(6, 66, 4):  # low boom on each bar
    t = np.arange(int(.7*SR))/SR
    add(np.sin(2*np.pi*(48*t + 4*np.exp(-t*8)))*np.exp(-t*5), b*BEAT, .5)
t = np.arange(n)/SR
out *= (np.minimum(1, t/.6) * np.minimum(1, (DUR-t)/1.5))[:, None]
out = np.tanh(out*1.8)*.9
wav = os.path.join(tempfile.gettempdir(), "recap-chill.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype("<i2").tobytes())
dst = os.path.join(os.path.dirname(__file__), "..", "public", "audio", "recap-chill.mp3")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "lowpass=f=11000,aecho=0.8:0.5:60:0.2", "-t", str(DUR), "-b:a", "160k", dst], check=True)
