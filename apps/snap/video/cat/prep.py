import subprocess,json,wave
D={}
for i in range(1,12):
    af="silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,aresample=48000"
    if i in{5,10}: af+=",asetrate=48000*0.9,aresample=48000,atempo=1.1,aecho=0.8:0.6:30:0.25"
    if i in{6,7}: af+=",atempo=1.05"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v/f{i:02d}.wav','-af',af,'-ac','1','-ar','48000',f'p/f{i:02d}.wav'],check=True)
    w=wave.open(f'p/f{i:02d}.wav'); D[i]=w.getnframes()/48000
T={}; t=.25
def say(i,g=.07):
    global t
    t+=g; T[f'f{i:02d}']=round(t,3); t+=D[i]
def mark(k,g=0):
    global t
    t+=g; T[k]=round(t,3)
say(1,0); say(2); say(3); mark('wrong',.05); say(4); mark('no',.08); say(5,.05); mark('burn',.02); mark('sim',1.05); say(6); mark('calc',.05); say(7); say(8); mark('q',.1); say(9); mark('cd',.05)
mark('book',1.7); say(10,.35); mark('end',.08); say(11); t+=2.0; T['total']=round(t,3)
for i in D: T[f'd{i:02d}']=round(D[i],3)
json.dump(T,open('cat_t.json','w'),indent=1); print({k:round(v*30) for k,v in T.items() if not(k[0]=='d' and k[1:].isdigit())}, T['total'])
