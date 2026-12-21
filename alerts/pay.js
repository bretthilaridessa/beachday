// Payfast payments (https://developers.payfast.co.za), written to be reused on other sites:
// copy this file, give it the site's own plans, and point notify_url at the site's own service.
// Each site keeps its own settings, so one site's mistake can't change another's payments.
// Payments stay switched off until PF_MERCHANT_ID, PF_MERCHANT_KEY and PF_PASSPHRASE are set.
// PF_SANDBOX=1 uses Payfast's test system, where no real money moves.

// A plan is {amount:'29.00', name:'What the buyer sees', sub:true for a monthly subscription}
const SAST=2*36e5;
export const payOn=env=>!!(env.PF_MERCHANT_ID&&env.PF_MERCHANT_KEY&&env.PF_PASSPHRASE);
const host=env=>env.PF_SANDBOX==='1'?'sandbox.payfast.co.za':'www.payfast.co.za';
export const processUrl=env=>'https://'+host(env)+'/eng/process';

// beachday only: the summer pass is sold from October to January and lasts until the end of March
export function passEnd(now){
  const d=new Date(now+SAST),y=d.getUTCFullYear(),m=d.getUTCMonth()+1;
  if(m>=2&&m<=9)return null;
  return Date.UTC(m>=10?y+1:y,3,1)-SAST; // 1 April 00:00 in South Africa
}

// Payfast's encoding: like PHP urlencode, capital hex, spaces as +
const enc=v=>encodeURIComponent(v).replace(/[!'()*~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g,'+');
const md5=async s=>[...new Uint8Array(await crypto.subtle.digest('MD5',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const pairs=list=>list.filter(([,v])=>v!==''&&v!=null).map(([k,v])=>k+'='+enc(String(v).trim())).join('&');

// The fields for one checkout, in the order Payfast signs them
export async function checkout(env,base,plans,{id,email,kind,returnUrl,cancelUrl,now}){
  const p=plans[kind];if(!p)throw new Error('plan');
  const f=[['merchant_id',env.PF_MERCHANT_ID],['merchant_key',env.PF_MERCHANT_KEY],['return_url',returnUrl],['cancel_url',cancelUrl],['notify_url',base+'/payfast'],
    ['email_address',email],['m_payment_id',id.slice(0,8)+'-'+now.toString(36)],['amount',p.amount],['item_name',p.name],['custom_str1',id],['custom_str2',kind]];
  if(p.sub)f.push(['subscription_type','1'],['frequency','3'],['cycles','0']);
  f.push(['signature',await md5(pairs(f)+'&passphrase='+enc(env.PF_PASSPHRASE.trim()))]);
  return f;
}

// Payfast's servers, looked up fresh so a changed address is still recognised
async function fromPayfast(ip){
  if(!ip)return false;
  const hosts=['www.payfast.co.za','w1w.payfast.co.za','w2w.payfast.co.za','sandbox.payfast.co.za'];
  const found=await Promise.all(hosts.map(h=>fetch('https://cloudflare-dns.com/dns-query?name='+h+'&type=A',{headers:{accept:'application/dns-json'}}).then(r=>r.json()).then(j=>(j.Answer||[]).map(a=>a.data)).catch(()=>[])));
  return found.flat().includes(ip);
}

// Checks a payment notification the way Payfast asks: signature, sender, amount, and Payfast's own confirmation
export async function verify(env,req,body,plans){
  const posted=[...new URLSearchParams(body)];
  const sig=posted.find(([k])=>k==='signature')?.[1]||'';
  const rest=posted.filter(([k])=>k!=='signature');
  const str=rest.map(([k,v])=>k+'='+enc(v)).join('&');
  const d=Object.fromEntries(posted);
  if(sig!==await md5(str+'&passphrase='+enc(env.PF_PASSPHRASE.trim())))return {bad:'signature'};
  if(d.merchant_id!==env.PF_MERCHANT_ID)return {bad:'merchant'};
  if(env.PF_CHECK_IP!=='0'&&!(await fromPayfast(req.headers.get('cf-connecting-ip'))))return {bad:'sender'};
  const p=plans[d.custom_str2];
  if(!p||Math.abs(Number(d.amount_gross)-Number(p.amount))>0.01)return {bad:'amount'};
  const r=await fetch('https://'+host(env)+'/eng/query/validate',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:str});
  if(!r.ok)throw new Error('Payfast check answered '+r.status);
  if((await r.text()).trim()!=='VALID')return {bad:'not confirmed'};
  return {d};
}

// Stops a monthly subscription at Payfast
export async function cancelSub(env,token){
  const ts=new Date().toISOString().slice(0,19);
  const head={'merchant-id':env.PF_MERCHANT_ID,timestamp:ts,version:'v1'};
  const sig=await md5(pairs(Object.entries({...head,passphrase:env.PF_PASSPHRASE}).sort(([a],[b])=>a<b?-1:1)));
  const r=await fetch('https://api.payfast.co.za/subscriptions/'+encodeURIComponent(token)+'/cancel'+(env.PF_SANDBOX==='1'?'?testing=true':''),{method:'PUT',headers:{...head,signature:sig}});
  // A subscription Payfast no longer has is as good as cancelled
  if(!r.ok&&r.status!==404)throw new Error('Payfast cancel answered '+r.status+': '+(await r.text()).slice(0,200));
}
