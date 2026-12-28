"""timeline: exactly 22.0 s; the last half second folds back to frame 0 so it loops"""
import json,wave
D={i:(lambda w:w.getnframes()/w.getframerate())(wave.open(f'p/g{i:02d}.wav')) for i in range(1,8)}
T={};t=.04
for i in D: T[f'g{i:02d}']=round(t,3); T[f'd{i:02d}']=round(D[i],3); t+=D[i]+.075
T['voEnd']=round(t-.075,3); T['total']=22.0
json.dump(T,open('fold_t.json','w'),indent=1); print(T)
