# Checks every page: titles, descriptions, links, headings, leftovers in the text
import re,glob,os,html,json,collections
R='/home/claude/bd/repo/'; P={os.path.basename(f)[:-5]:open(f,encoding='utf-8').read() for f in glob.glob(R+'*.html')}
pages={('/' if n=='index' else '/'+n) for n in P}; T=collections.defaultdict(list); D=collections.defaultdict(list); bad=[]; links=0; long=[]; 
for n,s in P.items():
    if n in('404','privacy'): continue
    t=html.unescape(re.search(r'<title>(.*?)</title>',s,re.S).group(1)); d=html.unescape(re.search(r'name="description" content="(.*?)"',s,re.S).group(1)); T[t].append(n); D[d].append(n)
    if len(t)>65: long.append((len(t),t))
    if not 70<=len(d)<=200: bad.append((n,'description',len(d),d[:200]))
    if len(re.findall(r'<h1[ >]',s))!=1: bad.append((n,'h1 count'))
    for h in re.findall(r'href="(/[^"]*)"',s):
        links+=1; h2=h.split('?')[0].split('#')[0]
        if h2 in pages or h2.startswith('/a/') or h2 in('/icon.svg','/icon-192.png','/manifest.webmanifest'): continue
        bad.append((n,'broken link',h))
    body=re.sub(r'<(style|script)[^>]*>.*?</\1>','',s,flags=re.S); txt=html.unescape(re.sub(r'<[^>]+>',' ',body))
    for w in ['undefined','NaN','null','[object','{l(','${','  ,','..',' .',' ,','the the ','the The ','tidal pools was','tidal pools is',' a a ','an south','a easterly','a eas']:
        if w in re.sub(r'\s+',' ',txt): 
            i=re.sub(r'\s+',' ',txt).find(w); x=re.sub(r'\s+',' ',txt)[max(0,i-50):i+40]
            if w in(' .',' ,') : continue
            bad.append((n,'text',w,x))
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S): json.loads(j)
print(len(P),'pages',links,'links'); print('same title:',[v for v in T.values() if len(v)>1]); print('same description:',[v for v in D.values() if len(v)>1]); print('long titles:',len(long)); [print('  ',*x) for x in sorted(long,reverse=True)[:12]]
print('problems',len(bad)); [print('  ',x) for x in bad[:30]]
sm=open(R+'sitemap.xml').read(); U=re.findall(r'<loc>https://beachday.co.za(/[^<]*)</loc>',sm); print('sitemap',len(U),'missing',[p for p in pages if p not in U and p!='/404'],'extra',[u for u in U if u not in pages])
