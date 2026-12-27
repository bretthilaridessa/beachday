# Turns the notes in data/*.txt into the site's own files: beaches.js, coasts.js and tools/content*.mjs
import sys,json,re,math; sys.path.insert(0,'/home/claude/bd/coast')
from assign import R,Q
REPO='/home/claude/bd/repo/'
js=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
def q1(s): return "'"+s.replace('\\','\\\\').replace("'","\\'")+"'"
DIRS={'garden':[105,225,330],'bay':[100,228,330],'east':[75,222,320],'durban':[46,206,300],'cape':[145,225,325]}
def why(r,s):
    if s in r['ov']: return r['ov'][s][1]
    f=r['f'][s]; d=DIRS[r['area']][s]; dl=abs((d-r['face']+180)%360-180); hb=r['hb']; pool='pool' in r['F']; on='rocks' if pool else 'beach'
    i=int(round(d/15))%24; b=min(int(r['fetch'][i]),int(r['fetch'][(i+1)%24]),int(r['fetch'][(i-1)%24]))
    if dl<=75:
        if b<=3 and f<=.85: return 'A headland takes much of it' if f<.7 else 'The headland takes some of it'
        return 'Blows straight onto the '+on if dl<=45 or f>=1 else 'Blows onto the '+on+' at an angle'
    if dl<=105: return ('Blows along the '+('shore' if pool else on)) if f>=.8 else 'The point takes some of it'
    return ['Blows off the land, with little to slow it','Blows off the land, which slows it a little','The slope behind takes much of it','The cliffs behind block most of it'][hb]
# no: why nobody should swim there, and go: where to swim instead. note: [last day to show it, what to say]
NO={'second-beach-port-st-johns':('several people have been killed by sharks at this beach','mdumbi coffee-bay'),'hole-in-the-wall':('the river and the surge through the arch are dangerous','coffee-bay mdumbi'),
 'cave-rock':('it’s a heavy reef break for expert surfers','ansteys brighton-beach ushaka-beach'),'wildside':('the sea is too rough','buffalo-bay bollard-bay'),'robberg-island':('the sea is too rough','robberg-5 central-beach-plett lookout-beach'),
 'diaz-beach':('the currents are dangerous','buffels-bay buffels-bay-pool bordjiesdrif-pool'),'maclear-beach':('the surf is rough','buffels-bay buffels-bay-pool bordjiesdrif-pool'),'dappat-se-gat':('the rip currents are strong','bikini-beach gordons-bay-main'),
 'third-beach-port-st-johns':('several people have been killed by sharks at Second Beach, just over the hill','mdumbi coffee-bay'),'mission-rocks':('the shore is all rock and the sea is rough','cape-vidal'),'platboom':('the sea is rough, with strong currents','buffels-bay buffels-bay-pool bordjiesdrif-pool')}
NOTE={'doonside':['2027-01-31','Closed on 26 December after rough seas took the shark nets, and may still be closed'],'reunion':['2027-01-31','Closed at the end of December because of poor water quality, and may still be closed']}
def run(r,off=(0,0)):
    o=dict(id=r['id'])
    if 'pool' in r['F']: o['t']='pool'
    o.update(r=r['r'],name=r['name']);
    if r['full']!=r['name']: o['full']=r['full']
    o.update(lat=round(r['plat'],5),lon=round(r['plon'],5),c=[r['c'][0]+off[0],r['c'][1]+off[1]],f=[round(x,2) for x in r['f']],why=[why(r,s) for s in range(3)])
    if 'still' in r['F']: o['still']=1
    if 'q' in r['F']: o['q']=1
    if r['id'] in NO: o['no'],o['go']=NO[r['id']][0],NO[r['id']][1].split()
    if r['id'] in NOTE: o['note']=NOTE[r['id']]
    return o
def line(o):
    p=[]
    for k,v in o.items():
        if isinstance(v,str): p.append(k+':'+q1(v))
        elif k=='why': p.append('why:['+','.join(q1(x) for x in v)+']')
        elif k=='f': p.append('f:['+','.join('%g'%x for x in v)+']')
        else: p.append(k+':'+js(v))
    return ' {'+','.join(p)+'}'
LG={'MB':'9am to 6pm every day from 1 December 2026 to 15 January 2027.'}
def fact(r):
    F=r['F']; o={'a':r['town']}
    if 'b1' in F: o['b']=1
    if 'b2' in F: o['b']=2
    if 'lg' in F: o['lg']=LG[F['lg']]
    if 'et' in F: o['et']=1
    if 'fee' in F: o['fee']=F['fee']
    if 'g' in F: o['g']=F['g']
    if 'd' in F: o['d']=F['d']
    if 'q' in F: o['q']=1
    o['i']=r['i']
    return q1(r['id'])+':{'+','.join(k+':'+(q1(v) if isinstance(v,str) else js(v)) for k,v in o.items())+'}'
T=lambda t:[x.split('|') for x in t.split(';')]
# towns: rows of the wind table. seas: rows of the sea temperature table. of: “averaging 20 km/h across … beaches”. cold: why the sea turns cold
CAPE=dict(towns=T('Sea Point to Llandudno|camps-bay;Hout Bay to Kommetjie|hout-bay;Milnerton|milnerton;Blouberg|bloubergstrand;Muizenberg to Kalk Bay|muizenberg;Fish Hoek to Simon’s Town|fish-hoek;Strandfontein to Monwabisi|strandfontein;Strand to Gordon’s Bay|strand;Cape Point|buffels-bay;Langebaan|langebaan;Lambert’s Bay|lamberts-bay;Hermanus|grotto;Struisbaai|struisbaai'),
 seas=T('Lambert’s Bay|lamberts-bay;Paternoster|paternoster;Yzerfontein|yzerfontein;Blouberg and Melkbosstrand|bloubergstrand;Milnerton to Sea Point|rocklands;Clifton and Camps Bay|clifton-4th;Llandudno and Hout Bay|llandudno;Noordhoek and Kommetjie|noordhoek;Scarborough|scarborough;Cape Point, False Bay side|buffels-bay;Simon’s Town and Boulders|boulders;Muizenberg to Fish Hoek|muizenberg;Strandfontein|strandfontein;Strand|strand;Gordon’s Bay|bikini-beach;Hermanus|grotto;Gansbaai|gansbaai-pool;Struisbaai|struisbaai'),
 cold='the south-easter brings icy upwelling')
AREAS=[
 ('garden',dict(id='garden',name='Garden Route',home='/garden-route-beaches',winds='south',ref='wilderness',regions=['Stilbaai','Mossel Bay','George','Knysna','Plett'],far=[],of='the Garden Route’s',cold='an easterly can bring up cold water',
  towns=T('Witsand|witsand;Stilbaai|stilbaai-wes;Vleesbaai|vleesbaai;Mossel Bay|santos;Hartenbos|hartenbos;Herold’s Bay|herolds-bay;Wilderness|wilderness;Sedgefield|swartvlei-beach;Knysna|brenton-on-sea;Plettenberg Bay|central-beach-plett;Nature’s Valley|natures-valley;Storms River|storms-river-mouth'),
  seas=T('Witsand|witsand;Stilbaai|stilbaai-wes;Vleesbaai and Boggomsbaai|vleesbaai;Mossel Bay|santos;Herold’s Bay|herolds-bay;Wilderness|wilderness;Sedgefield and Buffalo Bay|buffalo-bay;Knysna|brenton-on-sea;Plettenberg Bay|central-beach-plett;Storms River|storms-river-mouth'))),
 ('bay',dict(id='gqeberha',name='Gqeberha',home='/gqeberha-beaches',winds='south',ref='hobie-beach',regions=['Gqeberha','Jeffreys Bay','St Francis'],far=[],of='this coast’s',cold='an easterly can bring up cold water',
  towns=T('Oyster Bay|oyster-bay;St Francis Bay|st-francis-bay;Jeffreys Bay|jeffreys-bay-main;Gamtoos River|gamtoos-mouth;Maitlands|maitlands;Sardinia Bay|sardinia-bay;Gqeberha beachfront|hobie-beach;Bluewater Bay|bluewater-bay;Sundays River|sundays-river-mouth'),
  seas=T('Oyster Bay|oyster-bay;St Francis Bay|st-francis-bay;Jeffreys Bay|jeffreys-bay-main;Gamtoos River to Maitlands|van-stadens-mouth;Sardinia Bay|sardinia-bay;Gqeberha beachfront|hobie-beach;Bluewater Bay to Sundays River|sundays-river-mouth'))),
 ('east',dict(id='eastlondon',name='East London',home='/east-london-beaches',winds='east',ref='nahoon',regions=['East London','Sunshine Coast','Wild Coast'],far=['Sunshine Coast','Wild Coast'],of='East London’s',cold='an easterly can bring up cold water',
  towns=T('Kenton-on-Sea|middle-beach-kenton;Port Alfred|kellys-beach;Hamburg|hamburg;Kidd’s Beach|kidds-beach;East London|nahoon;Gonubie to Cintsa|gonubie;Morgan Bay|morgan-bay;Mazeppa Bay|mazeppa-bay;Coffee Bay|coffee-bay;Port St Johns|second-beach-port-st-johns;Mbotyi|mbotyi'),
  seas=T('Kenton-on-Sea|middle-beach-kenton;Port Alfred|kellys-beach;Hamburg|hamburg;Kidd’s Beach|kidds-beach;East London|nahoon;Cintsa|cintsa;Morgan Bay and Kei Mouth|morgan-bay;Mazeppa Bay|mazeppa-bay;Coffee Bay|coffee-bay;Port St Johns|second-beach-port-st-johns;Mbotyi and Mkambati|mbotyi'))),
 ('durban',dict(id='durban',name='Durban',home='/durban-beaches',winds='kzn',ref='north-beach',regions=['Durban','Umhlanga','Ballito','Amanzimtoti','South Coast','Elephant Coast'],far=['South Coast','Elephant Coast'],labels={'Durban':'Beachfront'},all='Near Durban',of='Durban’s',
  towns=T('Sodwana Bay|sodwana-bay;St Lucia|st-lucia;Richards Bay|alkantstrand;Zinkwazi|zinkwazi;Ballito|willard-beach;Umhlanga|umhlanga-main;Durban beachfront|north-beach;Amanzimtoti|amanzimtoti;Scottburgh|scottburgh;Hibberdene|hibberdene;Margate|margate;Port Edward|port-edward'),
  seas=T('Kosi Bay|kosi-bay-mouth;Sodwana Bay|sodwana-bay;St Lucia and Cape Vidal|st-lucia;Richards Bay|alkantstrand;Zinkwazi and Blythedale|zinkwazi;Ballito|willard-beach;Durban and Umhlanga|north-beach;Amanzimtoti|amanzimtoti;Scottburgh|scottburgh;Hibberdene|hibberdene;Margate to Port Edward|margate')))]
if __name__=='__main__':
    # ---- the new coasts
    out=['// The beaches outside Cape Town, one coast at a time. beaches.js explains the fields, and src/core.js the winds.',
         '// regions: the order of the buttons. far: regions left out of the list until someone picks them. ref: the beach whose wind heads the page.','globalThis.BDareas=globalThis.BDareas||{};']
    for key,A in AREAS:
        B=[r for r in R if r['area']==key]
        out.append('BDareas.'+A['id']+'={'+','.join(k+':'+(q1(v) if isinstance(v,str) else js(v)) for k,v in A.items())+',beaches:[\n'+',\n'.join(line(run(r)) for r in B)+'\n],\nair:'+js(Q[key]['air'])+',\nsea:'+js(Q[key]['sea'])+'};')
    open(REPO+'coasts.js','w',encoding='utf-8').write('\n'.join(out)+'\n')
    c=['// What we say about each beach outside Cape Town. Used by tools/pages.mjs. tools/content.mjs explains the fields.',
       '// Extra ones here: et: one of eThekwini’s 23 bathing beaches. q: small, quiet or hard to find, so it goes on the secret beaches page','export const MORE={']
    c+=[fact(r)+',' for r in R if r['area']!='cape']; c.append('};')
    open(REPO+'tools/content-coasts.mjs','w',encoding='utf-8').write('\n'.join(c)+'\n')
    # ---- Cape Town's own file, with the new West Coast and Agulhas beaches
    import subprocess
    s=subprocess.run(['git','-C',REPO,'show','698e860:beaches.js'],capture_output=True,text=True).stdout
    m=re.search(r'const BEACHES = \[\n(.*?)\n\];',s,re.S); body=m.group(1)
    air=json.loads(re.search(r'const AIR=(\[\[.*?\]\]);',s).group(1)); sea=json.loads(re.search(r'const SEA=(\[\[.*?\]\]);',s).group(1)); na,ns=len(air),len(sea)
    N=[r for r in R if r['area']=='cape']
    for i in 'beta-beach cosy-bay queens-beach clifton-3rd waters-edge fishermans-beach windmill-beach shelly-beach smitswinkel-bay olifantsbos diaz-beach misty-cliffs holbaai dappat-se-gat klipgat langbaai jacobsbaai trekoskraal bekbaai maclear-beach'.split():
        a="{id:'"+i+"',"; assert body.count(a)==1,i; k=body.index(a); e=body.index('\n',k) if '\n' in body[k:] else len(body); ln=body[k:e]; z=ln.rstrip().rstrip(',').rstrip(); assert z.endswith('}'); body=body[:k]+z[:-1]+('' if i=='maclear-beach' else ',q:1')+(',no:'+q1(NO[i][0])+',go:'+js(NO[i][1].split()) if i in NO else '')+'}'+ln[len(z):]+body[e:]
    head='''// The beaches of Cape Town, the West Coast and the Overberg. The other coasts are in coasts.js, in the same format.
// The alerts service runs from the alerts branch with its own copy of both files and of src/core.js: when anything in
// them changes, copy it across to that branch too.
// id: the beach's address. t:'pool' for tidal pools. r: coast. name: short name. full: name for headings and Google.
// c: [forecast square, stretch of sea], numbers from air and sea below. f: how much of the wind gets through for each
// of the three winds (0 none, 1 all of it), in the same order as why. still:1 for lagoons and closed bays: the sea
// forecast is for open water, so only its tides are used there. q:1 for small, quiet or hidden beaches. no: why nobody
// should swim there, and go: where to swim instead. note: [last day to show it, what to say], for a beach that is closed for a while.
// The forecast is read once per square and once per stretch of sea, and shared by every beach in it. That keeps the
// download small and the number of calls low. The sea is read a little way out, because close to the shore around
// Fish Hoek and Simon’s Town the nearest reading is on the Atlantic side of the peninsula.
globalThis.BDareas=globalThis.BDareas||{};
BDareas.cape={id:'cape',name:'Cape Town',home:'/',winds:'cape',ref:'camps-bay',regions:['Atlantic','False Bay','Table Bay','West Coast','Overberg'],far:['West Coast','Overberg'],out:['silwerstroomstrand','silwerstroomstrand-pool'],all:'Cape Town','''+'cold:'+q1(CAPE['cold'])+',towns:'+js(CAPE['towns'])+',seas:'+js(CAPE['seas'])+''',beaches:[
'''
    open(REPO+'beaches.js','w',encoding='utf-8').write(head+body.rstrip().rstrip(',')+',\n'+',\n'.join(line(run(r,(na,ns))) for r in N)+'\n],\nair:'+js(air+Q['cape']['air'])+',\nsea:'+js(sea+Q['cape']['sea'])+'};\n')
    t=subprocess.run(['git','-C',REPO,'show','698e860:tools/content.mjs'],capture_output=True,text=True).stdout.rstrip()
    assert t.endswith('};'); t=t[:-2].rstrip()
    if not t.endswith(','): t+=','
    a="It’s the furthest beach from Cape Town on this site, and one of the emptiest."; assert t.count(a)==1; t=t.replace(a,'It’s one of the emptiest beaches on this coast.')
    open(REPO+'tools/content.mjs','w',encoding='utf-8').write(t+'\n'+'\n'.join(fact(r)+',' for r in N)+'\n};\n')
    print('written',len(N),'Cape and',len(R)-len(N),'other beaches')
