// SEO check against a running site: every URL in its sitemap must return 200
// with one canonical (= its own sitemap URL), vi/en/x-default alternates, one
// <h1>, the right <html lang>, a crawlable link to the other language, valid
// JSON-LD, no content hidden with opacity:0, and a unique title/description.
//
//   npm run build && npm start            # in one terminal
//   node scripts/check-seo.mjs http://localhost:3000
//
// Exits 1 if any page fails. Preview deployments are noindex on purpose, so
// pass --allow-noindex when checking one.
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const allowNoindex = process.argv.includes('--allow-noindex');

const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = all(sitemap, /<loc>([^<]+)<\/loc>/g);
if (urls.length === 0) throw new Error(`no <loc> in ${base}/sitemap.xml`);

const titles = new Set();
const descriptions = new Set();
let failed = 0;

for (const url of urls) {
  const path = new URL(url).pathname;
  const res = await fetch(base + path, { redirect: 'manual' });
  const html = await res.text();
  const errors = [];
  const expect = (ok, message) => ok || errors.push(message);
  const isEn = /^\/en(\/|$)/.test(path);

  expect(res.status === 200, `status ${res.status}`);
  const canonical = all(html, /<link rel="canonical" href="([^"]+)"/g);
  expect(
    canonical.length === 1 && canonical[0] === url,
    `canonical ${canonical}`
  );
  const alternates = all(html, /<link rel="alternate" hrefLang="([^"]+)"/g);
  expect(
    ['vi', 'en', 'x-default'].every((lang) => alternates.includes(lang)),
    `alternates ${alternates}`
  );
  expect((html.match(/<h1[\s>]/g) ?? []).length === 1, 'not exactly one <h1>');
  expect(html.includes(`<html lang="${isEn ? 'en' : 'vi'}"`), 'html lang');
  expect(
    new RegExp(`<a[^>]*hrefLang="${isEn ? 'vi' : 'en'}"`).test(html),
    'no crawlable link to the other language'
  );
  expect(!/opacity:\s*0[;"]/.test(html), 'content hidden with opacity:0');
  expect(
    allowNoindex || /name="robots" content="index, follow"/.test(html),
    'not index, follow'
  );
  for (const json of all(
    html,
    /<script type="application\/ld\+json">([^<]*)<\/script>/g
  )) {
    try {
      JSON.parse(json);
    } catch {
      errors.push('invalid JSON-LD');
    }
  }
  const title = all(html, /<title>([^<]*)<\/title>/g)[0];
  const description = all(
    html,
    /<meta name="description" content="([^"]*)"/g
  )[0];
  expect(title && !titles.has(title), `title missing or duplicate: ${title}`);
  expect(
    description && !descriptions.has(description),
    'description missing or duplicate'
  );
  titles.add(title);
  descriptions.add(description);

  if (errors.length) failed++;
  console.log(
    `${errors.length ? 'FAIL' : 'ok  '} ${path} ${errors.join('; ')}`
  );
}

console.log(`\n${urls.length - failed}/${urls.length} pages ok`);
process.exit(failed ? 1 : 0);
