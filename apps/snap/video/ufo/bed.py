"""original sci-fi chase bed + sound effects + voices -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('ufo_t.json')); SR=48000; N=int((T['total']+.1)*SR); rng=np.random.default_rng(3)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N)
def add(b,s,t,g=1):
    i=int(t*SR); 
    if i>=N or i<0: return
    j=min(N,i+len(s)); b[i:j]+=s[:j-i]*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def glide(f0,f1,d,shape='sin'):
    t=tt(d); f=f0*(f1/f0)**(t/d); p=2*np.pi*np.cumsum(f)/SR
    return np.sin(p) if shape=='sin' else np.tanh(3*np.sin(p))
def kick(): t=tt(.22); return np.sin(2*np.pi*(45*t+90*(1-np.exp(-t*30))/30*3))*np.exp(-t*14)
def noise(d,k): return rng.standard_normal(int(d*SR))*np.exp(-tt(d)*k)
def hat(): return np.diff(noise(.05,90),prepend=0)
def snare(): return noise(.16,24)*.7+np.sin(2*np.pi*190*tt(.16))*np.exp(-tt(.16)*28)*.5
def bass(m,d): t=tt(d); f=hz(m); return np.tanh(2.2*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)))*np.minimum(1,t*200)*np.exp(-t*5)
def ther(m0,m1,d):
    t=tt(d); f=hz(m0)*(hz(m1)/hz(m0))**np.clip(t/.08,0,1)*(1+.018*np.sin(2*np.pi*6.5*t)); p=2*np.pi*np.cumsum(f)/SR
    return (np.sin(p)+.25*np.sin(2*p))*np.minimum(1,t*40)*np.minimum(1,(d-t)*30)
B=60/168; pat=[40,40,43,40,46,45,43,38]
lead=[64,67,70,69,67,63,64,None,64,70,76,75,72,70,69,67]
def groove(a,b,key=0,heavy=1):
    t=a;k=0;prev=64
    while t<b-.05:
        add(mus,kick(),t,.55*heavy); add(mus,hat(),t+B/2,.16)
        if k%2: add(mus,snare(),t,.26*heavy)
        add(mus,bass(pat[k%8]+key,B*.5),t,.22); add(mus,bass(pat[k%8]+key+12,B*.45),t+B/2,.14)
        m=lead[k%16]
        if m: add(mus,ther(prev+key,m+key,min(B*1.02,b-t)),t,.085); prev=m
        t+=B;k+=1
groove(.35,T['chop1'])
groove(T['s2'],T['chop2'],2)
groove(T['s3'],T['q'],0,1.1)
groove(T['end'],T['total']-.5,5)
# tension under the question
t=T['q'];k=0
while t<T['book']-.05:
    fast=t>T['cd']; add(fx,np.sin(2*np.pi*(1500 if k%2 else 1100)*tt(.05))*np.exp(-tt(.05)*70),t,.35); add(mus,bass(28+(k%2),.4),t,.25); t+=.25 if fast else .5;k+=1
def boom(t,g=1): add(fx,glide(150,32,.9)*np.exp(-tt(.9)*4),t,.8*g); add(fx,np.convolve(noise(.7,7),np.ones(12)/12,'same'),t,1.0*g)
def chop(t):
    add(fx,np.diff(noise(.22,-6),prepend=0)*.12,t-.2); add(fx,glide(5200,2400,.3)*np.exp(-tt(.3)*12),t,.18); add(fx,noise(.12,45),t,.6); boom(t,.75)
def laser(t,a,b,d,g=.2): add(fx,glide(a,b,d,'sq')*np.exp(-tt(d)*2/d),t,g)
boom(0,1.1); add(fx,glide(500,900,.6,'sq'),.25,.06); add(fx,glide(900,500,.6,'sq'),.85,.06)
chop(T['chop1']); 
for o in(0,.22): add(fx,np.tanh(4*np.sin(2*np.pi*110*tt(.18 if o==0 else .5))),T['u04']-.42+o,.22)
laser(T['u04']+T['d04']-.55,1800,200,.4)
add(fx,glide(180,2600,T['over']-T['suck'],'sin')*np.linspace(.3,1,len(tt(T['over']-T['suck']))),T['suck'],.16)
add(fx,glide(700,90,.1),T['over'],.5); boom(T['over'],.8)
for i,m in enumerate((55,51,48)): add(fx,bass(m-12,.3),T['over']+.1+i*.2,.4)
d=T['s2']-T['rew']; t=tt(d); add(fx,np.sin(2*np.pi*np.cumsum(900+700*np.sign(np.sin(2*np.pi*17*t))+900*t/d)/SR)*.5+rng.standard_normal(len(t))*.12,T['rew'],.22)
chop(T['chop2'])
for i,m in enumerate((72,76,79,84,88)): add(fx,np.sin(2*np.pi*hz(m)*tt(.8))*np.exp(-tt(.8)*5),T['chop2']+.42+i*.06,.2)
boom(T['s3']); laser(T['u10']+T['d10']-.5,2400,500,.35,.12)
add(fx,np.tanh(4*np.sin(2*np.pi*104*tt(.35))),T['u11']+.05,.12)
for i,m in enumerate((67,71,74,79)): add(fx,np.sin(2*np.pi*hz(m+12)*tt(.7))*np.exp(-tt(.7)*6),T['u12']+i*.07,.16)
boom(T['q'],.6); add(fx,glide(200,1800,.9),T['book'],.14); boom(T['end'],.8)
for i in range(1,16):
    w=wave.open(f'p/u{i:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17
    add(vo,x,T[f'u{i:02d}'])
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); duck=1-.55*np.clip(env/.05,0,1)
m=vo*1.15+(mus*.62+fx*.42)*duck
m=np.tanh(m*1.15); m[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print(r(vo),r(mus*.62*duck),r(fx*.42*duck))
