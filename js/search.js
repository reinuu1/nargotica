/* ============ Nargotica — command palette search (Ctrl+K) ============ */
(function () {
  const BASE = document.body.classList.contains('landing') ? 'catalog.html' : '';
  const RKEY = 'nargo-recent-v1';

  const norm = s => (s || '').toLowerCase()
    .replace(/ă/g, 'a').replace(/â/g, 'a').replace(/î/g, 'i')
    .replace(/ș|ş/g, 's').replace(/ț|ţ/g, 't');
  const esc = s => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- overlay DOM ---------- */
  const ov = document.createElement('div');
  ov.className = 'palette-overlay';
  ov.innerHTML = `
    <div class="palette" role="dialog" aria-label="Căutare">
      <div class="palette-bar">
        <span class="palette-icon">◆</span>
        <input class="palette-input" type="text" placeholder="Caută arome, branduri, mixuri..." autocomplete="off" spellcheck="false">
        <kbd class="palette-esc">esc</kbd>
      </div>
      <div class="palette-results"></div>
      <div class="palette-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> navighează</span>
        <span><kbd>↵</kbd> deschide</span>
        <span><kbd>ctrl</kbd><kbd>K</kbd> oriunde</span>
      </div>
    </div>`;
  document.body.appendChild(ov);
  const input = ov.querySelector('.palette-input');
  const box = ov.querySelector('.palette-results');
  let items = [];
  let sel = 0;

  function recents() {
    try { return JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch (e) { return []; }
  }
  function pushRecent(label, href) {
    const r = recents().filter(x => x.href !== href);
    r.unshift({ label, href });
    localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 6)));
  }

  const brandOf = f => (DB.brands[f.b] || { name: f.b, color: '#444' });
  const minPrice = f => Math.min(...f.v.map(v => v[1]));

  function flavorRow(f) {
    const b = brandOf(f);
    return {
      href: BASE + '#/aroma/' + f.id,
      label: f.n + ' — ' + b.name,
      html: `
        <span class="pr-thumb" style="background:linear-gradient(140deg,${b.color},#14111c)">
          <img src="images/${f.id}.jpg" alt="" loading="lazy" onerror="this.remove()">
        </span>
        <span class="pr-main"><strong>${esc(f.n)}</strong><em>${esc(b.name)}${f.t ? ' · ' + esc(f.t) : ''}</em></span>
        <span class="pr-side">${NARGO_REV ? NARGO_REV.badge(f.id) : ''}<span class="pr-price">de la ${minPrice(f)} lei</span></span>`
    };
  }

  function rows(q) {
    const out = [];
    const nq = norm(q);
    if (!nq) {
      const r = recents();
      if (r.length) {
        out.push({ head: 'Căutări recente' });
        r.forEach(x => out.push({ href: x.href, label: x.label, html: `<span class="pr-thumb pr-thumb-ico">↺</span><span class="pr-main"><strong>${esc(x.label)}</strong></span>` }));
      }
      out.push({ head: 'Inspirație' });
      const pick = [...DB.flavors].sort(() => 0.5 - Math.random()).slice(0, 4);
      pick.forEach(f => out.push(flavorRow(f)));
      return out;
    }
    const score = f => {
      const n = norm(f.n), b = norm(brandOf(f).name);
      const hay = n + ' ' + b + ' ' + norm(f.t || '') + ' ' + norm(f.no.join(' '));
      if (n.startsWith(nq)) return 0;
      if (n.includes(nq)) return 1;
      if (b.includes(nq)) return 2;
      if (hay.includes(nq)) return 3;
      return 9;
    };
    const fl = DB.flavors.map(f => [score(f), f]).filter(x => x[0] < 9)
      .sort((a, b2) => a[0] - b2[0]).slice(0, 8).map(x => x[1]);
    if (fl.length) { out.push({ head: 'Arome' }); fl.forEach(f => out.push(flavorRow(f))); }

    const br = Object.entries(DB.brands).filter(([k, b]) => norm(b.name).includes(nq)).slice(0, 3);
    if (br.length) {
      out.push({ head: 'Branduri' });
      br.forEach(([k, b]) => out.push({
        href: BASE + '#/brand/' + k, label: b.name,
        html: `<span class="pr-thumb" style="background:${b.color}">◆</span><span class="pr-main"><strong>${esc(b.name)}</strong><em>${DB.flavors.filter(f => f.b === k).length} arome</em></span>`
      }));
    }
    const mx = DB.mixes.filter(m => norm(m.name + ' ' + m.type).includes(nq)).slice(0, 3);
    if (mx.length) {
      out.push({ head: 'Rețete de mix' });
      mx.forEach(m => out.push({
        href: BASE + '#/mixuri', label: m.name,
        html: `<span class="pr-thumb pr-thumb-ico">⚗</span><span class="pr-main"><strong>${esc(m.name)}</strong><em>${esc(m.type)}</em></span>`
      }));
    }
    if (!out.length) out.push({ head: 'Niciun rezultat pentru „' + esc(q) + '"' });
    return out;
  }

  function render() {
    const q = input.value.trim();
    const data = rows(q);
    items = [];
    box.innerHTML = data.map(d => {
      if (d.head !== undefined) return `<p class="pr-head">${d.head}</p>`;
      const idx = items.length;
      items.push(d);
      return `<a class="pr-row ${idx === sel ? 'sel' : ''}" data-idx="${idx}" href="${d.href}">${d.html}</a>`;
    }).join('');
    box.querySelectorAll('.pr-row').forEach(row => {
      row.addEventListener('mouseenter', () => { sel = +row.dataset.idx; paint(); });
      row.addEventListener('click', e => { e.preventDefault(); go(+row.dataset.idx); });
    });
  }
  function paint() {
    box.querySelectorAll('.pr-row').forEach(r => r.classList.toggle('sel', +r.dataset.idx === sel));
  }
  function go(i) {
    const it = items[i];
    if (!it) return;
    pushRecent(it.label, it.href);
    close();
    location.href = it.href;
    if (!BASE) setTimeout(() => window.dispatchEvent(new Event('hashchange')), 0);
  }

  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    ov.classList.add('open');
    document.body.classList.add('palette-lock');
    input.value = '';
    sel = 0;
    render();
    setTimeout(() => input.focus(), 30);
  }
  function close() {
    ov.classList.remove('open');
    document.body.classList.remove('palette-lock');
    if (lastFocus && lastFocus.blur) lastFocus.blur();
  }

  input.addEventListener('input', () => { sel = 0; render(); });
  ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ov.classList.contains('open') ? close() : open(); return; }
    if (!ov.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); paint(); scrollSel(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); scrollSel(); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
  });
  function scrollSel() {
    const el = box.querySelector('.pr-row.sel');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }

  /* triggers */
  document.querySelectorAll('[data-palette], #search').forEach(el => {
    if (el.id === 'search') {
      el.setAttribute('readonly', 'readonly');
      el.addEventListener('focus', open);
      el.addEventListener('click', open);
    } else {
      el.addEventListener('click', e => { e.preventDefault(); open(); });
    }
  });

  window.NARGO_PALETTE = { open, close };
})();
