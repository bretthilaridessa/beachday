# Gives every beach its forecast square and stretch of sea, and writes the compact list used to work out how often it was calm
import sys,json,math; sys.path.insert(0,'/home/claude/bd/coast')
from shelter import R
from squares2 import ORIG
Q=json.load(open('/home/claude/bd/coast/squares.json')); Q2=json.load(open('/home/claude/bd/coast/squares2.json')); NA,NS=len(ORIG['air']),len(ORIG['sea'])
AREAS5=['cape','garden','bay','east','durban']; N1={a:(len(Q[a]['air']),len(Q[a]['sea'])) for a in AREAS5}
for a in AREAS5:
    for k in('air','sea'): Q[a][k]=Q[a][k]+Q2[a][k]
def km(a,b): return math.hypot((a[0]-b[0])*110.9,(a[1]-b[1])*111.32*math.cos(math.radians(a[0])))
base={};n=0
for a in AREAS5: base[a]=n; n+=N1[a][0]
worst=[]
# The first batch keeps the squares its three years of wind were worked out with. In the Cape, the second batch can also use the 33 and 41 original ones.
# c counts from the first new square in the Cape (so it can be negative there), and from 0 elsewhere
for r in R:
    q=Q[r['area']]; n2=r['n2']; cape=r['area']=='cape'
    air=q['air'] if n2 else q['air'][:N1[r['area']][0]]; sea=q['sea'] if n2 else q['sea'][:N1[r['area']][1]]
    if n2 and cape: air=ORIG['air']+air; sea=ORIG['sea']+sea
    A=[km((r['plat'],r['plon']),p) for p in air]; i=min(range(len(A)),key=A.__getitem__)
    f=math.radians(r['face']); o=(r['plat']+5/110.9*math.cos(f),r['plon']+5/(111.32*math.cos(math.radians(r['plat'])))*math.sin(f))
    S=[km(o,p) for p in sea]; j=min(range(len(S)),key=S.__getitem__); r['sq']=air[i]
    worst.append((round(A[i],1),round(S[j],1),r['id']))
    if n2 and cape: i-=NA; j-=NS
    r['c']=[i,j]; r['g']=base[r['area']]+i
if __name__=='__main__':
    O=json.load(open('/home/claude/bd/coast/old.json'))
    print('changed in the first batch:',[r['id'] for r in R if not r['n2'] and (O[r['id']]['c']!=r['c'] or O[r['id']]['f']!=[round(x,2) for x in r['f']])])
    print('furthest from its square:',sorted(worst,reverse=True)[:8],'sea:',sorted(worst,key=lambda w:-w[1])[:8])
    B=[r for r in R if r['n2']]
    for r in B: print(f"{r['area']:6} {r['id']:26} faces {r['face']:3} c {r['c']} f {'/'.join('%g'%x for x in r['f'])}  calculated {'/'.join('%g'%x for x in r['calc'])}")
    sq=[]; L=[]
    for r in B:
        if r['area']=='cape' and r['c'][0]<0: continue
        k=(r['area'],tuple(r['sq'])); 
        if k not in sq: sq.append(k)
        L.append((r['id'],sq.index(k),[round(x*100) for x in r['f']]))
    json.dump(dict(sq=sq,L=L),open('/home/claude/bd/coast/list2.json','w'))
    print(len(sq),'squares to read'); print("[%s]"%','.join("['%s',%g,%g]"%(a[0],p[0],p[1]) for a,p in sq)); print("'%s'"%';'.join('%d,%s'%(i,','.join(map(str,f))) for _,i,f in L))
    print("sea [%s]"%','.join('[%g,%g]'%tuple(p) for a in AREAS5 for p in Q2[a]['sea']))
