import json,wave
D={i:(lambda w:w.getnframes()/w.getframerate())(wave.open(f'p/c{i}.wav')) for i in range(1,6)}
T={'c1':.04,'c2':3.26,'c3':5.36,'c4':10.34,'c5':14.24,'end':17.55,'loop':20.5,'total':21.0}
for i in D: T[f'd{i}']=round(D[i],3)
json.dump(T,open('cong_t.json','w'),indent=1)
for i in range(1,6): print(i,T[f'c{i}'],round(T[f'c{i}']+D[i],2))
