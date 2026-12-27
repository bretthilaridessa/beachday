# Writes tools/climate-coasts.json: how often each new beach was calm, the sea temperature, and which wind blows when
import json,sys; sys.path.insert(0,'/home/claude/bd/coast')
from assign import R,Q,N1
O=json.load(open('/home/claude/bd/coast/old.json')); C2=dict(l.split() for l in open('/home/claude/bd/coast/calm2.txt'))
# the shelter numbers must still be the ones the sums were done with
L2={i:(sq,f) for i,sq,f in json.load(open('/home/claude/bd/coast/list2.json'))['L']}
print('shelter changed since the sums:',[r['id'] for r in R if (O[r['id']]['f']!=[round(x,2) for x in r['f']] or O[r['id']]['c']!=r['c'] if not r['n2'] else r['id'] in L2 and L2[r['id']][1]!=[round(x*100) for x in r['f']])])
calm={r['id']:O[r['id']]['calm'] if not r['n2'] else C2[r['id']] for r in R if not r['n2'] or r['id'] in L2}
assert all(len(v)==72 for v in calm.values()) and set(C2)==set(L2)
SEA=[[list(map(int,p.split(','))) for p in l.strip().split('|')[1].split(' ')] for l in open('/home/claude/bd/coast/sea.txt')]
SEA2=[[list(map(int,p.split(','))) for p in l.strip().split(' ')] for l in open('/home/claude/bd/coast/sea2.txt')]
sea={};n=n2=0
for a,k in [('cape','cape'),('garden','garden'),('bay','gqeberha'),('east','eastlondon'),('durban','durban')]:
    m=N1[a][1]; m2=len(Q[a]['sea'])-m; sea[k]=SEA[n:n+m]+SEA2[n2:n2+m2]; n+=m; n2+=m2
assert n==47 and n2==len(SEA2)
W={}
for l in open('/home/claude/bd/coast/reg.txt'):
    g,m,r=l.strip().split('|'); W[int(g)]=dict(mean=list(map(int,m.split('/'))),m=[list(map(int,x.split(','))) for x in r.split(' ')])
MAP={'Stilbaai':9,'Mossel Bay':12,'George':14,'Knysna':16,'Plett':17,'St Francis':22,'Jeffreys Bay':23,'Gqeberha':26,'Sunshine Coast':30,'East London':33,'Wild Coast':37,'Durban':47,'Umhlanga':48,'Ballito':49,'Amanzimtoti':46,'South Coast':41,'Elephant Coast':99}
o=dict(note='From Open-Meteo.com history (CC BY 4.0), 1 December 2023 to 30 November 2026, 8am to 6pm. calm: % of hours each beach was calm and dry, two digits for each month and part of the day (8am to 11am, 11am to 2pm, 2pm to 6pm), worked out with the shelter numbers of December 2026. sea: temperature x10 [mean, coldest tenth] by month, in the order of the sea list in coasts.js (cape: the ones added after the first 33). wind: by region and month [% of hours from each of the three winds, mean km/h at 9am, mean km/h at 3pm, % of hours with rain, % of days averaging 25 km/h or more], and the mean speed of each wind in summer.',calm=calm,sea=sea,wind={k:W[v] for k,v in MAP.items()})
json.dump(o,open('/home/claude/bd/repo/tools/climate-coasts.json','w'),separators=(',',':'),ensure_ascii=False)
if __name__=='__main__':
    H=[3,3,4]; DM=[31,28.33,31,30,31,30,31,31,30,31,30,31]
    def c(i,ms,ps):
        t=calm[i]; a=b=0
        for m in ms:
            for p in ps: w=DM[m]*H[p]; a+=w*int(t[(m*3+p)*2:(m*3+p)*2+2]); b+=w
        return a/b
    S=[11,0,1]
    for A in ['garden','bay','east','durban']:
        B=[r for r in R if r['area']==A]; B.sort(key=lambda r:-c(r['id'],S,[0,1,2]))
        print('\n##',A); print(' calmest in summer:',', '.join(f"{r['id']} {c(r['id'],S,[0]):.0f}/{c(r['id'],S,[2]):.0f}" for r in B[:16])); print(' least:',', '.join(f"{r['id']} {c(r['id'],S,[0]):.0f}/{c(r['id'],S,[2]):.0f}" for r in B[-8:]))
        for g in dict.fromkeys(r['r'] for r in R if r['area']==A):
            X=[r['id'] for r in R if r['r']==g]; av=lambda ms,ps:sum(c(i,ms,ps) for i in X)/len(X)
            mon=sorted(range(12),key=lambda m:-av([m],[0,1,2]))
            print(f"  {g:15} {len(X)} summer am {av(S,[0]):.0f} mid {av(S,[1]):.0f} pm {av(S,[2]):.0f} | winter am {av([5,6,7],[0]):.0f} pm {av([5,6,7],[2]):.0f} | by month {' '.join('%.0f'%av([m],[0,1,2]) for m in range(12))}")
