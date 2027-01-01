"""ch8: whole VOICEVOX lines (ends trimmed by the engine's phrase times), exactly 19.0 s"""
import json,wave,numpy as np
SR=48000; R=json.load(open('readings.json')); D={}; off={}
for i in(1,2,3,4):
    w=wave.open(f'v/n{i}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768; r=w.getframerate(); x=np.interp(np.arange(0,len(x)/r,1/SR),np.arange(len(x))/r,x)
    ph=R[f'ci0{i}']; a=max(0,ph[0][1]-.05); b=ph[-1][2]+.1; x=x[int(a*SR):int(b*SR)].copy(); n=int(.012*SR); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); off[i]=a; D[i]=len(x)/SR
    with wave.open(f'p/b{i}.wav','wb') as w: w.setparams((1,2,SR,0,'NONE','')); w.writeframes((x*32767).astype(np.int16).tobytes())
T={'c1':.05}; T['c2']=T['c1']+D[1]+.85; T['c3']=T['c2']+D[2]+.12; T['c4']=T['c3']+D[3]+.12; T['end']=T['c4']+D[4]+.3; T['loop']=18.5; T['total']=19.0
for i in D: T[f'd{i}']=D[i]
T={k:round(v,3) for k,v in T.items()}
for i in D: T[f'w{i}']=[round(max(0,p[1]-off[i]),3) for p in R[f'ci0{i}']]
json.dump(T,open('circ_t.json','w'),indent=1); print(T)
