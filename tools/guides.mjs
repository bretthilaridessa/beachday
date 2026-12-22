// The guide pages. Used by tools/build.mjs. Each one has live conditions at the top and our own figures underneath.
// nav: short name for links. tease: one line for the home page. make(kit) returns {lead, live, body: [[heading, html]], ids}
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const calmCells=(k,b)=>[k.cell(k.calm(b,k.SUMMER,[0]))+'%',k.cell(k.calm(b,k.SUMMER,[2]))+'%'];
const liveList=(k,o)=>k.live('list',o,k.wait,' list');
const est='<p class="fine">Calm means under 14 km/h on the sand, with no strong gusts and no rain. These are estimates from three years of modelled wind (December 2023 to November 2026) and our shelter ratings. <a href="/how-it-works">How we work it out</a>.</p>';
const guardWord=x=>x.l===1?'10am to 6pm':x.l===2?'Patrol only':x.l===0?'None':'Not listed';

export const GUIDES=[
{slug:'sheltered-beaches',nav:'Sheltered beaches',tease:'Where to go when the south-easter blows, and which beaches to avoid.',
 title:'Wind-free beaches in Cape Town today, hour by hour | beachday',h1:'Cape Town beaches out of the wind today',
 desc:'Which Cape Town beaches are sheltered from the wind right now, and which ones stay calm in a south-easter, a north-wester or an afternoon sea breeze.',
 make(k){
  const best=[...k.BEACHES].filter(b=>b.f[0]<=.4).sort((a,b)=>k.rankOf(a)-k.rankOf(b)),part=k.BEACHES.filter(b=>b.f[0]>.4&&b.f[0]<=.6&&b.r!=='Overberg').sort((a,b)=>k.rankOf(a)-k.rankOf(b));
  const g=k.get,blou=k.calm(g('bloubergstrand'),k.SUMMER,[2]),cl=g('clifton-4th'),mz=g('muizenberg');
  return {ids:best.map(b=>b.id),lead:'In summer the wind usually decides which beach you can enjoy. These are the calmest ones right now, followed by the beaches that stay sheltered in each of Cape Town’s winds.',
   live:liveList(k,{n:'12'}),
   body:[
    ['Beaches sheltered from the south-easter',`<p>The <a href="/south-easter">south-easter</a> is Cape Town’s summer wind. It comes in over False Bay and is usually strongest in the afternoon. These ${best.length} beaches and tidal pools have a mountain or big boulders between them and the wind.</p>`+
      k.table('How often each one was calm and dry in summer (December to February)',['Beach','#8\u2060–\u206011am','#2\u2060–\u20606pm'],best.map(b=>[k.link(b)+`<br><small class="fine">${k.esc(k.stop(b.why[0]))}</small>`,...calmCells(k,b)]))+
      `<p style="margin-top:12px">Partly sheltered, and good on days when it isn’t blowing hard: ${k.links(part.slice(0,10))}.</p>`+est],
    ['Beaches to avoid in a south-easter',`<p>Blouberg, Table View, Milnerton, Strandfontein, Strand and Hout Bay take it almost head-on. At ${k.link(g('bloubergstrand'),'Blouberg')} the sand was ${blou<.03?'almost never calm':'calm '+k.often(blou)} on summer afternoons, which is exactly why kitesurfers love it. ${k.link(mz)} is the same story on the False Bay side: go early or go somewhere else.</p>`],
    ['When the sea breeze comes from the south-west',`<p>On hot, still days a sea breeze often starts around midday and blows onto the Atlantic beaches. The best shelter then is on the False Bay side, at ${k.links(k.BEACHES.filter(b=>b.f[1]<=.5&&b.t!=='pool'&&b.r==='False Bay'))}.</p>`],
    ['When the north-wester blows',`<p>This is the winter wind, and it often brings rain. The mountains shield the western shore of False Bay, so on dry days look at ${k.links(k.BEACHES.filter(b=>b.f[2]<=.35&&b.t!=='pool'))}. The Atlantic Seaboard faces straight into it.</p>`],
    ['Why one beach is calm while the next one howls',`<p>Cape Town’s mountains split the wind. Clifton sits right under Lion’s Head, so a south-easter that flattens umbrellas at ${k.link(mz)} can pass over the top of ${k.link(cl)}. In summer, Clifton 4th was calm and dry ${k.often(k.calm(cl,k.SUMMER))} in the daytime, against ${k.pc(k.calm(mz,k.SUMMER))}% at Muizenberg.</p><p>Shelter has its limits. In a gale the wind tumbles over the mountain and comes down in bursts, so when gusts reach 60 km/h we don’t call any beach calm.</p>`]
   ]};
 }},
{slug:'south-easter',nav:'Wind today',tease:'The forecast for the next four days, and how long the south-easter usually blows.',
 title:'Cape Town wind today: when will the south-easter stop?',h1:'Cape Town wind today',
 desc:'The wind forecast for Cape Town’s beaches for the next four days, when the south-easter should ease, and how long it usually blows according to three years of data.',
 make(k){
  const s=k.climate.spells.muizenberg,h=s.hist,long=Object.keys(h).filter(d=>+d>=3).reduce((a,d)=>a+h[d],0),top=s.longest[0],d=new Date(top[0]+'T00:00Z');
  const share=s.days.map(([a,b])=>a/b),bl=k.climate.w[0].M[0],mzJan=k.climate.w[5].M[0];
  return {map:false,lead:'When the south-easter starts, everyone in Cape Town asks the same question: when will it stop? Here’s the forecast, and what three years of data say about how long it usually lasts.',
   live:`<section class="card">${k.live('windy',{},k.wait)}</section>`,
   body:[
    ['How long does the south-easter blow?',`<p>It can feel endless, but most spells are short. Between December 2023 and November 2026 we counted ${s.n} spells of strong south-easter at Muizenberg in the windy months, November to March. Of those, ${h[1]} were over in a day, and only ${long} lasted three days or more. The longest blew for ${top[1]} days in a row, from ${d.getUTCDate()} ${k.MONTH[d.getUTCMonth()]} ${d.getUTCFullYear()}.</p>`+
      k.table('Strong south-easter spells, November to March, over three summers',['How long it lasted','#Spells'],Object.keys(h).map(n=>[n==='1'?'1 day':n+' days',h[n]]))+
      '<p class="fine" style="margin-top:10px">A strong south-easter day means an average of 25 km/h or more between 10am and 6pm, blowing from the south-east for at least six of those eight hours. This is modelled wind from Open-Meteo, which smooths out short gusts.</p>'],
    ['When is the windiest time of year?',`<p>November and December. A strong south-easter blew on about ${Math.round(sum([10,11],m=>share[m])/2*100)}% of days at Muizenberg in those two months, against ${Math.round(sum([4,5,6,7],m=>share[m])/4*100)}% from May to August. Winter has its own wind, the north-wester, which arrives with the rain.</p><div class="scroll"><table class="grid mo"><caption>% of days with a strong south-easter at Muizenberg</caption><thead><tr><th scope="col">Month</th>${k.MON.map((m,i)=>`<th scope="col"><abbr title="${k.MONTH[i]}" style="text-decoration:none">${m[0]}</abbr></th>`).join('')}</tr></thead><tbody><tr><th scope="row">Windy days</th>${share.map(v=>`<td style="background:rgba(255,138,120,${(.12+v*2.6).toFixed(2)})">${Math.round(v*100)}</td>`).join('')}</tr></tbody></table></div>`],
    ['What time of day is calmest?',`<p>Early. On an average January day the wind at Blouberg builds from ${Math.round(bl[2]/10)} km/h at 8am to ${Math.round(bl[10]/10)} km/h at 4pm. At Muizenberg it goes from ${Math.round(mzJan[2]/10)} to ${Math.round(mzJan[10]/10)} km/h. If you have children or an umbrella, be on the sand by nine and home for lunch.</p>`],
    ['Where to go when it blows',`<p>The mountain keeps the worst of it off ${k.links(['clifton-4th','glen-beach','llandudno','boulders','windmill-beach'].map(k.get))}. See all the <a href="/sheltered-beaches">sheltered beaches</a>, ranked for right now, or the <a href="/calmest-beaches">calmest beaches over three years</a>.</p>`],
    ['Why is it called the Cape Doctor?',`<p>Early settlers believed the wind blew away bad air and illness, so they called it the Cape Doctor. It also clears the haze over the city, brings the tablecloth of cloud that pours over Table Mountain, and pushes warm water away from the Atlantic beaches. That’s why <a href="/water-temperature">the sea at Clifton</a> can be colder in November than in July.</p>`]
   ]};
 }},
{slug:'calmest-beaches',nav:'Calmest beaches, ranked',tease:'Three years of wind data for every beach, by season and time of day.',
 title:'Cape Town’s calmest beaches, ranked by three years of wind',h1:'Cape Town’s calmest beaches, ranked',
 desc:'We counted how often every Cape Town beach was calm and dry over three years, by season and time of day. See which beaches are least windy in summer.',
 make(k){
  const R=k.ranking,row=r=>[`${r.n}. ${k.link(r.b)}`,...calmCells(k,r.b),k.cell(k.calm(r.b))+'%'],head=['Beach or pool','#Summer morning','#Summer afternoon','#All year'];
  const avg=(m,p)=>sum(k.BEACHES,b=>k.calm(b,m,p))/k.BEACHES.length,mon=k.ALL.map(m=>[m,avg([m],k.DAY)]).sort((a,b)=>b[1]-a[1]);
  const low=R.slice(-5).map(r=>r.b);
  return {map:false,ids:R.slice(0,25).map(r=>r.b.id),lead:`We took three years of hourly wind, worked out how much of it reaches the sand at each of ${k.BEACHES.length} beaches and tidal pools between Silwerstroomstrand and Pearly Beach, and counted how often it was calm and dry between 8am and 6pm.`,
   body:[
    ['',k.table('How often each one was calm and dry, ranked by the whole summer day (8am to 6pm, December to February). Morning is 8am to 11am, afternoon is 2pm to 6pm.',head,R.slice(0,25).map(row))+`<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center">Show the other ${R.length-25}</summary>${k.table('Places 26 to '+R.length,head,R.slice(25).map(row))}</details>`+est],
    ['What stands out',`<ul><li><b>Look for granite.</b> The beaches at the top of the list are tucked in behind boulders or under a mountain: ${k.links(['windmill-beach','boulders','clifton-4th','seaforth'].map(k.get))}.</li><li><b>Go in the morning.</b> Averaged over every beach, summer mornings were calm and dry ${k.pc(avg(k.SUMMER,[0]))}% of the time, and summer afternoons only ${k.pc(avg(k.SUMMER,[2]))}%.</li><li><b>The calm season isn’t summer.</b> ${k.months(mon.slice(0,2).map(x=>x[0]))} were the calmest months overall, and ${k.months(mon.slice(-2).map(x=>x[0]))} the windiest.</li><li><b>The wildest corner</b> is the south-western Peninsula: ${k.links(low)} were calm for less than 5% of summer hours.</li></ul>`],
    ['How we did it',`<p>The wind comes from Open-Meteo’s hourly weather model history, December 2023 to November 2026. For each beach we reduce it by how sheltered that beach is from that direction, which is our own estimate from the shape of the land and from local guides. We then count the hours that stayed under 14 km/h, with no gusts of 60 km/h or more and no rain.</p><p>It’s a model, not a wind meter on the sand, so read it as a guide to which beaches are calmer than others. <a href="/how-it-works">More about how beachday works</a>. You’re welcome to quote these figures with a link to this page, and if you know a beach better than we do, <a href="/how-it-works" data-mail="Calmest beaches">tell us</a>.</p>`]
   ]};
 }},
{slug:'tidal-pools',nav:'Tidal pools',tease:'Every pool from Sea Point to Gansbaai, with today’s wind, swell and low tide.',
 title:'Cape Town tidal pools: wind, waves and low tide today | beachday',h1:'Cape Town tidal pools today',
 desc:'21 tidal pools from Sea Point to Gansbaai: which are calm right now, which are sheltered from the south-easter, and when low tide is.',
 make(k){
  const P=k.BEACHES.filter(b=>b.t==='pool'),ids=[...P].sort((a,b)=>k.rankOf(a)-k.rankOf(b)).map(b=>b.id),g=k.get;
  const rows=r=>P.filter(b=>b.r===r).map(b=>[k.link(b,b.name.replace(/, .*/,'').replace(/ tidal pool/,''))+`<br><small class="fine">${k.esc(k.FACTS[b.id].a)}</small>`,k.pill(b.f[0]),guardWord(k.FACTS[b.id])]);
  return {ids,desc:`${P.length} tidal pools from Sea Point to Gansbaai: which are calm right now, which are sheltered from the south-easter, and when low tide is.`,
   lead:'A tidal pool is the easiest way to swim in the sea in Cape Town: no waves, no rip currents and room to do lengths. These are the calmest ones right now.',
   live:liveList(k,{ids:ids.join(' '),what:'tidal pools',n:'10'}),
   body:[
    ['All the tidal pools, by coast',['Atlantic','False Bay','Overberg'].map(r=>`<h3>${k.COAST[r][1]}</h3>`+k.table('',['Pool','South-easter','Lifeguards'],rows(r)).replace('<caption></caption>','')).join('')+`<p class="fine" style="margin-top:10px">Lifeguard hours are from the City of Cape Town’s ${k.ext(k.GUARDS,'2026/27 schedule')}, which doesn’t cover Cape Point or the Overberg.</p>`],
    ['Which tidal pools are out of the south-easter?',`<p>${k.link(g('maidens-cove'))} is the best sheltered, tucked under Lion’s Head next to Clifton. In Sea Point, Signal Hill takes the edge off at ${k.link(g('milton-pool'),'Milton')} and ${k.link(g('graaffs-pool'),'Graaff’s Pool')}. On the False Bay side, ${k.link(g('dalebrook-pool'),'Dalebrook')}, ${k.link(g('st-james-pool'),'St James')} and ${k.link(g('wooleys-pool'),'Woolley’s')} sit under a mountain that slows the wind, so they’re often calmer than Muizenberg next door.</p>`],
    ['When is the best time to swim in a tidal pool?',`<p>Go at low tide, or in the two hours either side of it. The pool is cut off from the sea then, so it’s flat and a little warmer. At high tide, or when the swell is big, waves break over the wall. Each pool’s page shows today’s low tide and warns you when the swell is over 1.5 metres.</p><p>For warmer water pick False Bay: at St James the sea averages ${Math.round(k.seaOf(g('st-james-pool'),1))}°C in February, against ${Math.round(k.seaOf(g('maidens-cove'),1))}°C at Maiden’s Cove.</p>`],
    ['How many tidal pools does Cape Town have?',`<p>The City of Cape Town lists about 20, from Silwerstroomstrand in the north to Spark’s Bay near Kogel Bay. The best known are ${k.links(['st-james-pool','dalebrook-pool','camps-bay-pool','milton-pool'].map(g))}. ${k.link(g('strandfontein-pool'),'Strandfontein')} is said to be the largest in the southern hemisphere. There are two more inside the Cape Point reserve, at ${k.link(g('buffels-bay-pool'),'Buffels Bay')} and ${k.link(g('bordjiesdrif-pool'),'Bordjiesdrif')}. Dogs aren’t allowed in or around the City’s tidal pools.</p>`]
   ]};
 }},
{slug:'water-temperature',nav:'Sea temperature',tease:'How cold the water is today on each stretch of coast, and month by month.',
 title:'Cape Town water temperature today, beach by beach | beachday',h1:'Cape Town sea temperature today',
 desc:'How warm is the sea in Cape Town today? Water temperature for Clifton, Camps Bay, Muizenberg, Fish Hoek, Boulders and more, with averages for every month.',
 make(k){
  const g=k.get,S=[['Blouberg','bloubergstrand'],['Clifton and Camps Bay','clifton-4th'],['Llandudno','llandudno'],['Kommetjie','inner-kom'],['Simon’s Town','boulders'],['Muizenberg','muizenberg'],['Strand','strand'],['Gordon’s Bay','bikini-beach'],['Hermanus','grotto']];
  const t=(id,m)=>Math.round(k.seaOf(g(id),m)),cl=k.climate.s[g('clifton-4th').c[1]].T;
  const tint=v=>v<14.5?'background:#CFDDF0;color:#17365c':v<16.5?'background:#CBEFF2;color:#0f4f75':v<18?'background:#DDF3EC;color:#0b4a3d':'background:#FDE3B8;color:#7a3a0c';
  const cold=k.ALL.reduce((a,m)=>cl[m][0]<cl[a][0]?m:a,0);
  return {map:false,lead:'Cape Town has two seas. The Atlantic side is cold all year, and can be at its coldest just as summer starts. False Bay, on the other side of the mountain, is several degrees warmer from November to March.',
   live:`<section class="card">${k.live('sea',{},k.wait)}</section>`,
   body:[
    ['Average sea temperature by month',`<div class="scroll"><table class="grid mo"><caption>Average daytime sea temperature, in °C</caption><thead><tr><th scope="col">Area</th>${k.MON.map((m,i)=>`<th scope="col"><abbr title="${k.MONTH[i]}" style="text-decoration:none">${m[0]}</abbr></th>`).join('')}</tr></thead><tbody>${S.map(([n,id])=>`<tr><th scope="row"><a href="/${id}">${n.replace(' and Camps Bay','')}</a></th>${k.ALL.map(m=>{const v=k.seaOf(g(id),m);return `<td style="${tint(v)}">${Math.round(v)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div><p class="fine" style="margin-top:10px">Averages for December 2023 to November 2026 from Open-Meteo’s sea temperature data, for the open water near each beach. Right at the shore it can be a degree or two different.</p>`],
    ['Where is the warmest water in Cape Town?',`<p>The northern shore of False Bay. In February the sea averages about ${t('muizenberg',1)}°C at ${k.link(g('muizenberg'))}, ${k.link(g('strandfontein'))}, ${k.link(g('strand'))} and ${k.link(g('gordons-bay-main'),'Gordon’s Bay')}. At ${k.link(g('clifton-4th'))} and ${k.link(g('camps-bay'))} it averages about ${t('clifton-4th',1)}°C. By August there’s hardly any difference: both sides sit at around ${t('muizenberg',7)}°C.</p>`],
    ['Why is the sea at Clifton so cold in summer?',`<p>Blame the <a href="/south-easter">south-easter</a>. It pushes the warm surface water away from the Atlantic shore, and cold water rises from below to take its place. A windy day or two is enough to do it. Clifton’s coldest month is ${k.MONTH[cold]}, not midwinter: the sea averages ${(cl[cold][0]/10).toFixed(0)}°C, and on the coldest summer days it’s ${Math.round(k.dip(g('clifton-4th'))/10)}°C or less.</p><p>So the best beach weather and the best water rarely come together on the Atlantic side. After a few still days it warms up again, and in March it averages ${t('clifton-4th',2)}°C.</p>`],
    ['How cold is too cold?',`<p>Below about 15°C the water takes your breath away, and most people only stay in for a few minutes without a wetsuit. Get in slowly, keep it short and don’t swim alone. <a href="/tidal-pools">Tidal pools</a> warm up a little more than the open sea on a sunny day, especially at low tide.</p>`]
   ]};
 }},
{slug:'blue-flag-beaches',nav:'Blue Flag beaches',tease:'The eight Cape Town beaches with Blue Flag status this summer, and today’s wind at each.',
 title:'Blue Flag beaches in Cape Town 2026/27, with today’s wind',h1:'Blue Flag beaches in Cape Town, 2026/27',
 desc:'The eight Cape Town beaches with Blue Flag status for summer 2026/27, the four pilot beaches, and which of them are calm today.',
 make(k){
  const F=k.FACTS,ct=b=>b.r!=='Overberg',B=k.BEACHES.filter(b=>F[b.id].b===1&&ct(b)),P=k.BEACHES.filter(b=>F[b.id].b===2),ids=[...B,...P].map(b=>b.id),g=k.get;
  const row=b=>[k.link(b),k.pill(b.f[0])];
  return {ids,lead:'Eight Cape Town beaches have Blue Flag status for the 2026/27 summer, and four more are pilot sites. This is how they look right now.',
   live:liveList(k,{ids:ids.join(' '),what:'Blue Flag beaches'}),
   body:[
    ['Cape Town’s Blue Flag beaches this summer',k.table('Full Blue Flag status for 2026/27',['Beach','In a south-easter'],B.map(row))+'<h3>Pilot beaches</h3><p>These are working towards full status:</p>'+k.table('',['Beach','In a south-easter'],P.map(row)).replace('<caption></caption>','')+`<p style="margin-top:12px">All twelve have <a href="/beaches-with-lifeguards">lifeguards</a> from 10am to 6pm on the City’s summer schedule.</p><p class="fine">In Hout Bay it’s the Chapman’s Peak end of the beach. Source: ${k.ext('https://www.bizcommunity.com/article/8-cape-town-beaches-secure-blue-flag-status-for-202627-292607a','the awards announced in Hermanus on 8 October 2026')}.</p>`],
    ['What does Blue Flag mean?','<p>Blue Flag is an international award for beaches that meet strict standards for water quality, safety, facilities and looking after the environment. In South Africa it’s run by WESSA, the Wildlife and Environment Society of South Africa. A beach has to earn it again every year.</p><p>It says nothing about the wind, which is where this page comes in.</p>'],
    ['Which Blue Flag beaches are out of the wind?',`<p>In a <a href="/south-easter">south-easter</a>, go for ${k.links(['clifton-4th','llandudno','bikini-beach'].map(g))}. ${k.link(g('camps-bay'))} is partly sheltered but gets gusts off the Twelve Apostles. ${k.links(['muizenberg','fish-hoek','melkbosstrand','silwerstroomstrand'].map(g))} are open to it, so go there in the morning or on a still day.</p>`],
    ['Blue Flag beaches near Hermanus',`<p>The Overstrand has five for 2026/27: ${k.links(['grotto','kleinmond','onrus'].map(g))}, plus Castle Beach and Hawston.</p>`]
   ]};
 }},
{slug:'beaches-with-lifeguards',nav:'Lifeguards',tease:'Which beaches have lifeguards this summer, and at what times.',
 title:'Cape Town beaches with lifeguards: 2026/27 hours | beachday',h1:'Cape Town beaches with lifeguards',
 desc:'Which Cape Town beaches and tidal pools have lifeguards on duty in the 2026/27 summer, at what times, and which of them are calm today.',
 make(k){
  const F=k.FACTS,B=k.BEACHES.filter(b=>F[b.id].l===1),ids=B.map(b=>b.id),g=k.get;
  const late={clovelly:'From 1 December. Before that, patrols from Fish Hoek.','sunrise-beach':'From 1 December. Before that, patrols from Muizenberg.','kalk-bay':'From December, once the City confirms the date.'};
  return {ids,lead:'The City of Cape Town’s schedule for the 2026/27 summer puts lifeguards on duty from 10am to 6pm at the beaches and pools below. These are the calmest of them right now.',
   live:liveList(k,{ids:ids.join(' '),what:'beaches with lifeguards',n:'10'}),
   body:[
    ['Where lifeguards are on duty',['Table Bay','Atlantic','False Bay'].map(r=>`<h3>${k.COAST[r][1]}</h3><ul>${B.filter(b=>b.r===r).map(b=>`<li>${k.link(b)}${late[b.id]?`. <span class="fine">${late[b.id]}</span>`:''}</li>`).join('')}</ul>`).join('')+`<p class="fine">Source: the City of Cape Town’s ${k.ext(k.GUARDS,'lifeguard schedule for 2026/27')}. It can change, so check for flags and lifeguards when you arrive.</p>`],
    ['Patrols only',`<p>At ${k.links(['clifton-1st','clifton-2nd','clifton-3rd','table-view','lagoon-beach','dappat-se-gat'].map(g))} lifeguards patrol, but no safe swimming area is marked.</p>`],
    ['How to stay safe in the sea','<ul><li>Swim where lifeguards are on duty, between the flags.</li><li>If a rip current pulls you out, don’t fight it. Float, raise an arm and call for help, or swim along the beach until you’re out of it.</li><li>Keep small children within arm’s reach, and don’t swim alone.</li><li>In an emergency call 112 from any cell phone, or the National Sea Rescue Institute (NSRI) on 087 094 9774.</li></ul><p>Lifeguards make the difference: '+k.ext('https://www.timeslive.co.za/news/south-africa/2026-12-02-cape-town-puts-men-in-the-spotlight-after-adult-males-account-for-78-of-beach-drownings/','Cape Town’s mayor said in December 2026')+' that none of last season’s nine fatal drownings happened at a beach where lifeguards were on duty.</p>'],
    ['Prefer no waves at all?',`<p>Several <a href="/tidal-pools">tidal pools</a> have lifeguards too: ${k.links(B.filter(b=>b.t==='pool'))}.</p>`]
   ]};
 }},
{slug:'dog-friendly-beaches',nav:'Dog-friendly beaches',tease:'Where dogs can run free, when, and how windy it is there today.',
 title:'Dog-friendly beaches in Cape Town: the rules and today’s wind',h1:'Dog-friendly beaches in Cape Town',
 desc:'Where dogs are allowed on Cape Town’s beaches: off the leash all year, in winter only, on a leash or not at all, with today’s wind at each beach.',
 make(k){
  const F=k.FACTS,is=t=>k.BEACHES.filter(b=>F[b.id].d===t),free=is('Allowed off the leash.'),no=is('Not allowed.'),lead=is('Allowed on a leash.'),pool=k.BEACHES.filter(b=>b.t==='pool');
  const some=k.BEACHES.filter(b=>F[b.id].d&&![...free,...no,...lead,...pool].includes(b));
  return {ids:free.map(b=>b.id),lead:'Some Cape Town beaches let dogs run free all year, some only in winter, and some never. These are the all-year ones, calmest first.',
   live:liveList(k,{ids:free.map(b=>b.id).join(' '),what:'dog beaches'}),
   body:[
    ['Off the leash all year',`<ul>${free.map(b=>`<li>${k.link(b)}</li>`).join('')}</ul>`],
    ['Allowed at some times or in some parts',k.table('',['Beach','Rule'],some.map(b=>[k.link(b),k.esc(F[b.id].d)])).replace('<caption></caption>','')+(lead.length?`<p style="margin-top:12px">Always on a leash: ${k.links(lead)}.</p>`:'')],
    ['No dogs',`<p>${k.links(no)}. Dogs aren’t allowed in or around any of the City’s <a href="/tidal-pools">tidal pools</a> either.</p>`],
    ['Before you go',`<ul><li>Take bags and pick up after your dog.</li><li>Dry sand gets hot. If you can’t hold the back of your hand on it for five seconds, it’s too hot for paws.</li><li>In a <a href="/south-easter">south-easter</a>, blowing sand is at dog height. Early mornings are calmer.</li></ul><p class="fine">These are the City of Cape Town’s rules, from its ${k.ext(k.DOGS,'list of dogs and horses on beaches')}, dated April 2019 and still the current version in December 2026, and from its pages on each beach. The signs at the beach always win. Beaches inside Table Mountain National Park and in the Overberg have their own rules and aren’t listed here.</p>`]
   ]};
 }},
coast('atlantic-seaboard-beaches','Atlantic','Atlantic Seaboard','Atlantic Seaboard beach weather today: wind & sea temperature','Atlantic Seaboard beaches today','From Mouille Point to Cape Point: cold, clear water, white sand and, in the right coves, the best shelter from the south-easter in Cape Town.',
 k=>{const g=k.get;return [['Which part of the Atlantic Seaboard is sheltered?',`<p>The coves between Sea Point and Llandudno. ${k.links(['clifton-4th','clifton-1st','glen-beach','maidens-cove'].map(g))} sit under Lion’s Head, and ${k.link(g('llandudno'))} is tucked below its own ridge. Camps Bay is only partly sheltered, because gusts drop off the Twelve Apostles.</p><p>South of Hout Bay it’s a different coast. ${k.links(['noordhoek','scarborough','witsands'].map(g))} are long and open, and hardly ever calm in summer. ${k.link(g('hout-bay'))} itself is the odd one out: its valley funnels the south-easter straight onto the beach.</p>`]]}),
coast('false-bay-beaches','False Bay','False Bay','False Bay beach weather today: wind & sea temperature','False Bay beaches today','From the Cape Point side round to Kogel Bay: warmer water, gentler waves and long family beaches. It faces the south-easter, so the trick is to pick the right corner.',
 k=>{const g=k.get;return [['Where to hide from the south-easter in False Bay',`<p>Around Simon’s Town, where granite boulders break the wind: ${k.links(['windmill-beach','boulders','seaforth','waters-edge'].map(g))}. ${k.link(g('kalk-bay'),'Kalk Bay')} is calmer than its neighbours too, and at the other end of the bay the mountain shelters ${k.link(g('bikini-beach'))}.</p><p>${k.links(['muizenberg','strandfontein','monwabisi','strand'].map(g))} face straight into it. They come into their own in the morning, and in winter when the north-wester blows off the land.</p>`]]}),
coast('blouberg-beaches','Table Bay','Blouberg and Table Bay','Blouberg and Table View beaches today: weather & wind','Blouberg and Table View beaches today','Long, open beaches with the classic view of Table Mountain. In a south-easter this is kitesurfing country, so for a calm day you need to pick your moment.',
 k=>{const g=k.get,b=g('bloubergstrand');return [['When is Blouberg not windy?',`<p>Early in the day, and from autumn to spring. In summer, ${k.link(b,'Blouberg')} was calm and dry ${k.often(k.calm(b,k.SUMMER,[0]))} between 8am and 11am, and ${k.often(k.calm(b,k.SUMMER,[2]))} between 2pm and 6pm. In May that’s ${k.pc(k.calm(b,[4],[0]))}% in the morning and ${k.pc(k.calm(b,[4],[2]))}% in the afternoon.</p><p>None of the beaches on this coast is sheltered from the south-easter. If it’s blowing and you want to lie on a towel, the nearest good options are ${k.links(['three-anchor-bay','saunders-rocks','clifton-1st'].map(g))}.</p>`],['Which Blouberg beach is best for kitesurfing?',`<p>${k.links(['dolphin-beach','big-bay','table-view','sunset-beach'].map(g))} are the busiest launch spots, for the same reason they’re hard work with an umbrella. Look for the beaches marked windy in the list above.</p>`]]}),
coast('hermanus-beaches','Overberg','Hermanus and Overberg','Hermanus beach weather today: wind, waves & sea temperature','Hermanus and Overberg beaches today','From Pringle Bay round to Pearly Beach, with Hermanus in the middle: long white beaches, tidal pools on the rocks, and a south-easter that knows where to find you.',
 k=>{const g=k.get;return [['Which Hermanus beach is out of the wind?',`<p>${k.link(g('voelklip'),'Voëlklip')} and ${k.link(g('langbaai'),'Langbaai')} get some shelter from the rocks and cliffs, while ${k.link(g('grotto'),'Grotto')} is wide open. In a north-wester the mountains behind Hermanus keep most of the town’s beaches calmer. Closer to Cape Town, ${k.link(g('pringle-bay'))} gets some protection from Hangklip.</p><p>Whichever you choose, go early: summer afternoons on this coast were almost never calm in the three years we looked at.</p>`]]}),
{slug:'how-it-works',nav:'How it works',
 title:'How beachday works out which Cape Town beach is calm',h1:'How beachday works',
 desc:'Where the forecast comes from, how we rate the shelter at each Cape Town beach, what calm, breezy and windy mean, and what beachday can’t tell you.',
 make(k){
  return {map:false,lead:'beachday answers one question: which Cape Town beach is out of the wind today? This is how we get to the answer, and where it can be wrong.',
   body:[
    ['1. We start with the forecast',`<p>Every 15 minutes we fetch the latest hourly forecast from ${k.ext('https://open-meteo.com/','Open-Meteo')}: wind speed, gusts and direction, rain, temperature and UV. Waves, tides and sea temperature come from its marine forecast. Weather models see the land in blocks several kilometres wide, so on their own they give Clifton and Camps Bay much the same wind.</p>`],
    ['2. We adjust it for each beach',`<p>That’s where shelter comes in. For each of our ${k.BEACHES.length} beaches and tidal pools we’ve estimated how much of the wind gets through from three directions: the south-easter, the south-westerly sea breeze and the north-wester. We base that on the shape of the land, which way the beach faces, and what the City of Cape Town and local guides say about it. Clifton 4th lets through about a quarter of a south-easter. Muizenberg gets all of it.</p>`],
    ['3. We turn it into a rating',`<ul class="plain"><li><span class="lv" style="background:#7DD8C0;color:#0b4a3d">Calm</span> Under 14 km/h on the sand. A towel stays put.</li><li><span class="lv" style="background:#FFCF5C;color:#4a3300">Breezy</span> From 14 to 26 km/h. Fine for a walk, annoying for an umbrella.</li><li><span class="lv" style="background:#FF8A78;color:#5c140b">Windy</span> 26 km/h or more. Expect sand in your lunch.</li><li><span class="lv" style="background:#B7CDE6;color:#17365c">Rain</span> Rain is likely in that hour.</li></ul><p>Gusts count too: we use the wind speed or 70% of the gust, whichever is higher. When gusts reach 60 km/h we don’t call any beach calm, however sheltered it is, and from 90 km/h we call them all windy.</p>`],
    ['What it can’t tell you',`<ul><li><b>It’s a forecast.</b> It can be wrong, especially more than a day ahead.</li><li><b>Shelter is an estimate.</b> We don’t have a wind meter on every beach. One corner can be calm while the other end of the same beach isn’t.</li><li><b>It doesn’t cover water quality or sharks.</b> Check the City’s beach alerts and the ${k.ext('https://sharkspotters.org.za/','Shark Spotters')} flags.</li><li><b>Sea temperature is for the open water nearby.</b> At the shore it can be a degree or two different.</li></ul>`],
    ['The three-year figures',`<p>The <a href="/calmest-beaches">ranking of the calmest beaches</a> and the month-by-month tables use the same method on hourly wind from December 2023 to November 2026, counting the hours between 8am and 6pm.</p>`],
    ['Tell us when we’re wrong',`<p>beachday is made in Cape Town, and the shelter ratings get better when people who know a beach tell us about it. If your beach is calmer or windier than we say, email <a href="mailto:hello@beachday.co.za">hello@beachday.co.za</a>.</p>`]
   ]};
 }}
];
function coast(slug,r,nav,title,h1,lead,more){return {slug,nav,title,h1,desc:'',make(k){
  const B=k.BEACHES.filter(b=>b.r===r).sort((a,b)=>k.rankOf(a)-k.rankOf(b)),F=k.FACTS,ids=B.map(b=>b.id),sand=B.filter(b=>b.t!=='pool'&&!(r==='Atlantic'&&F[b.id].a==='Cape Point')),pools=B.length-B.filter(b=>b.t!=='pool').length;
  const seen=[],top=B.filter(b=>{const a=F[b.id].a;if(seen.includes(a))return false;seen.push(a);return true}).slice(0,3),sea=m=>{const v=sand.map(b=>k.seaOf(b,m));return [Math.round(Math.min(...v)),Math.round(Math.max(...v))]},rng=([a,z])=>a===z?`about ${a}°C`:`${a} to ${z}°C`;
  return {ids,lead,desc:`Wind, waves and sea temperature today at ${B.length} beaches${pools?' and tidal pools':''} ${k.COAST[r][2]}, and which ones are sheltered from the south-easter.`,
   live:liveList(k,{region:r,n:'12'}),
   body:[...more(k),
    ['How they compare',k.table('How often each one was calm and dry in summer (December to February)',['Beach','#8\u2060–\u206011am','#2\u2060–\u20606pm'],B.map(b=>[k.link(b)+(b.t==='pool'&&!/pool/i.test(b.name)?' (tidal pool)':'')+`<br>${k.pill(b.f[0])}`,...calmCells(k,b)]))+'<p class="fine" style="margin-top:10px">The label shows how sheltered each one is from the south-easter. Figures are estimates from three years of modelled wind and our shelter ratings. <a href="/how-it-works">How we work it out</a>.</p>'],
    ['How warm is the sea?',`<p>The sea along this coast averages ${rng(sea(1))} in February and ${rng(sea(7))} in August. See <a href="/water-temperature">today’s sea temperature</a> for the whole coast.</p>`]
   ]};
 }}}
