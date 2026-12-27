import sys,json,math; sys.path.insert(0,'/home/claude/bd/coast')
from read import rows
R=rows(); P=[l.split(',') for l in open('/home/claude/bd/coast/pos.txt').read().split()]; P2=dict(l.split() for l in open('/home/claude/bd/coast/pos2.txt'))
assert len(P)==sum(not r['n2'] for r in R) and set(P2)=={r['id'] for r in R if r['n2']}
P+=[P2[r['id']].split(',') for r in R if r['n2']]
LAND={0:.75,1:.62,2:.5,3:.38}
SEA=[None,.6,.66,.74,.85,.94,.96,1,1,1]
DIRS={'garden':[[80,95,110,130],[200,215,230,250],[300,330,0]],'bay':[[75,90,110,130],[205,220,235,250],[300,330,0]],
 'east':[[45,65,85,105],[200,215,230,245],[290,320,350]],'durban':[[30,40,50,65],[190,200,210,225],[270,300,330]],'cape':[[120,140,155,170],[210,225,240],[300,330,345]]}
def expo(d,face,fe,hb):
    dl=abs((d-face+180)%360-180); i=int(round(d/15))%24; b=int(fe[i]); land=LAND[hb]
    near=max(int(fe[(i-1)%24]),b,int(fe[(i+1)%24]))
    if dl<=75:
        if b==0: return land*1.1          # a headland right beside the beach
        return SEA[b]-(.05*hb if b<=3 else 0)
    if dl<=105: return .88 if near>=5 else .8 if near>=3 else max(.6,land+.08)
    if dl<=130: return (.8+land)/2 if near>=4 else (land+.7)/2
    return land
def rnd(v): return max(.3,min(1,round(v*20)/20))
OUT=[]
for r,p in zip(R,P):
    off,la,lo,face,fe=p; r['face']=int(face); r['fetch']=fe
    own=int(off)<=60 or 'pool' in r['F'] or 'still' in r['F'] or r['id'] in('point-beach',)
    r['plat'],r['plon']=(r['lat'],r['lon']) if own else (-int(la)/1e5,int(lo)/1e5)
    r['calc']=[rnd(sum(expo(d,int(face),fe,r['hb']) for d in ds)/len(ds)) for ds in DIRS[r['area']]]
    r['f']=[r['ov'][s][0] if s in r['ov'] else r['calc'][s] for s in range(3)]
if __name__=='__main__':
    print('my own figure is far from the calculation:')
    for r in R:
        for s,(v,w) in r['ov'].items():
            if abs(v-r['calc'][s])>=.2: print(f"  {r['area']:6} {r['id']:26} faces {r['face']:3} sector {s}: mine {v} calculated {r['calc'][s]}  {w}")
    print('all calculated:')
    for a in ['garden','bay','east','durban']: print(a,' '.join(r['id']+':'+'/'.join('%g'%x for x in r['f']) for r in R if r['area']==a))
