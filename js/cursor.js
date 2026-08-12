/* ============ Nargotica — custom cursor + magnetic hover (shared) ============ */
(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.body.classList.add('has-cursor');
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mx = innerWidth / 2, my = innerHeight / 2;
  let rx = mx, ry = my;

  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  }, { passive: true });

  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();

  const HOVER_SEL = 'a, button, select, input, .fcard, .bcard, .chip, .cat-tag, [data-cursor]';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.add('is-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.remove('is-hover');
  });
  addEventListener('mousedown', () => ring.classList.add('is-down'));
  addEventListener('mouseup', () => ring.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });

  /* magnetic elements */
  function bindMagnetic(root) {
    (root || document).querySelectorAll('.magnetic').forEach(el => {
      if (el.__mag) return; el.__mag = true;
      const strength = parseFloat(el.dataset.magnet || 0.35);
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
        el.style.transform = 'translate(0,0)';
        setTimeout(() => el.style.transition = '', 600);
      });
    });
  }
  bindMagnetic();
  window.NARGO_bindMagnetic = bindMagnetic;
})();
