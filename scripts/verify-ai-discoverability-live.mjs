import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {origin,discoverabilityRoutes} from '../src/publication/apply-ai-discoverability.mjs';
// Read-only publication gate: never sends analytics events or submits forms.
// Exact source comparison proves release delivery, not indexing or rankings.
const root=resolve(import.meta.dirname,'..');
const paths=[...discoverabilityRoutes,'/robots.txt','/sitemap.xml','/llms.txt'];
const results=[];
for(let i=0;i<paths.length;i+=4){
 await Promise.all(paths.slice(i,i+4).map(async path=>{
  const file=path.endsWith('/')?path.slice(1)+'index.html':path.slice(1);
  const expected=await readFile(resolve(root,file),'utf8');
  const response=await fetch(origin+path,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(30000)});
  assert.equal(response.status,200,path+' HTTP status');
  assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag')??''),path+' X-Robots-Tag');
  assert.equal(await response.text(),expected,path+' differs from checked-out release');
  results.push({path,status:response.status,exactMatch:true});
 }));
}
console.log(JSON.stringify({checkedAt:new Date().toISOString(),origin,pages:discoverabilityRoutes.length,files:results.length,indexing:'not measured',results:results.sort((a,b)=>a.path.localeCompare(b.path))},null,2));
