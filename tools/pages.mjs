// Makes every page of the site. Run it after changing anything in src/, tools/, beaches.js or coasts.js:   node tools/pages.mjs
// Never edit the .html files or the code in a/ by hand: they are made by this script and will be overwritten.
import fs from 'node:fs';
import path from 'node:path';
import {build} from './build.mjs';
import {FACTS,GATES} from './content.mjs';
import {MORE} from './content-coasts.mjs';
import {GUIDES} from './guides.mjs';
import {COASTS} from './coasts.mjs';
import {COUNTRY} from './country.mjs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),at=f=>path.join(root,f),read=f=>fs.readFileSync(at(f),'utf8'),json=f=>JSON.parse(read(f));
const [core,ui,app]=['src/core.js','src/ui.js','src/app.js'].map(read);
for(const code of [read('beaches.js'),read('coasts.js'),core,ui])(0,eval)(code);
// Each coast gets its own code, with only its own beaches in it
const areas=globalThis.BDareas,BDS={},UIS={},code={};
for(const [id,A] of Object.entries(areas)){
  code[id]=['globalThis.BDarea='+JSON.stringify(A)+';',core,'globalThis.BD=BDcore.make(BDarea);',ui,'globalThis.BDUI=BDui(BD);',app].join('\n');
  BDS[id]=globalThis.BDcore.make(A);UIS[id]=globalThis.BDui(BDS[id]);
}
const out=build({BDS,UIS,FACTS:{...FACTS,...MORE},GATES,GUIDES,COASTS,COUNTRY,MAP:json('tools/south-africa.json'),climate:json('tools/climate.json'),coastClimate:json('tools/climate-coasts.json'),css:read('src/app.css'),code,
  seen:fs.existsSync(at('tools/lastmod.json'))?json('tools/lastmod.json'):{},today:new Date(Date.now()+72e5).toISOString().slice(0,10)});
fs.mkdirSync(at('a'),{recursive:true});
for(const [f,t] of Object.entries(out))fs.writeFileSync(at(f),t);
console.log('Made '+Object.keys(out).filter(f=>f.endsWith('.html')).length+' pages, the code for '+Object.keys(code).length+' coasts and sitemap.xml');
