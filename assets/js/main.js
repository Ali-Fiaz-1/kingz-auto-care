/* Kingz Auto Care — plain JavaScript, no build step. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NS = 'http://www.w3.org/2000/svg';
  document.documentElement.classList.add('js');

  /* ---------- The cars: side-view photos, 1400px wide.
     wheels = [x, y, rim radius] rear then front; ground = bottom of each tyre; head / tail = lamp positions. */
  const CARS = {
    bmw7:   { name: 'BMW 7 Series',     h: 412, wheels: [[235, 305, 71], [1077, 313, 77]], ground: [395, 410], head: [1250, 212], tail: [48, 162] },
    bmw5:   { name: 'BMW 5 Series',     h: 437, wheels: [[240, 325, 76], [1088, 335, 81]], ground: [421, 436], head: [1250, 224], tail: [56, 165] },
    sclass: { name: 'Mercedes S-Class', h: 412, wheels: [[247, 310, 71], [1087, 315, 76]], ground: [398, 410], head: [1236, 209], tail: [58, 168] },
    a8:     { name: 'Audi A8',          h: 402, wheels: [[240, 296, 71], [1044, 305, 76]], ground: [387, 400], head: [1222, 206], tail: [48, 163] },
    q7:     { name: 'Audi Q7',          h: 494, wheels: [[215, 372, 74], [1012, 382, 82]], ground: [478, 492], head: [1194, 230], tail: [44, 183] },
    gle:    { name: 'Mercedes GLE',     h: 527, wheels: [[194, 405, 83], [1009, 412, 84]], ground: [510, 524], head: [1194, 268], tail: [52, 207] },
    rx:     { name: 'Lexus RX',         h: 496, wheels: [[214, 368, 78], [983, 383, 80]],  ground: [476, 494], head: [1194, 218], tail: [52, 169] }
  };
  const W = 1400;
  const src = key => `assets/img/cars/car-${key}.webp`;
  const preload = key => { const i = new Image(); i.src = src(key); return i.decode().catch(() => {}); };

  const carHTML = key => {
    const c = CARS[key];
    const pct = (v, of) => `${(v / of * 100).toFixed(3)}%`;
    const at = ([x, y]) => `left:${pct(x, W)};top:${pct(y, c.h)}`;
    const wheels = c.wheels.map(([x, y, r]) => {
      const d = r * 2;
      return `<span class="pcar-wheel" style="left:${pct(x - r, W)};top:${pct(y - r, c.h)};width:${pct(d, W)}">
        <img src="${src(key)}" alt="" style="width:${pct(W, d)};left:${pct(r - x, d)};top:${pct(r - y, d)}"></span>`;
    }).join('');
    return `<div class="pcar" style="aspect-ratio:${W}/${c.h}">
      <div class="pcar-shadow"></div>
      <div class="pcar-reflect"><img src="${src(key)}" alt=""></div>
      <div class="pool"></div>
      <div class="pcar-body">
        <img class="pcar-img" src="${src(key)}" alt="" width="${W}" height="${c.h}">
        ${wheels}
        <i class="beam" style="${at(c.head)}"></i>
        <i class="lamp lamp-head" style="${at(c.head)}"></i>
        <i class="lamp lamp-tail" style="${at(c.tail)}"></i>
        <i class="lamp lamp-brake" style="${at(c.tail)}"></i>
        <i class="lamp lamp-amber" style="${at([c.tail[0] + 14, c.tail[1] + 22])}"></i>
        <i class="lamp lamp-amber" style="${at([c.head[0] + 40, c.head[1] + 14])}"></i>
      </div>
    </div>`;
  };

  /* One shared clock for every drive */
  const tweens = new Set();
  const tween = (dur, update) => new Promise(done => tweens.add({ t0: performance.now(), dur, update, done }));
  const runTweens = t => {
    tweens.forEach(tw => {
      const p = clamp((t - tw.t0) / tw.dur);
      tw.update(p);
      if (p === 1) { tweens.delete(tw); tw.done(); }
    });
    requestAnimationFrame(runTweens);
  };
  requestAnimationFrame(runTweens);

  class Rig {
    constructor(el) { this.el = el; this.x = 0; this.key = null; }
    set(key) {
      if (key === this.key) return this;
      this.key = key;
      this.el.innerHTML = carHTML(key);
      this.wheels = $$('.pcar-wheel', this.el);
      this.body = $('.pcar-body', this.el);
      return this;
    }
    get width() { return this.el.offsetWidth; }
    /* move to x; the wheels turn by exactly the distance travelled */
    move(x, pitch = 0) {
      this.x = x;
      this.el.style.transform = `translate3d(${x}px,0,0)`;
      if (!this.key) return;
      this.body.style.transform = pitch ? `rotate(${pitch.toFixed(3)}deg)` : '';
      const c = CARS[this.key];
      this.wheels.forEach((w, i) => {
        const radius = (c.ground[i] - c.wheels[i][1]) / W * this.width;
        if (radius) w.style.transform = `rotate(${((x / radius) * 57.2958) % 360}deg)`;
      });
    }
    flag(name, on) { this.el.classList.toggle(name, on); }
    /* 'arrive' = ease off and brake, 'leave' = squat and accelerate */
    drive(to, dur, mode) {
      const from = this.x;
      if (reduce) { this.move(to); return Promise.resolve(); }
      this.flag('idling', false);
      return tween(dur, p => {
        let eased, pitch = 0;
        if (mode === 'arrive') {
          eased = 1 - Math.pow(1 - p, 3);
          if (p > 0.55 && p < 0.9) pitch = 0.75 * Math.sin((p - 0.55) / 0.35 * Math.PI);
          else if (p >= 0.9) pitch = -0.25 * Math.sin((p - 0.9) / 0.1 * Math.PI);
          this.flag('braking', p > 0.42 && p < 0.97);
          this.flag('fast', p < 0.4);
        } else {
          eased = p * p * p;
          pitch = -0.6 * Math.sin(Math.min(1, p * 1.6) * Math.PI);
          this.flag('fast', p > 0.55);
        }
        this.move(from + (to - from) * eased, p < 1 ? pitch : 0);
        if (p === 1) { this.flag('fast', false); this.flag('braking', false); }
      });
    }
  }

  /* run `fn` once when an element is about to come on screen */
  const whenNear = (el, fn, margin = '500px') => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin });
    io.observe(el);
  };
  const visibility = el => {
    const state = { on: false };
    new IntersectionObserver(([e]) => (state.on = e.isIntersecting)).observe(el);
    return state;
  };
  const press = (btn, on) => btn.setAttribute('aria-pressed', on);

  /* ---------- Split headlines ---------- */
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

  /* ---------- Gauges ---------- */
  $$('[data-gauge]').forEach(g => {
    $('.dial', g).innerHTML = `<svg viewBox="0 0 120 64" aria-hidden="true">
      <path d="M12 60A48 48 0 0 1 108 60" fill="none" stroke="rgba(11,12,15,.12)" stroke-width="10"/>
      <path class="val" d="M12 60A48 48 0 0 1 108 60" fill="none" stroke="#e01b2f" stroke-width="10" pathLength="100"/>
      <path class="ndl" d="M60 58L20 60L60 62Z" fill="#0b0c0f"/><rect x="55" y="55" width="10" height="9" fill="#0b0c0f"/></svg>`;
  });

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = el => {
    const end = parseFloat(el.dataset.count);
    const dec = +(el.dataset.decimals || 0);
    if (reduce) return;
    tween(1600, p => (el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec)));
  };
  const once = (els, fn, opts = { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      fn(e.target);
    }), opts);
    els.forEach(el => io.observe(el));
  };
  // A wipe element is fully clipped until revealed, so watch its parent instead.
  once($$('[data-reveal]:not([data-reveal="wipe"])'), el => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = `${(i % 4) * 90}ms`;
    el.classList.add('in');
    setTimeout(() => (el.style.transitionDelay = ''), 1200);
  });
  $$('[data-reveal="wipe"]').forEach(el => once([el.parentElement], () => el.classList.add('in')));
  once($$('[data-split]:not(.h1-main)'), el => el.classList.add('in'));
  once($$('[data-count]'), countUp, { threshold: 0.6 });
  once($$('[data-gauge]'), g => {
    const v = +g.dataset.gauge;
    $('.val', g).style.strokeDashoffset = 100 - v * 100;
    $('.ndl', g).style.transform = `rotate(${v * 180}deg)`;
  }, { threshold: 0.4 });

  /* ---------- Photos: drop any that are missing ---------- */
  $$('img[data-photo]').forEach(img => {
    const drop = () => {
      const fig = img.closest('figure');
      const gallery = img.closest('.gallery');
      if (gallery) { fig.remove(); if (!$('figure', gallery)) gallery.remove(); }
      else img.remove();
    };
    if (img.complete && !img.naturalWidth) return drop();
    img.addEventListener('error', drop);
    if (img.closest('.gallery')) img.loading = 'eager';
  });

  /* ---------- Hero: car after car drives in, parks, plays its lights, drives on ---------- */
  const hero = $('#hero'), stage = $('#heroStage'), heroName = $('#heroName'), heroSwitch = $('#heroLights');
  const heroRig = new Rig($('#heroCar'));
  const heroOrder = ['bmw7', 'q7', 'sclass', 'rx', 'a8', 'gle', 'bmw5'];
  let heroIndex = 0, heroState = 'off', heroTimers = [], manualLights = null;
  const heroSeen = visibility(stage);
  // park right in front of the black saloon that is already in the shop photo (58% across it), hiding it
  const photo = $('.stage-photo', stage);
  const parkX = () => {
    const sw = stage.offsetWidth, shown = Math.max(sw, stage.offsetHeight * 4 / 3);
    const offset = (sw - shown) * (parseFloat(getComputedStyle(photo).objectPosition) / 100);
    return clamp(offset + shown * 0.583 - heroRig.width / 2, 4, Math.max(4, sw - heroRig.width - 4));
  };
  const later = (ms, fn) => heroTimers.push(setTimeout(fn, ms));
  const heroLights = on => { const v = manualLights ?? on; heroRig.flag('lit', v); press(heroSwitch, v); };
  const chirp = rig => { rig.flag('chirp', false); void rig.el.offsetWidth; rig.flag('chirp', true); };

  async function heroArrive() {
    const key = heroOrder[heroIndex % heroOrder.length];
    heroState = 'arriving';
    await preload(key);
    heroRig.set(key).move(-heroRig.width * 1.5 - 40);
    heroName.textContent = CARS[key].name;
    heroLights(true);
    await heroRig.drive(parkX(), 2800, 'arrive');
    heroState = 'parked';
    heroRig.flag('idling', true);
    preload(heroOrder[(heroIndex + 1) % heroOrder.length]);
    if (reduce) return;
    later(1800, () => { heroRig.flag('idling', false); heroLights(false); });   // engine off, lights out
    later(2700, () => chirp(heroRig));                                          // lock: two amber blinks
    later(4300, () => { chirp(heroRig); heroLights(true); heroRig.flag('idling', true); });
    later(7000, heroLeave);
    onScroll();
  }
  async function heroLeave() {
    // wait while the visitor is elsewhere
    if (!heroSeen.on || scrollY > 20 || document.hidden) return later(1500, heroLeave);
    heroState = 'leaving';
    heroLights(true);
    await heroRig.drive(stage.offsetWidth + 80, 1700, 'leave');
    heroIndex++;
    heroArrive();
  }
  heroSwitch.addEventListener('click', () => {
    manualLights = heroSwitch.getAttribute('aria-pressed') !== 'true';
    heroLights(manualLights);
  });

  /* ---------- A night skyline for the traffic strip: random buildings with lit windows ---------- */
  const skyline = () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cv = document.createElement('canvas');
    cv.width = 1440; cv.height = 360;
    const g = cv.getContext('2d');
    const block = (x, w, h, fill, lit) => {
      g.fillStyle = fill;
      g.fillRect(x, 360 - h, w, h);
      for (let wy = 360 - h + 10; wy < 350; wy += 14) for (let wx = x + 7; wx < x + w - 9; wx += 12) {
        if (rnd() > lit) continue;
        g.fillStyle = rnd() > 0.28 ? `rgba(255,${196 + rnd() * 45 | 0},120,${0.25 + rnd() * 0.55})` : `rgba(170,205,255,${0.2 + rnd() * 0.45})`;
        g.fillRect(wx, wy, 5, 7);
      }
    };
    for (let x = 0; x < 1440;) { const w = Math.min(1440 - x, 50 + rnd() * 80 | 0); block(x, w, 120 + rnd() * 220, '#16213d', 0.14); x += w; }
    for (let x = 0; x < 1440;) { const w = Math.min(1440 - x, 60 + rnd() * 110 | 0); block(x, w, 55 + rnd() * 130, '#0b1122', 0.2); x += w + (rnd() * 18 | 0); }
    return cv.toDataURL('image/png');
  };
  whenNear($('#traffic'), () => ($('.city').style.backgroundImage = `url(${skyline()})`));

  /* ---------- Night traffic and closing road ---------- */
  const flows = [];
  const mix = ['sclass', 'rx', 'bmw5', 'q7', 'a8', 'gle', 'bmw7'];
  let mixIndex = 0;
  const nextKey = () => mix[mixIndex++ % mix.length];
  const makeFlow = (section, els, speedOf, onSpawn) => whenNear(section, () => {
    const seen = visibility(section);
    const cars = els.map(el => {
      const rig = new Rig(el).set(nextKey());
      rig.flag('lit', true);
      onSpawn?.(rig);
      const lane = els.filter(e => e.parentElement === el.parentElement);
      const place = lane.indexOf(el);
      const start = el.closest('.lane-near') ? 0.1 : 0.55;
      rig.move(innerWidth * start - place * (rig.width + innerWidth * 0.22));
      return { rig, speed: speedOf(el) };
    });
    flows.push({ seen, cars });
  });
  makeFlow($('#traffic'), $$('[data-traffic]'), el => +el.dataset.traffic);
  makeFlow($('#cta'), $$('[data-cta]'), () => 0.27);
  const stepFlows = dt => flows.forEach(({ seen, cars }) => {
    if (!seen.on) return;
    cars.forEach(({ rig, speed }) => {
      let x = rig.x + dt * speed * clamp(innerWidth / 1100, 0.55, 1.2);
      if (x > innerWidth + 40) {
        rig.set(nextKey());
        rig.flag('lit', true);
        // join the back of the queue so cars never overlap
        const siblings = cars.filter(c => c.rig !== rig && c.rig.el.parentElement === rig.el.parentElement);
        x = Math.min(-rig.width - 80, ...siblings.map(c => c.rig.x - rig.width - innerWidth * 0.18));
      }
      rig.move(x);
    });
  });

  /* ---------- Lift and process cars ---------- */
  const liftRig = new Rig($('#liftRig')), processRig = new Rig($('#processCar'));
  whenNear($('#why'), () => { liftRig.set('q7'); onScroll(); });
  whenNear($('#process'), () => { processRig.set('a8'); processRig.flag('lit', true); onScroll(); });

  /* ---------- Showroom ---------- */
  const showroom = $('#showroom'), showRig = new Rig($('#showCar'));
  const showSeen = visibility(showroom);
  const showState = { lights: true, hazard: false, brake: false };
  let showBusy = false, showWanted = 'bmw7', showTouched = 0, revUntil = 0;
  const centreX = () => (showroom.offsetWidth - showRig.width) / 2;
  const applyShow = () => {
    showRig.flag('lit', showState.lights);
    showRig.flag('hazard', showState.hazard);
    showRig.flag('braking', showState.brake);
    showroom.classList.toggle('dim', showState.lights);   // room darkens when the headlights are on
  };
  async function showCar(key) {
    showWanted = key;
    $$('[data-pick]').forEach(b => press(b, b.dataset.pick === key));
    if (showBusy) return;
    showBusy = true;
    while (showRig.key !== showWanted) {
      const target = showWanted;
      await preload(target);
      if (showRig.key) await showRig.drive(showroom.offsetWidth + 60, 900, 'leave');
      showRig.set(target).move(-showRig.width * 1.4);
      applyShow();
      await showRig.drive(centreX(), 1600, 'arrive');
      applyShow();
      showRig.flag('idling', true);
    }
    showBusy = false;
  }
  whenNear(showroom, () => showCar(showWanted), '-80px');
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => { showTouched = Date.now(); showCar(b.dataset.pick); }));
  [['#showLights', 'lights'], ['#showHazard', 'hazard'], ['#showBrake', 'brake']].forEach(([sel, key]) => {
    const btn = $(sel);
    btn.addEventListener('click', () => {
      showTouched = Date.now();
      showState[key] = !showState[key];
      press(btn, showState[key]);
      applyShow();
    });
  });
  $('#showRev').addEventListener('click', () => {
    showTouched = Date.now();
    revUntil = performance.now() + 1600;
    showRig.flag('idling', false);
    showRig.flag('revving', true);
    setTimeout(() => { showRig.flag('revving', false); showRig.flag('idling', true); }, 1600);
  });
  const picks = $$('[data-pick]').map(b => b.dataset.pick);
  if (!reduce) setInterval(() => {
    if (!showSeen.on || showBusy || !showRig.key || document.hidden || Date.now() - showTouched < 20000) return;
    showCar(picks[(picks.indexOf(showRig.key) + 1) % picks.length]);
  }, 7000);

  /* ---------- Tachometer ---------- */
  const ticks = $('#ticks');
  for (let i = 0; i <= 40; i++) {
    const a = (135 + i * 6.75) * Math.PI / 180;
    const major = i % 5 === 0;
    const line = document.createElementNS(NS, 'line');
    const r1 = major ? 140 : 152;
    line.setAttribute('x1', 200 + Math.cos(a) * r1); line.setAttribute('y1', 200 + Math.sin(a) * r1);
    line.setAttribute('x2', 200 + Math.cos(a) * 166); line.setAttribute('y2', 200 + Math.sin(a) * 166);
    line.setAttribute('stroke', i >= 32 ? '#e01b2f' : '#fff');
    line.setAttribute('stroke-width', major ? 4 : 1.5);
    ticks.appendChild(line);
    if (major) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 200 + Math.cos(a) * 112); t.setAttribute('y', 210 + Math.sin(a) * 112);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = i / 5;
      ticks.appendChild(t);
    }
  }
  const needle = $('#needle'), shiftLamps = $$('#shiftlights i');
  const tachSeen = visibility($('.perf'));
  let rpm = 0.1;

  /* ---------- Areas: a marker travels the selected route ---------- */
  const miniCar = $('#miniCar');
  const areaKeys = ['mesquite', 'garland', 'dallas', 'balch', 'sunnyvale'];
  let area = 'mesquite', areaT = 0, areaPinned = false, route;
  const areaSeen = visibility($('.radar'));
  const setArea = key => {
    area = key; areaT = 0;
    route = $(`[data-route="${key}"]`);
    $$('[data-area]').forEach(li => li.classList.toggle('is-on', li.dataset.area === key));
    $$('[data-route]').forEach(p => p.classList.toggle('on', p.dataset.route === key));
    $$('[data-town]').forEach(t => t.classList.toggle('on', t.dataset.town === key));
  };
  setArea('mesquite');
  $$('[data-area]').forEach(li => $('button', li).addEventListener('click', () => { areaPinned = true; setArea(li.dataset.area); }));
  const driveRoute = dt => {
    areaT += dt / 3200;
    if (areaT >= 1) {
      areaT = 0;
      if (!areaPinned) setArea(areaKeys[(areaKeys.indexOf(area) + 1) % areaKeys.length]);
    }
    const p = route.getPointAtLength(route.getTotalLength() * areaT);
    miniCar.setAttribute('transform', `translate(${p.x} ${p.y})`);
  };
  driveRoute(0);

  /* ---------- Marquee: speeds up while you scroll ---------- */
  const row = $('[data-marquee]');
  row.innerHTML += row.innerHTML;
  let mx = 0, boost = 0;

  /* ---------- Frame loop (only works on what is on screen) ---------- */
  let last = performance.now();
  const frame = t => {
    const dt = Math.min(50, t - last);
    last = t;
    boost *= 0.92;
    const half = row.scrollWidth / 2;
    mx = (mx + dt * (0.055 + boost * 0.004)) % half;
    if (scrollY < innerHeight * 2.5) row.style.transform = `translateX(${-mx}px)`;
    stepFlows(dt);
    if (tachSeen.on) {
      const revving = t < revUntil;
      const goal = revving ? 0.9 + Math.sin(t / 60) * 0.06 : 0.12 + Math.sin(t / 240) * 0.012;
      rpm += (goal - rpm) * (revving ? 0.1 : 0.06);
      needle.setAttribute('transform', `rotate(${135 + rpm * 270})`);
      shiftLamps.forEach((l, i) => l.classList.toggle('on', rpm > 0.2 + i * 0.085));
    }
    if (areaSeen.on) driveRoute(dt);
    requestAnimationFrame(frame);
  };
  if (!reduce) requestAnimationFrame(frame);

  /* ---------- Scroll-linked scenes ---------- */
  const header = $('#header'), bar = $('#rpm'), dock = $('.dock');
  const lift = $('#lift'), liftCar = $('#liftCar'), liftPct = $('#liftPct'), liftShadow = $('#liftShadow');
  const spots = $$('[data-spot]'), reasons = $$('[data-reason]'), reasonList = $('.reasons');
  const proc = $('#process'), stops = $('#stops'), stopItems = $$('li', stops);
  const lane = $('#lane'), procBar = $('#processBar');
  const navLinks = $$('.nav a');
  const navTargets = navLinks.map(a => { const h = a.getAttribute('href'); return h.startsWith('#') && h.length > 1 ? $(h) : null; });
  let lastY = scrollY, ticking = false, procStop;

  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    boost = Math.min(60, boost + Math.abs(y - lastY));
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > lastY + 4 && y > vh);
    bar.style.transform = `scaleX(${clamp(y / max)})`;
    dock.classList.toggle('show', y > vh * 0.6);
    lastY = y;

    // the parked hero car pulls away as you scroll, and backs up to its spot when you return
    if (heroState === 'parked' && y < hero.offsetHeight) {
      const p = clamp(y / (hero.offsetHeight * 0.7));
      heroRig.move(parkX() + p * p * (stage.offsetWidth - parkX() + 60), p > 0.02 && p < 0.8 ? -0.5 : 0);
      if (p > 0.02) heroLights(true);
    }

    // lift rises while the reasons scroll past (the lift stays pinned on screen)
    const rr = reasonList.getBoundingClientRect();
    if (liftRig.key && rr.bottom > -vh && rr.top < vh * 2) {
      const wide = innerWidth >= 960;
      const p = clamp((vh * (wide ? 0.75 : 0.95) - rr.top) / (rr.height * (wide ? 0.8 : 1.2)));
      const room = lift.offsetHeight - liftCar.offsetHeight - 66;
      liftCar.style.transform = `translate3d(0,${-p * Math.max(0, room)}px,0)`;
      liftShadow.style.transform = `scaleX(${1 - p * 0.3})`;
      liftShadow.style.opacity = 1 - p * 0.55;
      liftRig.flag('lit', p > 0.5);
      liftPct.textContent = `${Math.round(p * 100)}%`;
      let active = 0;
      reasons.forEach((li, i) => { if (li.getBoundingClientRect().top < vh * (wide ? 0.62 : 0.72)) active = i; });
      reasons.forEach((li, i) => li.classList.toggle('on', i === active));
      spots.forEach(s => s.classList.toggle('on', +s.dataset.spot === active));
    }

    // process: scroll position drives the car from stop to stop
    const pr = proc.getBoundingClientRect();
    if (pr.bottom > 0 && pr.top < vh) {
      const p = clamp(-pr.top / (pr.height - vh));
      const step = stopItems[0].offsetWidth;
      const dist = p * step * (stopItems.length - 1);
      // the road and wheels follow the scroll exactly; the cards snap so the text is never cut off
      const idx = Math.round(p * (stopItems.length - 1));
      stops.style.transform = `translateX(${-idx * step}px)`;
      lane.style.setProperty('--x', `${-((dist * 1.6) % 120)}px`);
      if (processRig.key) {
        const c = CARS[processRig.key];
        const base = -processRig.width / 2;
        processRig.el.style.transform = `translate3d(${base}px,0,0)`;
        processRig.wheels.forEach((w, i) => {
          const radius = (c.ground[i] - c.wheels[i][1]) / W * processRig.width;
          w.style.transform = `rotate(${(dist * 1.6 / radius * 57.2958) % 360}deg)`;
        });
        // brake lights flash as the car reaches each stop
        if (idx !== procStop && p > 0.02) {
          processRig.flag('braking', true);
          clearTimeout(processRig.brakeTimer);
          processRig.brakeTimer = setTimeout(() => processRig.flag('braking', false), 600);
        }
        procStop = idx;
      }
      procBar.style.transform = `scaleX(${p})`;
      stopItems.forEach((li, i) => li.classList.toggle('on', i === idx));
    }

    let current = -1;
    navTargets.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top < vh * 0.4) current = i; });
    navLinks.forEach((a, i) => a.classList.toggle('on', i === current));
  }
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => {
    if (heroState === 'parked') heroRig.move(parkX());
    if (showRig.key && !showBusy) showRig.move(centreX());
    queue();
  });
  onScroll();

  /* ---------- Start: loader out, first car in ---------- */
  const start = () => {
    $('#loader').classList.add('done');
    hero.classList.add('ready');
    $('.h1-main').classList.add('in');
    heroRig.el.style.transform = 'translate3d(-200vw,0,0)';
    setTimeout(heroArrive, reduce ? 0 : 450);
  };
  // never hold the loader for a slow picture
  Promise.all([Promise.race([preload(heroOrder[0]), wait(2500)]), wait(reduce ? 0 : 1650)]).then(start);

  /* ---------- Smooth scrolling (optional, desktop) ---------- */
  let lenis = null;
  if (window.Lenis && !reduce && matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: 0.11 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const goTo = hash => {
    const target = $(hash);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: hash === '#process' ? 0 : -70 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------- Garage menu ---------- */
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
    if (hash.length < 2) return;
    e.preventDefault();
    if (menu.classList.contains('open')) setMenu(false);
    goTo(hash);
  }));

  /* ---------- Service cards: pre-fill the form; on touch screens the middle card lights up ---------- */
  const select = $('#serviceSelect');
  $$('.svc').forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', card.dataset.href ? `Read about ${card.dataset.service}` : `Ask about ${card.dataset.service}`);
    const pick = () => { if (card.dataset.href) { location.href = card.dataset.href; return; } select.value = card.dataset.service; goTo('#contact'); };
    card.addEventListener('click', pick);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  if (matchMedia('(hover: none)').matches || innerWidth < 640) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)),
      { rootMargin: '-34% 0px -34% 0px' });
    $$('.svc').forEach(c => io.observe(c));
  }

  /* ---------- Contact form → text or email ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const body = [
      `Name: ${d.get('name')}`, `Phone: ${d.get('phone')}`,
      `Vehicle: ${d.get('vehicle') || '-'}`, `Service: ${d.get('service')}`,
      `Details: ${d.get('message') || '-'}`
    ].join('\n');
    const enc = encodeURIComponent(body);
    location.href = e.submitter && e.submitter.value === 'email'
      ? `mailto:Kingzauto5151@gmail.com?subject=${encodeURIComponent('Service request from the website')}&body=${enc}`
      : `sms:+14692066834?&body=${enc}`;
  });

  /* ---------- Open / closed, in the shop's own time zone ---------- */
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
    sign.className = `open-sign ${open ? 'open' : 'closed'}`;
    $('b', sign).textContent = text;
    $$('[data-day]').forEach(tr => tr.classList.toggle('today', +tr.dataset.day === day));
  };
  updateHours();
  setInterval(updateHours, 60000);
  $('#year').textContent = new Date().getFullYear();
})();
