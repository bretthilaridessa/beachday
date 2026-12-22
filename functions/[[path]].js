// Runs on Cloudflare for every page (not for images or code, see _routes.json). It fills in the live conditions before
// the page is sent, so the answer is there straight away, also for search engines that don't run the page's own code.
// If the forecast is slow or missing, the page is sent as it is and the browser fills it in (src/app.js).
import '../beaches.js';
import '../src/ui.js';
const {unpack}=globalThis.BD,{render,start,clock,dayWord}=globalThis.BDUI;
const HOME='beachday.co.za',CONDITIONS='https://alerts.beachday.co.za/conditions',LIFE=300;

export async function onRequest({request,env,waitUntil}){
  const url=new URL(request.url);
  // One address for each page: www and the Cloudflare address send people, and Google, to beachday.co.za
  if(url.hostname==='www.'+HOME||url.hostname==='beachday.pages.dev')return Response.redirect('https://'+HOME+url.pathname+url.search,301);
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
  const html=await page.text();
  try{
    // A redirect would lead back to this site and round in circles, so it counts as no answer
    const r=await fetch(env.CONDITIONS||CONDITIONS,{redirect:'manual',signal:AbortSignal.timeout(2500)});
    if(!r.ok)throw new Error('forecast '+r.status);
    const D=unpack(await r.json(),clock().date),S={...start(),region:'All'};
    const full=html.replace(/(<div class="live[^"]*" data-k="(\w+)"([^>]*)>)<!--live-->[\s\S]*?<!--\/live-->/g,(all,open,k,rest)=>{
      const o={};for(const [,a,v] of rest.matchAll(/data-(\w+)="([^"]*)"/g))o[a]=v;
      const inner=render(k,D,S,o);return inner?open.replace(' wait"','"')+inner:all})
      .replace('<span id="day">today</span>','<span id="day">'+dayWord(D,S.day)+'</span>');
    if(cache)waitUntil(cache.put(key,new Response(full,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age='+LIFE}})).catch(()=>{}));
    return new Response(full,{headers:head});
  }catch(e){console.error(String(e));return new Response(html,{headers:head})}
}
