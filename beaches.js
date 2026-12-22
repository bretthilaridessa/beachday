// Beaches and wind ratings, shared by the site (index.html) and the alerts service (alerts/worker.js).
globalThis.BD=(()=>{
const BEACHES = [
 {id:'big-bay',r:'Table Bay',name:'Big Bay',lat:-33.7929,lon:18.4555,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'bloubergstrand',r:'Table Bay',name:'Bloubergstrand',lat:-33.8038,lon:18.4615,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'milnerton',r:'Table Bay',name:'Milnerton',lat:-33.8791,lon:18.4862,f:[.85,.85,1],why:['Open beach, little shelter','Open beach, little shelter','Faces straight into it']},
 {id:'mouille-point',r:'Atlantic',name:'Mouille Point Beach',lat:-33.8995,lon:18.4057,f:[.8,.75,1],why:['Little shelter, the south-easter gusts across the point','Open to the sea breeze','Faces straight into it']},
 {id:'saunders-rocks',r:'Atlantic',name:'Saunders Rocks',lat:-33.9237,lon:18.3776,f:[.45,.7,1],why:['Signal Hill and the rocks block much of it','Rocks give some shelter','Faces straight into it']},
 {id:'clifton-4th',r:'Atlantic',name:'Clifton 4th',lat:-33.9403,lon:18.3751,f:[.25,.6,1],why:['Lion\u2019s Head and the boulders block it','Some shelter from the boulders','Faces straight into it']},
 {id:'glen-beach',r:'Atlantic',name:'Glen Beach',lat:-33.947,lon:18.3778,f:[.25,.6,1],why:['Tucked in under Lion\u2019s Head','Boulders give some shelter','Faces straight into it']},
 {id:'camps-bay',r:'Atlantic',name:'Camps Bay',lat:-33.9509,lon:18.3769,f:[.6,.75,1],why:['Mostly sheltered, but gusts drop off the Twelve Apostles','Open to the sea breeze','Faces straight into it']},
 {id:'bakoven',r:'Atlantic',name:'Bakoven',lat:-33.9603,lon:18.3732,f:[.55,.7,1],why:['Partly sheltered, gusts off the mountain','Boulders give some shelter','Faces straight into it']},
 {id:'oudekraal',r:'Atlantic',name:'Oudekraal',lat:-33.9874,lon:18.3497,f:[.45,.6,.9],why:['Granite coves break the wind','Granite coves break the wind','Exposed to it']},
 {id:'cosy-bay',r:'Atlantic',name:'Cosy Bay (Sandy Cove)',lat:-33.9822,lon:18.3614,f:[.4,.7,.9],why:['Small cove below the mountain, partly sheltered','Partly sheltered cove','Exposed to it']},
 {id:'llandudno',r:'Atlantic',name:'Llandudno',lat:-34.0081,lon:18.341,f:[.35,.8,.9],why:['Tucked into a cove below the mountain','Open to the Atlantic','Exposed cove']},
 {id:'sandy-bay',r:'Atlantic',name:'Sandy Bay',lat:-34.0234,lon:18.3312,f:[.45,.8,.9],why:['The Sentinel and Karbonkelberg block much of it (20-minute walk from Llandudno)','Open to the Atlantic (20-minute walk from Llandudno)','Exposed to it (20-minute walk from Llandudno)']},
 {id:'hout-bay',r:'Atlantic',name:'Hout Bay',lat:-34.0459,lon:18.3546,f:[1,.7,.55],why:['Wind funnels down the valley','Partly sheltered by the Sentinel','Mountains shield the beach']},
 {id:'noordhoek',r:'Atlantic',name:'Noordhoek',lat:-34.113,lon:18.3535,f:[.9,1,.85],why:['Long open beach, little shelter','Long open beach, little shelter','Long open beach, little shelter']},
 {id:'long-beach',r:'Atlantic',name:'Long Beach, Kommetjie',lat:-34.133,lon:18.336,f:[.9,1,.8],why:['Exposed beach, little shelter','Faces straight into it','Some shelter from the point']},
 {id:'witsands',r:'Atlantic',name:'Witsands',lat:-34.1751,lon:18.3485,f:[.95,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'scarborough',r:'Atlantic',name:'Scarborough',lat:-34.2015,lon:18.3718,f:[.85,1,.7],why:['Open to the south-easter','Faces straight into it','Hills give some shelter']},
 {id:'muizenberg',r:'False Bay',name:'Muizenberg',lat:-34.1077,lon:18.4699,f:[1,.6,.4],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the beach is calmer']},
 {id:'st-james',r:'False Bay',name:'St James',lat:-34.1185,lon:18.4597,f:[1,.5,.3],why:['Exposed to the south-easter','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'fish-hoek',r:'False Bay',name:'Fish Hoek',lat:-34.1369,lon:18.4361,f:[.8,.5,.35],why:['Some shelter in the southern corner','Sheltered bay','Sheltered bay']},
 {id:'glencairn',r:'False Bay',name:'Glencairn',lat:-34.1598,lon:18.4322,f:[.9,.6,.4],why:['Open to the south-easter','Valley gives some shelter','Sheltered by the hills behind']},
 {id:'seaforth',r:'False Bay',name:'Seaforth',lat:-34.1936,lon:18.4465,f:[.4,.5,.6],why:['Boulders break the wind','Boulders break the wind','Partly sheltered']},
 {id:'boulders',r:'False Bay',name:'Boulders',lat:-34.1981,lon:18.4522,f:[.35,.5,.6],why:['Granite boulders break the wind','Granite boulders break the wind','Partly sheltered by the boulders']},
 {id:'strand',r:'False Bay',name:'Strand',lat:-34.119,lon:18.8275,f:[1,.8,.5],why:['The south-easter blows hard here','Open beach','Blows offshore, so the beach is calmer']},
 {id:'bikini-beach',r:'False Bay',name:'Bikini Beach, Gordon\u2019s Bay',lat:-34.1656,lon:18.8588,f:[.4,.7,.6],why:['The mountain shelters it from the south-easter','Partly sheltered by the harbour wall','Partly sheltered']},
 {id:'clifton-1st',r:'Atlantic',name:'Clifton 1st',lat:-33.9357,lon:18.3776,f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'clifton-2nd',r:'Atlantic',name:'Clifton 2nd',lat:-33.9376,lon:18.3772,f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'clifton-3rd',r:'Atlantic',name:'Clifton 3rd',lat:-33.9391,lon:18.3767,f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'beta-beach',r:'Atlantic',name:'Beta Beach, Bakoven',lat:-33.9596,lon:18.3744,f:[.5,.7,1],why:['Tiny cove, boulders break the wind','Boulders give some shelter','Faces straight into it']},
 {id:'inner-kom',r:'Atlantic',name:'Inner Kom, Kommetjie',lat:-34.1418,lon:18.3225,f:[.8,.8,.7],why:['Some shelter inside the Kom','Rocks break the swell, little wind shelter','Some shelter from the village']},
 {id:'misty-cliffs',r:'Atlantic',name:'Misty Cliffs',lat:-34.1853,lon:18.3632,f:[.9,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'olifantsbos',r:'Atlantic',name:'Olifantsbos, Cape Point',lat:-34.2571,lon:18.3823,f:[.8,1,.7],why:['Wild and open, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'diaz-beach',r:'Atlantic',name:'Diaz Beach, Cape Point',lat:-34.3546,lon:18.482,f:[.6,1,.8],why:['Cliffs give some shelter (steep stairway down)','Faces straight into it','Some shelter from the cliffs']},
 {id:'melkbosstrand',r:'Table Bay',name:'Melkbosstrand',lat:-33.7251,lon:18.4413,f:[.9,.8,1],why:['Open beach, little shelter','Open beach','Faces straight into it']},
 {id:'mnandi',r:'False Bay',name:'Mnandi',lat:-34.0758,lon:18.6184,f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered by the dunes','Blows offshore, so the beach is calmer']},
 {id:'strandfontein',r:'False Bay',name:'Strandfontein',lat:-34.084,lon:18.556,f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered by the dunes','Blows offshore, so the beach is calmer']},
 {id:'monwabisi',r:'False Bay',name:'Monwabisi',lat:-34.074,lon:18.6751,f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the beach is calmer']},
 {id:'long-beach-simons-town',r:'False Bay',name:'Long Beach, Simon\u2019s Town',lat:-34.1862,lon:18.4264,f:[.9,.6,.4],why:['Open to the south-easter','Partly sheltered','Sheltered by the mountain behind']},
 {id:'windmill-beach',r:'False Bay',name:'Windmill Beach',lat:-34.2012,lon:18.4564,f:[.3,.5,.6],why:['Granite boulders wrap around the cove','Granite boulders break the wind','Partly sheltered']},
 {id:'smitswinkel-bay',r:'False Bay',name:'Smitswinkel Bay',lat:-34.2639,lon:18.475,f:[.5,.6,.5],why:['Cliffs give shelter (steep walk down)','Cliffs give shelter','Cliffs give shelter']},
 {id:'buffels-bay',r:'False Bay',name:'Buffels Bay, Cape Point',lat:-34.3182,lon:18.4619,f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'kogel-bay',r:'False Bay',name:'Kogel Bay',lat:-34.2346,lon:18.848,f:[.7,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'milton-pool',t:'pool',r:'Atlantic',name:'Milton\u2019s Pool, Sea Point',lat:-33.9152,lon:18.3865,f:[.45,.7,1],why:['Signal Hill blocks much of it','Partly sheltered','Faces straight into it']},
 {id:'maidens-cove',t:'pool',r:'Atlantic',name:'Maiden\u2019s Cove',lat:-33.9447,lon:18.3737,f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Rocks give some shelter','Faces straight into it']},
 {id:'camps-bay-pool',t:'pool',r:'Atlantic',name:'Camps Bay tidal pool',lat:-33.9549,lon:18.3754,f:[.6,.7,1],why:['Mostly sheltered, but gusts drop off the Twelve Apostles','Rocks give some shelter','Faces straight into it']},
 {id:'st-james-pool',t:'pool',r:'False Bay',name:'St James tidal pool',lat:-34.1187,lon:18.4596,f:[1,.5,.3],why:['Exposed to the south-easter','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'dalebrook-pool',t:'pool',r:'False Bay',name:'Dalebrook tidal pool',lat:-34.1239,lon:18.453,f:[1,.5,.3],why:['Exposed to the south-easter','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'wooleys-pool',t:'pool',r:'False Bay',name:'Woolley\u2019s Tidal Pool, Kalk Bay',lat:-34.1327,lon:18.4454,f:[.9,.5,.3],why:['Exposed to the south-easter','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'glencairn-pool',t:'pool',r:'False Bay',name:'Glencairn tidal pool',lat:-34.1627,lon:18.4323,f:[.9,.6,.4],why:['Open to the south-easter','Valley gives some shelter','Sheltered by the hills behind']},
 {id:'millers-point-pool',t:'pool',r:'False Bay',name:'Miller\u2019s Point tidal pool',lat:-34.2312,lon:18.4759,f:[.5,.5,.5],why:['Rocks give some shelter','Rocks give some shelter','Rocks give some shelter']},
 {id:'buffels-bay-pool',t:'pool',r:'False Bay',name:'Buffels Bay tidal pool',lat:-34.3182,lon:18.4619,f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'bordjiesdrif-pool',t:'pool',r:'False Bay',name:'Bordjiesdrif tidal pool',lat:-34.3133,lon:18.462,f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'van-riebeeckstrand',r:'Table Bay',name:'Van Riebeeckstrand',lat:-33.7011,lon:18.4395,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'holbaai',r:'Table Bay',name:'Holbaai',lat:-33.7468,lon:18.4407,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'haakgat',r:'Table Bay',name:'Haakgat',lat:-33.751,lon:18.4414,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'kelpbaai',r:'Table Bay',name:'Kelpbaai',lat:-33.7543,lon:18.4415,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'derdesteen',r:'Table Bay',name:'Derdesteen',lat:-33.7679,lon:18.4451,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'eerstesteen',r:'Table Bay',name:'Eerstesteen',lat:-33.7865,lon:18.452,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'table-view',r:'Table Bay',name:'Table View Beach',lat:-33.8155,lon:18.4719,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'dolphin-beach',r:'Table Bay',name:'Dolphin Beach',lat:-33.8327,lon:18.4813,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'shipwreck',r:'Table Bay',name:'Shipwreck, Table View',lat:-33.83,lon:18.4803,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'sunset-beach',r:'Table Bay',name:'Sunset Beach',lat:-33.8569,lon:18.4881,f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'lagoon-beach',r:'Table Bay',name:'Lagoon Beach',lat:-33.8944,lon:18.4816,f:[.8,.8,.9],why:['Little shelter','Open beach','Partly sheltered by the harbour']},
 {id:'three-anchor-bay',r:'Atlantic',name:'Three Anchor Bay',lat:-33.9061,lon:18.3979,f:[.5,.7,1],why:['Signal Hill blocks much of it','Small bay, some shelter','Faces straight into it']},
 {id:'rocklands',r:'Atlantic',name:'Rocklands Beach, Sea Point',lat:-33.9087,lon:18.3933,f:[.45,.7,1],why:['Signal Hill blocks much of it','Rocks give some shelter','Faces straight into it']},
 {id:'soetwater-pool',t:'pool',r:'Atlantic',name:'Soetwater tidal pool',lat:-34.154,lon:18.3224,f:[.85,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the point']},
 {id:'shelly-beach',r:'False Bay',name:'Shelly Beach, Simon\u2019s Town',lat:-34.1724,lon:18.4293,f:[.7,.6,.4],why:['Partly sheltered','Sheltered bay','Sheltered by the mountain behind']},
 {id:'maclear-beach',r:'Atlantic',name:'Maclear Beach, Cape Point',lat:-34.3541,lon:18.4726,f:[.6,1,.8],why:['Cliffs give some shelter','Faces straight into it','Some shelter from the cliffs']},
 {id:'gordons-bay-main',r:'False Bay',name:'Gordon\u2019s Bay Main Beach',lat:-34.1578,lon:18.8655,f:[.4,.7,.6],why:['The mountain shelters it from the south-easter','Partly sheltered','Partly sheltered']},
 {id:'harmony-park-pool',t:'pool',r:'False Bay',name:'Harmony Park tidal pool',lat:-34.1396,lon:18.8458,f:[.9,.8,.5],why:['The south-easter blows hard here','Partly sheltered','Blows offshore, so the pool is calmer']},
 {id:'sparks-bay-pool',t:'pool',r:'False Bay',name:'Spark\u2019s Bay tidal pool',lat:-34.2478,lon:18.8542,f:[.6,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'dappat-se-gat',r:'False Bay',name:'Dappat se Gat',lat:-34.2262,lon:18.8405,f:[.6,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'pringle-bay',r:'Overberg',name:'Pringle Bay',lat:-34.3426,lon:18.8288,f:[.6,1,.6],why:['Hangklip gives some shelter','Faces straight into it','Partly sheltered']},
 {id:'bettys-bay',r:'Overberg',name:'Silversands, Betty\u2019s Bay',lat:-34.3709,lon:18.8665,f:[.9,.9,.6],why:['Open beach, little shelter','Open to the swell','Partly sheltered']},
 {id:'kleinmond',r:'Overberg',name:'Kleinmond Beach',lat:-34.3462,lon:19.025,f:[.9,.8,.6],why:['Open beach, little shelter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'onrus',r:'Overberg',name:'Onrus Beach',lat:-34.4191,lon:19.1805,f:[.8,.8,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'jan-rabie-pool',t:'pool',r:'Overberg',name:'Jan Rabie tidal pool, Sandbaai',lat:-34.4189,lon:19.1631,f:[.8,.8,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'marine-pool',t:'pool',r:'Overberg',name:'Marine tidal pool, Hermanus',lat:-34.418,lon:19.2463,f:[.8,.8,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'millionaires-pool',t:'pool',r:'Overberg',name:'Millionaires\u2019 tidal pool, Hermanus',lat:-34.4144,lon:19.2504,f:[.8,.8,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'langbaai',r:'Overberg',name:'Langbaai (Kammabaai), Hermanus',lat:-34.4107,lon:19.279,f:[.7,.8,.5],why:['Cliffs give some shelter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'voelklip',r:'Overberg',name:'Vo\u00eblklip Beach, Hermanus',lat:-34.4112,lon:19.2812,f:[.7,.8,.5],why:['Rocks give some shelter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'grotto',r:'Overberg',name:'Grotto Beach, Hermanus',lat:-34.4151,lon:19.2893,f:[.9,.8,.5],why:['Long open beach, little shelter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'klipgat',r:'Overberg',name:'Klipgat se Plaat, De Kelders',lat:-34.5454,lon:19.378,f:[.7,.9,.5],why:['Cliffs give some shelter','Open to the swell','Blows offshore, so it is calmer']},
 {id:'gansbaai-pool',t:'pool',r:'Overberg',name:'Gansbaai tidal pool',lat:-34.5745,lon:19.3463,f:[.8,.9,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'romansbaai',r:'Overberg',name:'Romansbaai',lat:-34.6071,lon:19.3294,f:[.8,.9,.6],why:['Little shelter','Open to the swell','Partly sheltered']},
 {id:'kleinbaai-pool',t:'pool',r:'Overberg',name:'Kleinbaai tidal pool',lat:-34.6183,lon:19.3527,f:[.8,.9,.5],why:['Faces into the south-easter','Partly sheltered','Blows offshore, so it is calmer']},
 {id:'pearly-beach',r:'Overberg',name:'Pearly Beach',lat:-34.6617,lon:19.4745,f:[.9,.9,.6],why:['Long open beach, little shelter','Open to the swell','Partly sheltered']}
];
// 0 = south-easter, 1 = south-westerly sea breeze, 2 = north-wester. Matches the order of f and why.
const sector=d=>(d>=67.5&&d<202.5)?0:(d>=202.5&&d<292.5)?1:2;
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
const WNAME=['Northerly','North-easter','Easterly','South-easter','Southerly','South-wester','Westerly','North-wester'];
const windName=d=>WNAME[Math.round(d/45)%8];
return {BEACHES,rateHour,windName};
})();
