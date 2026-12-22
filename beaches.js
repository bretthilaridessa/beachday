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
