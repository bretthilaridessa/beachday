// Runs on Cloudflare for every page (not for images or code, see _routes.json). It fills in the live conditions before
// the page is sent, so the answer is there straight away, also for search engines that don't run the page's own code.
// If the forecast is slow or missing, the page is sent as it is and the browser fills it in (src/app.js).
// /conditions?a=durban gives the browser the forecast for one coast (see pack and unpack in src/core.js).
import '../beaches.js';
import '../coasts.js';
import '../src/core.js';
import '../src/ui.js';
const HOME='beachday.co.za',SERVICE='https://alerts.beachday.co.za/conditions',LIFE=300,FRESH=900;
// Everything needed for one coast, made the first time someone asks for it
const made={},has=id=>Object.prototype.hasOwnProperty.call(globalThis.BDareas,id);
const coast=id=>made[id]||(made[id]=(BD=>({BD,UI:globalThis.BDui(BD)}))(globalThis.BDcore.make(globalThis.BDareas[id])));
const inTime=ms=>({redirect:'manual',signal:AbortSignal.timeout(ms)});

// The forecast for one coast, as text. Kept here for a quarter of an hour. It comes from beachday's own service, which
// asks Open-Meteo at most every 45 minutes, or straight from Open-Meteo if the service doesn't answer or doesn't know
// the coast. If neither answers, an older forecast is sent
const held={};
async function forecast(id,env,waitUntil){
  const {BD}=coast(id),now=Date.now(),slot=Math.floor(now/(FRESH*1e3)),cache=globalThis.caches&&caches.default;
  const key=n=>new Request('https://'+HOME+'/forecast/'+id+'-'+BD.AIR.length+'-'+BD.SEA.length+'/'+n),keep=text=>{held[id]={slot,text};return text};
  if(held[id]&&held[id].slot===slot)return held[id].text;
  const saved=n=>cache?cache.match(key(n)).then(r=>r&&r.text()).catch(()=>null):null;
  const ready=await saved(slot);if(ready)return keep(ready);
  let c=null;
  try{
    // A redirect would lead back to this site and round in circles, so it counts as no answer
    const r=await fetch((env.CONDITIONS||SERVICE)+'?a='+id,inTime(1500));if(r.ok){c=await r.json();if(!BD.fits(c))c=null}
  }catch(e){}
  if(!c)try{
    const [f,m]=await Promise.all(BD.forecastUrls(env.OM_KEY).map((u,i)=>fetch(u,inTime(6000)).then(r=>{if(r.ok)return r.json();if(i)return null;throw new Error('Open-Meteo '+r.status)}).catch(e=>{if(i)return null;throw e})));
    c=BD.pack(f,m);
  }catch(e){
    console.error(id+': '+e);
    for(let n=1;n<=16;n++){const old=await saved(slot-n);if(old)return old}
    if(held[id])return held[id].text;
    throw e;
  }
  const text=JSON.stringify(c);
  // Without the sea, keep it only here and try again for everyone else
  if(cache&&c.m.length)waitUntil(cache.put(key(slot),new Response(text,{headers:{'content-type':'application/json','cache-control':'public, max-age='+FRESH*16}})).catch(()=>{}));
  return keep(text);
}

// Pages that have a new address
const MOVED={'/zululand-beaches':'/elephant-coast-beaches'};
export async function onRequest({request,env,waitUntil}){
  const url=new URL(request.url);
  // One address for each page: www and the Cloudflare address send people, and Google, to beachday.co.za
  if(url.hostname==='www.'+HOME||url.hostname==='beachday.pages.dev')return Response.redirect('https://'+HOME+url.pathname+url.search,301);
  if(MOVED[url.pathname])return Response.redirect(url.origin+MOVED[url.pathname]+url.search,301);
  if(url.pathname==='/conditions'){
    const id=url.searchParams.get('a')||'cape',head={'content-type':'application/json','x-robots-tag':'noindex'};
    if(!has(id))return new Response('{"error":"unknown coast"}',{status:404,headers:head});
    try{return new Response(await forecast(id,env,waitUntil),{headers:{...head,'cache-control':'public, max-age=300'}})}
    catch(e){return new Response('{"error":"no forecast"}',{status:503,headers:{...head,'cache-control':'no-store'}})}
  }
  if(request.method!=='GET')return env.ASSETS.fetch(request);
  const page=await env.ASSETS.fetch(new Request(request.url,{redirect:'manual',headers:{accept:'text/html'}}));
  if(page.status===404&&/[A-Z]/.test(url.pathname))return Response.redirect('https://'+HOME+url.pathname.toLowerCase(),301);
  if(page.status!==200||!/^text\/html/.test(page.headers.get('content-type')||''))return page;
  const head=new Headers(page.headers);
  // Test copies of the site stay out of search results
  if(url.hostname.endsWith('.pages.dev'))head.set('x-robots-tag','noindex');
  // Keep a finished page for five minutes, or until a new version of the site is published
  const key=new Request('https://'+HOME+'/live'+url.pathname+'?v='+encodeURIComponent(page.headers.get('etag')||'')+'&t='+Math.floor(Date.now()/(LIFE*1e3)));
  const cache=globalThis.caches&&caches.default;
  head.delete('etag');head.delete('last-modified');head.delete('content-length');head.set('cache-control','public, max-age=0, must-revalidate');
  const kept=cache&&await cache.match(key).catch(()=>null);
  if(kept)return new Response(kept.body,{headers:head});
  const html=await page.text(),id=(/<body[^>]* data-area="(\w+)"/.exec(html)||[])[1];
  // Nothing on this page depends on the forecast
  if(!id||!has(id)||!html.includes('<!--live-->'))return new Response(html,{headers:head});
  try{
    const {BD,UI}=coast(id),{render,start,clock,dayWord}=UI;
    const text=await Promise.race([forecast(id,env,waitUntil),new Promise((_,no)=>setTimeout(()=>no(new Error('forecast took too long')),3000))]);
    const D=BD.unpack(JSON.parse(text),clock().date),S={...start(),region:'All'};
    const full=html.replace(/(<div class="live[^"]*" data-k="(\w+)"([^>]*)>)<!--live-->[\s\S]*?<!--\/live-->/g,(all,open,k,rest)=>{
      const o={};for(const [,a,v] of rest.matchAll(/data-(\w+)="([^"]*)"/g))o[a]=v;
      const inner=render(k,D,S,o);return inner?open.replace(' wait"','"')+inner:all})
      .replace('<span id="day">today</span>','<span id="day">'+dayWord(D,S.day)+'</span>');
    if(cache)waitUntil(cache.put(key,new Response(full,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age='+LIFE}})).catch(()=>{}));
    return new Response(full,{headers:head});
  }catch(e){console.error(String(e));return new Response(html,{headers:head})}
}
