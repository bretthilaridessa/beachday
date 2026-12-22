// Makes a page for every beach (beachday.co.za/clifton-4th and so on) from index.html, so each one
// can be found on Google, and lists them all on the home page and in sitemap.xml.
// Run it after changing index.html or beaches.js:   node tools/pages.mjs
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const SITE='https://beachday.co.za';
new Function(fs.readFileSync(path.join(root,'beaches.js'),'utf8'))();
const {BEACHES}=globalThis.BD;

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const between=(html,name,inner)=>{
  const re=new RegExp(`<!--${name}-->[\\s\\S]*?<!--/${name}-->`);
  if(!re.test(html))throw new Error('index.html is missing <!--'+name+'--> markers');
  return html.replace(re,()=>`<!--${name}-->${inner}<!--/${name}-->`);
};
const setMeta=(html,find,value)=>{
  if(!find.test(html))throw new Error('index.html is missing '+find);
  return html.replace(find,(m,a,b)=>a+value+b);
};

// How sheltered a beach is from each wind, in words
const LABELS=['South-easter','South-westerly or sea breeze','North-wester'];
const WINDS=['the south-easter','a south-westerly or westerly sea breeze','a north-wester'];
const level=f=>f<=.35?'well sheltered':f<=.65?'partly sheltered':f<=.85?'quite exposed':'exposed';
const sentence=s=>s.charAt(0).toUpperCase()+s.slice(1)+(/[.!?]$/.test(s)?'':'.');
const kind=b=>b.t==='pool'?'tidal pool':'beach';
const coast=b=>b.r==='Atlantic'?'the Atlantic Seaboard':b.r==='False Bay'?'False Bay':b.r==='Table Bay'?'the Table Bay coast':'the Overberg coast';
const km=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);return 2*R*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2))};
const nearby=b=>BEACHES.filter(o=>o!==b).map(o=>[o,km(b,o)]).sort((x,y)=>x[1]-y[1]).slice(0,6);
const best=b=>{const i=b.f.indexOf(Math.min(...b.f));return WINDS[i]};

function about(b){
  const rows=LABELS.map((w,i)=>`<li><b>${w}</b> (${level(b.f[i])}): ${esc(sentence(b.why[i]))}</li>`).join('');
  const near=nearby(b).map(([o,d])=>`<li><a href="/${o.id}">${esc(o.name)}</a> <span>${d<1?'under 1':Math.round(d)} km</span></li>`).join('');
  return `<section class="about" aria-labelledby="abT"><h1 id="abT">${esc(b.name)}: wind and shelter today</h1>`+
    `<p>${esc(b.name)} is a ${kind(b)} on ${coast(b)} in Cape Town. ${Math.min(...b.f)>.65?`It has little shelter from the wind, and is least exposed in ${best(b)}.`:`It is most sheltered in ${best(b)}.`} beachday rates it hour by hour from the live wind forecast, so you can see when it will be calm, breezy or windy today and over the next few days, along with the water temperature, UV, waves, tides and sunset.</p>`+
    `<ul class="shelter">${rows}</ul><h3>Nearby</h3><ul class="near">${near}</ul><p><a href="/">See every Cape Town beach</a></p></section>`;
}
function directory(){
  const groups=['Atlantic','False Bay','Table Bay','Overberg'].map(r=>{
    const list=BEACHES.filter(b=>b.r===r).sort((a,b)=>a.name.localeCompare(b.name));
    return `<h3>${r==='Atlantic'?'Atlantic Seaboard':r}</h3><ul>`+list.map(b=>`<li><a href="/${b.id}">${esc(b.name)}</a></li>`).join('')+'</ul>';
  }).join('');
  return `<details class="dir"><summary>All ${BEACHES.length} beaches and tidal pools</summary>${groups}</details>`;
}

let index=fs.readFileSync(path.join(root,'index.html'),'utf8');
// Cloudflare keeps beaches.js for hours, so its address changes whenever its contents do
const ver=createHash('sha256').update(fs.readFileSync(path.join(root,'beaches.js'))).digest('hex').slice(0,8);
if(!/<script src="beaches\.js[^"]*">/.test(index))throw new Error('index.html is missing beaches.js');
index=index.replace(/<script src="beaches\.js[^"]*">/,`<script src="beaches.js?v=${ver}">`);
// The alerts service uses beaches.js too, but only rebuilds when its own folder changes
const worker=path.join(root,'alerts/worker.js'),code=fs.readFileSync(worker,'utf8'),mark=/(\/\/ beaches\.js version: )\w+/;
if(!mark.test(code))throw new Error('alerts/worker.js is missing its beaches.js version line');
fs.writeFileSync(worker,code.replace(mark,(m,a)=>a+ver));
index=between(index,'beaches',directory());
index=between(index,'about','');
fs.writeFileSync(path.join(root,'index.html'),index);

for(const b of BEACHES){
  const url=SITE+'/'+b.id,title=`${b.name} wind today: is it calm? · beachday`;
  const desc=`Is ${b.name} windy today? Hour-by-hour wind on the ${kind(b)}, with shelter from the south-easter, water temperature, UV, waves and tides. ${sentence(b.why[0])}`.slice(0,300);
  const ld={'@context':'https://schema.org','@type':b.t==='pool'?'TouristAttraction':'Beach',name:b.name,url,
    geo:{'@type':'GeoCoordinates',latitude:b.lat,longitude:b.lon},address:{'@type':'PostalAddress',addressLocality:'Cape Town',addressRegion:'Western Cape',addressCountry:'ZA'}};
  let h=index;
  h=setMeta(h,/(<title>)[^<]*(<\/title>)/,esc(title));
  h=setMeta(h,/(<meta name="description" content=")[^"]*(">)/,esc(desc));
  h=setMeta(h,/(<meta property="og:title" content=")[^"]*(">)/,esc(title));
  h=setMeta(h,/(<meta property="og:description" content=")[^"]*(">)/,esc(desc));
  h=setMeta(h,/(<meta property="og:url" content=")[^"]*(">)/,url);
  h=setMeta(h,/(<link rel="canonical" href=")[^"]*(">)/,url);
  h=h.replace('</head>',`<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
  // The beach is the page's main heading, so the site name in the header is plain text here
  if(!h.includes('<h1>beachday</h1>'))throw new Error('index.html is missing the beachday heading');
  h=h.replace('<h1>beachday</h1>','<span class="brand">beachday</span>');
  h=between(h,'about',about(b));
  fs.writeFileSync(path.join(root,b.id+'.html'),h);
}

const day=new Date().toISOString().slice(0,10);
const urls=[[SITE+'/','hourly','1.0'],...BEACHES.map(b=>[SITE+'/'+b.id,'hourly','0.8']),[SITE+'/privacy.html','yearly','0.2']];
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  urls.map(([u,f,p])=>`  <url><loc>${u}</loc><lastmod>${day}</lastmod><changefreq>${f}</changefreq><priority>${p}</priority></url>`).join('\n')+'\n</urlset>\n');
console.log('Made '+BEACHES.length+' beach pages and sitemap.xml with '+urls.length+' addresses');
