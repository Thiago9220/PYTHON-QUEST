"""Trilha de combate em 120 BPM e efeitos sintetizados para a montagem D-04."""
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile

root=Path(__file__).resolve().parents[2]
sr=48000
length=42
mix=np.zeros((sr*length,2))
rng=np.random.default_rng(404)
pi=np.pi
def axis(s):
    return np.arange(round(s*sr))/sr

def sound(at, wave, level, pan=0):
    i=round(sr*at)
    n=min(len(wave),len(mix)-i)
    if n<=0: return
    a=wave[:n].copy()
    k=min(n//3,240)
    a[:k]*=np.linspace(0,1,k)
    a[-k:]*=np.linspace(1,0,k)
    mix[i:i+n]+=a[:,None]*np.sqrt([1-pan,1+pan])*level

def noise(t,lo,hi):
    a=signal.sosfilt(signal.butter(3,[lo,hi],fs=sr,btype="bandpass",output="sos"),rng.normal(size=len(t)))
    return a/np.std(a)

def hit(at,level=1):
    t=axis(1.7)
    kick=np.sin(2*pi*(40*t+3.7*(1-np.exp(-45*t))))*np.exp(-4.6*t)
    attack=noise(t,80,440)*np.exp(-15*t)+0.47*noise(t,700,8500)*np.exp(-40*t)
    sound(at,.78*kick+.28*attack,.42*level)
    for p in (-.7,.7):
        body=noise(t,80,240)*np.exp(-3*t)+.41*noise(t,1300,2600)*np.exp(-6*t)
        sound(at+.024,body,.043*level,p)

def sweep(at,secs,level=1):
    t=axis(secs+.42)
    shape=np.exp(-np.abs(t-secs)*np.where(t<secs,3.4/secs,13))
    for p in [-.85,.85]:
        a=noise(t,180,2400)*.40+noise(t,75,250)*.75
        sound(at-secs,a*shape,.079*level,p)
    sound(at-secs,signal.chirp(t,49,secs,410,'logarithmic')*shape,.074*level)

def radio(at,level=1):
    for i in range(16):
        t=axis(rng.uniform(.007,.035))
        sound(at+rng.uniform(0,.24),noise(t,900,4100),.044*level,rng.uniform(-.6,.6))
    t=axis(.29)
    sound(at,np.sin(t*2*pi*980)*np.exp(-t*25),.065*level)
    sound(at+.098,np.sin(t*2*pi*1470)*np.exp(-t*23),.058*level)

def keys(a,b,count):
    for at in np.linspace(a,b,count)+rng.uniform(-.012,.012,count):
        t=axis(.06)
        click=noise(t,1200,6100)*np.exp(-t*160)
        click+=np.sin(2*pi*rng.uniform(300,730)*t)*np.exp(-105*t)
        sound(at,click,rng.uniform(.039,.095),rng.uniform(-.38,.38))

# A batida original está a 112 BPM. O primeiro ataque entra em 04.00.
raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(root/"client/public/music/chefe.mp3"),
    "-af","atempo=1.07142857","-f","f32le","-ar",str(sr),"-ac","2","-"])
music=np.frombuffer(raw,dtype="<f4").reshape(-1,2)[:28*sr]
t=np.arange(len(music))/sr
gain=np.interp(t,[0,1.6,2,4.1,5.5,6,10,11,14,15,20,21,26,27.8,27.99],[.51,.52,.34,.36,.32,.59,.55,.4,.42,.58,.58,.44,.58,.58,0])
mix[4*sr:4*sr+len(music)] += music*gain[:,None]
for at,dur,key in [(0,4,55),(31.94,6.2,48.999),(38,4,65.406)]:
    t=axis(dur)
    for pan in [-.65,.65]:
        tone=np.sin(2*pi*key*t)+.53*np.sin(2*pi*(2.006*key+pan)*t)+.31*np.sin(2*pi*(3*key-pan)*t)
        bed=.34*noise(t,120,370)+.13*noise(t,800,3300)
        sound(at,(tone+bed)*np.interp(t,[0,.14,dur-.4,dur],[0,1,.65,0]),.049,pan)
for at in [0,.54,1.08,1.62,32.32,33.4,34.48,35.56,36.64]:
    t=axis(.48)
    sound(at,np.sin(2*pi*t*(540 if at<2 else 830))*np.exp(-t*10),.055)
    sound(at+.19,np.sin(2*pi*t*405)*np.exp(-t*9),.013,-.6)
for at in [0,2,4,5.5,8,10,13,14.5,17.5,19,20.5,22,24,25.5,28.5,30,32,36,38]:
    hit(at,1.32 if at in [0,4,10,24,30,38] else .84)
    if at>0: sweep(at,1.13 if at in [4,10,24,30,38] else .34,.9 if at not in [32,36] else .4)
for at in [1.84,8.06,17.53,28.6,31.83,35.8]: radio(at)
for start,end,num in [(5.68,7.58,26),(14.66,17.15,39),(19,19.8,12),(20.5,21.18,9),(22,22.92,15),(25.56,28.1,38)]:
    keys(start,end,num)
for at in [8.2,17.7,28.75,38]:
    for i,hz in enumerate([523.25,784,1046.5]):
        t=axis(1.6)
        sound(at+.091*i,np.sin(t*2*pi*hz)*np.exp(-4*t),.061,.33*i-.33)
# Acorde final, com harmônicos desafinados e cauda estéreo.
t=axis(4)
for pan in (-.8,.8):
    chord=sum(np.sin(t*2*pi*(f+pan*.7)) for f in (130.812,196,261.626,392,587.33))
    sound(38,chord*np.exp(-.77*t),.038,pan)
mix[-sr:]*=np.linspace(1,0,sr)[:,None]
wavfile.write(root/"dist/d04/master.wav",sr,np.tanh(mix*1.34).astype('float32'))

