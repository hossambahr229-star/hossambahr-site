import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
export const origin='https://hossambahr.com';
export const priorities=['issue-trade-license-dubai','renew-business-license-dubai','cancel-business-license-dubai','family-residency-uae','golden-residency-uae','renew-emirates-id-uae','new-work-permit-overseas-uae','cancel-work-permit-uae','transfer-work-permit-uae','establishment-card-mohre-uae','register-renew-ejari-contract-dubai','cancel-residency-permit-uae'];
// Actual publication of PR #668, not a government-fact review or a build timestamp.
export const discoverabilityReleaseDate='2027-01-02';
export const discoverabilityRoutes=['','/en'].flatMap(prefix=>[prefix+'/',prefix+'/contact/',...priorities.map(slug=>prefix+'/services/'+slug+'/')]);
export function refreshDiscoverabilitySitemap(sitemap){
 const targets=new Set(discoverabilityRoutes.map(route=>origin+route)),seen=new Set();
 let changed=0,preservedLater=0;
 const xml=sitemap.replace(/<url>[\s\S]*?<\/url>/g,block=>{
  const loc=block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if(!targets.has(loc))return block;
  assert.ok(!seen.has(loc),loc+' duplicate sitemap entry');seen.add(loc);
  const dates=[...block.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)];
  assert.ok(dates.length<=1,loc+' duplicate lastmod');
  const prior=dates[0]?.[1],day=prior?.slice(0,10);
  const validDay=day&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&!Number.isNaN(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day;
  if(validDay&&day>=discoverabilityReleaseDate){if(day>discoverabilityReleaseDate)preservedLater++;return block;}
  changed++;
  const tag='<lastmod>'+discoverabilityReleaseDate+'</lastmod>';
  return prior!==undefined?block.replace(dates[0][0],tag):block.replace('</loc>','</loc>'+tag);
 });
 assert.equal(seen.size,targets.size,'Missing discoverability release sitemap URL');
 return {xml,changed,preservedLater};
}
const publisher={'@id':origin+'/#organization'},site={'@id':origin+'/#website'};
const descriptions={
 ar:'حسام بحر لتخليص ومتابعة المعاملات في دبي والإمارات. دليل مستقل للرخص التجارية وتأسيس الشركات والإقامات والهوية وتصاريح العمل، مع المصادر الرسمية وخيار طلب المساعدة.',
 en:'Hossam Bahr provides independent UAE government transaction assistance (PRO services), including Dubai business licensing, residence and family visas, Emirates ID and work permits, with official service sources.'
};
const homeTitle={ar:'حسام بحر | تخليص ومتابعة المعاملات في دبي والإمارات',en:'HOSSAM BAHR | Government Transaction Assistance & PRO Services Dubai, UAE'};
const contactTitle={ar:'خدمات تخليص ومتابعة المعاملات في دبي والإمارات | حسام بحر',en:'Government Transaction Assistance & PRO Services in Dubai, UAE | HOSSAM BAHR'};
const contactDescription={ar:'اطلب مساعدة حسام بحر في تجهيز ومتابعة معاملات الرخص التجارية والإقامات والهوية وتصاريح العمل وإيجاري في دبي والإمارات. اتفق على نطاق وأتعاب الخدمة قبل التنفيذ.',en:'Request independent help preparing and following up Dubai and UAE business licences, residency, Emirates ID, work permits and Ejari. Confirm the service scope and fees before execution.'};
const org={'@type':'Organization',...publisher,name:'HOSSAM BAHR',alternateName:['HossamBahr','حسام بحر لتخليص ومتابعة المعاملات'],url:origin+'/',description:descriptions.en,areaServed:{'@type':'Country',name:'United Arab Emirates'},contactPoint:{'@type':'ContactPoint',contactType:'service enquiries',url:origin+'/contact/',availableLanguage:['Arabic','English']}};
const website={'@type':'WebSite',...site,name:'HossamBahr',url:origin+'/',inLanguage:['ar-AE','en'],publisher};
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const decode=v=>String(v??'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const attrs=t=>Object.fromEntries([...t.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3])]));
const links=h=>[...h.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0]));
const meta=(h,n)=>[...h.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).find(a=>a.name?.toLowerCase()===n)?.content;
const title=h=>decode(h.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]);
const ldRegex=/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi;
const ownSection=/<section data-hb-ai-discoverability="services">[\s\S]*?<\/section>/gi;
const jsonLd=nodes=>'<script type="application/ld+json" data-hb-ai-discoverability="v1">'+JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')+'</script>';
export function structuredData(html){return [...html.matchAll(ldRegex)].flatMap(m=>{try{const n=JSON.parse(m[0].replace(/^<script\b[^>]*>/i,'').replace(/<\/script>$/i,''));return n['@graph']??[n];}catch{return[];}});}
function setMeta(html,key,value,attribute='name'){
 html=html.replace(/<meta\b[^>]*>/gi,tag=>attrs(tag)[attribute]?.toLowerCase()===key?'':tag);
 return html.replace('</head>','<meta '+attribute+'="'+key+'" content="'+escape(value)+'"></head>');
}
function setPresentation(html,t,d){
 html=html.replace(/<title[^>]*>[^<]*<\/title>/i,'<title>'+escape(t)+'</title>');
 for(const [key,value,attr] of [['description',d,'name'],['og:title',t,'property'],['og:description',d,'property'],['twitter:title',t,'name'],['twitter:description',d,'name']])html=setMeta(html,key,value,attr);
 return html;
}
function removeReplacedData(html,route,kind){
 return html.replace(ldRegex,tag=>{
  if(/data-hb-ai-discoverability=/i.test(tag))return '';
  try{
   const n=JSON.parse(tag.replace(/^<script\b[^>]*>/i,'').replace(/<\/script>$/i,''));
   const normalized=s=>String(s??'').replace(/\/$/,'');
   if(n['@type']==='WebPage'&&normalized(n.url)===normalized(origin+route))return '';
   if(kind==='home'&&n['@type']==='WebSite'&&normalized(n.url)===normalized(origin))return '';
   if(kind==='service'&&n['@type']==='GovernmentService'&&normalized(n.url)===normalized(origin+route))return '';
  }catch{}
  return tag;
 });
}
function assertCanonical(html,route){
 assert.equal(links(html).filter(a=>a.rel==='canonical').length,1,route+' canonical count');
 assert.equal(links(html).find(a=>a.rel==='canonical').href,origin+route,route+' canonical mismatch');
 assert.ok(!/\bnoindex\b/i.test(meta(html,'robots')??''),route+' noindex');
 assert.ok(!/data-safe-legacy-redirect/i.test(html),route+' redirect');
}
function assistanceSection(locale,records){
 const ar=locale==='ar',prefix=ar?'':'/en';
 const slugs=['issue-trade-license-dubai','renew-business-license-dubai','family-residency-uae','new-work-permit-overseas-uae','renew-emirates-id-uae','register-renew-ejari-contract-dubai'];
 const items=slugs.map(slug=>{const r=records.get(slug);return '<li><a href="'+escape(prefix+r.internalRoute)+'">'+escape(r.name[locale])+'</a></li>';}).join('');
 return '<section data-hb-ai-discoverability="services"><h2>'+(ar?'خدمات تخليص المعاملات في دبي والإمارات':'Government transaction assistance and PRO services in Dubai and the UAE')+'</h2><p>'+(ar?'يمكنك مراجعة شروط المعاملة والمستندات والرسوم الحكومية المنشورة قبل أن تطلب مساعدتنا. نحدد الجهة المناسبة حسب الإمارة ونوع الطلب.':'Review the published government requirements, documents and fees before requesting our help. The relevant authority depends on the emirate and type of transaction.')+'</p><ul>'+items+'</ul><p>'+(ar?'الأتعاب الخاصة بالمساعدة تُحدد بعد مراجعة الطلب، بصورة منفصلة عن الرسوم الحكومية. القرار النهائي لدى الجهة المختصة.':'Assistance fees are agreed after reviewing your request and are separate from government charges. The responsible authority makes the final decision.')+'</p><a href="'+prefix+'/services/">'+(ar?'دليل جميع الخدمات':'Browse all service guides')+'</a></section>';
}
// Normalize legacy service identity before the existing search-presentation
// stage records exact body hashes. The final stage changes only metadata.
export async function prepareServiceBodies(root){
 const {services}=JSON.parse(await readFile(join(root,'src/registry/published-services.json'),'utf8'));
 const records=new Map(services.map(r=>[r.slug,r]));
 let changed=0;
 for(const slug of priorities)for(const prefix of ['','/en']){
  const r=records.get(slug);assert.ok(r?.verificationStatus==='VERIFIED',slug);
  const route=prefix+r.internalRoute, file=join(root,route.slice(1),'index.html');
  const before=await readFile(file,'utf8');assertCanonical(before,route);
  const after=removeReplacedData(before,route,'service');
  const strip=s=>s.slice(s.indexOf('</head>')+7).replace(ldRegex,'');
  assert.equal(strip(after),strip(before),route+' visible content modified during preparation');
  if(after!==before){await writeFile(file,after);changed++;}
 }
 return {preparedPages:priorities.length*2,changed};
}
export async function apply(root,{checkOnly=false}={}){
 const {services}=JSON.parse(await readFile(join(root,'src/registry/published-services.json'),'utf8'));
 const records=new Map(services.map(s=>[s.slug,s]));
 const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
 const allowed=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1])));
 const robots=await readFile(join(root,'robots.txt'),'utf8');
 assert.match(robots,/User-Agent:\s*\*\s*\nAllow:\s*\//i,'Public crawl policy requires review');
 assert.ok(!/User-Agent:\s*OAI-SearchBot/i.test(robots)||!/User-Agent:\s*OAI-SearchBot[^]*?Disallow:\s*\/\s*(?:\n|$)/i.test(robots),'OAI-SearchBot must not be blocked');
 for(const slug of priorities){
  const r=records.get(slug);
  assert.ok(r&&r.verificationStatus==='VERIFIED'&&r.verification?.officialLinkVerified,slug+' must be verified in the registry');
  assert.equal(r.internalRoute,'/services/'+slug+'/');
  assert.ok(new URL(r.officialInformationUrl).protocol==='https:'&&new URL(r.officialInformationUrl).origin!==origin,slug+' requires distinct official information source');
 }
 const changed=[];
 for(const locale of ['ar','en']){
  const prefix=locale==='ar'?'':'/en',lang=locale==='ar'?'ar-AE':'en';
  for(const [kind,route,record] of [['home',prefix+'/'],['contact',prefix+'/contact/'],...priorities.map(slug=>['service',prefix+records.get(slug).internalRoute,records.get(slug)])]){
   assert.ok(allowed.has(origin+route),route+' missing from sitemap');
   const file=join(root,route.slice(1),'index.html');
   const before=await readFile(file,'utf8');assertCanonical(before,route);
   let html=removeReplacedData(before,route,kind);
   if(kind==='home')html=setPresentation(html,homeTitle[locale],descriptions[locale]);
   if(kind==='contact'){
    html=setPresentation(html,contactTitle[locale],contactDescription[locale]);
    html=html.replace(ownSection,'').replace('</main>',assistanceSection(locale,records)+'</main>');
   }
   const page={'@type':kind==='contact'?'ContactPage':'WebPage','@id':origin+route+'#webpage',name:title(html),description:meta(html,'description'),url:origin+route,inLanguage:lang,isPartOf:site,publisher};
   const nodes=[page];
   if(kind==='home'){nodes.push(org,website);page.about=publisher;}
   if(kind==='contact'){
    const service={'@type':'Service','@id':origin+route+'#assistance',name:locale==='ar'?'مساعدة مستقلة في تخليص ومتابعة المعاملات':'Independent government transaction assistance',serviceType:locale==='ar'?'تجهيز ومتابعة المعاملات الحكومية':'Government transaction preparation and follow-up',provider:publisher,areaServed:{'@type':'Country',name:'United Arab Emirates'},url:origin+route};
    nodes.push(service);page.mainEntity={'@id':service['@id']};
   }
   if(kind==='service'){
    page.about={'@type':'GovernmentService',name:record.name[locale],provider:{'@type':'GovernmentOrganization',name:record.authority[locale]},url:record.officialInformationUrl};
    page.citation=record.officialInformationUrl;
   }
   html=html.replace('</head>',jsonLd(nodes)+'</head>');
   assertCanonical(html,route);
   const visible=h=>h.slice(h.indexOf('</head>')+7).replace(kind==='service'?/$^/g:ldRegex,'').replace(ownSection,'');
   assert.equal(visible(html),visible(before),route+' original visible content or logic changed');
   if(checkOnly)assert.equal(html,before,route+' generated data are stale');else if(html!==before){await writeFile(file,html);changed.push(route);}
  }
 }
 // Optional human-readable directory. No crawler instructions, ranking claim or new fee data.
 const txt=['# HOSSAM BAHR','', '> Independent UAE transaction preparation and follow-up service, not a government authority. Official requirements, government fees and decisions remain with the responsible authority. Assistance fees are agreed separately.','','## Arabic and English','', '- [Arabic homepage]('+origin+'/)', '- [English homepage]('+origin+'/en/)', '- [Request assistance]('+origin+'/contact/)', '- [Request assistance (English)]('+origin+'/en/contact/)', '- [Service directory]('+origin+'/services/)', '- [Service directory (English)]('+origin+'/en/services/)', '- [Verification methodology]('+origin+'/methodology/)', '- [FAQ]('+origin+'/faq/)', '- [FAQ (English)]('+origin+'/en/faq/)','','## Priority transaction guides','',...priorities.flatMap(slug=>{const r=records.get(slug);return ['- ['+r.name.ar+']('+origin+r.internalRoute+')','- ['+r.name.en+']('+origin+'/en'+r.internalRoute+')'];}),'','## Site map','', '- [XML sitemap]('+origin+'/sitemap.xml)','','Each transaction guide identifies its government authority and official source. Published fee and eligibility information must be checked against that source before applying or paying.',''].join('\n');
 const llms=join(root,'llms.txt');
 if(checkOnly)assert.equal(await readFile(llms,'utf8'),txt,'llms.txt stale');else await writeFile(llms,txt);
 // Update only the actual released canonical pages, after the full sitemap
 // sanitizer. Do not alter route membership or refresh dates on later builds.
 const sitemapRelease=refreshDiscoverabilitySitemap(sitemap);
 if(checkOnly)assert.equal(sitemapRelease.xml,sitemap,'discoverability release sitemap dates stale');
 else if(sitemapRelease.changed)await writeFile(join(root,'sitemap.xml'),sitemapRelease.xml);
 return {pages:4+priorities.length*2,transactions:priorities.length,changed,referenceDirectory:'llms.txt',sitemapLastmodChanged:sitemapRelease.changed,sitemapLaterDatesPreserved:sitemapRelease.preservedLater};
}
if(process.argv[1]&&resolve(process.argv[1])===new URL(import.meta.url).pathname){const root=resolve(import.meta.dirname,'../..');console.log(JSON.stringify(process.argv.includes('--prepare')?await prepareServiceBodies(root):await apply(root,{checkOnly:process.argv.includes('--check')})));}
