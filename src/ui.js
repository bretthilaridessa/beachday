// Everything on the site that depends on the forecast, as HTML. It runs in the browser (src/app.js) and on
// Cloudflare (functions/[[path]].js), so visitors, Google and other search engines all get the same live page.
// BDui(BD) makes it for one coast: BD is what BDcore.make returns for that coast (src/core.js).
globalThis.BDui=BD=>{
const {BEACHES,AREA,rateHour,windName,DAY_HOURS:HN,FIRST_HOUR:H0}=BD,LAST=BD.DAYS-1,FAR=new Set(AREA.far);
const byId=new Map(BEACHES.map((b,i)=>[b.id,i]));
const COL={g:['var(--g)','var(--gi)','Calm','\u2713'],a:['var(--a)','var(--ai)','Breezy','~'],r:['var(--r)','var(--ri)','Windy','!'],w:['var(--w)','var(--wi)','Rain','<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8 8 5 11.500 5 15.500a7 7 0 0 0 14 0C19 11.500 16 8 12 2z" fill="currentColor"/></svg>']};
const RANK={g:0,a:1,r:2,w:3};
const HOURS=[8,9,10,11,12,13,14,15,16,17,18];
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const full=b=>b.full||b.name;
// In a sentence, leave out the suburb after the comma, unless two places on this coast have the same name
const brief=b=>{const [n,s]=b.name.split(', ');return s&&BEACHES.some(o=>o!==b&&o.name.split(', ')[0]===n)?n+' ('+s+')':n};
const hourName=h=>h===12?'12pm':h>12?(h-12)+'pm':h+'am';
const list3=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
// Reasons that start with the name of a place keep their capital letter
const low=s=>/^(Lion|Signal|Hangklip|Table|The Sentinel|The Twelve|Baboon|Ballito|Cape |Lookout|Nahoon|Scott)/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);

// The time in South Africa (UTC+2 all year), wherever the visitor or the server is
const clock=(ms=Date.now())=>{const t=new Date(ms+72e5);return {date:t.toISOString().slice(0,10),h:t.getUTCHours(),m:t.getUTCMinutes()}};
// What to show first: the current hour, or tomorrow at 10am once the beach day is over
const start=(ms)=>{const c=clock(ms),h=c.h+(c.m>30?1:0);return h>18?{day:1,hour:10,now:c.h}:{day:0,hour:Math.max(8,h),now:c.h}};
// Beaches we don't send anyone to: not safe to swim, or closed for a while
const closed=b=>!!b.note&&clock().date<=b.note[0],usable=b=>!b.no&&!closed(b);
const dateOf=(D,day)=>new Date(Date.parse(D.date+'T00:00Z')+(day+D.off)*864e5);
const dayWord=(D,day)=>day===0?'today':day===1?'tomorrow':'on '+DAYS[dateOf(D,day).getUTCDay()];
// Just after midnight the forecast can be a few minutes behind, so never look past its last day
const last=(D,day)=>Math.min(day+D.off,LAST),idx=(D,day,h)=>last(D,day)*HN+h-H0;
const rate=(D,bi,day,h)=>rateHour(BEACHES[bi],D.b[bi],idx(D,day,h));

// Air temperature at one beach, or the average over the coast’s main beaches. high: the warmest hour between 8am and 6pm
const air=(D,day,h,bi)=>{const i=idx(D,day,h),v=(bi==null?CITY:[bi]).map(k=>D.b[k].temperature_2m[i]).filter(x=>x!=null);return v.length?v.reduce((a,x)=>a+x,0)/v.length:null};
const high=(D,day,bi)=>{const v=HOURS.map(h=>air(D,day,h,bi)).filter(x=>x!=null);return v.length?Math.round(Math.max(...v)):null};

function days(D,S,bi){
  return '<div class="days" role="group" aria-label="Day">'+[0,1,2,3].map(d=>{
    const t=dateOf(D,d),hi=high(D,d,bi),nm=d===0?'Today':d===1?'Tomorrow':DAYS[t.getUTCDay()].slice(0,3);
    const bar=bi==null?'':'<i class="bar" aria-hidden="true">'+HOURS.map(h=>'<u style="background:'+COL[rate(D,bi,d,h).k][0]+'"></u>').join('')+'</i>';
    return '<button type="button" aria-pressed="'+(d===S.day)+'" data-d="'+d+'"><b>'+nm+'</b><span>'+t.getUTCDate()+' '+MONTHS[t.getUTCMonth()]+'</span>'+(hi==null?'':'<span class="hi">max '+hi+'°</span>')+bar+'</button>'}).join('')+'</div>';
}
// The average over the coast’s main beaches, without the regions that are far away
const CITY=BEACHES.map((b,i)=>FAR.has(b.r)?-1:i).filter(i=>i>=0);
const mean=(D,day,h)=>{const i=idx(D,day,h);return CITY.reduce((a,bi)=>a+D.b[bi].wind_speed_10m[i],0)/CITY.length};
function wind(D,S){
  const i=idx(D,S.day,S.hour),sp=Math.round(mean(D,S.day,S.hour)),dir=D.b[byId.get(AREA.ref)].wind_direction_10m[i];
  let peak=0,ph=8;for(const h of HOURS){const v=mean(D,S.day,h);if(v>peak){peak=v;ph=h}}
  const n=windName(dir),t=air(D,S.day,S.hour);
  return '<div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+((dir+180)%360)+'deg)"><path d="M12 3v18M12 3l-6 6M12 3l6 6" fill="none" stroke="#0E6E78" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div><b>'+(sp<10?'Light '+n.toLowerCase():n)+' '+sp+' km/h</b><small>Peaks around '+Math.round(peak)+' km/h at '+hourName(ph)+'</small></div>'+(t==null?'':'<div class="deg"><b>'+Math.round(t)+'°</b><small>air</small></div>');
}
const small=r=>r.k==='w'?'Rain likely'+(r.pp?' ('+Math.round(r.pp)+'% chance)':''):r.gusty?'Strong gusts, up to '+r.gu+' km/h':r.why;
const row=(r,tag,plain,far)=>{const c=COL[r.k];return '<a class="row" href="/'+r.b.id+'"><span class="dot" style="background:'+c[0]+';color:'+c[1]+'">'+tag+'</span><span><b>'+esc(r.b.name)+' · '+c[2]+(r.b.t==='pool'&&!plain&&!/pool/i.test(r.b.name)?' <span class="tp">Tidal pool</span>':'')+'</b><small>'+(r.b.no?'Not for swimming · ':'')+esc(small(r))+'</small></span><span class="kmh">'+(r.air==null?'':'<b>'+Math.round(r.air)+'°</b>')+(far?far+' · ':'')+Math.round(r.eff)+' km/h</span></a>'};
// All means the coast’s main beaches. The regions that are far away have their own buttons
const inRegion=(b,g)=>!g||g==='All'?!FAR.has(b.r):g==='Tidal pools'?b.t==='pool':g==='Secret spots'?!!b.q:b.r===g;
function ranked(D,S,keep){
  const R=BEACHES.map((b,bi)=>({b,bi})).filter(o=>keep(o.b)).map(o=>({...o,...rate(D,o.bi,S.day,S.hour),air:air(D,S.day,S.hour,o.bi)}));
  const allWet=R.length>0&&R.every(r=>r.k==='w');
  // Beaches where nobody should swim come last, however calm they are
  R.sort((a,b)=>!!a.b.no-!!b.b.no||(allWet?(a.pp||0)-(b.pp||0):RANK[a.k]-RANK[b.k])||a.eff-b.eff);
  return {R,allWet};
}
// The same answer in a sentence, for people who want it quickly
// all: every main beach is in this list, so “no beach” is true. many: call them beaches, not “these”
function answer(R,allWet,when,all,many){
  if(allWet)return '';
  if(R.some(r=>!r.b.no))R=R.filter(r=>!r.b.no);
  const nm=a=>list3(a.map(r=>esc(brief(r.b)))),calm=R.filter(r=>r.k==='g'),windy=R.filter(r=>r.k==='r');
  const best=calm.length?calm:R.filter(r=>r.k==='a'),fine=best.filter(r=>usable(r.b)),top=(fine.length?fine:best).slice(0,3);
  if(!top.length)return '<p class="ans">'+(all?'Every beach':'Every one of these')+' looks windy or wet '+when+'. Try another time or day.</p>';
  const first=calm.length?(calm.length>3?calm.length+(many?' beaches':' of these')+' look calm '+when+', including '+nm(top):calm.length===1?nm(top)+' looks calm '+when:nm(top)+' look calm '+when):(all?'No beach':'None of these')+' is fully calm '+when+'. The most sheltered '+(top.length>1?'are ':'is ')+nm(top);
  return '<p class="ans">'+first+'.'+(windy.length?' It’s windy at '+(windy.length>3?windy.length+' others.':nm(windy)+'.'):'')+'</p>';
}
// o: ids to include, region, how many to show, a heading
function list(D,S,o={}){
  const ids=o.ids&&new Set(o.ids),{R,allWet}=ranked(D,S,b=>ids?ids.has(b.id):inRegion(b,o.region));
  const when=dayWord(D,S.day)+' at '+hourName(S.hour),what=o.what||(o.region==='Tidal pools'?'tidal pools':o.region==='Secret spots'?'secret spots':'beaches');
  // When every beach is wet, say so instead of calling them the best, and list the least rainy first
  return (allWet?'<h2>Rain likely at every beach '+when+'</h2><p class="ans">Least rainy first. Try another time or day.</p>':'<h2>Best '+what+' '+when+'</h2>'+answer(R,allWet,when,what==='beaches'&&(!o.region||o.region==='All'),what==='beaches'))+R.slice(0,o.n||(S.more||R.length<26?R.length:20)).map((r,n)=>row(r,n+1,o.region==='Tidal pools'||what==='tidal pools')).join('')+
    (!o.n&&!S.more&&R.length>25?'<button type="button" class="all" data-more>Show all '+R.length+'</button>':'');
}

// One beach: verdict, hours, sea, warnings
function beach(D,S,o){
  const bi=byId.get(o.id);if(bi==null)return '';
  const b=BEACHES[bi],x=D.b[bi],i=idx(D,S.day,S.hour),r=rate(D,bi,S.day,S.hour),c=COL[r.k];
  const hrs=HOURS.map(h=>({h,...rate(D,bi,S.day,h),air:air(D,S.day,h,bi)}));
  // Only advise on hours that are still to come
  const nowH=S.day===0?S.now:0,left=hrs.filter(h=>h.h>=nowH),rem=left.length?left:hrs;
  const span=rem.length<hrs.length?'for the rest of the day':'all day',all=k=>rem.every(h=>h.k===k);
  // Rough sea in the hours to come: still say the wind is calm, but don't say go
  const rough=x.marine&&rem.some(h=>x.marine.wave_height[idx(D,S.day,h.h)]>=(b.t==='pool'?1.5:2));
  let verdict;
  if(all('g'))verdict=rough?'Calm wind, rough sea':'Go: calm '+span;
  else if(all('r'))verdict='Windy '+span;
  else if(all('w'))verdict='Rain '+span;
  else if(r.k==='g'){const bad=hrs.find(h=>h.h>S.hour&&h.k!=='g');verdict=bad?(bad.k==='w'?'Calm and dry until ':'Calm until ')+hourName(bad.h):'Calm at '+hourName(S.hour)}
  else{const good=rem.find(h=>h.h>S.hour&&h.k==='g')||rem.find(h=>h.k==='g');verdict=good?(r.k==='w'?'Dry and calm at ':'Calmer at ')+hourName(good.h):c[2]+' at '+hourName(S.hour)}
  if(b.no&&r.k==='g')verdict='Calm wind, but don’t swim';
  const mar=x.marine,sst=mar&&mar.sea_surface_temperature[i],wave=mar&&mar.wave_height[i];
  const warm=x.temperature_2m[i],uv=Math.round(x.uv_index[i]);
  const heads=[];
  if(b.no)heads.push(['#FF8F82','<b>Don’t swim here</b> · '+esc(b.no)]);
  if(closed(b))heads.push(['#FF8F82','<b>Check first</b> · '+esc(b.note[1].charAt(0).toLowerCase()+b.note[1].slice(1))]);
  if(sst!=null&&sst<16)heads.push(['#7EC3F0','<b>Cold water</b> · about '+Math.round(sst)+'°C'+(r.s===0&&AREA.cold&&b.r!=='False Bay'?', '+AREA.cold:'')]);
  const uvMax=Math.max(...rem.map(h=>x.uv_index[idx(D,S.day,h.h)]));
  if(uvMax>=8){let last=18;for(let h=18;h>=8;h--){if(x.uv_index[idx(D,S.day,h)]>=8){last=h+1;break}}heads.push(['#FF8F82','<b>'+(uvMax>=11?'Extreme':'Very high')+' UV</b> · stay in the shade until '+hourName(Math.min(last,18))])}
  if(r.gu>=40)heads.push(['#FFC85C','<b>Strong gusts</b> · up to '+r.gu+' km/h']);
  const wetH=rem.find(h=>h.k==='w');if(wetH)heads.push(['#7EA6D3','<b>Rain likely</b> · '+(wetH===rem[0]&&S.day===0?'now':'from about '+hourName(wetH.h))]);
  const fb=hrs.find(h=>h.h>S.hour&&h.k!=='w'&&RANK[h.k]>RANK[r.k]);if(fb)heads.push(['#FFC85C','<b>Wind picks up</b> · from about '+hourName(fb.h)]);
  if(b.t==='pool'&&wave!=null&&wave>=1.5)heads.push(['#FFC85C','<b>Waves may wash over the pool wall</b> · swell around '+wave.toFixed(1)+' m']);
  else if(wave!=null&&wave>=2)heads.push(['#FFC85C','<b>Big waves</b> · around '+wave.toFixed(1)+' m']);
  if(!heads.length)heads.push(['#7DD8C0','<b>Nothing to flag</b> · enjoy the beach']);
  let tide='';
  if(mar){let lo=1e9,lh=null;for(let h=H0;h<=20;h++){const v=mar.sea_level_height_msl[idx(D,S.day,h)];if(v!=null&&v<lo){lo=v;lh=h}}if(lh!=null)tide='<span>Low tide <b>~'+String(lh).padStart(2,'0')+':00</b></span>'}
  const ss=D.sunset[last(D,S.day)]||'';
  return '<div class="hd" style="background:'+c[0]+';color:'+c[1]+'"><a class="back" href="'+AREA.home+'"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Map</a>'+
   '<h1>'+esc(full(b))+' <small>weather '+dayWord(D,S.day)+'</small></h1>'+(b.t==='pool'&&!/pool/i.test(full(b))?'<span class="tp">Tidal pool</span>':'')+'<div class="pills"><span class="pill" style="color:'+c[1]+'">'+verdict+'</span>'+(warm==null?'':'<span class="pill" style="color:'+c[1]+'">'+Math.round(warm)+'°C at '+hourName(S.hour)+'</span>')+'</div><p>'+windName(r.dir)+' '+r.sp+' km/h at '+hourName(S.hour)+': '+(r.gusty?'strong gusts, up to '+r.gu+' km/h':esc(low(r.why)))+'</p></div>'+
   '<div class="dayrow">'+days(D,S,bi)+'</div>'+
   '<div class="strip"><span class="lbl">Wind (km/h) and temperature '+dayWord(D,S.day)+'</span><div class="hours">'+hrs.map(h=>{const cc=COL[h.k];return '<button type="button" data-h="'+h.h+'" aria-pressed="'+(h.h===S.hour)+'" aria-label="'+hourName(h.h)+': '+cc[2]+', '+Math.round(h.eff)+' km/h'+(h.air==null?'':', '+Math.round(h.air)+' degrees')+'"><em style="background:'+cc[0]+';color:'+cc[1]+'">'+Math.round(h.eff)+'</em>'+(h.air==null?'':'<b>'+Math.round(h.air)+'°</b>')+'<span>'+(h.h>12?h.h-12:h.h)+'</span></button>'}).join('')+'</div></div>'+
   '<div class="stats"><span class="lbl">Weather and sea at '+hourName(S.hour)+'</span><div style="background:#FDE3B8"><b style="color:#7a3a0c">'+(warm==null?'–':Math.round(warm)+'°')+'</b><span>Air</span></div><div style="background:#CBEFF2"><b style="color:#0f4f75">'+(sst!=null?Math.round(sst)+'°':'–')+'</b><span>Water</span></div><div style="background:#FFD6CF"><b style="color:#8a1f14">'+uv+'</b><span>UV</span></div><div style="background:#DDF3EC"><b style="color:#0b4a3d">'+(wave!=null?wave.toFixed(1)+'m':'–')+'</b><span>Waves</span></div></div>'+
   '<div class="heads"><span class="lbl">Heads up</span>'+heads.map(h=>'<div class="hrow"><i style="background:'+h[0]+'"></i><span>'+h[1]+'</span></div>').join('')+'</div>'+
   '<div class="info">'+tide+(ss?'<span>Sunset <b>'+ss+'</b></span>':'')+'</div>';
}
const km=(a,b)=>{const r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);return 12742*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2))};
const dist=d=>d<1?'under 1 km':Math.round(d)+' km';
// Where to go instead: the calmest beaches within reach that are doing better than this one right now
function instead(D,S,o){
  const bi=byId.get(o.id);if(bi==null)return '';
  const b=BEACHES[bi],me=rate(D,bi,S.day,S.hour),when=dayWord(D,S.day)+' at '+hourName(S.hour);
  const all=BEACHES.map((q,i)=>({b:q,bi:i,d:km(b,q)})).filter(q=>q.bi!==bi&&usable(q.b));
  // Not safe to swim here: better places for it
  if(b.no)return '<p>This isn’t a place to swim: '+esc(b.no)+'. '+((b.go||[]).length>1?'These are':'This one is')+' better, '+when+':</p>'+(b.go||[]).map(id=>all.find(q=>q.b.id===id)).filter(Boolean).map(q=>({...q,...rate(D,q.bi,S.day,S.hour),air:air(D,S.day,S.hour,q.bi)})).map(q=>row(q,COL[q.k][3],false,dist(q.d))).join('');
  const near=all.filter(q=>q.d<=30).map(q=>({...q,...rate(D,q.bi,S.day,S.hour),air:air(D,S.day,S.hour,q.bi)}));
  const better=near.filter(q=>RANK[q.k]<RANK[me.k]||(q.k===me.k&&q.eff<me.eff-4)).sort((a,z)=>RANK[a.k]-RANK[z.k]||a.d-z.d);
  // Don't fill the list with one cluster, like all four Clifton beaches
  const pick=[];for(const q of better){if(pick.length<4&&!pick.some(p=>km(p.b,q.b)<.6))pick.push(q)}
  if(!pick.length){
    const n=full(b).replace(/,.*/,''),N=/tidal pool$/.test(n)?'The '+n:n;
    return '<p>'+esc(N)+(me.k==='g'?' looks calm '+when+', so there’s no need to go anywhere else.':' is as sheltered as anywhere within 30 km '+when+'. Try another time or day.')+'</p>';
  }
  return '<p>These have less wind on the beach '+when+':</p>'+pick.map(q=>row(q,COL[q.k][3],false,dist(q.d))).join('');
}

// Wind by town, before any shelter: for the wind page
const tone=v=>v<15?'g':v<30?'a':'r';
function windy(D,S){
  const rows=(AREA.towns||[]).map(([n,id])=>{const x=D.b[byId.get(id)];return '<tr><th scope="row"><a href="/'+id+'">'+n+'</a></th>'+HOURS.filter(h=>h%2===0).map(h=>{const v=Math.round(x.wind_speed_10m[idx(D,S.day,h)]),c=COL[tone(v)];return '<td style="background:'+c[0]+';color:'+c[1]+'">'+v+'</td>'}).join('')+'</tr>'}).join('');
  const m=[0,1,2,3].flatMap(d=>HOURS.map(h=>({d,h,v:mean(D,d,h)}))).filter(o=>o.d>S.day||(o.d===S.day&&o.h>=(S.day===0?S.now:S.hour)));
  const at=o=>hourName(o.h)+' '+dayWord(D,o.d),top=m.reduce((a,o)=>o.v>a.v?o:a),now=mean(D,S.day,S.hour),ease=m.find(o=>o.v<15&&(o.d>S.day||o.h>S.hour));
  const name=windName(D.b[byId.get(AREA.ref)].wind_direction_10m[idx(D,S.day,S.hour)]).toLowerCase(),the=/ly$/.test(name)?'The '+name+' wind':'The '+name;
  const say=(now<15?'The wind is light '+dayWord(D,S.day)+' at '+hourName(S.hour)+'. ':ease?the+' should ease below 15 km/h by '+at(ease)+'. ':the+' isn’t forecast to ease below 15 km/h in the daytime before '+at(m[m.length-1])+'. ')+
    (top.v>=20?'The strongest wind in the next few days is forecast for '+at(top)+', averaging about '+Math.round(top.v)+' km/h across '+(AREA.of||AREA.name+'’s')+' beaches.':'No strong wind is forecast over the next few days.');
  return '<div class="wind">'+wind(D,S)+'</div><p class="ans">'+say+'</p><div class="dayrow">'+days(D,S)+'</div>'+
    '<div class="scroll"><table class="grid"><caption>Forecast wind '+dayWord(D,S.day)+' in km/h, before any shelter</caption><thead><tr><th scope="col">Area</th>'+HOURS.filter(h=>h%2===0).map(h=>'<th scope="col">'+hourName(h)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}
// Sea temperature by stretch of coast: for the water temperature page
function sea(D,S){
  const val=(id,d)=>{const m=D.b[byId.get(id)].marine;return m?m.sea_surface_temperature[idx(D,d,12)]:null};
  const now=(AREA.seas||[]).map(([n,id])=>({n,id,v:[0,1,2,3].map(d=>val(id,d))})).filter(o=>o.v[0]!=null);
  if(!now.length)return '<p class="ans">Today’s sea temperatures aren’t available right now. Try again in a few minutes.</p>';
  const s=[...now].sort((a,b)=>b.v[0]-a.v[0]),hot=s[0],cold=s[s.length-1],c=v=>v==null?'–':v.toFixed(0)+'°';
  const tint=v=>v==null?'':v<13?'background:#B7CDE6;color:#17365c':v<16?'background:#CBEFF2;color:#0f4f75':v<18?'background:#DDF3EC;color:#0b4a3d':'background:#FDE3B8;color:#7a3a0c';
  return '<p class="ans">The warmest sea today is around '+hot.n+', at about '+Math.round(hot.v[0])+'°C. The coldest is around '+cold.n+', at about '+Math.round(cold.v[0])+'°C.</p>'+
    '<div class="scroll"><table class="grid"><caption>Sea temperature at midday, in °C</caption><thead><tr><th scope="col">Stretch of coast</th>'+[0,1,2,3].map(d=>'<th scope="col">'+(d===0?'Today':d===1?'Tomorrow':DAYS[dateOf(D,d).getUTCDay()].slice(0,3))+'</th>').join('')+'</tr></thead><tbody>'+
    now.map(o=>'<tr><th scope="row"><a href="/'+o.id+'">'+o.n+'</a></th>'+o.v.map(v=>'<td style="'+tint(v)+'">'+c(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
// "Is today a good beach day?" answered for the rest of the day, over the coast’s main beaches where people can swim
function good(D,S){
  const d=S.day,from=d===0?Math.min(S.now,18):8,hrs=HOURS.filter(h=>h>=from),B=CITY.filter(bi=>usable(BEACHES[bi])),n=B.length;
  const is=d<2?dayWord(D,d):DAYS[dateOf(D,d).getUTCDay()],at=hrs.map(h=>{const R=B.map(bi=>rate(D,bi,d,h)),of=k=>R.filter(r=>r.k===k).length;return {h,R,g:of('g'),w:of('w')}});
  // A good hour: at least a third of the beaches are calm and dry. The best stretch is the longest run of good hours
  const ok=o=>o.g>=n/3,some=o=>o.g>=5,run=f=>{let best=[],now=[];for(const o of at){now=f(o)?[...now,o]:[];if(now.length>best.length)best=now}return best};
  const wet=at.filter(o=>o.w>n/2).length,most=run(ok),few=run(some),span=most.length?most:few,hi=high(D,d),cool=hi!=null&&hi<20;
  const whole=span.length===at.length,a=span[0],z=span[span.length-1],left=d===0&&from>8?'for the rest of the day':'all day';
  const time=!a?'':whole?left:a===z?'around '+hourName(a.h):z.h===18?'from about '+hourName(a.h):a===at[0]?'until about '+hourName(z.h+1):'from about '+hourName(a.h)+' to '+hourName(z.h+1);
  let say;
  if(wet>at.length/2)say='<b>Not really.</b> Rain is likely at most beaches '+(span.length?'for much of the day, but some look calm and dry '+time:left)+'.';
  else if(!span.length)say='<b>Not really.</b> It looks too windy for a relaxed beach day almost everywhere '+(d===0&&from>8?left:is)+'.';
  else if(span.length<2&&at.length>2)say='<b>Not really.</b> It only looks calm for a short time, '+time+'.';
  else if(!most.length)say='<b>Only at the sheltered beaches.</b> Most are windy or breezy, but a few look calm '+time+'.';
  else if(cool)say='<b>It’s calm, but cool.</b> Many beaches are out of the wind '+time+', but it only gets to '+hi+'°C.';
  else say='<b>Yes, '+(whole?'it’s a good day to go to the beach.</b> Many beaches look calm '+time:'if you pick your time.</b> It’s best '+time+', when many beaches are calm')+'.';
  // Name three that stay calm for most of that time, not all from the same corner
  let top=[];
  if(span.length){
    const score=B.map((bi,k)=>({b:BEACHES[bi],g:span.filter(o=>o.R[k].k==='g').length,e:span.reduce((t,o)=>t+o.R[k].eff,0)})).filter(o=>o.g).sort((x,y)=>y.g-x.g||x.e-y.e);
    for(const o of score)if(top.length<3&&!top.some(q=>km(q.b,o.b)<3))top.push(o);
  }
  const sea=B.map(bi=>D.b[bi].marine).filter(Boolean),mid=idx(D,d,Math.max(from,12)),vals=v=>sea.map(m=>m[v][mid]).filter(x=>x!=null);
  const t=vals('sea_surface_temperature').map(Math.round),wv=vals('wave_height'),swell=wv.length?wv.reduce((p,x)=>p+x,0)/wv.length:0,lo=Math.min(...t),up=Math.max(...t);
  return '<h2>Is '+is+' a good beach day in '+esc(AREA.name)+'?</h2><p>'+say+(top.length?' Try '+list3(top.map(o=>'<a href="/'+o.b.id+'">'+esc(brief(o.b))+'</a>'))+'.':'')+'</p>'+
    '<p class="fine">'+(hi==null?'':'Warmest: '+hi+'°C. ')+(t.length?'Sea: '+(lo===up?'about '+lo:lo+' to '+up)+'°C. ':'')+(swell>=2.5?'Big waves, around '+swell.toFixed(1)+' m, so take care in the water. ':'')+'Always check the flags before you swim.</p>';
}
// Fills <div class="live" data-k="list" ...>. The attributes say which piece and which beaches
const PARTS={days:(D,S)=>days(D,S),wind,list:(D,S,o)=>list(D,S,{region:o.region||S.region,ids:o.ids?o.ids.split(' '):null,n:+o.n||0,what:o.what}),beach,instead,windy,sea,good};
const render=(k,D,S,o)=>PARTS[k]?PARTS[k](D,S,o||{}):'';
return {render,start,clock,idx,rate,dayWord,hourName,km,COL,RANK,HOURS,byId,full,esc,list3,inRegion,FAR};
};
