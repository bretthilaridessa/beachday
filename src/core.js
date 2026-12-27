// Wind ratings and the forecast format, shared by the website and the alerts service. The alerts service runs from the
// alerts branch with its own copy of this file: when anything here changes, copy it across to that branch too.
// BDcore.make(area) takes one coast from beaches.js or coasts.js and returns everything needed to rate its beaches.
globalThis.BDcore=(()=>{
const AIR_VARS=['wind_speed_10m','wind_gusts_10m','wind_direction_10m','precipitation','precipitation_probability','temperature_2m','uv_index'],SEA_VARS=['wave_height','sea_surface_temperature','sea_level_height_msl'];
const DP={wind_direction_10m:0,precipitation_probability:0,temperature_2m:0,wave_height:2,sea_level_height_msl:2};
const FIRST_HOUR=6,DAY_HOURS=15,DAYS=4;
const WNAME=['Northerly','North-easter','Easterly','South-easter','Southerly','South-wester','Westerly','North-wester'];
const windName=d=>WNAME[Math.round(d/45)%8];
// The three winds that matter on each coast. at: where the first one starts, and how many degrees the first two cover.
// Everything else is the third. The order matches f and why of each beach. South-easter, south-wester, north-wester on the
// cape. Easterly, south-wester, north-wester on the south and east. North-easter, south-wester, westerly in kzn
const WINDS={
  cape:{at:[67.5,135,90]},
  south:{at:[45,112.5,112.5]},
  east:{at:[22.5,112.5,135]},
  kzn:{at:[337.5,135,135]}
};
function make(A){
  const BEACHES=A.beaches,AIR=A.air,SEA=A.sea,W=WINDS[A.winds||'cape'],[from,one,two]=W.at;
  const sector=d=>{const x=(d-from+360)%360;return x<one?0:x<one+two?1:2};
  // Rates beach b for the hour starting at index i of its hourly forecast x: g calm, a breezy, r windy, w rain
  function rateHour(b,x,i){
    const sp=x.wind_speed_10m[i],gu=x.wind_gusts_10m[i],dir=x.wind_direction_10m[i];
    const s=sector(dir),eff=Math.max(sp,gu*.7)*b.f[s];
    // Rain is reported for the hour before each timestamp, so the hour starting at i is at i+1
    const at=a=>a?(a[i+1]??a[i]??0):0,mm=at(x.precipitation),pp=at(x.precipitation_probability);
    const wet=mm>=.2||pp>=60;
    // Shelter can't be trusted in gale-force gusts: from 60 km/h no beach is calm, and from 90 km/h every beach is windy
    const dry=(sp<8||eff<14)?'g':eff<26?'a':'r',safe=gu>=90?'r':gu>=60&&dry==='g'?'a':dry;
    const k=wet?'w':safe;
    return {k,gusty:!wet&&safe!==dry,pp,sp:Math.round(sp),gu:Math.round(gu),dir,s,why:b.why[s],eff};
  }
  // A beach added without c uses the readings of the nearest beach that has them
  BEACHES.forEach(b=>{if(!b.c)b.c=BEACHES.filter(o=>o.c).sort((x,y)=>Math.hypot(x.lat-b.lat,x.lon-b.lon)-Math.hypot(y.lat-b.lat,y.lon-b.lon))[0].c});
  // Addresses to ask Open-Meteo for the forecast and the sea, with a paid key if there is one
  const ask=(list,vars)=>'latitude='+list.map(p=>p[0]).join(',')+'&longitude='+list.map(p=>p[1]).join(',')+'&hourly='+vars.join(',')+'&timezone=Africa%2FJohannesburg&forecast_days='+DAYS;
  const forecastUrls=key=>{const c=key?'customer-':'',k=key?'&apikey='+encodeURIComponent(key):'';return ['https://'+c+'api.open-meteo.com/v1/forecast?'+ask(AIR,AIR_VARS)+'&daily=sunset'+k,'https://'+c+'marine-api.open-meteo.com/v1/marine?'+ask(SEA,SEA_VARS)+k]};
  // pack: Open-Meteo’s answers, cut down to 6am to 8pm. unpack: one hourly forecast per beach, ready for rateHour
  const thin=(h,vars)=>vars.map(v=>{const a=h&&h[v],o=[];for(let d=0;d<DAYS;d++)for(let k=0;k<DAY_HOURS;k++){const x=a?a[d*24+FIRST_HOUR+k]:null;o.push(x==null?null:+x.toFixed(DP[v]??1))}return o});
  const many=x=>x?(Array.isArray(x)?x:[x]):[];
  const pack=(f,m)=>{f=many(f);m=many(m);return {d:f[0].hourly.time[0].slice(0,10),s:f[0].daily.sunset.map(x=>x.slice(11,16)),w:f.map(x=>thin(x.hourly,AIR_VARS)),m:m.length===SEA.length?m.map(x=>thin(x.hourly,SEA_VARS)):[]}};
  const named=(a,vars)=>a?Object.fromEntries(vars.map((v,i)=>[v,a[i]])):null;
  const seaAt=(m,b)=>!m?null:b.still?{...m,wave_height:m.wave_height.map(()=>null),sea_surface_temperature:m.wave_height.map(()=>null)}:m;
  const unpack=(c,today)=>{const w=c.w.map(a=>named(a,AIR_VARS)),m=c.m.map(a=>named(a,SEA_VARS));return {date:c.d,off:Math.max(0,Math.round((Date.parse(today||c.d)-Date.parse(c.d))/864e5)),sunset:c.s,b:BEACHES.map(b=>({...w[b.c[0]],marine:seaAt(m[b.c[1]],b)}))}};
  // A forecast fits when it has one entry for every square of this coast
  const fits=c=>!!c&&Array.isArray(c.w)&&c.w.length===AIR.length;
  return {AREA:A,BEACHES,WINDS:W,rateHour,windName,sector,AIR,SEA,squares:k=>k?SEA:AIR,forecastUrls,pack,unpack,fits,FIRST_HOUR,DAY_HOURS,DAYS};
}
return {make,WINDS,windName};
})();
