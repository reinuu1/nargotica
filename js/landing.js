/* ============ Nargotica — cinematic landing (GSAP + ScrollTrigger + Lenis) ============ */
(function () {
  gsap.registerPlugin(ScrollTrigger);

  const forceMotion = /[?&]motion=1/.test(location.search);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !forceMotion;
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
