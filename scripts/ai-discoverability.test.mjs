import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {apply,origin,priorities,structuredData,discoverabilityReleaseDate,discoverabilityRoutes,refreshDiscoverabilitySitemap} from '../src/publication/apply-ai-discoverability.mjs';
const root=resolve(import.meta.dirname,'..');
const load=route=>readFile(join(root,route.slice(1),'index.html'),'utf8');
const find=(html,type)=>structuredData(html).filter(n=>n['@type']===type);
const reg=JSON.parse(await readFile(join(root,'src/registry/published-services.json'),'utf8'));
const {services}=reg;
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const urls=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
test('the discovery build is deterministic and all generated pages are current',async()=>{
 const report=await apply(root,{checkOnly:true});
 assert.equal(report.pages,28);assert.equal(report.transactions,12);
});
test('two homepages expose one consistent independent publisher and valid language identities',async()=>{
 for(const route of ['/','/en/']){
  const html=await load(route),org=find(html,'Organization'),web=find(html,'WebSite'),page=find(html,'WebPage');
  assert.equal(org.length,1);assert.equal(web.length,1);assert.equal(page.length,1);
  assert.equal(org[0]['@id'],origin+'/#organization'); assert.equal(web[0].publisher['@id'],org[0]['@id']);
  assert.equal(page[0].publisher['@id'],org[0]['@id']);assert.equal(page[0].url,origin+route);
  assert.match(org[0].description,/independent/i);assert.match(html,/hreflang="ar"/);assert.match(html,/hreflang="en"/);
 }
});
test('all 24 priority guide pages distinguish publisher from the government provider and cite their registry source',async()=>{
 for(const slug of priorities){
  const r=services.find(s=>s.slug===slug);
  for(const [prefix,lang] of [['','ar-AE'],['/en','en']]){
   const route=prefix+r.internalRoute,html=await load(route),pages=find(html,'WebPage'),p=pages[0];
   assert.equal(pages.length,1,route);assert.equal(p.url,origin+route);assert.equal(p.inLanguage,lang);
   assert.equal(p.publisher['@id'],origin+'/#organization');assert.equal(p.about['@type'],'GovernmentService');
   assert.equal(p.about.provider.name,r.authority[prefix?'en':'ar']);assert.equal(p.about.url,r.officialInformationUrl);
   assert.equal(p.citation,r.officialInformationUrl);assert.ok(!p.about.offers);
   assert.equal(find(html,'BreadcrumbList').length,1,route);assert.equal(find(html,'GovernmentService').length,0,route);
   assert.ok(urls.has(p.url));assert.ok(!/data-safe-legacy-redirect/i.test(html));
  }
 }
});
test('contact pages have useful, language-matched service links and retain existing application form',async()=>{
 for(const prefix of ['','/en']){
  const html=await load(prefix+'/contact/'),contact=find(html,'ContactPage'),service=find(html,'Service');
  assert.equal(contact.length,1);assert.equal(service.length,1);
  assert.equal(service[0].provider['@id'],origin+'/#organization');
  assert.ok(!service[0].offers);
  assert.match(html,/<form data-customer-intake>/);assert.match(html,/data-intake-whatsapp/);
  const section=html.match(/<section data-hb-ai-discoverability="services">[\s\S]*?<\/section>/)[0];
  for(const m of section.matchAll(/href="([^"]+)"/g)){assert.ok(m[1].startsWith(prefix+'/services/'));assert.ok(urls.has(origin+m[1]));}
 }
});
test('optional public directory references indexable routes and states it is independent',async()=>{
 const txt=await readFile(join(root,'llms.txt'),'utf8');
 assert.match(txt,/not a government authority/);
 for(const m of txt.matchAll(/\]\((https:[^)]+)\)/g)){assert.ok(m[1]===origin+'/sitemap.xml'||urls.has(m[1]),m[1]);}
 assert.doesNotMatch(txt,/\/auth\/|\/account\/|\/owner\/|\/os\//);
});
test('legacy structured-data cleanup runs before service presentation captures exact body hashes',async()=>{
 const {scripts}=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
 const preparation=scripts.build.indexOf('apply-ai-discoverability.mjs --prepare');
 const search=scripts.build.indexOf('apply-service-search-presentation.mjs');
 const final=scripts.build.indexOf('node src/publication/apply-ai-discoverability.mjs && node --test');
 assert.ok(preparation>=0&&preparation<search&&search<final);
});
test('recorded visibility release touches only exact canonical URLs and preserves later dates',()=>{
 const entries=discoverabilityRoutes.map((route,i)=>'<url><loc>'+origin+route+'</loc>'+(i===0?'':i===1?'<lastmod>2027-01-03T12:00:00+04:00</lastmod>':'<lastmod>2026-12-05</lastmod>')+'</url>');
 const other='<url><loc>'+origin+'/faq/</loc><lastmod>2026-11-01</lastmod></url>';
 const input='<urlset>'+entries.join('\n')+other+'</urlset>',r=refreshDiscoverabilitySitemap(input);
 assert.equal(discoverabilityRoutes.length,28);assert.equal(new Set(discoverabilityRoutes).size,28);
 assert.equal(r.changed,27);assert.equal(r.preservedLater,1);
 assert.match(r.xml,/<lastmod>2027-01-03T12:00:00\+04:00<\/lastmod>/);
 assert.ok(r.xml.endsWith(other+'</urlset>'));assert.equal([...r.xml.matchAll(/<lastmod>2027-01-02<\/lastmod>/g)].length,27);
 assert.equal(refreshDiscoverabilitySitemap(r.xml).xml,r.xml);
 assert.throws(()=>refreshDiscoverabilitySitemap(input.replace(entries[0],'')),/Missing/);
 assert.throws(()=>refreshDiscoverabilitySitemap(input.replace('</urlset>',entries[0]+'</urlset>')),/duplicate/);
});
test('published 28 canonical entries carry the verified release date without adding new URLs',()=>{
 const map=new Map([...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].map(m=>[m[0].match(/<loc>([^<]+)<\/loc>/)[1],m[0]]));
 for(const route of discoverabilityRoutes){const block=map.get(origin+route);assert.ok(block,route);assert.ok(block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.slice(0,10)>=discoverabilityReleaseDate,route);}
 assert.equal(refreshDiscoverabilitySitemap(sitemap).changed,0);
});
