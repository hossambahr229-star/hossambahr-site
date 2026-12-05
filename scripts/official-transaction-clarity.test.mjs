import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{renderTransactionHelp,helpSourceLink}from'../src/publication/service-answer-guides.mjs';
const help=JSON.parse(readFileSync(new URL('../content/service-intent-help.json',import.meta.url),'utf8'));
test('Tracking help distinguishes validity and preserves real jurisdictions in both locales',()=>{for(const id of ['directory:residency:55','directory:residency:56']){const e=help.entries.find(e=>e.serviceId===id);assert.ok(e);for(const locale of ['ar','en']){const html=renderTransactionHelp(e,locale,'https://icp.gov.ae/');assert.match(html,/data-help-official-source/);assert.match(html,/https:\/\/u.ae\//);assert.match(html,/ICP/);assert.match(html,/GDRFA/);assert.ok(!html.includes('FAQPage'));}}});
test('Unpublished fees and disputed documents remain explicit unknowns',()=>{const ids=['directory:residency:5','directory:residency:6','directory:residency:16'];for(const id of ids){const e=help.entries.find(e=>e.serviceId===id);assert.ok(e);assert.match(e.en[0].answer,/do not claim|does not establish|unconfirmed/);assert.ok(e.ar[0].sourceUrl.startsWith('https://icp.gov.ae/'));}});
test('Source links reject script schemes, credentials and lookalike domains',()=>{for(const sourceUrl of ['javascript:alert(1)','https://u.ae.evil.test/','https://user:pass@icp.gov.ae/'])assert.throws(()=>helpSourceLink({sourceUrl,sourceLabel:'source'}));assert.equal(helpSourceLink({}), '');assert.throws(()=>helpSourceLink({sourceUrl:'https://u.ae/'}));});

test('MOHRE help distinguishes provider components from unverified government charges',()=>{
 const matrix=JSON.parse(readFileSync(new URL('../service-matrix.json',import.meta.url),'utf8'));
 for(const [id,amount] of [['directory:mohre:3','40'],['directory:mohre:5','406']]){
  const s=matrix.services.find(s=>s.id===id),entry=help.entries.find(e=>e.serviceId===id);
  assert.equal(s.fees,'غير موثق بعد');assert.equal(s.lastReviewed,'2026-10-16');assert.equal(entry.reviewedAt,'2026-12-05');
  for(const locale of ['ar','en']){const text=entry[locale].map(q=>q.answer).join(' ');assert.ok(text.includes(amount));assert.ok(text.includes('72'));for(const q of entry[locale])assert.ok(new URL(q.sourceUrl).hostname==='mohre.gov.ae');}
 }
 const quota=help.entries.find(e=>e.serviceId==='directory:mohre:5');assert.match(quota.en[0].answer,/proactive.*without.*electronic/i);
 assert.match(help.entries.find(e=>e.serviceId==='directory:mohre:3').en[0].answer,/not combine.*total/);
 assert.match(quota.en[1].answer,/not a verified standalone government quota fee/);
});
