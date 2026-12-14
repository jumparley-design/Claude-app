import json,numpy as np,wave
from scipy.signal import butter,sosfilt
R=44100;rng=np.random.default_rng(7)
T=lambda d:np.arange(int(R*d))/R
def env(n,a=0.005,dec=8.0):
    t=np.arange(n)/R;e=np.exp(-t*dec);k=int(R*a);e[:k]*=np.linspace(0,1,k);return e
def bell(f,d=0.8,dec=5):
    t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.01*t)+.15*np.sin(2*np.pi*f*3.02*t))*env(len(t),.003,dec)
def whoosh(d=.5):
    n=int(R*d);x=rng.standard_normal(n);out=np.zeros(n);seg=int(R*.02)
    for i in range(0,n,seg):
        fc=300+3500*(i/n)**1.3;sos=butter(2,[fc*.6,fc*1.5],btype='band',fs=R,output='sos');out[i:i+seg]=sosfilt(sos,x[max(0,i-512):i+seg])[-len(out[i:i+seg]):]
    w=np.sin(np.pi*np.linspace(0,1,n))**2;return out*w*2.2
def boom(d=1.0):
    t=T(d);f=90*np.exp(-t*3)+42;ph=2*np.pi*np.cumsum(f)/R;x=np.sin(ph)*env(len(t),.002,3.2)
    c=rng.standard_normal(len(t))*env(len(t),.001,60)*.5;sos=butter(2,2500,fs=R,output='sos');return 1.3*x+sosfilt(sos,c)
def pop(d=.09):
    t=T(d);f=950*np.exp(-t*25)+380;ph=2*np.pi*np.cumsum(f)/R;return np.sin(ph)*env(len(t),.001,40)*.9
def tap(d=.04):
    x=rng.standard_normal(int(R*d));sos=butter(2,[1500,5000],btype='band',fs=R,output='sos');return sosfilt(sos,x)*env(len(x),.0005,120)*1.4
def ping():
    a=bell(1046.5,.7,6)*.6;b=bell(1568,.9,5)*.6;o=np.zeros(int(R*1.1));o[:len(a)]+=a;s=int(R*.12);o[s:s+len(b)]+=b;return o*.8
def success():
    o=np.zeros(int(R*1.3))
    for i,f in enumerate([1046.5,1318.5,1568,2093]):
        b=bell(f,.9,4.5)*.45;s=int(R*.07*i);o[s:s+len(b)]+=b
    return o
def ticks():
    o=np.zeros(int(R*1.75));
    for k in range(22):
        tt=1.7*(1-(1-k/22)**1.6);s=int(R*tt);c=tap(.025)*.55;o[s:s+len(c)]+=c[:len(o)-s]
    return o
def cash():
    n=rng.standard_normal(int(R*.35));sos=butter(2,4000,btype='high',fs=R,output='sos');x=sosfilt(sos,n)*env(len(n),.001,14)*.7
    o=np.zeros(int(R*1.4));o[:len(x)]+=x;s=int(R*.09)
    for f in [2093,2637,3136]:
        b=bell(f,1.2,3.5)*.32;o[s:s+len(b)]+=b
    return o
def beep():
    t=T(.09);return np.sin(2*np.pi*1850*t)*env(len(t),.002,25)*.8
def send():
    t=T(.16);f=500+1400*t/.16;return np.sin(2*np.pi*np.cumsum(f)/R)*np.sin(np.pi*t/.16)*.55
def recv():
    o=np.zeros(int(R*.6));a=bell(880,.4,9)*.5;b=bell(1320,.45,8)*.5;o[:len(a)]+=a;s=int(R*.09);o[s:s+len(b)]+=b;return o
LIB={'beep':(beep,.7),'send':(send,.6),'recv':(recv,.8),'whoosh':(whoosh,.7),'boom':(boom,1.0),'pop':(pop,.55),'tap':(tap,.45),'ping':(ping,.75),'success':(success,.7),'ticks':(ticks,.6),'cash':(cash,.9)}
t=json.load(open(__import__('sys').argv[1] if len(__import__('sys').argv)>1 else 'timeline.json'));t0=t['frames'][0];dur=float(open('dur.txt').read())
mix=np.zeros(int(R*(dur+1.5)))
for ts,n in t['events']:
    f,g=LIB[n];x=f()*g;s=int(R*max(0,ts-t0));e=min(len(mix),s+len(x));mix[s:e]+=x[:e-s]
mix=mix[:int(R*dur)];mix=np.tanh(mix*1.1);mix/=np.abs(mix).max()/0.89
st=np.stack([mix,mix],1);d=(st*32767).astype('<i2')
w=wave.open('sfx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(d.tobytes());w.close();print('ok',len(mix)/R)
