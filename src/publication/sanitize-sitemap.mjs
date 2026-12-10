import { readFile, writeFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import {authorityReleaseDates} from "./authority-catalog.mjs";
import { applySearchReleaseLastmod } from "./search-release-sitemap.mjs";

const root = resolve(import.meta.dirname, "../..");
const sitemapPath = resolve(root, "sitemap.xml");
const origin = "https://hossambahr.com";
// Application entry routes remain reachable but are not public search landing pages.
const protectedAppPath = /^\/(?:en\/)?(?:auth|account|os|command-center|owner|dashboard)(?:\/|$)/;

const xmlEscape = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function localFileFor(url) {
  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // Keep encoded path if decoding fails; the subsequent file read will reject it.
  }
  if (pathname === "/") return resolve(root, "index.html");
  if (pathname.endsWith("/")) return resolve(root, pathname.slice(1), "index.html");
  return resolve(root, pathname.slice(1));
}

function canonicalFrom(html) {
  const relFirst = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["'][^>]*>/i);
  if (relFirst) return relFirst[1];
  const hrefFirst = html.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']canonical["'][^>]*>/i);
  return hrefFirst?.[1] ?? null;
}

function normalizedHttpUrl(value) {
  try {
    const url = new URL(value, origin);
    if (!/^https?:$/.test(url.protocol)) return null;
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

const sitemap = await readFile(sitemapPath, "utf8");
const blocks = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].map((match) => match[0]);
// Always write a clean XML header; an old sitemap header may contain literal \\n text.
const prefix = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

const kept = [];
const seen = new Set();
const report = {
  input: blocks.length,
  protectedApp: 0,
  kept: 0,
  duplicate: 0,
  missingFile: 0,
  noindex: 0,
  redirect: 0,
  nonCanonical: 0,
  invalidUrl: 0,
  external: 0,
  canonicalNormalized: 0,
};

for (const block of blocks) {
  const locMatch = block.match(/<loc>([\s\S]*?)<\/loc>/i);
  if (!locMatch) {
    report.invalidUrl += 1;
    continue;
  }

  const rawLoc = locMatch[1].replaceAll("&amp;", "&").trim();
  const locUrl = normalizedHttpUrl(rawLoc);
  if (!locUrl) {
    report.invalidUrl += 1;
    continue;
  }

  if (locUrl.origin !== origin) {
    report.external += 1;
    continue;
  }

  if (protectedAppPath.test(locUrl.pathname)) { report.protectedApp += 1; continue; }

  let html;
  try {
    html = await readFile(localFileFor(locUrl), "utf8");
  } catch {
    report.missingFile += 1;
    continue;
  }

  if (/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex/i.test(html)) {
    report.noindex += 1;
    continue;
  }

  if (/data-safe-legacy-redirect/i.test(html) || /<meta\b[^>]*http-equiv=["']refresh["']/i.test(html)) {
    report.redirect += 1;
    continue;
  }

  const canonicalRaw = canonicalFrom(html);
  const canonicalUrl = canonicalRaw ? normalizedHttpUrl(canonicalRaw) : null;
  if (canonicalUrl && canonicalUrl.origin === origin && canonicalUrl.href !== locUrl.href) {
    report.nonCanonical += 1;
    continue;
  }

  const finalUrl = canonicalUrl?.origin === origin ? canonicalUrl : locUrl;
  finalUrl.search = "";
  finalUrl.hash = "";
  const normalizedLoc = finalUrl.href;

  if (seen.has(normalizedLoc)) {
    report.duplicate += 1;
    continue;
  }
  seen.add(normalizedLoc);

  if (rawLoc !== normalizedLoc) report.canonicalNormalized += 1;
  kept.push(block.replace(locMatch[0], `<loc>${xmlEscape(normalizedLoc)}</loc>`));
}


// Keep every self-canonical published service page discoverable, including
// English routes generated after the original sitemap was assembled.
// Do not publish login, redirect, noindex, alternate-canonical or missing pages.
report.discoveredArabic = 0;
report.discoveredEnglish = 0;
report.discoveredOther = 0;
async function addPublishedRoute(pathname) {
  const url = normalizedHttpUrl(pathname);
  if (!url || url.origin !== origin || protectedAppPath.test(url.pathname)) return;
  url.search = "";
  url.hash = "";
  if (seen.has(url.href)) return;

  let html;
  try {
    html = await readFile(localFileFor(url), "utf8");
  } catch {
    return;
  }
  if (/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex/i.test(html)) return;
  if (/data-safe-legacy-redirect/i.test(html) || /<meta\b[^>]*http-equiv=["']refresh["']/i.test(html)) return;
  const canonical = normalizedHttpUrl(canonicalFrom(html) ?? "");
  if (!canonical || canonical.href !== url.href) return;

  seen.add(url.href);
  kept.push(`<url><loc>${xmlEscape(url.href)}</loc></url>`);
  if (url.pathname.startsWith("/en/services/")) report.discoveredEnglish += 1;
  else if (url.pathname.startsWith("/services/")) report.discoveredArabic += 1;
  else report.discoveredOther += 1;
}

for (const directory of ["services", "en/services", "categories", "authorities", "en/authorities"]) {
  let entries = [];
  try {
    entries = await readdir(resolve(root, directory), { withFileTypes: true });
  } catch {
    // An optional localized directory may not exist on older deployments.
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    await addPublishedRoute(`/${directory}/${encodeURIComponent(entry.name)}/`);
  }
}
for (const route of ["/en/", "/en/services/", "/en/authorities/", "/en/contact/"]) {
  await addPublishedRoute(route);
}

// A versioned metadata/structured-data release is a real page modification,
// not a daily build date or a new review of government requirements.
let searchReview=null;
try {
  const release=JSON.parse(await readFile(resolve(root,'artifacts/service-search-presentation/report.json'),'utf8'));
  const pages=JSON.parse(await readFile(resolve(root,'artifacts/service-search-presentation/pages.json'),'utf8'));
  if(release.source!=='EXISTING_APPROVED_REGISTRY'||release.visibleBodyAndActionsPreserved!==true)throw Error('Search presentation provenance is incomplete');
  searchReview={date:release.researchDate,routes:pages.filter(p=>p.bodyPreserved&&(p.titleChanged||p.descriptionChanged||p.breadcrumbAdded)).map(p=>p.route)};
} catch(error) { if(error.code!=='ENOENT')throw error; }
const searchLastmod=applySearchReleaseLastmod(kept,searchReview,origin);
report.searchPresentationLastmodUpdated=searchLastmod.changed;
report.searchPresentationLaterDatesPreserved=searchLastmod.preservedLater;
report.searchPresentationReleaseDate=searchReview?.date??null;
let answerReviews=[];
try{
 const release=JSON.parse(await readFile(resolve(root,'artifacts/service-answer-guides/report.json'),'utf8'));
 if(release.source!=='APPROVED_REGISTRY_RELATIONS_AND_CURATED_TRANSACTION_DISTINCTIONS'||release.governmentFactsChanged!==false)throw Error('Missing answer-guide release provenance');
 const grouped=new Map();for(const page of release.pages.filter(p=>p.contentChanged)){const date=page.contentReviewedAt||release.releaseDate;if(!grouped.has(date))grouped.set(date,[]);grouped.get(date).push(page.route);}answerReviews=[...grouped].map(([date,routes])=>({date,routes}));
}catch(error){if(error.code!=='ENOENT')throw error;}
let answerLastmod={blocks:searchLastmod.blocks,changed:0};for(const review of answerReviews){const result=applySearchReleaseLastmod(answerLastmod.blocks,review,origin);answerLastmod={blocks:result.blocks,changed:answerLastmod.changed+result.changed};}
report.answerGuideLastmodUpdated=answerLastmod.changed;
const scopedPublicRelease=new Map([['/','2026-12-05'],['/en/','2026-12-05'],['/services/','2026-11-23'],['/en/services/','2026-11-22'],['/en/privacy/','2026-11-22'],['/en/faq/','2026-11-22']]);
const finalBlocks=answerLastmod.blocks.map(block=>{
 const loc=block.match(/<loc>([^<]+)<\/loc>/)?.[1];if(!loc||!scopedPublicRelease.has(new URL(loc,origin).pathname))return block;
 const date=scopedPublicRelease.get(new URL(loc,origin).pathname),prior=block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];if(prior&&prior.slice(0,10)>=date)return block;
 return prior?block.replace(/<lastmod>[^<]+<\/lastmod>/,'<lastmod>'+date+'</lastmod>'):block.replace('</loc>','</loc><lastmod>'+date+'</lastmod>');
});


let authorityReview=null;
try{authorityReview=JSON.parse(await readFile(resolve(root,'artifacts/authority-catalog/report.json'),'utf8'));if(authorityReview.source!=='CURRENT_PUBLISHED_CANONICAL_SERVICE_REGISTRY')throw Error('Invalid authority release source');}catch(error){if(error.code!=='ENOENT')throw error;}
const publicationBlocks=authorityReleaseDates(finalBlocks,authorityReview,origin);
report.kept = kept.length;
const output = `${prefix}${publicationBlocks.join("\n")}\n</urlset>\n`;
await writeFile(sitemapPath, output, "utf8");

console.log(JSON.stringify({ sitemapHygiene: "PASS", ...report }));
