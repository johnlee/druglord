"""Render the two original looping scores. Optional tools: numpy, scipy and lameenc."""
from functools import lru_cache
from pathlib import Path

import lameenc
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(9228)
tau = 2 * np.pi


def noise(t, cutoff, mode="lowpass"):
    return signal.sosfilt(signal.butter(2, cutoff, mode, fs=SR, output="sos"), rng.normal(size=len(t)))


@lru_cache(None)
def voice(name, pitch, frames):
    freq = 440 * 2 ** ((pitch - 69) / 12)
    d = frames / SR
    tail = dict(strings=.42, horn=.18, pluck=.19, bass=.06, piano=1.45, bell=1.6)[name]
    attack = dict(strings=.077, horn=.032, pluck=.008, bass=.005, piano=.002, bell=.003)[name]
    t = np.arange(frames + round(SR * tail)) / SR
    wave = np.zeros_like(t)
    env = np.minimum(1, t / attack) * np.exp(-6 * np.maximum(0, t - d) / tail)
    if name in ("piano", "bell"):
        parts = [1, 2.002, 3.007, 4.013, 5.035, 6.055, 7.101] if name == "piano" else [1, 2, 3.99, 4.19, 6.95]
        for i, k in enumerate(parts):
            a = [1, .44, .19, .087, .09, .055, .034][i]
            wave += a * np.sin(tau * freq * k * t) * np.exp(-(1.3 + .98 * i) * t)
        wave += .25 * np.sin(tau * freq * 1.002 * t) * np.exp(-1.7 * t)
        wave += .085 * noise(t, 3200) * np.exp(-70 * t)
    elif name == "bass":
        phase = tau * freq * t
        wave = np.sin(phase) + .47*np.sin(2*phase) + .15*np.sin(3*phase)
        wave *= np.exp(-2*t)
    else:
        section = name == "strings"
        spread = [-.006, -.002, .001, .006] if section else [-.002, .002]
        for detune in spread:
            phase = tau * freq * (1 + detune) * t + rng.uniform(0, tau)
            phase += .00046 * freq * np.sin(tau * rng.uniform(4.9, 5.7) * t) * np.minimum(t * 5, 1)
            for h in range(1, min(13, int(8400/freq))):
                level = (1/h**1.12 if section else [1,.78,.56,.33,.18,.109,.08,.065,.05,.03,.025,.02][h-1])
                wave += level * np.sin(phase*h)/np.sqrt(len(spread))
        if name == "pluck":
            wave *= np.exp(-9*t)
        if name == "horn":
            wave *= (.72+.28*np.minimum(t/.12,1))*(1-.25*np.minimum(t/.55,1))
    return (wave*env).astype(np.float32)


@lru_cache(None)
def drum(name):
    t = np.arange(SR*2) / SR
    if name == "k":
        w = np.sin(tau*(52*t + 2.5*(1-np.exp(-48*t)))) * np.exp(-10*t)
        w += .14*noise(t,4600)*np.exp(-185*t)
    elif name == "s":
        w = .52 * noise(t, [900, 10500], "bandpass") * np.exp(-14*t)
        w += .43*np.sin(tau*192*t)*np.exp(-22*t)
    elif name == "t":
        w = sum(np.sin(tau*f*t) for f in (73.4,110.1,150,194))*.32*np.exp(-5*t)
    else:
        w = noise(t, [6600, 16000], "bandpass")*np.exp(-t*(3.2 if name=="c" else 45))
    return (w*np.minimum(1, t*1800)).astype(np.float32)


def put(at, w, vol, pan=0):
    start = round(at * beat * SR) % length
    left = min(length-start,len(w))
    for ch, side in enumerate((-1,1)):
        level = vol*np.sqrt(1+pan*side)
        mix[start:start+left,ch] += level*w[:left]
        if left<len(w):
            mix[:len(w)-left,ch] += level*w[left:]


def note(at, name, pitch, dur, vol, pan=0):
    put(at, voice(name,pitch,round(beat*dur*SR)), vol, pan)


# D minor, one chord per bar. Bass, viola, violin, upper chord tone.
chords = {
    "d":(38,53,57,62), "b":(34,53,58,62), "f":(41,53,57,60), "c":(36,52,55,60),
    "g":(31,50,55,58), "a":(33,52,57,61), "e":(40,52,55,58), "m":(33,52,57,60)
}
changes = "dbfcgbea" "dbcfgeba" "fcmgbfga" "dbfcgbaa"
# Each pair gives a melody pitch and duration in eighths.
phrases = [
 [(69,3),(74,1),(77,2),(76,1),(74,1)],[(72,1),(74,3),(70,2),(65,2)],
 [(69,3),(72,1),(77,2),(81,2)],[(79,3),(76,1),(72,2),(67,2)],
 [(70,2),(74,1),(77,1),(79,3),(77,1)],[(74,4),(72,2),(70,2)],
 [(67,1),(70,1),(76,2),(74,3),(70,1)],[(73,4),(69,2),(73,2)],
 [(74,3),(77,1),(81,2),(79,1),(77,1)],[(82,3),(81,1),(77,2),(74,2)],
 [(76,2),(79,1),(84,1),(83,1),(81,1),(79,2)],[(81,4),(77,3),(76,1)],
 [(74,2),(70,2),(67,3),(69,1)],[(70,2),(74,1),(76,1),(79,2),(76,2)],
 [(77,3),(74,1),(70,4)],[(69,2),(73,2),(76,1),(79,1),(81,2)],
 [(81,6),(79,2)],[(76,3),(72,1),(67,4)],[(69,3),(72,1),(76,4)],[(74,6),(70,2)],
 [(65,2),(70,1),(74,1),(77,4)],[(81,3),(79,1),(77,4)],[(79,2),(77,2),(74,2),(70,2)],[(73,5),(76,1),(79,2)],
 [(81,3),(77,1),(74,1),(69,1),(74,2)],[(70,3),(74,1),(77,2),(82,2)],
 [(81,2),(79,2),(77,3),(72,1)],[(76,2),(79,3),(76,1),(72,2)],
 [(74,3),(70,1),(67,2),(74,2)],[(77,2),(82,2),(81,2),(77,2)],
 [(76,2),(73,1),(69,1),(76,2),(79,2)],[(81,3),(76,1),(73,2),(69,2)]
]


def arrange(battle):
    global mix,beat,length
    beat = .4 if battle else .8
    bars = 32 if battle else 16
    length=round(bars*4*beat*SR)
    mix=np.zeros((length,2))
    for i in range(bars):
        at=i*4
        root,low,mid,high=chords[changes[i]]
        bridge=16<=i<24
        for j,n in enumerate([low,mid,high]):
            note(at+.013*j,"strings",n,3.9,.063 if battle else .052,[-.55,.12,.54][j])
        for j,k in enumerate([0,1,2,1,3,1,2,1]):
            pitch=[root+12,low+12,mid+12,high+12][k]
            note(at+j*.5,"pluck" if battle else "piano",pitch,.37 if battle else .98,
                 (.11 if battle else .068)*(1 if j%2==0 else .67),-.38 if j%2==0 else .35)
        cursor=at
        for n,d in phrases[i]:
            if battle:
                note(cursor,"strings" if bridge else "horn",n-12,.455*d,.13 if bridge else .116,-.12)
                note(cursor+.018,"strings",n,.46*d,.091,.37)
                if d>=3:
                    note(cursor,"bell",n+12,.75,.048,.56)
            elif i%4!=3:
                note(cursor,"piano",n,d*.48,.165,.05)
                if d>=3:
                    note(cursor+.03,"bell",n+12,.72,.023,.54)
            cursor+=d*.5
        if not battle:
            note(at,"bass",root,3,.16)
            note(at+2.5,"piano",mid-12,1.3,.088,-.25)
            continue
        for j,n in enumerate([root,root+12,root,root+7,root+12,root,root+7,root+12]):
            note(at+j*.5,"bass",n,.44,.17 if j in (0,3,4,6) else .11)
            if not bridge and j in (0,3,6):
                note(at+j*.5,"horn",low-12,.36,.105,-.42)
                note(at+j*.5,"horn",mid-12,.36,.083,.32)
        for j in range(8):
            put(at+j*.5,drum("h"),.087 if j%2 else .054,.4)
        for pos in ([0,2.5] if bridge else [0,1.5,2,3.5]):
            put(at+pos,drum("k"),.46)
        for pos in ([2] if bridge else [1,3]):
            put(at+pos,drum("s"),.32,-.08)
        if i%4==0:
            put(at,drum("c"),.123,.3)
            put(at,drum("t"),.32,-.1)
        if i%4==3:
            for j in range(4):
                put(at+3+j*.25,drum("s" if j%2 else "t"),.14+.05*j,.17*j-.35)
    # Circular room reflections preserve ambience across the loop seam.
    t=np.arange(SR*2)/SR
    dry=mix.mean(axis=1)
    for ch in range(2):
        ir=noise(t,5400)*np.exp(-4*t)*(t>.025)
        ir/=np.linalg.norm(ir)
        wet=signal.fftconvolve(dry,ir)
        wet[:len(wet)-length]+=wet[length:]
        mix[:,ch]+=(.23 if battle else .39)*wet[:length]
        mix[:,ch]+=.115*np.roll(dry,round(beat*SR*(.75 if ch else 1.5)))
    mix=np.tanh(mix*1.4)*.86
    data=np.round(mix*32767).astype('<i2')
    name="midnight-rush" if battle else "rain-on-glass"
    enc=lameenc.Encoder()
    enc.set_in_sample_rate(SR)
    enc.set_bit_rate(160)
    enc.set_channels(2)
    enc.set_quality(2)
    Path("public/audio/"+name+".mp3").write_bytes(enc.encode(data.tobytes())+enc.flush())
    print(name, "dB RMS",20*np.log10(np.sqrt((mix**2).mean())), "peak",abs(mix).max())


if __name__=="__main__":
    Path("public/audio").mkdir(exist_ok=True)
    arrange(True)
    arrange(False)
