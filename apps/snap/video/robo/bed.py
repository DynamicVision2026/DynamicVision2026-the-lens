"""original industrial / electro bed, vacuum drone, effects and voices -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('robo_t.json')); SR=48000; N=int((T['total']+.1)*SR); rng=np.random.default_rng(5)
mus=np.zeros(N); fx=np.zeros(N); vo=np.zeros(N)
def add(b,s,t,g=1):
    i=int(t*SR)
    if i<0 or i>=N: return
    j=min(N,i+len(s)); b[i:j]+=s[:j-i]*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def glide(a,b,d,sq=False):
    t=tt(d); x=np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR); return np.tanh(3*x) if sq else x
def nz(d,k): return rng.standard_normal(int(d*SR))*np.exp(-tt(d)*k)
def kick(): return glide(170,44,.25)*np.exp(-tt(.25)*12)
def clap(): return np.convolve(nz(.18,22),[.5,0,-.5],'same')
def hat(k=80): return np.diff(nz(.06,k),prepend=0)
def saw(m,d,cut=6,k=5):
    t=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*h*t)/h for h in range(1,cut))*np.minimum(1,t*300)*np.exp(-t*k)
B=60/144
RIFF=[33,33,45,33,36,33,43,40, 33,33,45,33,39,38,36,31]
LEAD=[69,None,72,69,None,75,74,72, 69,None,67,69,None,64,67,68]
def groove(a,b,key=0,lead=True,h=1):
    t=a;k=0
    while t<b-.04:
        if k%2==0: add(mus,kick(),t,.62*h)
        if k%4==2: add(mus,clap(),t,.42*h)
        add(mus,hat(),t,.12 if k%2 else .06)
        add(mus,np.tanh(1.6*saw(RIFF[k%16]+key,B*.5)),t,.24*h)
        m=LEAD[k%16]
        if lead and m: add(mus,np.tanh(1.5*saw(m+key,B*.48,5,7)),t,.085)
        t+=B/2;k+=1
def vac(a,b,g):
    d=b-a; t=tt(d); p=2*np.pi*np.cumsum(130+90*np.minimum(1,t/1.2)+6*np.sin(2*np.pi*7*t))/SR
    n=np.convolve(rng.standard_normal(len(t)),np.ones(7)/7,'same')
    e=np.minimum(1,t*8)*np.minimum(1,(d-t)*8); add(fx,(np.tanh(2*np.sin(p))*.35+np.sin(2.01*p)*.2+n*.9)*e,a,g)
groove(0,T['btn']); vac(0,T['btn'],.28)
groove(T['btn'],T['press'],3)
groove(T['suck'],T['g2'],0,True,1.2); vac(T['suck'],T['g2'],.5)
groove(T['g2'],T['q'],5)
def boom(t,g=1): add(fx,glide(150,30,.9)*np.exp(-tt(.9)*4),t,.9*g); add(fx,np.convolve(nz(.7,7),np.ones(12)/12,'same'),t,g)
boom(0); boom(T['btn'],.7); boom(T['suck']); boom(T['g2'],.6)
bell=lambda m,d=.7:np.sin(2*np.pi*hz(m)*tt(d))*np.exp(-tt(d)*6)+.3*np.sin(2*np.pi*hz(m)*2.76*tt(d))*np.exp(-tt(d)*12)
for m in range(8): add(fx,bell(60+m*2,.25),T['g1']+.25+m*.47,.16)
add(fx,bell(84),T['press']-.8,.35)
# press: ticking + heartbeat, then slide whistle and splat
t=T['press'];k=0
while t<T['slip']-.05: add(fx,np.sin(2*np.pi*(1300 if k%2 else 1000)*tt(.05))*np.exp(-tt(.05)*70),t,.4); add(mus,kick(),t,.4); t+=.22;k+=1
add(fx,glide(500,2300,.32),T['slip'],.35); add(fx,glide(2300,300,.45),T['slip']+.32,.3); boom(T['slip']+.02,.5)
add(fx,glide(1200,110,T['g2']-T['r08']-.3),T['r08'],.13); add(fx,glide(900,80,.12),T['g2']-.75,.6)
add(fx,bell(76),T['g2']+.35,.3); add(fx,bell(88),T['g2']+1.7,.35)
L=T['drop']-T['r10']
for q,m in((.42,79),(.84,86)): add(fx,bell(m),T['r10']+L*q,.35)
boom(T['drop'],.6); add(fx,glide(900,160,1.6),T['drop']+.1,.12)
t=T['q'];k=0
while t<T['book']-.05:
    add(fx,np.sin(2*np.pi*(1500 if k%2 else 1100)*tt(.05))*np.exp(-tt(.05)*70),t,.3); add(mus,np.tanh(2*saw(33+(k%2),.4)),t,.24); add(mus,kick(),t,.35); t+=.26 if t>T['cd'] else .42;k+=1
vac(T['book'],T['choke'],.55); add(fx,glide(300,70,.35,True),T['choke']-.12,.3)
for o in(0,.14,.28): add(fx,glide(240,150,.1,True),T['choke']+o,.2)
boom(T['choke']+.47,.8)
for i,m in enumerate((69,73,76,81,85)): add(fx,bell(m),T['choke']+.55+i*.07,.24)
groove(T['end']-.1,T['total']-.45,0)
for m in (45,57,61,64,69): add(mus,saw(m,.9,6,2.5),T['total']-.5,.1)
for i in range(1,16):
    w=wave.open(f'p/r{i:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17
    add(vo,x,T[f'r{i:02d}'])
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); duck=1-.58*np.clip(env/.05,0,1)
m=vo*1.18+(mus*.5+fx*.4)*duck; r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print(r(vo),r(mus*.5*duck),r(fx*.4*duck))
m=np.tanh(m*1.15); m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
