"""original bright marimba loop: 9 bars = exactly 19.0 s, tails wrap round so the Short loops -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('circ_t.json')); SR=48000; N=19*SR; rng=np.random.default_rng(4)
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
B=19/36; CH=[(38,[66,69,74]),(43,[67,71,74]),(45,[64,69,73]),(38,[66,69,74]),(47,[66,71,74]),(43,[67,71,74]),(40,[64,67,71]),(45,[64,69,73]),(45,[67,69,73])]
for b in range(9):
    r0,c=CH[b]; t=b*4*B
    for q,k in enumerate((0,2,1,2,0,2,1,2)): add(mus,mar(c[k]+(12 if q in(3,6) else 0)),t+q*B/2,.15 if q%2 else .2,True)
    for q in(0,1.5,2): add(mus,bass(r0,.5),t+q*B,.27,True)
    for q in(0,2): add(mus,kick(),t+q*B,.5,True)
    for q in(1,3): add(mus,clap(),t+q*B,.2,True)
    for q in range(8): add(mus,hat(),t+q*B/2,.07 if q%2 else .1,True)
swish=lambda d:lp(rng.standard_normal(int(d*SR)),7)*np.sin(np.pi*tt(d)/d)**2
g=lambda n,p=0:T[f'c{n}']+p
w2,w3,w4=T['w2'],T['w3'],T['w4']
def sl(a,b,d): x=tt(d); return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,len(x)))/SR)*np.sin(np.pi*x/d)
add(fx,lp(rng.standard_normal(int(.43*SR)),60)*np.linspace(.5,1,int(.43*SR)),0,2.2)   # rolling
add(fx,np.sin(2*np.pi*np.cumsum(70+120*np.exp(-tt(.3)*30))/SR)*np.exp(-tt(.3)*13),.43,1); add(fx,sl(260,620,.28),.46,.25)  # bump, boing
add(fx,swish(.35),g(2)-.02,.45)
add(fx,sl(500,1100,.4),g(2,w2[2]),.16); add(fx,bell(81,.5),g(2,w2[2])+.4,.26); add(fx,sl(900,500,.37),g(2,w2[4]),.14); add(fx,bell(78,.5),g(2,w2[4])+.37,.24)
for t,m in((w3[1],74),(w3[4],81),(w3[5],76),(w3[9],78)): add(fx,bell(m,.5),g(3,t),.25)
add(fx,bell(81,.5),g(4,w4[2]),.24); add(fx,sl(900,380,w4[5]-w4[3]),g(4,w4[3]),.14)
for i,m in enumerate((74,78,81,86)): add(fx,bell(m,.9),g(4,w4[5])+i*.06,.28)
add(fx,sl(420,760,.25),T['end']+.05,.2); add(fx,bell(81),T['end']+.45,.2); add(fx,lp(rng.standard_normal(int(.45*SR)),60)*np.hanning(int(.45*SR)),18.52,1.8)
for i in range(1,5):
    w=wave.open(f'p/b{i}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17; add(vo,x,T[f'c{i}'])
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same'); duck=1-.45*np.clip(env/.05,0,1); R=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
m=vo*1.18+(mus*10**((-29-R(mus*duck))/20)+fx*10**((-32-R(fx))/20))*duck; m=np.tanh(m*1.1)
n=int(.15*SR); k=int(.004*SR); m[-n:]*=np.linspace(1,.55,n); m[-k:]*=np.linspace(1,0,k)
print('voice',R(vo),'bed under voice',R(mus*10**((-29-R(mus*duck))/20)*duck))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
