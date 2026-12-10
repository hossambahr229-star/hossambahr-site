import {compatibleEmirate} from '../../customer-jurisdiction.js';
export const homeAreas=[
 ['business','الشركات والرخص','Companies and licences','buildings',['business-licensing','companies-establishments']],
 ['residence','الإقامة والتأشيرات','Residence and visas','passport',['residency-visas']],
 ['work','العمل والموظفون','Work and employment','work',['work-employees']],
 ['family','الأسرة والكفالة','Family sponsorship','people',['family-sponsorship']],
 ['approvals','الموافقات والبلديات','Approvals and municipalities','shield',['government-approvals']],
 ['documents','العقود والتصديقات','Contracts and attestation','stamp',['contracts-notarization','legal-notary','education-certificates']],
 ['property','العقارات والإيجارات','Property and tenancy','house',['property-rentals','real-estate-services']],
 ['identity','الهوية والخدمات الشخصية','Identity and personal services','identity',['identity-citizenship']],
 ['tax','الضرائب والخدمات المالية','Tax and financial services','tax',['financial-business']],
 ['justice','الشكاوى والغرامات','Complaints and fines','justice',['justice-police']],
 ['trade','التجارة والجمارك','Trade and customs','trade',['customs-trade']],
 ['transport','النقل والمركبات','Transport and vehicles','transport',['vehicles-transport']],
];
export const homeEmirates=[['dubai','دبي','Dubai'],['abu-dhabi','أبوظبي','Abu Dhabi'],['sharjah','الشارقة','Sharjah'],['ajman','عجمان','Ajman'],['rak','رأس الخيمة','Ras Al Khaimah'],['fujairah','الفجيرة','Fujairah'],['uaq','أم القيوين','Umm Al Quwain']];
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=id=>`<svg aria-hidden="true" class="ah-icon"><use href="/assets/${['transport','justice','passport','tax','trade','identity','stamp'].includes(id)?'approved-home-icons':'home-icons'}.svg#${id}"/></svg>`;
const quickSpecs=[
 ['issue-trade-license-dubai','رخصة تجارية جديدة · دبي','New trade licence · Dubai','buildings'],
 ['renew-business-license-sharjah','تجديد رخصة · الشارقة','Renew a licence · Sharjah','clock'],
 ['abu-dhabi-economic-license-amendment','تعديل رخصة · أبوظبي','Amend a licence · Abu Dhabi','document'],
 ['abu-dhabi-economic-license-cancellation','إلغاء رخصة · أبوظبي','Cancel a licence · Abu Dhabi','buildings'],
 ['family-residency-uae','إقامة الزوجة والأبناء · دبي','Family residence · Dubai','people'],
 ['new-work-permit-overseas-uae','تصريح عمل من الخارج','Overseas work permit','work'],
 ['cancel-work-permit-uae','إلغاء تصريح وعقد عمل','Cancel a work permit and contract','work'],
 ['establishment-card-mohre-uae','سجل منشأة لدى MOHRE','MOHRE establishment card','buildings'],
 ['تصديق-مستند-شخصي-داخل-الإمارات','تصديق مستند شخصي','Personal document attestation','document'],
 ['تجديد-إقامة-أفراد-الأسرة-في-دبي','تجديد إقامة الأسرة · دبي','Renew family residence · Dubai','people'],
 ['renew-emirates-id-uae','تجديد الهوية الإماراتية','Renew Emirates ID','identity'],
 ['add-remove-partner-dubai','إضافة أو انسحاب شريك · دبي','Add or withdraw a partner · Dubai','people'],
 ['register-renew-ejari-contract-dubai','تسجيل أو تجديد إيجاري','Register or renew Ejari','house'],
];
// Short browse labels only; canonical names remain in title, accessible labels and expanded lists.
export const homeTransactionLabels={
  "issue-trade-license-dubai": [
    "رخصة تجارية جديدة · دبي",
    "New trade licence · Dubai"
  ],
  "renew-business-license-sharjah": [
    "تجديد رخصة · الشارقة",
    "Renew licence · Sharjah"
  ],
  "add-remove-partner-dubai": [
    "إضافة أو انسحاب شريك · دبي",
    "Partner changes · Dubai"
  ],
  "cancel-business-license-dubai": [
    "إلغاء رخصة أو تصفية · دبي",
    "Cancel/liquidate · Dubai"
  ],
  "amend-business-license-dubai": [
    "تعديل رخصة · دبي",
    "Amend licence · Dubai"
  ],
  "golden-residency-uae": [
    "إقامة المستثمر الذهبية · دبي",
    "Investor golden residence · Dubai"
  ],
  "تجديد-تصريح-إقامة-عبر-icp-خارج-دبي": [
    "تجديد إقامة ICP · خارج دبي",
    "Renew ICP residence · outside Dubai"
  ],
  "cancel-residency-permit-uae": [
    "إلغاء إقامة · دبي",
    "Cancel residence · Dubai"
  ],
  "new-work-permit-overseas-uae": [
    "تصريح عمل من الخارج",
    "Overseas work permit"
  ],
  "cancel-work-permit-uae": [
    "إلغاء تصريح وعقد عمل",
    "Cancel work permit and contract"
  ],
  "establishment-card-mohre-uae": [
    "سجل منشأة لدى MOHRE",
    "MOHRE establishment card"
  ],
  "family-residency-uae": [
    "إقامة أفراد الأسرة · دبي",
    "Family residence · Dubai"
  ],
  "تجديد-إقامة-أفراد-الأسرة-في-دبي": [
    "تجديد إقامة الأسرة · دبي",
    "Renew family residence · Dubai"
  ],
  "إصدار-إقامة-للوالدين-ضمن-الحالات-الإنسانية-في-دبي": [
    "إقامة الوالدين الإنسانية · دبي",
    "Parents: humanitarian residence · Dubai"
  ],
  "register-assess-food-item-dubai": [
    "تسجيل وتقييم غذاء · دبي",
    "Register and assess food · Dubai"
  ],
  "sira-new-security-activity-license-dubai": [
    "ترخيص نشاط أمني · دبي",
    "Security activity licence · Dubai"
  ],
  "sira-security-system-certification-dubai": [
    "اعتماد نظام أمني · دبي",
    "Security system certification · Dubai"
  ],
  "food-related-activity-permit-dubai": [
    "تصريح نشاط غذائي · دبي",
    "Food activity permit · Dubai"
  ],
  "new-building-permit-dubai": [
    "تصريح مبنى جديد · دبي",
    "New building permit · Dubai"
  ],
  "تصديق-مستند-شخصي-داخل-الإمارات": [
    "تصديق مستند داخل الإمارات",
    "Attest document inside UAE"
  ],
  "attestation-of-commercial-invoices-via-edas-2-0": [
    "تصديق فاتورة أو منشأ · eDAS",
    "Invoice or origin attestation · eDAS"
  ],
  "confirming-the-authenticity-of-equivalency": [
    "التحقق من المعادلة أو التصديق",
    "Verify equivalency or attestation"
  ],
  "register-renew-ejari-contract-dubai": [
    "تسجيل أو تجديد إيجاري · دبي",
    "Register or renew Ejari · Dubai"
  ],
  "dld-real-estate-ad-permit-dubai": [
    "تصريح إعلان عقاري · دبي",
    "Real estate ad permit · Dubai"
  ],
  "property-valuation-dubai": [
    "تقييم عقار · دبي",
    "Property valuation · Dubai"
  ],
  "renew-emirates-id-uae": [
    "تجديد الهوية الإماراتية",
    "Renew Emirates ID"
  ],
  "amend-family-data-icp": [
    "تعديل بيانات الأسرة",
    "Amend family data"
  ],
  "issue-emirates-id-uae": [
    "إصدار الهوية لأول مرة",
    "First Emirates ID"
  ],
  "corporate-tax-registration-uae": [
    "التسجيل في ضريبة الشركات",
    "Register corporate tax"
  ],
  "vat-registration-uae": [
    "التسجيل في القيمة المضافة",
    "Register for VAT"
  ],
  "domestic-worker-labour-complaint-mohre": [
    "شكوى عمالية · عمالة مساعدة",
    "Labour complaint · domestic worker"
  ],
  "register-labour-complaints-private-sector-employees": [
    "شكوى عمالية · قطاع خاص",
    "Labour complaint · private sector"
  ],
  "الاستعلام-عن-غرامات-ملف-أو-مكفول-في-دبي": [
    "استعلام غرامات ملف/مكفول · دبي",
    "Check file/sponsored-person fines · Dubai"
  ],
  "dubai-customs-business-registration": [
    "تسجيل منشأة بجمارك دبي",
    "Dubai Customs business registration"
  ],
  "submit-customs-declaration-dubai": [
    "تقديم بيان جمركي · دبي",
    "Submit customs declaration · Dubai"
  ],
  "vehicle-clearance-certificate-dubai-customs": [
    "شهادة تخليص مركبة · جمارك دبي",
    "Vehicle clearance · Dubai Customs"
  ],
  "pay-public-parking-fines-dubai": [
    "سداد مخالفات المواقف · دبي",
    "Pay parking fines · Dubai"
  ],
  "renew-driving-license-dubai": [
    "تجديد رخصة القيادة · دبي",
    "Renew driving licence · Dubai"
  ],
  "renew-vehicle-ownership-dubai": [
    "تجديد ملكية مركبة · دبي",
    "Renew vehicle ownership · Dubai"
  ]
};
export const compactHomeTransactionLabel=(record,en=false)=>homeTransactionLabels[record.s]?.[en?1:0]||(en?record.e:record.a);
export function approvedHomeModel(records){
 const ids=new Set();for(const r of records){if(!r.id||ids.has(r.id))throw Error('Duplicate/missing service identity');ids.add(r.id);}
 const preferred={business:['issue-trade-license-dubai','renew-business-license-sharjah','add-remove-partner-dubai','cancel-business-license-dubai','amend-business-license-dubai'],residence:['golden-residency-uae','تجديد-تصريح-إقامة-عبر-icp-خارج-دبي','cancel-residency-permit-uae'],work:['new-work-permit-overseas-uae','cancel-work-permit-uae','establishment-card-mohre-uae','employment-contract-uae'],approvals:['register-assess-food-item-dubai','sira-new-security-activity-license-dubai','sira-security-system-certification-dubai','food-related-activity-permit-dubai','new-building-permit-dubai'],family:['family-residency-uae','تجديد-إقامة-أفراد-الأسرة-في-دبي'],documents:['تصديق-مستند-شخصي-داخل-الإمارات','attestation-of-commercial-invoices-via-edas-2-0'],property:['register-renew-ejari-contract-dubai'],identity:['renew-emirates-id-uae','تجديد-الهوية-الإماراتية-أو-إصدارها-لأول-مرة']};
 const approvalRecord=r=>r.c==='government-approvals'||r.bd==='approvals'||['dubai-municipality','dha-dubai'].includes(r.i);
 const areas=homeAreas.map(([key,ar,en,icon,categories])=>({key,ar,en,icon,categories,records:records.filter(r=>key==='approvals'?approvalRecord(r):key==='business'?(categories.includes(r.c)&&!approvalRecord(r)):key==='residence'?(categories.includes(r.c)||(r.c==='justice-police'&&r.bd==='residence')):key==='work'?(categories.includes(r.c)||(r.c==='justice-police'&&r.bd==='work')||(r.i==='mohre'&&r.s==='establishment-card-mohre-uae')):key==='justice'?(categories.includes(r.c)&&r.bd!=='residence'):categories.includes(r.c))}));
 for(const g of areas){const rank=r=>{const n=(preferred[g.key]||[]).indexOf(r.s);return n<0?999:n;};g.records.sort((a,b)=>rank(a)-rank(b));}
 const covered=new Set(areas.flatMap(g=>g.records.map(r=>r.id)));
 if(records.some(r=>!covered.has(r.id)))throw Error('Unmapped published service');
 const emirates=homeEmirates.map(([key,ar,en])=>({key,ar,en,records:records.filter(r=>!r.m.startsWith('اتحادي مع استثناءات')&&compatibleEmirate(r.m,ar))}));
 const authorities=[...new Map(records.map(r=>[r.i,{key:r.i,ar:r.r,en:r.n}])).values()].map(a=>({...a,records:records.filter(r=>r.i===a.key)}));
 const quickOrder=['issue-trade-license-dubai','renew-business-license-sharjah','family-residency-uae','new-work-permit-overseas-uae','renew-emirates-id-uae','تصديق-مستند-شخصي-داخل-الإمارات'];
 const quick=quickSpecs.map(([slug,ar,en,icon])=>{const record=records.find(r=>r.s===slug);if(!record)throw Error('Missing direct transaction '+slug);return {record,ar,en,icon};}).sort((a,b)=>{const rank=s=>{const n=quickOrder.indexOf(s);return n<0?999:n;};return rank(a.record.s)-rank(b.record.s);});
 return {areas,emirates,authorities,quick,covered:[...covered]};
}
export function renderApprovedHomepage({records,summary,en=false}){
 const model=approvedHomeModel(records),p=en?'/en':'',t=(ar,eng)=>en?eng:ar;
 const service=r=>p+r.u,areaHref=g=>p+'/services/#'+(g.categories.length===1&&!['residence','work','approvals'].includes(g.key)?'field-'+g.categories[0]:'browse-areas');
 const browse=p+'/services/#browse-services',ai=p+'/ai/',contact=p+'/contact/?handoff=1';
 const route=href=>en&&href==='/command-center/'?'/en/os/':en&&['/updates/','/accessibility/'].includes(href)?href:p+href;
 const nav=[['/',t('الرئيسية','Home')],['/services/',t('جميع الخدمات','All services')],['/discover/?domain=business',t('الشركات والأعمال','Business')],['/discover/?domain=residence',t('الأفراد والإقامة','Individuals')],['/authorities/',t('الجهات الحكومية','Authorities')],['/ai/','HB AI'],['/contact/',t('تواصل معنا','Contact')]];
 const navLinks=nav.map(([href,label])=>`<a href="${route(href)}"${href==='/'?' aria-current="page"':''}>${label}</a>`).join('');
 const header=`<header class="ah-header"><a class="ah-brand" href="${p}/" aria-label="HOSSAM BAHR ${t('الرئيسية','Home')}"><b class="hb-master-mark" aria-hidden="true">HB</b><span>HOSSAM BAHR<small>${t('حسام بحر · معاملات الإمارات','UAE transactions platform')}</small></span></a><nav class="ah-desktop-nav" aria-label="${t('التنقل الرئيسي','Main navigation')}">${navLinks}</nav><div class="ah-header-actions"><a class="ah-language" href="${en?'/':'/en/'}" lang="${en?'ar':'en'}">${en?'AR':'EN'} ${icon('globe')}</a><a class="ah-account" data-account-link="true" href="${p}/auth/?return=${encodeURIComponent(p+'/')}">${icon('people')}${t('حسابي','Account')}</a></div><details class="ah-mobile-menu"><summary aria-label="${t('فتح قائمة التنقل','Open navigation')}">${icon('grid')}</summary><nav aria-label="${t('قائمة الهاتف','Mobile navigation')}">${navLinks}<a href="${p}/account/">${t('حسابي ومتابعة طلباتي','Account and requests')}</a><a href="${en?'/en/os/':'/command-center/'}">${t('مركز القيادة','Command Center')}</a></nav></details></header>`;
 const count=(value,ar,eng)=>`<div>${icon(ar==='إمارات'?'plane':ar==='جهة حكومية'?'government':ar==='خدمة منشورة'?'document':'buildings')}<strong>${Number(value).toLocaleString('en-US')}</strong><span>${t(ar,eng)}</span></div>`;
 const hero=`<section class="ah-hero platform-hero premium-home-hero" aria-labelledby="hero-title"><div class="ah-hero-copy"><p class="ah-kicker">HOSSAM BAHR OS</p><h1 id="hero-title">${t('جميع معاملاتك الحكومية في الإمارات… <em>في مكان واحد</em>','Your UAE government transactions… <em>all in one place</em>')}</h1><p>${t('اختر معاملتك، راجع متطلباتها، ثم اختر الإنجاز الحكومي أو مساعدتنا.','Choose your transaction, check its requirements, then choose government self-service or our assistance.')}</p><div class="ah-hero-actions"><a class="ah-primary" data-home-browse-entry href="#service-areas">${icon('grid')}${t('اختر مجال معاملتك','Choose your service area')} (${records.length})</a><a class="ah-secondary managed-path-action" href="${contact}">${t('اطلب تنفيذ معاملتك','Get transaction assistance')}</a><button class="ah-ai-entry" data-premium-ai-open aria-controls="premium-ai-panel" aria-expanded="false">${t('تحدث مع HB AI','Talk to HB AI')} ✦</button></div></div><div class="ah-platform-stats" aria-label="${t('نطاق السجل المنشور','Published catalog coverage')}">${count(records.length,'خدمة منشورة','published services')}${count(model.authorities.length,'جهة حكومية','government authorities')}${count(model.emirates.length,'إمارات','emirates')}${count(summary.activities,'نشاط اقتصادي بدبي','Dubai business activities')}</div></section>`;
 const direct=(r,label)=>`<a data-home-service="${escape(r.s)}" title="${escape(en?r.e:r.a)}" aria-label="${escape(en?r.e:r.a)}" href="${escape(service(r))}">${escape(label|| (en?r.e:r.a))}</a>`;
 const quickLink=q=>`<a data-home-service="${escape(q.record.s)}" title="${escape(en?q.record.e:q.record.a)}" href="${escape(service(q.record))}">${icon(q.icon)}<span>${escape(en?q.en:q.ar)}</span></a>`;
 const quick=`<section class="ah-quick ah-shell" aria-labelledby="quick-title"><h2 id="quick-title">${t('معاملات شائعة','Common transactions')}<small>${t('اختر المعاملة مباشرة','Go directly to your transaction')}</small></h2><div class="ah-quick-lists"><nav class="ah-quick-grid" aria-label="${t('المعاملات المباشرة','Direct transactions')}">${model.quick.slice(0,6).map(quickLink).join('')}</nav><details class="ah-quick-more"><summary>${t('بقية المعاملات الشائعة','More common transactions')} (${model.quick.length-6})</summary><nav class="ah-quick-grid" aria-label="${t('المزيد من المعاملات','More transactions')}">${model.quick.slice(6).map(quickLink).join('')}</nav></details></div></section>`;

 const areas=`<section class="ah-areas ah-shell" id="service-areas" data-home-domains aria-labelledby="areas-title"><h2 id="areas-title">${t('اختر معاملتك الحكومية من جميع المجالات','Find your transaction in every service area')}</h2><div class="ah-area-grid">${model.areas.filter(g=>g.records.length).map(g=>`<article class="ah-area-card" data-home-area="${g.key}"><div class="ah-area-title">${icon(g.icon)}<h3>${escape(en?g.en:g.ar)}</h3><span>${g.records.length} ${t('خدمة','services')}</span></div><nav aria-label="${escape(en?g.en:g.ar)}">${g.records.slice(0,['business','approvals'].includes(g.key)?5:3).map(r=>direct(r,compactHomeTransactionLabel(r,en))).join('')}</nav><details class="ah-area-all" id="home-area-${g.key}"><summary>${t('عرض جميع معاملات القسم','View every transaction')} (${g.records.length})</summary><ul>${g.records.map(r=>`<li>${direct(r)}</li>`).join('')}</ul><p><a href="${areaHref(g)}">${t('افتح دليل مجالات الخدمات','Open the service-area directory')} ←</a></p></details>${g.key==='approvals'?`<a class="ah-approval-entry" data-home-approvals href="${p}/approvals/">${t('استعرض الموافقات حسب النوع والجهة','Browse approvals by type and authority')} ←</a>`:''}</article>`).join('')}</div></section>`;
 const emirates=`<section class="ah-emirates ah-shell" id="home-emirates" data-hb-emirates aria-labelledby="emirates-title"><div class="ah-section-heading"><div><h2 id="emirates-title">${t('الخدمات حسب الإمارة','Services by emirate')}</h2><p>${t('الخدمات المحلية والاتحادية المنطبقة؛ التفاصيل والاختصاص موضحان في كل خدمة.','Applicable local and federal services; jurisdiction and scope are shown on each service.')}</p></div>${icon('plane')}</div><div class="ah-emirate-grid">${model.emirates.map(g=>`<a class="ah-emirate ah-emirate-${g.key}" href="${p}/services/#emirate-${g.key}" data-home-emirate="${g.key}">${icon('government')}<strong>${escape(en?g.en:g.ar)}</strong><span>${g.records.length} ${t('خدمة في السجل','catalog services')}</span></a>`).join('')}</div><p class="ah-note"><a href="${p}/services/#emirate-conditional">${t('خدمات اتحادية باستثناءات محلية: راجع الاختصاص قبل اختيار المسار','Federal services with local exceptions: check jurisdiction before choosing a pathway')}</a></p></section>`;
 const preferred=['icp','mohre','det-dubai','gdrfa-dubai','dld-rera','rta-dubai'];
 const ordered=[...preferred.map(id=>model.authorities.find(a=>a.key===id)).filter(Boolean),...model.authorities.filter(a=>!preferred.includes(a.key))];
 const authority=a=>`<a data-home-authority="${escape(a.key)}" href="${p}/authorities/${escape(a.key)}/">${icon('government')}<strong>${escape(en?a.en:a.ar)}</strong><span>${a.records.length} ${t('خدمة','services')}</span></a>`;
 const authorities=`<section class="ah-authorities ah-shell" id="home-authorities" aria-labelledby="authorities-title"><div class="ah-section-heading"><div><h2 id="authorities-title">${t('الجهات الحكومية','Government authorities')} (${model.authorities.length})</h2><p>${t('اختر الجهة لاستعراض معاملاتها؛ المنصة مستقلة وليست جهة حكومية.','Browse services by authority. This is an independent platform, not a government body.')}</p></div>${icon('government')}</div><div class="ah-authority-grid">${ordered.slice(0,6).map(authority).join('')}</div><details class="ah-more-authorities"><summary>${t('جميع الجهات الحكومية','All government authorities')} (${model.authorities.length})</summary><div class="ah-authority-grid">${ordered.slice(6).map(authority).join('')}</div></details></section>`;
 const help=`<section class="ah-help ah-shell" aria-label="${t('اختر طريقة الإنجاز','Choose how to proceed')}"><article class="ah-pathways"><h2>${t('طريقتان لإنجاز معاملتك','Two ways to proceed')}</h2><div><a href="${browse}">${icon('government')}<h3>${t('عبر الجهة الحكومية','Government self-service')}</h3><p>${t('اختر معاملتك وراجع مصدرها الرسمي ومتطلباتها.','Choose your transaction and review its official source and requirements.')}</p></a><a href="${contact}">${icon('people')}<h3>${t('بمساعدة حسام بحر','With HOSSAM BAHR')}</h3><p>${t('اطلب المساعدة في تجهيز معاملتك ومتابعتها.','Get help preparing and following up your transaction.')}</p></a></div></article><a class="ah-activities" data-home-business-activities href="${p}/business-activities/">${icon('buildings')}<h2>${t('دليل الأنشطة الاقتصادية','Business activities directory')}</h2><strong>${Number(summary.activities).toLocaleString('en-US')}</strong><p>${t('نشاط اقتصادي في سجل دبي','business activities in the Dubai register')}</p><span>${t('استعرض دليل الأنشطة','Browse activities')} ←</span></a><article class="ah-assistant"><img src="/assets/hb-ai-reference-robot.webp" alt="" width="160" height="149" decoding="async"><div><h2>HB AI</h2><h3>${t('مساعدك لاختيار المعاملة','Help finding your transaction')}</h3><p>${t('اشرح ما تحتاجه واطّلع على المسار والمصادر المتاحة.','Describe your need and explore the available pathways and sources.')}</p><button type="button" class="ai-showcase-cta" data-premium-ai-open aria-controls="premium-ai-panel" aria-expanded="false">${t('اشرح ما تحتاجه','Describe what you need')} <span aria-hidden="true">←</span></button><a href="${ai}">${t('افتح صفحة المساعد','Open the assistant')}</a></div></article></section>`;
 const search=`<section class="ah-search ah-shell" aria-labelledby="search-title"><h2 id="search-title">${t('تعرف اسم معاملتك؟','Know your transaction?')}</h2><form class="premium-intent-search" role="search" action="${p}/discover/" method="get"><label for="premium-government-search">${t('ابحث بالاسم أو اكتب احتياجك','Search by name or describe your need')}</label><div><input id="premium-government-search" name="q" type="search" placeholder="${t('مثل: تجديد إقامة أو تصريح عمل','e.g. residence renewal or work permit')}" autocomplete="off"><button type="submit">${t('بحث','Search')}</button></div></form><div class="premium-popular discovery-entry"><a href="${p}/discover/">${t('جميع الخدمات','All services')}</a></div></section>`;
 const why=`<section class="ah-why ah-shell"><h2>${t('لماذا HOSSAM BAHR؟','Why HOSSAM BAHR?')}</h2><div>${[['grid','خدمات الإمارات السبع','Seven-emirate coverage'],['shield','روابط ومصادر رسمية','Official links and sources'],['people','مساران واضحان للتنفيذ','Two clear execution pathways'],['document','متطلبات موثقة ونواقص معلنة','Recorded facts and explicit unknowns']].map(([i,ar,eng])=>`<p>${icon(i)}${t(ar,eng)}</p>`).join('')}</div></section>`;
 const cta=`<section class="ah-final"><div class="ah-shell"><div><h2>${t('ابدأ الآن… واعرف مسار معاملتك بوضوح','Start now. Find a clear path for your transaction.')}</h2><p>${t('اختر الخدمة، راجع المصدر، ثم اختر طريقة الإنجاز.','Choose a service, review the source, then choose how to proceed.')}</p></div><a class="ah-primary" href="${browse}">${t('استعرض جميع الخدمات','Browse all services')} (${records.length}) ←</a></div></section>`;
 const footer=`<footer class="ah-footer ah-shell"><a class="ah-brand" href="${p}/"><b class="hb-master-mark" aria-hidden="true">HB</b><span>HOSSAM BAHR</span></a><p>${t('خدمة مستقلة لتجهيز وإنجاز ومتابعة المعاملات. القرار النهائي وشروط القبول لدى الجهة الحكومية المختصة.','An independent transaction preparation and assistance service. Final requirements and decisions remain with the responsible authority.')}</p><nav>${[['/methodology/','منهجية التحقق','Verification methodology'],['/privacy/','الخصوصية','Privacy'],['/accessibility/','إمكانية الوصول','Accessibility (Arabic)'],['/faq/','المساعدة','Help'],['/pricing/','الأسعار','Pricing'],['/updates/','التحديثات الحكومية','Government updates (Arabic)'],['/account/','حسابي','Account'],['/command-center/','مركز القيادة','Command Center']].map(([href,ar,eng])=>`<a href="${route(href)}">${t(ar,eng)}</a>`).join('')}</nav></footer>`;
 return {header,main:`<main id="main-content" data-approved-home="2026-11-13">${hero}${quick}${areas}${emirates}${authorities}${help}${search}${why}${cta}<section id="search-results" class="result" aria-live="polite"></section></main>`,footer,model};
}
