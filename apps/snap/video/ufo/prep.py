"""trim voices, make the alien voice, lay out the timeline -> ufo_t.json"""
import subprocess,json,wave,numpy as np,os
ALIEN={1,2,4,9,10,13,14}
os.makedirs('p',exist_ok=True)
def rd(p):
    w=wave.open(p); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768; return x,w.getframerate()
D={}
for i in range(1,16):
    af="silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,aresample=48000"
    if i in ALIEN: af+=",asetrate=48000*0.72,aresample=48000,atempo=1.33,tremolo=f=38:d=0.35,aecho=0.8:0.6:28|47:0.35|0.22"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v/u{i:02d}.wav','-af',af,'-ac','1','-ar','48000',f'p/u{i:02d}.wav'],check=True)
    x,sr=rd(f'p/u{i:02d}.wav'); D[i]=len(x)/sr
T={}; t=0.35
def say(i,gap=.1):
    global t
    t+=gap; T[f'u{i:02d}']=round(t,3); t+=D[i]
say(1,0); say(2); say(3); T['chop1']=round(t-.42,3); say(4,.55); T['suck']=round(t+.05,3); say(5,.1); T['over']=round(t-.1,3); t+=.75
T['rew']=round(t,3); say(6,.05); t+=.35; T['s2']=round(t,3); say(7,.05); say(8); T['chop2']=round(t-.35,3); say(9,.6); t+=.25
T['s3']=round(t,3); say(10,.25); say(11); say(12); T['q']=round(t+.1,3); say(13,.2); T['cd']=round(t+.05,3); t+=2.5
T['book']=round(t,3); say(14,.15); T['end']=round(t+.1,3); say(15,.15); t+=1.5; T['total']=round(t,3)
for i in D: T[f'd{i:02d}']=round(D[i],3)
json.dump(T,open('ufo_t.json','w'),indent=1); print(T)
