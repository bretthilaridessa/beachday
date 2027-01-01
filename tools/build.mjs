// Builds every page of beachday.co.za. No files are read or written here: tools/pages.mjs does that.
// It gets the beaches of every coast (BDS), the live parts (UIS), what we know about each beach (FACTS), the words for the
// other coasts and the country (COASTS, COUNTRY), three years of wind and sea (climate for the first Cape Town beaches,
// coastClimate for all the others) and the code for each coast, and returns {file name: contents}.
export function build({BDS,UIS,FACTS,GATES,GUIDES,COASTS,COUNTRY,MAP,climate,coastClimate,css,code,seen={},today}){
const SITE='https://beachday.co.za',{esc,full,km,list3}=UIS.cape,out={},made=[];
// Every beach in the country. area: the coast it belongs to
const EVERY=[];for(const [id,BD] of Object.entries(BDS))for(const b of BD.BEACHES){b.area=id;EVERY.push(b)}
const any=id=>{const b=EVERY.find(b=>b.id===id);if(!b)throw new Error('No beach called '+id);return b};
// A short fingerprint, so browsers fetch the code and styles again only when they change
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
const style=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'').replace(/;}/g,'}'),file=id=>id==='cape'?'site':id,script={};
for(const [id,js] of Object.entries(code)){out['a/'+file(id)+'.js']=js;script[id]='/a/'+file(id)+'.js?v='+hash(js)}

// ---- Three years of wind: how often a beach was calm and dry ----
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
const nums=s=>{const a=s.split(',').map(Number);while(a.length<27)a.push(0);return a};
const HIST=climate.w.map(w=>w.H.map(m=>m.map(k=>k.map(nums))));
const ALL=[0,1,2,3,4,5,6,7,8,9,10,11],SUMMER=[11,0,1],DAY=[0,1,2];
// The beaches added in December 2026 have their share of calm hours ready for each month and part of the day
const READY=Object.fromEntries(Object.entries(coastClimate.calm).map(([id,t])=>[id,Array.from({length:36},(_,i)=>+t.slice(i*2,i*2+2)/100)]));
const DAYS_IN=[93,85,93,90,93,90,93,93,90,93,90,93],HOURS_IN=[3,3,4];
// Hours when the wind on the beach stayed under 14 km/h, with no gusts of 60 km/h or more and no rain. Parts of the day: 0 is 8am to 11am, 1 is 11am to 2pm, 2 is 2pm to 6pm
const memo=new Map();
function calm(b,months=ALL,parts=DAY){
  const ready=READY[b.id];
  if(ready){let a=0,n=0;for(const m of months)for(const k of parts){const w=DAYS_IN[m]*HOURS_IN[k];a+=w*ready[m*3+k];n+=w}return a/n}
  const key=b.c[0]+'|'+b.f+'|'+months+'|'+parts;if(memo.has(key))return memo.get(key);
  let good=0,n=0;const sq=b.c[0];
  for(const m of months)for(const k of parts){
    n+=climate.w[sq].W[m][k];
    for(let s=0;s<3;s++){const a=HIST[sq][m][k][s],top=14/b.f[s];good+=a[0]+a[1];n+=a.reduce((x,y)=>x+y,0);
      for(let j=2;j<=25;j++){const lo=14+2*(j-2);if(lo+2<=top)good+=a[j];else if(lo<top)good+=a[j]*(top-lo)/2}}
  }
  memo.set(key,good/n);return good/n;
}
const pc=v=>Math.round(v*20)*5;                       // to the nearest 5%, as these are estimates
const often=v=>v<.03?'almost never':'about '+pc(Math.max(v,.05))+'% of the time';
const cell=v=>v<.03?'0':v<.05?'5':String(pc(v));
// Sea temperature x10 by month: [average, coldest tenth]
const seaMonths=b=>b.area==='cape'?(b.c[1]<climate.s.length?climate.s[b.c[1]].T:coastClimate.sea.cape[b.c[1]-climate.s.length]):coastClimate.sea[b.area][b.c[1]];
const seaOf=(b,m)=>seaMonths(b)[m][0]/10;
// The coldest tenth of summer days, x10
const dip=b=>Math.min(...[10,11,0,1].map(m=>seaMonths(b)[m][1]));
const av=(list,months,parts)=>list.reduce((a,b)=>a+calm(b,months,parts),0)/list.length;

// ---- Words ----
const COAST={Atlantic:['atlantic-seaboard-beaches','Atlantic Seaboard','on the Atlantic Seaboard'],'False Bay':['false-bay-beaches','False Bay','on False Bay'],'Table Bay':['blouberg-beaches','Blouberg and Table Bay','on the Blouberg coast'],'West Coast':['west-coast-beaches','West Coast','on the West Coast'],Overberg:['hermanus-beaches','Hermanus and Overberg','on the Overberg coast']};
const level=f=>f<=.4?['Well sheltered','#7DD8C0','#0b4a3d']:f<=.7?['Partly sheltered','#CDEFE4','#0b4a3d']:f<=.85?['Quite exposed','#FFE3A3','#4a3300']:['Exposed','#FFC2B8','#5c140b'];
const pill=f=>{const l=level(f);return `<span class="lv" style="background:${l[1]};color:${l[2]}">${l[0]}</span>`};
const stop=s=>s+(/[.!?]$/.test(s)?'':'.');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const dist=d=>d<1?'under 1 km':Math.round(d)+' km';
const nearest=(b,keep,n)=>EVERY.filter(o=>o!==b&&keep(o)).map(o=>[o,km(b,o)]).sort((x,y)=>x[1]-y[1]).slice(0,n);
const guard=o=>FACTS[o.id].l===1;
const months=a=>list3([...a].sort((x,y)=>x-y).map(m=>MONTH[m]));
const CITY='https://www.capetown.gov.za/explore-and-enjoy/see-all-city-facilities/our-recreational-facilities/',GUARDS='https://www.capetown.gov.za/media/vytdprnm/ctbeaches_lifeguard_duty_schedule.pdf',DOGS='https://www.capetown.gov.za/media/yzcj40m4/dogs_and_-horses_on-ctbeaches.pdf';
const ext=(u,t)=>`<a href="${u}" rel="noopener">${t}</a>`;
const poolTips=()=>['When is the best time to swim in a tidal pool?','<p>Around low tide, or in the two hours on either side of it. The pool is cut off from the sea then, so it’s flat and a little warmer. At high tide, or when the swell is big, waves break over the wall and can pull you off the rocks. Each pool’s page shows today’s low tide and warns you when the swell is over 1.5 metres.</p><p>Most tidal pools have no lifeguard. Watch children all the time, and wear something on your feet: the rocks are sharp and slippery.</p>'];

// ---- One coast: its beaches, their ranking, and links that know which coast they are on ----
const HOMES=[['cape','Cape Town','/'],...Object.entries(COASTS).map(([id,o])=>[id,({gqeberha:'Gqeberha and Jeffreys Bay',eastlondon:'East London and the Wild Coast'})[id]||BDS[id].AREA.name,BDS[id].AREA.home])];
const linker=here=>(b,t)=>`<a href="/${b.id}"${b.area===here?'':` data-x="${b.area}"`}>${esc(t||b.name)}</a>`;
function coast(id){
  const BD=BDS[id],BEACHES=BD.BEACHES,A=BD.AREA,W=COASTS[id],link=linker(id);
  const ranking=BEACHES.map(b=>({b,v:calm(b,SUMMER)})).sort((x,y)=>y.v-x.v||full(x.b).localeCompare(full(y.b)));
  ranking.forEach((r,i)=>{r.n=i&&Math.abs(ranking[i-1].v-r.v)<1e-9?ranking[i-1].n:i+1});
  // In a sentence, leave out the suburb after the comma, unless two places have the same name
  const bare=b=>{const [n,s]=b.name.split(', ');return !s?n:BEACHES.some(o=>o!==b&&o.name.split(', ')[0]===n)?`${n} (${s})`:n};
  const beachCount=BEACHES.filter(b=>b.t!=='pool').length,guides=id==='cape'?GUIDES:W.guides;
  // Links to other coasts, at the bottom of every page
  const others=`<nav class="more" aria-label="Other coasts">${HOMES.filter(h=>h[0]!==id).map(([a,n,h])=>`<a href="${h}" data-x="${a}">${esc(n)}</a>`).join(' · ')} · ${COUNTRY.map(g=>`<a href="/${g.slug}">${esc(g.nav)}</a>`).join(' · ')}</nav>`;
  const footer=`<footer><nav class="more" aria-label="Guides">${id==='cape'?'':`<a href="${A.home}">${esc(W.crumb)}</a> · `}${guides.map(g=>`<a href="/${g.slug}">${esc(g.nav)}</a>`).join(' · ')}</nav>
${others}
<p>Ratings combine the forecast wind with how sheltered each beach is from that wind. They are estimates: always check conditions${id==='cape'?`, lifeguard and ${ext('https://sharkspotters.org.za/','Shark Spotters')} flags`:' and lifeguard flags'} on the beach. In an emergency call 112 from any cell phone, or the NSRI on 087 094 9774.</p>
<p>Weather data by ${ext('https://open-meteo.com/','Open-Meteo.com')} (CC BY 4.0). Map by ${ext('https://openfreemap.org/','OpenFreeMap')}, © ${ext('https://openmaptiles.org/','OpenMapTiles')}, data from ${ext('https://www.openstreetmap.org/copyright','OpenStreetMap')}. ${id==='cape'?'':'<a href="/how-it-works">How it works</a> · '}<a href="/privacy">Privacy</a></p></footer>`;
  return {id,BD,A,W,BEACHES,ranking,rankOf:b=>ranking.find(r=>r.b===b).n,get:any,link,bare,links:a=>list3(a.map(b=>link(b,b.area===id?bare(b):b.name))),
    beachCount,poolCount:BEACHES.length-beachCount,hubs:id==='cape'?COAST:W.hubs,guides,footer,wind:coastClimate.wind,home:A.home,crumb:id==='cape'?'Cape Town beaches':W.crumb};
}
const C=Object.fromEntries(Object.keys(BDS).map(id=>[id,coast(id)]));

// ---- The page around everything ----
const live=(k,o,inside,cls='')=>`<div class="live${cls}" data-k="${k}"${Object.entries(o).map(([a,v])=>v?` data-${a}="${esc(v)}"`:'').join('')}><!--live-->${inside}<!--/live--></div>`;
const wait='<div class="msg">Loading the forecast…</div>';
const down='<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// c: the coast the page belongs to, or null for pages about the whole country, which work with the code of any coast
function page(c,name,{title,desc,cls,view,ld,where}){
  const path=name==='index'?'/':'/'+name,t=esc(title),d=esc(desc),area=c?c.id:'',home=c?c.home:'/',place=where||(c?c.A.name:'Choose a coast');
  out[name+'.html']=`<!doctype html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${SITE}${path}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#0E6E78">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="beachday">
<meta property="og:site_name" content="beachday">
<meta property="og:type" content="website">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="beachday.co.za: plan your perfect beach day">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/a/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<style>${style}</style>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c')}</script>
<script src="${script[area||'cape']}" defer></script>
</head>
<body class="${cls}" data-area="${area}">
<div class="app"><div class="col">
<header class="top"><a href="${home}" id="home" aria-label="beachday: back to the start"><img src="/icon.svg" width="32" height="32" alt="">beachday</a><a href="/south-africa-beaches" id="where" aria-label="${esc(place)}: choose another coast"><span>${esc(place)}</span>${down}</a></header>
<main id="view">${view}</main>
</div><div id="map" role="region" aria-label="Map of ${esc(c?c.A.name:'Cape Town')} beaches"></div></div>
</body>
</html>
`;
  // The date a page's own words last changed, for the sitemap
  const h=hash(title+desc+view.replace((c||C.cape).footer,''));made.push([path,seen[path]&&seen[path][0]===h?seen[path]:[h,today]]);
}
const trail=a=>({'@type':'BreadcrumbList',itemListElement:a.map(([n,p],i)=>({'@type':'ListItem',position:i+1,name:n,item:SITE+p}))});
const crumbs=a=>`<nav class="crumbs" aria-label="Breadcrumb">${a.map(([n,p])=>p?`<a href="${p}">${esc(n)}</a>`:`<span>${esc(n)}</span>`).join(' › ')}</nav>`;

// ---- Tables ----
const shade=v=>`style="background:rgba(125,216,192,${Math.min(1,Math.max(.08,v*1.15)).toFixed(2)})"`;
function byMonth(b){
  const row=(n,k)=>`<tr><th scope="row">${n}</th>${ALL.map(m=>{const v=calm(b,[m],[k]);return `<td ${shade(v)}>${cell(v)}</td>`}).join('')}</tr>`;
  return `<table class="grid mo"><caption>% of the time it was calm and dry${b.still?'':', and the average sea temperature'}</caption><thead><tr><th scope="col">Time</th>${MON.map((m,i)=>`<th scope="col"><abbr title="${MONTH[i]}" style="text-decoration:none">${m[0]}</abbr></th>`).join('')}</tr></thead><tbody>${row('8–11am',0)}${row('11am–2pm',1)}${row('2–6pm',2)}${b.still?'':`<tr><th scope="row">Sea °C</th>${ALL.map(m=>`<td style="background:#CBEFF2;color:#0f4f75">${Math.round(seaOf(b,m))}</td>`).join('')}</tr>`}</tbody></table>`;
}
const table=(cap,head,rows)=>`<table class="rows"><caption>${cap}</caption><thead><tr>${head.map((h,i)=>`<th scope="col"${i&&h[0]==='#'?' class="n"':''}>${h.replace(/^#/,'')}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td${head[i][0]==='#'?' class="n"':''}>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;

// ---- One page for each beach ----
const FAC={P:'parking',T:'toilets',D:'disability access',B:'braai and picnic places',G:'lawns'};
const SE='<a href="/south-easter">south-easter</a>';
// The West Coast north of St Helena Bay: the summer wind comes from the south to south-west there, not from the south-east
const northwest=b=>b.r==='West Coast'&&b.lat>-32.75;
// How sheltered a beach is, in a sentence. Cape Town has one main summer wind, the other coasts have two that take turns
function shelterWords(c,b,run,Run){
  const f=b.f;
  if(c.id==='cape'){
    const nw=northwest(b),v=f[nw?1:0],it=nw?'the south-westerly':`the ${SE}`,wind=nw?'the wind that blows here on most summer afternoons':b.r==='West Coast'||READY[b.id]?'the strong summer wind':'Cape Town’s summer wind';
    return v<=.4?`Yes. ${esc(Run)} is well sheltered from ${it}, ${wind}.`
      :v<=.7?`Partly. ${esc(Run)} gets some protection from ${it}, ${wind}, but not all of it.`
      :`Not from ${it}, ${wind}.`+(f[2]<=.45?' It’s calmer in a north-wester, which mostly blows in winter.':Math.min(...f)>=.7?' It’s open to the wind from most sides, so pick a still day.':'');
  }
  const [a,z]=c.W.winds,is=v=>v<=.45?0:v<=.7?1:2,x=is(f[0]),y=is(f[1]),third=c.id!=='durban'&&f[2]<=.5?` It’s calmest in a ${c.W.winds[2].n}, which mostly blows in winter.`:'';
  if(x===2&&y===2)return `Not really. ${esc(Run)} is open to both of the main winds here, the ${a.s} and the ${z.s}, so go early or pick a still day.${third}`;
  if(x===y)return x?`Partly. ${esc(Run)} gets some shelter from both of the main winds here, the ${a.s} and the ${z.s}, but not from all of it.`:`Yes. ${esc(Run)} is well sheltered from both of the main winds here, the ${a.s} and the ${z.s}.`;
  const [good,bad,g]=x<y?[a,z,x]:[z,a,y],b2=Math.max(x,y);
  return g===0?`It depends on the wind. In ${good.a}, yes: ${esc(run)} is well sheltered. In ${bad.a} it’s ${b2===2?'open':'only partly sheltered'}.${third}`
    :`It depends on the wind. ${esc(Run)} gets some shelter from ${good.a}, but it’s open to ${bad.a}.${third}`;
}
for(const c of Object.values(C))for(const b of c.BEACHES){
  const cape=c.id==='cape',{link,bare,rankOf,BEACHES}=c;
  const x=FACTS[b.id],nm=full(b),plain=nm.replace(/,.*/,''),the=/tidal pools?$|tide pool$|River mouth$|lagoon$/,withThe=t=>the.test(t)?'the '+t.replace(/^The /,''):t,run=withThe(plain),Run=cap(run),short=withThe(b.name.replace(/,.*/,'')),kind=b.t==='pool'?'tidal pool':'beach',[hub,coastName]=c.hubs[b.r],f=b.f;
  const am=calm(b,SUMMER,[0]),pm=calm(b,SUMMER,[2]),order=[...ALL].sort((p,q)=>calm(b,[q])-calm(b,[p])),rank=rankOf(b);
  const warm=[...ALL].sort((p,q)=>seaOf(b,q)-seaOf(b,p));
  const ranked=cape?(rank<=10?` It’s one of the ten <a href="/calmest-beaches">calmest beaches and pools</a> we cover in summer.`:rank<=25?` It’s in the top 25 of our <a href="/calmest-beaches">calmest beaches and pools</a> in summer.`:rank>BEACHES.length-25?` In summer it’s among the windier places on our <a href="/calmest-beaches">list of ${BEACHES.length}</a>.`:'')
    :rank<=Math.ceil(BEACHES.length/6)?` In summer it’s one of the ${Math.ceil(BEACHES.length/6)} calmest of the ${BEACHES.length} places we cover ${c.W.on}.`:'';
  const when=`In summer (December to February), ${esc(run)} was calm and dry ${often(am)} in the morning, from 8am to 11am`+(pm<.03?', and almost never in the afternoon, from 2pm to 6pm.':am-pm>=.1?`, but only ${pc(Math.max(pm,.05))}% of the time in the afternoon, from 2pm to 6pm.`:`, and ${often(pm)} in the afternoon, from 2pm to 6pm.`)+
    ` Over the whole year, ${months(order.slice(0,2))} are its calmest months.`+ranked;
  const W=cape?'/water-temperature':c.W.water;
  const cold=cape?(b.r==='Atlantic'&&dip(b)<130?` The south-easter brings up cold water, so on some summer days it drops to ${Math.round(dip(b)/10)}°C or less.`:''):c.id!=='durban'&&dip(b)<165?` An easterly can bring up cold water, so on some summer days it drops to ${Math.round(dip(b)/10)}°C or less.`:'';
  const sea=b.still?`We don’t show waves or <a href="${W}">sea temperature</a> here, because the sea forecast only covers open water.`:`The <a href="${W}">sea here</a> is warmest in ${MONTH[warm[0]]}, at about ${Math.round(seaOf(b,warm[0]))}°C, and coldest in ${MONTH[warm[11]]}, at about ${Math.round(seaOf(b,warm[11]))}°C.`+cold;
  const facts=[];
  if(x.l===1)facts.push('<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> 10am to 6pm on the City’s 2026/27 schedule. Swim between the flags.');
  if(x.l===2)facts.push('<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> patrols from 10am to 6pm on the City’s 2026/27 schedule, but there’s no marked swimming area.');
  if(x.l===0){const [o,d]=nearest(b,guard,1)[0];facts.push(`<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> none on the City’s 2026/27 schedule. The nearest are at ${link(o,bare(o))}, ${dist(d)} away.`)}
  if(x.lg)facts.push(`<b>Lifeguards:</b> ${esc(x.lg.charAt(0).toLowerCase()+x.lg.slice(1))}`);
  if(x.b)facts.push(`<b><a href="${cape&&b.r!=='Overberg'?'/blue-flag-beaches':'/blue-flag-beaches-south-africa'}">Blue Flag</a>:</b> ${x.b===1?'yes, for the 2026/27 season.':'a pilot site for 2026/27, working towards full status.'}`);
  if(x.et)facts.push(`<b>Open or closed:</b> this is one of the City of eThekwini’s 23 bathing beaches. The City tests the water and closes a beach when the result is bad, so check ${ext('https://www.durban.gov.za/','its latest notices')} before you go.`);
  if(b.t==='pool'&&!cape)facts.push('<b>When to swim:</b> around low tide, which is in the forecast above. At high tide the waves come over the wall.');
  if(x.p)facts.push(`<b>Facilities:</b> ${list3([...x.p].map(c=>FAC[c]))}.`);
  if(x.d)facts.push(`<b>${cape?'<a href="/dog-friendly-beaches">Dogs</a>':'Dogs'}:</b> ${esc(x.d)}`);
  const gate=GATES[x.g],sp=gate&&'https://www.sanparks.org/parks/'+gate.at+'/';
  if(gate)facts.push(`<b>Entrance fee:</b> it’s inside ${esc(x.fee)}, which charges ${gate.pay}. Visitors from abroad pay more.`,`<b>Gates:</b> open ${gate.open}`);
  else if(x.fee)facts.push(`<b>Entrance fee:</b> yes, it’s inside ${x.fee==='CapeNature'?'a CapeNature reserve':esc(x.fee)}.`);
  const src=x.s?`<p class="fine">Facilities, dog rules and lifeguard hours come from the City of Cape Town: ${ext(CITY+x.s+'/','its page on this '+kind)} and ${ext(GUARDS,'lifeguard schedule')}, checked in December 2026. Rules can change, so look at the signs when you get there.</p>`:gate?`<p class="fine">These are ${ext(sp+'rates-entry-fees','SANParks’ fees')} until 31 October 2027 and its ${ext(sp+'travel/entrance-gates','gate times')}, checked in December 2026. They can change, so check before you leave.</p>`:!cape&&b.r==='Mossel Bay'&&x.lg?`<p class="fine">Lifeguard dates are from ${ext('https://visitmosselbay.co.za/beaches/','Visit Mossel Bay')}, checked in December 2026.</p>`:'';
  // Shown until the forecast loads: where to go in the wind that hits this beach hardest
  const w=cape?(northwest(b)?1:0):f[0]>=f[1]?0:1,name=cape?(w?'a south-wester':'a south-easter'):c.W.winds[w].a,its=name.replace(/^an? /,'the ');
  const better=nearest(b,o=>o.area===b.area&&!o.no&&o.f[w]<=Math.min(cape?.45:.65,f[w]-.1)&&(o.t||'')===(b.t||'')&&km(b,o)<=30,4);
  const back=b.no?`<p>This isn’t a place to swim: ${esc(b.no)}. ${b.go.length>1?'Better places are':'A better place is'} ${list3(b.go.map(any).map(o=>link(o,bare(o))+' ('+dist(km(b,o))+')'))}.</p>`:better.length?`<p>In ${name}, try ${list3(better.map(([o,d])=>link(o,bare(o))+' ('+dist(d)+')'))}.</p>`:f[w]<=.45?`<p>${esc(Run)} is as sheltered from ${its} as anywhere nearby.</p>`:`<p>Nowhere nearby is much better sheltered from ${its}, so go early or wait for a calmer day.</p>`;
  const winds=cape?['South-easter','South-westerly or sea breeze','North-wester']:c.W.winds.map(o=>cap(o.n));
  const near=nearest(b,()=>true,8).filter(([,d],i)=>i<4||d<=60);
  const view=`
<div class="pre">
${live('beach',{id:b.id},`<div class="hd" style="background:#fff"><a class="back" href="${c.home}">Map</a><h1>${esc(nm)} <small>weather today</small></h1><p>Loading the forecast…</p></div>`,' wait')}
<div class="btns"><a class="p" href="https://www.google.com/maps/dir/?api=1&amp;destination=${b.lat},${b.lon}" target="_blank" rel="noopener">Directions</a><button type="button" class="s" data-share>Share</button><button type="button" class="al" data-al="${b.id}">Alert me about this ${kind==='beach'?'beach':'pool'}</button></div>
</div>
<div class="post">
<section class="card"><h2>${b.no?'Where to swim instead':`If it’s windy at ${esc(short)}`}</h2>${live('instead',{id:b.id},back)}</section>
<section class="card"><h2>About ${esc(nm)}</h2><p>${esc(x.i)}</p>${facts.length?`<ul class="plain">${facts.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}${src}</section>
<section class="card"><h2>Is ${esc(run)} sheltered from the wind?</h2><p>${shelterWords(c,b,run,Run)}</p><ul class="plain">${winds.map((w,i)=>`<li><b>${w}</b> ${pill(f[i])}${b.why[i]===level(f[i])[0]?'':'<br>'+esc(stop(b.why[i]))}</li>`).join('')}</ul><p class="fine">Know this ${kind==='beach'?'beach':'pool'} better than we do? <a href="/how-it-works" data-mail="${esc(plain)}">Tell us</a> and we’ll fix it.</p></section>
<section class="card"><h2>When is ${esc(short)} calm?</h2><p>${when}</p><p>${sea}</p><div class="scroll">${byMonth(b)}</div><p class="fine">Estimates for December 2023 to November 2026, from modelled wind and sea data adjusted for the shelter at this ${kind}. <a href="/how-it-works">How we work it out</a>.</p></section>
<section class="card"><h2>Near ${esc(short)}</h2><ul class="plain near">${near.map(([o,d])=>`<li>${link(o)} <span>${dist(d)}</span></li>`).join('')}</ul><p class="fine">Distances are in a straight line, so the drive can be longer.</p><p>${cape?`<a href="/">All beaches</a> › <a href="/${hub}">${coastName}</a>`:`<a href="${c.home}">All ${esc(c.crumb)}</a>${'/'+hub===c.home?'':` › <a href="/${hub}">${esc(coastName)}</a>`}`}</p></section>
${c.footer}
</div>`;
  const lv=level(f[w])[0].toLowerCase(),ends=b.t==='pool'?['wind, waves & low tide','wind & low tide']:b.still?['wind & low tide','wind']:['wind & sea temperature','wind & low tide'];
  const title=(cape?[nm]:[nm,b.name,b.name.replace(/,.*/,'')]).flatMap(n=>ends.map(t=>`${n} weather today: ${t}`)).filter((t,i,a)=>t.length<=62||i===a.length-1)[0];
  const top=cape?'Cape Town beaches':c.crumb,region=cape?'Western Cape':c.W.province(b);
  page(c,b.id,{title:title.length>50?title:title+' | beachday',cls:'is-beach',view,where:c.A.far.includes(b.r)?b.r:null,
    desc:`Is ${nm} windy today? ${gate?`Weather hour by hour, with ${b.still?'low tide':'waves, low tide'}, gate times and entrance fees.`:`Weather hour by hour: wind, rain${b.still?'':', sea temperature, waves'} and low tide.`} ${lv==='exposed'||lv==='quite exposed'?'It’s '+lv+' in':'It’s '+lv+' from'} ${name} and calmest in ${months(order.slice(0,2))}.`,
    ld:[trail([[top,c.home],...('/'+hub===c.home?[]:[[coastName,'/'+hub]]),[nm,'/'+b.id]]),
      {'@type':b.t==='pool'?['PublicSwimmingPool','TouristAttraction']:['Beach','TouristAttraction'],'@id':SITE+'/'+b.id+'#place',name:nm,...(b.name!==nm&&{alternateName:b.name}),url:SITE+'/'+b.id,description:x.i,geo:{'@type':'GeoCoordinates',latitude:b.lat,longitude:b.lon},address:{'@type':'PostalAddress',addressLocality:x.a,addressRegion:region,addressCountry:'ZA'},
        ...(x.fee?{isAccessibleForFree:false}:x.l!=null&&b.id!=='millers-point-pool'&&{isAccessibleForFree:true}),
        ...((x.p||x.l===1)&&{amenityFeature:[...(x.p||'')].map(c=>FAC[c]).concat(x.l===1?['lifeguards']:[]).map(n=>({'@type':'LocationFeatureSpecification',name:n,value:true}))})}]});
}

// ---- Front page of each coast ----
const chips=c=>{const A=c.A,near=A.regions.filter(r=>!A.far.includes(r)),name=r=>(A.labels||{})[r]||r;
  const list=[['All',A.all||(near.length===1?near[0]:'All')],...(near.length>1?near.map(r=>[r,name(r)]):[])];
  if(c.poolCount>1)list.push(['Tidal pools','Tidal pools']);
  if(c.BEACHES.some(b=>b.q))list.push(['Secret spots','Secret spots']);
  A.far.forEach(r=>list.push([r,name(r)]));
  return `<div class="chips" id="chips" role="group" aria-label="Which beaches">${list.map(([r,t],i)=>`<button type="button" aria-pressed="${!i}" data-r="${r}">${t}</button>`).join('')}</div>`};
const directory=c=>`<details class="dir"><summary>All ${c.beachCount} beaches${c.poolCount>1?` and ${c.poolCount} tidal pools`:c.poolCount?' and a tidal pool':''}</summary>${Object.entries(c.hubs).map(([r,[slug,n]])=>`<h3><a href="/${slug}">${esc(n)}</a></h3><ul>${c.BEACHES.filter(b=>b.r===r).sort((p,q)=>p.name.localeCompare(q.name)).map(b=>`<li>${c.link(b)}</li>`).join('')}</ul>`).join('')}</details>`;
const front=(c,h1,cards)=>`
<div class="pre">
<section class="pick"><h1>${h1} <span id="day">today</span></h1>
${live('days',{},'<div class="days"></div>')}
<div class="time"><label for="hour"><span>Time</span><b id="hourOut">&nbsp;</b></label><input id="hour" type="range" min="8" max="18" step="1" value="13"><div class="ticks"><span>8am</span><span>1pm</span><span>6pm</span></div></div></section>
${live('wind',{},'<div><b>Loading the forecast…</b><small>&nbsp;</small></div>',' wind')}
</div>
<div class="post">
<div class="legend"><span><i style="background:var(--g)"></i>Calm</span><span><i style="background:var(--a)"></i>Breezy</span><span><i style="background:var(--r)"></i>Windy</span><span><i style="background:var(--w)"></i>Rain</span><span><i style="background:#fff;border:2px solid #1f6fa8;border-radius:3px"></i>Tidal pool</span></div>${c.id==='cape'?'\n'+live('good',{},'<h2>Is today a good beach day in Cape Town?</h2><p>Loading the forecast…</p>',' card'):''}
<button type="button" class="abar" data-al=""><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Get beach alerts</b><small>An email the evening before your beach looks calm and dry</small></span></button>
${chips(c)}
${live('list',{},wait,' list')}
${cards.map(([h,t])=>`<section class="card"><h2>${h}</h2>${t}</section>`).join('\n')}
${directory(c)}
${c.footer}
</div>`;
const teases=c=>`<ul class="plain">${c.guides.filter(g=>g.tease).map(g=>`<li><a href="/${g.slug}"><b>${esc(g.nav)}</b></a><br>${esc(g.tease)}</li>`).join('')}</ul>`;

// ---- What the guide pages can use ----
const kit=c=>({A:c.A,BD:c.BD,BEACHES:c.BEACHES,EVERY,FACTS,GATES,climate,calm,av,SUMMER,ALL,DAY,pc,often,cell,ranking:c.ranking,rankOf:c.rankOf,seaOf,dip,level,pill,link:c.link,links:c.links,list3,esc,full,get:any,any,anySea:(id,m)=>Math.round(seaOf(any(id),m)),table,live,wait,shade,MON,MONTH,months,ext,CITY,GUARDS,DOGS,COAST,hubs:c.hubs,wind:c.wind,nearest,dist,beachCount:c.beachCount,poolCount:c.poolCount,stop,poolTips,
  season:(r,B)=>season(c,r,B),compare:B=>compare(c,B),seaCard:B=>seaCard(c,B)});
// Which wind blows when, and the best time of day and year, for one stretch of coast
function season(c,r,B){
  const w=c.wind[r],on=c.hubs[r][2],W=c.W.winds,share=(s,ms)=>Math.round(ms.reduce((a,m)=>a+w.m[m][s],0)/ms.length),s=[0,1].map(i=>share(i,SUMMER));
  const by=ALL.map(m=>[m,av(B,[m],DAY)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),strong=Math.round(SUMMER.reduce((a,m)=>a+w.m[m][6],0)/3);
  const an=t=>(/^[aeiou]/.test(t)?'an ':'a ')+t,first=s[0]>=s[1]?0:1,big=cap(an(W[first].n)),other=an(W[1-first].n),sp=w.mean;
  const heat=v=>`style="background:rgba(14,110,120,${(.06+v/100*.5).toFixed(2)})"`,warm=v=>`style="background:rgba(255,138,120,${(.05+Math.max(0,v-6)/22*.75).toFixed(2)})"`,blue=v=>`style="background:rgba(183,205,230,${(.15+v/25*.85).toFixed(2)})"`;
  const row=(n,i,f)=>`<tr><th scope="row">${n}</th>${ALL.map(m=>`<td ${f(w.m[m][i])}>${w.m[m][i]}</td>`).join('')}</tr>`;
  const nm=o=>cap(o.n.replace(/ or .*/,''));
  return [['When is the best time to go?',`<p>In the morning. In summer (December to February) the beaches ${esc(on)} were calm and dry ${often(av(B,SUMMER,[0]))} between 8am and 11am, and ${often(av(B,SUMMER,[2]))} between 2pm and 6pm. Over the year, ${months(by.slice(0,2))} are the calmest months, and ${months(by.slice(-2))} the windiest.</p>`],
   ['Which wind blows when?',`<p>${big} blows for about ${s[first]}% of summer daytime hours, and ${other} for about ${s[1-first]}%. They average ${sp[first]===sp[1-first]?`about ${sp[first]} km/h`:`about ${sp[first]} and ${sp[1-first]} km/h`} before any shelter, and on about ${strong}% of summer days the wind averaged 25 km/h or more.</p><div class="scroll"><table class="grid mo"><caption>% of daytime hours with each wind, the average wind speed, and % of hours with rain</caption><thead><tr><th scope="col">Month</th>${MON.map((m,i)=>`<th scope="col"><abbr title="${MONTH[i]}" style="text-decoration:none">${m[0]}</abbr></th>`).join('')}</tr></thead><tbody>${row(nm(W[0]),0,heat)}${row(nm(W[1]),1,heat)}${row(nm(W[2]),2,heat)}${row('km/h, 9am',3,warm)}${row('km/h, 3pm',4,warm)}${row('Rain',5,blue)}</tbody></table></div><p class="fine" style="margin-top:10px">Modelled wind and rain from Open-Meteo for December 2023 to November 2026, 8am to 6pm.</p>`]];
}
// The stretches of one coast next to each other, for people who haven't decided where to go
function regions(c){
  const W=c.wind,row=r=>{const B=c.BEACHES.filter(b=>b.r===r),open=B.filter(b=>!b.still&&b.t!=='pool'),am=av(B,SUMMER,[0]),pm=av(B,SUMMER,[2]),feb=Math.round(open.reduce((a,b)=>a+seaOf(b,1),0)/open.length),windy=Math.round(SUMMER.reduce((a,m)=>a+W[r].m[m][6],0)/3);
    return `<tr><th scope="row"><a href="/${c.hubs[r][0]}">${esc(c.hubs[r][1])}</a></th><td ${shade(am)}>${cell(am)}</td><td ${shade(pm)}>${cell(pm)}</td><td style="background:rgba(255,138,120,${(.05+windy/30*.8).toFixed(2)})">${windy}</td><td style="background:#CBEFF2;color:#0f4f75">${feb}°</td></tr>`};
  return [['Which part of the coast is calmest?',`<div class="scroll"><table class="grid cmp"><caption>December to February: % of mornings (8am to 11am) and afternoons (2pm to 6pm) that were calm and dry, % of days with strong wind, and the average sea temperature in February</caption><thead><tr><th scope="col">Area</th><th scope="col">Calm morn&shy;ings</th><th scope="col">Calm after&shy;noons</th><th scope="col">Windy days</th><th scope="col">Sea</th></tr></thead><tbody>${c.A.regions.map(row).join('')}</tbody></table></div><p class="fine" style="margin-top:10px">Averages over all the beaches in each area, from three years of modelled wind. A windy day is one that averaged 25 km/h or more between 10am and 6pm, before any shelter.</p>`]];
}
// Every beach on a stretch of coast: how much shelter it has from each of the two main winds, and how often it was calm
const word=f=>f<=.45?'Good':f<=.7?'Some':f<=.85?'Little':'None';
function compare(c,B){
  const W=c.W.winds,sh=f=>{const l=level(f<=.45?.4:f);return `<td style="background:${l[1]};color:${l[2]}">${word(f)}</td>`},nm=o=>cap(o.s),p=v=>`<td ${shade(v)}>${cell(v)}</td>`;
  return [['How the beaches compare',`<div class="scroll"><table class="grid cmp"><caption>How much shelter each one has from the two main winds, and the % of summer mornings (8am to 11am) and afternoons (2pm to 6pm) that were calm and dry</caption><thead><tr><th scope="col">Beach</th><th scope="col">${nm(W[0])}</th><th scope="col">${nm(W[1])}</th><th scope="col">Morn&shy;ing</th><th scope="col">After&shy;noon</th></tr></thead><tbody>${B.map(b=>`<tr><th scope="row">${c.link(b,c.bare(b))}</th>${sh(b.f[0])}${sh(b.f[1])}${p(calm(b,SUMMER,[0]))}${p(calm(b,SUMMER,[2]))}</tr>`).join('')}</tbody></table></div><p class="fine" style="margin-top:10px">Calmest in summer first. These are estimates from three years of modelled wind and our own shelter ratings. <a href="/how-it-works">How we work it out</a>.</p>`]];
}
function seaCard(c,B){
  const open=B.filter(b=>!b.still&&b.t!=='pool'),rng=m=>{const v=open.map(b=>seaOf(b,m)),a=Math.round(Math.min(...v)),z=Math.round(Math.max(...v));return a===z?`about ${a}°C`:`${a} to ${z}°C`};
  return [['How warm is the sea?',`<p>It averages ${rng(1)} in February and ${rng(7)} in August. See <a href="${c.W.water}">today’s sea temperature and the monthly averages</a>.</p>`]];
}

// ---- The front pages ----
page(C.cape,'index',{title:'Cape Town beach weather & wind today: which beach is best?',cls:'is-home',
  desc:`Which Cape Town beaches are out of the wind right now? Beach weather hour by hour: wind, sea temperature, waves and tides for ${C.cape.beachCount} beaches and ${C.cape.poolCount} tidal pools.`,
  view:front(C.cape,'Best Cape Town beaches',[['Find the right beach for the wind',`<p>Cape Town’s mountains split the wind, so Clifton can be calm while Blouberg, half an hour away, is full of kites. beachday takes the hourly weather forecast, works out how sheltered each beach is from that wind and ranks them, so you can pick one before you pack the car.</p>${teases(C.cape)}`],
    ['Going somewhere else?',`<p>beachday also covers the ${HOMES.slice(1).map(([a,n,h])=>`<a href="${h}" data-x="${a}">${esc(n)}</a>`).join(', ').replace(/, ([^,]*)$/,' and $1')} coasts. <a href="/south-africa-beaches">Find any beach in South Africa</a>.</p>`]]),
  ld:[{'@type':'WebSite','@id':SITE+'/#site',name:'beachday',alternateName:['beachday.co.za','beachday Cape Town'],url:SITE+'/',description:'Which South African beaches are out of the wind, hour by hour.',inLanguage:'en-ZA',publisher:{'@id':SITE+'/#org'}},
    {'@type':'Organization','@id':SITE+'/#org',name:'beachday',url:SITE+'/',logo:SITE+'/icon-512.png',email:'hello@beachday.co.za',areaServed:'South Africa'}]});
for(const c of Object.values(C))if(c.id!=='cape'){
  const F=c.W.front,k=kit(c),r=F.region,B=r&&c.BEACHES.filter(b=>b.r===r).sort((a,b)=>c.rankOf(a)-c.rankOf(b));
  const [h,t]=F.find(k);
  page(c,c.home.slice(1),{title:F.title,desc:F.desc(k),cls:'is-home',
    view:front(c,F.h1,[[h,t],[`More about ${c.id==='durban'?'the coast':'this coast'}`,teases(c)],...regions(c),...(F.more?F.more(k):[]),...(r?[...season(c,r,B),...compare(c,B),...seaCard(c,B)]:[])]),
    ld:[trail([['Beaches in South Africa','/south-africa-beaches'],[c.crumb,c.home]]),{'@type':'ItemList',name:c.crumb,numberOfItems:c.BEACHES.length,itemListElement:c.BEACHES.map((b,i)=>({'@type':'ListItem',position:i+1,name:full(b),url:SITE+'/'+b.id}))}]});
}

// ---- Guides ----
for(const c of Object.values(C)){const k=kit(c);for(const g of c.guides){
  const p=g.make(k),ids=p.ids||null;
  page(c,g.slug,{title:g.title,desc:p.desc||g.desc,cls:p.map===false?'is-text':'is-guide',where:g.where||(c.A.far.includes(g.region)?g.region:null),view:`
<div class="pre guide">
${crumbs([[c.crumb,c.home],[g.nav]])}
<h1>${esc(g.h1)}</h1><p class="lead">${p.lead}</p>
${p.live||''}
</div>
<div class="post guide">
${p.body.map(([h,t])=>`<section class="card">${h?`<h2>${h}</h2>`:''}${t}</section>`).join('\n')}
${c.footer}
</div>`,
    ld:[trail([[c.crumb,c.home],[g.nav,'/'+g.slug]]),...(ids?[{'@type':'ItemList',name:g.h1,numberOfItems:ids.length,itemListElement:ids.map((id,i)=>({'@type':'ListItem',position:i+1,name:full(any(id)),url:SITE+'/'+id}))}]:[]),...(p.ld||[])]});
}}

// ---- The whole country ----
{const link=linker(''),footer=C.cape.footer,k={...kit(C.cape),link,links:a=>list3(a.map(b=>link(b,b.name.replace(/, .*/,'')))),MAP,footer};
for(const g of COUNTRY){
  const p=g.make?g.make(k):{},text=v=>typeof v==='function'?v(k):v;
  page(null,g.slug,{title:g.title,desc:text(g.desc),cls:g.cls,where:g.where,view:g.view?g.view(k):`
<div class="pre guide">
${crumbs([['Beaches in South Africa','/south-africa-beaches'],[g.nav]])}
<h1>${esc(g.h1)}</h1><p class="lead">${p.lead}</p>
</div>
<div class="post guide">
${p.body.map(([h,t])=>`<section class="card"><h2>${h}</h2>${t}</section>`).join('\n')}
${footer}
</div>`,ld:[trail(g.view?[[g.nav,'/'+g.slug]]:[['Beaches in South Africa','/south-africa-beaches'],[g.nav,'/'+g.slug]])]});
}}

// ---- Files for search engines and Cloudflare ----
made.push(['/privacy',['',seen['/privacy']?seen['/privacy'][1]:today]]);
const first=['/',...COUNTRY.map(g=>'/'+g.slug),...Object.values(C).flatMap(c=>[c.home,...c.guides.map(g=>'/'+g.slug)])],all=[...made].sort((x,y)=>(first.indexOf(x[0])+1||999)-(first.indexOf(y[0])+1||999));
if(new Set(all.map(x=>x[0])).size!==all.length)throw new Error('Two pages have the same address');
out['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+all.map(([p,[,d]])=>`<url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')+'\n</urlset>\n';
out['tools/lastmod.json']='{\n'+all.map(([p,v])=>JSON.stringify(p)+':'+JSON.stringify(v)).join(',\n')+'\n}\n';
return out;
}
