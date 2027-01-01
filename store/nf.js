/* Nafhaa store add-ons, loaded by one line in the EasyOrders head code.
   Adds the cut-paper "scent drift" section under the hero, soft paper edges between homepage sections,
   drifting petal accents (titles, footer, product page) and the brand dark mode stylesheet. */
(function () {
  if (window.__nfStore) return; window.__nfStore = 1;
  const BASE = 'https://nafhaa-eg.github.io/store/', V = '12.' + Math.floor(Date.now() / 36e5);   // hourly cache-bust for css + drift
  const ord = document.createElement('style'); ord.textContent = '@layer nfz;'; document.head.prepend(ord);
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = BASE + 'nf.css?v=' + V; document.head.appendChild(css);
  const fonts = document.createElement('link'); fonts.rel = 'stylesheet'; fonts.href = 'https://fonts.googleapis.com/css2?family=Tenor+Sans&family=Noto+Nastaliq+Urdu:wght@500;600&family=Inter:wght@400;500&display=swap'; document.head.appendChild(fonts);
  const vs = document.createElement('script'); vs.src = BASE + '../visit.js?v=' + V; vs.onload = () => window.nfVisit && nfVisit('store'); document.head.appendChild(vs);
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

/* Basket handover from the quiz site: /products/...?nfp=DW  or  ?nfp=DW-SJ-BI (&n=name for the lid).
   Covers the page, selects the scents, opens checkout, and leaves only this basket in the cart. It never places the order. */
(function () {
  const N = { DW: 'Desert Wind', VI: 'Velvet Iris', AL: 'Amber Leather', MO: 'Midnight Orchid', GT: 'Golden Tobacco', BI: 'Black Incense', SJ: 'Solar Jasmine', WB: 'White Bloom', AB: 'Amber Blossom', SC: 'Star Caramel', PL: 'Pink Lilac', VP: 'Velvet Patchouli' };
  const HOME = 'https://nafhaa-eg.github.io/', q = new URLSearchParams(location.search), S = sessionStorage, $$ = (s) => [...document.querySelectorAll(s)], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ids = (q.get('nfp') || '').split('-').filter((x) => N[x]).filter((x, i, a) => a.indexOf(x) === i), names = ids.map((x) => N[x]);
  const until = async (fn, ms) => { const t = Date.now(); for (;;) { const v = fn(); if (v) return v; if (Date.now() - t > ms) return null; await wait(120); } };
  const has = (t, list) => list.every((n) => t.includes(n)) && Object.values(N).filter((n) => t.includes(n)).length === list.length;
  const RM = 'button[aria-label="Remove item"]';
  let cover = null;
  function show(en, ar, links) {
    if (!cover) { cover = document.createElement('div'); cover.setAttribute('role', 'status'); cover.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#17130F;color:#F4EDE3;display:grid;place-content:center;justify-items:center;gap:14px;padding:28px;text-align:center;font:17px/1.6 Inter,"IBM Plex Sans Arabic",sans-serif'; document.body.appendChild(cover); }
    cover.innerHTML = '<div style="font:400 24px/1 Tenor Sans,serif;letter-spacing:7px;color:#C9A050">NAFHAA</div><div>' + en + '</div><div dir="rtl" lang="ar">' + ar + '</div>' + (links || []).map((l) => '<a href="' + l[1] + '" style="display:block;min-height:48px;line-height:48px;padding:0 26px;border-radius:999px;background:' + (l[2] ? '#C9A050;color:#17130F' : 'transparent;color:#E2C27F;border:1px solid #C9A050') + ';text-decoration:none">' + l[0] + '</a>').join('');
  }
  const hide = () => { if (cover) { cover.remove(); cover = null; } };
  const sorry = () => show('One of your picks can\'t be ordered yet.', 'واحدة من اختياراتك مش متاحة للطلب دلوقتي.', [['Change my picks · غيّر اختياراتي', HOME + '#shop', 1], ['Reserve my box · احجز البوكس', HOME + 'reserve.html?utm_source=store']]);
  async function tidy() {   // only this basket, quantity 1, and the name filled in
    const list = JSON.parse(S.getItem('nfp') || '[]'); if (!list.length) return hide();
    const rows = () => $$('li').filter((l) => l.querySelector(RM));
    await until(() => rows().length, 9000);
    for (let i = 0; i < 12; i++) {
      const r = rows(), good = r.filter((l) => has(l.textContent, list)), bad = r.filter((l) => !good.includes(l)).concat(good.slice(1));
      if (!good.length) break;
      if (bad.length) { bad[0].querySelector(RM).click(); await wait(900); continue; }
      const d = good[0].querySelector('button[aria-label="Decrease quantity"]'); if (d && +(d.parentElement.textContent.trim() || 1) > 1) { d.click(); await wait(900); continue; }
      break;
    }
    const f = document.querySelector('input[name=full_name]'), n = S.getItem('nfpn');
    if (f && n && !f.value) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(f, n); f.dispatchEvent(new Event('input', { bubbles: true })); }
    S.removeItem('nfp'); S.removeItem('nfpn'); hide();
  }
  async function go() {
    show('Opening secure checkout…', 'بنفتحلك صفحة الدفع…');
    let opt;
    if (ids.length === 3) {
      const b = await until(() => document.querySelector('button[aria-haspopup=listbox]'), 12000); if (!b) return hide();
      b.click(); opt = await until(() => $$('[role=option]').find((o) => has(o.textContent, names)), 2500);
    } else opt = await until(() => $$('[role=radio]').find((o) => has(o.textContent + (o.getAttribute('aria-label') || ''), names)), 12000);
    if (!opt) return sorry();
    opt.click(); await wait(600);
    const buy = await until(() => $$('button').find((b) => !b.disabled && /^(Buy now|إتمام الطلب)$/.test(b.textContent.trim())), 2500);
    if (!buy) return sorry();
    S.setItem('nfp', JSON.stringify(names)); S.setItem('nfpn', q.get('n') || ''); buy.click();
    if (await until(() => location.pathname === '/checkout', 9000)) return tidy();
    S.removeItem('nfp'); S.removeItem('nfpn'); sorry();
  }
  const run = () => { if ((ids.length === 1 || ids.length === 3) && location.pathname.startsWith('/products/')) go(); else if (location.pathname === '/checkout' && S.getItem('nfp')) tidy(); };
  if (!window.__nfBasket) { window.__nfBasket = 1; document.body ? run() : addEventListener('DOMContentLoaded', run); }
})();
