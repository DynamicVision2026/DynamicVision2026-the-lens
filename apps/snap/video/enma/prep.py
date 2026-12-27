import subprocess,json,wave
E={1,2,3,5,12,13,14}; D={}
for i in range(1,16):
    af="silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,aresample=48000"
    if i in E: af+=",asetrate=48000*0.68,aresample=48000,atempo=1.45,bass=g=5:f=140,aecho=0.8:0.7:55|90:0.3|0.2"
    elif i in {7,8,11,4}: af+=",atempo=1.06"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v/e{i:02d}.wav','-af',af,'-ac','1','-ar','48000',f'p/e{i:02d}.wav'],check=True)
    w=wave.open(f'p/e{i:02d}.wav'); D[i]=w.getnframes()/48000
T={}; t=.25
def say(i,g=.07):
    global t
    t+=g; T[f'e{i:02d}']=round(t,3); t+=D[i]
def mark(k,g=0):
    global t
    t+=g; T[k]=round(t,3)
say(1,0); mark('rule',.05); say(2); say(3); mark('half',.08); say(4); mark('fall',.1); say(5,.3); mark('drop',-.05); say(6,.5); mark('math',.35)
say(7); say(8); say(9); say(10,.03); say(11); mark('q',.2); say(12); say(13); mark('cd',.05); t+=2.0
mark('book'); say(14,.15); mark('end',.12); say(15); t+=1.4; T['total']=round(t,3)
for i in D: T[f'd{i:02d}']=round(D[i],3)
json.dump(T,open('enma_t.json','w'),indent=1); print({k:round(v*30) for k,v in T.items() if not(k[0]=='d' and k[1:].isdigit())}, T['total'])
