/* Nafhaa store add-ons, loaded by one line in the EasyOrders head code.
   Adds the cut-paper "scent drift" section under the hero, soft paper edges between homepage sections,
   drifting petal accents (titles, footer, product page) and the brand dark mode stylesheet. */
(function () {
  if (window.__nfStore) return; window.__nfStore = 1;
  const BASE = 'https://nafhaa-eg.github.io/store/', V = '11.' + Math.floor(Date.now() / 36e5);   // hourly cache-bust for css + drift
  const ord = document.createElement('style'); ord.textContent = '@layer nfz;'; document.head.prepend(ord);
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'nf.css?v=' + V; document.head.appendChild(css);
  const fonts = document.createElement('link'); fonts.rel = 'stylesheet'; fonts.href = 'https://fonts.googleapis.com/css2?family=Tenor+Sans&family=Noto+Nastaliq+Urdu:wght@500;600&family=Inter:wght@400;500&display=swap'; document.head.appendChild(fonts);
  const html = document.documentElement, dark = () => html.classList.contains('dk'), ar = () => !html.classList.contains('ab-lang-en');
  const live = [];                                   // animations to re-theme when dark mode flips
  const T = {
    ar: { eye: 'نفحة', h: 'لكل شخصية ريحة… وإحنا هنلاقي اللي تناسبك.', p: 'أول دفعة جاية قريب. احجز البوكس بتاعك ونبلغك قبل أي حد.', b: 'احجز البوكس بتاعك ←' },
    en: { eye: 'NAFHAA', h: 'Your personality has a scent. We\'ll find yours.', p: 'First batch coming soon. Reserve your box and hear from us first.', b: 'Reserve your box →' },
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
        <p class="nf-eye">NAFHAA <span>·</span> <span dir="rtl" lang="ar">نفحة</span></p>
        <h1>Your personality has a scent.<br>We'll find yours.</h1>
        <p class="nf-nast" dir="rtl" lang="ar">لكل شخصية ريحة… وإحنا هنلاقي اللي تناسبك.</p>
        <p class="nf-line">First batch coming soon · reserve your box and hear from us first <span dir="rtl" lang="ar">· أول دفعة جاية قريب</span></p>
        <a class="nf-pill" href="https://nafhaa-eg.github.io/reserve.html?utm_source=store">Reserve your box <span aria-hidden="true">→</span></a>
      </div></section>`;
    const sec = wrap.firstChild, s = svg('nf-hero-svg'); s.setAttribute('aria-hidden', 'true'); sec.appendChild(s);
    host.parentNode.insertBefore(wrap, host);
    live.push(NafhaaDrift(s, { dark: dark() }));      // light store → light hero, dark store → dark hero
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
  // men's / women's / unisex tag on every scent option (display only: the option's own text is unchanged)
  const SEX = { 'Desert Wind': 'm', 'Velvet Iris': 'm', 'Amber Leather': 'm', 'Midnight Orchid': 'm', 'Golden Tobacco': 'm', 'Black Incense': 'm',
    'Solar Jasmine': 'f', 'White Bloom': 'f', 'Amber Blossom': 'f', 'Star Caramel': 'f', 'Pink Lilac': 'f', 'Velvet Patchouli': 'f' };
  const TAG = { m: 'Men · رجالي', f: 'Women · حريمي', u: 'Unisex · للجنسين' };
  function sexTags() {
    document.querySelectorAll('p, span, h2, h3, li, label').forEach((e) => {
      if (e.children.length) return;
      const t = e.textContent.trim(); if (e.dataset.nfsrc === t) return;
      e.dataset.nfsrc = t; delete e.dataset.nfsex; if (t.length > 80 || t.includes(':')) return;
      const hits = Object.keys(SEX).filter((n) => t.toLowerCase().includes(n.toLowerCase()));
      if (!hits.length) return;
      if (hits.length === 1 && !/[+،,]/.test(t)) { e.dataset.nfsex = TAG[SEX[hits[0]]]; return; }
      const set = new Set(hits.map((n) => SEX[n])); set.delete('u');   // a box: tag it only if it is all one side
      if (set.size === 1 && t.includes('+')) e.dataset.nfsex = TAG[[...set][0]];
    });
  }
  function all() { try { drift(); waves(); petals(); sexTags(); } catch (e) { console.warn('nf', e); } }
  ready(() => {
    all();
    let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(all, 250); }).observe(document.body, { childList: true, subtree: true });
    let was = dark(); new MutationObserver(() => { const d = dark(); if (d !== was) { was = d; live.forEach((a) => a.setDark(d)); } }).observe(html, { attributes: true, attributeFilter: ['class'] });
  });
})();
