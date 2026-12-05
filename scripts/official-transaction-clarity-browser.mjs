import{chromium}from'playwright';import{readFile,mkdir,writeFile}from'node:fs/promises';import{createServer}from'node:http';import{resolve,relative,extname}from'node:path';import assert from'node:assert/strict';
const root=resolve('.'),out='artifacts/official-transaction-clarity';await mkdir(out,{recursive:true});
const help=JSON.parse(await readFile('content/service-intent-help.json','utf8')).entries.filter(e=>['2026-11-29','2026-12-05'].includes(e.reviewedAt)),registry=JSON.parse(await readFile('src/registry/published-services.json','utf8')).services;assert.equal(help.length,7);
let server,base=process.env.HB_BASE_URL;if(!base){server=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';const f=resolve(root,'.'+p);assert.ok(!relative(root,f).startsWith('..'));res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.webp':'image/webp','.svg':'image/svg+xml'})[extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch{res.writeHead(404).end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;}

async function assertGuidanceContrast(faq){
 const measured=await faq.evaluate(el=>{
  const rgb=c=>c.match(/[\d.]+/g).slice(0,3).map(Number);
  const luminance=c=>rgb(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const bg=luminance(getComputedStyle(el).backgroundColor);
  return [...el.querySelectorAll('h2,summary')].map(node=>{const fg=luminance(getComputedStyle(node).color);return {label:node.textContent.trim(),ratio:(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)};});
 });
 for(const item of measured)assert.ok(item.ratio>=4.5,'Unreadable guidance: '+JSON.stringify(item));
}

const browser=await chromium.launch({headless:true,executablePath:process.env.HB_BROWSER_PATH}),results=[];
try{for(const locale of['ar','en'])for(const width of[1440,390])for(const entry of help){
const service=registry.find(s=>s.id===entry.serviceId),route=(locale==='en'?'/en':'')+service.internalRoute;
const page=await browser.newPage({viewport:{width,height:960}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+encodeURI(route),{waitUntil:'networkidle'});
const faq=page.locator('[data-service-intent-help]');assert.equal(await faq.count(),1);if(locale==='ar')assert.ok(await faq.evaluate(el=>el.previousElementSibling?.matches('nav.service-decision-nav')),'Guidance must follow transaction navigation');await assertGuidanceContrast(faq);await faq.locator('summary').first().click();
assert.ok((await faq.innerText()).includes(entry[locale][0].answer));assert.equal(await faq.locator('[data-help-official-source]').first().getAttribute('href'),entry[locale][0].sourceUrl);for(let q=0;q<entry[locale].length;q++){const detail=faq.locator('details').nth(q);await detail.evaluate(el=>{el.open=true});assert.ok((await detail.innerText()).includes(entry[locale][q].answer));assert.equal(await detail.locator('[data-help-official-source]').getAttribute('href'),entry[locale][q].sourceUrl);}
assert.equal(await page.locator('.hb-path-official').getAttribute('href'),service.officialCtaUrl);const wa=new URL(await page.locator('.hb-path-assisted').getAttribute('href'));assert.equal(wa.hostname,'wa.me');assert.equal(wa.pathname,'/971503780460');assert.ok(wa.searchParams.get('text').includes(service.id));const review=new URL(await page.locator('.hb-path-track').getAttribute('href'),base);assert.equal(review.pathname,(locale==='en'?'/en':'')+'/contact/');assert.equal(review.searchParams.get('service'),service.slug);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
if(width===390)await page.screenshot({path:out+'/'+locale+'-'+entry.serviceId.replaceAll(':','-')+'.jpg',fullPage:true,type:'jpeg',quality:80});
results.push({id:entry.serviceId,locale,width,officialSource:true,governmentAndAssistedPaths:true,noOverflow:true});await page.close();}
const otherEntries=JSON.parse(await readFile('content/service-intent-help.json','utf8')).entries.filter(e=>!['2026-11-29','2026-12-05'].includes(e.reviewedAt));
for(const width of[1440,390])for(const entry of otherEntries){const service=registry.find(s=>s.id===entry.serviceId),page=await browser.newPage({viewport:{width,height:960}});await page.goto(base+encodeURI(service.internalRoute),{waitUntil:'networkidle'});const faq=page.locator('[data-service-intent-help]');assert.ok(await faq.evaluate(el=>el.previousElementSibling?.matches('nav.service-decision-nav')),'Existing help must remain beside navigation');await assertGuidanceContrast(faq);await faq.locator('summary').first().click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));results.push({id:entry.serviceId,locale:'ar',width,scope:'EXISTING_GUIDANCE_PLACEMENT_AND_NO_OVERFLOW'});await page.close();}
for(const locale of['ar','en']){const entry=help[0],service=registry.find(s=>s.id===entry.serviceId),page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:960}});await page.goto(base+encodeURI((locale==='en'?'/en':'')+service.internalRoute));const details=page.locator('[data-service-intent-help] details');await details.first().locator('summary').click();assert.ok((await details.first().innerText()).includes(entry[locale][0].answer));await page.close();}
await writeFile(out+'/browser.json',JSON.stringify({status:'PASS',source:process.env.HB_BASE_URL?'LIVE_PRODUCTION':'REBUILT_PREVIEW',revision:process.env.GITHUB_SHA,results,nativeNoJS:2,externalModelTested:false,protectedDocumentsTested:false},null,2));console.log(JSON.stringify({status:'PASS',cases:results.length,nativeNoJS:2}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
