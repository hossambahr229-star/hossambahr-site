# HB AI discoverability 2027 — Phase 1

Goal: improve discoverability of HOSSAM BAHR as an independent provider of UAE transaction assistance; neither rankings nor recommendations are guaranteed.

## Baseline — 2027-01-02 (UTC+4)

- Source repository robots.txt allowed all crawlers; no OAI-SearchBot opt-out. Public server and IP-range response still require live verification.
- Repository sitemap: 504 distinct URLs. Published registry: 203 records, 21 authorities, 170 fully verified detailed records and 33 partially verified detailed records (registry snapshot; not a new government fee review).
- A single sample of public search, not an independent ChatGPT recommendation test, searched six unbranded queries and returned no hossambahr.com result in the retrieved sets (8, 7, 8, 8, 8, 8 results). Branded and site-specific searches located platform pages. This is not a Google rank, AI answer share, or traffic metric.
- Queries: خدمات تخليص المعاملات في دبي; تأسيس شركة في دبي تخليص معاملات; تجديد إقامة الأسرة في دبي خدمات تخليص معاملات; PRO services Dubai government transaction assistance; Dubai business license renewal service provider; UAE family visa processing services Dubai.
- GSC Wizard refused property access: subscription_required. No current impressions, clicks, position, sessions or conversions were measured.

## Changes
- Preserve the existing wildcard crawl permission, sitemap, canonical routes, reciprocal alternates and access controls.
- Both home pages: clear independent business identity, descriptions and publisher/site structured identifiers.
- Both contact pages: plain-language transaction assistance, six direct service links per language, separate assistance and government fees, retain existing forms and channels.
- Twelve priority transaction guides in both languages: a WebPage published by the independent organization, with the applicable government service and authority described separately. Reuse verified registry links, not invented pricing or claims.
- Optional llms.txt lists public canonical resources and bilingual links; not an official OpenAI indexing requirement.
- Build generates the same changes; repeat-run check and node tests are the acceptance gate.
- The 2027-01-02 release of PR #668 is recorded as the sitemap lastmod for its 28 canonical pages. It updates only stale or missing dates, preserves later dates and all unrelated entries, and is not a new review of government facts. Repeated builds do not refresh it.
- No advertising claims, reviews, physical address, regulatory accreditation, or ranking guarantee added.

## Measurement
- Retest the same six queries under the same conditions after confirmed live publication and later search recrawls. Record date, language, search engine, returned results and URLs. Separately record actual ChatGPT citation and recommendation observations where a fresh user-facing test is feasible.
- Existing first-party analytics records referrer host and campaign attribution on pages where installed. Measure referrals and contact intent using existing authorized data; do not infer zero traffic from missing access.
- Verify robots.txt and selected sitemap URLs from the live origin once published. Check host access and reverse proxy/WAF for the verified OAI-SearchBot ranges before claiming crawler access.
- If analytics access becomes available, use actual impressions/clicks, AI referrals, qualified enquiries and conversions. Record missing data explicitly.
- No automated searches to simulate customer interest, no fabricated ratings, and no guarantee of platform recommendation.

References:
- https://developers.openai.com/api/docs/bots
- https://help.openai.com/en/articles/20001763-chatgpt-search-recommendation-ranking-and-personalization
