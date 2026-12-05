import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{approvedHomeModel,renderApprovedHomepage,homeTransactionLabels}from'../../src/design/approved-home.mjs';
const records=JSON.parse(readFileSync('transaction-discovery-data.json','utf8')),summary=JSON.parse(readFileSync('platform-summary.json','utf8'));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
test('Compact homepage labels preserve exact destinations, full accessible names and all expanded records',()=>{
 const before=JSON.stringify(records),model=approvedHomeModel(records);
 assert.equal(Object.keys(homeTransactionLabels).length,39);
 for(const en of[false,true]){
  const {main}=renderApprovedHomepage({records,summary,en}),p=en?'/en':'';
  const cards=[...main.matchAll(/<article class="ah-area-card"[^>]*>[\s\S]*?<\/article>/g)];
  assert.equal(cards.length,12);
  for(const [i,match]of cards.entries()){
   const card=match[0],g=model.areas[i],visible=card.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1],expanded=card.match(/<ul>([\s\S]*?)<\/ul>/)[1];
   const expected=g.records.slice(0,['business','approvals'].includes(g.key)?5:3);
   assert.equal((visible.match(/data-home-service=/g)||[]).length,expected.length);
   for(const r of expected){
    const label=homeTransactionLabels[r.s]?.[en?1:0];assert.ok(label,'Reviewed compact label required: '+r.s);
    assert.ok(visible.includes('href="'+p+r.u+'"'));assert.ok(visible.includes('aria-label="'+esc(en?r.e:r.a)+'"'));
    assert.ok(visible.includes('>'+esc(label)+'</a>'));
   }
   for(const r of g.records){assert.ok(expanded.includes('href="'+p+r.u+'"'));assert.ok(expanded.includes('>'+esc(en?r.e:r.a)+'</a>'),'Full name remains in expanded catalog');}
  }
 }
 assert.equal(JSON.stringify(records),before);
});
test('Labels retain key jurisdiction, beneficiary and inquiry distinctions',()=>{
 const label=s=>homeTransactionLabels[s].join(' ');
 assert.match(label('تجديد-تصريح-إقامة-عبر-icp-خارج-دبي'),/خارج دبي/);assert.match(label('تجديد-تصريح-إقامة-عبر-icp-خارج-دبي'),/outside Dubai/);
 assert.match(label('إصدار-إقامة-للوالدين-ضمن-الحالات-الإنسانية-في-دبي'),/humanitarian/);
 assert.match(label('الاستعلام-عن-غرامات-ملف-أو-مكفول-في-دبي'),/استعلام/);assert.match(label('الاستعلام-عن-غرامات-ملف-أو-مكفول-في-دبي'),/Check/);
 assert.notEqual(label('sira-new-security-activity-license-dubai'),label('sira-security-system-certification-dubai'));
});
