// Lets the site open without a connection. Pages: always the latest from the network, or the last copy when offline.
// Files in /a/ have a version in their address, so a saved copy is always right.
const C='beachday-v6';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/icon.svg'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const keep=r=>{if(r.ok&&!r.redirected){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r};
  if(u.pathname.startsWith('/a/'))return e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(keep)));
  e.respondWith(fetch(e.request).then(keep).catch(()=>caches.match(e.request).then(m=>m||caches.match('/'))));
});
