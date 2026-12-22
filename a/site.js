// Beaches and wind ratings, shared by the site and the alerts service. The alerts service runs from the alerts
// branch with its own copy of this file: when anything here changes, copy it across to that branch too.
// id: the beach's address. t:'pool' for tidal pools. r: coast. name: short name. full: name for headings and Google.
// c: [forecast square, stretch of sea], numbers from AIR and SEA below. f: how much of the wind gets through for each
// direction (0 none, 1 all of it), in the same order as why. still:1 for lagoons and closed bays: the sea forecast is for
// open water, so only its tides are used there.
globalThis.BD=(()=>{
const BEACHES = [
 {id:'big-bay',r:'Table Bay',name:'Big Bay',full:'Big Bay Beach',lat:-33.7929,lon:18.4555,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'bloubergstrand',r:'Table Bay',name:'Bloubergstrand',full:'Blouberg Beach',lat:-33.8038,lon:18.4615,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'milnerton',r:'Table Bay',name:'Milnerton',full:'Milnerton Beach',lat:-33.8791,lon:18.4862,c:[1,1],f:[.85,.85,1],why:['Open beach, little shelter','Open beach, little shelter','Faces straight into it']},
 {id:'mouille-point',r:'Atlantic',name:'Mouille Point Beach',lat:-33.8995,lon:18.4057,c:[1,1],f:[.8,.75,1],why:['Little shelter, the south-easter gusts across the point','Open to the sea breeze','Faces straight into it']},
 {id:'saunders-rocks',r:'Atlantic',name:'Saunders Rocks',full:'Saunders Rocks Beach',lat:-33.9237,lon:18.3776,c:[2,2],f:[.45,.7,1],why:['Signal Hill and the rocks block much of it','Rocks give some shelter','Faces straight into it']},
 {id:'clifton-4th',r:'Atlantic',name:'Clifton 4th',full:'Clifton 4th Beach',lat:-33.9403,lon:18.3751,c:[2,2],f:[.25,.6,1],why:['Lion\u2019s Head and the boulders block it','Some shelter from the boulders','Faces straight into it']},
 {id:'glen-beach',r:'Atlantic',name:'Glen Beach',lat:-33.947,lon:18.3778,c:[2,2],f:[.25,.6,1],why:['Tucked in under Lion\u2019s Head','Boulders give some shelter','Faces straight into it']},
 {id:'camps-bay',r:'Atlantic',name:'Camps Bay',full:'Camps Bay Beach',lat:-33.9509,lon:18.3769,c:[2,2],f:[.6,.75,1],why:['Mostly sheltered, but gusts drop off the Twelve Apostles','Open to the sea breeze','Faces straight into it']},
 {id:'bakoven',r:'Atlantic',name:'Bakoven',full:'Bakoven Beach',lat:-33.9603,lon:18.3732,c:[2,2],f:[.55,.7,1],why:['Partly sheltered, gusts off the mountain','Boulders give some shelter','Faces straight into it']},
 {id:'oudekraal',r:'Atlantic',name:'Oudekraal',full:'Oudekraal Beach',lat:-33.9874,lon:18.3497,c:[2,2],f:[.45,.6,.9],why:['Granite coves break the wind','Granite coves break the wind','Exposed to it']},
 {id:'cosy-bay',r:'Atlantic',name:'Cosy Bay (Sandy Cove)',full:'Cosy Bay Beach',lat:-33.9822,lon:18.3614,c:[2,2],f:[.4,.7,.9],why:['Small cove tucked in below the mountain','Partly sheltered cove','Exposed to it']},
 {id:'llandudno',r:'Atlantic',name:'Llandudno',full:'Llandudno Beach',lat:-34.0081,lon:18.341,c:[2,3],f:[.35,.8,.9],why:['Tucked into a cove below the mountain','Open to the Atlantic','Exposed cove']},
 {id:'sandy-bay',r:'Atlantic',name:'Sandy Bay',full:'Sandy Bay Beach',lat:-34.0234,lon:18.3312,c:[2,3],f:[.45,.8,.9],why:['The Sentinel and Karbonkelberg block much of it (20-minute walk from Llandudno)','Open to the Atlantic (20-minute walk from Llandudno)','Exposed to it (20-minute walk from Llandudno)']},
 {id:'hout-bay',r:'Atlantic',name:'Hout Bay',full:'Hout Bay Beach',lat:-34.0459,lon:18.3546,c:[3,3],f:[1,.7,.55],why:['Wind funnels down the valley','Partly sheltered by the Sentinel','Mountains shield the beach']},
 {id:'noordhoek',r:'Atlantic',name:'Noordhoek',full:'Noordhoek Beach',lat:-34.113,lon:18.3535,c:[3,4],f:[.9,1,.85],why:['Long open beach, little shelter','Long open beach, little shelter','Long open beach, little shelter']},
 {id:'long-beach',r:'Atlantic',name:'Long Beach, Kommetjie',lat:-34.133,lon:18.336,c:[3,4],f:[.7,1,.8],why:['Blows off the land here, often calmer than False Bay','Faces straight into it','Some shelter from the point']},
 {id:'witsands',r:'Atlantic',name:'Witsands',full:'Witsands Beach',lat:-34.1751,lon:18.3485,c:[4,5],f:[.95,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'scarborough',r:'Atlantic',name:'Scarborough',full:'Scarborough Beach',lat:-34.2015,lon:18.3718,c:[4,5],f:[.85,1,.7],why:['Open to the south-easter','Faces straight into it','Hills give some shelter']},
 {id:'muizenberg',r:'False Bay',name:'Muizenberg',full:'Muizenberg Beach',lat:-34.1077,lon:18.4699,c:[5,6],f:[1,.6,.4],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the beach is calmer']},
 {id:'st-james',r:'False Bay',name:'St James',full:'St James Beach',lat:-34.1185,lon:18.4597,c:[5,6],f:[.65,.5,.3],why:['Partly sheltered, the mountain behind slows the wind','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'fish-hoek',r:'False Bay',name:'Fish Hoek',full:'Fish Hoek Beach',lat:-34.1372,lon:18.4348,c:[4,6],f:[.8,.5,.35],why:['Some shelter in the southern corner','Sheltered bay','Sheltered bay']},
 {id:'glencairn',r:'False Bay',name:'Glencairn',full:'Glencairn Beach',lat:-34.1598,lon:18.4322,c:[4,6],f:[.9,.6,.4],why:['Open to the south-easter','Valley gives some shelter','Sheltered by the hills behind']},
 {id:'seaforth',r:'False Bay',name:'Seaforth',full:'Seaforth Beach',lat:-34.1936,lon:18.4465,c:[4,7],f:[.4,.5,.6],why:['Boulders break the wind','Boulders break the wind','Partly sheltered']},
 {id:'boulders',r:'False Bay',name:'Boulders',full:'Boulders Beach',lat:-34.1981,lon:18.4522,c:[4,7],f:[.35,.5,.6],why:['Granite boulders break the wind','Granite boulders break the wind','Partly sheltered by the boulders']},
 {id:'strand',r:'False Bay',name:'Strand',full:'Strand Beach',lat:-34.119,lon:18.8275,c:[6,8],f:[1,.8,.5],why:['The south-easter blows hard here','Open beach','Blows offshore, so the beach is calmer']},
 {id:'bikini-beach',r:'False Bay',name:'Bikini Beach, Gordon\u2019s Bay',full:'Bikini Beach',lat:-34.1656,lon:18.8588,c:[7,9],f:[.4,.7,.6],why:['The mountain shelters it from the south-easter','Partly sheltered by the harbour wall','Partly sheltered']},
 {id:'clifton-1st',r:'Atlantic',name:'Clifton 1st',full:'Clifton 1st Beach',lat:-33.9357,lon:18.3776,c:[2,2],f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'clifton-2nd',r:'Atlantic',name:'Clifton 2nd',full:'Clifton 2nd Beach',lat:-33.9376,lon:18.3772,c:[2,2],f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'clifton-3rd',r:'Atlantic',name:'Clifton 3rd',full:'Clifton 3rd Beach',lat:-33.9391,lon:18.3767,c:[2,2],f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Some shelter from the boulders','Faces straight into it']},
 {id:'beta-beach',r:'Atlantic',name:'Beta Beach, Bakoven',full:'Beta Beach',lat:-33.9596,lon:18.3744,c:[2,2],f:[.5,.7,1],why:['Tiny cove, boulders break the wind','Boulders give some shelter','Faces straight into it']},
 {id:'inner-kom',r:'Atlantic',name:'Inner Kom, Kommetjie',lat:-34.1418,lon:18.3225,c:[3,10],f:[.8,.8,.7],why:['Some shelter inside the Kom','Rocks break the swell, little wind shelter','Some shelter from the village']},
 {id:'misty-cliffs',r:'Atlantic',name:'Misty Cliffs',full:'Misty Cliffs Beach',lat:-34.1853,lon:18.3632,c:[4,5],f:[.9,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'olifantsbos',r:'Atlantic',name:'Olifantsbos, Cape Point',full:'Olifantsbos Beach',lat:-34.2571,lon:18.3823,c:[8,11],f:[.8,1,.7],why:['Wild and open, little shelter','Faces straight into it','Some shelter from the hills']},
 {id:'diaz-beach',r:'Atlantic',name:'Diaz Beach, Cape Point',full:'Diaz Beach',lat:-34.3546,lon:18.482,c:[8,12],f:[.6,1,.8],why:['Cliffs give some shelter (steep stairway down)','Faces straight into it','Some shelter from the cliffs']},
 {id:'melkbosstrand',r:'Table Bay',name:'Melkbosstrand',full:'Melkbosstrand Beach',lat:-33.7251,lon:18.4413,c:[9,0],f:[.9,.8,1],why:['Open beach, little shelter','Open beach','Faces straight into it']},
 {id:'mnandi',r:'False Bay',name:'Mnandi',full:'Mnandi Beach',lat:-34.0758,lon:18.6184,c:[10,13],f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered by the dunes','Blows offshore, so the beach is calmer']},
 {id:'strandfontein',r:'False Bay',name:'Strandfontein',full:'Strandfontein Beach',lat:-34.0868,lon:18.5580,c:[10,14],f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered by the dunes','Blows offshore, so the beach is calmer']},
 {id:'monwabisi',r:'False Bay',name:'Monwabisi',full:'Monwabisi Beach',lat:-34.074,lon:18.6751,c:[11,15],f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the beach is calmer']},
 {id:'long-beach-simons-town',r:'False Bay',name:'Long Beach, Simon\u2019s Town',lat:-34.1862,lon:18.4264,c:[4,7],f:[.6,.6,.4],why:['Partly sheltered by the mountains to the south','Partly sheltered','Sheltered by the mountain behind']},
 {id:'windmill-beach',r:'False Bay',name:'Windmill Beach',lat:-34.2012,lon:18.4564,c:[4,7],f:[.3,.5,.6],why:['Granite boulders wrap around the cove','Granite boulders break the wind','Partly sheltered']},
 {id:'smitswinkel-bay',r:'False Bay',name:'Smitswinkel Bay',lat:-34.2639,lon:18.475,c:[8,16],f:[.5,.6,.5],why:['Cliffs give shelter (steep walk down)','Cliffs give shelter','Cliffs give shelter']},
 {id:'buffels-bay',r:'False Bay',name:'Buffels Bay, Cape Point',full:'Buffels Bay Beach',lat:-34.3182,lon:18.4619,c:[8,16],f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'kogel-bay',r:'False Bay',name:'Kogel Bay',full:'Kogel Bay Beach',lat:-34.2346,lon:18.848,c:[7,9],f:[.7,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'milton-pool',t:'pool',r:'Atlantic',name:'Milton\u2019s Pool, Sea Point',full:'Milton tidal pool',lat:-33.9152,lon:18.3865,c:[2,1],f:[.45,.7,1],why:['Signal Hill blocks much of it','Partly sheltered','Faces straight into it']},
 {id:'maidens-cove',t:'pool',r:'Atlantic',name:'Maiden\u2019s Cove',full:'Maiden\u2019s Cove tidal pool',lat:-33.9447,lon:18.3737,c:[2,2],f:[.3,.6,1],why:['Lion\u2019s Head blocks most of it','Rocks give some shelter','Faces straight into it']},
 {id:'camps-bay-pool',t:'pool',r:'Atlantic',name:'Camps Bay tidal pool',lat:-33.9549,lon:18.3754,c:[2,2],f:[.6,.7,1],why:['Mostly sheltered, but gusts drop off the Twelve Apostles','Rocks give some shelter','Faces straight into it']},
 {id:'st-james-pool',t:'pool',r:'False Bay',name:'St James tidal pool',lat:-34.1187,lon:18.4596,c:[5,6],f:[.65,.5,.3],why:['Partly sheltered, the mountain behind slows the wind','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'dalebrook-pool',t:'pool',r:'False Bay',name:'Dalebrook tidal pool',lat:-34.1239,lon:18.453,c:[5,6],f:[.6,.5,.3],why:['Partly sheltered, the mountain behind slows the wind','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'wooleys-pool',t:'pool',r:'False Bay',name:'Woolley\u2019s Tidal Pool, Kalk Bay',full:'Woolley\u2019s Pool, Kalk Bay',lat:-34.1327,lon:18.4454,c:[4,6],f:[.6,.5,.3],why:['Partly sheltered, the mountain behind slows the wind','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'glencairn-pool',t:'pool',r:'False Bay',name:'Glencairn tidal pool',lat:-34.1627,lon:18.4323,c:[4,6],f:[.9,.6,.4],why:['Open to the south-easter','Valley gives some shelter','Sheltered by the hills behind']},
 {id:'millers-point-pool',t:'pool',r:'False Bay',name:'Miller\u2019s Point tidal pool',lat:-34.2312,lon:18.4759,c:[8,7],f:[.5,.5,.5],why:['Rocks give some shelter','Rocks give some shelter','Rocks give some shelter']},
 {id:'buffels-bay-pool',t:'pool',r:'False Bay',name:'Buffels Bay tidal pool',lat:-34.3182,lon:18.4619,c:[8,16],f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'bordjiesdrif-pool',t:'pool',r:'False Bay',name:'Bordjiesdrif tidal pool',lat:-34.3133,lon:18.462,c:[8,16],f:[.7,.6,.4],why:['Partly sheltered by the point','Sheltered bay','Sheltered bay']},
 {id:'van-riebeeckstrand',r:'Table Bay',name:'Van Riebeeckstrand',full:'Van Riebeeckstrand Beach',lat:-33.7011,lon:18.4395,c:[9,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'holbaai',r:'Table Bay',name:'Holbaai',full:'Holbaai Beach',lat:-33.7468,lon:18.4407,c:[9,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'haakgat',r:'Table Bay',name:'Haakgat',full:'Haakgat Beach',lat:-33.751,lon:18.4414,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'kelpbaai',r:'Table Bay',name:'Kelpbaai',full:'Kelpbaai Beach',lat:-33.7543,lon:18.4415,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'derdesteen',r:'Table Bay',name:'Derdesteen',full:'Derdesteen Beach',lat:-33.7679,lon:18.4451,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'eerstesteen',r:'Table Bay',name:'Eerstesteen',full:'Eerstesteen Beach',lat:-33.7865,lon:18.452,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'table-view',r:'Table Bay',name:'Table View Beach',lat:-33.8155,lon:18.4719,c:[0,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'dolphin-beach',r:'Table Bay',name:'Dolphin Beach',lat:-33.8327,lon:18.4813,c:[1,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'shipwreck',r:'Table Bay',name:'Shipwreck, Table View',full:'Shipwreck Beach',lat:-33.83,lon:18.4803,c:[1,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'sunset-beach',r:'Table Bay',name:'Sunset Beach',lat:-33.8569,lon:18.4881,c:[1,0],f:[.9,.8,1],why:['Open beach, the south-easter blows hard here','Open beach','Faces straight into it']},
 {id:'lagoon-beach',r:'Table Bay',name:'Lagoon Beach',lat:-33.8944,lon:18.4816,c:[12,1],f:[.8,.8,.9],why:['Little shelter','Open beach','Only some shelter from the harbour']},
 {id:'three-anchor-bay',r:'Atlantic',name:'Three Anchor Bay',full:'Three Anchor Bay Beach',lat:-33.9061,lon:18.3979,c:[1,1],f:[.5,.7,1],why:['Signal Hill blocks much of it','Small bay, some shelter','Faces straight into it']},
 {id:'rocklands',r:'Atlantic',name:'Rocklands Beach, Sea Point',full:'Rocklands Beach',lat:-33.9087,lon:18.3933,c:[2,1],f:[.45,.7,1],why:['Signal Hill blocks much of it','Rocks give some shelter','Faces straight into it']},
 {id:'soetwater-pool',t:'pool',r:'Atlantic',name:'Soetwater tidal pool',lat:-34.154,lon:18.3224,c:[3,10],f:[.85,1,.8],why:['Exposed, little shelter','Faces straight into it','Some shelter from the point']},
 {id:'shelly-beach',r:'False Bay',name:'Shelly Beach, Simon\u2019s Town',lat:-34.1724,lon:18.4293,c:[4,7],f:[.7,.6,.4],why:['Partly sheltered','Sheltered bay','Sheltered by the mountain behind']},
 {id:'maclear-beach',r:'Atlantic',name:'Maclear Beach, Cape Point',full:'Maclear Beach',lat:-34.3541,lon:18.4726,c:[8,12],f:[.6,1,.8],why:['Cliffs give some shelter','Faces straight into it','Some shelter from the cliffs']},
 {id:'gordons-bay-main',r:'False Bay',name:'Gordon\u2019s Bay Main Beach',full:'Gordon\u2019s Bay Beach',lat:-34.1578,lon:18.8655,c:[6,9],f:[.5,.7,.6],why:['The mountain gives some shelter, but gusts drop off it','Partly sheltered','Partly sheltered']},
 {id:'harmony-park-pool',t:'pool',r:'False Bay',name:'Harmony Park tidal pool',lat:-34.1396,lon:18.8458,c:[6,8],f:[.9,.8,.5],why:['The south-easter blows hard here','Only some shelter','Blows offshore, so the pool is calmer']},
 {id:'sparks-bay-pool',t:'pool',r:'False Bay',name:'Spark\u2019s Bay tidal pool',lat:-34.2478,lon:18.8542,c:[7,9],f:[.6,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'dappat-se-gat',r:'False Bay',name:'Dappat se Gat',full:'Dappat se Gat Beach',lat:-34.2262,lon:18.8405,c:[7,9],f:[.6,.9,.7],why:['Mountains give some shelter','Open to the swell','Some shelter from the mountains']},
 {id:'yzerfontein',r:'West Coast',name:'Yzerfontein',full:'Yzerfontein Main Beach',lat:-33.3411,lon:18.1606,c:[19,27],f:[.8,.75,1],why:['Blows across from the land, with little to slow it','The headland and harbour shelter the southern end','Faces straight into it']},
 {id:'pearl-bay',r:'West Coast',name:'Pearl Bay, Yzerfontein',full:'Pearl Bay Beach, Yzerfontein',lat:-33.3572,lon:18.1546,c:[19,27],f:[.8,1,.5],why:['Blows along the beach','Faces straight into it','The village and headland shelter it']},
 {id:'tsaarsbank',r:'West Coast',name:'Tsaarsbank (16 Mile Beach)',full:'Tsaarsbank Beach',lat:-33.1489,lon:18.0061,c:[20,28],f:[.95,1,.6],why:['Long open beach, no shelter','Faces straight into it','The hills behind give some shelter']},
 {id:'kraalbaai',r:'West Coast',name:'Kraalbaai',full:'Kraalbaai Beach',lat:-33.1437,lon:18.0242,c:[21,28],still:1,f:[.6,.5,.5],why:['Tucked into the corner of a small bay','The peninsula behind blocks much of it','The peninsula behind blocks much of it']},
 {id:'preekstoel',r:'West Coast',name:'Preekstoel, Langebaan Lagoon',full:'Preekstoel Beach, Langebaan Lagoon',lat:-33.1466,lon:18.029,c:[21,28],still:1,f:[.7,.5,.65],why:['Partly sheltered by the dunes','The peninsula behind blocks much of it','Partly sheltered by Kraalbaai']},
 {id:'langebaan',r:'West Coast',name:'Langebaan',full:'Langebaan Main Beach',lat:-33.0923,lon:18.0299,c:[21,28],still:1,f:[.75,1,.9],why:['The town slows it a little','Blows straight in off the lagoon','Open to it']},
 {id:'shark-bay',r:'West Coast',name:'Shark Bay, Langebaan',full:'Shark Bay Beach, Langebaan',lat:-33.1139,lon:18.046,c:[21,28],still:1,f:[.9,1,.6],why:['Open lagoon shore, no shelter','Faces straight into it','The hill at Langebaan gives some shelter']},
 {id:'leentjiesklip',r:'West Coast',name:'Leentjiesklip, Langebaan',full:'Leentjiesklip Beach, Langebaan',lat:-33.0662,lon:18.0408,c:[22,29],still:1,f:[.75,1,.9],why:['Partly slowed by the land behind','Faces straight into it','Open to it across the bay']},
 {id:'hoedjiesbaai',r:'West Coast',name:'Hoedjiesbaai, Saldanha',full:'Hoedjiesbaai Beach, Saldanha',lat:-33.0059,lon:17.9462,c:[22,29],still:1,f:[.9,.5,.4],why:['Blows straight in across the bay','The town and hills behind shelter it','The town and hills behind shelter it']},
 {id:'tabakbaai',r:'West Coast',name:'Tabakbaai, Saldanha',full:'Tabakbaai Beach, Saldanha',lat:-33.0122,lon:17.9034,c:[22,29],f:[.8,1,.75],why:['Blows off the land, with little to slow it','Faces straight into it','Some shelter from the northern point']},
 {id:'jacobsbaai',r:'West Coast',name:'Jacobsbaai',full:'Jacobsbaai Beach',lat:-32.9641,lon:17.8869,c:[23,30],f:[.7,.85,.6],why:['The small bay gives some shelter','The bay opens towards it','Rocks and dunes give some shelter']},
 {id:'trekoskraal',r:'West Coast',name:'Trekoskraal',full:'Trekoskraal Beach',lat:-32.8842,lon:17.88,c:[23,31],f:[.8,.65,1],why:['Open country behind, little to slow it','The headland shelters the southern corner','Faces straight into it']},
 {id:'tietiesbaai',r:'West Coast',name:'Tietiesbaai',full:'Tietiesbaai Beach',lat:-32.839,lon:17.8616,c:[24,31],f:[.65,.9,.6],why:['Granite boulders give some shelter','The cove opens towards it','Granite boulders give some shelter']},
 {id:'bekbaai',r:'West Coast',name:'Bekbaai, Paternoster',full:'Bekbaai Beach, Paternoster',lat:-32.8107,lon:17.8822,c:[24,32],f:[.75,.7,1],why:['Blows off the land, so the sea is flatter than the wind feels','Partly sheltered by the land to the south','Faces straight into it']},
 {id:'paternoster',r:'West Coast',name:'Paternoster',full:'Paternoster Beach',lat:-32.8077,lon:17.8902,c:[24,32],f:[.75,.6,1],why:['The village slows it a little','The village and point give some shelter','Faces straight into it']},
 {id:'pringle-bay',r:'Overberg',name:'Pringle Bay',full:'Pringle Bay Beach',lat:-34.3426,lon:18.8288,c:[13,17],f:[.6,1,.6],why:['Hangklip gives some shelter','Faces straight into it','Partly sheltered']},
 {id:'bettys-bay',r:'Overberg',name:'Silversands, Betty\u2019s Bay',full:'Silversands Beach, Betty\u2019s Bay',lat:-34.3709,lon:18.8665,c:[13,18],f:[.9,.9,.6],why:['Open beach, little shelter','Open to the swell','Partly sheltered']},
 {id:'kleinmond',r:'Overberg',name:'Kleinmond Beach',lat:-34.3462,lon:19.025,c:[14,19],f:[.9,.8,.6],why:['Open beach, little shelter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'onrus',r:'Overberg',name:'Onrus Beach',lat:-34.4191,lon:19.1805,c:[15,20],f:[.8,.8,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'jan-rabie-pool',t:'pool',r:'Overberg',name:'Jan Rabie tidal pool, Sandbaai',lat:-34.4189,lon:19.1631,c:[15,21],f:[.8,.8,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'marine-pool',t:'pool',r:'Overberg',name:'Marine tidal pool, Hermanus',lat:-34.418,lon:19.2463,c:[15,20],f:[.8,.8,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'millionaires-pool',t:'pool',r:'Overberg',name:'Millionaires\u2019 tidal pool, Hermanus',lat:-34.4144,lon:19.2504,c:[15,22],f:[.8,.8,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'langbaai',r:'Overberg',name:'Langbaai (Kammabaai), Hermanus',lat:-34.4107,lon:19.279,c:[15,22],f:[.7,.8,.5],why:['Cliffs give some shelter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'voelklip',r:'Overberg',name:'Vo\u00eblklip Beach, Hermanus',full:'Vo\u00eblklip Beach, Hermanus',lat:-34.4112,lon:19.2812,c:[15,22],f:[.7,.8,.5],why:['Rocks give some shelter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'grotto',r:'Overberg',name:'Grotto Beach, Hermanus',lat:-34.4151,lon:19.2893,c:[15,22],f:[.9,.8,.5],why:['Long open beach, little shelter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'klipgat',r:'Overberg',name:'Klipgat se Plaat, De Kelders',full:'Klipgat Beach, De Kelders',lat:-34.5454,lon:19.378,c:[16,23],f:[.7,.9,.5],why:['Cliffs give some shelter','Open to the swell','Blows offshore, so it is calmer']},
 {id:'gansbaai-pool',t:'pool',r:'Overberg',name:'Gansbaai tidal pool',lat:-34.5745,lon:19.3463,c:[16,23],f:[.8,.9,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'romansbaai',r:'Overberg',name:'Romansbaai',full:'Romansbaai Beach',lat:-34.6071,lon:19.3294,c:[16,24],f:[.8,.9,.6],why:['Little shelter','Open to the swell','Partly sheltered']},
 {id:'kleinbaai-pool',t:'pool',r:'Overberg',name:'Kleinbaai tidal pool',lat:-34.6183,lon:19.3527,c:[17,23],f:[.8,.9,.5],why:['Faces into the south-easter','Only some shelter','Blows offshore, so it is calmer']},
 {id:'pearly-beach',r:'Overberg',name:'Pearly Beach',lat:-34.6617,lon:19.4745,c:[17,25],f:[.9,.9,.6],why:['Long open beach, little shelter','Open to the swell','Partly sheltered']},
 {id:'silwerstroomstrand',r:'Table Bay',name:'Silwerstroomstrand',lat:-33.5873,lon:18.36,c:[18,26],f:[.9,.8,1],why:['Open beach, little shelter','Open beach','Faces straight into it']},
 {id:'small-bay',r:'Table Bay',name:'Small Bay, Blouberg',full:'Small Bay Beach',lat:-33.796,lon:18.458,c:[0,0],f:[.9,.8,1],why:['The rocks stop the waves, not the south-easter','Rocks break the swell, little wind shelter','Faces straight into it']},
 {id:'queens-beach',r:'Atlantic',name:'Queen\u2019s Beach, Sea Point',full:'Queen\u2019s Beach',lat:-33.9216,lon:18.3784,c:[2,2],f:[.45,.7,1],why:['Signal Hill blocks much of it','Rocks give some shelter','Faces straight into it']},
 {id:'graaffs-pool',t:'pool',r:'Atlantic',name:'Graaff\u2019s Pool, Sea Point',full:'Graaff\u2019s Pool',lat:-33.9126,lon:18.3873,c:[2,1],f:[.45,.7,1],why:['Signal Hill blocks much of it','Partly sheltered','Faces straight into it']},
 {id:'sunrise-beach',r:'False Bay',name:'Sunrise Beach, Muizenberg',full:'Sunrise Beach',lat:-34.1037,lon:18.4822,c:[5,6],f:[1,.65,.45],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the beach is calmer']},
 {id:'danger-beach',r:'False Bay',name:'Danger Beach, St James',full:'Danger Beach',lat:-34.1211,lon:18.4564,c:[5,6],f:[.65,.5,.3],why:['Partly sheltered, the mountain behind slows the wind','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'kalk-bay',r:'False Bay',name:'Kalk Bay harbour beach',full:'Kalk Bay Beach',lat:-34.1281,lon:18.4483,c:[5,6],f:[.5,.5,.3],why:['The mountain slows the wind and the harbour wall helps','Mountain gives some shelter','Sheltered by the mountain behind']},
 {id:'clovelly',r:'False Bay',name:'Clovelly',full:'Clovelly Beach',lat:-34.1322,lon:18.4385,c:[4,6],f:[.9,.55,.4],why:['Faces into the south-easter','Partly sheltered','Sheltered by the hills behind']},
 {id:'waters-edge',r:'False Bay',name:'Water\u2019s Edge, Simon\u2019s Town',full:'Water\u2019s Edge Beach',lat:-34.1945,lon:18.4484,c:[4,7],f:[.4,.5,.6],why:['Boulders break the wind','Boulders break the wind','Partly sheltered']},
 {id:'fishermans-beach',r:'False Bay',name:'Fisherman\u2019s Beach, Simon\u2019s Town',full:'Fisherman\u2019s Beach',lat:-34.2059,lon:18.4584,c:[4,7],f:[.55,.5,.6],why:['Rocks and boulders give some shelter','Partly sheltered','Partly sheltered']},
 {id:'macassar',r:'False Bay',name:'Macassar',full:'Macassar Beach',lat:-34.077,lon:18.7478,c:[6,15],f:[1,.8,.5],why:['Wide open, the south-easter blows hard here','Open beach','Blows offshore, so the beach is calmer']},
 {id:'strandfontein-pool',t:'pool',r:'False Bay',name:'Strandfontein tidal pool',lat:-34.0887,lon:18.5544,c:[10,14],f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the pool is calmer']},
 {id:'monwabisi-pool',t:'pool',r:'False Bay',name:'Monwabisi tidal pool',lat:-34.0738,lon:18.6875,c:[11,15],f:[1,.7,.5],why:['Faces straight into the south-easter','Partly sheltered','Blows offshore, so the pool is calmer']}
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
// The forecast is read once per square and once per stretch of sea, and shared by every beach in it. That keeps the
// download small and the number of calls low. The sea is read a little way out, because close to the shore around
// Fish Hoek and Simon’s Town the nearest reading is on the Atlantic side of the peninsula.
const AIR=[[-33.7929,18.4555],[-33.8791,18.4862],[-33.9237,18.3776],[-34.0459,18.3546],[-34.1751,18.3485],[-34.1077,18.4699],[-34.119,18.8275],[-34.1656,18.8588],[-34.2571,18.3823],[-33.7251,18.4413],[-34.0758,18.6184],[-34.074,18.6751],[-33.8944,18.4816],[-34.3426,18.8288],[-34.3462,19.025],[-34.4191,19.1805],[-34.5454,19.378],[-34.6183,19.3527],[-33.5873,18.36],[-33.3411,18.1606],[-33.1489,18.0061],[-33.1,18.1],[-33.0059,17.9462],[-32.9641,17.8869],[-32.8077,17.8902]];
const SEA=[[-33.7929,18.4555],[-33.8791,18.4862],[-33.9237,18.3776],[-34.0081,18.341],[-34.113,18.3535],[-34.1751,18.3485],[-34.13,18.49],[-34.2,18.54],[-34.119,18.8275],[-34.1656,18.8588],[-34.1418,18.3225],[-34.2571,18.3823],[-34.3546,18.482],[-34.0758,18.6184],[-34.0868,18.5580],[-34.074,18.6751],[-34.28,18.53],[-34.3426,18.8288],[-34.3709,18.8665],[-34.3462,19.025],[-34.4191,19.1805],[-34.4189,19.1631],[-34.4144,19.2504],[-34.5454,19.378],[-34.6071,19.3294],[-34.6617,19.4745],[-33.5873,18.36],[-33.3411,18.1606],[-33.17,17.98],[-33.03,17.87],[-32.9641,17.875],[-32.875,17.875],[-32.7917,17.875]];
// A beach added without c uses the readings of the nearest beach that has them
BEACHES.forEach(b=>{if(!b.c)b.c=BEACHES.filter(o=>o.c).sort((x,y)=>Math.hypot(x.lat-b.lat,x.lon-b.lon)-Math.hypot(y.lat-b.lat,y.lon-b.lon))[0].c});
const AIR_VARS=['wind_speed_10m','wind_gusts_10m','wind_direction_10m','precipitation','precipitation_probability','temperature_2m','uv_index'],SEA_VARS=['wave_height','sea_surface_temperature','sea_level_height_msl'];
const DP={wind_direction_10m:0,precipitation_probability:0,temperature_2m:0,wave_height:2,sea_level_height_msl:2};
const FIRST_HOUR=6,DAY_HOURS=15,DAYS=4;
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
const WNAME=['Northerly','North-easter','Easterly','South-easter','Southerly','South-wester','Westerly','North-wester'];
const windName=d=>WNAME[Math.round(d/45)%8];
return {BEACHES,rateHour,windName,sector,AIR,SEA,squares:k=>k?SEA:AIR,forecastUrls,pack,unpack,FIRST_HOUR,DAY_HOURS,DAYS};
})();

// Everything on the site that depends on the forecast, as HTML. It runs in the browser (src/app.js) and on
// Cloudflare (functions/[[path]].js), so visitors, Google and other search engines all get the same live page.
globalThis.BDUI=(()=>{
const {BEACHES,rateHour,windName,DAY_HOURS:HN,FIRST_HOUR:H0}=BD,LAST=BD.DAYS-1;
const byId=new Map(BEACHES.map((b,i)=>[b.id,i]));
const COL={g:['var(--g)','var(--gi)','Calm','\u2713'],a:['var(--a)','var(--ai)','Breezy','~'],r:['var(--r)','var(--ri)','Windy','!'],w:['var(--w)','var(--wi)','Rain','<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8 8 5 11.500 5 15.500a7 7 0 0 0 14 0C19 11.500 16 8 12 2z" fill="currentColor"/></svg>']};
const RANK={g:0,a:1,r:2,w:3};
const HOURS=[8,9,10,11,12,13,14,15,16,17,18];
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const full=b=>b.full||b.name;
const hourName=h=>h===12?'12pm':h>12?(h-12)+'pm':h+'am';
const list3=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const low=s=>/^(Lion|Signal|Hangklip|Table|The Sentinel|The Twelve)/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);

// The time in Cape Town (UTC+2 all year), wherever the visitor or the server is
const clock=(ms=Date.now())=>{const t=new Date(ms+72e5);return {date:t.toISOString().slice(0,10),h:t.getUTCHours(),m:t.getUTCMinutes()}};
// What to show first: the current hour, or tomorrow at 10am once the beach day is over
const start=(ms)=>{const c=clock(ms),h=c.h+(c.m>30?1:0);return h>18?{day:1,hour:10,now:c.h}:{day:0,hour:Math.max(8,h),now:c.h}};
const dateOf=(D,day)=>new Date(Date.parse(D.date+'T00:00Z')+(day+D.off)*864e5);
const dayWord=(D,day)=>day===0?'today':day===1?'tomorrow':'on '+DAYS[dateOf(D,day).getUTCDay()];
// Just after midnight the forecast can be a few minutes behind, so never look past its last day
const last=(D,day)=>Math.min(day+D.off,LAST),idx=(D,day,h)=>last(D,day)*HN+h-H0;
const rate=(D,bi,day,h)=>rateHour(BEACHES[bi],D.b[bi],idx(D,day,h));

// Air temperature at one beach, or the average over the Cape Town beaches. high: the warmest hour between 8am and 6pm
const air=(D,day,h,bi)=>{const i=idx(D,day,h),v=(bi==null?CITY:[bi]).map(k=>D.b[k].temperature_2m[i]).filter(x=>x!=null);return v.length?v.reduce((a,x)=>a+x,0)/v.length:null};
const high=(D,day,bi)=>{const v=HOURS.map(h=>air(D,day,h,bi)).filter(x=>x!=null);return v.length?Math.round(Math.max(...v)):null};

function days(D,S,bi){
  return '<div class="days" role="group" aria-label="Day">'+[0,1,2,3].map(d=>{
    const t=dateOf(D,d),hi=high(D,d,bi),nm=d===0?'Today':d===1?'Tomorrow':DAYS[t.getUTCDay()].slice(0,3);
    const bar=bi==null?'':'<i class="bar" aria-hidden="true">'+HOURS.map(h=>'<u style="background:'+COL[rate(D,bi,d,h).k][0]+'"></u>').join('')+'</i>';
    return '<button type="button" aria-pressed="'+(d===S.day)+'" data-d="'+d+'"><b>'+nm+'</b><span>'+t.getUTCDate()+' '+MONTHS[t.getUTCMonth()]+'</span>'+(hi==null?'':'<span class="hi">max '+hi+'°</span>')+bar+'</button>'}).join('')+'</div>';
}
// The average over the Cape Town beaches
const CITY=BEACHES.map((b,i)=>b.r==='Overberg'||b.r==='West Coast'?-1:i).filter(i=>i>=0);
const mean=(D,day,h)=>{const i=idx(D,day,h);return CITY.reduce((a,bi)=>a+D.b[bi].wind_speed_10m[i],0)/CITY.length};
function wind(D,S){
  const i=idx(D,S.day,S.hour),sp=Math.round(mean(D,S.day,S.hour)),dir=D.b[byId.get('camps-bay')].wind_direction_10m[i];
  let peak=0,ph=8;for(const h of HOURS){const v=mean(D,S.day,h);if(v>peak){peak=v;ph=h}}
  const n=windName(dir),t=air(D,S.day,S.hour);
  return '<div class="ic"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+((dir+180)%360)+'deg)"><path d="M12 3v18M12 3l-6 6M12 3l6 6" fill="none" stroke="#0E6E78" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div><b>'+(sp<10?'Light '+n.toLowerCase():n)+' '+sp+' km/h</b><small>Peaks around '+Math.round(peak)+' km/h at '+hourName(ph)+'</small></div>'+(t==null?'':'<div class="deg"><b>'+Math.round(t)+'°</b><small>air</small></div>');
}
const small=r=>r.k==='w'?'Rain likely'+(r.pp?' ('+Math.round(r.pp)+'% chance)':''):r.gusty?'Strong gusts, up to '+r.gu+' km/h':r.why;
const row=(r,tag,plain,far)=>{const c=COL[r.k];return '<a class="row" href="/'+r.b.id+'"><span class="dot" style="background:'+c[0]+';color:'+c[1]+'">'+tag+'</span><span><b>'+esc(r.b.name)+' · '+c[2]+(r.b.t==='pool'&&!plain?'<span class="tp">Tidal pool</span>':'')+'</b><small>'+esc(small(r))+'</small></span><span class="kmh">'+(r.air==null?'':'<b>'+Math.round(r.air)+'°</b>')+(far?far+' · ':'')+Math.round(r.eff)+' km/h</span></a>'};
const inRegion=(b,g)=>!g||g==='All'||(g==='Tidal pools'?b.t==='pool':b.r===g);
function ranked(D,S,keep){
  const R=BEACHES.map((b,bi)=>({b,bi})).filter(o=>keep(o.b)).map(o=>({...o,...rate(D,o.bi,S.day,S.hour),air:air(D,S.day,S.hour,o.bi)}));
  const allWet=R.length>0&&R.every(r=>r.k==='w');
  R.sort(allWet?(a,b)=>(a.pp||0)-(b.pp||0)||a.eff-b.eff:(a,b)=>RANK[a.k]-RANK[b.k]||a.eff-b.eff);
  return {R,allWet};
}
// The same answer in a sentence, for people who want it quickly
function answer(R,allWet,when,all){
  if(allWet)return '';
  const nm=a=>list3(a.map(r=>esc(r.b.name.replace(/,.*/,'')))),calm=R.filter(r=>r.k==='g'),windy=R.filter(r=>r.k==='r');
  const top=(calm.length?calm:R.filter(r=>r.k==='a')).slice(0,3);
  if(!top.length)return '';
  const first=calm.length?(calm.length>3?calm.length+(all?' beaches':' of these')+' look calm '+when+', including '+nm(top):calm.length===1?nm(top)+' looks calm '+when:nm(top)+' look calm '+when):(all?'No beach':'None of these')+' is fully calm '+when+'. The most sheltered '+(top.length>1?'are ':'is ')+nm(top);
  return '<p class="ans">'+first+'.'+(windy.length?' It’s windy at '+(windy.length>3?windy.length+' others.':nm(windy)+'.'):'')+'</p>';
}
// o: ids to include, region, how many to show, a heading
function list(D,S,o={}){
  const ids=o.ids&&new Set(o.ids),{R,allWet}=ranked(D,S,b=>ids?ids.has(b.id):inRegion(b,o.region));
  const when=dayWord(D,S.day)+' at '+hourName(S.hour),what=o.what||(o.region==='Tidal pools'?'tidal pools':'beaches');
  // When every beach is wet, say so instead of calling them the best, and list the least rainy first
  return (allWet?'<h2>Rain likely at every beach '+when+'</h2><p class="ans">Least rainy first. Try another time or day.</p>':'<h2>Best '+what+' '+when+'</h2>'+answer(R,allWet,when,what==='beaches'))+R.slice(0,o.n||(S.more||R.length<26?R.length:20)).map((r,n)=>row(r,n+1,o.region==='Tidal pools'||what==='tidal pools')).join('')+
    (!o.n&&!S.more&&R.length>25?'<button type="button" class="all" data-more>Show all '+R.length+'</button>':'');
}

// One beach: verdict, hours, sea, warnings
function beach(D,S,o){
  const bi=byId.get(o.id);if(bi==null)return '';
  const b=BEACHES[bi],x=D.b[bi],i=idx(D,S.day,S.hour),r=rate(D,bi,S.day,S.hour),c=COL[r.k];
  const hrs=HOURS.map(h=>({h,...rate(D,bi,S.day,h),air:air(D,S.day,h,bi)}));
  // Only advise on hours that are still to come
  const nowH=S.day===0?S.now:0,left=hrs.filter(h=>h.h>=nowH),rem=left.length?left:hrs;
  const span=rem.length<hrs.length?'for the rest of the day':'all day',all=k=>rem.every(h=>h.k===k);
  // Rough sea in the hours to come: still say the wind is calm, but don't say go
  const rough=x.marine&&rem.some(h=>x.marine.wave_height[idx(D,S.day,h.h)]>=(b.t==='pool'?1.5:2));
  let verdict;
  if(all('g'))verdict=rough?'Calm wind, rough sea':'Go: calm '+span;
  else if(all('r'))verdict='Windy '+span;
  else if(all('w'))verdict='Rain '+span;
  else if(r.k==='g'){const bad=hrs.find(h=>h.h>S.hour&&h.k!=='g');verdict=bad?(bad.k==='w'?'Calm and dry until ':'Calm until ')+hourName(bad.h):'Calm at '+hourName(S.hour)}
  else{const good=rem.find(h=>h.h>S.hour&&h.k==='g')||rem.find(h=>h.k==='g');verdict=good?(r.k==='w'?'Dry and calm at ':'Calmer at ')+hourName(good.h):c[2]+' at '+hourName(S.hour)}
  const mar=x.marine,sst=mar&&mar.sea_surface_temperature[i],wave=mar&&mar.wave_height[i];
  const warm=x.temperature_2m[i],uv=Math.round(x.uv_index[i]);
  const heads=[];
  if(sst!=null&&sst<16)heads.push(['#7EC3F0','<b>Cold water</b> · about '+Math.round(sst)+'°C'+(r.s===0&&b.r!=='False Bay'?', the south-easter brings icy upwelling':'')]);
  const uvMax=Math.max(...rem.map(h=>x.uv_index[idx(D,S.day,h.h)]));
  if(uvMax>=8){let last=18;for(let h=18;h>=8;h--){if(x.uv_index[idx(D,S.day,h)]>=8){last=h+1;break}}heads.push(['#FF8F82','<b>'+(uvMax>=11?'Extreme':'Very high')+' UV</b> · stay in the shade until '+hourName(Math.min(last,18))])}
  if(r.gu>=40)heads.push(['#FFC85C','<b>Strong gusts</b> · up to '+r.gu+' km/h']);
  const wetH=rem.find(h=>h.k==='w');if(wetH)heads.push(['#7EA6D3','<b>Rain likely</b> · '+(wetH===rem[0]&&S.day===0?'now':'from about '+hourName(wetH.h))]);
  const fb=hrs.find(h=>h.h>S.hour&&h.k!=='w'&&RANK[h.k]>RANK[r.k]);if(fb)heads.push(['#FFC85C','<b>Wind picks up</b> · from about '+hourName(fb.h)]);
  if(b.t==='pool'&&wave!=null&&wave>=1.5)heads.push(['#FFC85C','<b>Waves may wash over the pool wall</b> · swell around '+wave.toFixed(1)+' m']);
  else if(wave!=null&&wave>=2)heads.push(['#FFC85C','<b>Big waves</b> · around '+wave.toFixed(1)+' m']);
  if(!heads.length)heads.push(['#7DD8C0','<b>Nothing to flag</b> · enjoy the beach']);
  let tide='';
  if(mar){let lo=1e9,lh=null;for(let h=H0;h<=20;h++){const v=mar.sea_level_height_msl[idx(D,S.day,h)];if(v!=null&&v<lo){lo=v;lh=h}}if(lh!=null)tide='<span>Low tide <b>~'+String(lh).padStart(2,'0')+':00</b></span>'}
  const ss=D.sunset[last(D,S.day)]||'';
  return '<div class="hd" style="background:'+c[0]+';color:'+c[1]+'"><a class="back" href="/"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Map</a>'+
   '<h1>'+esc(full(b))+' <small>weather '+dayWord(D,S.day)+'</small></h1>'+(b.t==='pool'&&!/pool/i.test(full(b))?'<span class="tp">Tidal pool</span>':'')+'<div class="pills"><span class="pill" style="color:'+c[1]+'">'+verdict+'</span>'+(warm==null?'':'<span class="pill" style="color:'+c[1]+'">'+Math.round(warm)+'°C at '+hourName(S.hour)+'</span>')+'</div><p>'+windName(r.dir)+' '+r.sp+' km/h at '+hourName(S.hour)+': '+(r.gusty?'strong gusts, up to '+r.gu+' km/h':esc(low(r.why)))+'</p></div>'+
   '<div class="dayrow">'+days(D,S,bi)+'</div>'+
   '<div class="strip"><span class="lbl">Wind (km/h) and temperature '+dayWord(D,S.day)+'</span><div class="hours">'+hrs.map(h=>{const cc=COL[h.k];return '<button type="button" data-h="'+h.h+'" aria-pressed="'+(h.h===S.hour)+'" aria-label="'+hourName(h.h)+': '+cc[2]+', '+Math.round(h.eff)+' km/h'+(h.air==null?'':', '+Math.round(h.air)+' degrees')+'"><em style="background:'+cc[0]+';color:'+cc[1]+'">'+Math.round(h.eff)+'</em>'+(h.air==null?'':'<b>'+Math.round(h.air)+'°</b>')+'<span>'+(h.h>12?h.h-12:h.h)+'</span></button>'}).join('')+'</div></div>'+
   '<div class="stats"><span class="lbl">Weather and sea at '+hourName(S.hour)+'</span><div style="background:#FDE3B8"><b style="color:#7a3a0c">'+(warm==null?'–':Math.round(warm)+'°')+'</b><span>Air</span></div><div style="background:#CBEFF2"><b style="color:#0f4f75">'+(sst!=null?Math.round(sst)+'°':'–')+'</b><span>Water</span></div><div style="background:#FFD6CF"><b style="color:#8a1f14">'+uv+'</b><span>UV</span></div><div style="background:#DDF3EC"><b style="color:#0b4a3d">'+(wave!=null?wave.toFixed(1)+'m':'–')+'</b><span>Waves</span></div></div>'+
   '<div class="heads"><span class="lbl">Heads up</span>'+heads.map(h=>'<div class="hrow"><i style="background:'+h[0]+'"></i><span>'+h[1]+'</span></div>').join('')+'</div>'+
   '<div class="info">'+tide+(ss?'<span>Sunset <b>'+ss+'</b></span>':'')+'</div>';
}
const km=(a,b)=>{const r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);return 12742*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2))};
const dist=d=>d<1?'under 1 km':Math.round(d)+' km';
// Where to go instead: the calmest beaches within reach that are doing better than this one right now
function instead(D,S,o){
  const bi=byId.get(o.id);if(bi==null)return '';
  const b=BEACHES[bi],me=rate(D,bi,S.day,S.hour),when=dayWord(D,S.day)+' at '+hourName(S.hour);
  const near=BEACHES.map((q,i)=>({b:q,bi:i,d:km(b,q)})).filter(q=>q.bi!==bi&&(q.d<=30)).map(q=>({...q,...rate(D,q.bi,S.day,S.hour),air:air(D,S.day,S.hour,q.bi)}));
  const better=near.filter(q=>RANK[q.k]<RANK[me.k]||(q.k===me.k&&q.eff<me.eff-4)).sort((a,z)=>RANK[a.k]-RANK[z.k]||a.d-z.d);
  // Don't fill the list with one cluster, like all four Clifton beaches
  const pick=[];for(const q of better){if(pick.length<4&&!pick.some(p=>km(p.b,q.b)<.6))pick.push(q)}
  if(!pick.length){
    const n=full(b).replace(/,.*/,''),N=/tidal pool$/.test(n)?'The '+n:n;
    return '<p>'+esc(N)+(me.k==='g'?' looks calm '+when+', so there’s no need to go anywhere else.':' is as sheltered as anywhere within 30 km '+when+'. Try another time or day.')+'</p>';
  }
  return '<p>These have less wind on the beach '+when+':</p>'+pick.map(q=>row(q,COL[q.k][3],false,dist(q.d))).join('');
}

// Wind by area, before any shelter: for the wind page
const AREAS=[['Sea Point to Llandudno','camps-bay'],['Hout Bay to Kommetjie','hout-bay'],['Milnerton','milnerton'],['Blouberg','bloubergstrand'],['Muizenberg to Kalk Bay','muizenberg'],['Fish Hoek to Simon’s Town','fish-hoek'],['Strandfontein to Monwabisi','strandfontein'],['Strand to Gordon’s Bay','strand'],['Cape Point','buffels-bay'],['Langebaan','langebaan'],['Hermanus','grotto']];
const tone=v=>v<15?'g':v<30?'a':'r';
function windy(D,S){
  const rows=AREAS.map(([n,id])=>{const x=D.b[byId.get(id)];return '<tr><th scope="row"><a href="/'+id+'">'+n+'</a></th>'+HOURS.filter(h=>h%2===0).map(h=>{const v=Math.round(x.wind_speed_10m[idx(D,S.day,h)]),c=COL[tone(v)];return '<td style="background:'+c[0]+';color:'+c[1]+'">'+v+'</td>'}).join('')+'</tr>'}).join('');
  const m=[0,1,2,3].flatMap(d=>HOURS.map(h=>({d,h,v:mean(D,d,h)}))).filter(o=>o.d>S.day||(o.d===S.day&&o.h>=(S.day===0?S.now:S.hour)));
  const at=o=>hourName(o.h)+' '+dayWord(D,o.d),top=m.reduce((a,o)=>o.v>a.v?o:a),now=mean(D,S.day,S.hour),ease=m.find(o=>o.v<15&&(o.d>S.day||o.h>S.hour));
  const name=windName(D.b[byId.get('camps-bay')].wind_direction_10m[idx(D,S.day,S.hour)]).toLowerCase(),the=/ly$/.test(name)?'The '+name+' wind':'The '+name;
  const say=(now<15?'The wind is light '+dayWord(D,S.day)+' at '+hourName(S.hour)+'. ':ease?the+' should ease below 15 km/h by '+at(ease)+'. ':the+' isn’t forecast to ease below 15 km/h in the daytime before '+at(m[m.length-1])+'. ')+
    (top.v>=20?'The strongest wind in the next few days is forecast for '+at(top)+', averaging about '+Math.round(top.v)+' km/h across Cape Town’s beaches.':'No strong wind is forecast over the next few days.');
  return '<div class="wind">'+wind(D,S)+'</div><p class="ans">'+say+'</p><div class="dayrow">'+days(D,S)+'</div>'+
    '<div class="scroll"><table class="grid"><caption>Forecast wind '+dayWord(D,S.day)+' in km/h, before any shelter</caption><thead><tr><th scope="col">Area</th>'+HOURS.filter(h=>h%2===0).map(h=>'<th scope="col">'+hourName(h)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}
// Sea temperature by stretch of coast: for the water temperature page
const SEAS=[['Paternoster','paternoster'],['Yzerfontein','yzerfontein'],['Blouberg and Melkbosstrand','bloubergstrand'],['Milnerton to Sea Point','rocklands'],['Clifton and Camps Bay','clifton-4th'],['Llandudno and Hout Bay','llandudno'],['Noordhoek and Kommetjie','noordhoek'],['Scarborough','scarborough'],['Cape Point, False Bay side','buffels-bay'],['Simon’s Town and Boulders','boulders'],['Muizenberg to Fish Hoek','muizenberg'],['Strandfontein','strandfontein'],['Strand','strand'],['Gordon’s Bay','bikini-beach'],['Hermanus','grotto'],['Gansbaai','gansbaai-pool']];
function sea(D,S){
  const val=(id,d)=>{const m=D.b[byId.get(id)].marine;return m?m.sea_surface_temperature[idx(D,d,12)]:null};
  const now=SEAS.map(([n,id])=>({n,id,v:[0,1,2,3].map(d=>val(id,d))})).filter(o=>o.v[0]!=null);
  if(!now.length)return '<p class="ans">Today’s sea temperatures aren’t available right now. Try again in a few minutes.</p>';
  const s=[...now].sort((a,b)=>b.v[0]-a.v[0]),hot=s[0],cold=s[s.length-1],c=v=>v==null?'–':v.toFixed(0)+'°';
  const tint=v=>v==null?'':v<13?'background:#B7CDE6;color:#17365c':v<16?'background:#CBEFF2;color:#0f4f75':v<18?'background:#DDF3EC;color:#0b4a3d':'background:#FDE3B8;color:#7a3a0c';
  return '<p class="ans">The warmest sea today is around '+hot.n+', at about '+Math.round(hot.v[0])+'°C. The coldest is around '+cold.n+', at about '+Math.round(cold.v[0])+'°C.</p>'+
    '<div class="scroll"><table class="grid"><caption>Sea temperature at midday, in °C</caption><thead><tr><th scope="col">Stretch of coast</th>'+[0,1,2,3].map(d=>'<th scope="col">'+(d===0?'Today':d===1?'Tomorrow':DAYS[dateOf(D,d).getUTCDay()].slice(0,3))+'</th>').join('')+'</tr></thead><tbody>'+
    now.map(o=>'<tr><th scope="row"><a href="/'+o.id+'">'+o.n+'</a></th>'+o.v.map(v=>'<td style="'+tint(v)+'">'+c(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
// Fills <div class="live" data-k="list" ...>. The attributes say which piece and which beaches
const PARTS={days:(D,S)=>days(D,S),wind,list:(D,S,o)=>list(D,S,{region:o.region||S.region,ids:o.ids?o.ids.split(' '):null,n:+o.n||0,what:o.what}),beach,instead,windy,sea};
const render=(k,D,S,o)=>PARTS[k]?PARTS[k](D,S,o||{}):'';
return {render,start,clock,idx,rate,dayWord,hourName,km,COL,RANK,HOURS,byId,full,esc,list3,verdictTitle:b=>full(b)};
})();

// What happens in the browser: loads the forecast, keeps the live parts of the page up to date, draws the map,
// opens pages without a full reload, and runs the alerts sign-up
(()=>{
const {BEACHES,pack,unpack,squares,forecastUrls}=BD,{render,start,clock,rate,dayWord,hourName,COL,byId}=BDUI;
// Address of the alerts sign-up service. While this is empty, alerts are hidden on the site.
const ALERTS_URL='https://alerts.beachday.co.za/signup';
const FORECAST_URL='https://alerts.beachday.co.za/conditions';
const MAX_ALERTS=3;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const S={...start(),region:'All'};
let D=null,loadedAt=0,touched=false;

async function load(){
  const key='bd-c2',today=clock().date;
  try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&Date.now()-c.t<30*60e3&&c.d.d===today){loadedAt=c.t;return unpack(c.d,today)}}catch(e){}
  // The forecast comes from beachday's own service, shared by all visitors. If that fails, ask Open-Meteo directly
  let c;
  try{const r=await fetch(FORECAST_URL);if(!r.ok)throw 0;c=await r.json();if(c.w.length!==squares(0).length)throw 0}
  catch(e){const u=forecastUrls(),[f,m]=await Promise.all([fetch(u[0]).then(r=>r.json()),fetch(u[1]).then(r=>r.json()).catch(()=>null)]);c=pack(f,m)}
  loadedAt=Date.now();
  try{localStorage.setItem(key,JSON.stringify({t:loadedAt,d:c}));localStorage.removeItem('bd-c1')}catch(e){}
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
// The city itself: the far ends of the coast would make everything else tiny
const city=b=>b.r!=='Overberg'&&b.r!=='West Coast'&&b.id!=='silwerstroomstrand';
const homeBounds=()=>L.latLngBounds(BEACHES.filter(city).map(b=>[b.lat,b.lon]));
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
  const ids=guideIds(),sel=beachId();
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
const regionBounds=()=>{const f=BEACHES.filter(b=>S.region==='All'?city(b):S.region==='Tidal pools'?b.t==='pool':b.r===S.region);return L.latLngBounds(f.map(b=>[b.lat,b.lon]))};

// ---- Moving between pages without a full reload, so the map stays where it is ----
const pages=new Map();
function page(path){
  const old=pages.get(path);if(old&&Date.now()-old.t<6e5)return old.p;
  const p=fetch(path).then(async r=>{
    if(!r.ok||!/html/.test(r.headers.get('content-type')))throw 0;
    const d=new DOMParser().parseFromString(await r.text(),'text/html'),v=$('#view',d);
    // Pages that show an email address load in full, because Cloudflare hides the address until its own code has run
    if(!v||v.innerHTML.includes('/cdn-cgi/l/'))throw 0;
    return {html:v.innerHTML,title:d.title,cls:d.body.className,can:$('link[rel=canonical]',d)?.href};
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
  paint();controls();ready();scrollTo(0,y);
  if(map){if(shown())map.invalidateSize();else map.stop()}
  if(fly){focusMap();if(!was)nearHere()}
}
history.scrollRestoration='manual';
addEventListener('popstate',e=>{if(!oldLink())go(location.pathname,{push:false,y:e.state?.y||0})});
// Older links like beachday.co.za/#/clifton-4th still work
function oldLink(){const id=location.hash.startsWith('#/')?location.hash.slice(2):'';if(!byId.has(id))return false;history.replaceState(null,'','/'+id);go('/'+id,{push:false});return true}
const inner=a=>a&&a.origin===location.origin&&!a.target&&!a.hash&&/^\/[a-z0-9-]*$/.test(a.pathname)&&a.pathname!=='/privacy'?a.pathname:null;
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
  if(a.id==='home'){Object.assign(S,start(),{region:'All',more:false});touched=false;
    here='';const all=()=>{if(shown())map.flyToBounds(homeBounds(),{padding:[20,20],duration:.8})};
    if(p!==location.pathname)go(p,{fly:false}).then(all);else{paint();scrollTo({top:0,behavior:'smooth'});all()}
    return}
  if(a.classList.contains('back')&&history.state?.from===p)return history.back();
  if(p!==location.pathname)go(p);
});
document.addEventListener('input',e=>{if(e.target.id==='hour'){S.hour=+e.target.value;touched=true;soon()}});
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
  $('#alS').innerHTML='<option value="">'+(full?'Remove one to choose another':picks.length?'Add another beach':'Choose a beach')+'</option>'+['Atlantic','False Bay','Table Bay','West Coast','Overberg'].map(r=>'<optgroup label="'+r+'">'+BEACHES.filter(b=>b.r===r&&!picks.includes(b.id)).sort((a,b)=>a.name.localeCompare(b.name)).map(b=>'<option value="'+b.id+'">'+b.name+'</option>').join('')+'</optgroup>').join('');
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
