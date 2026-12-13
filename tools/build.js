/* Builds the inner pages (services, about, contact, book, privacy, terms, thank-you, 404)
   so every page shares one header, menu and footer.  Run:  node tools/build.js
   index.html is hand-written and is not touched. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const PHONE = '(469) 206-6834', TEL = '+14692066834', EMAIL = 'Kingzauto5151@gmail.com';
const MAP = 'https://maps.app.goo.gl/cQn2KFv1tbhhZ8j57';
const ico = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>';

const SERVICES = [
  ['Engine repair or rebuild', 'Engine repair & rebuilds', 'Diagnosis, repair and full rebuilds when the engine needs more than a part.', 'studio-bmw5.webp', ['Knocking, ticking or loss of power', 'Overheating, oil leaks or smoke', 'Check-engine light diagnosis', 'Full engine rebuilds']],
  ['Transmission repair or rebuild', 'Transmission repair & rebuilds', 'Slipping, hard shifts or no gear at all. Repair or rebuild.', 'shop-lift.webp', ['Slipping or delayed gears', 'Hard or rough shifting', 'Fluid leaks and burnt smell', 'Full transmission rebuilds']],
  ['General auto repair', 'Complete auto repair', 'All makes and models, from warning lights to worn parts.', 'shop-exterior.webp', ['Warning light diagnosis', 'Belts, hoses and batteries', 'Starting and electrical faults', 'All makes and models']],
  ['German vehicle service', 'German vehicle service', 'BMW, Mercedes-Benz, Audi and more, worked on by people who know them.', 'studio-bmw7.webp', ['BMW, Mercedes-Benz and Audi', 'Scheduled maintenance', 'Fault diagnosis', 'Suspension and steering']],
  ['Performance work', 'Performance work', 'Upgrades and tuning-minded repairs for drivers who want more from their car.', 'studio-gle.webp', ['Performance parts fitting', 'Exhaust and intake work', 'Brake and suspension upgrades', 'Talk to us about your build']],
  ['Oil change', 'Quick oil change', 'In and out fast, with the right oil and filter for your engine.', 'shop-bays.webp', ['Right oil and filter for your car', 'Walk-ins welcome', 'Fluid top-up on request', 'Quick turnaround']],
  ['Wheel alignment', 'Wheel alignment', 'Stop the pull and the uneven tire wear.', 'studio-q7.webp', ['Car pulls to one side', 'Steering wheel off-centre', 'Uneven tire wear', 'Better handling and tire life']],
  ['Tires or tire repair', 'New & used tires, tire repair', 'Mounting, balancing, flat repair and replacement.', 'studio-es.webp', ['New and used tires', 'Mounting and balancing', 'Flat tire repair', 'Rotation on request']],
  ['Brakes or brake fluid flush', 'Brakes & brake fluid flush', 'Squealing, grinding or a soft pedal? Get it checked.', 'studio-a6.webp', ['Squeal, grind or vibration', 'Pads, rotors and calipers', 'Brake fluid flush', 'Soft or sinking pedal']],
  ['Coolant flush', 'Coolant flush', 'Fresh coolant keeps the engine from overheating.', 'studio-eclass.webp', ['Overheating or sweet smell', 'Heater not blowing warm', 'Fresh coolant to spec', 'Hose and radiator check']],
  ['Suspension or steering', 'Suspension & steering', 'Bouncy ride, clunks or loose steering.', 'studio-gls.webp', ['Clunks over bumps', 'Bouncy or nose-diving ride', 'Loose or wandering steering', 'Shocks, struts and arms']],
  ['Body work', 'Body work', 'Dents, scrapes and repairs that make it look right again.', 'studio-sclass.webp', ['Dents and scrapes', 'Panel repair', 'Touch-ups', 'Ask us about your damage']]
];
const serviceOptions = ['Not sure yet', ...SERVICES.map(s => s[0])];

const NAV = [['about.html', 'About'], ['services.html', 'Services'], ['index.html#process', 'Process'], ['index.html#reviews', 'Reviews'], ['book.html', 'Book'], ['contact.html', 'Contact']];

const head = (p) => `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<!-- MOCKUP: keeps this preview out of Google. Delete this line when the client approves the site. -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0b0c0f">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,700;0,800;1,800&family=Geist:wght@300..600&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="assets/css/style.css">
<link rel="stylesheet" href="assets/css/pages.css">
</head>
<body class="page-${p.slug}">
<div class="loader" id="loader" aria-hidden="true">
  <div class="loader-inner">
    <svg viewBox="0 0 200 120" class="loader-tach">
      <path d="M20 108A82 82 0 0 1 180 108" fill="none" stroke="#23262c" stroke-width="12"/>
      <path class="loader-arc" d="M20 108A82 82 0 0 1 180 108" fill="none" stroke="#ffd21a" stroke-width="12" pathLength="100"/>
      <path d="M156 50A82 82 0 0 1 180 108" fill="none" stroke="#e01b2f" stroke-width="12"/>
      <g class="loader-needle"><path d="M100 105L30 108L100 111Z" fill="#fff"/></g>
      <rect x="92" y="100" width="16" height="16" fill="#fff"/>
    </svg>
    <p class="mono">Starting engine</p>
  </div>
</div>
<a class="skip" href="#main">Skip to content</a>
<header class="header" id="header">
  <div class="topbar mono">
    <div class="wrap topbar-row">
      <a href="${MAP}" target="_blank" rel="noopener">5151 Gus Thomasson Rd, Mesquite, TX 75150</a>
      <span class="status" data-status><i></i><span>Mon–Sat 8 AM–10 PM · Sun 11 AM–3 PM</span></span>
    </div>
  </div>
  <div class="wrap">
    <div class="bar">
      <a class="logo" href="index.html" aria-label="Kingz Auto Care, home">
        <span class="logo-mark" aria-hidden="true"><img src="assets/img/logo.webp" alt="" width="132" height="132"></span>
        <span class="logo-text"><b>KINGZ</b><small>AUTO CARE</small></span>
      </a>
      <nav class="nav" aria-label="Main">
        ${NAV.map(([h, t]) => `<a href="${h}"${h === p.slug + '.html' ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('')}
      </nav>
      <a class="btn btn-yellow head-call" href="tel:${TEL}">${ico}<span class="head-call-num">${PHONE}</span></a>
      <button class="shift" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7V25M16 7V25M25 7V16M7 16H25" fill="none" stroke="currentColor" stroke-width="2"/><rect class="knob" x="3.5" y="3.5" width="7" height="7"/></svg>
        <span class="mono shift-label">Menu</span>
      </button>
    </div>
  </div>
  <i class="scroll-rpm" id="rpm" aria-hidden="true"></i>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" inert>
  <div class="menu-slats" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="menu-body wrap">
    <div class="menu-head"><span class="mono">Pick a bay</span><button type="button" class="menu-close mono" id="menuClose">Close ✕</button></div>
    <nav class="menu-bays">
      <a href="index.html"><em>Bay 01</em><b>Home</b></a>
      <a href="about.html"><em>Bay 02</em><b>About us</b></a>
      <a href="services.html"><em>Bay 03</em><b>Services</b></a>
      <a href="index.html#process"><em>Bay 04</em><b>Our process</b></a>
      <a href="index.html#reviews"><em>Bay 05</em><b>Reviews</b></a>
      <a href="book.html"><em>Bay 06</em><b>Book a visit</b></a>
      <a href="contact.html"><em>Bay 07</em><b>Contact &amp; hours</b></a>
      <a href="index.html#faq"><em>Bay 08</em><b>FAQs</b></a>
    </nav>
    <div class="menu-foot">
      <a class="btn btn-yellow" href="tel:${TEL}">Call ${PHONE}</a>
      <a class="btn btn-line" href="${MAP}" target="_blank" rel="noopener">Get directions</a>
    </div>
  </div>
</div>
<main id="main">
`;

const hero = (eyebrow, title, lead, extra = '') => `
<section class="phero" id="top">
  <div class="phero-bg" aria-hidden="true"><i class="glow g1"></i><i class="glow g2"></i><i class="grid"></i></div>
  <div class="wrap phero-in">
    <p class="pill mono"><i class="blink"></i>${eyebrow}</p>
    <h1 data-split>${title}</h1>
    <p class="lead" data-reveal>${lead}</p>
    ${extra}
  </div>
  <div class="phero-road" aria-hidden="true">
    <div class="phero-car"><img src="assets/img/cars/car-bmw7.webp" alt="" width="1400" height="412"><i class="hl"></i></div>
    <div class="phero-lane"></div>
  </div>
</section>`;

const crumbs = (cur) => `<nav class="crumbs mono" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><span aria-current="page">${cur}</span></nav>`;

const cta = (h = 'Hear a noise? Bring it in.') => `
<section class="cta" id="cta">
  <div class="wrap">
    <h2 data-split>${h}</h2>
    <p data-reveal>Walk-ins welcome, 7 days a week.</p>
    <div class="actions center" data-reveal>
      <a class="btn btn-dark btn-xl" href="tel:${TEL}">Call now</a>
      <a class="btn btn-light btn-xl" href="book.html">Book a visit <span class="arrow">→</span></a>
    </div>
  </div>
  <div class="cta-road" aria-hidden="true"><div class="cta-drive"><img src="assets/img/cars/car-q7.webp" alt="" width="1400" height="494"></div></div>
</section>`;

/* Social links other than Facebook are "#" placeholders until the client gives the real addresses. */
const SOCIAL = `<div class="social" aria-label="Social media">
  <a href="https://www.facebook.com/kingzautocare" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8Z"/></svg></a>
  <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><circle cx="12" cy="12" r="3.8"/><path d="M16.8 7.2h.01"/></svg></a>
  <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12"/><path d="M10 9.5v5l4.5-2.5Z"/></svg></a>
  <a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.4 2 4 4.5 4.2"/></svg></a>
  <a href="#" aria-label="X (Twitter)"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
  <a href="#" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4A8 8 0 1 1 8 18.8L4 20Z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-.8-.4-1.6-1.2-2-2l.8-1-1-2L9 9Z"/></svg></a>
</div>`;

const foot = `
</main>
<footer class="footer">
  <div class="wrap foot-grid">
    <div>
      <a class="logo" href="index.html"><span class="logo-mark" aria-hidden="true"><img src="assets/img/logo.webp" alt="" width="132" height="132"></span><span class="logo-text"><b>KINGZ</b><small>AUTO CARE</small></span></a>
      <p>Auto repair shop in Mesquite, Texas. All makes and models.</p>
      ${SOCIAL}
    </div>
    <div><h4>Explore</h4><a href="about.html">About us</a><a href="services.html">Services</a><a href="index.html#process">Our process</a><a href="index.html#reviews">Reviews</a><a href="index.html#faq">FAQs</a></div>
    <div><h4>Get in touch</h4><a href="book.html">Book a visit</a><a href="contact.html">Contact &amp; hours</a><a href="tel:${TEL}">${PHONE}</a><a href="mailto:${EMAIL}">Email us</a></div>
    <div><h4>Visit</h4><p>5151 Gus Thomasson Rd<br>Mesquite, TX 75150</p><a href="https://www.facebook.com/kingzautocare" target="_blank" rel="noopener">Facebook</a><a href="https://www.groupon.com/deals/kingz-auto-care-1" target="_blank" rel="noopener">Groupon deals</a></div>
  </div>
  <div class="wrap foot-base mono"><span>© <span id="year">2026</span> Kingz Auto Care</span><span class="legal"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></span><a href="#top">Back to top ↑</a></div>
</footer>
<div class="dock"><a href="tel:${TEL}" class="dock-call">Call now</a><a href="book.html">Book a visit</a></div>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js" defer></script>
<script src="assets/js/pages.js" defer></script>
</body>
</html>
`;

const hoursBox = `
<div class="hours" data-reveal>
  <div class="open-sign" data-open-sign><span class="mono">Right now</span><b>See hours below</b></div>
  <table><caption class="sr">Opening hours, Central Time</caption><tbody>
    ${[['Monday', 1], ['Tuesday', 2], ['Wednesday', 3], ['Thursday', 4], ['Friday', 5], ['Saturday', 6]].map(([n, d]) => `<tr data-day="${d}"><th>${n}</th><td>8 AM – 10 PM</td></tr>`).join('')}
    <tr data-day="0"><th>Sunday</th><td>11 AM – 3 PM</td></tr>
  </tbody></table>
  <address>5151 Gus Thomasson Rd<br>Mesquite, TX 75150<br><a href="tel:${TEL}">${PHONE}</a><br><a href="mailto:${EMAIL}">${EMAIL}</a></address>
</div>`;

const opt = (sel) => serviceOptions.map(o => `<option${o === sel ? ' selected' : ''}>${o}</option>`).join('');

/* One form used on the contact and book pages. Posts to send.php; pages.js upgrades it to a live, animated send. */
const form = (kind) => `
<form class="form kform" id="kform" action="send.php" method="post" novalidate data-kind="${kind}">
  <input type="hidden" name="kind" value="${kind}">
  <p class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></p>
  <div class="steps mono" aria-hidden="true"><span class="on">1 · You</span><span>2 · Your car</span><span>3 · Send</span><i></i></div>
  <label><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
  <label><span>Phone number</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></label>
  <label class="full"><span>Email (optional)</span><input name="email" type="email" autocomplete="email" maxlength="120"></label>
  <label><span>Vehicle (year, make, model)</span><input name="vehicle" maxlength="80"></label>
  <label><span>Service</span><select name="service" id="serviceSelect">${opt('Not sure yet')}</select></label>
  ${kind === 'book' ? `<label><span>Preferred day</span><input name="day" type="date"></label>
  <label><span>Preferred time</span><select name="time"><option>Any time</option><option>Morning (8 AM – 12 PM)</option><option>Afternoon (12 – 5 PM)</option><option>Evening (5 – 10 PM)</option></select></label>` : ''}
  <label class="full"><span>${kind === 'book' ? 'Anything we should know?' : 'What is happening?'}</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
  <label class="check full"><input type="checkbox" name="consent" required><span>I agree that Kingz Auto Care may use these details to reply to my request. See the <a href="privacy.html">privacy policy</a>.</span></label>
  <div class="full actions">
    <button class="btn btn-yellow btn-xl" type="submit"><span class="btn-t">Send my request</span> <span class="arrow">→</span></button>
    <a class="btn btn-line btn-xl" href="tel:${TEL}">${ico}Or call ${PHONE}</a>
  </div>
  <p class="full form-note" id="formNote" role="status" aria-live="polite">We reply during opening hours. For anything urgent, please call.</p>
</form>`;

const pages = {};

/* ---------- SERVICES ---------- */
pages.services = {
  title: 'Services | Kingz Auto Care, Mesquite TX',
  desc: 'Engine and transmission rebuilds, German and performance work, oil changes, tires, alignment, brakes, coolant, suspension and body work in Mesquite, TX.',
  body: () => hero('What we fix', 'Every service, one roof, one phone number', 'From a quick oil change to a full engine or transmission rebuild. Pick a service to book it, or call and describe the problem.',
    `<div class="actions" data-reveal><a class="btn btn-yellow btn-xl" href="book.html">Book a visit <span class="arrow">→</span></a><a class="btn btn-line btn-xl" href="tel:${TEL}">${ico}${PHONE}</a></div>`) + `
<div class="ticker" aria-hidden="true"><div class="ticker-row" data-marquee>${['Engine rebuilds', 'Transmissions', 'German engineering', 'Performance parts', 'Oil change', 'Alignment', 'New & used tires', 'Brakes', 'Coolant flush', 'Suspension', 'Body work'].map(s => `<span>${s.replace('&', '&amp;')}</span>`).join('')}</div><div class="tread"></div></div>
<section class="section dark">
  <div class="wrap">
    ${crumbs('Services')}
    <div class="rule mono"><span class="label">Our services</span><span>12 services</span></div>
    <div class="svc-list">
      ${SERVICES.map(([val, name, blurb, img, bullets], i) => `
      <article class="svc-row${i % 2 ? ' flip' : ''}" id="s${i + 1}" data-reveal>
        <figure class="svc-photo" data-tilt><img src="assets/img/${img.startsWith('shop') ? '' : 'cars/'}${img}" alt="" width="720" height="480" loading="lazy"><span class="num mono">${String(i + 1).padStart(2, '0')}</span><i class="scan"></i></figure>
        <div class="svc-info">
          <h2>${name.replace('&', '&amp;')}</h2>
          <p class="lead">${blurb}</p>
          <ul class="ticks ticks-d">${bullets.map(b => `<li>${b}</li>`).join('')}</ul>
          <div class="actions"><a class="btn btn-yellow" href="book.html?service=${encodeURIComponent(val)}">Book this <span class="arrow">→</span></a><a class="btn btn-line" href="contact.html?service=${encodeURIComponent(val)}">Ask a question</a></div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>
<section class="section light notes">
  <div class="wrap">
    <div class="rule mono"><span class="label">Good to know</span><span>Before you visit</span></div>
    <div class="notes-grid">
      <div data-reveal><h3>Not sure what it needs?</h3><p>Call and describe the noise, light or shake. We will tell you which service fits, then explain what it needs before any work starts.</p></div>
      <div data-reveal><h3>All makes and models</h3><p>Domestic, Asian and European vehicles, with a particular interest in German and performance cars.</p></div>
      <div data-reveal><h3>Walk-ins welcome</h3><p>You do not need an appointment. Booking a visit just lets us plan for you.</p></div>
    </div>
  </div>
</section>` + cta('Ready when you are.')
};

/* ---------- ABOUT ---------- */
pages.about = {
  title: 'About | Kingz Auto Care, Mesquite TX',
  desc: 'Kingz Auto Care is a full-service repair shop at 5151 Gus Thomasson Rd in Mesquite, Texas. All makes and models, walk-ins welcome.',
  body: () => hero('About us', 'A neighborhood shop that explains before it fixes', 'Kingz Auto Care is a full-service repair shop at 5151 Gus Thomasson Rd in Mesquite, serving drivers from across the Dallas area.') + `
<section class="section light">
  <div class="wrap">
    ${crumbs('About')}
    <div class="rule mono"><span class="label">Who we are</span><span>01 — The shop</span></div>
    <div class="split-grid">
      <div>
        <h2 data-split>One roof. Every repair.</h2>
        <p class="lead" data-reveal>We work on all makes and models, from a quick oil change to a complete engine or transmission rebuild.</p>
        <p data-reveal>Drive in, tell us what the car is doing, and we explain what it needs before the work starts. Google reviewers mention fast service, fair prices and clear explanations.</p>
        <ul class="ticks" data-reveal><li>All makes and models</li><li>German vehicles</li><li>Performance work</li><li>Open 7 days a week</li></ul>
        <div class="actions" data-reveal><a class="btn btn-dark" href="services.html">See our services <span class="arrow">→</span></a><a class="btn btn-line-d" href="contact.html">Visit the shop</a></div>
      </div>
      <figure class="frame" data-reveal="wipe"><img src="assets/img/shop-bays.webp" alt="The service bays at Kingz Auto Care" width="1200" height="900" loading="lazy"><figcaption class="mono">5151 Gus Thomasson Rd</figcaption></figure>
    </div>
    <div class="gauges">
      <div class="gauge"><b><span data-count="4.8" data-decimals="1">4.8</span></b><span class="mono">Google rating</span></div>
      <div class="gauge"><b><span data-count="788">788</span></b><span class="mono">Google reviews</span></div>
      <div class="gauge"><b><span data-count="14">14</span><small>hrs</small></b><span class="mono">Open Mon–Sat</span></div>
      <div class="gauge"><b><span data-count="7">7</span><small>days</small></b><span class="mono">Every week</span></div>
    </div>
  </div>
</section>
<section class="section dark">
  <div class="wrap">
    <div class="rule mono"><span class="label">How we work</span><span>02 — Our promises</span></div>
    <h2 data-split>What you can expect</h2>
    <div class="values">
      ${[['01', 'We explain first', 'You hear what the car needs, in plain words, before work begins.'], ['02', 'One roof', 'Engine, transmission, tires, brakes, alignment and more without being sent elsewhere.'], ['03', 'Open late', 'Mon–Sat until 10 PM and Sunday 11 AM–3 PM, so repairs fit around your day.'], ['04', 'Every make', 'Domestic, Asian and European, with a soft spot for German and performance cars.']].map(([n, h, t]) => `<div class="value" data-reveal data-tilt><span class="mono">${n}</span><h3>${h}</h3><p>${t}</p></div>`).join('')}
    </div>
  </div>
</section>
<section class="section steel">
  <div class="wrap">
    <div class="rule mono"><span class="label">Take a look</span><span>03 — Inside the shop</span></div>
    <div class="shots">
      <figure data-reveal data-tilt><img src="assets/img/shop-lift.webp" alt="A vehicle on a lift in the service bay" loading="lazy" width="1200" height="900"></figure>
      <figure data-reveal data-tilt><img src="assets/img/shop-lobby.webp" alt="The customer waiting area" loading="lazy" width="1200" height="900"></figure>
      <figure data-reveal data-tilt><img src="assets/img/shop-exterior.webp" alt="The front of the shop" loading="lazy" width="1200" height="900"></figure>
    </div>
  </div>
</section>` + cta('Come and meet the shop.')
};

/* ---------- CONTACT ---------- */
pages.contact = {
  title: 'Contact | Kingz Auto Care, Mesquite TX',
  desc: 'Call, email or visit Kingz Auto Care at 5151 Gus Thomasson Rd, Mesquite, TX. Open Mon–Sat 8 AM–10 PM and Sunday 11 AM–3 PM.',
  body: () => hero('Contact us', 'Tell us what your car is doing', 'Call, message us, or just drive in. Walk-ins are welcome every day.') + `
<section class="section dark">
  <div class="wrap">
    ${crumbs('Contact')}
    <div class="ways">
      <a class="way" href="tel:${TEL}" data-reveal data-tilt><span class="mono">Call</span><b>${PHONE}</b><i class="arrow">→</i></a>
      <a class="way" href="mailto:${EMAIL}" data-reveal data-tilt><span class="mono">Email</span><b>${EMAIL}</b><i class="arrow">→</i></a>
      <a class="way" href="${MAP}" target="_blank" rel="noopener" data-reveal data-tilt><span class="mono">Visit</span><b>5151 Gus Thomasson Rd, Mesquite</b><i class="arrow">→</i></a>
    </div>
    <div class="follow" data-reveal><span class="mono">Follow us</span>${SOCIAL}</div>
    <div class="rule mono"><span class="label">Send a message</span><span>We reply in opening hours</span></div>
    <div class="contact-grid">${form('contact').replace('class="form kform"', 'class="form kform" data-reveal')}${hoursBox}</div>
  </div>
  <div class="map" data-reveal="fade"><iframe title="Map to Kingz Auto Care" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3352.4795931841313!2d-96.6574017!3d32.8325512!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x864ea77fef3ae5a1%3A0x3ee00e52c8a2bb79!2sKINGZ%20AUTO%20CARE!5e0!3m2!1sen!2s!4v1796659949120!5m2!1sen!2s" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
</section>`
};

/* ---------- BOOK ---------- */
pages.book = {
  title: 'Book a Visit | Kingz Auto Care, Mesquite TX',
  desc: 'Request a visit at Kingz Auto Care in Mesquite, TX. Tell us your car, the service and a day that suits you.',
  body: () => hero('Book a visit', 'Pick a service. Pick a day. We will confirm.', 'Walk-ins are always welcome. A booking request just helps us plan for you. We confirm by phone or email.') + `
<section class="section dark">
  <div class="wrap">
    ${crumbs('Book a visit')}
    <div class="rule mono"><span class="label">Booking request</span><span>Takes about a minute</span></div>
    <div class="contact-grid">${form('book').replace('class="form kform"', 'class="form kform" data-reveal')}
      <aside class="side" data-reveal>
        <h3>What happens next</h3>
        <ol class="next">
          <li><b>1</b><span>We read your request during opening hours.</span></li>
          <li><b>2</b><span>We call or email to confirm a time.</span></li>
          <li><b>3</b><span>You bring the car. We explain what it needs before any work starts.</span></li>
        </ol>
        <p>Prefer to talk? <a href="tel:${TEL}">${PHONE}</a></p>
      </aside>
    </div>
  </div>
</section>`
};

/* ---------- LEGAL ---------- */
const legal = (slug, title, kicker, intro, sections) => ({
  title: `${title} | Kingz Auto Care`,
  desc: `${title} for the Kingz Auto Care website.`,
  body: () => hero(kicker, title, intro) + `
<section class="section light legal">
  <div class="wrap legal-grid">
    <nav class="toc" aria-label="On this page"><span class="mono">On this page</span>${sections.map(([h], i) => `<a href="#l${i + 1}">${h}</a>`).join('')}</nav>
    <div class="legal-body">
      <p class="draft mono" data-reveal>Draft for review · updated December 2026 · to be checked by the business owner before launch</p>
      ${sections.map(([h, t], i) => `<section id="l${i + 1}" data-reveal><h2>${h}</h2>${t}</section>`).join('')}
    </div>
  </div>
</section>`
});

pages.privacy = legal('privacy', 'Privacy Policy', 'Your information', 'What we collect when you use this website, why, and the choices you have.', [
  ['Who we are', `<p>This website is run by Kingz Auto Care, an auto repair shop at 5151 Gus Thomasson Rd, Mesquite, TX 75150. You can reach us on <a href="tel:${TEL}">${PHONE}</a> or at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`],
  ['What we collect', `<p>Only what you choose to send us through the contact or booking forms: your name, phone number, email address (optional), vehicle details, the service you are asking about, a preferred day and time, and any message you write.</p><p>The site does not ask for payment details, and you should never type them into a form here.</p>`],
  ['How we use it', `<p>We use your details to reply to your request, confirm a visit and, if you become a customer, to carry out the work you ask for. We do not use them for anything unrelated.</p>`],
  ['Who sees it', `<p>Your request is emailed to the shop. We do not sell your details. They may be handled by the companies that host this website and carry its email, only as needed to deliver your message.</p>`],
  ['Cookies and analytics', `<p>This website does not set advertising cookies. It loads fonts from Google Fonts and a scrolling script from unpkg, so those services may see your IP address when a page loads. The embedded map is provided by Google and is subject to Google's own privacy policy.</p>`],
  ['How long we keep it', `<p>We keep enquiries only as long as needed to deal with them and for ordinary business records, then delete them.</p>`],
  ['Your choices', `<p>You can ask us what we hold about you, ask us to correct or delete it, or ask us to stop contacting you, by calling or emailing us at the details above.</p>`],
  ['Children', `<p>This website is meant for adults who own or look after a vehicle. It is not aimed at children.</p>`],
  ['Changes', `<p>If we change this policy we will update the date at the top of this page.</p>`]
]);
pages.terms = legal('terms', 'Terms of Use', 'The small print', 'The ground rules for using this website.', [
  ['Using this site', `<p>This website gives information about Kingz Auto Care and lets you send us an enquiry or a booking request. By using it you agree to these terms.</p>`],
  ['Information only', `<p>Descriptions of services are general. A repair is only agreed when we have looked at your vehicle, explained what it needs and you have given the go-ahead. Nothing on this site is a quote, an offer or a guarantee of a price, time or result.</p>`],
  ['Booking requests', `<p>A booking request is not a confirmed appointment until we confirm it with you by phone or email. Walk-ins are welcome without a booking.</p>`],
  ['Opening hours', `<p>Hours shown are those we published at the time of writing. Please call if you need to be sure, especially on public holidays.</p>`],
  ['Pictures', `<p>Some pictures on this site show example vehicles for illustration and are not cars Kingz Auto Care has worked on.</p>`],
  ['Links to other sites', `<p>We link to Google Maps, Facebook and Groupon. We do not control those sites and are not responsible for them.</p>`],
  ['Contact', `<p>Questions about these terms? Call <a href="tel:${TEL}">${PHONE}</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`]
]);

/* ---------- THANK YOU ---------- */
pages['thank-you'] = {
  title: 'Thank you | Kingz Auto Care',
  desc: 'Your request has been sent to Kingz Auto Care.',
  body: () => `
<section class="section dark center-page">
  <div class="wrap">
    <div class="tick-anim" aria-hidden="true"><svg viewBox="0 0 120 120"><rect x="6" y="6" width="108" height="108" fill="none" stroke="#ffd21a" stroke-width="5" class="sq"/><path d="M34 62L52 80L88 40" fill="none" stroke="#ffd21a" stroke-width="9" class="ck"/></svg></div>
    <h1 data-split>Request received</h1>
    <p class="lead" data-reveal>Thank you. We will reply during opening hours by phone or email. If it is urgent, please call us.</p>
    <div class="actions center" data-reveal><a class="btn btn-yellow btn-xl" href="tel:${TEL}">${ico}${PHONE}</a><a class="btn btn-line btn-xl" href="index.html">Back to home <span class="arrow">→</span></a></div>
  </div>
</section>`
};

/* ---------- 404 ---------- */
pages['404'] = {
  title: 'Page not found | Kingz Auto Care',
  desc: 'That page could not be found.',
  body: () => `
<section class="section dark center-page">
  <div class="wrap">
    <p class="big404" aria-hidden="true"><span>4</span><span class="wheel"><i></i></span><span>4</span></p>
    <h1 data-split>Wrong turn</h1>
    <p class="lead" data-reveal>We could not find that page. Let us get you back on the road.</p>
    <div class="actions center" data-reveal><a class="btn btn-yellow btn-xl" href="index.html">Home</a><a class="btn btn-line btn-xl" href="services.html">Our services <span class="arrow">→</span></a><a class="btn btn-line btn-xl" href="tel:${TEL}">${ico}${PHONE}</a></div>
  </div>
</section>`
};

for (const [slug, p] of Object.entries(pages)) {
  const html = head({ ...p, slug }) + p.body() + foot;
  fs.writeFileSync(path.join(root, slug + '.html'), html);
  console.log('wrote', slug + '.html', html.length);
}
