"""original funk bed with lasers, a sizzle and a synth cat -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('cat_t.json')); SR=48000; N=int(round(T['total']*30)/30*SR); rng=np.random.default_rng(9)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N)
def add(b,s,t,g=1):
    i=int(t*SR)
    if i<0 or i>=N: return
    j=min(N,i+len(s)); b[i:j]+=s[:j-i]*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def glide(a,b,d,sq=False):
    t=tt(d); x=np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR); return np.tanh(3*x) if sq else x
nz=lambda d,k:rng.standard_normal(int(d*SR))*np.exp(-tt(d)*k)

bell=lambda m,d=.7:np.sin(2*np.pi*hz(m)*tt(d))*np.exp(-tt(d)*6)+.3*np.sin(2*np.pi*hz(m)*2.76*tt(d))*np.exp(-tt(d)*12)
def kick(): return glide(150,46,.26)*np.exp(-tt(.26)*13)
def clap(): return np.diff(nz(.16,28),prepend=0)*.7+nz(.16,40)*.3
def hat(o=0): d=.16 if o else .05; return np.diff(nz(d,22 if o else 70),prepend=0)*.5
def slap(m,d):   # rubbery funk bass
    x=tt(d); ph=2*np.pi*hz(m)*x; w=4.5*np.exp(-x*16)+.6
    return np.sin(ph+w*np.sin(ph))*np.exp(-x*5)
def stab(ns,d=.13): x=tt(d); return sum(np.tanh(2*np.sin(2*np.pi*hz(n)*x)) for n in ns)/len(ns)*np.exp(-x*15)
def meow(p=1,d=.55):  # cat synth: gliding pitch through two moving formants
    x=tt(d); f0=p*(430+260*np.sin(np.pi*np.clip(x/d*1.15,0,1))); ph=2*np.pi*np.cumsum(f0)/SR; o=np.zeros_like(x)
    fm=700+900*np.sin(np.pi*x/d)
    for h in range(1,9): o+=np.sin(h*ph)*(np.exp(-((h*f0-fm)/420)**2)+.35*np.exp(-((h*f0-2500)/600)**2)+.05)
    return o*np.sin(np.pi*x/d)**.6
def zap(a=3200,b=180,d=.45): return glide(a,b,d,True)*np.exp(-tt(d)*4)
def boom(t,g=1): add(fx,glide(140,28,1)*np.exp(-tt(1)*4),t,.9*g); add(fx,np.convolve(nz(.7,7),np.ones(14)/14,'same'),t,g)
def sizzle(t,d,g=.3): n=int(d*SR); add(fx,np.diff(rng.standard_normal(n),prepend=0)*np.linspace(1,.1,n)*(.6+.4*np.sin(2*np.pi*23*np.arange(n)/SR)),t,g)
# E dorian funk, 16ths
BS=[40,None,None,40,None,43,None,45, None,40,None,52,None,50,47,None]
MEL=[None,None,76,None,79,None,78,76, None,74,None,71,None,None,74,None]
def groove(a,b,bpm=122,key=0,h=1):
    B=60/bpm/4; t=a;k=0
    while t<b-.04:
        q=k%16
        if q in(0,3,6,10): add(mus,kick(),t,.8*h)
        if q in(4,12): add(mus,clap(),t,.42*h)
        add(mus,hat(q==14),t+(B*.18 if q%2 else 0),(.2 if q%2 else .32)*h)
        if BS[q]: add(mus,slap(BS[q]+key,.24),t+(B*.18 if q%2 else 0),.5)
        if q in(2,7,11): add(mus,stab([64+key,67+key,71+key,74+key]),t,.26)
        if MEL[q] and (k//16)%2: add(mus,bell(MEL[q]+key,.3),t,.17)
        t+=B;k+=1
zz=T['no']
boom(0,.8); add(fx,zap(),0,.5); add(fx,zap(2600,140,.6),.08,.35)
groove(.12,zz)
n=int((T['f02']-.3)*SR); add(fx,np.tanh(3*np.sin(2*np.pi*(96+4*np.sin(2*np.pi*7*np.arange(n)/SR))*np.arange(n)/SR)),.3,.05)
add(fx,zap(1800,300,.25),T['f02'],.3); add(fx,bell(76),T['f02']+.87,.3); add(fx,bell(83),T['f02']+1.73,.3)
add(fx,zap(3600,900,.3),T['f03'],.35); add(fx,bell(88),T['f03']+.27,.25)
for o in(0,.16): add(fx,np.tanh(4*np.sin(2*np.pi*110*tt(.13 if o==0 else .35))),T['no']-.3+o,.13)
add(fx,meow(.7,.5),T['no'],.12)
add(fx,zap(4200,120,.5),T['burn']-.1,.6); boom(T['burn'],1.2); sizzle(T['burn']+.1,1.1,.4)
groove(T['sim'],T['q'],122,0,.85)
add(fx,glide(300,1100,1.2),T['sim']+1.15,.12); add(fx,bell(83),T['sim']+2.4,.4); add(fx,bell(88),T['sim']+2.48,.35)
d7=T['d07']
for p,m in((.42,79),(.7,83)): add(fx,bell(m),T['calc']+d7*p,.3)
for i,m in enumerate((76,80,83,88)): add(fx,bell(m),T['calc']+d7*.84+i*.05,.27)
boom(T['q'],.5); groove(T['q'],T['cd'],122,-2)
t=T['cd'];k=0
while t<T['book']-.05: add(mus,kick(),t,.8); add(fx,np.sin(2*np.pi*1300*tt(.05))*np.exp(-tt(.05)*70),t,.3); t+=max(.09,.33-k*.03);k+=1
add(fx,glide(1500,200,.23),T['book'],.25); boom(T['book']+.233,1)
for o in(0,.1): add(fx,clap(),T['book']+.57+o,.5)
groove(T['book']+.25,T['total']-.1,128,5)
add(fx,np.convolve(meow(.95,.6),np.hanning(15)/np.hanning(15).sum(),'same'),T['f11']+T['d11']+.4,.09)
for i in range(1,12):
    w=wave.open(f'p/f{i:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17
    add(vo,x,T[f'f{i:02d}'])
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); duck=1-.58*np.clip(env/.05,0,1)
# hold the bed down through the whole last line, its pause included
x=np.arange(N)/SR; duck=np.minimum(duck,np.interp(x,[T['f11']-.12,T['f11'],T['f11']+T['d11']+.1,T['f11']+T['d11']+.4],[1,.26,.26,.85]))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); gm=10**((-22.5-r(mus*duck))/20); gf=10**((-26-r(fx*duck))/20)
m=vo*1.18+(mus*gm+fx*gf)*duck; print(r(vo),gm,gf)
m=np.tanh(m*1.15); m[-int(.5*SR):]*=np.cos(np.linspace(0,np.pi/2,int(.5*SR)))**1.5
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
