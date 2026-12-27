// Makes every page of the site. Run it after changing anything in src/, tools/ or beaches.js:   node tools/pages.mjs
// Never edit the .html files or a/site.js by hand: they are made by this script and will be overwritten.
import fs from 'node:fs';
import path from 'node:path';
import {build} from './build.mjs';
import {FACTS,GATES} from './content.mjs';
import {GUIDES} from './guides.mjs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),at=f=>path.join(root,f),read=f=>fs.readFileSync(at(f),'utf8');
const beaches=read('beaches.js'),ui=read('src/ui.js'),app=read('src/app.js');
(0,eval)(beaches);(0,eval)(ui);
const out=build({BD:globalThis.BD,BDUI:globalThis.BDUI,FACTS,GATES,GUIDES,climate:JSON.parse(read('tools/climate.json')),css:read('src/app.css'),js:[beaches,ui,app].join('\n'),
  seen:fs.existsSync(at('tools/lastmod.json'))?JSON.parse(read('tools/lastmod.json')):{},today:new Date(Date.now()+72e5).toISOString().slice(0,10)});
fs.mkdirSync(at('a'),{recursive:true});
for(const [f,t] of Object.entries(out))fs.writeFileSync(at(f),t);
console.log('Made '+Object.keys(out).filter(f=>f.endsWith('.html')).length+' pages, a/site.js and sitemap.xml');
