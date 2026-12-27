import sys,json,math; sys.path.insert(0,'/home/claude/bd/coast')
from read import rows
R=rows(); POS=[l.split(',') for l in open('/home/claude/bd/coast/pos.txt').read().split()]; G={}
for r,p in zip(R,POS):
    G[r['id']]=dict(face=int(p[3])); r['lat'],r['lon']=-int(p[1])/1e5,int(p[2])/1e5
def km(a,b): return math.hypot((a[0]-b[0])*110.9,(a[1]-b[1])*111.32*math.cos(math.radians(a[0])))
def cluster(P,r):
    # greedy cover: repeatedly take the beach whose circle covers the most uncovered beaches
    left=set(range(len(P))); C=[]
    while left:
        best=max(range(len(P)),key=lambda i:(sum(km(P[i],P[j])<=r for j in left),-i)); cov=[j for j in left if km(P[best],P[j])<=r]
        la=sum(P[j][0] for j in cov)/len(cov); lo=sum(P[j][1] for j in cov)/len(cov); m=min(cov,key=lambda j:km(P[j],(la,lo)))
        if all(km(P[m],P[j])<=r for j in cov): best=m
        C.append(P[best]); left-=set(cov)
    return C
out={}
for a in ['cape','garden','bay','east','durban']:
    B=[r for r in R if r['area']==a]
    air=cluster([(r['lat'],r['lon']) for r in B],11)
    off=[]
    for r in B:
        f=G[r['id']]['face']
        # point out to sea: 4 km off, using the general direction of the open sea on that coast
        off.append((r['lat']+5/110.9*math.cos(math.radians(f)),r['lon']+5/(111.32*math.cos(math.radians(r['lat'])))*math.sin(math.radians(f))))
    sea=cluster(off,15)
    out[a]=dict(air=[[round(x,4) for x in p] for p in sorted(air,key=lambda p:p[1])],sea=[[round(x,4) for x in p] for p in sorted(sea,key=lambda p:p[1])])
    print(a,len(B),'beaches',len(air),'air',len(sea),'sea')
json.dump(out,open('squares.json','w'))
print(';'.join('%s:%s'%(a,' '.join('%g,%g'%tuple(p) for p in v['air'])) for a,v in out.items()));print();print(';'.join('%s:%s'%(a,' '.join('%g,%g'%tuple(p) for p in v['sea'])) for a,v in out.items()))
print(sum(len(v['air']) for v in out.values()),sum(len(v['sea']) for v in out.values()))
