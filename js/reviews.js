/* ============ Nargotica — rating & impresii (localStorage) ============ */
window.NARGO_REV = (function () {
  const KEY = 'nargo-reviews-v1';

  const esc = s => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function all() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

  function list(id) { return all()[id] || []; }

  function add(id, review) {
    const data = all();
    (data[id] = data[id] || []).unshift({
      n: (review.n || 'Anonim').slice(0, 40),
      s: Math.min(5, Math.max(1, review.s | 0)),
      t: (review.t || '').slice(0, 600),
      d: new Date().toISOString().slice(0, 10)
    });
    save(data);
  }

  function stats(id) {
    const l = list(id);
    if (!l.length) return { avg: 0, count: 0 };
    return { avg: l.reduce((a, r) => a + r.s, 0) / l.length, count: l.length };
  }

  function starsHtml(value, cls) {
    let h = `<span class="stars ${cls || ''}">`;
    for (let i = 1; i <= 5; i++) {
      const fill = Math.min(1, Math.max(0, value - i + 1));
      h += `<span class="star" style="--f:${(fill * 100).toFixed(0)}%">★</span>`;
    }
    return h + '</span>';
  }

  function badge(id) {
    const s = stats(id);
    if (!s.count) return '';
    return `<span class="rate-badge" title="${s.count} impresii">★ ${s.avg.toFixed(1)}</span>`;
  }

  /* ---------- full section (detail pages) ---------- */
  function sectionHtml(id, title) {
    const s = stats(id);
    const reviews = list(id);
    return `
    <section class="reviews" data-rev-id="${esc(id)}">
      <h2 class="section-title">${title || 'Note & impresii'}</h2>
      <div class="rev-head">
        <div class="rev-score">
          <span class="rev-avg">${s.count ? s.avg.toFixed(1) : '—'}</span>
          ${starsHtml(s.avg, 'stars-lg')}
          <span class="rev-count">${s.count ? s.count + (s.count === 1 ? ' impresie' : ' impresii') : 'nicio impresie încă'}</span>
        </div>
        <form class="rev-form">
          <p class="rev-form-title">Lasă impresia ta</p>
          <div class="star-input" data-val="0">
            ${[1, 2, 3, 4, 5].map(i => `<button type="button" class="star-btn" data-star="${i}">★</button>`).join('')}
          </div>
          <div class="rev-fields">
            <input type="text" name="name" maxlength="40" placeholder="Numele tău (opțional)">
            <textarea name="text" maxlength="600" rows="3" placeholder="Cum a fumat? Cu ce ai combinat-o? Ce căldură i-a priit?"></textarea>
          </div>
          <button type="submit" class="rev-submit">Publică impresia</button>
          <p class="rev-note">Impresiile se salvează local, în browserul tău.</p>
        </form>
      </div>
      <div class="rev-list">
        ${reviews.map(r => `
          <article class="rev-item">
            <header>
              <strong>${esc(r.n)}</strong>
              ${starsHtml(r.s)}
              <time>${esc(r.d)}</time>
            </header>
            ${r.t ? `<p>${esc(r.t)}</p>` : ''}
          </article>`).join('')}
      </div>
    </section>`;
  }

  /* ---------- behaviour ---------- */
  function bind(root, onSaved) {
    (root || document).querySelectorAll('[data-rev-id]').forEach(sec => {
      const id = sec.dataset.revId;
      const starBox = sec.querySelector('.star-input');
      const btns = sec.querySelectorAll('.star-btn');
      const paint = v => btns.forEach((b, i) => b.classList.toggle('on', i < v));
      btns.forEach(b => {
        b.addEventListener('mouseenter', () => paint(+b.dataset.star));
        b.addEventListener('click', () => { starBox.dataset.val = b.dataset.star; paint(+b.dataset.star); });
      });
      starBox.addEventListener('mouseleave', () => paint(+starBox.dataset.val));

      sec.querySelector('.rev-form').addEventListener('submit', e => {
        e.preventDefault();
        const stars = +starBox.dataset.val;
        if (!stars) { starBox.classList.add('shake'); setTimeout(() => starBox.classList.remove('shake'), 500); return; }
        add(id, {
          n: sec.querySelector('input[name=name]').value.trim(),
          s: stars,
          t: sec.querySelector('textarea[name=text]').value.trim()
        });
        if (onSaved) onSaved(id);
      });
    });
  }

  return { list, add, stats, starsHtml, badge, sectionHtml, bind };
})();
