// Builds every page of beachday.co.za. No files are read or written here: tools/pages.mjs does that.
// It gets the beaches (BD), the live parts (BDUI), what we know about each beach (FACTS) and three years of wind (climate),
// and returns {file name: contents}.
export function build({BD,BDUI,FACTS,GATES,GUIDES,climate,css,js,seen={},today}){
const SITE='https://beachday.co.za',{BEACHES}=BD,{esc,full,km,list3,byId}=BDUI,out={},made=[];
const beachCount=BEACHES.filter(b=>b.t!=='pool').length,poolCount=BEACHES.length-beachCount;
const get=id=>BEACHES[byId.get(id)];
// A short fingerprint, so browsers fetch the code and styles again only when they change
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
const ver=hash(js),style=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'').replace(/;}/g,'}');
out['a/site.js']=js;

// ---- Three years of wind: how often a beach was calm and dry ----
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
const nums=s=>{const a=s.split(',').map(Number);while(a.length<27)a.push(0);return a};
const HIST=climate.w.map(w=>w.H.map(m=>m.map(k=>k.map(nums))));
const ALL=[0,1,2,3,4,5,6,7,8,9,10,11],SUMMER=[11,0,1],DAY=[0,1,2];
// Hours when the wind on the beach stayed under 14 km/h, with no gusts of 60 km/h or more and no rain. Parts of the day: 0 is 8am to 11am, 1 is 11am to 2pm, 2 is 2pm to 6pm
const memo=new Map();
function calm(b,months=ALL,parts=DAY){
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
const ranking=BEACHES.map(b=>({b,v:calm(b,SUMMER)})).sort((x,y)=>y.v-x.v||full(x.b).localeCompare(full(y.b)));
ranking.forEach((r,i)=>{r.n=i&&Math.abs(ranking[i-1].v-r.v)<1e-9?ranking[i-1].n:i+1});
const rankOf=b=>ranking.find(r=>r.b===b).n;
const seaOf=(b,m)=>climate.s[b.c[1]].T[m][0]/10;
// The coldest tenth of summer days, x10
const dip=b=>Math.min(...[10,11,0,1].map(m=>climate.s[b.c[1]].T[m][1]));

// ---- Words ----
const COAST={Atlantic:['atlantic-seaboard-beaches','Atlantic Seaboard','on the Atlantic Seaboard'],'False Bay':['false-bay-beaches','False Bay','on False Bay'],'Table Bay':['blouberg-beaches','Blouberg and Table Bay','on the Blouberg coast'],'West Coast':['west-coast-beaches','West Coast','on the West Coast'],Overberg:['hermanus-beaches','Hermanus and Overberg','on the Overberg coast']};
const level=f=>f<=.4?['Well sheltered','#7DD8C0','#0b4a3d']:f<=.7?['Partly sheltered','#CDEFE4','#0b4a3d']:f<=.85?['Quite exposed','#FFE3A3','#4a3300']:['Exposed','#FFC2B8','#5c140b'];
const pill=f=>{const l=level(f);return `<span class="lv" style="background:${l[1]};color:${l[2]}">${l[0]}</span>`};
const stop=s=>s+(/[.!?]$/.test(s)?'':'.');
const link=(b,t)=>`<a href="/${b.id}">${esc(t||b.name)}</a>`;
// In a sentence, leave out the suburb after the comma, unless two places have the same name
const bare=b=>{const [n,s]=b.name.split(', ');return !s?n:BEACHES.some(o=>o!==b&&o.name.split(', ')[0]===n)?`${n} (${s})`:n};
const links=a=>list3(a.map(b=>link(b,bare(b))));
const dist=d=>d<1?'under 1 km':Math.round(d)+' km';
const nearest=(b,keep,n)=>BEACHES.filter(o=>o!==b&&keep(o)).map(o=>[o,km(b,o)]).sort((x,y)=>x[1]-y[1]).slice(0,n);
const guard=o=>FACTS[o.id].l===1;
const months=a=>list3([...a].sort((x,y)=>x-y).map(m=>MONTH[m]));
const CITY='https://www.capetown.gov.za/explore-and-enjoy/see-all-city-facilities/our-recreational-facilities/',GUARDS='https://www.capetown.gov.za/media/vytdprnm/ctbeaches_lifeguard_duty_schedule.pdf',DOGS='https://www.capetown.gov.za/media/yzcj40m4/dogs_and_-horses_on-ctbeaches.pdf';
const ext=(u,t)=>`<a href="${u}" rel="noopener">${t}</a>`;

// ---- The page around everything ----
const footer=`<footer><nav class="more" aria-label="Guides">${GUIDES.map(g=>`<a href="/${g.slug}">${esc(g.nav)}</a>`).join(' · ')}</nav>
<p>Ratings combine the forecast wind with how sheltered each beach is from that wind. They are estimates: always check conditions, lifeguard and ${ext('https://sharkspotters.org.za/','Shark Spotters')} flags on the beach. In an emergency call 112 from any cell phone, or the NSRI on 087 094 9774.</p>
<p>Weather data by ${ext('https://open-meteo.com/','Open-Meteo.com')} (CC BY 4.0). Map by ${ext('https://openfreemap.org/','OpenFreeMap')}, © ${ext('https://openmaptiles.org/','OpenMapTiles')}, data from ${ext('https://www.openstreetmap.org/copyright','OpenStreetMap')}. <a href="/privacy">Privacy</a></p></footer>`;
const live=(k,o,inside,cls='')=>`<div class="live${cls}" data-k="${k}"${Object.entries(o).map(([a,v])=>v?` data-${a}="${esc(v)}"`:'').join('')}><!--live-->${inside}<!--/live--></div>`;
const wait='<div class="msg">Loading the forecast…</div>';
function page(file,{title,desc,cls,view,ld}){
  const path=file==='index'?'/':'/'+file,t=esc(title),d=esc(desc);
  out[file+'.html']=`<!doctype html>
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
<script src="/a/site.js?v=${ver}" defer></script>
</head>
<body class="${cls}">
<div class="app"><div class="col">
<header class="top"><a href="/" id="home" aria-label="beachday: back to the start"><img src="/icon.svg" width="32" height="32" alt="">beachday</a><span class="tag">Cape Town</span></header>
<main id="view">${view}</main>
</div><div id="map" role="region" aria-label="Map of Cape Town beaches"></div></div>
</body>
</html>
`;
  // The date a page's own words last changed, for the sitemap
  const h=hash(title+desc+view.replace(footer,''));made.push([path,seen[path]&&seen[path][0]===h?seen[path]:[h,today]]);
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
for(const b of BEACHES){
  const x=FACTS[b.id],nm=full(b),plain=nm.replace(/,.*/,''),run=(/tidal pool$/.test(plain)?'the ':'')+plain,Run=run.charAt(0).toUpperCase()+run.slice(1),short=(/tidal pool$/.test(b.name.replace(/,.*/,''))?'the ':'')+b.name.replace(/,.*/,''),kind=b.t==='pool'?'tidal pool':'beach',[hub,coast,on]=COAST[b.r],f=b.f;
  const am=calm(b,SUMMER,[0]),pm=calm(b,SUMMER,[2]),order=[...ALL].sort((p,q)=>calm(b,[q])-calm(b,[p])),rank=rankOf(b);
  const warm=[...ALL].sort((p,q)=>seaOf(b,q)-seaOf(b,p));
  const wind=b.r==='West Coast'?'the strong summer wind':'Cape Town’s summer wind';
  const yes=f[0]<=.4?`Yes. ${esc(Run)} is well sheltered from the <a href="/south-easter">south-easter</a>, ${wind}.`
    :f[0]<=.7?`Partly. ${esc(Run)} gets some protection from the <a href="/south-easter">south-easter</a>, ${wind}, but not all of it.`
    :`Not from the <a href="/south-easter">south-easter</a>, ${wind}.`+(f[2]<=.45?' It’s calmer in a north-wester, which mostly blows in winter.':Math.min(...f)>=.7?' It’s open to the wind from most sides, so pick a still day.':'');
  const when=`In summer (December to February), ${esc(run)} was calm and dry ${often(am)} in the morning, from 8am to 11am`+(pm<.03?', and almost never in the afternoon, from 2pm to 6pm.':am-pm>=.1?`, but only ${pc(Math.max(pm,.05))}% of the time in the afternoon, from 2pm to 6pm.`:`, and ${often(pm)} in the afternoon, from 2pm to 6pm.`)+
    ` Over the whole year, ${months(order.slice(0,2))} are its calmest months.`+(rank<=10?` It’s one of the ten <a href="/calmest-beaches">calmest beaches and pools</a> we cover in summer.`:rank<=25?` It’s in the top 25 of our <a href="/calmest-beaches">calmest beaches and pools</a> in summer.`:rank>BEACHES.length-25?` In summer it’s among the windier places on our <a href="/calmest-beaches">list of ${BEACHES.length}</a>.`:'');
  const sea=b.still?'We don’t show waves or <a href="/water-temperature">sea temperature</a> here, because the sea forecast only covers open water.':`The <a href="/water-temperature">sea here</a> is warmest in ${MONTH[warm[0]]}, at about ${Math.round(seaOf(b,warm[0]))}°C, and coldest in ${MONTH[warm[11]]}, at about ${Math.round(seaOf(b,warm[11]))}°C.`+(b.r==='Atlantic'&&dip(b)<130?` The south-easter brings up cold water, so on some summer days it drops to ${Math.round(dip(b)/10)}°C or less.`:'');
  const facts=[];
  if(x.l===1)facts.push('<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> 10am to 6pm on the City’s 2026/27 schedule. Swim between the flags.');
  if(x.l===2)facts.push('<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> patrols from 10am to 6pm on the City’s 2026/27 schedule, but there’s no marked swimming area.');
  if(x.l===0){const [o,d]=nearest(b,guard,1)[0];facts.push(`<b><a href="/beaches-with-lifeguards">Lifeguards</a>:</b> none on the City’s 2026/27 schedule. The nearest are at ${link(o,bare(o))}, ${dist(d)} away.`)}
  if(x.lg)facts.push(`<b>Lifeguards:</b> ${esc(x.lg.charAt(0).toLowerCase()+x.lg.slice(1))}`);
  if(x.b)facts.push(`<b><a href="/blue-flag-beaches">Blue Flag</a>:</b> ${x.b===1?'yes, for the 2026/27 season.':'a pilot site for 2026/27, working towards full status.'}`);
  if(x.p)facts.push(`<b>Facilities:</b> ${list3([...x.p].map(c=>FAC[c]))}.`);
  if(x.d)facts.push(`<b><a href="/dog-friendly-beaches">Dogs</a>:</b> ${esc(x.d)}`);
  const gate=GATES[x.g],sp=gate&&'https://www.sanparks.org/parks/'+gate.at+'/';
  if(gate)facts.push(`<b>Entrance fee:</b> it’s inside ${esc(x.fee)}, which charges ${gate.pay}. Visitors from abroad pay more.`,`<b>Gates:</b> open ${gate.open}`);
  else if(x.fee)facts.push(`<b>Entrance fee:</b> yes, it’s inside ${x.fee==='CapeNature'?'a CapeNature reserve':esc(x.fee)}.`);
  const src=x.s?`<p class="fine">Facilities, dog rules and lifeguard hours come from the City of Cape Town: ${ext(CITY+x.s+'/','its page on this '+kind)} and ${ext(GUARDS,'lifeguard schedule')}, checked in December 2026. Rules can change, so look at the signs when you get there.</p>`:gate?`<p class="fine">These are ${ext(sp+'rates-entry-fees','SANParks’ fees')} until 31 October 2027 and its ${ext(sp+'travel/entrance-gates','gate times')}, checked in December 2026. They can change, so check before you leave.</p>`:'';
  const better=nearest(b,o=>o.f[0]<=Math.min(.45,f[0]-.1)&&(o.t||'')===(b.t||'')&&km(b,o)<=30,4);
  const back=better.length?`<p>In a south-easter, try ${list3(better.map(([o,d])=>link(o,bare(o))+' ('+dist(d)+')'))}.</p>`:f[0]<=.45?`<p>${esc(Run)} is as sheltered from the south-easter as anywhere nearby.</p>`:'<p>Nowhere nearby is much better sheltered from the south-easter, so go early or wait for a calmer day.</p>';
  const view=`
<div class="pre">
${live('beach',{id:b.id},`<div class="hd" style="background:#fff"><a class="back" href="/">Map</a><h1>${esc(nm)} <small>weather today</small></h1><p>Loading the forecast…</p></div>`,' wait')}
<div class="btns"><a class="p" href="https://www.google.com/maps/dir/?api=1&amp;destination=${b.lat},${b.lon}" target="_blank" rel="noopener">Directions</a><button type="button" class="s" data-share>Share</button><button type="button" class="al" data-al="${b.id}">Alert me about this ${kind==='beach'?'beach':'pool'}</button></div>
</div>
<div class="post">
<section class="card"><h2>If it’s windy at ${esc(short)}</h2>${live('instead',{id:b.id},back)}</section>
<section class="card"><h2>About ${esc(nm)}</h2><p>${esc(x.i)}</p>${facts.length?`<ul class="plain">${facts.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}${src}</section>
<section class="card"><h2>Is ${esc(run)} sheltered from the wind?</h2><p>${yes}</p><ul class="plain">${['South-easter','South-westerly or sea breeze','North-wester'].map((w,i)=>`<li><b>${w}</b> ${pill(f[i])}${b.why[i]===level(f[i])[0]?'':'<br>'+esc(stop(b.why[i]))}</li>`).join('')}</ul><p class="fine">Know this ${kind==='beach'?'beach':'pool'} better than we do? <a href="/how-it-works" data-mail="${esc(plain)}">Tell us</a> and we’ll fix it.</p></section>
<section class="card"><h2>When is ${esc(short)} calm?</h2><p>${when}</p><p>${sea}</p><div class="scroll">${byMonth(b)}</div><p class="fine">Estimates for December 2023 to November 2026, from modelled wind and sea data adjusted for the shelter at this ${kind}. <a href="/how-it-works">How we work it out</a>.</p></section>
<section class="card"><h2>Near ${esc(short)}</h2><ul class="plain near">${nearest(b,()=>true,8).map(([o,d])=>`<li>${link(o)} <span>${dist(d)}</span></li>`).join('')}</ul><p class="fine">Distances are in a straight line, so the drive can be longer.</p><p><a href="/">All beaches</a> › <a href="/${hub}">${coast}</a></p></section>
${footer}
</div>`;
  const lv=level(f[0])[0].toLowerCase(),title=(b.t==='pool'?['wind, waves & low tide','wind & low tide']:b.still?['wind & low tide','wind']:['wind & sea temperature','wind & low tide']).map(t=>`${nm} weather today: ${t}`).filter((t,i,a)=>t.length<=62||i===a.length-1)[0];
  page(b.id,{title:title.length>50?title:title+' | beachday',cls:'is-beach',view,
    desc:`Is ${nm} windy today? ${gate?`Weather hour by hour, with ${b.still?'low tide':'waves, low tide'}, gate times and entrance fees.`:`Weather hour by hour: wind, rain${b.still?'':', sea temperature, waves'} and low tide.`} ${lv==='exposed'||lv==='quite exposed'?'It’s '+lv+' in':'It’s '+lv+' from'} a south-easter and calmest in ${months(order.slice(0,2))}.`,
    ld:[trail([['Cape Town beaches','/'],[coast,'/'+hub],[nm,'/'+b.id]]),
      {'@type':b.t==='pool'?['PublicSwimmingPool','TouristAttraction']:['Beach','TouristAttraction'],'@id':SITE+'/'+b.id+'#place',name:nm,...(b.name!==nm&&{alternateName:b.name}),url:SITE+'/'+b.id,description:x.i,geo:{'@type':'GeoCoordinates',latitude:b.lat,longitude:b.lon},address:{'@type':'PostalAddress',addressLocality:x.a,addressRegion:'Western Cape',addressCountry:'ZA'},
        ...(x.fee?{isAccessibleForFree:false}:x.l!=null&&b.id!=='millers-point-pool'&&{isAccessibleForFree:true}),
        ...((x.p||x.l===1)&&{amenityFeature:[...(x.p||'')].map(c=>FAC[c]).concat(x.l===1?['lifeguards']:[]).map(n=>({'@type':'LocationFeatureSpecification',name:n,value:true}))})}]});
}

// ---- Home ----
const directory=`<details class="dir"><summary>All ${beachCount} beaches and ${poolCount} tidal pools</summary>${Object.entries(COAST).map(([r,[slug,n]])=>`<h3><a href="/${slug}">${n}</a></h3><ul>${BEACHES.filter(b=>b.r===r).sort((p,q)=>p.name.localeCompare(q.name)).map(b=>`<li>${link(b)}</li>`).join('')}</ul>`).join('')}</details>`;
page('index',{title:'Cape Town beach weather & wind today: which beach is best?',cls:'is-home',
  desc:`Which Cape Town beaches are out of the wind right now? Beach weather hour by hour: wind, sea temperature, waves and tides for ${beachCount} beaches and ${poolCount} tidal pools.`,
  view:`
<div class="pre">
<section class="pick"><h1>Best Cape Town beaches <span id="day">today</span></h1>
${live('days',{},'<div class="days"></div>')}
<div class="time"><label for="hour"><span>Time</span><b id="hourOut">&nbsp;</b></label><input id="hour" type="range" min="8" max="18" step="1" value="13"><div class="ticks"><span>8am</span><span>1pm</span><span>6pm</span></div></div></section>
${live('wind',{},'<div><b>Loading the forecast…</b><small>&nbsp;</small></div>',' wind')}
</div>
<div class="post">
<div class="legend"><span><i style="background:var(--g)"></i>Calm</span><span><i style="background:var(--a)"></i>Breezy</span><span><i style="background:var(--r)"></i>Windy</span><span><i style="background:var(--w)"></i>Rain</span><span><i style="background:#fff;border:2px solid #1f6fa8;border-radius:3px"></i>Tidal pool</span></div>
<button type="button" class="abar" data-al=""><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Get beach alerts</b><small>An email the evening before your beach looks calm and dry</small></span></button>
<div class="chips" id="chips" role="group" aria-label="Coast">${['All','Atlantic','False Bay','Table Bay','West Coast','Overberg','Tidal pools'].map((r,i)=>`<button type="button" aria-pressed="${!i}" data-r="${r}">${r}</button>`).join('')}</div>
${live('list',{},wait,' list')}
<section class="card"><h2>Find the right beach for the wind</h2><p>Cape Town’s mountains split the wind, so Clifton can be calm while Blouberg, half an hour away, is full of kites. beachday takes the hourly weather forecast, works out how sheltered each beach is from that wind and ranks them, so you can pick one before you pack the car.</p><ul class="plain">${GUIDES.filter(g=>g.tease).map(g=>`<li><a href="/${g.slug}"><b>${esc(g.nav)}</b></a><br>${esc(g.tease)}</li>`).join('')}</ul></section>
${directory}
${footer}
</div>`,
  ld:[{'@type':'WebSite','@id':SITE+'/#site',name:'beachday',alternateName:['beachday.co.za','beachday Cape Town'],url:SITE+'/',description:'Which Cape Town beaches are out of the wind, hour by hour.',inLanguage:'en-ZA',publisher:{'@id':SITE+'/#org'}},
    {'@type':'Organization','@id':SITE+'/#org',name:'beachday',url:SITE+'/',logo:SITE+'/icon-512.png',email:'hello@beachday.co.za',areaServed:'Cape Town'}]});

// ---- Guides ----
const kit={BD,BEACHES,FACTS,GATES,climate,calm,SUMMER,ALL,DAY,pc,often,cell,ranking,rankOf,seaOf,dip,level,pill,link,links,list3,esc,full,get,table,live,wait,shade,MON,MONTH,months,ext,CITY,GUARDS,DOGS,COAST,nearest,dist,beachCount,poolCount,stop};
for(const g of GUIDES){
  const p=g.make(kit),ids=p.ids||null;
  page(g.slug,{title:g.title,desc:p.desc||g.desc,cls:p.map===false?'is-text':'is-guide',view:`
<div class="pre guide">
${crumbs([['Cape Town beaches','/'],[g.nav]])}
<h1>${esc(g.h1)}</h1><p class="lead">${p.lead}</p>
${p.live||''}
</div>
<div class="post guide">
${p.body.map(([h,t])=>`<section class="card">${h?`<h2>${h}</h2>`:''}${t}</section>`).join('\n')}
${footer}
</div>`,
    ld:[trail([['Cape Town beaches','/'],[g.nav,'/'+g.slug]]),...(ids?[{'@type':'ItemList',name:g.h1,numberOfItems:ids.length,itemListElement:ids.map((id,i)=>({'@type':'ListItem',position:i+1,name:full(get(id)),url:SITE+'/'+id}))}]:[]),...(p.ld||[])]});
}

// ---- Files for search engines and Cloudflare ----
made.push(['/privacy',['',seen['/privacy']?seen['/privacy'][1]:today]]);
const first=['/',...GUIDES.map(g=>'/'+g.slug)],all=[...made].sort((x,y)=>(first.indexOf(x[0])+1||999)-(first.indexOf(y[0])+1||999));
out['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+all.map(([p,[,d]])=>`<url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')+'\n</urlset>\n';
out['tools/lastmod.json']='{\n'+all.map(([p,v])=>JSON.stringify(p)+':'+JSON.stringify(v)).join(',\n')+'\n}\n';
return out;
}
