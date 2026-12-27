// What happens in the browser: loads the forecast, keeps the live parts of the page up to date, draws the map,
// opens pages without a full reload, and runs the alerts sign-up. Each coast has its own copy with only its own beaches
// (see tools/pages.mjs), so a link to another coast loads that page in full
(()=>{
const {BEACHES,AREA,pack,unpack,fits,forecastUrls}=BD,{render,start,clock,rate,dayWord,hourName,COL,byId,inRegion,FAR}=BDUI;
// Address of the alerts sign-up service. While this is empty, alerts are hidden on the site.
// The service only takes sign-ups from beachday.co.za, so they are hidden on test copies of the site too
const ALERTS_URL=location.hostname.endsWith('.pages.dev')?'':'https://alerts.beachday.co.za/signup';
const FORECAST_URL='/conditions?a='+AREA.id;
const MAX_ALERTS=3;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const S={...start(),region:'All'};
let D=null,loadedAt=0,touched=false;

async function load(){
  const key='bd-c3-'+AREA.id,today=clock().date;
  try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&Date.now()-c.t<30*60e3&&c.d.d===today&&fits(c.d)){loadedAt=c.t;return unpack(c.d,today)}}catch(e){}
  // The forecast comes from beachday's own service, shared by all visitors. If that fails, ask Open-Meteo directly
  let c;
  try{const r=await fetch(FORECAST_URL);if(!r.ok)throw 0;c=await r.json();if(!fits(c))throw 0}
  catch(e){const u=forecastUrls(),[f,m]=await Promise.all([fetch(u[0]).then(r=>r.json()),fetch(u[1]).then(r=>r.json()).catch(()=>null)]);c=pack(f,m)}
  loadedAt=Date.now();
  try{localStorage.setItem(key,JSON.stringify({t:loadedAt,d:c}));localStorage.removeItem('bd-c2')}catch(e){}
  return unpack(c,today);
}
// Redraw everything that depends on the day, the hour or the forecast
function paint(){
  if(!D)return;
  for(const el of $$('.live')){
    const html=render(el.dataset.k,D,S,el.dataset);if(el._h===html)continue;
    const f=el.contains(document.activeElement)?document.activeElement.dataset:null,again=f&&(f.d!=null?'[data-d="'+f.d+'"]':f.h!=null?'[data-h="'+f.h+'"]':'');
    el.innerHTML=el._h=html;el.classList.remove('wait');if(again)$(again,el)?.focus({preventScroll:true});
  }
  const day=$('#day');if(day)day.textContent=dayWord(D,S.day);
  controls();pins();
}
function controls(){
  const h=$('#hour');if(h){h.value=S.hour;$('#hourOut').textContent=hourName(S.hour)}
  $$('#chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===S.region));
}
let queued=false;
const soon=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;paint()})}};

// ---- Map: only fetched when it is on screen, so beach pages stay quick on phones ----
let map,marks=[],wanted=false;
const add=(tag,o)=>new Promise((ok,no)=>{const e=Object.assign(document.createElement(tag),o);e.onload=ok;e.onerror=no;document.head.append(e)});
const beachId=()=>$('.live[data-k=beach]')?.dataset.id||'';
const guideIds=()=>{const e=$('.live[data-ids]'),g=$('.live[data-region]')?.dataset.region;return e?new Set(e.dataset.ids.split(' ')):g?new Set(BEACHES.filter(b=>b.r===g).map(b=>b.id)):null};
// The main beaches: the far ends of the coast would make everything else tiny
const near=b=>!FAR.has(b.r)&&!(AREA.out||[]).includes(b.id);
const homeBounds=()=>L.latLngBounds(BEACHES.filter(near).map(b=>[b.lat,b.lon]));
// These buttons are about a kind of beach, not a place, so the map shows only those
const KIND=['Tidal pools','Secret spots'];
async function needMap(){
  if(wanted)return;wanted=true;
  try{await Promise.all([add('link',{rel:'stylesheet',href:'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'}),add('script',{src:'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'})])}catch(e){return}
  map=L.map('map',{zoomControl:false,attributionControl:true,scrollWheelZoom:matchMedia('(hover:hover) and (pointer:fine)').matches,wheelPxPerZoomLevel:90}).fitBounds(homeBounds(),{padding:[20,20]});
  map.setMaxZoom(17);baseMap();
  const zc=()=>$('#map').classList.toggle('lo',map.getZoom()<12);map.on('zoomend',zc);zc();
  L.control.zoom({position:'bottomright'}).addTo(map);
  addEventListener('resize',()=>map.invalidateSize());
  pins();focusMap(false);nearHere();
}
// The map background comes from OpenFreeMap (free, no key). If it can't load or the browser can't draw it, use OpenStreetMap's own tiles
async function baseMap(){
  let gl=null,done=false;
  const plain=()=>{if(done)return;done=true;if(gl)try{map.removeLayer(gl)}catch(e){}
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map)};
  try{
    add('link',{rel:'stylesheet',href:'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.css'});
    await add('script',{src:'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.js'});
    await add('script',{src:'https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js'});
    const style=await fetch('https://tiles.openfreemap.org/styles/liberty').then(r=>{if(!r.ok)throw 0;return r.json()});
    style.layers.forEach(l=>{if(l.id==='water')l.paint={...l.paint,'fill-color':'#A9DDE6'}});
    gl=L.maplibreGL({style}).addTo(map);
    const m=gl.getMaplibreMap(),late=setTimeout(plain,12000);
    m.once('load',()=>{clearTimeout(late);done=true});
  }catch(e){plain()}
}
function pins(){
  if(!map||!D)return;
  const sel=beachId(),ids=guideIds()||(!sel&&$('#chips')&&KIND.includes(S.region)?new Set(BEACHES.filter(b=>inRegion(b,S.region)).map(b=>b.id)):null);
  BEACHES.forEach((b,bi)=>{
    const r=rate(D,bi,S.day,S.hour),c=COL[r.k];let m=marks[bi];
    if(!m){
      m=marks[bi]=L.marker([b.lat,b.lon],{icon:L.divIcon({className:'',iconSize:null,iconAnchor:innerWidth>=900?[13,13]:[11,11],html:'<div class="pin'+(b.t==='pool'?' pool':'')+'"><i></i><span>'+b.name+'</span></div>'}),title:b.name,keyboard:true}).on('click',()=>go('/'+b.id));
    }
    const show=!ids||ids.has(b.id);if(show!==map.hasLayer(m)){m._k='';if(show)m.addTo(map);else m.remove()}
    if(!show)return;
    const e=m.getElement(),i=$('i',e);
    if(m._k!==r.k){m._k=r.k;i.style.background=c[0];i.style.color=c[1];i.innerHTML=c[3];e.title=b.name+': '+c[2]}
    $('.pin',e).classList.toggle('sel',b.id===sel);m.setZIndexOffset(b.id===sel?1000:0);
  });
}
// The map can be hidden (beach pages on phones), and moving a hidden map breaks it
const shown=()=>map&&$('#map').offsetWidth>0;
let here='';
function focusMap(fly=true){
  const id=beachId();if(id)here=id;
  if(!shown())return;const b=BEACHES[byId.get(id)],ids=guideIds(),o={duration:.8,animate:fly};
  if(b)map.flyTo([b.lat,b.lon],Math.max(map.getZoom(),14),o);
  else if(ids)map.flyToBounds(L.latLngBounds(BEACHES.filter(x=>ids.has(x.id)).map(x=>[x.lat,x.lon])),{padding:[30,30],maxZoom:13,...o});
}
// Back on the map after looking at a beach on a phone: show the area around that beach
function nearHere(){const b=BEACHES[byId.get(here)];if(b&&!beachId()&&!guideIds()&&shown())map.setView([b.lat,b.lon],Math.max(map.getZoom(),13),{animate:false})}
const regionBounds=()=>L.latLngBounds(BEACHES.filter(b=>S.region==='All'?near(b):inRegion(b,S.region)).map(b=>[b.lat,b.lon]));

// ---- Moving between pages without a full reload, so the map stays where it is ----
const pages=new Map();
function page(path){
  const old=pages.get(path);if(old&&Date.now()-old.t<6e5)return old.p;
  const p=fetch(path).then(async r=>{
    if(!r.ok||!/html/.test(r.headers.get('content-type')))throw 0;
    const d=new DOMParser().parseFromString(await r.text(),'text/html'),v=$('#view',d);
    // Pages that show an email address load in full, because Cloudflare hides the address until its own code has run.
    // So do pages of another coast. Pages about the whole country belong to no coast and work everywhere
    if(!v||v.innerHTML.includes('/cdn-cgi/l/')||(d.body.dataset.area&&d.body.dataset.area!==AREA.id))throw 0;
    return {html:v.innerHTML,title:d.title,cls:d.body.className,can:$('link[rel=canonical]',d)?.href,where:$('#where',d)?.textContent};
  });
  pages.set(path,{t:Date.now(),p});p.catch(()=>pages.delete(path));return p;
}
let turn=0;
async function go(path,{push=true,y=0,fly=true}={}){
  const me=++turn,was=shown();let p;
  try{p=await page(path)}catch(e){location.href=path;return}
  if(me!==turn)return;
  if(push){history.replaceState({...history.state,y:scrollY},'');history.pushState({from:location.pathname},'',path)}
  $('#view').innerHTML=p.html;document.title=p.title;document.body.className=p.cls;if(p.can)$('link[rel=canonical]').href=p.can;
  if(p.where)place(p.where);
  paint();controls();ready();scrollTo(0,y);
  if(map){if(shown())map.invalidateSize();else map.stop()}
  if(fly){focusMap();if(!was)nearHere()}
}
history.scrollRestoration='manual';
addEventListener('popstate',e=>{if(!oldLink())go(location.pathname,{push:false,y:e.state?.y||0})});
// Older links like beachday.co.za/#/clifton-4th still work
function oldLink(){const id=location.hash.startsWith('#/')?location.hash.slice(2):'';if(!byId.has(id))return false;history.replaceState(null,'','/'+id);go('/'+id,{push:false});return true}
// data-x: the coast a link leads to
const inner=a=>a&&a.origin===location.origin&&!a.target&&!a.hash&&/^\/[a-z0-9-]*$/.test(a.pathname)&&a.pathname!=='/privacy'&&(!a.dataset.x||a.dataset.x===AREA.id)?a.pathname:null;
// The name at the top right, which opens the list of coasts. On that list it goes back to where you were
const place=t=>{const w=$('#where');$('span',w).textContent=t;w.setAttribute('aria-label',t+': choose another coast')};
document.addEventListener('pointerdown',e=>{const p=inner(e.target.closest('a[href]'));if(p&&p!==location.pathname)page(p).catch(()=>{})},{passive:true});
document.addEventListener('click',e=>{
  const t=e.target;let b;
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if((b=t.closest('[data-d]'))){S.day=+b.dataset.d;touched=true;return paint()}
  if((b=t.closest('[data-h]'))){S.hour=+b.dataset.h;touched=true;return paint()}
  if((b=t.closest('[data-r]'))){S.region=b.dataset.r;paint();if(shown())map.flyToBounds(regionBounds(),{padding:[30,30],maxZoom:13,duration:.8});return}
  if(t.closest('[data-more]')){const n=$$('.list .row').length;S.more=true;paint();$$('.list .row')[n]?.focus({preventScroll:true});return}
  if((b=t.closest('[data-al]')))return openAlerts(b.dataset.al);
  if(t.closest('[data-share]'))return share();
  if((b=t.closest('[data-mail]'))){e.preventDefault();location.href='mailto:hello@beachday.co.za?subject='+encodeURIComponent(b.dataset.mail);return}
  const a=t.closest('a[href]'),p=inner(a);if(!p)return;
  e.preventDefault();
  if(a.id==='where'&&p===location.pathname){if(history.state?.from)return history.back();return go($('#home').pathname)}
  if(a.id==='home'){Object.assign(S,start(),{region:'All',more:false});touched=false;
    here='';const all=()=>{if(shown())map.flyToBounds(homeBounds(),{padding:[20,20],duration:.8})};
    if(p!==location.pathname)go(p,{fly:false}).then(all);else{paint();scrollTo({top:0,behavior:'smooth'});all()}
    return}
  if(a.classList.contains('back')&&history.state?.from===p)return history.back();
  if(p!==location.pathname)go(p);
});
document.addEventListener('input',e=>{if(e.target.id==='hour'){S.hour=+e.target.value;touched=true;soon()}if(e.target.id==='find')find(e.target.value)});
// Searching the list of all beaches: hide the ones that don't match, whatever way the name is spelled
const flat=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'').replace(/ +/g,' ').trim();
function find(q){
  q=flat(q);document.body.classList.toggle('finding',!!q);let n=0;
  for(const g of $$('#every div')){let any=false;const all=q&&flat($('h3',g).textContent).includes(q);
    for(const li of $$('li',g)){const on=!q||all||flat(li.textContent).includes(q);li.hidden=!on;if(on){any=true;n++}}
    g.hidden=!any}
  $('#none').hidden=n>0;
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='find'&&e.target.value.trim())$('#every li:not([hidden]) a')?.click()});
async function share(){
  const t=($('.hd h1')?.firstChild.textContent||document.title).trim()+': '+($('.pill')?.textContent||'')+' · beachday',u=location.origin+location.pathname;
  if(navigator.share){try{await navigator.share({title:t,url:u})}catch(e){}}else window.open('https://wa.me/?text='+encodeURIComponent(t+' '+u),'_blank');
}
function ready(){$$('[data-al]').forEach(b=>b.hidden=!ALERTS_URL)}

// ---- Alerts sign-up ----
const picks=[];let box=null;
function dialog(){
  if(box)return box;
  document.body.insertAdjacentHTML('beforeend',`<dialog class="al" id="alerts" aria-labelledby="alT"><button type="button" class="x" id="alX" aria-label="Close">×</button>
<form id="alF" novalidate>
<h2 id="alT">Get beach alerts</h2>
<p>We’ll email you the evening before, when one of your beaches looks calm and dry.</p>
<label for="alS">Your beaches <span id="alN"></span></label>
<ul class="picks" id="alP"></ul>
<select id="alS" aria-describedby="alE1"></select><p class="err" id="alE1" role="alert"></p>
<label for="alM">Your email</label>
<input id="alM" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="alE2"><p class="err" id="alE2" role="alert"></p>
<button class="go" id="alG">Email me alerts</button>
<p class="fine">Free for up to 3 beaches. <b>beachday Pro</b>, with up to 20 beaches and your own alert rules, is coming soon. We only use your email for these alerts, and every email has an unsubscribe link. <a href="/privacy">Privacy</a></p>
</form>
<div id="alOk" tabindex="-1" hidden><h2>Check your email</h2><p id="alOkT"></p><button type="button" class="go" id="alD">Done</button><p class="fine">Nothing after a few minutes? Check your spam folder.</p></div>
</dialog>`);
  box=$('#alerts');
  $('#alX').onclick=$('#alD').onclick=()=>box.close();
  box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}});
  $('#alS').onchange=e=>addPick(e.target.value);
  $('#alP').onclick=e=>{const t=e.target.closest('button');if(t){picks.splice(picks.indexOf(t.dataset.x),1);$('#alE1').textContent='';renderPicks();$('#alS').focus()}};
  $('#alF').onsubmit=send;
  return box;
}
const nameOf=id=>BEACHES[byId.get(id)].name;
function renderPicks(){
  const full=picks.length>=MAX_ALERTS;
  $('#alN').textContent=picks.length+' of '+MAX_ALERTS;
  $('#alP').innerHTML=picks.map(id=>'<li>'+nameOf(id)+'<button type="button" data-x="'+id+'" aria-label="Remove '+nameOf(id)+'">×</button></li>').join('');
  $('#alS').disabled=full;
  $('#alS').innerHTML='<option value="">'+(full?'Remove one to choose another':picks.length?'Add another beach':'Choose a beach')+'</option>'+AREA.regions.map(r=>'<optgroup label="'+((AREA.labels||{})[r]||r)+'">'+BEACHES.filter(b=>b.r===r&&!picks.includes(b.id)).sort((a,b)=>a.name.localeCompare(b.name)).map(b=>'<option value="'+b.id+'">'+b.name+'</option>').join('')+'</optgroup>').join('');
}
function addPick(id){if(id&&!picks.includes(id)&&picks.length<MAX_ALERTS)picks.push(id);$('#alE1').textContent='';renderPicks()}
function openAlerts(id){
  dialog();$('#alF').hidden=false;$('#alOk').hidden=true;$('#alE2').textContent='';
  const full=id&&!picks.includes(id)&&picks.length>=MAX_ALERTS;addPick(id);
  if(full)$('#alE1').textContent='You already have '+MAX_ALERTS+' beaches. Remove one to add '+nameOf(id)+'.';
  box.showModal();
}
async function send(e){
  e.preventDefault();const m=$('#alM'),email=m.value.trim();
  $('#alE1').textContent=picks.length?'':'Choose at least one beach.';
  $('#alE2').textContent=email&&m.checkValidity()?'':'Enter a full email address, like name@example.com.';
  if(!picks.length)return $('#alS').focus();
  if($('#alE2').textContent)return m.focus();
  const g=$('#alG');g.disabled=true;g.textContent='Sending…';
  try{
    const r=await fetch(ALERTS_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,beaches:picks})});
    if(!r.ok)throw 0;
    $('#alOkT').textContent='We’ve sent a link to '+email+'. Click it to switch your alerts on.';
    $('#alF').hidden=true;$('#alOk').hidden=false;$('#alOk').focus();
  }catch(x){$('#alE2').textContent='That didn’t go through. Check your connection and try again.'}
  g.disabled=false;g.textContent='Email me alerts';
}

// ---- Start ----
oldLink();ready();controls();
load().then(d=>{D=d;paint();focusMap(false)}).catch(()=>{$$('.live .msg').forEach(e=>e.textContent='Could not load the forecast. Check your connection and try again.')});
// Coming back to the page later: fetch the latest forecast, and move on to the current hour unless a time was chosen
document.addEventListener('visibilitychange',()=>{if(document.hidden||!D||Date.now()-loadedAt<30*60e3)return;if(!touched)Object.assign(S,start());load().then(d=>{D=d;paint()}).catch(()=>{})});
const watch=()=>new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))needMap()},{rootMargin:'300px'}).observe($('#map'));
if(document.readyState==='complete')watch();else addEventListener('load',watch);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
})();
