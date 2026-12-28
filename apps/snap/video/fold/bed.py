"""original lo-fi study loop: 8 bars = exactly 22.0 s, tails wrap round so the Short loops -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('fold_t.json')); SR=48000; N=22*SR; rng=np.random.default_rng(4)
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
B=22/32; CH=[(41,[60,64,67,69]),(40,[59,62,67,71]),(38,[60,65,69,72]),(43,[59,65,69,74])]; ML=[76,None,74,72,None,69,72,None]
for b in range(8):
    r,c=CH[b%4]; t=b*4*B
    for i,n in enumerate(c): add(mus,ep(n,2.6),t+i*.012,.15,True); add(mus,ep(n,1.3),t+2.5*B+i*.012,.09,True)
    add(mus,bass(r,1.1),t,.34,True); add(mus,bass(r+7,.6),t+2.5*B,.24,True)
    for q in(0,2.5): add(mus,kick(),t+q*B,.6,True)
    for q in(1,3): add(mus,snare(),t+q*B,.2,True)
    for q in range(8): add(mus,hat(),t+(q+(.14 if q%2 else 0))*B/2,.1 if q%2 else .15,True)
    for q,m in enumerate(ML):
        if m and b%2: add(mus,pluck(m),t+q*B/2,.1,True)
swish=lambda d:lp(rng.standard_normal(int(d*SR)),7)*np.sin(np.pi*tt(d)/d)**2
g=lambda n,p=0:T[f'g0{n}']+p*T[f'd0{n}']
add(fx,swish(.5),.12,.5); add(fx,bell(84),.55,.2)
add(fx,lp(nz(.25,18),20)*3+np.sin(2*np.pi*80*tt(.25))*np.exp(-tt(.25)*14),g(2,.66),.7)
add(fx,bell(79),g(3)+.05,.25); add(fx,bell(84),g(3,.6),.22); add(fx,bell(86),g(3,.6)+.15,.22)
add(fx,swish(1.0),g(4)+.47,.45); add(fx,bell(88),g(4)+1.4,.25)
add(fx,bell(81),g(5,.47),.25); add(fx,swish(.4),g(5,.7),.45); add(fx,swish(.4),g(6,.2),.45)
for i,m in enumerate((77,81,84,89)): add(fx,bell(m,.9),g(6,.58)+i*.06,.28)
add(fx,bell(84),g(7)+.05,.18); add(fx,swish(.5),21.44,.4)
for i in range(1,8):
    w=wave.open(f'p/g{i:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17; add(vo,x,T[f'g{i:02d}'])
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same'); duck=1-.45*np.clip(env/.05,0,1); R=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
m=vo*1.18+(mus*10**((-29-R(mus*duck))/20)+fx*10**((-32-R(fx))/20))*duck; m=np.tanh(m*1.1)
n=int(.15*SR); k=int(.004*SR); m[-n:]*=np.linspace(1,.55,n); m[-k:]*=np.linspace(1,0,k)
print('voice',R(vo),'bed under voice',R(mus*10**((-29-R(mus*duck))/20)*duck))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
