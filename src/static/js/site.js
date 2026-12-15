// Akeron Muscle Lab: menu, caricamento foto, entrate allo scroll, pulsante contatto.
(() => {
  const d = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Header: una linea sottile appare appena la pagina scorre.
  const hd = document.querySelector('[data-hd]');
  const float = document.querySelector('[data-float]');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      hd && hd.classList.toggle('is-scrolled', y > 8);
      if (float) {
        const nearEnd = innerHeight + y > document.body.scrollHeight - 160;
        float.classList.toggle('is-on', y > innerHeight * 0.55 && !nearEnd);
      }
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu a schermo intero su telefono e tablet.
  const btn = document.querySelector('[data-menu-btn]');
  const menu = document.querySelector('[data-menu]');
  if (btn && menu) {
    const label = btn.querySelector('.sr');
    const texts = d.lang === 'en' ? ['Menu', 'Close'] : ['Menu', 'Chiudi'];
    let hideTimer;
    const open = () => {
      clearTimeout(hideTimer);
      menu.hidden = false;
      menu.getBoundingClientRect();
      menu.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      label.textContent = texts[1];
      d.classList.add('menu-open');
      menu.querySelector('a')?.focus({ preventScroll: true });
    };
    const close = (focusBtn = true) => {
      menu.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      label.textContent = texts[0];
      d.classList.remove('menu-open');
      hideTimer = setTimeout(() => { menu.hidden = true; }, reduce.matches ? 0 : 240);
      if (focusBtn) btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? close() : open()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
    addEventListener('keydown', (e) => {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        const items = [btn, ...menu.querySelectorAll('a')];
        const i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches && !menu.hidden) close(false); });
  }

  // Foto: il segnaposto colorato resta finché l'immagine non è pronta, poi dissolvenza.
  const loaded = (img, cb) => {
    if (img.complete && img.naturalWidth) cb();
    else { img.addEventListener('load', cb, { once: true }); img.addEventListener('error', cb, { once: true }); }
  };
  document.querySelectorAll('.ph img:not([data-eager])').forEach((img) => loaded(img, () => img.classList.add('is-loaded')));

  // Chi sono: il ritratto si sviluppa come una stampa (una sola volta).
  document.querySelectorAll('[data-develop]').forEach((box) => {
    const img = box.querySelector('img');
    if (!img) return;
    const base = img.cloneNode();
    base.className = 'dev-base';
    base.alt = '';
    base.removeAttribute('fetchpriority');
    img.classList.add('dev-top');
    img.parentNode.insertBefore(base, img);
    loaded(img, () => requestAnimationFrame(() => box.classList.add('is-developed')));
  });

  // Nastro scorrevole: pulsante pausa (obbligatorio per contenuti che si muovono più di 5 s).
  document.querySelectorAll('[data-ticker]').forEach((t) => {
    const b = t.querySelector('[data-ticker-btn]');
    b?.addEventListener('click', () => {
      const paused = t.toggleAttribute('data-paused');
      b.setAttribute('aria-pressed', String(paused));
      b.setAttribute('aria-label', paused ? b.dataset.lPlay : b.dataset.lPause);
    });
  });

  // Omini: si allenano sempre, senza mai fermarsi (si fermano solo con "riduci movimento").
  if (!reduce.matches) document.querySelectorAll('[data-omino]').forEach((el) => el.classList.add('go'));

  // Entrate allo scroll: una volta sola per blocco.
  const items = document.querySelectorAll('[data-reveal], [data-bar]');
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  items.forEach((el) => io.observe(el));
})();
