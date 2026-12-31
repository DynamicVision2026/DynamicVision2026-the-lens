"""shorten pauses inside the lines, lay out exactly 19.0 s, record when words start"""
import json,wave,numpy as np
SR=48000; D={}; W={}
def rd(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
for i,keep in((1,.2),(2,.2),(3,.22),(4,.2)):
    x=rd(f'p/a{i}.wav'); h=240; e=np.array([np.sqrt((x[k:k+h]**2).mean()) for k in range(0,len(x)-h,h)]); q=e<10**(-40/20)
    k=0
    while k<len(q):  # a faint isolated breath counts as pause
        j=k
        while j<len(q) and q[j]==q[k]: j+=1
        if not q[k] and j-k<24 and e[k:j].max()<10**(-37/20): q[k:j]=True
        k=j
    out=[];words=[0.];k=0;pos=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            n=(j-k)*h
            if n>keep*SR and k>0 and j<len(q):
                half=int(keep*SR/2); a=x[k*h:k*h+half].copy(); b=x[j*h-half:j*h].copy(); f=np.linspace(0,1,half); seg=np.r_[a*(1-f**4),b*(1-(1-f)**4)]
                out.append(seg); pos+=len(seg); words.append(round(pos/SR,3)); k=j; continue
            out.append(x[k*h:j*h]); pos+=(j-k)*h; k=j
        else: out.append(x[k*h:(k+1)*h]); pos+=h; k+=1
    y=np.concatenate(out); D[i]=len(y)/SR; W[i]=words
    with wave.open(f'p/b{i}.wav','wb') as w: w.setparams((1,2,SR,0,'NONE','')); w.writeframes((y*32767).astype(np.int16).tobytes())
    print(i,round(D[i],2),words)
t1=.04; t2=t1+D[1]+.75; t3=t2+D[2]+.12; t4=t3+D[3]+.4; end=t4+D[4]+.25
T=dict(a1=t1,a2=t2,a3=t3,a4=t4,end=end,loop=max(end+1.9,18.5),total=19.0)
for i in D: T[f'd{i}']=D[i]
T={k:round(v,3) for k,v in T.items()}; T['w3']=W[3]; T['w4']=W[4]; T['w2']=W[2]
json.dump(T,open('area_t.json','w'),indent=1); print(T)
