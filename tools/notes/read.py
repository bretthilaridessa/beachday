import glob,os
A={'cape':'cape','garden':'garden','bay':'bay','east':'east','durban':'durban'}
def rows():
    # data: the first 223 new beaches. data2: the ones added after them, with n2 set. Their order matters: the results of the sums are stored in it
    out=[]
    for d,a in [(d,a) for d in ('data','data2') for a in ['cape','garden','bay','east','durban']]:
        for ln in open(f'/home/claude/bd/coast/{d}/{a}.txt',encoding='utf-8'):
            ln=ln.rstrip('\n')
            if not ln or ln[0]=='#': continue
            f=ln.split('|'); assert len(f)==11,(len(f),ln[:80])
            i,reg,name,full,lat,lon,hb,ov,town,fl,intro=f
            o={}
            for p in ov.split(';'):
                if p: s,v,w=p.split(':',2); o[int(s)]=(float(v),w)
            F={}
            for p in fl.split(','):
                pass
            # flags: values can hold commas only after d= (dogs) which is always last
            if 'd=' in fl: fl,d=fl.split('d=',1); F['d']=d
            for p in fl.split(','):
                if not p: continue
                if '=' in p: k,v=p.split('=',1); F[k]=v
                else: F[p]=1
            out.append(dict(area=a,id=i,r=reg,name=name,full=full,lat=float(lat),lon=float(lon),hb=int(hb),ov=o,town=town,F=F,i=intro,n2=d=='data2'))
    return out
if __name__=='__main__':
    R=rows(); print(len(R)); from collections import Counter; print(Counter((r['area'],r['r']) for r in R)); print(Counter(k for r in R for k in r['F']))
