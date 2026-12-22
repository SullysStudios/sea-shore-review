// Read-only check of seashorehousing.co.uk: email records and, with --site,
// the live website. Changes nothing. See docs/domain-cutover.md.
//   node scripts/check-domain.mjs          public DNS (email safety)
//   node scripts/check-domain.mjs --site   also check the new website
//   node scripts/check-domain.mjs --ns ada.ns.cloudflare.com
//                                          ask one nameserver directly, before switching to it
import { Resolver, lookup } from 'node:dns/promises';

const D = 'seashorehousing.co.uk';
const args = process.argv.slice(2);
const nsArg = args.includes('--ns') ? args[args.indexOf('--ns') + 1] : null;
if (args.includes('--ns') && !nsArg) { console.error('--ns needs a nameserver name'); process.exit(2); }

let failed = 0;
const report = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`); };

// Public lookups go over HTTPS, so they work where port 53 is blocked. Asking
// one nameserver directly (--ns) needs port 53.
const codes = { NS: 2, CNAME: 5, MX: 15, TXT: 16, SRV: 33 };
const overHttps = async (name, type) => {
  const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${name}&type=${type}`, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`lookup failed, HTTP ${r.status}`);
  const found = ((await r.json()).Answer ?? []).filter((x) => x.type === codes[type]).map((x) => x.data);
  if (!found.length) throw new Error('no record');
  // TXT arrives as one or more quoted strings; other types are already "priority target".
  return type === 'TXT' ? found.map((d) => [...d.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join('')) : found;
};
let direct = null;
if (nsArg) { direct = new Resolver({ timeout: 5000, tries: 2 }); direct.setServers((await lookup(nsArg, { all: true, family: 4 })).map((x) => x.address)); }

const mx = (r) => r.map((x) => `${x.priority} ${x.exchange}`);
const txt = (r) => r.map((x) => x.join(''));
const srv = (r) => r.map((x) => `${x.priority} ${x.weight} ${x.port} ${x.name}`);
const same = (r) => r;
const expected = [
  ['MX', D, mx, ['0 seashorehousing-co-uk.mail.protection.outlook.com']],
  ['TXT', D, txt, ['v=spf1 include:secureserver.net -all', 'NETORGFT11802508.onmicrosoft.com']],
  ['CNAME', `autodiscover.${D}`, same, ['autodiscover.outlook.com']],
  ['CNAME', `email.${D}`, same, ['email.secureserver.net']],
  ['CNAME', `msoid.${D}`, same, ['clientconfig.microsoftonline-p.net']],
  ['CNAME', `lyncdiscover.${D}`, same, ['webdir.online.lync.com']],
  ['CNAME', `sip.${D}`, same, ['sipdir.online.lync.com']],
  ['SRV', `_sip._tls.${D}`, srv, ['100 1 443 sipdir.online.lync.com']],
  ['SRV', `_sipfederationtls._tcp.${D}`, srv, ['100 1 5061 sipfed.online.lync.com']],
  ['TXT', `_lovable-email.${D}`, txt, ['lovable_email_verify=19c4e9fc8fdfb4981558a31803226a51496afdcaa71cf5d9f7aa0999704ea27a']],
  ['TXT', `_dmarc.${D}`, txt, ['v=DMARC1; p=none; pct=100; rua=mailto:dmarcreports@lovable.dev']],
];
// Answered by Lovable's own nameservers, so only visible through public DNS.
if (!nsArg) expected.push(
  ['NS', `notify.${D}`, same, ['ns5.lovable.cloud', 'ns6.lovable.cloud']],
  ['MX', `notify.${D}`, mx, ['10 mxa.eu.mailgun.org', '10 mxb.eu.mailgun.org']],
);

if (!nsArg) console.log(`Nameservers: ${(await overHttps(D, 'NS').catch((e) => [e.message])).sort().join(', ')}\n`);
const clean = (s) => s.toLowerCase().replace(/\.$/, '');
await Promise.all(expected.map(async ([type, name, read, want]) => {
  try {
    const got = (direct ? read(await direct.resolve(name, type)) : await overHttps(name, type)).map(clean);
    const missing = want.filter((w) => !got.includes(clean(w)));
    // A second SPF or MX record breaks mail as surely as a missing one.
    const extra = type === 'MX' ? got.length > want.length : got.filter((g) => g.startsWith('v=spf1')).length > 1;
    report(!missing.length && !extra, `${type} ${name}`, missing.length ? `missing ${missing.join(' | ')}` : extra ? `unexpected extra: ${got.join(' | ')}` : '');
  } catch (e) { report(false, `${type} ${name}`, e.code ?? e.message); }
}));

if (args.includes('--site')) {
  console.log('');
  const get = (url, redirect = 'manual') => fetch(url, { redirect, signal: AbortSignal.timeout(20_000) });
  const page = async (path, test, label) => {
    try { const r = await get(`https://${D}${path}`); report(test(r, await r.text()), label, `HTTP ${r.status}`); }
    catch (e) { report(false, label, e.cause?.code ?? e.message); }
  };
  await page('/', (r, b) => r.status === 200 && b.includes('Sea Shore'), 'Home page over a valid certificate');
  await page('/', (r, b) => r.status === 200 && !b.includes('awaiting final checks'), 'No preview banner');
  await page('/', (r, b) => r.status === 200 && !/<meta[^>]+noindex/i.test(b), 'Home page can be indexed');
  await page('/find-housing/', (r) => r.status === 200, 'Inner page loads');
  await page('/no-such-page/', (r) => r.status === 404, 'Unknown page gives 404');
  await page('/robots.txt', (r, b) => /^Allow: \/$/m.test(b) && !/^Disallow: \/$/m.test(b), 'robots.txt allows crawling');
  await page('/sitemap.xml', (r, b) => b.includes(`https://${D}/areas/`), 'Sitemap lists the pages');
  await page('/contact/', (r, b) => r.status === 200 && !b.includes('/cdn-cgi/l/email-protection'), 'Email links are not rewritten by Cloudflare');
  for (const from of [`http://${D}/contact/?a=1`, `http://www.${D}/contact/?a=1`, `https://www.${D}/contact/?a=1`]) {
    try {
      const first = await get(from);
      const end = await get(from, 'follow');
      report([301, 308].includes(first.status) && end.url === `https://${D}/contact/?a=1`, `Redirect ${from}`, `HTTP ${first.status}, ends at ${end.url}`);
    } catch (e) { report(false, `Redirect ${from}`, e.cause?.code ?? e.message); }
  }
}

console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.');
process.exitCode = failed ? 1 : 0;
