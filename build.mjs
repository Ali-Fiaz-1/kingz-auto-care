/* Kingz Auto Care: service page generator.
 *
 *   node build.mjs
 *
 * Reads   data/site.json, data/services.json, templates/service.html, templates/services-index.html, templates/partials/*
 * Writes  services/<slug>/index.html   (one page per service)
 *         services/index.html          (overview of all services)
 *         sitemap.xml
 *         assets/js/services-data.js   (small data file used by the symptom checker, vehicle chooser and booking form)
 *         assets/img/services/<slug>/*.svg  (only for photo slots that have no .webp yet; see "PHOTO SLOTS" in the output)
 *
 * To add a service: add one entry to data/services.json (copy an existing one), drop its photos into
 * assets/img/services/<slug>/ (hero.webp, g1.webp ... g4.webp), then run `node build.mjs`.
 *
 * The existing hand-made inner pages (about, contact, book ...) are built separately by `node tools/build.js`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* ------------------------------------------------------------------------------------------------
 * LAUNCH SWITCH.  While the site is a preview, every page tells Google to stay away (noindex, nofollow)
 * and sitemap.xml is written empty. When the client approves the site:
 *   1. set NOINDEX to false below (or run:  NOINDEX=false node build.mjs),
 *   2. set SITE_URL to the final domain,
 *   3. remove the noindex line from index.html and the pages built by tools/build.js,
 *   4. rebuild and upload.
 * ---------------------------------------------------------------------------------------------- */
const NOINDEX = process.env.NOINDEX ? process.env.NOINDEX !== 'false' : true;
const SITE_URL = (process.env.SITE_URL || 'https://cheerful-dodgerblue-elk-27.hostingersite.com').replace(/\/$/, '');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const write = (rel, data) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const site = JSON.parse(read('data', 'site.json'));
const services = JSON.parse(read('data', 'services.json'));
const B = site.business;
const slugs = Object.keys(services);

/* ---------- tiny template engine:  {{x}} escaped, {{{x}}} raw, {{>partial}} ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const partials = { header: read('templates', 'partials', 'header.html'), footer: read('templates', 'partials', 'footer.html') };
const render = (tpl, vars) => {
  const v = { ...B, ...vars };
  const sub = (t) => t
    .replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, n) => sub(partials[n]))
    .replace(/\{\{\{\s*(\w+)\s*\}\}\}/g, (_, k) => { if (!(k in v)) throw new Error('Template needs {{{' + k + '}}}'); return v[k]; })
    .replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => { if (!(k in v)) throw new Error('Template needs {{' + k + '}}'); return esc(v[k]); });
  return sub(tpl);
};

/* ---------- images ---------- */
const webpSize = file => {
  const b = fs.readFileSync(file);
  const t = b.toString('ascii', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return null;
};
const missingSet = new Set();
const placeholderSvg = (label, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14233f"/><stop offset="1" stop-color="#0b0c0f"/></linearGradient>
<pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><path d="M0 0H60" stroke="#ffffff" stroke-opacity=".05"/></pattern></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#p)"/>
<rect x="${w / 2 - 70}" y="${h / 2 - 70}" width="140" height="140" fill="none" stroke="#ffd21a" stroke-width="6"/>
<path d="M${w / 2 - 30} ${h / 2}H${w / 2 + 30}M${w / 2} ${h / 2 - 30}V${h / 2 + 30}" stroke="#ffd21a" stroke-width="6"/>
<text x="${w / 2}" y="${h / 2 + 120}" text-anchor="middle" font-family="monospace" font-size="${Math.round(w / 40)}" fill="#ffffff" fill-opacity=".7" letter-spacing="3">PHOTO NEEDED · ${label}</text></svg>`;
const image = (slug, slot, w, h) => {
  const dir = `assets/img/services/${slug}`;
  const webp = path.join(ROOT, dir, slot + '.webp');
  if (fs.existsSync(webp)) {
    const [iw, ih] = webpSize(webp) || [w, h];
    return { src: `/${dir}/${slot}.webp`, w: iw, h: ih };
  }
  missingSet.add(`${slug}/${slot}`);
  write(`${dir}/${slot}.svg`, placeholderSvg(`${slug}/${slot}`.toUpperCase(), w, h));
  return { src: `/${dir}/${slot}.svg`, w, h };
};

/* ---------- fragments ---------- */
const t12 = s => { const [h, m] = s.split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hoursRows = B.hours.flatMap(g => g.days.map(d => `<tr data-day="${DAYS.indexOf(d)}"><th>${d}</th><td>${g.label}</td></tr>`))
  .sort((a, b) => ((+a.match(/data-day="(\d)"/)[1] + 6) % 7) - ((+b.match(/data-day="(\d)"/)[1] + 6) % 7)).join('');
const makeOptions = site.makes.map(m => `<option value="${esc(m.name)}" data-group="${m.group}">${esc(m.name)}</option>`).join('');
const navServices = slugs.map(s => `<a href="/services/${s}/">${esc(services[s].short)}</a>`).join('');
const footerServices = slugs.map(s => `<a href="/services/${s}/">${esc(services[s].short)}</a>`).join('');
const num = i => String(i + 1).padStart(2, '0');
const ldJson = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const icons = {
  brake: '<circle cx="12" cy="12" r="5.5"/><path d="M12 9v3.5M12 15v.01"/><path d="M5 7.5a8.5 8.5 0 0 0 0 9M19 7.5a8.5 8.5 0 0 1 0 9"/>',
  abs: '<circle cx="12" cy="12" r="5.5"/><path d="M5 7.5a8.5 8.5 0 0 0 0 9M19 7.5a8.5 8.5 0 0 1 0 9"/><text x="12" y="14.2" text-anchor="middle" font-size="5.2" font-family="sans-serif" font-weight="700" fill="currentColor" stroke="none">ABS</text>',
  engine: '<path d="M4 9h3l1-2h6l1 2h2v3h2v4h-2v2H9l-2-2H4zM2 11v5"/>',
  oil: '<path d="M3 14h11l3-3 3 1-2 5H5zM7 11V8h5v3M2 12l1 2"/><path d="M21.5 15c1 2 1 2.6 0 3.4"/>',
  temp: '<path d="M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM14 7h3M14 10h3"/><path d="M3 20c1.5-1 2.5 1 4 0s2.5 1 4 0 2.5 1 4 0"/>',
  battery: '<path d="M3 8h18v10H3zM6 8V6h3v2M15 8V6h3v2M7 13h4M15 11v4M13 13h4"/>',
  tpms: '<path d="M5 17V9a7 7 0 0 1 14 0v8l-2 2H7zM12 7v5M12 14.5v.01"/>'
};

function build(slug, i) {
  const s = services[slug];
  const hero = image(slug, 'hero', 1600, 900);
  const gal = s.gallery.map((g, k) => ({ ...g, ...image(slug, 'g' + (k + 1), 1200, 800) }));
  const url = `${SITE_URL}/services/${slug}/`;
  const vn = s.vehicleNotes;

  const warningLightsBlock = s.warningLights?.length ? `
    <div class="wl" id="lights" data-reveal>
      <div class="wl-head"><span class="mono">Dashboard lights</span><h3>What is that light telling you?</h3></div>
      <div class="wl-cluster" role="group" aria-label="Dashboard warning lights">
        ${s.warningLights.map(id => { const l = site.warningLights[id]; return `<button type="button" class="wl-btn ${l.color}" data-meaning="${esc(l.meaning)}" data-name="${esc(l.name)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg><span class="mono">${esc(l.name)}</span></button>`; }).join('')}
      </div>
      <p class="wl-out" role="status" aria-live="polite">Tap a light to see what it can mean. This is general guidance, so call us if you are unsure. Red lights usually mean stop and call.</p>
    </div>` : '';

  const vars = {
    ...s, slug, canonical: url, heroSrc: hero.src, heroW: hero.w, heroH: hero.h, heroAlt: s.hero.alt, ogImage: SITE_URL + hero.src.replace(/\.svg$/, '.svg'),
    robotsMeta: NOINDEX ? '<!-- PREVIEW: keeps this page out of Google. Flip NOINDEX in build.mjs when the client approves the site. -->\n<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">',
    navServicesCurrent: ' class="on" aria-current="page"',
    dockBook: `?service=${slug}`,
    vehicleIntro: vn.intro,
    vehicleNotesText: s.intro,
    factItems: s.facts.map(f => `<div><dt class="mono">${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join(''),
    makeOptions, hoursRows, footerServices, navServices, warningLightsBlock,
    whatWeDoItems: s.whatWeDo.map(x => `<li>${esc(x)}</li>`).join(''),
    signItems: s.signs.map((x, k) => `<article class="sign" data-reveal><span class="mono">${num(k)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></article>`).join(''),
    processItems: s.process.map((x, k) => `<li class="bay" data-reveal><em class="mono">Bay ${num(k)}</em><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join(''),
    galleryItems: gal.map((g, k) => `<figure class="gal-i" data-reveal><button type="button" class="gal-btn" data-lb="${k}" data-full="${g.src}" data-alt="${esc(g.alt)}" data-cap="${esc(g.caption)}" aria-label="Open photo: ${esc(g.caption)}"><img src="${g.src}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></button><figcaption class="mono">${esc(g.caption)}</figcaption></figure>`).join(''),
    faqItems: s.faqs.map((f, k) => `<details data-reveal${k === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join(''),
    relatedItems: s.related.map(r => { const o = services[r]; const im = image(r, 'hero', 1600, 900); return `<a class="rel-card" href="/services/${r}/" data-reveal data-tilt><img src="${im.src}" alt="" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"><span class="rel-b"><b>${esc(o.short)}</b><span>${esc(o.tagline)}</span><i class="mono">View service →</i></span></a>`; }).join(''),
    ctaHeadline: s.cta.headline, ctaText: s.cta.text,
    grouponButton: s.grouponCta ? `<a class="btn btn-line-d btn-xl" href="${B.groupon}" target="_blank" rel="noopener" data-track="groupon">Groupon deals</a>` : '',
    jsonLd: [
      ldJson({
        '@context': 'https://schema.org', '@type': 'AutoRepair', '@id': SITE_URL + '/#business', name: B.name, url: SITE_URL + '/', telephone: B.tel, email: B.email,
        image: SITE_URL + '/assets/img/shop-exterior.webp', hasMap: B.map, priceRange: 'Call for a quote',
        address: { '@type': 'PostalAddress', streetAddress: B.street, addressLocality: B.city, addressRegion: B.region, postalCode: B.zip, addressCountry: 'US' },
        geo: { '@type': 'GeoCoordinates', latitude: 32.8325512, longitude: -96.6574017 },
        openingHoursSpecification: B.hours.map(g => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: g.days, opens: g.open, closes: g.close })),
        aggregateRating: { '@type': 'AggregateRating', ratingValue: B.rating, reviewCount: B.reviews, bestRating: '5' },
        sameAs: [B.facebook, B.groupon]
      }),
      ldJson({ '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.metaDescription, url, serviceType: s.name, areaServed: { '@type': 'City', name: 'Mesquite, TX' }, provider: { '@id': SITE_URL + '/#business' } }),
      ldJson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }),
      ldJson({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: 'Services', item: SITE_URL + '/services/' },
        { '@type': 'ListItem', position: 3, name: s.short, item: url }] })
    ].join('\n')
  };
  write(`services/${slug}/index.html`, render(tplService, vars));
}

/* ---------- build everything ---------- */
const tplService = read('templates', 'service.html');
const tplIndex = read('templates', 'services-index.html');

for (const [i, slug] of slugs.entries()) {
  const s = services[slug];
  if (s.metaTitle.length >= 60) console.warn(`! ${slug}: meta title is ${s.metaTitle.length} chars (keep under 60)`);
  if (s.metaDescription.length >= 155) console.warn(`! ${slug}: meta description is ${s.metaDescription.length} chars (keep under 155)`);
  s.related.forEach(r => { if (!services[r]) throw new Error(`${slug}: related service "${r}" does not exist`); });
  build(slug, i);
}

/* overview page */
const cards = slugs.map((slug, i) => {
  const s = services[slug]; const im = image(slug, 'hero', 1600, 900);
  return `<article class="scard" data-reveal data-tilt>
  <a class="scard-img" href="/services/${slug}/" tabindex="-1" aria-hidden="true"><img src="${im.src}" alt="" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"><span class="num mono">${num(i)}</span></a>
  <div class="scard-b"><h2><a href="/services/${slug}/">${esc(s.name)}</a></h2><p>${esc(s.tagline)}</p>
  <div class="actions"><a class="btn btn-yellow" href="/services/${slug}/" data-track="service-open">See details <span class="arrow">→</span></a><a class="btn btn-line" href="/book.html?service=${slug}" data-track="book-card">Book this</a></div></div>
</article>`;
}).join('');
const first = image(slugs[0], 'hero', 1600, 900);
write('services/index.html', render(tplIndex, {
  metaTitle: 'Auto Repair Services in Mesquite, TX | Kingz',
  metaDescription: 'Engine and transmission rebuilds, German and performance work, oil changes, tires, brakes, alignment and more in Mesquite, TX.',
  canonical: SITE_URL + '/services/', ogImage: SITE_URL + first.src,
  robotsMeta: NOINDEX ? '<!-- PREVIEW: keeps this page out of Google. Flip NOINDEX in build.mjs when the client approves the site. -->\n<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">',
  navServicesCurrent: ' class="on" aria-current="page"', dockBook: '', footerServices, navServices, cards, count: slugs.length,
  jsonLd: ldJson({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' }, { '@type': 'ListItem', position: 2, name: 'Services', item: SITE_URL + '/services/' }] })
}));

/* shared data for the browser */
const data = {
  services: Object.fromEntries(slugs.map(s => [s, { name: services[s].name, short: services[s].short, bookValue: services[s].bookValue, tagline: services[s].tagline, url: `/services/${s}/`, vehicleNotes: services[s].vehicleNotes }])),
  symptoms: slugs.flatMap(s => (services[s].symptoms || []).map(x => ({ label: x.label, slug: s }))),
  makes: site.makes, makeNotes: site.makeNotes, hours: B.hours.map(g => ({ days: g.days.map(d => DAYS.indexOf(d)), open: g.open, close: g.close }))
};
write('assets/js/services-data.js', `/* Generated by build.mjs. Do not edit. */\nwindow.KINGZ = ${JSON.stringify(data)};\n`);

/* sitemap */
const pages = ['/', '/about.html', '/services/', ...slugs.map(s => `/services/${s}/`), '/book.html', '/contact.html'];
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n` + (NOINDEX
  ? `<!-- PREVIEW MODE: no URLs are listed while NOINDEX is true in build.mjs. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n`
  : `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`));

console.log(`Built ${slugs.length} service pages + services/index.html + sitemap.xml  (NOINDEX=${NOINDEX})`);
if (missingSet.size) console.log(`PHOTO SLOTS using a placeholder (${missingSet.size}):\n  ` + [...missingSet].sort().join('\n  '));
