"""original taiko + shamisen festival bed, effects and voices -> mix.wav"""
import json,wave,numpy as np
T=json.load(open('enma_t.json')); SR=48000; N=int((T['total']+.1)*SR); rng=np.random.default_rng(9)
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
def odaiko(): return glide(105,52,.7)*np.exp(-tt(.7)*6)+np.convolve(nz(.7,60),np.ones(9)/9,'same')*.6
def shime(): return glide(420,360,.12)*np.exp(-tt(.12)*34)+np.diff(nz(.12,60),prepend=0)*.25
def kane(): t=tt(.35); return sum(np.sin(2*np.pi*f*t) for f in(2210,3370,4920))*np.exp(-t*14)/3
_c={}
def sham(m,d=.45):
    if (m,d) in _c: return _c[m,d]
    n=int(SR/hz(m)); buf=rng.uniform(-1,1,n); out=np.empty(int(d*SR))
    for i in range(len(out)//n+1):
        s=out[i*n:(i+1)*n]; s[:]=buf[:len(s)]; buf=.492*(buf+np.roll(buf,-1))
    out*=np.exp(-tt(d)*3); _c[m,d]=np.tanh(2.4*out); return _c[m,d]
# in-scale: D Eb G A Bb
MEL=[74,None,75,74,70,69,67,69, 70,None,69,67,63,62,None,62, 74,74,79,None,75,74,70,74, 69,70,69,67,63,67,62,None]
BASS=[38,38,45,38,43,43,39,38]
def groove(a,b,bpm=152,key=0,h=1):
    B=60/bpm/2; t=a;k=0
    while t<b-.04:
        q=k%8
        if q in(0,3,4): add(mus,odaiko(),t,.62*h)
        if q in(2,5,6,7): add(mus,shime(),t,.3*h)
        if k%4==2: add(mus,kane(),t,.1*h)
        add(mus,sham(BASS[(k//2)%8]+key,.3),t,.16) if k%2==0 else None
        m=MEL[k%32]
        if m: add(mus,sham(m+key),t,.2)
        t+=B;k+=1
def boom(t,g=1): add(fx,glide(140,28,1.1)*np.exp(-tt(1.1)*3.5),t,.9*g); add(fx,np.convolve(nz(.8,6),np.ones(14)/14,'same'),t,g)
def gong(t,g=.35): x=tt(2); add(fx,sum(np.sin(2*np.pi*f*x*(1+.002*np.sin(9*x)))*np.exp(-x*(1.6+i*.7)) for i,f in enumerate((92,148,217,331,470)))/3,t,g)
bell=lambda m,d=.7:np.sin(2*np.pi*hz(m)*tt(d))*np.exp(-tt(d)*6)+.3*np.sin(2*np.pi*hz(m)*2.76*tt(d))*np.exp(-tt(d)*12)
boom(0); gong(0,.8); groove(.25,T['half'])
c=T['rule']+2.3
for o in(0,.08): add(fx,np.diff(nz(.09,50),prepend=0),c+o,.7)
add(fx,bell(86),T['e03']+.2,.3); add(fx,glide(180,90,.5,True),T['e03']+1.7,.14)
groove(T['half'],T['fall'],168,5); add(fx,bell(88),T['e04']+1.5,.3)
for o in(0,.2): add(fx,np.tanh(4*np.sin(2*np.pi*105*tt(.17 if o==0 else .4))),T['fall']+.0+o*.6,.16)
boom(T['e05'],1.1); gong(T['e05'],.6)
add(fx,glide(1900,220,.5),T['drop']-.2,.28); boom(T['drop']+.33); add(fx,np.convolve(nz(.9,5),np.ones(5)/5,'same'),T['drop']+.33,.6)
n=int((T['math']-T['drop']-.35)*SR); add(fx,np.convolve(rng.standard_normal(n),np.ones(30)/30,'same')*(1+np.sin(2*np.pi*9*np.arange(n)/SR)),T['drop']+.35,.35)
groove(T['math'],T['e09'],150,0,.8)
add(fx,bell(81),T['e07']+1.7,.35)
for i,o in enumerate((0,.9,1.9,2.15)): add(fx,bell(74+i*2,.4),T['e08']+o,.3)
for o in(0,.16): add(fx,np.tanh(4*np.sin(2*np.pi*115*tt(.14 if o==0 else .4))),T['e10']+.2+o,.16)
boom(T['e10']+.2,.5); groove(T['e11'],T['q'],160,2)
for i,m in enumerate((74,78,81,86)): add(fx,bell(m),T['e11']+2.8+i*.06,.25)
boom(T['q'],.6); gong(T['q'],.4); boom(T['q']+1.1,.9); groove(T['q']+1.1,T['cd'],144,-2)
t=T['cd'];k=0
while t<T['book']-.05: add(mus,odaiko(),t,.6+.02*k); add(fx,np.sin(2*np.pi*1300*tt(.05))*np.exp(-tt(.05)*70),t,.3); t+=max(.09,.33-k*.025);k+=1
gong(T['book'],.3); boom(T['book']+1.9,1); add(fx,kane(),T['book']+1.9,.4)
groove(T['book']+.1,T['total']-.4,160,5)
add(mus,odaiko(),T['total']-.42,1); add(fx,kane(),T['total']-.42,.4)
for i in range(1,16):
    w=wave.open(f'p/e{i:02d}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.17
    add(vo,x,T[f'e{i:02d}'])
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); duck=1-.58*np.clip(env/.05,0,1)
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); gm=10**((-22.5-r(mus*duck))/20); gf=10**((-26-r(fx*duck))/20)
m=vo*1.18+(mus*gm+fx*gf)*duck; print(r(vo),gm,gf)
m=np.tanh(m*1.15); m[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))
with wave.open('mix.wav','wb') as w: w.setparams((2,2,SR,0,'NONE','')); w.writeframes((np.repeat(m[:,None],2,1)*.9*32767).astype(np.int16).tobytes())
