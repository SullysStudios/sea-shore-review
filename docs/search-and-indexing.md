# Search: page titles, canonical settings, sitemap and Google Search Console

Status: drafted 8 December 2026 (Stage 1). Covers backlog items B-19, B-20 and B-21.

## 1. Titles and canonical settings (B-19, built with the public pages)

### Search and sharing previews

Each indexable page supplies a task-specific title and description. The shared layout adds the public name to the title, outputs the canonical URL and uses a photo of a shared lounge from the site for link previews. This is an example room. Do not substitute an identifiable property, resident photo or availability claim.

The [Google SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [snippet guidance](https://developers.google.com/search/docs/appearance/snippet) recommend clear titles, useful page text and distinct descriptions. Google may choose its own wording. The home page describes supported housing for adults in Birmingham. The application and referral routes explain different processes. The area index lets people compare travel and services. Individual guides draw on the sources in [area-data.md](area-data.md).

The home page identifies the [website](https://developers.google.com/search/docs/appearance/site-names) and [organisation](https://developers.google.com/search/docs/appearance/structured-data/organization) in JSON-LD. Other indexable pages use [breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) that match the visible path. Keep the public office line and legal name in `src/data/site.ts`. Leave addresses, ratings and prices out of the metadata.

Some policy documents have older office contacts. Keep the current contact route on the policy index. The [Cloudflare static asset header](https://developers.cloudflare.com/workers/static-assets/headers/) in `public/_headers` requests [noindex for documents](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) so visitors can reach the policy summaries and current contacts first. This does not secure a document or prevent downloads. Verify the response header on the actual host after release.

### Local checks before release

Run the site tests and then the following commands with Chromium installed. Set `CHROMIUM_PATH` for a system browser. These checks inspect local files and make no submissions to Google.

```sh
pnpm build
node scripts/check-search.mjs preview
PUBLIC_SHOW_DRAFTS=true pnpm build
node scripts/check-search.mjs preview
PUBLIC_PREVIEW=0 pnpm build
node scripts/check-search.mjs release
```

Keep the draft flag unset for a public build. A draft flag forces preview indexing rules even when the release flag is set. The release-mode check verifies titles, descriptions, canonical and social URLs, structured data, robots instructions and sitemap membership. It cannot establish Google indexing, ranking or real-user performance. After launch, check [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals) for both mobile and desktop and compare search clicks by landing page in Search Console. Keep questionnaire responses, postcodes and personal information out of analytics.

### Making sure search engines find the right version

| Setting | Rule | Check |
|---------|------|-------|
| One canonical host | `https://seashorehousing.co.uk` (bare domain). `www` and `http` redirect with a 301 to the same path and query | `curl -I` for each variant once live |
| Trailing slash | Use `/page/` everywhere: Astro `trailingSlash: 'always'` with directory build format. This matches the old site's indexed paths (for example `/contact/`), so those URLs keep working without redirects | Playwright: the no-slash form redirects to the slash form, and no page serves both |
| Canonical tag | The shared layout outputs `<link rel="canonical">`, built from Astro `site` and the page path. It is always absolute, always uses the production host, and never includes query strings | Unit test on the layout, plus a build-output scan |
| Sitemap | `src/pages/sitemap.xml.ts` builds `/sitemap.xml` from the list in `src/data/search.ts`. It lists only public, approved pages and excludes the callback form and confirmation, error pages, the holding page and anything withheld. Preview builds publish an empty sitemap | `tests/search.test.ts` checks the list against the pages that set `noindex` |
| robots.txt | `src/pages/robots.txt.ts`. Release builds (`PUBLIC_PREVIEW=0`) allow crawling and name `Sitemap: https://seashorehousing.co.uk/sitemap.xml`. Preview builds serve `Disallow: /` | Build-output check |
| Staging and previews | Cloudflare Access protection, plus an `X-Robots-Tag: noindex` header and a `Disallow: /` robots.txt on every non-production host. Production alternate URLs (`*.workers.dev`, preview URLs) are disabled | Header check on the staging URL |
| Staff app | Separate host with `noindex`, `no-store` and a `Disallow: /` robots.txt. Never listed in a sitemap | Header check |
| Callback confirmation | `noindex`. The reference never appears in the URL | Playwright |
| Old URLs | Each old URL found in Search Console (section 2) gets a 301 to its nearest new page, or is left to return 404/410 if there is no equivalent | Redirect test list in repo |

## 2. Google Search Console under Sea Shore's control (B-20)

These are owner steps. Claude must not create the account or add DNS records.

1. **Account.** Use a Google account that Sea Shore owns. It should be on a company mailbox address, not a personal one, with credentials held by Sea Shore. Record the account owner in the handover (B-18).
2. **Property type.** Choose a **Domain property** for `seashorehousing.co.uk`. It covers http, https, www and the bare domain in one place.
3. **Verification.** Search Console provides a TXT record. The DNS administrator adds it at the **current authoritative DNS provider** (D-14). The TXT record does not affect the website or mail. It must be **copied across** if nameservers later move to Cloudflare, or Search Console loses verification. Add this to the cutover checklist.
4. **Second owner.** Add a second named Sea Shore owner so access does not depend on one person.
5. **Set it up now, before the new site exists.** The property shows what Google already knows about the **old** site. Use it as follows:
   - Under **Indexing > Pages**, export the indexed and not-indexed URL lists.
   - Under **Performance**, export the pages that received search clicks in the last 16 months.
   - Give both exports to the director. They become the old-URL redirect map, which partly answers D-15.
   - Record in the problems log that the domain currently shows a hosting placeholder and has a certificate error.

## 3. Sitemap submission and indexing check (B-21, after DNS cutover)

Don't submit the new sitemap until the new site is live on the domain. Submitting it earlier points Google at pages that don't exist yet.

1. Under **Sitemaps**, submit `https://seashorehousing.co.uk/sitemap.xml`. Confirm that the status is *Success* and the discovered-URL count matches the approved page list.
2. Under **URL Inspection**, check each main page: the home page, the three entry routes, contact, request a callback, privacy and accessibility. Confirm that Google's selected canonical matches the declared canonical, the page is *indexable*, and the fetch succeeds over HTTPS. Use *Request indexing* for any page that isn't yet known.
3. Recheck **Indexing > Pages** after about a week. Log every main page that is not indexed, with its reason.
4. Confirm that old URLs show as *Page with redirect* and not as errors.
5. Log each problem in the problems log below, one row per problem. Each problem gets an owner and becomes a GitHub issue once the repo exists.

## 4. Launch-day list (B-20, B-21)

Owner steps unless marked otherwise. Nothing here has been submitted or created.

**Before the DNS change**

1. Set up the Search Console Domain property and add its TXT record (section 2). Export the old site's indexed and clicked URLs, and give each one a redirect or leave it to return 404.
2. Fill the launch gaps: opening hours, an accessible contact route, the privacy notice and the accessibility statement.
3. Build with `PUBLIC_PREVIEW=0` and no draft flag, then run `node scripts/check-search.mjs release` (developer).

**Once the new site is live**

4. Check `/robots.txt` names the sitemap and does not block the site, and that `/sitemap.xml` lists the pages (developer).
5. Check `http://` and `www.` redirect to `https://seashorehousing.co.uk/` (developer).
6. In Search Console, submit `https://seashorehousing.co.uk/sitemap.xml`.
7. Request indexing for `/`, `/find-housing/`, `/refer-someone/`, `/residents/`, `/contact/` and `/help/`.
8. Add the site to Bing Webmaster Tools. It can import the Search Console property.

**Business listings**

Use the same name (Sea Shore Housing), phone (0121 798 3198) and website everywhere. Never list a resident home or a property address.

9. Google Business Profile: only if Sea Shore meets people at a staffed office or travels to them. If people should not visit, set a service area and hide the address. See [Google's eligibility rules](https://support.google.com/business/answer/3038177).
10. [Homeless England](https://homeless.org.uk/homeless-england/) (Homeless Link's directory): ask how to be listed.
11. Ask Birmingham City Council's supported exempt accommodation team which council or partner directories accept providers.

**One week later**

12. Recheck **Indexing > Pages** and log problems below.

## Problems log

| Date | URL | Problem (Search Console wording) | Likely cause | Fix | Owner | Status |
|------|-----|----------------------------------|--------------|-----|-------|--------|
| 2026-12-04 | `https://seashorehousing.co.uk/` | Not yet checked in Search Console. Discovery found a cPanel placeholder and a failed HTTPS certificate check | Hosting mapping or certificate on the old host | Resolved by the new site at cutover. Until then, holding page or host fix (plan step 01) | DNS | Open |
| 2026-12-08 | `https://seashorehousing.co.uk/` and `www.` | Symptoms conflict: the checklist note says 404, the checklist task says 403, discovery saw a cPanel placeholder | Unknown | Record the actual result for each address on two connections (checklist 1.08) | DNS | Open |
