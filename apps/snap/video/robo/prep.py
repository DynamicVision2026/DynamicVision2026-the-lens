import subprocess,json,wave
R={1,2,7,11,13,14}; D={}
for i in range(1,16):
    af="silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,aresample=48000"
    if i in R: af+=",asetrate=48000*0.78,aresample=48000,atempo=1.38,tremolo=f=62:d=0.6,acrusher=bits=7:mix=0.35,aecho=0.8:0.6:14|23:0.45|0.3"
    if i in {3,4,9,10,12}: af+=",atempo=1.13"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v/r{i:02d}.wav','-af',af,'-ac','1','-ar','48000',f'p/r{i:02d}.wav'],check=True)
    w=wave.open(f'p/r{i:02d}.wav'); D[i]=w.getnframes()/48000
T={}; t=.3
def say(i,g=.08):
    global t
    t+=g; T[f'r{i:02d}']=round(t,3); t+=D[i]
def mark(k,g=0):
    global t
    t+=g; T[k]=round(t,3)
say(1,0); say(2,.12); mark('btn',.12); say(3); mark('g1',.12); say(4); mark('press',.12); say(5); mark('slip',.02); say(6,.45); t+=.35
mark('suck',.05); say(7,.1); say(8,.15); t+=.35
mark('g2'); say(9); say(10,.12); mark('drop',.12); say(11); mark('q',.15); say(12); mark('cd',.05); t+=2.0
mark('book'); say(13,.15); mark('choke',.12); say(14,.3); mark('end',.2); say(15); t+=1.5; T['total']=round(t,3)
for i in D: T[f'd{i:02d}']=round(D[i],3)
json.dump(T,open('robo_t.json','w'),indent=1); print(T)
