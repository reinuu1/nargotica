/* ============ Nargotica — cinematic landing (GSAP + ScrollTrigger + Lenis) ============ */
(function () {
  gsap.registerPlugin(ScrollTrigger);

  const forceMotion = /[?&]motion=1/.test(location.search);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !forceMotion;

  /* ================= conținut dinamic (rulează mereu) ================= */

  /* burger / meniu mobil */
  const burger = document.getElementById('burger');
  burger.addEventListener('click', () => document.body.classList.toggle('menu-open'));
  document.querySelectorAll('.mm-link').forEach(a =>
    a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  /* marquee branduri + categorii */
  const brandNames = Object.values(DB.brands).map(b => b.name.replace(/\s*\(.*\)/, ''));
  const catNames = ['Fructat', 'Tropical', 'Desert', 'Fresh & Ice', 'Citric', 'Cremos',
    'Condimentat', 'Băuturi', 'Floral', 'Ceai & Cafea', 'Candy', 'Tobacco'];
  const marq = (names) => (names.map(n => `<span>${n}</span><i>◆</i>`).join('')).repeat(2);
  document.getElementById('marqueeBrands').innerHTML = marq(brandNames.slice(0, 15));
  document.getElementById('marqueeCats').innerHTML = marq(catNames);

  /* carusel arome */
  const PICKS = ['ds-blueberry-blast', 'bonche-vanilla', 'mh-rocketman', 'ds-supernova',
    'umbra-pinkman-136', 'nash-para-31', 'sap-italian-tiramisu', 'ds-raiden', 'bb-ekzo-mango',
    'deus-champagne', 'sebb-raspberry-rafaello', 'el-mulled-wine', 'banger-peach-maracuja',
    'sarma-baikal'];
  const fcHtml = PICKS.map(id => {
    const f = DB.flavors.find(x => x.id === id);
    if (!f) return '';
    const b = DB.brands[f.b];
    const price = Math.min(...f.v.map(v => v[1]));
    return `<a class="fc-card" href="catalog.html#/aroma/${f.id}">
      <span class="fc-tile" style="background:linear-gradient(150deg,${b.color},#12100a)">
        ${f.n.charAt(0)}<img src="images/${f.id}.jpg" alt="" loading="lazy" onerror="this.remove()">
      </span>
      <span class="fc-body">
        <span class="fc-name">${f.n}</span>
        <span class="fc-brand">${b.name}</span>
        <span class="fc-price">de la ${price} lei</span>
      </span>
    </a>`;
  }).join('');
  document.getElementById('flavorTrack').innerHTML = fcHtml + fcHtml;

  /* jurnal — noutăți */
  const NEWS = [
    { tag: 'Nou în catalog', date: 'August 2026', h: '367 de arome, toate degustate', p: 'Catalogul complet e live: fiecare aromă cu note, intensități și sfatul mixologului.' },
    { tag: 'Mixul lunii', date: 'August 2026', h: 'Limonadă roz cu busuioc', p: 'Darkside Raiden + zmeură Heven + Lemon Shock. Rețeta completă în secțiunea Mixuri.' },
    { tag: 'Ghid', date: 'Sfat de master', h: 'Regula 60 / 30 / 10', p: 'Baza dulce, fructul secundar și accentul. Proporția care nu dă greș niciodată în creuzet.' },
    { tag: 'Comunitate', date: 'Funcție nouă', h: 'Notează și lasă impresii', p: 'Fiecare aromă și fiecare mix pot fi notate cu stele și impresii, direct pe pagina lor.' },
    { tag: 'Dark leaf', date: 'Școala fumului', h: 'De ce mușcă frunza dark?', p: 'Nicotina din frunza maturată cere porții mici și căldură blândă. Ghidul complet, în catalog.' },
    { tag: 'Curiozitate', date: 'Da, există', h: 'Bonche Salami — l-am descris', p: 'Cea mai controversată aromă din industrie are pagină la noi. Umami în creuzet, serios.' },
  ];
  const jrHtml = NEWS.map(n => `<article class="jr-card">
      <span class="jr-meta"><span class="jr-tag">${n.tag}</span><span class="jr-date">${n.date}</span></span>
      <h3>${n.h}</h3><p>${n.p}</p>
    </article>`).join('');
  document.getElementById('newsTrack').innerHTML = jrHtml + jrHtml;

  if (window.NARGO_bindMagnetic) NARGO_bindMagnetic(document);

  /* ================= marquee-uri infinite cu drag ================= */
  function dragMarquee(track, speed) {
    const wrap = track.parentElement;
    wrap.classList.add('drag-wrap');
    track.querySelectorAll('img, a').forEach(el => { el.draggable = false; });

    let half = 0;
    const measure = () => { half = track.scrollWidth / 2; };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    track.querySelectorAll('img').forEach(img => img.addEventListener('load', measure));

    let offset = 0, dragging = false, lastX = 0, lastT = 0, vel = 0, moved = 0;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let hover = false;
    if (canHover) {
      wrap.addEventListener('mouseenter', () => { hover = true; });
      wrap.addEventListener('mouseleave', () => { hover = false; });
    }

    const MAX_VEL = 2600;   /* px/s — limită contra evenimentelor coalesced */

    wrap.addEventListener('pointerdown', e => {
      dragging = true; moved = 0; vel = 0;
      lastX = e.clientX; lastT = performance.now();
      wrap.classList.add('dragging');
      try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* capture opțional */ }
    });
    wrap.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      offset += dx;
      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      lastT = now;
      const inst = Math.max(-MAX_VEL, Math.min(MAX_VEL, (dx / dt) * 1000));
      vel = vel * 0.75 + inst * 0.25;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove('dragging');
    };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('lostpointercapture', endDrag);
    /* un drag nu trebuie să declanșeze click pe card */
    wrap.addEventListener('click', e => {
      if (moved > 8) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* un pas de animație; separat de rAF ca să fie testabil și robust */
    function step(dtMs) {
      const dt = Math.min(64, dtMs) / 1000;
      if (!dragging) {
        if (Math.abs(vel) > 15) {
          offset += vel * dt;                    /* inerție după eliberare */
          vel *= Math.pow(0.0025, dt);           /* frânare exponențială */
        } else {
          vel = 0;
          if (!hover && !reduced) offset += speed * dt;   /* auto-scroll */
        }
      }
      if (half > 0) {
        const o = ((offset % half) + half) % half;        /* 0..half */
        track.style.transform = `translate3d(${o - half}px,0,0)`;
      }
    }

    let prev = performance.now();
    (function frame(now) {
      step(now - prev);
      prev = now;
      requestAnimationFrame(frame);
    })(prev);

    return { step, measure, track };
  }

  window.NARGO_MARQUEES = [
    dragMarquee(document.getElementById('marqueeBrands'), -42),
    dragMarquee(document.getElementById('marqueeCats'), 34),
    dragMarquee(document.getElementById('flavorTrack'), -48),
    dragMarquee(document.getElementById('newsTrack'), 38)
  ];
  if (reduced) {
    document.body.classList.add('no-motion');
    document.getElementById('glow').style.opacity = .8;
    return;
  }

  /* ---------- Lenis smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.35, smoothWheel: true, easing: t => 1 - Math.pow(1 - t, 3) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('[data-scroll]').forEach(a => {
    a.addEventListener('click', e => {
      const target = a.getAttribute('href');
      if (target && target.startsWith('#')) {
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4) });
      }
    });
  });

  /* ---------- nav ---------- */
  ScrollTrigger.create({
    start: 60, onUpdate: st => {
      document.getElementById('lnav').classList.toggle('scrolled', st.scroll() > 60);
    }
  });

  /* ---------- hero intro ---------- */
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .fromTo('#heroImg', { scale: 1.34, filter: 'brightness(.25) saturate(1.05)' },
      { scale: 1.18, filter: 'brightness(.62) saturate(1.05)', duration: 2.2, ease: 'power2.out' })
    .fromTo('[data-intro]', { y: 46, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.3, stagger: 0.12 }, '-=1.5');

  /* hero parallax out */
  gsap.to('#heroImg', {
    yPercent: 16, scale: 1.28, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-content', {
    yPercent: -18, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: '75% top', scrub: true }
  });

  /* ---------- ritual: pinned HMD sequence ---------- */
  const ritual = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#ritualStage', start: 'top top', end: '+=320%',
      pin: true, scrub: 0.6, anticipatePin: 1
    }
  });

  gsap.set('#hmd', { yPercent: -420, opacity: 0 });

  ritual
    /* phase 1 — the leaf */
    .fromTo('.step-1', { opacity: 0, y: 40, visibility: 'visible' }, { opacity: 1, y: 0, duration: .5 }, 0)
    .to('.step-1', { opacity: 0, y: -40, duration: .5 }, 2.1)
    /* HMD descends slowly */
    .to('#hmd', { opacity: 1, duration: .3 }, .7)
    .to('#hmd', { yPercent: 0, duration: 2.6, ease: 'power1.inOut' }, .7)
    /* phase 2 — the heat */
    .fromTo('.step-2', { opacity: 0, y: 40, visibility: 'visible' }, { opacity: 1, y: 0, duration: .5 }, 2.8)
    .to('#glow', { opacity: .95, duration: 1.2 }, 3.3)
    .to('#hmd', { filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.75)) drop-shadow(0 0 26px rgba(232,132,44,.35))', duration: 1.2 }, 3.3)
    .to('.step-2', { opacity: 0, y: -40, duration: .5 }, 4.6)
    /* phase 3 — the smoke */
    .fromTo('.step-3', { opacity: 0, y: 40, visibility: 'visible' }, { opacity: 1, y: 0, duration: .5 }, 5.1)
    .fromTo('.p1', { yPercent: 30, opacity: 0, scale: .6 }, { yPercent: -160, opacity: .75, scale: 1.5, duration: 2.6, ease: 'power1.out' }, 4.9)
    .fromTo('.p2', { yPercent: 30, opacity: 0, scale: .5 }, { yPercent: -220, opacity: .6, scale: 1.8, duration: 2.6, ease: 'power1.out' }, 5.2)
    .fromTo('.p3', { yPercent: 20, opacity: 0, scale: .7 }, { yPercent: -190, opacity: .5, scale: 1.6, duration: 2.4, ease: 'power1.out' }, 5.5)
    .to({}, { duration: .6 }); /* breathing room at the end */

  /* kicker fades once sequence starts */
  gsap.to('#ritualKicker', {
    opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#ritualStage', start: 'top top', end: '+=40%', scrub: true }
  });

  /* ---------- expand: image expansion on scroll ---------- */
  const isMobile = window.matchMedia('(max-width: 860px)').matches;
  const startClip = isMobile ? 'inset(18% 12% 18% 12% round 10px)' : 'inset(24% 30% 24% 30% round 10px)';
  gsap.timeline({
    scrollTrigger: {
      trigger: '.expand-pin', start: 'top top', end: '+=160%',
      pin: true, scrub: 0.6, anticipatePin: 1
    }
  })
    .fromTo('#expandFrame', { clipPath: startClip }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 2, ease: 'power1.inOut' })
    .to('#expandCaption', { opacity: 1, y: -10, duration: .8 }, 1.4);

  /* ---------- generic reveals ---------- */
  gsap.utils.toArray('[data-reveal]').forEach(el => {
    gsap.fromTo(el, { y: 56, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  /* ---------- parallax images ---------- */
  gsap.utils.toArray('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.speed || -10);
    gsap.fromTo(el, { yPercent: -speed / 2 }, {
      yPercent: speed / 2, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- counters ---------- */
  gsap.utils.toArray('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.fromTo(el, { innerText: 0 }, {
        innerText: target, duration: 2.2, ease: 'power2.out',
        snap: { innerText: 1 },
        onUpdate() { el.innerText = Math.round(parseFloat(el.innerText)); }
      })
    });
  });
})();
