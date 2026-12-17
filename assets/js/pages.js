/* Kingz Auto Care: behaviour for the inner pages. Plain JavaScript, no build step. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  document.documentElement.classList.add('js');

  /* loader */
  const loader = $('#loader');
  const hideLoader = () => loader && loader.classList.add('done');
  addEventListener('load', () => setTimeout(hideLoader, Math.max(650, 1650 - performance.now())));
  setTimeout(hideLoader, 2200);

  /* split headlines */
  $$('[data-split]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.textContent = '';
    words.forEach((word, i) => {
      const outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.style.setProperty('--i', i);
      inner.textContent = word;
      outer.appendChild(inner);
      el.append(outer, ' ');
    });
  });

  /* reveal + counters */
  const once = (els, fn, opts = { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }) => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      fn(e.target);
    }), opts);
    els.forEach(el => io.observe(el));
  };
  once($$('[data-reveal]:not([data-reveal="wipe"])'), el => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = `${(i % 4) * 90}ms`;
    el.classList.add('in');
    setTimeout(() => (el.style.transitionDelay = ''), 1200);
  });
  $$('[data-reveal="wipe"]').forEach(el => once([el.parentElement], () => el.classList.add('in')));
  once($$('[data-split]'), el => el.classList.add('in'));
  once($$('[data-count]'), el => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
    if (reduce) return;
    const t0 = performance.now();
    const step = t => {
      const p = clamp((t - t0) / 1600);
      el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 0.6 });

  /* ticker */
  const row = $('[data-marquee]');
  if (row) {
    row.innerHTML += row.innerHTML;
    if (!reduce) {
      let x = 0, boost = 0, last = scrollY;
      const half = () => row.scrollWidth / 2;
      const tick = () => {
        boost = Math.min(30, boost * 0.92 + Math.abs(scrollY - last) * 0.3);
        last = scrollY;
        x = (x + 1.2 + boost) % half();
        row.style.transform = `translateX(${-x}px)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* smooth scroll */
  let lenis = null;
  if (window.Lenis && !reduce && matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: 0.11 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = hash => {
    const target = $(hash);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* header, progress bar, dock, table of contents */
  const header = $('#header'), bar = $('#rpm'), dock = $('.dock');
  const toc = $$('.toc a');
  const tocTargets = toc.map(a => $(a.getAttribute('href')));
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > lastY + 4 && y > vh);
    bar.style.transform = `scaleX(${clamp(y / max)})`;
    dock.classList.toggle('show', y > vh * 0.6);
    lastY = y;
    if (toc.length) {
      let cur = 0;
      tocTargets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < vh * 0.4) cur = i; });
      toc.forEach((a, i) => a.classList.toggle('on', i === cur));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* garage menu */
  const menu = $('#menu'), menuBtn = $('#menuBtn');
  $$('.menu-bays a').forEach((a, i) => a.style.setProperty('--i', i));
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', open);
    document.body.classList.toggle('locked', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => $('#menuClose').focus(), 400);
    else menuBtn.focus({ preventScroll: true });
  };
  menuBtn.addEventListener('click', () => setMenu(true));
  $('#menuClose').addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const hash = a.getAttribute('href');
    e.preventDefault();               // "#" placeholders (social links) go nowhere on purpose
    if (hash.length < 2) return;
    if (menu.classList.contains('open')) setMenu(false);
    goTo(hash);
  }));

  /* tilt + spotlight (mouse only) */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateY(-3px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.section.dark, .section.steel').forEach(sec => {
      const s = document.createElement('i');
      s.className = 'spot';
      s.setAttribute('aria-hidden', 'true');
      sec.prepend(s);
      sec.addEventListener('pointermove', e => {
        const r = sec.getBoundingClientRect();
        s.style.setProperty('--mx', `${e.clientX - r.left}px`);
        s.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* forms: pre-fill the service from ?service=, then send to send.php without leaving the page */
  const form = $('#kform');
  if (form) {
    const want = new URLSearchParams(location.search).get('service');
    const sel = $('#serviceSelect');
    if (want && sel) {
      /* ?service= can be the exact option text or a service-page slug (map comes from assets/js/services-data.js) */
      const svc = window.KINGZ && window.KINGZ.services[want];
      const value = svc ? svc.bookValue : want;
      const opt = [...sel.options].find(o => o.value === value);
      if (opt) sel.value = value;
    }
    const day = form.elements.day;
    if (day) day.min = new Date().toISOString().slice(0, 10);

    const note = $('#formNote'), btnText = $('.btn-t', form);
    const stepEls = $$('.steps span', form), stepBar = $('.steps i', form);
    const setStep = n => {
      stepEls.forEach((s, i) => s.classList.toggle('on', i === n));
      if (stepBar) stepBar.style.width = `${(n + 1) / 3 * 100}%`;
    };
    const fields = $$('input[name], select, textarea', form);
    form.addEventListener('input', () => {
      const f = form.elements;
      setStep(f.name.value && f.phone.value ? (f.vehicle.value || f.message.value ? 2 : 1) : 0);
    });
    const say = (text, cls = '') => { note.textContent = text; note.className = `full form-note ${cls}`; };
    const phoneOk = v => v.replace(/\D/g, '').length >= 7;

    form.addEventListener('submit', async e => {
      e.preventDefault();
      fields.forEach(f => f.classList.remove('bad'));
      const f = form.elements;
      const bad = [];
      if (!f.name.value.trim()) bad.push(f.name);
      if (!phoneOk(f.phone.value)) bad.push(f.phone);
      if (f.email.value && !f.email.checkValidity()) bad.push(f.email);
      if (!f.consent.checked) bad.push(f.consent);
      if (bad.length) {
        bad.forEach(b => b.classList.add('bad'));
        bad[0].focus();
        say(!f.consent.checked && bad.length === 1 ? 'Please tick the box so we may reply to you.' : 'Please check the highlighted fields.', 'err');
        return;
      }
      form.classList.add('sending');
      btnText.textContent = 'Sending';
      say('Sending your request…');
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Could not send');
        location.href = 'thank-you.html';
      } catch (err) {
        form.classList.remove('sending');
        btnText.textContent = 'Send my request';
        say('Sorry, that did not send. Please call (469) 206-6834 or try again.', 'err');
      }
    });
  }

  /* open / closed in the shop's time zone */
  const HOURS = { 0: [11, 15], 1: [8, 22], 2: [8, 22], 3: [8, 22], 4: [8, 22], 5: [8, 22], 6: [8, 22] };
  const updateHours = () => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).map(p => [p.type, p.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    const now = +parts.hour + parts.minute / 60;
    const [from, to] = HOURS[day];
    const open = now >= from && now < to;
    const fmt = h => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`;
    const next = now < from ? from : HOURS[(day + 1) % 7][0];
    const text = open ? `Open · closes ${fmt(to)}` : `Closed · opens ${fmt(next)}`;
    const status = $('[data-status]'), sign = $('[data-open-sign]');
    status.className = `status ${open ? 'open' : 'closed'}`;
    $('span', status).textContent = text;
    if (sign) { sign.className = `open-sign ${open ? 'open' : 'closed'}`; $('b', sign).textContent = text; }
    $$('[data-day]').forEach(tr => tr.classList.toggle('today', +tr.dataset.day === day));
  };
  updateHours();
  setInterval(updateHours, 60000);
  $('#year').textContent = new Date().getFullYear();
})();
