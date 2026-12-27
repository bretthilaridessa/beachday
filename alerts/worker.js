// beachday alerts: sign-ups, confirmations and the evening email, and the forecast that the website shows.
// beaches.js, coasts.js and src/core.js are copies of the files on the main branch: keep them the same.
import '../beaches.js';
import '../coasts.js';
import '../src/core.js';
// Every coast, and all their beaches together. coast: which one a beach belongs to
const COASTS=Object.fromEntries(Object.entries(globalThis.BDareas).map(([id,A])=>[id,globalThis.BDcore.make(A)]));
const BEACHES=Object.entries(COASTS).flatMap(([id,BD])=>BD.BEACHES.map(b=>({...b,coast:id})));
const {windName}=globalThis.BDcore,rateHour=(b,x,i)=>COASTS[b.coast].rateHour(b,x,i);
import {payOn,processUrl,passEnd,checkout,verify,cancelSub} from './pay.js';
const PLANS={
  month:{amount:'29.00',name:'beachday Pro, monthly',sub:true},
  pass:{amount:'149.00',name:'beachday Pro summer pass',sub:false}
};
const DAYS_PAID=35*864e5; // a month plus a few days' grace in case a payment is a little late
const MAX=3,MAX_PRO=20,MIN_HOURS=3,FIRST=8,LAST=18;
// Default rules, which free subscribers always use. Pro subscribers can change them
const DEF={days:[0,1,2,3,4,5,6],from:FIRST,to:LAST,min:MIN_HOURS,temp:null,wind:null,change:true,weekend:true};
const parse=t=>{try{return JSON.parse(t||'null')}catch{return null}};
const rulesOf=row=>row&&row.plan==='pro'?{...DEF,...(parse(row.rules)||{})}:DEF;
const rulesKey=r=>[r.from,r.to,r.min,r.temp,r.wind].join();
const sastDate=(ms,plus=0)=>new Date(ms+2*36e5+plus*864e5).toISOString().slice(0,10); // South Africa is always UTC+2
const weekday=date=>new Date(date+'T12:00Z').getUTCDay();
const longDay=date=>new Date(date+'T12:00Z').toLocaleDateString('en-ZA',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const RESEND_AFTER=5*60e3,LINK_LIFE=48*36e5,PENDING_LIFE=7*864e5;
const byId=new Map(BEACHES.map(b=>[b.id,b]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hour=h=>h===12?'12pm':h>12?(h-12)+'pm':h+'am';
const names=ids=>ids.map(i=>byId.get(i).name);
const cleanBeaches=a=>Array.isArray(a)?[...new Set(a)].filter(i=>byId.has(i)):[];

// Links carry a signature, so nobody can guess or alter one
// The signing secret is made by the service itself on first use and kept in its database
async function linkSecret(env){
  if(env.LINK_SECRET)return env.LINK_SECRET;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT NOT NULL)').run();
  const fresh=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
  await env.DB.prepare("INSERT OR IGNORE INTO settings(k,v) VALUES('link_secret',?)").bind(fresh).run();
  return (await env.DB.prepare("SELECT v FROM settings WHERE k='link_secret'").first()).v;
}
async function sign(env,text){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(await linkSecret(env)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const manageToken=async(env,id)=>id+'.'+await sign(env,'manage:'+id);
const confirmToken=async(env,id,at)=>id+'.'+at+'.'+await sign(env,'confirm:'+id+':'+at);
function same(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return !d}

let ready=false;
async function setup(env){
  if(ready)return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS subscribers(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,beaches TEXT,pending TEXT,pending_at INTEGER,created_at INTEGER NOT NULL,confirmed_at INTEGER,last_alert TEXT)').run();
  // Columns added for Pro. Adding one that already exists fails harmlessly
  for(const c of ["plan TEXT NOT NULL DEFAULT 'free'",'rules TEXT','alerted TEXT','last_change TEXT','last_weekend TEXT','pro_until INTEGER','pf_token TEXT','pf_kind TEXT'])
    await env.DB.prepare('ALTER TABLE subscribers ADD COLUMN '+c).run().catch(()=>{});
  // One row per payment, so a repeated notice from Payfast is only counted once
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS payments(pf_payment_id TEXT PRIMARY KEY,sub_id TEXT,kind TEXT,amount TEXT,status TEXT,at INTEGER NOT NULL)').run();
  ready=true;
}

async function sendBatch(env,mails,key){
  const r=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{authorization:'Bearer '+env.RESEND_KEY,'content-type':'application/json','idempotency-key':key},body:JSON.stringify(mails)});
  if(!r.ok)throw new Error('Email service answered '+r.status+': '+(await r.text()).slice(0,200));
}
const button=(href,text)=>`<p style="margin:24px 0"><a href="${esc(href)}" style="background:#C9452F;color:#fff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:24px;display:inline-block">${esc(text)}</a></p>`;
const mailHtml=(title,body,foot)=>`<!doctype html><html lang="en"><body style="margin:0;background:#FBF5EC;font-family:Arial,sans-serif;color:#0f1c26"><div style="max-width:520px;margin:0 auto;padding:24px"><p style="font-weight:700;color:#0E6E78;margin:0 0 16px">beachday</p><div style="background:#fff;border-radius:16px;padding:24px;font-size:16px;line-height:1.5"><h1 style="font-size:22px;line-height:1.25;margin:0 0 12px">${esc(title)}</h1>${body}</div><p style="font-size:12px;line-height:1.5;color:#4a5a66;margin:16px 8px">${foot}</p></div></body></html>`;

function confirmMail(env,email,ids,url){
  const list=names(ids).join(', ');
  return {from:env.FROM,to:[email],subject:'Confirm your beach alerts',
    html:mailHtml('Confirm your beach alerts',`<p style="margin:0">You asked for an email the evening before these beaches look calm and dry: <b>${esc(list)}</b>.</p>${button(url,'Turn on my alerts')}`,'This link works for 48 hours. If you didn’t ask for this, ignore this email and you won’t get any alerts.'),
    text:`You asked for an email the evening before these beaches look calm and dry: ${list}.\n\nTurn on your alerts: ${url}\n\nThis link works for 48 hours. If you didn't ask for this, ignore this email and you won't get any alerts.`};
}
const TONE={g:['#7DD8C0','#0b4a3d','calm'],a:['#FFCF5C','#4a3300','breezy'],r:['#FF8A78','#5c140b','windy'],w:['#B7CDE6','#17365c','rain']};
const range=(a,b)=>a===b?String(a):a+'–'+b;
// The rows shown for a beach. Anything the forecast doesn't have is left out
function metrics(g){
  return [['Air',`up to ${g.temp}°C`],
    g.water!=null&&['Water',`${g.water}°C`],
    ['Wind at the best time',`${range(...g.wind)} km/h`],
    ['Wind direction',g.dir],
    ['Strongest gusts',`${g.gust} km/h at ${hour(g.gustAt)}`],
    g.rain!=null&&['Chance of rain',g.rain+'%'],
    g.uv!=null&&['Peak UV',`${g.uv} at ${hour(g.uvAt)}`],
    g.wave!=null&&['Waves',`up to ${g.wave.toFixed(1)} m`],
    g.low!=null&&['Low tide','about '+hour(g.low)],
    g.high!=null&&['High tide','about '+hour(g.high)]].filter(Boolean);
}
function headsUp(g){
  return [g.b.no&&`Don’t swim here: ${g.b.no}.`,
    g.b.note&&sastDate(Date.now())<=g.b.note[0]&&g.b.note[1]+'.',
    g.uv>=8&&`${g.uv>=11?'Extreme':'Very high'} UV: cover up around ${hour(g.uvAt)}.`,
    g.water!=null&&g.water<16&&'Cold water: keep swims short.',
    g.wave>=2&&(g.b.t==='pool'?'Big swell: waves may wash over the pool wall.':'Big waves: take care in the water.'),
    g.gust>=40&&`Strong gusts around ${hour(g.gustAt)}.`].filter(Boolean);
}
function card(env,g){
  const rows=metrics(g),cell=r=>r?`<td width="50%" valign="top" style="padding:8px 8px 8px 0;border-top:1px solid #eee6da;font-size:15px;line-height:1.35"><span style="font-size:12px;color:#4a5a66">${esc(r[0])}</span><br><b>${esc(r[1])}</b></td>`:'<td width="50%" style="border-top:1px solid #eee6da"></td>';
  let grid='';for(let i=0;i<rows.length;i+=2)grid+=`<tr>${cell(rows[i])}${cell(rows[i+1])}</tr>`;
  const heads=headsUp(g);
  return `<div style="background:#fff;border-radius:16px;padding:20px;margin:0 0 14px"><h2 style="font-size:20px;line-height:1.25;margin:0"><a href="${esc(env.SITE+'/'+g.b.id)}" style="color:#0E6E78;text-decoration:none">${esc(g.b.name)}</a></h2>
<p style="margin:8px 0 14px;font-size:16px;line-height:1.4"><b>Best time: ${hour(g.from)} to ${hour(g.to)}</b><br><span style="font-size:14px;color:#4a5a66">Shelter: ${esc(g.why[0].toLowerCase()===g.why[0]||/^(Lion|Signal|Hangklip)/.test(g.why)?g.why:g.why[0].toLowerCase()+g.why.slice(1))}</span></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="2" style="table-layout:fixed"><tr>${g.hours.map(h=>`<td align="center" title="${TONE[h.k][2]}" style="background:${TONE[h.k][0]};color:${TONE[h.k][1]};border-radius:5px;font-size:12px;font-weight:700;height:30px">${h.eff}</td>`).join('')}</tr><tr>${g.hours.map(h=>`<td align="center" style="font-size:11px;color:#4a5a66;padding-top:3px">${h.h>12?h.h-12:h.h}</td>`).join('')}</tr></table>
<p style="margin:4px 0 14px;font-size:12px;color:#4a5a66">Wind on the beach in km/h, ${hour(g.hours[0].h)} to ${hour(g.hours[g.hours.length-1].h)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${grid}</table>${heads.length?`<p style="margin:10px 0 0;padding:10px 12px;background:#FDF3E4;border-radius:10px;font-size:14px;line-height:1.45">${heads.map(esc).join('<br>')}</p>`:''}</div>`;
}
function alertMail(env,email,good,day,tok,free=false){
  const base=env.BASE_URL,unsub=base+'/unsubscribe?t='+tok,manage=base+'/manage?t='+tok;
  // Free subscribers see a Pro link once payments are switched on
  const pro=free&&payOn(env)?`<br><a href="${esc(manage)}#pro" style="color:#0E6E78;font-weight:600">Get Pro: up to 20 beaches and your own rules</a>`:'',proText=free&&payOn(env)?`\nGet Pro, up to 20 beaches and your own rules: ${manage}`:'';
  const when=g=>hour(g.from)+' to '+hour(g.to),one=good.length===1,sun=good[0].sunset;
  const subject=one?`${good[0].b.name} looks calm tomorrow, ${when(good[0])}`:`${good.length} of your beaches look calm tomorrow`;
  const title=one?`${good[0].b.name} looks calm tomorrow`:`${good.length} of your beaches look calm tomorrow`;
  const sub=day+(sun?` · Sunset ${sun}`:'');
  const key=['g','a','r','w'].map(k=>`<span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${TONE[k][0]}"></span>&nbsp;${TONE[k][2][0].toUpperCase()+TONE[k][2].slice(1)}`).join('&ensp; ');
  return {from:env.FROM,to:[email],subject,
    headers:{'List-Unsubscribe':`<${unsub}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'},
    html:`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#FBF5EC;font-family:Arial,sans-serif;color:#0f1c26"><div style="max-width:520px;margin:0 auto;padding:20px 14px"><p style="font-weight:700;color:#0E6E78;margin:0 6px 10px">beachday</p><h1 style="font-size:24px;line-height:1.2;margin:0 6px 4px">${esc(title)}</h1><p style="margin:0 6px 10px;font-size:15px;color:#4a5a66">${esc(sub)}</p><p style="margin:0 6px 14px;font-size:12px;color:#4a5a66">${key}</p>${good.map(g=>card(env,g)).join('')}<div style="text-align:center">${button(env.SITE,'See the full forecast')}</div><p style="font-size:12px;line-height:1.5;color:#4a5a66;margin:16px 6px">This is a forecast and it can change. Tide times are approximate. Always check conditions and flags on the beach.<br><a href="${esc(manage)}" style="color:#0E6E78">Change my beaches</a> · <a href="${esc(unsub)}" style="color:#0E6E78">Unsubscribe</a>${pro}<br>Weather data by <a href="https://open-meteo.com/" style="color:#0E6E78">Open-Meteo.com</a></p></div></body></html>`,
    text:`${title}\n${sub}\n\n`+good.map(g=>`${g.b.name.toUpperCase()}\nBest time: ${when(g)}\nShelter: ${g.why}\n`+metrics(g).map(m=>m.join(': ')).join('\n')+'\nHour by hour: '+g.hours.map(h=>`${hour(h.h)} ${TONE[h.k][2]}`).join(', ')+headsUp(g).map(h=>'\n! '+h).join('')+'\n'+env.SITE+'/'+g.b.id).join('\n\n')+`\n\nThis is a forecast and it can change. Tide times are approximate. Always check conditions and flags on the beach.\n\nChange my beaches: ${manage}\nUnsubscribe: ${unsub}${proText}\nWeather data by Open-Meteo.com`};
}

function page(env,title,body,status=200){
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · beachday</title><style>body{margin:0;background:#FBF5EC;color:#0f1c26;font:16px/1.5 Inter,system-ui,sans-serif}main{max-width:440px;margin:0 auto;padding:40px 20px}.b{font-weight:700;color:#0E6E78;text-decoration:none}h1{font-size:26px;line-height:1.2;margin:20px 0 10px}select{display:block;width:100%;min-height:48px;margin:6px 0 16px;border:2px solid #8797a3;border-radius:12px;background:#fff;font:inherit;padding:0 10px}label{font-weight:600}h2{font-size:20px;margin:32px 0 6px}.plans form{margin:0}.alt{background:#0E6E78}button{width:100%;min-height:50px;border:0;border-radius:25px;background:#C9452F;color:#fff;font:600 16px Inter,system-ui,sans-serif;margin:12px 0;cursor:pointer}a{color:#0E6E78}:focus-visible{outline:3px solid #1f6fa8;outline-offset:2px}</style></head><body><main><a class="b" href="${esc(env.SITE)}">beachday</a><h1>${esc(title)}</h1>${body}</main></body></html>`,
    {status,headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','content-security-policy':"default-src 'none';style-src 'unsafe-inline';frame-ancestors 'none';base-uri 'none';form-action 'self' https://www.payfast.co.za https://sandbox.payfast.co.za"}});
}
const badLink=env=>page(env,'This link doesn’t work any more',`<p>It may have expired or been replaced by a newer one. You can <a href="${esc(env.SITE)}">sign up again on beachday</a>.</p>`,400);

async function signup(req,env,base){
  const site=new URL(env.SITE),origin=req.headers.get('origin')||'';
  const allowed=[site.origin,site.protocol+'//www.'+site.host];
  const cors={'access-control-allow-origin':allowed.includes(origin)?origin:site.origin,vary:'Origin','access-control-allow-headers':'content-type','access-control-allow-methods':'POST'};
  const reply=(o,status=200)=>Response.json(o,{status,headers:cors});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return reply({error:'method'},405);
  if(!allowed.includes(origin))return reply({error:'origin'},403);
  if(env.LIMIT&&!(await env.LIMIT.limit({key:req.headers.get('cf-connecting-ip')||'none'})).success)return reply({error:'slow down'},429);
  let d;try{d=JSON.parse((await req.text()).slice(0,2000))}catch{return reply({error:'json'},400)}
  const email=String(d?.email||'').trim().toLowerCase(),ids=cleanBeaches(d?.beaches);
  if(email.length>254||!/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/.test(email))return reply({error:'email'},400);
  if(!ids.length||ids.length>MAX)return reply({error:'beaches'},400);
  await setup(env);
  const now=Date.now(),old=await env.DB.prepare('SELECT id,pending_at FROM subscribers WHERE email=?').bind(email).first();
  // A repeat within a few minutes updates the choice without sending another email
  if(old?.pending_at&&now-old.pending_at<RESEND_AFTER){await env.DB.prepare('UPDATE subscribers SET pending=? WHERE id=?').bind(JSON.stringify(ids),old.id).run();return reply({ok:true})}
  const id=old?.id||crypto.randomUUID();
  await sendBatch(env,[confirmMail(env,email,ids,base+'/confirm?t='+await confirmToken(env,id,now))],'confirm-'+id+'-'+now);
  await env.DB.prepare('INSERT INTO subscribers(id,email,pending,pending_at,created_at) VALUES(?1,?2,?3,?4,?4) ON CONFLICT(email) DO UPDATE SET pending=?3,pending_at=?4').bind(id,email,JSON.stringify(ids),now).run();
  return reply({ok:true});
}

async function confirm(req,env,url){
  const [id='',at='',sig='']=(url.searchParams.get('t')||'').split('.');
  if(!same(sig,await sign(env,'confirm:'+id+':'+at))||Date.now()-Number(at)>LINK_LIFE)return badLink(env);
  await setup(env);
  const row=await env.DB.prepare('SELECT pending,pending_at FROM subscribers WHERE id=?').bind(id).first();
  if(!row||!row.pending||String(row.pending_at)!==at)return badLink(env);
  const list='<ul>'+names(cleanBeaches(JSON.parse(row.pending))).map(n=>`<li>${esc(n)}</li>`).join('')+'</ul>';
  // Mail scanners open links by themselves, so turning alerts on takes a button press
  if(req.method!=='POST')return page(env,'Turn on your beach alerts',`<p>We’ll email you the evening before any of these look calm and dry:</p>${list}<form method="post"><button>Turn on my alerts</button></form>`);
  await env.DB.prepare('UPDATE subscribers SET beaches=pending,pending=NULL,pending_at=NULL,confirmed_at=? WHERE id=? AND pending_at=?').bind(Date.now(),id,Number(at)).run();
  return page(env,'Your alerts are on',`<p>We’ll email you at about 6pm when one of these looks calm and dry the next day:</p>${list}<p>No email means nothing on your list looks good. <a href="${esc(env.SITE)}">Back to beachday</a></p>`);
}

async function owner(env,url){
  const [id='',sig='']=(url.searchParams.get('t')||'').split('.');
  if(!same(sig,await sign(env,'manage:'+id)))return null;
  await setup(env);
  return {id,row:await env.DB.prepare('SELECT email,beaches,plan,rules,pro_until,pf_token,pf_kind FROM subscribers WHERE id=?').bind(id).first()};
}
const REGIONS=Object.values(COASTS).flatMap(BD=>BD.AREA.regions);
const byRegion=r=>BEACHES.filter(b=>b.r===r).sort((a,b)=>a.name.localeCompare(b.name));
const sel=(name,label,opts,val)=>`<div><label for="${name}">${label}</label><select id="${name}" name="${name}">`+opts.map(([v,t])=>`<option value="${v}"${String(v)===String(val??'')?' selected':''}>${esc(t)}</option>`).join('')+'</select></div>';
const box=(name,value,label,on)=>`<label class="ck"><input type="checkbox" name="${name}" value="${value}"${on?' checked':''}> ${esc(label)}</label>`;
const PRO_CSS='<style>.ck{display:flex;gap:10px;align-items:center;font-weight:500;min-height:44px;margin:4px 0}.ck input{flex:none;width:22px;height:22px;margin:0;accent-color:#0E6E78}fieldset{border:0;padding:0;margin:0 0 12px}legend{font-weight:700;font-size:18px;margin:20px 0 4px}details{border-top:1px solid #e3dccf;padding:4px 0}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}.grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.days{display:flex;flex-wrap:wrap;gap:0 14px}.note{color:#4a5a66;font-size:14px;margin:0}[role=alert]{color:#a3261a}</style>';
function proForm(ids,r){
  const n=h=>[h,hour(h)];
  return PRO_CSS+`<p class="note">beachday Pro: up to ${MAX_PRO} beaches and your own rules.</p>`+
    `<fieldset><legend>Your beaches</legend><p class="note">Choose up to ${MAX_PRO}. You have ${ids.length}.</p>`+
    REGIONS.map(rg=>{const list=byRegion(rg),on=list.filter(b=>ids.includes(b.id)).length;return `<details${on?' open':''}><summary>${rg}${on?` (${on})`:''}</summary>`+list.map(b=>box('b',b.id,b.name,ids.includes(b.id))).join('')+'</details>'}).join('')+'</fieldset>'+
    `<fieldset><legend>When to tell me</legend><p class="note">Days</p><div class="days">`+[1,2,3,4,5,6,0].map(d=>box('day',d,DAYS[d],r.days.includes(d))).join('')+'</div>'+
    `<div class="grid">${sel('from','From',[6,7,8,9,10,11,12].map(n),r.from)}${sel('to','Until',[14,15,16,17,18,19,20].map(n),r.to)}</div>`+
    sel('min','Calm for at least',[2,3,4,5,6].map(h=>[h,h+' hours']),r.min)+
    sel('temp','Air temperature',[['','Any'],...[18,20,22,24,26,28].map(t=>[t,t+'°C or warmer'])],r.temp)+
    sel('wind','Wind on the beach',[['','Any calm wind'],...[8,10,12].map(w=>[w,'Under '+w+' km/h'])],r.wind)+'</fieldset>'+
    `<fieldset><legend>Extra emails</legend>${box('change',1,'Warn me early in the morning if a beach from last night’s alert changes',r.change)}${box('weekend',1,'Find me a beach: the best beaches on your coast for the weekend, every Thursday',r.weekend)}</fieldset>`;
}
function readRules(f){
  const num=(k,ok)=>{const v=Number(f.get(k));return f.get(k)!==''&&ok.includes(v)?v:null};
  const days=[...new Set(f.getAll('day').map(Number))].filter(d=>d>=0&&d<=6);
  return {days:days.length?days:DEF.days,from:num('from',[6,7,8,9,10,11,12])??DEF.from,to:num('to',[14,15,16,17,18,19,20])??DEF.to,
    min:num('min',[2,3,4,5,6])??DEF.min,temp:num('temp',[18,20,22,24,26,28]),wind:num('wind',[8,10,12]),change:f.get('change')==='1',weekend:f.get('weekend')==='1'};
}
const longDate=ms=>new Date(ms-1).toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Johannesburg'});
const PRO_PITCH='Up to 20 beaches, your own rules (days, hours, temperature, wind), an early-morning warning if a beach changes, and the best beaches on your coast for the weekend every Thursday.';
// Upgrade buttons for a free subscriber. Each one is a form that goes straight to Payfast
async function upgrade(env,base,id,row,t){
  if(!row.email)return '';
  // Until Payfast is connected, Pro is shown as coming soon
  if(!payOn(env))return `<h2 id="pro">beachday Pro: coming soon</h2><p>${PRO_PITCH}</p><p class="note" style="font-size:14px;color:#4a5a66">It will cost R29 a month, or R149 for a summer pass until 31 March. We’ll let you know by email when it’s ready.</p>`;
  const now=Date.now(),kinds=passEnd(now)?['month','pass']:['month'];
  const forms=await Promise.all(kinds.map(async(kind,i)=>{
    const f=await checkout(env,base,PLANS,{id,email:row.email,kind,now,returnUrl:base+'/paid?t='+t,cancelUrl:base+'/manage?t='+t});
    return `<form method="post" action="${processUrl(env)}">`+f.map(([k,v])=>`<input type="hidden" name="${k}" value="${esc(v)}">`).join('')+`<button${i?' class="alt"':''}>${kind==='pass'?'Summer pass: R149 until 31 March':'Pro: R29 a month'}</button></form>`;
  }));
  return `<h2 id="pro">Get beachday Pro</h2><p>${PRO_PITCH}</p><div class="plans">${forms.join('')}</div><p class="note" style="font-size:14px;color:#4a5a66">You pay securely on Payfast. The monthly plan renews every month until you cancel, which you can do on this page at any time. The summer pass is a single payment and doesn’t renew.</p>`;
}
function proStatus(row,t){
  if(!row.pro_until)return '';
  if(row.pf_token)return `<p class="note">Pro renews every month. <form method="post" action="/cancel-pro?t=${esc(t)}" style="display:inline"><button style="all:unset;color:#0E6E78;text-decoration:underline;cursor:pointer">Cancel Pro</button></form></p>`;
  return `<p class="note">You have Pro until ${longDate(row.pro_until)}.</p>`;
}
async function manage(req,env,url,base){
  const o=await owner(env,url);if(!o||!o.row)return badLink(env);
  const t=url.searchParams.get('t');
  const pro=o.row.plan==='pro',max=pro?MAX_PRO:MAX;
  let ids=cleanBeaches(parse(o.row.beaches)),r=rulesOf(o.row),note='';
  if(req.method==='POST'){
    const f=await req.formData(),picked=cleanBeaches(f.getAll('b'));
    if(!picked.length)note='<p role="alert"><b>Choose at least one beach, or unsubscribe below.</b></p>';
    else if(picked.length>max)note=`<p role="alert"><b>You chose ${picked.length} beaches. Choose up to ${max}.</b></p>`;
    else{
      ids=picked;
      if(pro){r=readRules(f);await env.DB.prepare('UPDATE subscribers SET beaches=?,rules=? WHERE id=?').bind(JSON.stringify(ids),JSON.stringify(r),o.id).run()}
      else await env.DB.prepare('UPDATE subscribers SET beaches=? WHERE id=?').bind(JSON.stringify(ids),o.id).run();
      note='<p role="status"><b>Saved.</b></p>';
    }
  }
  const opts=v=>'<option value="">None</option>'+REGIONS.map(rg=>`<optgroup label="${rg}">`+byRegion(rg).map(b=>`<option value="${b.id}"${b.id===v?' selected':''}>${esc(b.name)}</option>`).join('')+'</optgroup>').join('');
  const form=pro?proForm(ids,r):[...Array(MAX)].map((_,i)=>`<label for="b${i}">Beach ${i+1}</label><select id="b${i}" name="b">${opts(ids[i])}</select>`).join('');
  return page(env,pro?'Your Pro settings':'Your beaches',note+(pro?proStatus(o.row,t):'')+'<form method="post">'+form+`<button>Save</button></form>`+(pro?'':await upgrade(env,base,o.id,o.row,t))+`<p><a href="/unsubscribe?t=${esc(t)}">Unsubscribe</a></p>`);
}
// Where Payfast sends people back to. The payment itself is only trusted from Payfast's notice
async function paid(env,url){
  const o=await owner(env,url);if(!o||!o.row)return badLink(env);
  const t=esc(url.searchParams.get('t'));
  if(o.row.plan==='pro')return page(env,'Welcome to beachday Pro',`<p>Pro is on. Choose up to 20 beaches and set your own rules.</p><p><a href="/manage?t=${t}">Open my Pro settings</a></p>`);
  return page(env,'Thank you',`<p>Pro switches on as soon as Payfast confirms your payment, usually within a minute. We’ll email you when it’s on.</p><p><a href="/manage?t=${t}">Open my settings</a></p>`);
}
async function cancelPro(req,env,url){
  const o=await owner(env,url);if(!o||!o.row||req.method!=='POST')return badLink(env);
  if(o.row.pf_token){await cancelSub(env,o.row.pf_token);await env.DB.prepare('UPDATE subscribers SET pf_token=NULL WHERE id=?').bind(o.id).run()}
  const until=o.row.pro_until?` You keep Pro until ${longDate(o.row.pro_until)}, then go back to 3 beaches.`:'';
  return page(env,'Pro won’t renew',`<p>We’ve cancelled your monthly payment, so you won’t be charged again.${until}</p><p><a href="/manage?t=${esc(url.searchParams.get('t'))}">Back to my settings</a></p>`);
}
function proOnMail(env,email,kind,until,tok){
  const manage=env.BASE_URL+'/manage?t='+tok,end=kind==='pass'?`It lasts until ${longDate(until)} and doesn’t renew.`:'It renews every month until you cancel on your settings page.';
  return {from:env.FROM,to:[email],subject:'beachday Pro is on',
    html:mailHtml('beachday Pro is on',`<p>Thank you! You can now choose up to 20 beaches and set your own rules. ${esc(end)}</p>${button(manage,'Choose my Pro beaches')}`,'Payfast emails your receipt separately.'),
    text:`beachday Pro is on\n\nThank you! You can now choose up to 20 beaches and set your own rules. ${end}\n\nChoose your Pro beaches: ${manage}\n\nPayfast emails your receipt separately.`};
}
// Payfast's payment notices
async function payfast(req,env){
  if(!payOn(env))return new Response(null,{status:404});
  if(req.method!=='POST')return new Response(null,{status:405});
  const v=await verify(env,req,(await req.text()).slice(0,10000),PLANS);
  if(v.bad){console.warn('Payfast notice refused: '+v.bad);return new Response('refused',{status:400})}
  const d=v.d,ok=()=>new Response('OK');
  await setup(env);
  const row=await env.DB.prepare('SELECT id,email,plan,pro_until,pf_token FROM subscribers WHERE id=?').bind(d.custom_str1||'').first();
  if(d.payment_status==='CANCELLED'){
    if(row&&d.token)await env.DB.prepare('UPDATE subscribers SET pf_token=NULL WHERE id=? AND pf_token=?').bind(row.id,d.token).run();
    return ok();
  }
  if(d.payment_status!=='COMPLETE')return ok();
  const fresh=await env.DB.prepare('INSERT OR IGNORE INTO payments(pf_payment_id,sub_id,kind,amount,status,at) VALUES(?,?,?,?,?,?)').bind(String(d.pf_payment_id),d.custom_str1||'',d.custom_str2,d.amount_gross,row?'ok':'no subscriber',Date.now()).run();
  if(!fresh.meta.changes)return ok();
  if(!row){
    // They unsubscribed while paying. Stop any future charges; the payment needs a refund by hand
    console.error('Payment '+d.pf_payment_id+' has no subscriber: refund it in Payfast');
    if(d.token)await cancelSub(env,d.token).catch(e=>console.error(e));
    return ok();
  }
  const now=Date.now(),kind=d.custom_str2;
  const until=Math.max(row.pro_until||0,kind==='pass'?(passEnd(now)||now+120*864e5):now+DAYS_PAID);
  await env.DB.prepare("UPDATE subscribers SET plan='pro',pro_until=?,pf_kind=?,pf_token=COALESCE(?,pf_token) WHERE id=?").bind(until,kind,kind==='month'?d.token||null:null,row.id).run();
  if(row.plan!=='pro')await sendBatch(env,[proOnMail(env,row.email,kind,until,await manageToken(env,row.id))],'pro-on-'+d.pf_payment_id).catch(e=>console.error(e));
  return ok();
}
// Pro that has run out goes back to the free plan and its first 3 beaches
function proEndMail(env,email,ids,tok){
  const manage=env.BASE_URL+'/manage?t='+tok,list=names(ids).join(', ');
  return {from:env.FROM,to:[email],subject:'Your beachday Pro has ended',
    html:mailHtml('Your beachday Pro has ended',`<p>Thanks for being a Pro member. You’ll keep getting free alerts for ${esc(list)}.</p>${button(manage,'Get Pro again')}`,'You can change your beaches or unsubscribe on the same page.'),
    text:`Your beachday Pro has ended\n\nThanks for being a Pro member. You'll keep getting free alerts for ${list}.\n\nGet Pro again or change your beaches: ${manage}`};
}
async function expire(env,now){
  await setup(env);
  const {results}=await env.DB.prepare("SELECT id,email,beaches FROM subscribers WHERE plan='pro' AND pro_until IS NOT NULL AND pro_until<?").bind(now).all();
  for(const s of results){
    const ids=cleanBeaches(parse(s.beaches)).slice(0,MAX);
    await env.DB.prepare("UPDATE subscribers SET plan='free',beaches=?,pf_token=NULL WHERE id=?").bind(JSON.stringify(ids),s.id).run();
    await sendBatch(env,[proEndMail(env,s.email,ids,await manageToken(env,s.id))],'pro-end-'+s.id+'-'+sastDate(now)).catch(e=>console.error(e));
  }
  if(results.length)console.log('Pro ended for '+results.length);
}
async function unsubscribe(req,env,url){
  const o=await owner(env,url);if(!o)return badLink(env);
  if(req.method!=='POST'&&o.row)return page(env,'Stop beach alerts?','<p>This deletes your email address and your beaches from our list.</p><form method="post"><button>Unsubscribe</button></form>');
  // Stop any monthly payment before forgetting the subscriber
  if(o.row?.pf_token)await cancelSub(env,o.row.pf_token);
  await env.DB.prepare('DELETE FROM subscribers WHERE id=?').bind(o.id).run();
  return page(env,'You’re unsubscribed','<p>We’ve deleted your email address and won’t send any more alerts.</p>');
}

// The website's forecast for one coast, in a small format: one reading for each forecast square and stretch of sea (see
// pack and unpack in src/core.js). It is fetched from Open-Meteo at most once every 45 minutes, kept in the database and
// shared by all visitors everywhere, so the number of calls stays under the free limit of 10 000 a day: 189 squares for
// the whole country, up to 32 times a day. If Open-Meteo doesn't answer, the last good forecast is sent instead
const FRESH=45*60e3,OLD=12*36e5;
async function latest(env,id,ctx){
  const BD=COASTS[id],cache=globalThis.caches?.default,key=new Request('https://forecast.cache/coast/'+id+'-'+BD.AIR.length+'-'+BD.SEA.length+'/'+Math.floor(Date.now()/3e5));
  const near=cache&&await cache.match(key).then(r=>r&&r.text()).catch(()=>null);
  if(near)return near;
  const keep=body=>{const p=cache?cache.put(key,new Response(body,{headers:{'cache-control':'public, max-age=300'}})).catch(()=>{}):null;if(p&&ctx?.waitUntil)ctx.waitUntil(p);return body};
  const row=await env.DB.prepare('SELECT at,body FROM forecasts WHERE id=?').bind(id).first().catch(async()=>{
    // The very first time, there is no table yet
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS forecasts(id TEXT PRIMARY KEY,at INTEGER NOT NULL,body TEXT NOT NULL)').run();return null});
  const now=Date.now(),fits=row&&BD.fits(parse(row.body));
  if(fits&&now-row.at<FRESH)return keep(row.body);
  try{
    // Two visitors can arrive at the same moment: only the first one fetches, the other gets the last forecast
    if(fits&&now-row.at<OLD){
      const mine=await env.DB.prepare('UPDATE forecasts SET at=? WHERE id=? AND at=?').bind(now-FRESH+6e4,id,row.at).run();
      if(!mine.meta.changes)return row.body;
    }
    const [w,s]=BD.forecastUrls(env.OM_KEY),wait=()=>({signal:AbortSignal.timeout(8000)});
    const [f,m]=await Promise.all([
      fetch(w,wait()).then(r=>{if(!r.ok)throw new Error('Weather forecast answered '+r.status);return r.json()}),
      fetch(s,wait()).then(r=>r.ok?r.json():null).catch(()=>null)
    ]);
    const c=BD.pack(f,m);
    // No sea this time: use the sea from the last forecast of the same day
    if(!c.m.length&&fits){const old=parse(row.body);if(old.d===c.d)c.m=old.m}
    const body=JSON.stringify(c);
    await env.DB.prepare('INSERT INTO forecasts(id,at,body) VALUES(?1,?2,?3) ON CONFLICT(id) DO UPDATE SET at=?2,body=?3').bind(id,c.m.length?now:now-FRESH+3e5,body).run();
    return keep(body);
  }catch(e){
    console.error(id+': '+e);
    if(fits&&now-row.at<OLD)return row.body;
    throw e;
  }
}
async function conditions(env,url,origin,ctx){
  const site=new URL(env.SITE),a=url.searchParams.get('a'),id=a||'cape';
  let ours=false;try{ours=/(^|\.)beachday\.(co\.za|pages\.dev)$/.test(new URL(origin).hostname)}catch{}
  const head={'access-control-allow-origin':ours?origin:site.origin,vary:'Origin','content-type':'application/json'};
  if(!Object.prototype.hasOwnProperty.call(COASTS,id))return new Response('{"error":"unknown coast"}',{status:404,headers:head});
  let body=await latest(env,id,ctx);
  // Pages from before the other coasts were added don't say which coast they want, and expect only the first squares
  if(!a){const c=parse(body);c.w=c.w.slice(0,25);c.m=c.m.slice(0,33);body=JSON.stringify(c)}
  return new Response(body,{headers:{...head,'cache-control':'public, max-age=300'}});
}

// Longest calm, dry stretch of the day that meets the rules, or null if it's too short
export function bestWindow(b,x,date,r=DEF){
  let best=null,start=null;
  for(let h=r.from;h<=r.to;h++){
    const i=x.time.indexOf(date+'T'+String(h).padStart(2,'0')+':00');
    let ok=h<r.to&&i>=0&&x.wind_speed_10m[i]!=null;
    if(ok){const k=rateHour(b,x,i);ok=k.k==='g'&&(r.wind==null||k.eff<=r.wind)&&(r.temp==null||x.temperature_2m[i]>=r.temp)}
    if(ok&&start===null)start=h;
    if(!ok&&start!==null){if(!best||h-start>best.to-best.from)best={from:start,to:h};start=null}
  }
  if(!best||best.to-best.from<r.min)return null;
  return {b,...best};
}
// Everything the email shows for one beach on one day
export function snapshot(b,f,date,r=DEF){
  const x=f.hourly,win=bestWindow(b,x,date,r);if(!win)return null;
  const at=(t,h)=>t.indexOf(date+'T'+String(h).padStart(2,'0')+':00'),span=(a,z)=>[...Array(z-a+1).keys()].map(k=>k+a);
  const hours=span(r.from,r.to).map(h=>{const i=at(x.time,h),r=rateHour(b,x,i);return {h,i,...r,eff:Math.round(r.eff)}});
  const during=hours.filter(h=>h.h>=win.from&&h.h<win.to),mid=during[during.length>>1];
  const top=(list,val)=>list.map(o=>[val(o),o.h]).filter(v=>v[0]!=null).reduce((p,v)=>!p||v[0]>p[0]?v:p,null);
  const uv=top(hours,h=>x.uv_index?.[h.i]),rain=top(hours,h=>x.precipitation_probability?.[h.i]),gust=top(hours,h=>h.gu);
  const o={...win,hours,why:mid.why,dir:windName(mid.dir),temp:Math.round(top(hours,h=>x.temperature_2m[h.i])[0]),
    wind:[Math.min(...during.map(h=>h.eff)),Math.max(...during.map(h=>h.eff))],gust:gust[0],gustAt:gust[1],
    rain:rain?Math.round(rain[0]):null,uv:uv?Math.round(uv[0]):null,uvAt:uv?.[1],sunset:f.daily?.sunset?.find(t=>t.startsWith(date))?.slice(11,16)};
  const m=f.marine;
  if(m?.time){
    const val=(k,h)=>m[k]?.[at(m.time,h)]??null;
    const sst=during.map(h=>val('sea_surface_temperature',h.h)).filter(v=>v!=null);
    if(sst.length)o.water=Math.round(sst.reduce((a,v)=>a+v,0)/sst.length);
    o.wave=top(hours,h=>val('wave_height',h.h))?.[0]??null;
    // Tides: the first daytime hour that is lower, or higher, than the hours on both sides
    const turn=dir=>span(6,20).find(h=>{const [a,c,z]=[h-1,h,h+1].map(k=>val('sea_level_height_msl',k));return a!=null&&c!=null&&z!=null&&(c-a)*dir>0&&(c-z)*dir>=0});
    o.low=turn(-1);o.high=turn(1);
  }
  return o;
}
// Open-Meteo: free for non-commercial use; with a paid key (OM_KEY) the same calls go to its customer servers
const HOURLY='temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,uv_index,precipitation,precipitation_probability',SEA='wave_height,sea_surface_temperature,sea_level_height_msl';
const om=(env,api,path,q)=>'https://'+(env.OM_KEY?'customer-':'')+api+'.open-meteo.com/v1/'+path+'?'+q+(env.OM_KEY?'&apikey='+encodeURIComponent(env.OM_KEY):'');
// The forecast for a list of beaches. Beaches that share a square or a stretch of sea share a reading, as on the website
async function forecast(env,list,days=3){
  const name=(b,k)=>b.coast+b.c[k],squares=k=>[...new Map(list.map(b=>[name(b,k),COASTS[b.coast][k?'SEA':'AIR'][b.c[k]]]))];
  const at=a=>'latitude='+a.map(p=>p[1][0]).join(',')+'&longitude='+a.map(p=>p[1][1]).join(',')+'&timezone=Africa%2FJohannesburg&forecast_days='+days,A=squares(0),S=squares(1);
  const get=async(url,what,want)=>{const r=await fetch(url);if(!r.ok)throw new Error(what+' forecast answered '+r.status);const j=await r.json(),a=Array.isArray(j)?j:[j];if(a.length!==want.length)throw new Error(what+' forecast is incomplete');return new Map(want.map(([k],i)=>[k,a[i]]))};
  const [w,m]=await Promise.all([
    get(om(env,'api','forecast',at(A)+'&hourly='+HOURLY+'&daily=sunset'),'Weather',A),
    // The email still goes out without sea details if this one fails
    get(om(env,'marine-api','marine',at(S)+'&hourly='+SEA),'Sea',S).catch(e=>{console.error(e);return new Map()})
  ]);
  return new Map(list.map(b=>{const x=w.get(name(b,0)),y=m.get(name(b,1))?.hourly;return [b.id,{hourly:x.hourly,daily:x.daily,marine:b.still&&y?{time:y.time,sea_level_height_msl:y.sea_level_height_msl}:y}]}));
}
async function evening(env,now){
  if(!env.BASE_URL)throw new Error('BASE_URL is not set');
  await setup(env);
  await env.DB.prepare('DELETE FROM subscribers WHERE confirmed_at IS NULL AND created_at<? AND pending_at<?').bind(now-PENDING_LIFE,now-PENDING_LIFE).run();
  const date=sastDate(now,1),dow=weekday(date);
  const {results}=await env.DB.prepare('SELECT id,email,beaches,plan,rules FROM subscribers WHERE confirmed_at IS NOT NULL AND beaches IS NOT NULL AND (last_alert IS NULL OR last_alert<>?) ORDER BY confirmed_at,id').bind(date).all();
  const subs=results.map(r=>({...r,ids:cleanBeaches(parse(r.beaches)),r:rulesOf(r)})).filter(s=>s.r.days.includes(dow));
  const wanted=[...new Set(subs.flatMap(s=>s.ids))].map(i=>byId.get(i));
  if(!wanted.length)return 0;
  const fc=await forecast(env,wanted),cache=new Map();
  const snap=(id,r)=>{const k=id+'|'+rulesKey(r);if(!cache.has(k))cache.set(k,snapshot(byId.get(id),fc.get(id),date,r));return cache.get(k)};
  const due=subs.map(s=>({s,good:s.ids.map(i=>snap(i,s.r)).filter(Boolean).sort((a,b)=>(b.to-b.from)-(a.to-a.from))})).filter(x=>x.good.length);
  let sent=0;
  for(let i=0;i<due.length;i+=50){
    const part=due.slice(i,i+50);
    await sendBatch(env,await Promise.all(part.map(async x=>alertMail(env,x.s.email,x.good,longDay(date),await manageToken(env,x.s.id),x.s.plan!=='pro'))),'alert-'+date+'-'+await sign(env,part.map(x=>x.s.id).join()));
    await env.DB.batch(part.map(x=>env.DB.prepare('UPDATE subscribers SET last_alert=?,alerted=? WHERE id=?').bind(date,JSON.stringify(x.good.map(g=>({id:g.b.id,from:g.from,to:g.to}))),x.s.id)));
    sent+=part.length;
  }
  console.log('Sent '+sent+' alerts for '+date);
  return sent;
}

// Pro: early in the morning, warn if a beach from last night's alert no longer looks as good
function changeMail(env,email,changes,still,day,tok){
  const base=env.BASE_URL,unsub=base+'/unsubscribe?t='+tok,manage=base+'/manage?t='+tok,when=w=>hour(w.from)+' to '+hour(w.to);
  const line=c=>c.now?`Now calm ${when(c.now)}, not ${when(c.was)}`:`No longer looks calm and dry (was ${when(c.was)})`;
  const lost=changes.filter(c=>!c.now);
  const subject=changes.length===1?(lost.length?`${changes[0].b.name} no longer looks calm today`:`${changes[0].b.name}: shorter calm spell today`):'Change to today’s beach forecast';
  const body=changes.map(c=>`<p style="margin:16px 0 0"><a href="${esc(env.SITE+'/'+c.b.id)}" style="color:#0E6E78;font-weight:700">${esc(c.b.name)}</a><br>${esc(line(c))}</p>`).join('')+
    (still.length?`<p style="margin:20px 0 0;color:#4a5a66">Still looking good: ${esc(still.map(g=>g.b.name+' ('+when(g)+')').join(', '))}</p>`:'')+button(env.SITE,'See the full forecast');
  return {from:env.FROM,to:[email],subject,headers:{'List-Unsubscribe':`<${unsub}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'},
    html:mailHtml('The forecast has changed',`<p style="margin:0 0 8px;color:#4a5a66">${esc(day)}</p>`+body,`This is a forecast and it can change. Always check conditions and flags on the beach.<br><a href="${esc(manage)}" style="color:#0E6E78">Change my beaches</a> · <a href="${esc(unsub)}" style="color:#0E6E78">Unsubscribe</a>`),
    text:`The forecast has changed\n${day}\n\n`+changes.map(c=>`${c.b.name}: ${line(c)}`).join('\n')+(still.length?`\n\nStill looking good: ${still.map(g=>g.b.name+' ('+when(g)+')').join(', ')}`:'')+`\n\n${env.SITE}\n\nChange my beaches: ${manage}\nUnsubscribe: ${unsub}`};
}
async function morningCheck(env,now){
  await setup(env);
  const date=sastDate(now);
  const {results}=await env.DB.prepare("SELECT id,email,plan,rules,alerted FROM subscribers WHERE plan='pro' AND confirmed_at IS NOT NULL AND last_alert=? AND (last_change IS NULL OR last_change<>?) ORDER BY id").bind(date,date).all();
  const subs=results.map(r=>({...r,r:rulesOf(r),was:(parse(r.alerted)||[]).filter(a=>byId.has(a.id))})).filter(s=>s.r.change&&s.was.length);
  if(!subs.length)return 0;
  const fc=await forecast(env,[...new Set(subs.flatMap(s=>s.was.map(a=>a.id)))].map(i=>byId.get(i)),1);
  const due=[];
  for(const s of subs){
    const changes=[],still=[];
    for(const a of s.was){
      const b=byId.get(a.id),now=snapshot(b,fc.get(a.id),date,s.r);
      // Worth a warning: gone, starts 2 or more hours later, or 2 or more hours shorter
      if(!now||now.from>=a.from+2||(now.to-now.from)<=(a.to-a.from)-2)changes.push({b,was:a,now});else still.push(now);
    }
    if(changes.length)due.push({s,changes,still});
  }
  for(let i=0;i<due.length;i+=50){
    const part=due.slice(i,i+50);
    await sendBatch(env,await Promise.all(part.map(async x=>changeMail(env,x.s.email,x.changes,x.still,longDay(date),await manageToken(env,x.s.id)))),'change-'+date+'-'+await sign(env,part.map(x=>x.s.id).join()));
  }
  await env.DB.batch(subs.map(s=>env.DB.prepare('UPDATE subscribers SET last_change=? WHERE id=?').bind(date,s.id)));
  console.log('Sent '+due.length+' change alerts for '+date);
  return due.length;
}

// Pro: on Thursday evening, the best beaches on the subscriber's coast for Saturday and Sunday
function weekendMail(env,email,days,tok){
  const base=env.BASE_URL,unsub=base+'/unsubscribe?t='+tok,manage=base+'/manage?t='+tok;
  const row=g=>`Calm ${hour(g.from)} to ${hour(g.to)} · up to ${g.temp}°C · wind ${range(...g.wind)} km/h`+(g.water!=null?` · water ${g.water}°C`:'');
  const any=days.some(d=>d.top.length);
  const html=days.map(d=>`<div style="background:#fff;border-radius:16px;padding:18px 20px;margin:0 0 14px"><h2 style="font-size:19px;margin:0 0 4px">${esc(longDay(d.date))}</h2>`+
    (d.top.length?d.top.map((g,n)=>`<p style="margin:12px 0 0;font-size:15px;line-height:1.45"><b>${n+1}. <a href="${esc(env.SITE+'/'+g.b.id)}" style="color:#0E6E78;text-decoration:none">${esc(g.b.name)}</a></b><br>${esc(row(g))}</p>`).join('')
      :'<p style="margin:8px 0 0;color:#4a5a66">No calm, dry spell at any beach.</p>')+'</div>').join('');
  return {from:env.FROM,to:[email],subject:any?'Your weekend beaches':'A windy weekend at every beach',
    headers:{'List-Unsubscribe':`<${unsub}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'},
    html:`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#FBF5EC;font-family:Arial,sans-serif;color:#0f1c26"><div style="max-width:520px;margin:0 auto;padding:20px 14px"><p style="font-weight:700;color:#0E6E78;margin:0 6px 10px">beachday Pro</p><h1 style="font-size:24px;line-height:1.2;margin:0 6px 4px">${any?'Where to go this weekend':'A windy weekend everywhere'}</h1><p style="margin:0 6px 14px;font-size:15px;color:#4a5a66">The calmest beaches on your coast, ranked by the longest calm, dry spell.</p>${html}<div style="text-align:center">${button(env.SITE,'See the full forecast')}</div><p style="font-size:12px;line-height:1.5;color:#4a5a66;margin:16px 6px">This is a forecast and it can change. Always check conditions and flags on the beach.<br><a href="${esc(manage)}" style="color:#0E6E78">Change my settings</a> · <a href="${esc(unsub)}" style="color:#0E6E78">Unsubscribe</a><br>Weather data by <a href="https://open-meteo.com/" style="color:#0E6E78">Open-Meteo.com</a></p></div></body></html>`,
    text:days.map(d=>longDay(d.date)+'\n'+(d.top.length?d.top.map((g,n)=>`${n+1}. ${g.b.name}: ${row(g)}`).join('\n'):'No calm, dry spell at any beach.')).join('\n\n')+`\n\n${env.SITE}\n\nChange my settings: ${manage}\nUnsubscribe: ${unsub}`};
}
async function weekend(env,now){
  await setup(env);
  const today=sastDate(now);if(weekday(today)!==4)return 0;
  const sat=sastDate(now,2),sun=sastDate(now,3);
  const {results}=await env.DB.prepare("SELECT id,email,plan,rules,beaches FROM subscribers WHERE plan='pro' AND confirmed_at IS NOT NULL AND (last_weekend IS NULL OR last_weekend<>?) ORDER BY id").bind(sat).all();
  // The best beaches on the coasts where someone follows a beach
  const subs=results.map(r=>({...r,r:rulesOf(r),on:[...new Set(cleanBeaches(parse(r.beaches)).map(i=>byId.get(i).coast))]})).filter(s=>s.r.weekend&&s.on.length);
  if(!subs.length)return 0;
  const from=on=>BEACHES.filter(b=>on.includes(b.coast)),fc=await forecast(env,from(subs.flatMap(s=>s.on)),4),cache=new Map();
  const top=(date,r,on)=>{const k=date+'|'+on+'|'+rulesKey(r);if(!cache.has(k))cache.set(k,from(on).map(b=>snapshot(b,fc.get(b.id),date,r)).filter(Boolean).sort((a,b)=>(b.to-b.from)-(a.to-a.from)||a.wind[1]-b.wind[1]).slice(0,3));return cache.get(k)};
  for(let i=0;i<subs.length;i+=50){
    const part=subs.slice(i,i+50);
    await sendBatch(env,await Promise.all(part.map(async s=>weekendMail(env,s.email,[sat,sun].filter(d=>s.r.days.includes(weekday(d))).map(date=>({date,top:top(date,s.r,s.on)})),await manageToken(env,s.id)))),'weekend-'+sat+'-'+await sign(env,part.map(s=>s.id).join()));
    await env.DB.batch(part.map(s=>env.DB.prepare('UPDATE subscribers SET last_weekend=? WHERE id=?').bind(sat,s.id)));
  }
  console.log('Sent '+subs.length+' weekend emails for '+sat);
  return subs.length;
}

export default {
  async fetch(req,env,ctx){
    const url=new URL(req.url),base=env.BASE_URL||url.origin;
    try{
      if(url.pathname==='/conditions'&&req.method==='GET')return await conditions(env,url,req.headers.get('origin')||'',ctx);
      if(url.pathname==='/signup')return await signup(req,env,base);
      if(!['GET','HEAD','POST'].includes(req.method))return new Response(null,{status:405});
      if(url.pathname==='/confirm')return await confirm(req,env,url);
      if(url.pathname==='/manage')return await manage(req,env,url,base);
      if(url.pathname==='/payfast')return await payfast(req,env);
      if(url.pathname==='/paid')return await paid(env,url);
      if(url.pathname==='/cancel-pro')return await cancelPro(req,env,url);
      if(url.pathname==='/unsubscribe')return await unsubscribe(req,env,url);
      return Response.redirect(env.SITE,302);
    }catch(e){
      console.error(e);
      if(url.pathname==='/signup')return Response.json({error:'server'},{status:500,headers:{'access-control-allow-origin':env.SITE}});
      if(url.pathname==='/payfast')return new Response('error',{status:500});
      if(url.pathname==='/conditions')return Response.json({error:'forecast'},{status:502,headers:{'access-control-allow-origin':env.SITE}});
      return page(env,'Something went wrong','<p>Please try the link again in a few minutes.</p>',500);
    }
  },
  async scheduled(event,env){
    const t=event.scheduledTime;
    if(event.cron==='30 3 * * *')return void await morningCheck(env,t);
    // Evening runs: each job keeps track of what it has sent, so the retry run only sends what is missing
    const errors=[];
    for(const job of [expire,evening,weekend])await job(env,t).catch(e=>{console.error(e);errors.push(e)});
    if(errors.length)throw errors[0];
  }
};
