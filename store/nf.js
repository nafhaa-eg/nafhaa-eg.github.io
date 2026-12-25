/* Nafhaa store add-ons, loaded by one line in the EasyOrders head code.
   Adds the cut-paper "scent drift" section under the hero, soft paper edges between homepage sections,
   drifting petal accents (titles, footer, product page) and the brand dark mode stylesheet. */
(function () {
  if (window.__nfStore) return; window.__nfStore = 1;
  const BASE = 'https://nafhaa-eg.github.io/store/', V = '6.' + Math.floor(Date.now() / 36e5);   // hourly cache-bust for css + drift
  const ord = document.createElement('style'); ord.textContent = '@layer nfz;'; document.head.prepend(ord);
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'nf.css?v=' + V; document.head.appendChild(css);
  const html = document.documentElement, dark = () => html.classList.contains('dk'), ar = () => !html.classList.contains('ab-lang-en');
  const live = [];                                   // animations to re-theme when dark mode flips
  const T = {
    ar: { eye: 'اكتشف نفسك', h: 'لكل شخصية ريحة', p: 'جاوب على ١٢ سؤال سريع وخد ريحة للصبح وللمسا وللسهرة.', b: 'ابدأ الاختبار ←' },
    en: { eye: 'Discover yourself', h: 'Every personality has a scent', p: 'Answer 12 quick questions and get a morning, evening and night scent.', b: 'Take the quiz →' },
  };
  const NS = 'http://www.w3.org/2000/svg', svg = (cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); return s; };
  function ready(cb) { if (window.NafhaaDrift) return cb(); const s = document.createElement('script'); s.src = BASE + 'drift.js?v=' + V; s.onload = cb; document.head.appendChild(s); }

  function drift() {
    if (location.pathname !== '/' || document.querySelector('.nf-drift')) return;
    const slider = document.querySelector('section.ab-slider'); if (!slider) return;
    const host = slider.closest('.content_container') || slider;
    const t = T[ar() ? 'ar' : 'en'], wrap = document.createElement('div'); wrap.className = 'content_container !py-0 nf-drift-wrap';
    wrap.innerHTML = `<section class="nf-drift" aria-label="${t.h}"><div class="nf-drift-copy"><p class="nf-eye"></p><h2></h2><p class="nf-line"></p><a class="nf-btn" href="https://nafhaa-eg.github.io/"></a></div></section>`;
    const sec = wrap.firstChild; sec.querySelector('.nf-eye').textContent = t.eye; sec.querySelector('h2').textContent = t.h; sec.querySelector('.nf-line').textContent = t.p; sec.querySelector('.nf-btn').textContent = t.b;
    const s = svg('nf-drift-svg'); s.setAttribute('aria-hidden', 'true'); sec.insertBefore(s, sec.firstChild);
    host.parentNode.insertBefore(wrap, host.nextSibling);
    const a = NafhaaDrift(s, { dark: dark() }); live.push(a);
    const fit = () => { if (innerWidth <= 700) { s.setAttribute('viewBox', '100 70 760 420'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); } else { s.setAttribute('viewBox', '0 0 1200 460'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); } };
    fit(); addEventListener('resize', fit);
  }
  function waves() {
    if (location.pathname !== '/') return;
    let n = 0;
    ['section.ab-categories', 'section.ab-featured-products', 'section.ab-plist:not(.ab-featured-products)', 'footer.ab-footer'].forEach((sel) => {
      const el = document.querySelector(sel); if (!el) return; n++;
      const anchor = sel.startsWith('footer') ? el : (el.closest('.content_container') || el);
      if (anchor.previousElementSibling && anchor.previousElementSibling.classList && anchor.previousElementSibling.classList.contains('nf-wave')) return;
      const w = svg('nf-wave'); anchor.parentNode.insertBefore(w, anchor);
      live.push(NafhaaWave(w, { seed: 3 + n * 5, dark: dark() }));
    });
  }
  function petals() {
    let i = 0;
    document.querySelectorAll('h2.ab-categories-title, h2.ab-plist-title, h2.ab-featured-section-title').forEach((h) => {
      i++; if (h.querySelector('.nf-petals') || h.closest('.ab-featured-hero')) return;
      const inner = h.querySelector('.nf-hl') || h; inner.classList.add('nf-title-acc');
      const s = svg('nf-petals'); inner.appendChild(s); live.push(NafhaaPetals(s, { n: 2, seed: i * 4, w: 92, h: 52, dark: dark() }));
    });
    const foot = document.querySelector('.ab-footer-brand-section');
    if (foot && !foot.querySelector('.nf-petals')) { const s = svg('nf-petals nf-foot-petals'); foot.appendChild(s); live.push(NafhaaPetals(s, { n: 3, seed: 17, w: 150, h: 70, dark: dark() })); }
    const pd = document.querySelector('.ab-pd-name');
    if (pd && !document.querySelector('.nf-pd-petals')) { const s = svg('nf-petals nf-pd-petals'); pd.parentNode.insertBefore(s, pd); live.push(NafhaaPetals(s, { n: 3, seed: 9, w: 120, h: 56, dark: dark() })); }
  }
  function all() { try { drift(); waves(); petals(); } catch (e) { console.warn('nf', e); } }
  ready(() => {
    all();
    let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(all, 250); }).observe(document.body, { childList: true, subtree: true });
    let was = dark(); new MutationObserver(() => { const d = dark(); if (d !== was) { was = d; live.forEach((a) => a.setDark(d)); } }).observe(html, { attributes: true, attributeFilter: ['class'] });
  });
})();
