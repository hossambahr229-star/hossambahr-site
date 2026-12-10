import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {englishDiscoveryRecords,englishServiceRoute,serviceCard,officialExcerpt} from '../../src/publication/english-catalog.mjs';
import {rankServices} from '../../intent-search.js';
import {serviceSearchPresentation} from '../../src/search/service-search-presentation.mjs';
const registry=JSON.parse(readFileSync(new URL('../../src/registry/published-services.json',import.meta.url),'utf8'));
const translations=JSON.parse(readFileSync(new URL('../../src/registry/service-title-translations.json',import.meta.url),'utf8'));
const services=registry.services.map(service=>({...service,name:{...service.name,en:translations[service.slug]||service.name.en}}));
test('English search preserves service identity and locale for all 203 services',()=>{
 const records=englishDiscoveryRecords(services);assert.equal(records.length,203);
 for(const service of services){
  const found=rankServices(service.name.en,records).find(item=>item.s===service.slug);
  assert.ok(found,service.slug);assert.equal(found.u,englishServiceRoute(service));
  assert.ok(serviceCard(service).includes('href="'+found.u+'"'));
 }
});
test('unavailable facts are explicit and original source text is labelled and escaped',()=>{
 assert.ok(officialExcerpt('Fees','NOT_OFFICIALLY_PUBLISHED').includes('verified detail is not available'));
 assert.ok(!officialExcerpt('Fees','غير موثق بعد').includes('blockquote'));
 const html=officialExcerpt('Conditions','<script>example</script>');
 assert.ok(html.includes('original language'));assert.ok(html.includes('lang="ar" dir="rtl"'));assert.ok(!html.includes('<script>'));
});

test('Abu Dhabi trade-name observed query gets accurate English metadata at the final publishing stage',()=>{
 const service=services.find(item=>item.slug==='abu-dhabi-trade-name-reservation');
 const seo=serviceSearchPresentation(service,'en',{title:'Reserving a Trade Name — Abu Dhabi — Guide | HOSSAM BAHR'});
 assert.equal(seo.title,'Trade Name Reservation in Abu Dhabi | Official Guidance | HOSSAM BAHR');
 assert.match(seo.description,/Abu Dhabi trade name reservation route/);
 assert.match(seo.description,/ADDED guidance/);
 assert.match(seo.description,/matching TAMM service/);
 assert.doesNotMatch(seo.description,/apply directly|guaranteed|fixed fee/i);
 const generated=readFileSync(new URL('../../en/services/abu-dhabi-trade-name-reservation/index.html',import.meta.url),'utf8');
 assert.ok(generated.includes('<title>'+seo.title+'</title>'));
 assert.ok(generated.includes('<meta name="description" content="'+seo.description+'">'));
 assert.ok(generated.includes('<meta property="og:description" content="'+seo.description+'">'));
});
