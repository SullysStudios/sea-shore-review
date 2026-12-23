# Putting the website on seashorehousing.co.uk

Written 22 December 2026, updated 23 December 2026, for the owner of Sea Shore Housing and their assistant, Astra, who have access to the GoDaddy account.

**Goal:** `https://seashorehousing.co.uk` shows the new website, `www` redirects to it, and email never stops working.

**Cost:** £0. It uses Cloudflare's Free plan. If any screen asks for a card or a paid plan, stop and ask the owner.

## The one thing that can go wrong

The current website is only the hosting company's blank placeholder, so there is no site to lose. **Email is live on this domain**, and it depends on DNS records that must be copied across exactly:

| Records | What they do |
| --- | --- |
| MX, SPF and `NETORGFT...` TXT, `autodiscover`, `email`, `msoid` | Microsoft 365 email, set up through GoDaddy |
| `sip`, `lyncdiscover`, two SRV records | Microsoft Teams and Skype |
| `_dmarc` | Tells other mail providers how to treat mail that fails checks |

So email moves first with the website unchanged. The website is switched only once email is proven to work.

## What is being scrapped

The owner no longer wants the **Lovable app** or the **old WordPress site**.

- Lovable's records (`notify`, `_lovable-email`) are **not** copied to Cloudflare, so anything it sends from this domain stops at the move.
- `_dmarc` is kept, without the Lovable report address.
- Nothing from WordPress moves. The new site replaces it.
- Deleting either one may be permanent, so back up first and delete last (stage 5).

## Rules for Astra

1. Do the stages in order. Stop at every **STOP** and get the owner's yes.
2. Never edit or delete an email record in the table above. The only changes are the ones under "What is being scrapped".
3. Do not cancel or delete anything at GoDaddy: not the domain, its renewal, Microsoft 365, the old DNS records or the hosting.
4. Do not transfer the domain. It stays registered at GoDaddy. Only its nameservers change.
5. Passwords, sign-in codes and API tokens are typed by the owner into the provider's own page. Never put them in chat, a file or GitHub.
6. If something differs from this document, stop and report it. Do not guess.

## Stage 1. Prepare (nothing public changes)

**Owner**
1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up. Use an email address that is **not** on seashorehousing.co.uk, so you can still get in if the domain's email has a problem. Turn on two-factor sign-in.
2. Log in to Lovable. Check nothing you still need is sent by it, and export any data it holds, keeping it private as it may include personal details.

**Astra**
1. In GoDaddy, open the domain, then **DNS**, then **Actions > Export Zone File**. Give the owner a copy to keep.
2. Compare the export with `docs/dns/seashorehousing.co.uk.zone`. That file holds the records to keep, and public lookups cannot reveal every record. Add anything it lacks, except the NS and SOA records for the bare domain and the Lovable records.
3. In GoDaddy, check DNSSEC is off. It was off on 22 December 2026. If it is on, stop.
4. Run `node scripts/check-domain.mjs`. All 10 email checks should pass. This is the "before" picture.

**STOP.** Show the owner any extra records you found.

> **REMINDER: Google Search Console record.** Google issues a `google-site-verification=...` value to the client's own Google account. Add it in GoDaddy as a TXT record with host `@`, **alongside** the existing TXT records, never replacing one. Then add the same line to `docs/dns/seashorehousing.co.uk.zone` before any import into Cloudflare, so it survives the nameserver move:
>
> `@  3600  IN TXT  "google-site-verification=PASTE_GOOGLE_VALUE"`
>
> Do not import the placeholder. Never remove the record after verification.

## Stage 2. Put a review copy online

Use Node 26.14 and pnpm, in a checkout of the branch in the open website pull request in this repository (or `main` once that is merged).

```bash
pnpm install
pnpm test
npx wrangler login        # the owner approves this in their browser
CLOUDFLARE_ENV=staging pnpm build && npx wrangler deploy
```

This gives a `sea-shore-staging....workers.dev` address with a preview banner, hidden from search engines. In Cloudflare, open the Worker, then **Settings > Domains & Routes**, and turn on **Cloudflare Access** for the workers.dev address so only invited people can open it.

**STOP.** The owner reviews the site on a phone and a computer.

## Stage 3. Move DNS to Cloudflare, with the website unchanged

Pick a quiet time when someone can test email.

1. In Cloudflare choose **Onboard a domain**, enter `seashorehousing.co.uk`, and pick the **Free** plan.
2. Cloudflare scans for records, but its own documentation says the scan can miss some. Under **DNS > Records > Import and Export**, import the completed zone file with **Proxy imported DNS records unticked**. Remove any duplicates, and any `notify` or `_lovable-email` records the scan added.
3. Check every record against the GoDaddy export. Every record must say **DNS only** (grey cloud).
4. Cloudflare shows two nameservers. Test one before using it. This needs a computer that allows ordinary DNS lookups:

   ```bash
   node scripts/check-domain.mjs --ns NAME.ns.cloudflare.com
   ```

   All 10 checks must pass. If the lookup is blocked, repeat step 3 with a second person instead.

**STOP.** Get the owner's yes to change the nameservers.

5. In GoDaddy, open the domain, then **DNS > Nameservers > Change nameservers > I'll use my own nameservers**. Replace `ns73.domaincontrol.com` and `ns74.domaincontrol.com` with the two from Cloudflare, copied exactly. The owner may need to approve a sign-in code.
6. Wait until Cloudflare shows the domain as **Active**. This can take up to 24 hours. Old and new nameservers give the same answers for the Microsoft records meanwhile, so email should carry on.
7. Run `node scripts/check-domain.mjs` again, then test for real:
   - send an email **to** a Sea Shore address from an outside account
   - send one **from** Sea Shore to an outside account, and check it is not in spam

**STOP.** Do not go on until both have arrived.

## Stage 4. Switch the website on

**Do not start until the owner has confirmed these in writing**, because the pages state them as fact:

- [x] The emergency repairs number is 07309 246744, on the website and in the handbook. Confirmed
- [ ] That Housing Benefit usually covers residents’ rent. The website now says this; the handbook says rent or a licence fee is payable
- [ ] That every resident pays the £25 weekly service charge, for electricity, gas, water and wifi, and that the amount can be shown. The website now says this; the handbook says only some residents may pay one
- [ ] That applicants must claim Universal Credit, which they can do just before moving in, and receive Housing Benefit. The website now says this
- [ ] That someone reads both mailboxes: info@ for general and business enquiries, tenants@ for current tenants
- [ ] Repair targets, referral and appeal times, and house rules
- [ ] The privacy notice

Fix any differences and merge the website pull request first. Then, from an up-to-date `main`:

```bash
pnpm install && pnpm test
CLOUDFLARE_ENV=production PUBLIC_PREVIEW=0 pnpm build && npx wrangler deploy
```

**This deploy is the switch.** It replaces the old `A` record for the bare domain and creates the security certificate. When run by an automated tool, Wrangler replaces that record **without asking**, so only run it at this point. `PUBLIC_PREVIEW=0` removes the preview banner and the unfinished callback form, so never leave it out.

Then in Cloudflare:

1. **DNS > Records:** delete the `www` CNAME. Add an `AAAA` record: name `www`, content `100::`, **Proxied** (orange cloud).
2. **Rules > Redirect Rules:** create a rule with wildcard pattern `http*://www.seashorehousing.co.uk/*`, target `https://seashorehousing.co.uk/${2}`, status 301, preserve query string on.
3. **SSL/TLS > Edge Certificates:** turn on **Always Use HTTPS**.
4. Turn off **Email Address Obfuscation**. It rewrites email links so they need JavaScript.
5. If you are offered a managed `robots.txt`, leave it off. The site has its own.
6. Leave Rocket Loader and automatic Web Analytics off. The site's Content-Security-Policy blocks scripts it does not host.

Allow a few minutes for the certificate, then run:

```bash
node scripts/check-domain.mjs --site
```

Everything should pass. Also open the site on a phone using mobile data, tap the phone number, and repeat the email tests from stage 3.

## Stage 5. Afterwards

- Check email again after 24 and 48 hours.
- Turn on DNSSEC in Cloudflare after a week without problems, and add the DS record it gives you at GoDaddy.
- After a month without certificate problems, raise `max-age` in `public/_headers` and `src/lib/security-headers.ts` to `31536000`. Do not add `includeSubDomains` or `preload`: they would affect every subdomain and are hard to undo.
- Set up Google Search Console and submit the sitemap: `docs/search-and-indexing.md`.
- Keep GoDaddy auto-renew on. The domain expires on 13 September 2027.
- From now on, change DNS **in Cloudflare**. Changes made in GoDaddy's DNS page no longer have any effect.

**Removing the old systems.** Only once the new site is live and email has been tested, and with the owner's yes for each:

1. **WordPress:** download a full backup of the files and database, and check it opens. It holds the old photos and wording, so keep it private. Then check nothing else is on that hosting account, including mailboxes or another website, and only then cancel it.
2. **Lovable:** in Lovable, remove the email sender for this domain, then delete the project. Cancel any Lovable subscription only if nothing else uses it.

## If something goes wrong

| Problem | Do this |
| --- | --- |
| Email stops after stage 3 | Run the checker, then correct the failing record in Cloudflare. This is the fastest fix |
| Cannot find the cause | In GoDaddy, set the nameservers back to `ns73.domaincontrol.com` and `ns74.domaincontrol.com`. It can take a day or more to reach everyone |
| A website update is faulty | `npx wrangler rollback --name sea-shore-public` returns to the previous version |
| Certificate warning straight after stage 4 | Wait 15 minutes. If it continues, check the domain is listed under the Worker's **Domains & Routes** |

## Why Cloudflare

| Option | Verdict |
| --- | --- |
| **Cloudflare Workers, Free** | Chosen. The site is already built for it, requests for its pages and images are free and unlimited, and other requests have a 100,000 a day allowance. It needs the domain's DNS to be at Cloudflare |
| Vercel Hobby (free) | Not allowed. Its terms limit it to personal or non-commercial use |
| Vercel Pro | From $20 a month. DNS could stay at GoDaddy, but the site would need adapting |
| GitHub Pages | Not suitable. Its rules exclude running an online business |
| Netlify Free | Possible with DNS at GoDaddy, but the site is paused if it uses up its monthly credits, and it would need adapting |

Sources, read 22 December 2026:
[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
[custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/),
[moving DNS](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/),
[importing records](https://developers.cloudflare.com/dns/manage-dns-records/how-to/import-and-export/),
[delegated subdomains](https://developers.cloudflare.com/dns/manage-dns-records/how-to/subdomains-outside-cloudflare/),
[www redirect](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/),
[GoDaddy export](https://www.godaddy.com/help/export-my-domains-zone-file-records-4166),
[GoDaddy nameservers](https://www.godaddy.com/help/change-nameservers-for-your-domain-names-664),
[Vercel terms](https://vercel.com/legal/terms),
[Vercel Pro](https://vercel.com/docs/plans/pro-plan),
[GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits),
[Netlify pricing](https://www.netlify.com/pricing/).
