/* Nafhaa store add-ons, loaded by one line in the EasyOrders head code.
   Adds the cut-paper "scent drift" section under the hero, soft paper edges between homepage sections,
   drifting petal accents (titles, footer, product page) and the brand dark mode stylesheet. */
(function () {
  if (window.__nfStore) return; window.__nfStore = 1;
  const BASE = 'https://nafhaa-eg.github.io/store/', V = '6.' + Math.floor(Date.now() / 36e5);   // hourly cache-bust for css + drift
  const ord = document.createElement('style'); ord.textContent = '@layer nfz;'; document.head.prepend(ord);
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'nf.css?v=' + V; document.head.appendChild(css);
  const fonts = document.createElement('link'); fonts.rel = 'stylesheet'; fonts.href = 'https://fonts.googleapis.com/css2?family=Tenor+Sans&family=Noto+Nastaliq+Urdu:wght@500;600&family=Inter:wght@400;500&display=swap'; document.head.appendChild(fonts);
  const html = document.documentElement, dark = () => html.classList.contains('dk'), ar = () => !html.classList.contains('ab-lang-en');
  const live = [];                                   // animations to re-theme when dark mode flips
  const T = {
    ar: { eye: 'اكتشف نفسك', h: 'لكل شخصية ريحة', p: 'جاوب على ١٢ سؤال سريع وخد ريحة للصبح وللمسا وللسهرة.', b: 'ابدأ الاختبار ←' },
    en: { eye: 'Discover yourself', h: 'Every personality has a scent', p: 'Answer 12 quick questions and get a morning, evening and night scent.', b: 'Take the quiz →' },
  };
  const NS = 'http://www.w3.org/2000/svg', svg = (cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); return s; };
  function ready(cb) { if (window.NafhaaDrift) return cb(); const s = document.createElement('script'); s.src = BASE + 'drift.js?v=' + V; s.onload = cb; document.head.appendChild(s); }

  function drift() {   // one hero: the first banner's words and fonts on the left, the cut-paper animation on the right
    if (location.pathname !== '/') return;
    const slider = document.querySelector('section.ab-slider'); if (!slider) return;
    const host = slider.closest('.content_container') || slider;
    host.classList.add('nf-hide');
    if (document.querySelector('.nf-hero')) return;
    const wrap = document.createElement('div'); wrap.className = 'nf-hero-wrap';
    wrap.innerHTML = `<section class="nf-hero" dir="ltr" aria-label="Your personality has a scent">
      <div class="nf-hero-copy">
        <p class="nf-eye">Discover yourself <span>·</span> <span dir="rtl" lang="ar">اكتشف نفسك</span></p>
        <h1>Your personality<br>has a scent.</h1>
        <p class="nf-nast" dir="rtl" lang="ar">لكل شخصية ريحة… اعرف ريحتك</p>
        <p class="nf-line">Take the 2-minute quiz · a morning, evening and night scent, made for you</p>
        <a class="nf-pill" href="https://nafhaa-eg.github.io/">Find your scent <span aria-hidden="true">→</span></a>
      </div></section>`;
    const sec = wrap.firstChild, s = svg('nf-hero-svg'); s.setAttribute('aria-hidden', 'true'); sec.appendChild(s);
    host.parentNode.insertBefore(wrap, host);
    NafhaaDrift(s, { dark: true });                    // the banner is dark in both store modes, so the animation keeps its dark palette
    const fit = () => { s.setAttribute('viewBox', innerWidth <= 760 ? '140 30 720 420' : '170 10 700 440'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); };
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
