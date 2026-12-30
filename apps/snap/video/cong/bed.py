"""original bright marimba loop: 10 bars = exactly 21.0 s, tails wrap round so the Short loops -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('cong_t.json')); SR=48000; N=21*SR; rng=np.random.default_rng(4)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N); tt=lambda d:np.arange(int(d*SR))/SR; hz=lambda m:440*2**((m-69)/12)
def add(b,s,t,g=1,wrap=False):
    i=int(t*SR); k=np.arange(i,i+len(s))
    if wrap: np.add.at(b,k%N,s*g)
    else: k=k[k<N]; b[k]+=s[:len(k)]*g
nz=lambda d,k:rng.standard_normal(int(d*SR))*np.exp(-tt(d)*k)
def ep(m,d): x=tt(d); p=2*np.pi*hz(m)*x; return np.sin(p+1.1*np.exp(-x*5)*np.sin(p))*np.exp(-x*1.5)*(1+.12*np.sin(2*np.pi*4.5*x))*np.minimum(1,x/.006)
def pluck(m): x=tt(.6); return np.sin(2*np.pi*hz(m)*x)*np.exp(-x*7)*np.minimum(1,x/.004)
def bass(m,d): x=tt(d); return np.tanh(1.5*np.sin(2*np.pi*hz(m)*x))*np.exp(-x*2.2)*np.minimum(1,x/.008)
def kick(): x=tt(.3); return np.sin(2*np.pi*np.cumsum(48+90*np.exp(-x*32))/SR)*np.exp(-x*11)
def lp(x,n): return np.convolve(x,np.ones(n)/n,'same')
def snare(): return lp(nz(.2,20),4)+.35*np.sin(2*np.pi*185*tt(.2))*np.exp(-tt(.2)*24)
def hat(): return np.diff(nz(.05,75),prepend=0)
def bell(m,d=.6): x=tt(d); return (np.sin(2*np.pi*hz(m)*x)+.3*np.sin(2*np.pi*hz(m)*2*x))*np.exp(-x*7)*np.minimum(1,x/.003)
def mar(m,d=.45): x=tt(d); return (np.sin(2*np.pi*hz(m)*x)+.35*np.sin(2*np.pi*hz(m)*4*x)*np.exp(-x*30))*np.exp(-x*9)*np.minimum(1,x/.002)
def clap(): return lp(nz(.12,32),3)
B=21/40; CH=[(43,[67,71,74]),(40,[64,67,71]),(36,[64,67,72]),(38,[66,69,74]),(43,[67,71,74])]
for b in range(10):
    r0,c=CH[b%5]; t=b*4*B
    for q,k in enumerate((0,2,1,2,0,2,1,2)): add(mus,mar(c[k]+(12 if q in(3,6) else 0)),t+q*B/2,.15 if q%2 else .2,True)
    for q in(0,1.5,2): add(mus,bass(r0,.5),t+q*B,.27,True)
    for q in(0,2): add(mus,kick(),t+q*B,.5,True)
    for q in(1,3): add(mus,clap(),t+q*B,.2,True)
    for q in range(8): add(mus,hat(),t+q*B/2,.07 if q%2 else .1,True)
swish=lambda d:lp(rng.standard_normal(int(d*SR)),7)*np.sin(np.pi*tt(d)/d)**2
g=lambda n,p=0:T[f'c{n}']+p
tick=lambda f:np.sin(2*np.pi*f*tt(.05))*np.exp(-tt(.05)*80)
add(fx,np.sin(2*np.pi*np.cumsum(np.linspace(300,1400,int(.16*SR)))/SR)*np.exp(-tt(.16)*12),0,.35); add(fx,clap(),.14,.5)
for k in range(5): add(fx,tick(1900 if k%2 else 1500),T['c2']+k*.42,.5)
for p,m in((1.43,79),(2.05,83),(2.75,86)): add(fx,bell(m,.5),g(3,p),.28)
add(fx,swish(1.35),g(4,.35),.6)
add(fx,np.sin(2*np.pi*np.cumsum(60+160*np.exp(-tt(.3)*30))/SR)*np.exp(-tt(.3)*14),g(4,1.75),1.1); add(fx,clap(),g(4,1.75),.8)
for i,m in enumerate((79,83,86,91)): add(fx,bell(m,.9),g(4,2.64)+i*.06,.28)
add(fx,np.sin(2*np.pi*np.cumsum(500+260*np.sin(np.pi*tt(1.9)/.95))/SR)*np.sin(np.pi*tt(1.9)/1.9),g(5,.3),.12)
add(fx,bell(83),T['end'],.25); add(fx,bell(88),T['end']+.45,.22); add(fx,swish(.45),20.52,.4)
for i in range(1,6):
    w=wave.open(f'p/c{i}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17; add(vo,x,T[f'c{i}'])
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same'); duck=1-.45*np.clip(env/.05,0,1); R=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
m=vo*1.18+(mus*10**((-29-R(mus*duck))/20)+fx*10**((-32-R(fx))/20))*duck; m=np.tanh(m*1.1)
n=int(.15*SR); k=int(.004*SR); m[-n:]*=np.linspace(1,.55,n); m[-k:]*=np.linspace(1,0,k)
print('voice',R(vo),'bed under voice',R(mus*10**((-29-R(mus*duck))/20)*duck))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
