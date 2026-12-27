# Forecast squares and stretches of sea for the second batch (data2): uses the ones we have where they are close enough, and adds the rest
import sys,json,math,re,subprocess; sys.path.insert(0,'/home/claude/bd/coast')
from shelter import R
s=subprocess.run(['git','-C','/home/claude/bd/repo','show','698e860:beaches.js'],capture_output=True,text=True).stdout
ORIG=dict(air=json.loads(re.search(r'const AIR=(\[\[.*?\]\]);',s).group(1)),sea=json.loads(re.search(r'const SEA=(\[\[.*?\]\]);',s).group(1)))
def km(a,b): return math.hypot((a[0]-b[0])*110.9,(a[1]-b[1])*111.32*math.cos(math.radians(a[0])))
def off(r):
    f=math.radians(r['face']); return (r['plat']+5/110.9*math.cos(f),r['plon']+5/(111.32*math.cos(math.radians(r['plat'])))*math.sin(f))
def cluster(P,r):
    left=set(range(len(P))); C=[]
    while left:
        best=max(range(len(P)),key=lambda i:(sum(km(P[i],P[j])<=r for j in left),-i)); cov=[j for j in left if km(P[best],P[j])<=r]
        la=sum(P[j][0] for j in cov)/len(cov); lo=sum(P[j][1] for j in cov)/len(cov); m=min(cov,key=lambda j:km(P[j],(la,lo)))
        if all(km(P[m],P[j])<=r for j in cov): best=m
        C.append(P[best]); left-=set(cov)
    return C
if __name__=='__main__':
    Q=json.load(open('/home/claude/bd/coast/squares.json')); out={}
    for a in ['cape','garden','bay','east','durban']:
        B=[r for r in R if r['area']==a and r['n2']]; have={k:(ORIG[k] if a=='cape' else [])+Q[a][k] for k in('air','sea')}
        need=[r for r in B if min(km((r['plat'],r['plon']),q) for q in have['air'])>13]; needs=[r for r in B if min(km(off(r),q) for q in have['sea'])>18]
        air=cluster([(r['plat'],r['plon']) for r in need],13) if need else []; sea=cluster([off(r) for r in needs],18) if needs else []
        out[a]=dict(air=[[round(x,4) for x in p] for p in sorted(air,key=lambda p:p[1])],sea=[[round(x,4) for x in p] for p in sorted(sea,key=lambda p:p[1])])
        print(a,'air for',[r['id'] for r in need],len(air),'| sea for',[r['id'] for r in needs],len(sea))
    json.dump(out,open('/home/claude/bd/coast/squares2.json','w')); print(json.dumps(out)); print(sum(len(v['air']) for v in out.values()),sum(len(v['sea']) for v in out.values()))
