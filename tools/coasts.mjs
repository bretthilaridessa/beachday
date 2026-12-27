// The words for the coasts outside Cape Town: front pages, a page for each stretch of coast, tidal pools, secret beaches
// and sea temperature. Used by tools/build.mjs. Every percentage and temperature comes from the kit (k), never typed in.
// hubs: region in coasts.js -> [address, name, "... around Stilbaai"]. winds: the three winds, in the order of f and why.
// n: the full name. s: the short one, for sentences and narrow tables. a: the short one with an article
const L=k=>(id,t)=>k.link(k.get(id),t),LS=k=>a=>k.links(a.map(k.get));
const am=(k,id)=>k.often(k.calm(k.get(id),k.SUMMER,[0])),pm=(k,id)=>k.often(k.calm(k.get(id),k.SUMMER,[2]));
const liveList=(k,o)=>k.live('list',o,k.wait,' list');
const BF='<a href="/blue-flag-beaches-south-africa">Blue Flag</a>';
export const CITY_ETHEKWINI='https://www.durban.gov.za/';

// ---- A page for one stretch of coast ----
const region=(slug,r,nav,o)=>({slug,nav,region:r,...o,make(k){
  const B=k.BEACHES.filter(b=>b.r===r).sort((a,b)=>k.rankOf(a)-k.rankOf(b)),pools=B.filter(b=>b.t==='pool').length;
  return {ids:B.map(b=>b.id),lead:o.lead,desc:o.desc||`Which ${nav} beaches are out of the wind today? Hourly wind, waves, sea temperature and low tide for ${B.length} beaches${pools?' and tidal pools':''}.`,
    live:liveList(k,{region:r,n:'12'}),body:[...o.more(k),...k.season(r,B),...k.compare(B),...k.seaCard(B)]};
}});
// ---- The quiet ones on one coast ----
const secret=(slug,nav,o)=>({slug,nav,...o,make(k){
  const B=k.BEACHES.filter(b=>b.q).sort((a,b)=>a.lon-b.lon),by=k.A.regions.map(r=>[r,B.filter(b=>b.r===r)]).filter(x=>x[1].length);
  return {ids:B.map(b=>b.id),lead:o.lead(B.length),desc:o.desc,live:liveList(k,{ids:B.map(b=>b.id).join(' '),what:'secret spots',n:'8'}),
   body:[...by.map(([r,a])=>[(k.hubs[r]||[])[1]||r,`<ul class="plain spots">${a.map(b=>`<li><b>${k.link(b)}</b><br>${k.esc(k.FACTS[b.id].i)}</li>`).join('')}</ul>`]),
    ...(o.more?o.more(k):[]),
    ['Before you go',`<ul><li>Hardly any of these have lifeguards. Go in with someone, stay shallow, and keep out of rip currents and river mouths after rain.</li><li>Look at the low tide on the beach’s page first. Some of these are cut off, or disappear, when the water comes up.</li><li>Tell someone where you’re going. There isn’t always a cell phone signal.</li><li>Take everything home again, so the next person also gets to find an empty beach.</li></ul><p class="fine">Know a quiet beach we’ve missed? <a href="/how-it-works" data-mail="A quiet beach you missed">Tell us</a>.</p>`]]};
}});
// ---- Sea temperature on one coast ----
const water=(slug,nav,o)=>({slug,nav,...o,make(k){
  const rows=k.A.seas.map(([n,id])=>[n,id,k.ALL.map(m=>k.seaOf(k.get(id),m))]);
  const tint=v=>v<16?'background:#CFDDF0;color:#17365c':v<18.5?'background:#CBEFF2;color:#0f4f75':v<21.5?'background:#DDF3EC;color:#0b4a3d':'background:#FDE3B8;color:#7a3a0c';
  return {map:false,lead:o.lead(k),desc:o.desc,live:`<section class="card">${k.live('sea',{},k.wait)}</section>`,
   body:[['Average sea temperature by month',`<div class="scroll"><table class="grid mo"><caption>Average daytime sea temperature, in °C</caption><thead><tr><th scope="col">Area</th>${k.MON.map((m,i)=>`<th scope="col"><abbr title="${k.MONTH[i]}" style="text-decoration:none">${m[0]}</abbr></th>`).join('')}</tr></thead><tbody>${rows.map(([n,id,t])=>`<tr><th scope="row"><a href="/${id}">${k.esc(n)}</a></th>${t.map(v=>`<td style="${tint(v)}">${Math.round(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine" style="margin-top:10px">Averages for December 2023 to November 2026 from Open-Meteo’s sea temperature data, for the open water near each place. Right at the shore it can be a degree or two different.</p>`],...o.more(k)]};
}});
const T=(k,id,m)=>Math.round(k.seaOf(k.get(id),m)),mean=(k,id,ms)=>Math.round(ms.reduce((a,m)=>a+k.seaOf(k.get(id),m),0)/ms.length);
const warmest=(k,id)=>[...k.ALL].sort((a,b)=>k.seaOf(k.get(id),b)-k.seaOf(k.get(id),a));

const SOUTH=[{n:'easterly',s:'easterly',a:'an easterly'},{n:'south-wester',s:'south-wester',a:'a south-wester'},{n:'north-wester or berg wind',s:'north-wester',a:'a north-wester'}],
  GARDEN=[{...SOUTH[0],n:'easterly or south-easter'},{...SOUTH[1],n:'southerly or south-wester'},SOUTH[2]];
export const COASTS={
// ==================== Garden Route ====================
garden:{
 crumb:'Garden Route beaches',the:'the Garden Route',on:'on the Garden Route',winds:GARDEN,province:b=>b.id==='storms-river-mouth'?'Eastern Cape':'Western Cape',
 water:'/garden-route-water-temperature',
 hubs:{Stilbaai:['stilbaai-beaches','Stilbaai and Witsand','around Stilbaai'],'Mossel Bay':['mossel-bay-beaches','Mossel Bay','around Mossel Bay'],George:['wilderness-beaches','Wilderness and George','around George and Wilderness'],Knysna:['knysna-beaches','Knysna and Sedgefield','around Knysna and Sedgefield'],Plett:['plettenberg-bay-beaches','Plettenberg Bay','around Plettenberg Bay']},
 front:{h1:'Best Garden Route beaches',title:'Garden Route beach weather & wind today: best beaches',
  desc:k=>`Which Garden Route beaches are out of the wind right now? Beach weather hour by hour for ${k.beachCount} beaches and ${k.poolCount} tidal pools from Witsand to Storms River: wind, sea temperature, waves and low tide.`,
  find:k=>{const l=L(k);return ['Find the right beach for the wind',`<p>Two winds share the summer here, and they come from opposite sides. An easterly blows straight into Mossel Bay, Wilderness and Plett. A south-wester does the same to Sedgefield and Brenton, but Mossel Bay’s town beaches and the Robberg end of Plett hide from it.</p><p>So the best beach changes with the wind. In a south-wester try ${l('santos','Santos')}, ${l('central-beach-plett','Central Beach')} or ${l('robberg-5','Robberg 5')}. In an easterly try ${l('herolds-bay')}, ${l('victoria-bay')} or ${l('storms-river-mouth')}.</p>`]}},
 guides:[
  region('stilbaai-beaches','Stilbaai','Stilbaai and Witsand',{tease:'Six Blue Flag beaches between the Breede River and Gouritsmond.',
   title:'Stilbaai beach weather today: wind, sea temperature & tides',h1:'Stilbaai and Witsand beaches today',
   lead:'From the Breede River mouth at Witsand to the Gouritz River: six Blue Flag beaches, a few small villages and a lot of empty coast in between.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which Stilbaai beach is out of the wind?',`<p>It depends which way it’s blowing. In a south-wester, pick ${l('stilbaai-wes')}: the harbour point and the houses behind it take much of the wind, while ${l('lappiesbaai','Lappiesbaai')} and ${l('preekstoel-stilbaai','Preekstoel')} across the river are open to it. ${l('jongensfontein')} is partly sheltered too.</p><p>An easterly blows onto all of the swimming beaches. On those days be on the sand early. In summer, Stilbaai West was calm and dry ${am(k,'stilbaai-wes')} between 8am and 11am, against ${pm(k,'stilbaai-wes').replace('about ','')} between 2pm and 6pm.</p>`],
    ['Where can small children swim?',`<p>In the tidal pools at ${l('jongensfontein-pool','Jongensfontein')} and ${l('gouritsmond-pool','Gouritsmond')}, which keep the waves out. Go around low tide, which you’ll find on each pool’s page.</p>`],
    ['Which beaches have Blue Flag status?',`<p>Six for 2026/27: ${ls(['witsand','jongensfontein','stilbaai-wes','lappiesbaai','preekstoel-stilbaai','gouritsmond'])}. They’re all in Hessequa municipality, which had 36 lifeguards from the NSRI on its ${BF} beaches last summer.</p>`]]}}),
  region('mossel-bay-beaches','Mossel Bay','Mossel Bay',{tease:'Where to hide from a south-wester, when there are lifeguards, and where dogs can go.',
   title:'Mossel Bay beach weather today: wind, sea temperature & tides',h1:'Mossel Bay beaches today',
   lead:'Mossel Bay’s town beaches look north across the bay, with the headland at their back. From there one long beach runs east through Hartenbos and Great Brak to Glentana.',
   more:k=>{const l=L(k),ls=LS(k),F=k.FACTS;return [
    ['Which Mossel Bay beach is out of the wind?',`<p>In a south-wester, ${l('santos','Santos')} and ${l('de-bakke','De Bakke')}. The town and the Cape St Blaize headland stand between them and the wind, so you can have a good beach day there while the sand is flying at ${l('tergniet')} and ${l('suiderkruis','Suiderkruis')}. The ${l('point-pool-mossel-bay','tidal pool at The Point')} is tucked in behind the same headland.</p><p>The easterly is the difficult one. It comes straight across the bay, and even ${l('santos','Santos')} and ${l('die-poort','Die Poort')} lose only a little of it.</p>`],
    ['When are the lifeguards on duty?',`<p>From 9am to 6pm every day from 1 December 2026 to 15 January 2027, at ${ls(k.BEACHES.filter(b=>F[b.id].lg).map(b=>b.id))}. ${k.ext('https://visitmosselbay.co.za/beaches/','Visit Mossel Bay’s list')} also has The Point and Tweekuilen.</p>`],
    ['Can I bring my dog?',`<p>To two beaches. On ${l('dias-beach-mossel-bay','Dias Beach')} dogs are allowed between the estuary and Bayview, and at ${l('hartenbos')} between the Hartenbos and Klein Brak river mouths. They aren’t allowed at Santos, Pienaarstrand or Glentana.</p><p class="fine">From Mossel Bay municipality’s leaflet on dogs. The signs at the beach always win.</p>`],
    ['Where is it quiet?',`<p>West of town. ${l('boggomsbaai')} and ${l('vleesbaai')} share one long, gentle bay, ${l('fransmanshoek')} has rock pools and small coves, and ${l('dana-bay')} is wide open and usually empty. On the Hartenbos side, try ${ls(['reebok','tergniet'])}. They’re all on our list of <a href="/garden-route-secret-beaches">secret beaches on the Garden Route</a>.</p>`]]}}),
  region('wilderness-beaches','George','Wilderness, Victoria Bay and Herold’s Bay',{tease:'Two sheltered bays, one very long beach and a warm lagoon near George.',
   title:'Wilderness, Victoria Bay & Herold’s Bay beach weather today',h1:'Wilderness and George beaches today',
   desc:'Which beach near George is out of the wind today? Hourly wind, waves, sea temperature and low tide for Wilderness, Victoria Bay, Herold’s Bay and more.',
   lead:'George’s two small bays sit between high hills, which makes them the calmest beaches on this stretch. Wilderness, next door, is the opposite: 18 km of open sand.',
   more:k=>{const l=L(k);return [
    ['Which beach near George is out of the wind?',`<p>${l('herolds-bay')} and ${l('victoria-bay')}. Both are narrow bays with steep hills on either side. In summer, Victoria Bay was calm and dry ${am(k,'victoria-bay')} between 8am and 11am, against ${am(k,'wilderness').replace('about ','')} at ${l('wilderness')}.</p><p>Victoria Bay gets some shelter from both of the main winds. Herold’s Bay does better in an easterly than in a south-wester.</p>`],
    ['Is it safe to swim at Wilderness?',`<p>Only between the flags. The currents along the main beach are strong. With small children, use the ${l('touw-river-mouth','lagoon at the Touw River mouth')}, which is warm and shallow and has no waves.</p><p>Last season (2025/26) George had lifeguards at Victoria Bay, Herold’s Bay, Wilderness and Leentjiesklip in December and January, from 7am to 7pm. We haven’t seen this season’s hours, so look for the flags when you arrive.</p>`],
    ['Where are the tidal pools?',`<p>There are ${l('herolds-bay-pool','two at Herold’s Bay')}, at the western end of the bay, and ${l('victoria-bay')} has a little one for children. See all the <a href="/garden-route-tidal-pools">tidal pools on the Garden Route</a>.</p>`]]}}),
  region('knysna-beaches','Knysna','Knysna, Sedgefield and Buffalo Bay',{tease:'Sedgefield’s wild beaches, the gentle side of Buffalo Bay, and a lagoon.',
   title:'Knysna & Sedgefield beach weather today: wind, sea & tides',h1:'Knysna and Sedgefield beaches today',
   lead:'Knysna is on a lagoon, so its beaches are a short drive away: Brenton and Buffalo Bay to the west, Noetzie to the east, and Sedgefield’s string of wild beaches beyond that.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which Knysna beach is out of the wind?',`<p>Buffalo Bay is two beaches in one. When a south-wester blows, use the ${l('buffalo-bay','main beach')}, on the sheltered side of the point. In an easterly, ${l('wildside','Wildside')} around the corner is calmer, although the sea there is too rough for a swim.</p><p>${l('bollard-bay','Bollard Bay')} on Leisure Isle, inside the lagoon, gets some shelter from both winds and has no waves at all. ${l('brenton-on-sea')} and the Sedgefield beaches face straight into a south-wester.</p>`],
    ['Which Sedgefield beach is which?',`<ul><li>${l('swartvlei-beach','Swartvlei')} is the one at the river mouth. It has lifeguards in season and strong rip currents.</li><li>${l('myoli-beach','Myoli')} is for families and dogs, with a restaurant above the sand.</li><li>${l('cola-beach','Cola Beach')} is the quiet one at the bottom of a long wooden staircase.</li><li>${l('platbank','Platbank')} is the most secluded. There are no lifeguards.</li><li>${l('gerickes-point')} has the rock pools, but only at low tide.</li></ul>`],
    ['Which walks need a low tide?',`<p>The way to ${l('gerickes-point')} closes at high tide, and parts of ${l('goukamma')} disappear at spring high tide. Their pages show today’s low tide. Set off while the water is still going out, and turn round before it comes back.</p>`]]}}),
  region('plettenberg-bay-beaches','Plett','Plettenberg Bay',{tease:'Five Blue Flag beaches, and the one that hides from a south-wester.',
   title:'Plettenberg Bay beach weather today: wind, sea & tides',h1:'Plettenberg Bay beaches today',
   lead:'Robberg, the long finger of rock at the southern end of the bay, decides which Plett beach is calm. This page covers everything from there to Nature’s Valley and Storms River.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which Plett beach is out of the wind?',`<p>In a south-wester, the closer to Robberg the better. ${l('robberg-5','Robberg 5')} is right under the peninsula, and ${l('central-beach-plett','Central Beach')} is well protected too. In summer, Robberg 5 was calm and dry ${am(k,'robberg-5')} between 8am and 11am, and still ${pm(k,'robberg-5')} between 2pm and 6pm. That puts it top of our list for the Garden Route.</p><p>An easterly blows straight into the bay. The ${l('poortjies','lagoon at Poortjies')} loses some of it.</p>`],
    ['Which beaches have Blue Flag status?',`<p>Five for 2026/27: ${ls(['lookout-beach','the-dunes','the-waves','singing-kettle','natures-valley'])}. ${l('robberg-5','Robberg 5')} is a pilot site, working towards it. See every <a href="/blue-flag-beaches-south-africa">Blue Flag beach in South Africa</a>.</p>`],
    ['Where can toddlers swim?',`<p>In flat water: at ${l('poortjies','Poortjies')}, on the lagoon side of ${l('lookout-beach','Lookout Beach')}, or in the Groot River lagoon behind the beach at ${l('natures-valley')}.</p>`],
    ['Which beaches can you only walk to?',`<p>${l('robberg-island','The Island')} on the far side of Robberg, and ${l('salt-river-mouth','the Salt River mouth')} west of Nature’s Valley. The coves at ${l('arch-rock','Arch Rock')} open up at low tide. All three are on our list of <a href="/garden-route-secret-beaches">secret beaches</a>.</p>`]]}}),
  secret('garden-route-secret-beaches','Secret beaches on the Garden Route',{tease:'Quiet coves, lagoons and beaches you have to walk to.',
   title:'Secret beaches on the Garden Route, with today’s wind',h1:'Secret beaches on the Garden Route',
   desc:'Quiet and hidden beaches on the Garden Route, from Koppiesbaai to the Salt River mouth: how to get to each one, when the tide is low, and which are calm today.',
   lead:n=>`The Garden Route fills up in December, but not all of it does. These ${n} spots between Witsand and Storms River are smaller, further away or harder to reach than the famous beaches, and most people drive straight past them.`}),
  {slug:'garden-route-tidal-pools',nav:'Tidal pools on the Garden Route',tease:'Swim without waves, from Jongensfontein to Herold’s Bay.',
   title:'Garden Route tidal pools: wind, waves & low tide today',h1:'Tidal pools on the Garden Route',
   desc:'Tidal pools on the Garden Route, from Jongensfontein to Herold’s Bay: which are calm right now, when low tide is, and which suit small children.',
   make(k){const P=k.BEACHES.filter(b=>b.t==='pool').sort((a,b)=>a.lon-b.lon),l=L(k);return {ids:P.map(b=>b.id),lead:'The sea on this coast is often rough and the currents are strong. In a tidal pool you get the salt water without either.',
    live:liveList(k,{ids:P.map(b=>b.id).join(' '),what:'tidal pools'}),
    body:[['The pools, from west to east',`<ul class="plain spots">${P.map(b=>`<li><b>${k.link(b)}</b><br>${k.esc(k.FACTS[b.id].i)}</li>`).join('')}</ul>`],
     ['Beaches with a pool next to them',`<p>${l('victoria-bay')} has a small tidal pool for children. The lagoons at ${l('touw-river-mouth','Wilderness')}, ${l('bollard-bay','Leisure Isle in Knysna')} and ${l('poortjies','Poortjies in Plett')} are just as flat, and warmer.</p>`],
     k.poolTips()]}}},
  water('garden-route-water-temperature','Garden Route sea temperature',{tease:'How warm the sea is today at Mossel Bay, Wilderness, Knysna and Plett.',
   title:'Garden Route sea temperature today: Mossel Bay to Plett',h1:'Garden Route sea temperature today',
   desc:'How warm is the sea on the Garden Route today? Water temperature for Mossel Bay, Wilderness, Knysna, Plettenberg Bay and more, with averages for every month.',
   lead:k=>`At Mossel Bay the sea averages about ${T(k,'santos',1)}°C in February and ${T(k,'santos',6)}°C in July. That’s much warmer than Clifton in summer, but an easterly wind can change it in a day.`,
   more:k=>{const l=L(k),d=id=>Math.round(k.dip(k.get(id))/10);return [
    ['Where is the water warmest?',`<p>Around Mossel Bay and Wilderness. In February the sea averages about ${T(k,'santos',1)}°C at ${l('santos','Santos Beach')} and ${T(k,'wilderness',1)===T(k,'santos',1)?'the same at':T(k,'wilderness',1)+'°C at'} ${l('wilderness')}, against ${T(k,'storms-river-mouth',1)}°C at ${l('storms-river-mouth')}. River lagoons, like the ones at ${l('touw-river-mouth','Wilderness')} and ${l('bollard-bay','Knysna')}, warm up more than the sea does.</p>`],
    ['Why is the sea suddenly cold?',`<p>Usually because of an easterly. It pushes the warm surface water away from the shore, and colder water comes up to replace it. That happens in summer, when you least expect it: on the coldest tenth of summer days the sea was ${d('central-beach-plett')}°C or less at ${l('central-beach-plett','Plett')} and ${d('storms-river-mouth')}°C or less at ${l('storms-river-mouth')}. Give it a few days without an easterly and it warms up again.</p>`]]}})
 ]},
// ==================== Gqeberha, Jeffreys Bay and St Francis ====================
gqeberha:{
 crumb:'Gqeberha beaches',the:'Gqeberha and Jeffreys Bay',on:'around Gqeberha and Jeffreys Bay',winds:SOUTH,province:()=>'Eastern Cape',
 water:'/gqeberha-water-temperature',
 hubs:{Gqeberha:['gqeberha-beaches','Gqeberha','in Gqeberha'],'Jeffreys Bay':['jeffreys-bay-beaches','Jeffreys Bay','around Jeffreys Bay'],'St Francis':['st-francis-beaches','St Francis','around St Francis Bay']},
 front:{h1:'Best Gqeberha beaches',title:'Gqeberha (Port Elizabeth) beach weather & wind today',region:'Gqeberha',
  desc:k=>`Which beaches in Gqeberha (Port Elizabeth) and Jeffreys Bay are out of the wind today? Wind, sea temperature, waves and low tide, hour by hour, for ${k.BEACHES.length} beaches and tidal pools.`,
  find:k=>{const l=L(k),ls=LS(k);return ['Which Gqeberha beach is out of the wind?',`<p>In a south-wester, the city beaches. ${ls(['kings-beach','humewood-beach','hobie-beach'])} face Algoa Bay with the city at their back, so they’re often calm while ${l('sardinia-bay')} and ${l('schoenmakerskop')}, on the other side of the city, take the wind head-on.</p><p>In an easterly there’s nowhere good to hide, so go early. In summer, Hobie Beach was calm and dry ${am(k,'hobie-beach')} between 8am and 11am, and ${pm(k,'hobie-beach')} between 2pm and 6pm.</p>`]},
  more:k=>{const l=L(k),ls=LS(k);return [
   ['Where can you swim in Gqeberha?',`<p>At the city’s three ${BF} beaches, ${ls(['kings-beach','humewood-beach','hobie-beach'])}, which have lifeguards. ${ls(['bluewater-bay','wells-estate'])} are pilot sites. For rock pools, go to ${l('pollok-beach')} at low tide, or to the tidal pools at ${l('the-willows','The Willows')}.</p><p>${l('sardinia-bay')} is the most beautiful beach near the city, but the sea is rougher there.</p>`]]}},
 guides:[
  region('jeffreys-bay-beaches','Jeffreys Bay','Jeffreys Bay',{tease:'Where to swim, where to surf, and which wind suits which.',
   title:'Jeffreys Bay beach weather today: wind, waves & sea temp',h1:'Jeffreys Bay beaches today',
   lead:'J-Bay’s beaches face the same way, but they aren’t the same. One end is for families, the middle is for surfers, and there’s a lagoon for the little ones on either side of town.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Where do you swim, and where do you surf?',`<p>Swim at ${l('jeffreys-bay-main','Main Beach')}, the town’s only ${BF} beach. Learn to surf at ${l('kitchen-windows','Kitchen Windows')}, where the waves are softer. ${l('supertubes','Supertubes')} is for surfers who know what they’re doing, and for everyone else to watch from the boardwalk.</p><p>Small children are happiest at the lagoons, at ${l('kabeljous')} in the north and ${l('aston-bay')} in the south.</p>`],
    ['Which wind is good for Jeffreys Bay?',`<p>A south-wester. It comes off the land here, which is what surfers want, and ${l('jeffreys-bay-main','Main Beach')} loses about half of it.</p><p>An easterly blows onto every beach on this page and nowhere in town hides from it. Go before 11am: in summer, Main Beach was calm and dry ${am(k,'jeffreys-bay-main')} in the morning and ${pm(k,'jeffreys-bay-main')} after 2pm.</p>`],
    ['Where is it quiet?',`<p>${l('paradise-beach')} is between the lagoon and the sea on the way to St Francis Bay. ${l('gamtoos-mouth')} is wilder: high dunes, a warm river and hardly anyone on the beach. Both are on our list of <a href="/gqeberha-secret-beaches">secret beaches</a>.</p>`]]}}),
  region('st-francis-beaches','St Francis','St Francis Bay and Cape St Francis',{tease:'Beaches on both sides of the point, so one is usually calmer.',
   title:'St Francis Bay & Cape St Francis beach weather today',h1:'St Francis beaches today',
   lead:'Cape St Francis sticks out into the sea, with beaches on both sides of it. That’s the trick here: when one side is windy, try the other.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which St Francis beach is out of the wind?',`<p>In a south-wester, ${l('st-francis-bay')} and ${l('cape-st-francis')}, which both have land between them and the wind. In an easterly, the small beach at ${l('seal-point','Seal Point')}, on the other side of the lighthouse.</p><p>Further west, ${ls(['skuitbaai','eersterivierstrand'])} had the lightest wind on this page in summer. Skuitbaai was calm and dry ${am(k,'skuitbaai')} between 8am and 11am.</p>`],
    ['Is there still a beach at St Francis Bay?',`<p>Yes, but it has been losing sand for years. At high tide there’s little left in front of the houses, so check the low tide on ${l('st-francis-bay','its page')} before you go. ${l('cape-st-francis')}, just down the road, still has a wide beach with ${BF} status.</p>`],
    ['Where can children swim?',`<p>At Johnson’s Pool, a sheltered tidal pool in Cape St Francis, or in the Kromme River at St Francis Bay. The open sea at ${l('oyster-bay')} is too rough.</p>`]]}}),
  secret('gqeberha-secret-beaches','Secret beaches near Gqeberha and Jeffreys Bay',{tease:'Rock pools, river mouths and empty dunes, most of them within an hour of the city.',
   title:'Secret beaches near Gqeberha & Jeffreys Bay: today’s wind',h1:'Secret beaches near Gqeberha and Jeffreys Bay',
   desc:'Quiet and hidden beaches near Gqeberha (Port Elizabeth), Jeffreys Bay and St Francis: where they are, when the tide is low, and which are calm today.',
   lead:n=>`Most visitors see Hobie Beach and Supertubes and leave it at that. These ${n} spots are for the days when you’d rather have a rock pool, a river mouth or a dune to yourself.`}),
  water('gqeberha-water-temperature','Gqeberha and J-Bay sea temperature',{tease:'How warm the sea is today at Jeffreys Bay, St Francis and the city beaches.',
   title:'Jeffreys Bay & Gqeberha water temperature today',h1:'Jeffreys Bay and Gqeberha sea temperature today',
   desc:'How warm is the sea at Jeffreys Bay, St Francis and Gqeberha (Port Elizabeth) today? Water temperature by place, with averages for every month.',
   lead:k=>`At Jeffreys Bay the sea averages about ${T(k,'jeffreys-bay-main',1)}°C in February and ${T(k,'jeffreys-bay-main',7)}°C in August. The difference between summer and winter is small, and the wind makes more difference than the season.`,
   more:k=>{const l=L(k),d=id=>Math.round(k.dip(k.get(id))/10);return [
    ['Do you need a wetsuit in Jeffreys Bay?',`<p>For surfing, yes, all year round. In July, when the contest is on at ${l('supertubes','Supertubes')}, the sea averages about ${T(k,'supertubes',6)}°C. Even in January it can turn cold: on the coldest tenth of summer days it was ${d('jeffreys-bay-main')}°C or less.</p>`],
    ['Why is the sea sometimes colder in summer?',`<p>Because of the easterly. It pushes the warm surface water away from the shore, and cold water rises to take its place, mostly around the capes. At ${l('hobie-beach')} the sea averages ${T(k,'hobie-beach',0)}°C in January, and drops to ${d('hobie-beach')}°C or less on the coldest summer days. In winter the easterly blows less often, so the sea stays at about ${mean(k,'hobie-beach',[5,6,7])}°C.</p>`]]}})
 ]},
// ==================== East London, the Sunshine Coast and the Wild Coast ====================
eastlondon:{
 crumb:'East London beaches',the:'East London and the Wild Coast',on:'around East London and on the Wild Coast',winds:[{...SOUTH[0],n:'easterly or north-easter'},SOUTH[1],SOUTH[2]],province:()=>'Eastern Cape',
 water:'/east-london-water-temperature',
 hubs:{'East London':['east-london-beaches','East London','around East London'],'Sunshine Coast':['sunshine-coast-beaches','Port Alfred and Kenton','around Port Alfred and Kenton'],'Wild Coast':['wild-coast-beaches','Wild Coast','on the Wild Coast']},
 front:{h1:'Best East London beaches',title:'East London beach weather & wind today: best beaches',region:'East London',
  desc:k=>`Which East London beaches are out of the wind today? Wind, sea temperature, waves and low tide, hour by hour, for ${k.BEACHES.length} beaches from Kenton-on-Sea to the Wild Coast, with Nahoon, Gonubie and Cintsa.`,
  find:k=>{const l=L(k),ls=LS(k);return ['Which East London beach is out of the wind?',`<p>${l('orient-beach')} is the best bet in town. The harbour wall is on one side and the city is behind it, so it loses more than half of a south-wester. Out of town, ${l('glengariff')} is a small bay with steep green hills around it.</p><p>${ls(['nahoon','gonubie','cintsa'])} get some shelter from a south-wester, but an easterly blows straight onto them. Wherever you go, go early. In summer, Nahoon was calm and dry ${am(k,'nahoon')} between 8am and 11am, and ${pm(k,'nahoon')} between 2pm and 6pm.</p>`]},
  more:k=>{const l=L(k),ls=LS(k);return [
   ['Where can children swim?',`<p>In the ${l('gonubie-pool','tidal pool at Gonubie')} or the one at ${l('kidds-beach')}, or in the lagoons behind the beaches at ${ls(['bonza-bay','cintsa'])}. ${ls(['kidds-beach','gonubie','kaysers-beach'])} are pilot sites for ${BF} status in 2026/27.</p>`]]}},
 guides:[
  region('sunshine-coast-beaches','Sunshine Coast','Port Alfred and Kenton-on-Sea',{tease:'Three Blue Flags, warm rivers and Kenton’s row of small coves.',
   title:'Port Alfred & Kenton-on-Sea beach weather today: wind & sea',h1:'Port Alfred and Kenton beaches today',
   lead:'The Sunshine Coast, from Cannon Rocks to Kleinemonde: long beaches, warm river lagoons, and three Blue Flags in two small towns.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which beach is out of the wind?',`<p>Hardly any, so the time of day matters more than the beach. ${l('shelly-bay-kenton','Shelly Bay')} in Kenton, a row of small coves below the cliffs, hides from much of an easterly. At ${l('east-beach-port-alfred','East Beach')} in Port Alfred, the town takes some of a south-wester.</p><p>Everywhere else, be there before 11am. In summer, ${l('kellys-beach','Kelly’s Beach')} was calm and dry ${am(k,'kellys-beach')} in the morning, and ${pm(k,'kellys-beach')} after 2pm.</p>`],
    ['Which beaches have Blue Flag status?',`<p>${ls(['kellys-beach','kariega-beach','middle-beach-kenton'])}, for the 2026/27 season.</p>`],
    ['Where can small children swim?',`<p>In the rivers rather than the sea. ${l('kariega-beach','Kariega Beach')} has a warm, sandy lagoon beside it, and at ${l('bushmans-river-mouth')} there are sandbanks to play on at low tide. The lagoons at ${ls(['boknes','kasouga','kleinemonde'])} are often closed off from the sea, so they stay flat and shallow.</p>`],
    ['Why isn’t the sea warmer in summer?',`<p>At ${l('kellys-beach','Port Alfred')} the sea averages about ${T(k,'kellys-beach',0)}°C in January, and about ${T(k,'kellys-beach',4)}°C in May. The summer easterly is to blame. It pushes the warm surface water offshore, and cold water comes up from below. On the coldest tenth of summer days it was ${Math.round(k.dip(k.get('kellys-beach'))/10)}°C or less.</p>`]]}}),
  region('wild-coast-beaches','Wild Coast','Wild Coast',{tease:'Haga Haga to Mkambati: wind, rain, and where not to swim.',
   title:'Wild Coast beach weather today: Coffee Bay to Kei Mouth',h1:'Wild Coast beaches today',
   desc:'Beach weather for the Wild Coast today, from Haga Haga and Morgan Bay to Coffee Bay, Port St Johns and Mbotyi: wind, rain, waves and low tide.',
   lead:'Haga Haga to Mkambati: green hills, cows on the sand and beaches at the end of slow, rough roads. Check the wind and the rain before you set off.',
   more:k=>{const l=L(k),ls=LS(k),w=k.wind['Wild Coast'].m,r=ms=>Math.round(ms.reduce((a,m)=>a+w[m][5],0)/ms.length);return [
    ['Is it safe to swim on the Wild Coast?',`<p>Not everywhere. Don’t swim at ${l('second-beach-port-st-johns','Second Beach')} in Port St Johns: several people have been killed by sharks there. That goes for ${l('third-beach-port-st-johns','Third Beach')} next to it too. At ${l('hole-in-the-wall')} the river and the surge through the arch are dangerous.</p><p>Elsewhere there are few lifeguards. Stay shallow, never swim alone, and keep out of river mouths after rain, when the water is murky.</p>`],
    ['Which beach is out of the wind?',`<p>${l('mazeppa-bay')} has three beaches around an island, so there’s usually one that’s calmer. ${l('mdumbi')} is tucked in behind a headland that takes some of a south-wester, and the hills shelter ${ls(['coffee-bay','hluleka'])} when the wind blows off the land.</p>`],
    ['Where are the old family hotels?',`<p>Right on the beach, most of them at a river mouth: ${ls(['qolora-mouth','wavecrest','kob-inn','the-haven','umngazi'])}. Families go back to the same one for generations. Some people walk from one to the next along the beach with a local guide, for example from ${l('kob-inn')} down to ${l('morgan-bay')}.</p>`],
    ['When does it rain?',`<p>Mostly in summer. Around ${l('coffee-bay')} it rained in about ${r([10,11,0,1])}% of daytime hours from November to February, but only ${r([4,5,6,7])}% from May to August. Winter days are drier and calmer, and the sea stays at about ${mean(k,'coffee-bay',[5,6,7])}°C.</p>`]]}}),
  secret('east-london-secret-beaches','Secret beaches near East London and on the Wild Coast',{tease:'Small bays and end-of-the-road villages from Cannon Rocks to Mkambati.',
   title:'Secret beaches near East London & on the Wild Coast',h1:'Secret beaches near East London and on the Wild Coast',
   desc:'Quiet beaches near East London, Kenton and on the Wild Coast, from Shelly Bay to Mkambati: what each one is like, when the tide is low, and which are calm today.',
   lead:n=>`This is the emptiest coast in the country, so a quiet beach isn’t hard to find. These ${n} are the ones we’d drive a gravel road for.`}),
  water('east-london-water-temperature','East London sea temperature',{tease:'How warm the sea is today from Kenton to Port St Johns.',
   title:'East London sea temperature today, with monthly averages',h1:'East London sea temperature today',
   desc:'How warm is the sea at East London today? Water temperature from Kenton-on-Sea to Coffee Bay and Port St Johns, with averages for every month.',
   lead:k=>`Off East London the sea averages about ${T(k,'nahoon',0)}°C in January and ${T(k,'nahoon',8)}°C in September. The further north you go, the warmer it gets.`,
   more:k=>{const l=L(k),W=warmest(k,'nahoon');return [
    ['When is the sea warmest?',`<p>Later than you’d think. At ${l('nahoon')} the warmest month was ${k.MONTH[W[0]]}, at about ${T(k,'nahoon',W[0])}°C. In summer the easterly often brings colder water up near the shore, so autumn is the better time for a long swim.</p>`],
    ['How much warmer is the Wild Coast?',`<p>At ${l('second-beach-port-st-johns','Port St Johns')} the sea averages about ${T(k,'second-beach-port-st-johns',1)}°C in February, against ${T(k,'middle-beach-kenton',1)}°C at ${l('middle-beach-kenton','Kenton-on-Sea')}. The warm Agulhas Current runs close to the shore along the Wild Coast and moves further out as you go south.</p>`]]}})
 ]},
// ==================== Durban, the North Coast and the South Coast ====================
durban:{
 crumb:'Durban beaches',the:'the KwaZulu-Natal coast',on:'on the KwaZulu-Natal coast',winds:[{n:'north-easter',s:'north-easter',a:'a north-easter'},{...SOUTH[1],n:'southerly or south-wester'},{n:'westerly or berg wind',s:'westerly',a:'a westerly'}],province:b=>b.id==='mzamba'?'Eastern Cape':'KwaZulu-Natal',
 water:'/durban-water-temperature',
 hubs:{Durban:['durban-beaches','Durban beachfront','on Durban’s beachfront'],Umhlanga:['umhlanga-beaches','Umhlanga and uMdloti','around Umhlanga'],Ballito:['ballito-beaches','Ballito and the North Coast','around Ballito'],Amanzimtoti:['amanzimtoti-beaches','Amanzimtoti and the Bluff','around Amanzimtoti and the Bluff'],'South Coast':['south-coast-beaches','South Coast','on the South Coast'],'Elephant Coast':['elephant-coast-beaches','Elephant Coast and Zululand','on the Elephant Coast and in Zululand']},
 front:{h1:'Best Durban beaches',title:'Durban beach weather today: wind, sea & the best beaches',region:'Durban',
  desc:k=>`Which Durban beach is best today? Wind, rain, sea temperature, waves and low tide, hour by hour, for ${k.beachCount} beaches and ${k.poolCount} tidal pools from Kosi Bay and Ballito to Margate and Port Edward.`,
  find:k=>{const l=L(k),ls=LS(k),B=k.BEACHES.filter(b=>b.r==='Durban');return ['Which Durban beach is out of the wind?',`<p>In a south-wester, the ones next to the harbour: ${ls(['point-beach','ushaka-beach'])}. The harbour wall and the Point keep most of it off, and the sea is flatter there too. Nothing on the beachfront hides from a north-easter.</p><p>So the time of day matters more than the beach. In summer, Durban’s beachfront was calm and dry ${k.often(k.av(B,k.SUMMER,[0]))} between 8am and 11am, and ${k.often(k.av(B,k.SUMMER,[2]))} between 2pm and 6pm. Further out, ${l('thompsons-bay')} near Ballito and ${l('uvongo')} on the South Coast are the best sheltered.</p>`]},
  more:k=>{const l=L(k),ls=LS(k),F=k.FACTS;return [
   ['Is the beach open today?',`<p>Check with the City before you go. It tests the water at 23 bathing beaches and closes one when the result is bad, which happens most often after heavy rain. A beach also closes when rough seas take its shark nets, as they did at ${l('doonside')} on 26 December 2026.</p><p>On this site those beaches are ${ls(k.BEACHES.filter(b=>F[b.id].et).map(b=>b.id))}. The latest notices are on ${k.ext(CITY_ETHEKWINI,'the City of eThekwini’s website')}.</p>`],
   ['Which beaches have shark nets?',`<p>The KwaZulu-Natal Sharks Board keeps nets or drumlines at 37 beaches between Richards Bay and Port Edward. They lower the risk but they aren’t a fence, so swim where the lifeguards are, between the flags. ${ls(['virginia-beach','glenashley','la-lucia','umhlanga-lagoon'])} have neither, and nor does any beach north of Richards Bay.</p>`]]}},
 guides:[
  region('umhlanga-beaches','Umhlanga','Umhlanga and uMdloti',{tease:'Where to swim, and the pools behind the rocks when the surf is big.',
   title:'Umhlanga beach weather today: wind, sea temperature & tides',h1:'Umhlanga beaches today',
   lead:'Umhlanga, uMdloti and the beaches up to Westbrook: open sand and strong surf, with a few pools behind the rocks where anyone can swim.',
   more:k=>{const l=L(k),ls=LS(k),B=k.BEACHES.filter(b=>b.r==='Umhlanga');return [
    ['Where is the best place to swim in Umhlanga?',`<p>At ${l('umhlanga-main','Main Beach')} or ${l('bronze-beach','Bronze Beach')}, in the marked areas. With small children, or when the surf is big, use ${l('grannys-pool-umhlanga','Granny’s Pool')}, which is shallow at low tide and has rocks around it. In uMdloti, the ${l('umdloti-pool','tidal pool')} does the same job.</p>`],
    ['Is any Umhlanga beach out of the wind?',`<p>Not really. They all face the open sea, and the summer wind blows along them from one side or the other. ${l('grannys-pool-umhlanga','Granny’s Pool')} loses a little of it.</p><p>Go early instead. In summer these beaches were calm and dry ${k.often(k.av(B,k.SUMMER,[0]))} between 8am and 11am, and ${k.often(k.av(B,k.SUMMER,[2]))} between 2pm and 6pm. In June and July the mornings were calm ${k.often(k.av(B,[5,6],[0]))}.</p>`],
    ['Is the water clean?',`<p>The City of eThekwini tests it at ${ls(['umhlanga-main','bronze-beach','umdloti','westbrook'])}, and closes a beach when the result is bad. Independent tests found poor water at Westbrook in December 2026. The latest notices are on ${k.ext(CITY_ETHEKWINI,'the City’s website')}, and it’s best to stay out of the sea for a day or two after heavy rain.</p>`]]}}),
  region('ballito-beaches','Ballito','Ballito and the North Coast',{tease:'The best-sheltered cove near Durban, and the pools beside it.',
   title:'Ballito beach weather today: wind, sea temperature & tides',h1:'Ballito beaches today',
   lead:'From Salmon Bay at the southern end of Ballito’s promenade up to Zinkwazi: coves, tidal pools and long, empty sand.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which Ballito beach is out of the wind?',`<p>${l('thompsons-bay')}. It’s a small cove at the foot of a steep hill with rocks at both ends, so it gets some shelter from every side. In summer it was calm and dry ${am(k,'thompsons-bay')} between 8am and 11am, against ${am(k,'willard-beach').replace('about ','')} at ${l('willard-beach')}. ${l('charlies-pool')}, the big tidal pool at its southern end, is nearly as good.</p>`],
    ['What’s behind the Hole in the Wall?',`<p>Two small beaches that you can only reach through a gap in the rock at the southern end of ${l('thompsons-bay')}. Go through while the tide is going out, and come back well before it’s high: the waves fill the gap. Low tide is on ${l('thompsons-bay','the beach’s page')}.</p>`],
    ['Which beaches have lifeguards?',`<p>${ls(['clarke-bay','willard-beach','thompsons-bay','salt-rock','tinley-manor','blythedale','zinkwazi'])}, according to the North Coast Courier in December 2026. ${ls(['willard-beach','thompsons-bay','salt-rock'])} have ${BF} status for 2026/27.</p>`],
    ['Where are the tidal pools?',`<p>${ls(['ballito-pool','charlies-pool','salt-rock-pool','grannys-pool-salt-rock'])}. There are smaller ones at ${ls(['shakas-rock','tinley-manor'])}. See every <a href="/kzn-tidal-pools">tidal pool in KwaZulu-Natal</a>.</p>`]]}}),
  region('amanzimtoti-beaches','Amanzimtoti','Amanzimtoti and the Bluff',{tease:'Surf, tidal pools, and why to check that your beach is open.',
   title:'Amanzimtoti & Bluff beach weather today: wind, sea & tides',h1:'Amanzimtoti and Bluff beaches today',
   desc:'Beach weather today for Amanzimtoti, the Bluff, Warner Beach and Umkomaas: hourly wind, rain, waves, sea temperature and low tide, beach by beach.',
   lead:'South of the harbour: the green ridge of the Bluff, the long beach at Toti, and quieter sand down to Umkomaas.',
   more:k=>{const l=L(k),ls=LS(k),B=k.BEACHES.filter(b=>b.r==='Amanzimtoti');return [
    ['Is the beach open?',`<p>Check first. At the end of December 2026, ${l('doonside')} was closed because rough seas had washed away its shark nets, and ${l('reunion')} because of poor water quality. The latest notices are on ${k.ext(CITY_ETHEKWINI,'the City of eThekwini’s website')}.</p>`],
    ['Is any of these beaches out of the wind?',`<p>None of them hides from the two summer winds, which blow along this coast from the north-east or the south-west. The ridge shelters ${ls(['brighton-beach','ansteys'])} from a westerly, but that’s mostly a winter wind.</p><p>Go early, or go in winter. These beaches were calm and dry ${k.often(k.av(B,k.SUMMER,[0]))} on summer mornings, and ${k.often(k.av(B,[4,5,6],[0]))} on mornings from May to July.</p>`],
    ['Where can children swim?',`<p>In the tidal pools at ${l('nyoni-rocks','Nyoni Rocks')}, ${l('warner-pool','Warner Beach')} and ${l('brighton-beach-pool','Brighton Beach')}. ${l('ansteys','Anstey’s')} has a paddling pool, and there’s a public swimming pool beside ${l('pipeline','Pipeline')}.</p>`]]}}),
  region('south-coast-beaches','South Coast','KZN South Coast',{tease:'Scottburgh to Port Edward: ten Blue Flags and a string of tidal pools.',
   title:'South Coast beach weather today: Margate to Scottburgh',h1:'South Coast beaches today',
   desc:'Which KZN South Coast beach is best today? Hourly wind, rain, waves, sea temperature and low tide for Margate, Uvongo, Scottburgh, Port Edward and more.',
   lead:'Scottburgh to Port Edward: one village after another, each with its own beach, and ten of them with full Blue Flag status.',
   more:k=>{const l=L(k),ls=LS(k);return [
    ['Which South Coast beach is out of the wind?',`<p>${l('uvongo')} is the best of them. The cliffs at the river mouth take some of both summer winds, and it was calm and dry ${am(k,'uvongo')} on summer mornings, against ${am(k,'margate').replace('about ','')} at ${l('margate')} next door.</p><p>Otherwise it depends on the wind. In a north-easter, try ${ls(['glenmore','lucien-beach'])}. In a south-wester, try ${ls(['leisure-bay','rocky-bay','banana-beach'])}.</p>`],
    ['Which beaches have Blue Flag status?',`<p>Ten for 2026/27: ${ls(['trafalgar','marina-beach','st-michaels','southport','umzumbe','hibberdene','bazley','pennington','preston-beach','rocky-bay'])}. ${ls(['port-edward','ramsgate','lucien-beach','umtentweni','mtwalume','scottburgh'])} are pilot sites, working towards it.</p>`],
    ['Where are the tidal pools?',`<p>All along the coast. The biggest are ${l('walpole-pool','Walpole Bay')} in Margate, ${l('st-michaels-pool','St Michael’s')} and ${l('mtwalume-pool','Mtwalume')}. For toddlers, go to ${l('grannys-pool-southbroom','Granny’s Pool')} in Southbroom. See every <a href="/kzn-tidal-pools">tidal pool in KwaZulu-Natal</a>, with today’s wind and low tide.</p>`]]}}),
  region('elephant-coast-beaches','Elephant Coast','Elephant Coast and Zululand',{tease:'Sodwana Bay, Cape Vidal and Kosi Bay: where to swim, and where you need a 4x4.',
   title:'Sodwana Bay, St Lucia & Cape Vidal beach weather today',h1:'Elephant Coast and Zululand beaches today',
   desc:'Beach weather on the Elephant Coast today: Sodwana Bay, St Lucia, Cape Vidal, Kosi Bay and Richards Bay. Hourly wind, rain, waves, sea temperature and low tide.',
   lead:'Zululand’s beaches run from the Tugela River to Richards Bay. The Elephant Coast takes over at St Lucia and goes up to the Mozambique border, with coral reefs, turtles, high forested dunes and the warmest sea in the country.',
   more:k=>{const l=L(k),ls=LS(k),B=k.BEACHES.filter(b=>b.r==='Elephant Coast');return [
    ['Where can you swim?',`<p>${l('alkantstrand','Alkantstrand')} in Richards Bay is the easy choice, with lifeguards and shark nets. ${l('cape-vidal')} is the best of the wild ones, because a reef close to the shore calms the water. At ${l('sodwana-bay')} people swim and snorkel next to where the dive boats launch.</p><p>There are no shark nets north of Richards Bay. Never swim in or near the river mouth at ${l('st-lucia')}, which has hippos, crocodiles and sharks, or in the river at ${l('mtunzini')}.</p>`],
    ['Which beach is out of the wind?',`<p>In a south-wester, ${ls(['cape-vidal','mabibi','black-rock'])}: the high dunes and the points take a good part of it. Nothing north of St Lucia hides from a north-easter, which blows straight in from the sea.</p><p>So go early. In summer these beaches were calm and dry ${k.often(k.av(B,k.SUMMER,[0]))} between 8am and 11am, and ${k.often(k.av(B,k.SUMMER,[2]))} between 2pm and 6pm.</p>`],
    ['Where do you need a 4x4?',`<p>At ${ls(['mabibi','lala-nek','rocktail-bay','black-rock','bhanga-nek','kosi-bay-mouth'])}. The last part of the road to each of them is deep, soft sand. You can drive an ordinary car to the others.</p><p>Everything from ${l('st-lucia')} northwards is in the iSimangaliso Wetland Park, so you pay at a gate for most of these beaches. Ask about permits before you set off for ${l('kosi-bay-mouth')}.</p>`],
    ['When can you see turtles?',`<p>Loggerhead and leatherback turtles come up onto the beaches between ${l('mabibi')} and ${l('kosi-bay-mouth','Kosi Bay')} to lay their eggs on summer nights, from about November to January. The young ones hatch from about January to March. Go with a licensed guide, because lights and noise send the turtles back into the sea.</p>`]]}}),
  {slug:'kzn-tidal-pools',nav:'KZN tidal pools',tease:'Every pool from Trafalgar to Salt Rock, with today’s low tide.',
   title:'KZN tidal pools: Ballito to Margate, with today’s low tide',h1:'KwaZulu-Natal tidal pools today',
   desc:'Tidal pools in KwaZulu-Natal, from Salt Rock and Ballito to Uvongo, Margate and Southbroom: which are calm right now, and when low tide is.',
   make(k){const P=k.BEACHES.filter(b=>b.t==='pool').sort((a,b)=>a.lon-b.lon),l=L(k),ls=LS(k),by=[['Ballito and Salt Rock','Ballito'],['Umhlanga and uMdloti','Umhlanga'],['Amanzimtoti and the Bluff','Amanzimtoti'],['South Coast','South Coast']];
    return {ids:P.map(b=>b.id),lead:'When the surf is big or the flags are down, a tidal pool is the easiest place to swim on this coast. These are the calmest ones right now.',
     live:liveList(k,{ids:P.map(b=>b.id).join(' '),what:'tidal pools',n:'10'}),
     body:[...by.map(([n,r])=>[n,`<ul class="plain spots">${P.filter(b=>b.r===r).map(b=>`<li><b>${k.link(b)}</b><br>${k.esc(k.FACTS[b.id].i)}</li>`).join('')}</ul>`]),
      ['Beaches with a pool next to them',`<p>These have a tidal pool on or beside the beach: ${ls(['tinley-manor','shakas-rock','scottburgh','preston-beach','pennington','umzumbe','southport','umtentweni'])}. At ${l('palm-beach')} there’s a big natural pool in the rocks.</p>`],
      k.poolTips()]}}},
  secret('kzn-secret-beaches','Secret beaches in KwaZulu-Natal',{tease:'Hidden coves, quiet villages and rock pools away from the crowds.',
   title:'Secret beaches near Durban, Ballito & the South Coast',h1:'Secret beaches in KwaZulu-Natal',
   desc:'Quiet and hidden beaches near Durban, Ballito and on the KZN South Coast: what each one is like, when the tide is low, and which are calm today.',
   lead:n=>`Everyone knows Umhlanga, Willard and Margate. These ${n} spots, from Kosi Bay in the north to Ivy Beach in the south, are where you go when you’d rather not queue for a parking place.`,
   more:k=>{const l=L(k);return [['The two beaches behind the rock',`<p>The best-kept secret is next to one of the busiest coves. At the southern end of ${l('thompsons-bay')}, a hole in the rock leads through to two small beaches. Only go through at low tide.</p>`]]}}),
  water('durban-water-temperature','Durban sea temperature',{tease:'How warm the sea is today from Ballito to Margate, and month by month.',
   title:'Durban sea temperature today, with monthly averages',h1:'Durban sea temperature today',
   desc:'How warm is the sea in Durban today? Water temperature for Durban, Umhlanga, Ballito, Scottburgh and Margate, with averages for every month of the year.',
   lead:k=>`Durban’s sea is warm enough for a swim all year. It averages about ${T(k,'north-beach',1)}°C in February and never falls much below ${T(k,'north-beach',7)}°C, not even in August.`,
   more:k=>{const l=L(k);return [
    ['When is the sea warmest in Durban?',`<p>From December to April, at ${T(k,'north-beach',11)} to ${Math.max(...[11,0,1,2,3].map(m=>T(k,'north-beach',m)))}°C. The coolest months are August and September, at about ${T(k,'north-beach',8)}°C. That’s nearly as warm as Mossel Bay gets in the middle of summer.</p>`],
    ['Where is the sea warmest?',`<p>In the far north. At ${l('sodwana-bay')} it averages about ${T(k,'sodwana-bay',1)}°C in February and still ${T(k,'sodwana-bay',7)}°C in August, which is the warmest sea on this site.</p>`],
    ['Is the South Coast as warm as Ballito?',`<p>Yes, or as good as. In February the sea averages about ${T(k,'willard-beach',1)}°C at ${l('willard-beach','Ballito')} and ${T(k,'margate',1)}°C at ${l('margate')}. In August it’s ${T(k,'willard-beach',7)}°C at ${T(k,'willard-beach',7)===T(k,'margate',7)?'both':'Ballito and '+T(k,'margate',7)+'°C at Margate'}.</p>`],
    ['Why is it so much warmer than Cape Town?',`<p>The Agulhas Current brings warm water down the east coast from the tropics, close to the shore. On Cape Town’s Atlantic side the south-easter brings cold water up from below instead, which is why the <a href="/water-temperature">sea at Clifton</a> averages about ${k.anySea('clifton-4th',1)}°C in February.</p>`]]}})
 ]}
};
