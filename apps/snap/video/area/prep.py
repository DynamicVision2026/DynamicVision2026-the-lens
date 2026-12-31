"""ch7 v2: lines come whole from VOICEVOX (its own pauses); only the ends are trimmed, by the engine's phrase times. Line 2 is the approved clip."""
import json,wave,numpy as np
SR=48000; R=json.load(open('readings.json')); D={}; off={}
def rd(p):
    w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768; r=w.getframerate()
    return np.interp(np.arange(0,len(x)/r,1/SR),np.arange(len(x))/r,x)
for i in(1,3,4):
    ph=R[f'ar0{i}']; a=max(0,ph[0][1]-.05); b=ph[-1][2]+.1; x=rd(f'v/n{i}.wav')[int(a*SR):int(b*SR)].copy(); n=int(.012*SR); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
    off[i]=a; D[i]=len(x)/SR
    with wave.open(f'p/b{i}.wav','wb') as w: w.setparams((1,2,SR,0,'NONE','')); w.writeframes((x*32767).astype(np.int16).tobytes())
w=wave.open('p/b2.wav'); D[2]=w.getnframes()/SR
st=lambda i,k:round(next(p[1] for p in R[f'ar0{i}'][k:])-off[i],3)
T=dict(a1=.04,a2=4.39,a3=8.035); T['a4']=T['a3']+D[3]+.06; T['end']=16.475; T['loop']=18.5; T['total']=19.0
for i in D: T[f'd{i}']=D[i]
T={k:round(v,3) for k,v in T.items()}
T['w2']=json.load(open('area_t_old.json'))['w2']; T['w3']=[0]+[st(3,k) for k in(1,2,3,4,5,7,8,9)]; T['w4']=[0]+[st(4,k) for k in(1,3,4)]
assert T['a4']+D[4]<T['end'] and T['a1']+D[1]<T['a2']
json.dump(T,open('area_t.json','w'),indent=1); print(T)
