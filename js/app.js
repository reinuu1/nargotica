/* ============ Nargotica SPA ============ */
(function () {
  const app = document.getElementById('app');
  const searchInput = document.getElementById('search');

  const CATS = {
    fructat: 'Fructat', tropical: 'Tropical', citric: 'Citric',
    desert: 'Desert & Patiserie', cremos: 'Cremos & Iaurt', fresh: 'Fresh & Ice',
    condimentat: 'Condimentat', bauturi: 'Băuturi & Cocktailuri', floral: 'Floral',
    'ceai-cafea': 'Ceai & Cafea', candy: 'Bomboane & Gumă', tobacco: 'Tobacco & Lemnos'
  };

  const state = { q: '', brand: '', cat: '', strength: '', sort: 'name' };

  /* ---------- helpers ---------- */
  const norm = s => (s || '').toLowerCase()
    .replace(/ă/g, 'a').replace(/â/g, 'a').replace(/î/g, 'i')
    .replace(/ș|ş/g, 's').replace(/ț|ţ/g, 't');

  const brandOf = f => DB.brands[f.b] || { name: f.b, color: '#555' };

  const minPrice = f => Math.min(...f.v.map(v => v[1]));

  const priceLabel = f => {
    if (f.v.length === 1) return `${f.v[0][1]} lei / ${f.v[0][0]}g`;
    return `de la ${minPrice(f)} lei`;
  };

  const esc = s => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* staggered reveal-on-scroll for freshly rendered cards */
  function revealCards() {
    const els = app.querySelectorAll('.fcard, .bcard, .mcard');
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (noMotion || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    let batch = 0;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const delay = (batch++ % 10) * 45;
        setTimeout(() => en.target.classList.add('in'), delay);
      });
      setTimeout(() => { batch = 0; }, 0);
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }

  function tileHtml(f, cls) {
    const b = brandOf(f);
    const initial = esc(f.n.trim().charAt(0).toUpperCase());
    return `<div class="tile ${cls || ''}" style="background:linear-gradient(140deg, ${b.color} 0%, #14111c 130%)">
      <span class="brand-tag">${esc(b.name)}</span>${initial}
      <img src="images/${f.id}.jpg" alt="" loading="lazy" onerror="this.remove()">
    </div>`;
  }

  function dots(n) {
    let h = '<span class="strength-dots" title="Tărie ' + n + '/5">';
    for (let i = 1; i <= 5; i++) h += `<span class="dot ${i <= n ? 'on' : ''}"></span>`;
    return h + '</span>';
  }

  function card(f) {
    const b = brandOf(f);
    return `<article class="fcard" onclick="location.hash='#/aroma/${f.id}'">
      ${tileHtml(f)}
      <div class="fcard-body">
        <div class="fcard-name">${esc(f.n)}</div>
        <div class="fcard-sub">${esc(f.t || b.name)}</div>
        <div class="fcard-notes">${f.no.slice(0, 3).map(esc).join(' · ')}</div>
        <div class="fcard-foot"><span class="price">${priceLabel(f)}</span><span class="foot-right">${window.NARGO_REV ? NARGO_REV.badge(f.id) : ''}${dots(f.s)}</span></div>
      </div>
    </article>`;
  }

  /* ---------- catalog ---------- */
  function filtered() {
    const q = norm(state.q);
    let list = DB.flavors.filter(f => {
      if (state.brand && f.b !== state.brand) return false;
      if (state.cat && !f.c.includes(state.cat)) return false;
      if (state.strength && f.s !== +state.strength) return false;
      if (q) {
        const hay = norm(f.n + ' ' + (f.t || '') + ' ' + f.no.join(' ') + ' ' + brandOf(f).name + ' ' + (f.ln || ''));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (state.sort === 'name') list.sort((a, b) => a.n.localeCompare(b.n));
    if (state.sort === 'price-asc') list.sort((a, b) => minPrice(a) - minPrice(b));
    if (state.sort === 'price-desc') list.sort((a, b) => minPrice(b) - minPrice(a));
    if (state.sort === 'strength') list.sort((a, b) => b.s - a.s);
    return list;
  }

  function renderCatalog() {
    const brands = Object.entries(DB.brands).sort((a, b) => a[1].name.localeCompare(b[1].name));
    const list = filtered();
    app.innerHTML = `
      <h1 class="page-title">Catalogul aromelor</h1>
      <p class="page-sub">${DB.flavors.length} arome de la ${brands.length} branduri, fiecare descrisă și degustată. Filtrează după gustul căutat sau caută direct aroma preferată.</p>
      <div class="filters">
        <select id="f-brand">
          <option value="">Toate brandurile</option>
          ${brands.map(([k, b]) => `<option value="${k}" ${state.brand === k ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
        </select>
        <select id="f-strength">
          <option value="">Orice tărie</option>
          ${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${state.strength == n ? 'selected' : ''}>Tărie ${n}/5</option>`).join('')}
        </select>
        <select id="f-sort">
          <option value="name" ${state.sort === 'name' ? 'selected' : ''}>Sortare: nume</option>
          <option value="price-asc" ${state.sort === 'price-asc' ? 'selected' : ''}>Preț crescător</option>
          <option value="price-desc" ${state.sort === 'price-desc' ? 'selected' : ''}>Preț descrescător</option>
          <option value="strength" ${state.sort === 'strength' ? 'selected' : ''}>Tărie</option>
        </select>
      </div>
      <div class="chips">
        ${Object.entries(CATS).map(([k, v]) =>
          `<span class="chip ${state.cat === k ? 'on' : ''}" data-cat="${k}">${v}</span>`).join('')}
      </div>
      <p class="result-count">${list.length} arome găsite</p>
      <div class="grid">${list.map(card).join('') || ''}</div>
      ${list.length ? '' : '<p class="empty">Nicio aromă nu se potrivește. Încearcă alt filtru sau altă căutare.</p>'}
    `;
    document.getElementById('f-brand').onchange = e => { state.brand = e.target.value; renderCatalog(); };
    document.getElementById('f-strength').onchange = e => { state.strength = e.target.value; renderCatalog(); };
    document.getElementById('f-sort').onchange = e => { state.sort = e.target.value; renderCatalog(); };
    app.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
      state.cat = state.cat === ch.dataset.cat ? '' : ch.dataset.cat;
      renderCatalog();
    });
    revealCards();
  }

  /* ---------- detail ---------- */
  function bar(label, val) {
    return `<div class="bar-row"><span class="lbl">${label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${val * 20}%"></div></div>
      <span class="bar-val">${val}/5</span></div>`;
  }

  function renderDetail(id) {
    const f = DB.flavors.find(x => x.id === id);
    if (!f) { app.innerHTML = '<p class="empty">Aroma nu a fost găsită.</p>'; return; }
    const b = brandOf(f);
    const related = DB.flavors
      .filter(x => x.id !== f.id && x.c.some(c => f.c.includes(c)))
      .map(x => ({ x, score: x.c.filter(c => f.c.includes(c)).length + (x.b === f.b ? 0.5 : 0) }))
      .sort((a, bb) => bb.score - a.score).slice(0, 8).map(r => r.x);
    const inMixes = DB.mixes.filter(m => m.items.some(i => i.id === f.id));

    app.innerHTML = `
      <a class="back-link" href="#/">← Înapoi la catalog</a>
      <div class="detail">
        <div>${tileHtml(f)}
          <div class="bars" style="margin-top:22px">
            ${bar('Tărie', f.s)}${bar('Dulceață', f.sw)}${bar('Prospețime', f.fr)}${bar('Intensitate aromă', f.ia || 4)}
          </div>
        </div>
        <div>
          <h1>${esc(f.n)}</h1>
          <p class="brand-line"><a href="#/brand/${f.b}">${esc(b.name)}</a>${f.ln ? ' · ' + esc(f.ln) : ''}${f.t ? ' · <em>' + esc(f.t) + '</em>' : ''}</p>
          <div class="cat-tags">${f.c.map(c => `<span class="cat-tag" onclick="NARGO.gotoCat('${c}')">${CATS[c] || c}</span>`).join('')}</div>
          <p class="desc">${esc(f.d)}</p>
          <div class="note-chips">${f.no.map(n => `<span class="note-chip">${esc(n)}</span>`).join('')}</div>
          <div class="variants">
            <table><tr><th>Gramaj</th><th>Preț</th><th>Preț / 10g</th></tr>
              ${f.v.map(v => `<tr><td>${v[0]}g</td><td><strong>${v[1]} lei</strong></td><td>${(v[1] / v[0] * 10).toFixed(1)} lei</td></tr>`).join('')}
            </table>
          </div>
          <div class="mix-box"><div class="mix-title">◆ Sfatul mixologului</div><p>${esc(f.m)}</p></div>
          ${inMixes.length ? `<div class="mix-box" style="border-left-color:var(--accent)">
            <div class="mix-title" style="color:var(--accent)">Apare în rețetele</div>
            <p>${inMixes.map(m => `<a href="#/mixuri">${esc(m.name)}</a>`).join(' · ')}</p></div>` : ''}
        </div>
      </div>
      ${window.NARGO_REV ? NARGO_REV.sectionHtml(f.id) : ''}
      <h2 class="section-title">Arome înrudite</h2>
      <div class="grid">${related.map(card).join('')}</div>
    `;
    if (window.NARGO_REV) NARGO_REV.bind(app, () => renderDetail(id));
    revealCards();
    window.scrollTo(0, 0);
  }

  /* ---------- brands ---------- */
  function renderBrands() {
    const brands = Object.entries(DB.brands).sort((a, b) => a[1].name.localeCompare(b[1].name));
    app.innerHTML = `
      <h1 class="page-title">Branduri</h1>
      <p class="page-sub">Fiecare producător are propriul stil: tăria frunzei, cât de „umed" e tutunul, cât de fidele sunt aromele. Alege brandul care ți se potrivește.</p>
      <div class="brand-grid">
        ${brands.map(([k, b]) => {
          const count = DB.flavors.filter(f => f.b === k).length;
          return `<article class="bcard" onclick="location.hash='#/brand/${k}'">
            <h3>${esc(b.name)}</h3>
            <div class="bmeta">${esc(b.origin)} · Frunză: ${esc(b.leaf)} · Tărie ${b.s}/5</div>
            <p>${esc(b.desc)}</p>
            <div class="bcount">${count} arome în catalog →</div>
          </article>`;
        }).join('')}
      </div>`;
    revealCards();
    window.scrollTo(0, 0);
  }

  function renderBrand(key) {
    const b = DB.brands[key];
    if (!b) { app.innerHTML = '<p class="empty">Brand negăsit.</p>'; return; }
    const list = DB.flavors.filter(f => f.b === key).sort((a, x) => a.n.localeCompare(x.n));
    app.innerHTML = `
      <a class="back-link" href="#/branduri">← Toate brandurile</a>
      <div class="brand-header">
        <h1>${esc(b.name)}</h1>
        <div class="bmeta">${esc(b.origin)} · Frunză: ${esc(b.leaf)} · Tărie ${b.s}/5</div>
        <p>${esc(b.desc)}</p>
      </div>
      <div class="grid">${list.map(card).join('')}</div>`;
    revealCards();
    window.scrollTo(0, 0);
  }

  /* ---------- mixes ---------- */
  function renderMixes() {
    app.innerHTML = `
      <h1 class="page-title">Rețete de mixuri</h1>
      <p class="page-sub">Combinații testate în creuzet, cu proporții. Regula de aur: aroma dominantă 50–60%, aroma de susținere 30–40%, accentul 10–20%. Amestecă bine și lasă mixul 10 minute să se „împrietenească".</p>
      <div class="mix-grid">
        ${DB.mixes.map(m => {
          const mid = 'mix:' + m.name;
          const st = window.NARGO_REV ? NARGO_REV.stats(mid) : { count: 0 };
          return `<article class="mcard">
          <span class="mtype">${esc(m.type)}</span>
          <h3>${esc(m.name)}</h3>
          <ul>${m.items.map(i => {
            const f = DB.flavors.find(x => x.id === i.id);
            const label = f ? `<a href="#/aroma/${f.id}">${esc(brandOf(f).name)} – ${esc(f.n)}</a>` : esc(i.id);
            return `<li><span class="pct">${i.p}%</span>${label}</li>`;
          }).join('')}</ul>
          <p>${esc(m.desc)}</p>
          <div class="mix-rate" data-mix="${esc(mid)}" title="Notează mixul">
            <span class="mix-rate-stars">${[1, 2, 3, 4, 5].map(i => `<button class="mstar ${st.count && i <= Math.round(st.avg) ? 'on' : ''}" data-v="${i}">★</button>`).join('')}</span>
            <span class="mix-rate-info">${st.count ? st.avg.toFixed(1) + ' · ' + st.count + (st.count === 1 ? ' notă' : ' note') : 'notează primul'}</span>
          </div>
        </article>`;
        }).join('')}
      </div>`;
    app.querySelectorAll('.mix-rate').forEach(mr => {
      mr.querySelectorAll('.mstar').forEach(b => b.addEventListener('click', () => {
        NARGO_REV.add(mr.dataset.mix, { s: +b.dataset.v, n: 'Anonim' });
        renderMixes();
      }));
    });
    revealCards();
    window.scrollTo(0, 0);
  }

  /* ---------- guide ---------- */
  function renderGuide() {
    app.innerHTML = `
      <h1 class="page-title">Ghidul începătorului</h1>
      <div class="guide">
        <h2>Cum îți alegi primele arome</h2>
        <p>Cea mai frecventă greșeală a începătorului: cumpără după numele care sună bine, nu după profilul de gust. Pornește de la ce îți place să bei și să mănânci — dacă îți plac limonada și fructele, mergi pe citrice și fructe cu gheață; dacă îți plac prăjiturile, mergi pe deserturi.</p>
        <ul>
          <li><strong>Start sigur:</strong> arome de fructe universale (piersică, zmeură, mango) de la branduri medii ca tărie — Theo, Sebero, Banger, Creepy.</li>
          <li><strong>Al doilea pas:</strong> adaugă un „modificator": o gheață (Theo Superfro, BlackBurn Ice Baby), un citric sau un iaurt, ca să înveți cum schimbă mixul.</li>
          <li><strong>Mai târziu:</strong> frunza dark (Darkside, Nash, Bonche, Maduro) — gust mai plin, dar și nicotină serioasă. Nu pe stomacul gol!</li>
        </ul>
        <div class="tip">◆ Regula 60/30/10: baza dulce 60%, fructul secundar 30%, accentul (mentă, condiment, citric) 10%. Accentul se simte întotdeauna mai tare decât crezi.</div>
        <h2>Tăria explicată</h2>
        <ul>
          <li><strong>1–2/5</strong> — blond lejer / fără nicotină (Afzal, Sebero, Creepy, Brusko, Chabacco): sesiuni lungi, relaxate.</li>
          <li><strong>3/5</strong> — mediu (Theo, Element, Sapphire, Musthave pe alocuri): echilibrul ideal pentru majoritatea.</li>
          <li><strong>4–5/5</strong> — dark blend (Darkside, Nash, Bonche, Maduro, MattPear, Deus): gust intens, lovitură pe măsură. Porții mici, căldură controlată.</li>
        </ul>
        <h2>Păstrarea tutunului</h2>
        <p>Recipient etanș, loc răcoros și întunecat, fără frigider. Tutunul „respiră" — dacă s-a uscat, câteva picături de glicerină alimentară îl readuc la viață.</p>
        <h2>Căldura face jumătate din gust</h2>
        <p>Aceeași aromă poate fi sublimă sau amară în funcție de cărbune. Începe cu mai puțin cărbune decât crezi că ai nevoie și adaugă. Aromele cremoase și deserturile cer căldură blândă; citricele și gheața duc mai mult.</p>
        <div class="tip">◆ Dacă mixul zgârie sau pișcă: prea multă căldură sau tutun presat prea tare. Aerisește creuzetul și rotește cărbunii spre margine.</div>
      </div>`;
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function route() {
    const h = location.hash || '#/';
    const parts = h.replace(/^#\//, '').split('/');
    document.querySelectorAll('.main-nav a').forEach(a => a.classList.remove('active'));
    const mark = k => { const el = document.querySelector(`[data-nav="${k}"]`); if (el) el.classList.add('active'); };

    if (parts[0] === 'aroma' && parts[1]) { mark('catalog'); renderDetail(parts[1]); }
    else if (parts[0] === 'brand' && parts[1]) { mark('branduri'); renderBrand(parts[1]); }
    else if (parts[0] === 'branduri') { mark('branduri'); renderBrands(); }
    else if (parts[0] === 'mixuri') { mark('mixuri'); renderMixes(); }
    else if (parts[0] === 'ghid') { mark('ghid'); renderGuide(); }
    else { mark('catalog'); renderCatalog(); }
  }

  window.NARGO = {
    gotoCat(c) { state.cat = c; state.q = ''; searchInput.value = ''; location.hash = '#/'; renderCatalog(); }
  };

  searchInput.addEventListener('input', e => {
    state.q = e.target.value;
    if ((location.hash || '#/') !== '#/') location.hash = '#/';
    renderCatalog();
  });

  /* route transitions (View Transitions API, cu fallback) */
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function routeAnimated() {
    if (!noMotion && document.startViewTransition) document.startViewTransition(route);
    else route();
  }
  window.addEventListener('hashchange', routeAnimated);
  route();

  /* 3D tilt pe carduri (doar pointer fin, fără reduced-motion) */
  if (window.matchMedia('(pointer: fine)').matches && !noMotion) {
    let tilted = null;
    app.addEventListener('pointermove', e => {
      const c = e.target.closest('.fcard');
      if (!c) return;
      if (tilted && tilted !== c) resetTilt();
      tilted = c;
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      c.style.transition = 'transform .12s ease-out';
      c.style.transform = `translateY(-6px) perspective(700px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    app.addEventListener('pointerout', e => {
      if (tilted && !tilted.contains(e.relatedTarget)) resetTilt();
    });
    function resetTilt() {
      if (!tilted) return;
      tilted.style.transition = '';
      tilted.style.transform = '';
      tilted = null;
    }
  }
})();
