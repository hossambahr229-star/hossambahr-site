import{chromium}from'playwright';import{readFile,writeFile,mkdir}from'node:fs/promises';import{createServer}from'node:http';import{resolve,relative,extname}from'node:path';import assert from'node:assert/strict';import{approvedHomeModel,compactHomeTransactionLabel}from'../src/design/approved-home.mjs';
const root=resolve('.'),out='artifacts/home-card-proportions';await mkdir(out,{recursive:true});
const records=JSON.parse(await readFile('transaction-discovery-data.json','utf8')),model=approvedHomeModel(records),baseline=JSON.parse(await readFile('qa/reference/home-card-baseline-20261205.json','utf8'));
let server,base=process.env.HB_BASE_URL;if(!base){server=createServer(async(req,res)=>{try{let p=decodeURI(new URL(req.url,'http://local').pathname);if(p.endsWith('/'))p+='index.html';const f=resolve(root,'.'+p);assert.ok(!relative(root,f).startsWith('..'));res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'})[extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch{res.writeHead(404).end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;}
const browser=await chromium.launch({headless:true,executablePath:process.env.HB_BROWSER_PATH}),results=[];
try{
for(const en of[false,true])for(const width of[320,360,390,430,768,1024,1366,1440]){
 const locale=en?'en':'ar',p=en?'/en':'',page=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+p+'/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 // Visit the below-fold assistant before a full-page capture so native lazy loading is exercised.
 await page.locator('.ah-assistant>img').scrollIntoViewIfNeeded();await page.locator('.ah-assistant>img').evaluate(img=>img.decode());await page.evaluate(()=>window.scrollTo(0,0));assert.ok(await page.locator('.ah-assistant>img').evaluate(img=>img.complete&&img.naturalWidth>0));
 const cards=await page.locator('.ah-area-card').evaluateAll(nodes=>nodes.map(el=>({key:el.dataset.homeArea,visible:[...el.querySelectorAll(':scope>nav>a')].map(a=>({slug:a.dataset.homeService,href:a.getAttribute('href'),text:a.textContent,accessible:a.getAttribute('aria-label'),title:a.title})),expanded:[...el.querySelectorAll('.ah-area-all ul a')].map(a=>({slug:a.dataset.homeService,href:a.getAttribute('href'),text:a.textContent}))})));
 assert.equal(cards.length,12);
 for(const [i,card]of cards.entries()){const group=model.areas[i],expected=group.records.slice(0,['business','approvals'].includes(group.key)?5:3);assert.equal(card.key,group.key);
  assert.deepEqual(card.visible,expected.map(r=>({slug:r.s,href:p+r.u,text:compactHomeTransactionLabel(r,en),accessible:en?r.e:r.a,title:en?r.e:r.a})));
  assert.deepEqual(card.expanded,group.records.map(r=>({slug:r.s,href:p+r.u,text:en?r.e:r.a})));
 }
 const geometry=await page.evaluate(()=>{
  const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return{width:r.width,height:r.height}};
  return{area:box('.ah-areas'),header:box('.ah-header'),hero:box('.ah-hero'),scrollWidth:document.documentElement.scrollWidth,fontsLoaded:document.fonts.check('16px Cairo'),cardHeights:[...document.querySelectorAll('.ah-area-card')].map(e=>e.getBoundingClientRect().height),visibleLinkColumns:getComputedStyle(document.querySelector('.ah-area-card>nav')).gridTemplateColumns.split(' ').length,clipped:[...document.querySelectorAll('.ah-area-card>nav>a')].filter(a=>a.scrollWidth>a.clientWidth+1||a.scrollHeight>a.clientHeight+1).map(a=>a.textContent),minLinkHeight:Math.min(...[...document.querySelectorAll('.ah-area-card>nav>a')].map(a=>a.getBoundingClientRect().height))};
 });
 assert.ok(geometry.fontsLoaded);assert.ok(geometry.scrollWidth<=width);assert.deepEqual(geometry.clipped,[]);assert.ok(geometry.minLinkHeight>=24);assert.deepEqual(errors,[]);
 let comparison=null;if(width>=1366){const before=baseline.regions.find(r=>r.locale===locale&&r.width===width);assert.ok(before);assert.ok(Math.abs(geometry.header.height-before.headerHeight)<1);assert.ok(Math.abs(geometry.hero.height-before.heroHeight)<1);assert.equal(geometry.visibleLinkColumns,2);comparison={beforeHeight:before.areaHeight,afterHeight:geometry.area.height,reduction:before.areaHeight-geometry.area.height};assert.ok(comparison.reduction>=16,'Meaningful closed-card geometry improvement required: '+JSON.stringify(comparison));}
 if(width===390||width===1440)await page.screenshot({path:out+'/'+locale+'-'+width+'.jpg',fullPage:true,type:'jpeg',quality:80});
 results.push({locale,width,status:'PASS',geometry,comparison});await page.close();
}
await writeFile(out+'/browser.json',JSON.stringify({status:'PASS',source:process.env.HB_BASE_URL?'LIVE_PRODUCTION':'REBUILT_PREVIEW',revision:process.env.GITHUB_SHA,baselineRevision:baseline.repositoryRevision,cases:results.length,results,governmentFactsChanged:false,pixelFidelity:'NOT_DECLARED',humanVisualAcceptance:'NOT_ACCEPTED'},null,2));console.log(JSON.stringify({status:'PASS',cases:results.length,desktop:results.filter(r=>r.comparison).map(r=>({locale:r.locale,width:r.width,...r.comparison}))}));
}finally{await browser.close();if(server)await new Promise(r=>server.close(r));}
