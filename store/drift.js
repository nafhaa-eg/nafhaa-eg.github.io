/* Nafhaa · "Scent drift" — flat cut-paper animation (SVG, smooth cubic Béziers, redrawn each frame).
   A tester vial; three translucent scent ribbons swell out of it and wave in wide arcs, the wave starting at the
   vial and growing toward each tip; petals drift late on their own slow loops; pebbles bob behind.
   Loops seamlessly every 20 s. Reduced motion: one still frame.
   Usage: NafhaaDrift(svgElement, { dark: false }) → { setDark(bool), stop() }                                  */
(function () {
  const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2, LOOP = 20;
  const THEMES = {
    light: { bg1: '#F5EDE1', bg2: '#ECDFCB', edge: '#EFE5D6', shade: '#B79C78', gold: '#C9A050', rose: '#C47E73', sage: '#8C9A6E', glass: '#E9DDC9', cap: '#B98E43', label: '#FBF6EE', liquid: '#D9B26A' },
    dark: { bg1: '#2A2119', bg2: '#1E1813', edge: '#17130F', shade: '#000000', gold: '#C9A050', rose: '#B9786D', sage: '#7F8C62', glass: '#4A3C2E', cap: '#C9A050', label: '#E8DCC8', liquid: '#9C7A3F' },
  };
  const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- geometry ----------
  // one smooth closed outline through points (Catmull-Rom turned into cubic Béziers)
  function closed(P) {
    const n = P.length; let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  // a living form: points along a curved spine, a width that swells and tapers, one outline around it
  function body(spine, width, ends = {}) {
    const n = spine.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
      const nx = -dy / m, ny = dx / m, w = width(i / (n - 1)) / 2;
      L.push([spine[i][0] + nx * w, spine[i][1] + ny * w]); R.push([spine[i][0] - nx * w, spine[i][1] - ny * w]);
    }
    const s0 = spine[0], s1 = spine[1], e0 = spine[n - 1], e1 = spine[n - 2];
    const t0 = norm(s0[0] - s1[0], s0[1] - s1[1]), t1 = norm(e0[0] - e1[0], e0[1] - e1[1]), w0 = width(0) / 2, w1 = width(1) / 2;
    const ta = ends.tail == null ? .9 : ends.tail, tb = ends.tip == null ? .9 : ends.tip;
    const tail = [s0[0] + t0[0] * w0 * ta, s0[1] + t0[1] * w0 * ta], tip = [e0[0] + t1[0] * Math.max(2, w1 * tb), e0[1] + t1[1] * Math.max(2, w1 * tb)];
    if (ends.round) { const a = [s0[0] + t0[0] * w0 * ta * .7, s0[1] + t0[1] * w0 * ta * .7], b = [e0[0] + t1[0] * w1 * tb * .7, e0[1] + t1[1] * w1 * tb * .7];
      return closed([...L.slice(1, -1), L[n - 1], b, R[n - 1], ...R.slice(1, -1).reverse(), R[0], a, L[0]]); }
    return closed([tail, ...L, tip, ...R.reverse()]);
  }
  const norm = (x, y) => { const m = Math.hypot(x, y) || 1; return [x / m, y / m]; };
  const bez = (p, s) => { const u = 1 - s; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * s * p[1][k] + 3 * u * s * s * p[2][k] + s * s * s * p[3][k]); };
  const ease = (x) => .5 - .5 * Math.cos(Math.PI * x);   // speed rises and falls gently

  // ---------- the scene ----------
  window.NafhaaDrift = function (svg, opts = {}) {
    let C = THEMES[opts.dark ? 'dark' : 'light'];
    svg.setAttribute('viewBox', '0 0 1200 460'); svg.setAttribute('preserveAspectRatio', opts.fit || 'xMidYMid slice');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const defs = el('defs', {}), id = 'nd' + Math.floor(Math.random() * 1e6);
    const grad = el('radialGradient', { id: id + 'g', cx: '38%', cy: '48%', r: '75%' }, defs);
    const gs = [el('stop', { offset: '0%' }, grad), el('stop', { offset: '55%' }, grad), el('stop', { offset: '100%' }, grad)];
    el('rect', { x: 0, y: 0, width: 1200, height: 460, fill: `url(#${id}g)` });
    const layer = el('g', {}), shadows = el('g', {}, layer), front = el('g', {}, layer);
    const P = (parent, fill, op = 1) => el('path', { fill, 'fill-opacity': op }, parent);
    // pebbles (background, bob slowly), vial, ribbons, petals: each with a shadow twin
    const pebbles = [[150, 440, 170, 70, 1], [520, 455, 240, 80, 2], [980, 448, 260, 90, 3], [1130, 120, 70, 70, 4], [760, 60, 46, 40, 5]].map((p) => ({ p, sh: P(shadows, C.shade, .3), f: P(front, C.edge, 1) }));
    const ribbons = [
      { c: [[338, 214], [300, 90], [560, 70], [720, 190]], w: 46, col: 'gold', k: 1, ph: 0, amp: 34 },
      { c: [[342, 216], [430, 140], [600, 290], [800, 240]], w: 38, col: 'rose', k: 1, ph: 1.9, amp: 30 },
      { c: [[328, 214], [250, 150], [330, 40], [520, 110]], w: 26, col: 'sage', k: 2, ph: 3.6, amp: 22 },
    ].map((r) => ({ ...r, sh: P(shadows, C.shade, .3), a: P(front, C[r.col], .5), b: P(front, C[r.col], .42) }));
    const vial = { sh: P(shadows, C.shade, .3), glass: P(front, C.glass, .95), liq: P(front, C.liquid, .85), lab: P(front, C.label, .95), cap: P(front, C.cap, 1), hi: P(front, '#FFFFFF', .28) };
    const petals = Array.from({ length: 6 }, (_, i) => ({ i, sh: P(shadows, C.shade, .3), a: P(front, C[['rose', 'gold', 'sage', 'rose', 'gold', 'rose'][i]], .55), b: P(front, C[['rose', 'gold', 'sage', 'rose', 'gold', 'rose'][i]], .45),
      cx: 470 + rnd(i) * 190, cy: 110 + rnd(i + 9) * 250, rx: 40 + rnd(i + 3) * 55, ry: 26 + rnd(i + 5) * 40, len: 44 + rnd(i + 7) * 30, f: 1 + (i % 2), p: rnd(i + 11) * TAU }));
    const SH = [7, 11];   // shadow offset
    function paint() {
      gs[0].setAttribute('stop-color', C.bg1); gs[1].setAttribute('stop-color', C.bg2); gs[2].setAttribute('stop-color', C.edge);
      pebbles.forEach((q) => { q.sh.setAttribute('fill', C.shade); q.f.setAttribute('fill', C.bg2); });
      ribbons.forEach((r) => { r.sh.setAttribute('fill', C.shade); r.a.setAttribute('fill', C[r.col]); r.b.setAttribute('fill', C[r.col]); });
      petals.forEach((q) => { const col = C[['rose', 'gold', 'sage', 'rose', 'gold', 'rose'][q.i]]; q.sh.setAttribute('fill', C.shade); q.a.setAttribute('fill', col); q.b.setAttribute('fill', col); });
      Object.assign(vial.glass.style, {}); vial.glass.setAttribute('fill', C.glass); vial.liq.setAttribute('fill', C.liquid); vial.lab.setAttribute('fill', C.label); vial.cap.setAttribute('fill', C.cap); vial.sh.setAttribute('fill', C.shade);
    }
    paint();
    const twin = (sh, d) => { sh.setAttribute('d', d); sh.setAttribute('transform', `translate(${SH[0]},${SH[1]})`); };

    function frame(t) {
      const ph = (t % LOOP) / LOOP * TAU;
      // pebbles: soft round blobs, each bobbing on its own timing
      pebbles.forEach((q, i) => { const [x, y, w, h, s] = q.p, by = Math.sin(ph * (1 + (i % 2)) + s) * 6, pts = [];
        for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 1 + .08 * Math.sin(a * 2 + s) + .05 * Math.sin(a * 3 + ph + s); pts.push([x + Math.cos(a) * w / 2 * r, y + by + Math.sin(a) * h / 2 * r]); }
        const d = closed(pts); q.f.setAttribute('d', d); twin(q.sh, d); });
      // vial: the leader — a gentle sway that everything behind repeats later
      const sway = Math.sin(ph) * .03, vx = 330, vy = 420, H = 150;
      const line = (n, y0, h) => Array.from({ length: n }, (_, k) => { const s = k / (n - 1), yy = y0 + h * s, b = sway * Math.pow((vy - yy) / H, 2); return [vx + Math.sin(b) * (vy - yy) + Math.sin(ph * 2) * 1.5 * (vy - yy) / H, yy]; });
      const vs = line(9, vy, -H);                                   // the vial body, bottom to shoulder
      const dg = body(vs, (s) => 96 + 6 * Math.sin(Math.PI * s), { tail: .32, tip: .32, round: true }); vial.glass.setAttribute('d', dg); twin(vial.sh, dg);
      vial.liq.setAttribute('d', body(line(7, vy - 10, -H * .62), (s) => 74 + 4 * Math.sin(Math.PI * s), { tail: .25, tip: .25, round: true }));
      vial.lab.setAttribute('d', body(line(5, vy - H * .3, -H * .32), (s) => 80 + 3 * Math.sin(Math.PI * s), { tail: .2, tip: .2, round: true }));
      const neck = line(6, vy - H - 4, -46), tn = [0, -1];
      vial.cap.setAttribute('d', body(neck, (s) => 50 + 6 * Math.sin(Math.PI * s), { tail: .35, tip: .45, round: true }));
      vial.hi.setAttribute('d', body(line(7, vy - 22, -H * .78).map(([x, y]) => [x - 30, y]), (s) => 12 * Math.sin(Math.PI * Math.min(.95, .05 + s * .9)) + 2));
      const top = neck[5];
      // ribbons: the wave starts at the vial and grows toward the tip; two translucent layers overlap
      ribbons.forEach((r) => {
        const N = 18, sp = [], sp2 = [];
        for (let k = 0; k < N; k++) {
          const s = k / (N - 1), base = bez(r.c, s), nb = bez(r.c, Math.min(1, s + .01)), pb = bez(r.c, Math.max(0, s - .01));
          const [nx, ny] = norm(-(nb[1] - pb[1]), nb[0] - pb[0]);
          const lag = s * 2.4, grow = Math.pow(s, 1.35);
          const off = r.amp * grow * (Math.sin(r.k * ph - lag + r.ph) + .25 * Math.sin(2 * ph - lag * 1.7 + r.ph));
          const off2 = r.amp * grow * (Math.sin(r.k * ph - lag - .55 + r.ph) + .25 * Math.sin(2 * ph - lag * 1.7 - .5 + r.ph));
          const lead = Math.sin(ph) * 10 * (1 - s) * .4;   // the base follows the vial's sway
          sp.push([base[0] + nx * off + lead, base[1] + ny * off]); sp2.push([base[0] + nx * off2 * 1.08 + lead, base[1] + ny * off2 * 1.08]);
        }
        const wf = (k) => (s) => r.w * k * Math.pow(Math.sin(Math.PI * Math.min(.98, .08 + s * .92)), .8) * (1 + .12 * Math.sin(ph * 2 + s * 3 + r.ph));
        const da = body(sp, wf(1)); r.a.setAttribute('d', da); twin(r.sh, da); r.b.setAttribute('d', body(sp2, wf(.62)));
      });
      // petals: drift late along wide loops (whole-number frequencies, so the loop closes), turning with their path
      petals.forEach((q) => {
        const a = ph * q.f + q.p, x = q.cx + q.rx * Math.sin(a), y = q.cy + q.ry * Math.sin(2 * a + q.p) * .8 + Math.sin(ph + q.i) * 8;
        const dx = q.rx * Math.cos(a), dy = q.ry * 1.6 * Math.cos(2 * a + q.p), ang = Math.atan2(dy, dx) * .35 + Math.sin(ph * q.f - .8 + q.p) * .5 + q.i;
        const bend = Math.sin(ph * q.f - 1.2 + q.p) * .35, sp = [];
        for (let k = 0; k < 7; k++) { const s = k / 6 - .5, cur = bend * s * s * q.len; sp.push([x + Math.cos(ang) * s * q.len - Math.sin(ang) * cur, y + Math.sin(ang) * s * q.len + Math.cos(ang) * cur]); }
        const w = (s) => q.len * .46 * Math.pow(Math.sin(Math.PI * Math.min(.97, .04 + s * .93)), .9);
        const d = body(sp, w); q.a.setAttribute('d', d); twin(q.sh, d);
        q.b.setAttribute('d', body(sp.slice(1, 6).map(([px, py]) => [px + 4, py - 3]), (s) => q.len * .26 * Math.sin(Math.PI * Math.min(.96, .05 + s * .9))));
      });
    }
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, t0 = performance.now() - (opts.start || 0) * 1000, running = !reduce, halted = false;
    const loop = (now) => { frame((now - t0) / 1000); if (running) raf = requestAnimationFrame(loop); };
    if (reduce) frame(opts.still || 6.5); else raf = requestAnimationFrame(loop);
    // pause when off screen
    if ('IntersectionObserver' in window && !reduce) new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting && !running && !halted) { running = true; raf = requestAnimationFrame(loop); } else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); } }); }).observe(svg);
    return { frame, setDark(v) { C = THEMES[v ? 'dark' : 'light']; paint(); if (reduce) frame(opts.still || 6.5); }, stop() { halted = true; running = false; cancelAnimationFrame(raf); } };
  };
  // ---------- small accents for the rest of the store ----------
  // NafhaaPetals(svg, {n, seed, w, h, dark}): a few translucent petals/leaves drifting on slow independent loops
  window.NafhaaPetals = function (svg, opts = {}) {
    let C = THEMES[opts.dark ? 'dark' : 'light'];
    const w = opts.w || 160, h = opts.h || 90, n = opts.n || 3, seed = opts.seed || 1;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('aria-hidden', 'true');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const mk = (fill, op) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('fill', fill); e.setAttribute('fill-opacity', op); svg.appendChild(e); return e; };
    const cols = ['rose', 'gold', 'sage'];
    const ps = Array.from({ length: n }, (_, i) => { const r = (k) => rnd(seed * 31 + i * 7 + k);
      return { col: cols[(seed + i) % 3], sh: mk(C.shade, .3), a: mk(C.rose, .55), b: mk(C.rose, .42), cx: w * (.18 + .64 * (n > 1 ? i / (n - 1) : .5)) + (r(1) - .5) * 14, cy: h * (.35 + r(2) * .3),
        rx: 6 + r(3) * 10, ry: 4 + r(4) * 7, len: Math.min(w, h) * (.34 + r(5) * .18), f: 1 + (i % 2), p: r(6) * TAU, base: r(7) * TAU }; });
    const paint = () => ps.forEach((q) => { q.sh.setAttribute('fill', C.shade); q.a.setAttribute('fill', C[q.col]); q.b.setAttribute('fill', C[q.col]); });
    paint();
    function frame(t) {
      const ph = (t % LOOP) / LOOP * TAU;
      ps.forEach((q) => {
        const a = ph * q.f + q.p, x = q.cx + q.rx * Math.sin(a), y = q.cy + q.ry * Math.sin(2 * a + q.p);
        const ang = q.base + Math.sin(ph * q.f - .9 + q.p) * .45, bend = Math.sin(ph * q.f - 1.4 + q.p) * .3, sp = [];
        for (let k = 0; k < 7; k++) { const s = k / 6 - .5, cur = bend * s * s * q.len; sp.push([x + Math.cos(ang) * s * q.len - Math.sin(ang) * cur, y + Math.sin(ang) * s * q.len + Math.cos(ang) * cur]); }
        const d = body(sp, (s) => q.len * .44 * Math.pow(Math.sin(Math.PI * Math.min(.97, .04 + s * .93)), .9));
        q.a.setAttribute('d', d); q.sh.setAttribute('d', d); q.sh.setAttribute('transform', 'translate(2.5,4)');
        q.b.setAttribute('d', body(sp.slice(1, 6).map(([px, py]) => [px + 2, py - 1.5]), (s) => q.len * .24 * Math.sin(Math.PI * Math.min(.96, .05 + s * .9))));
      });
    }
    return run(svg, frame, opts, () => C, (v) => { C = THEMES[v ? 'dark' : 'light']; paint(); });
  };
  // NafhaaWave(svg, {seed, dark, flip}): a soft torn-paper edge between sections (smooth curves, offset shade underneath)
  window.NafhaaWave = function (svg, opts = {}) {
    let C = THEMES[opts.dark ? 'dark' : 'light'];
    const W = 1200, H = 56, seed = opts.seed || 1;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const mk = (op) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('fill-opacity', op); svg.appendChild(e); return e; };
    const sh = mk(.3), band = mk(1);
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([-80 + i * (W + 160) / 8, H * (.42 + (rnd(seed * 13 + i) - .5) * .42)]);
    const edge = (dy) => { let d = `M${pts[0][0]},${pts[0][1] + dy}`; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + dy + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] + dy - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1] + dy}`; }
      return d + `C${W + 120},${H * 1.4} ${-120},${H * 1.4} ${pts[0][0]},${pts[0][1] + dy}Z`; };
    const paint = () => { sh.setAttribute('fill', C.shade); band.setAttribute('fill', opts.fill || C.bg2); sh.setAttribute('d', edge(5)); band.setAttribute('d', edge(0)); };
    paint(); if (opts.flip) svg.style.transform = 'scaleY(-1)';
    return { setDark(v) { C = THEMES[v ? 'dark' : 'light']; paint(); }, stop() {} };
  };
  // shared runner: time-based rAF, pauses off screen, one still frame when reduced motion
  function run(svg, frame, opts, getC, setC) {
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, running = false, halted = false; const t0 = performance.now() - (opts.start || 0) * 1000;
    const loop = (now) => { frame((now - t0) / 1000); if (running) raf = requestAnimationFrame(loop); };
    frame(opts.still || 6.5);
    if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !running && !halted) { running = true; raf = requestAnimationFrame(loop); } else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); } })).observe(svg);
    return { frame, setDark(v) { setC(v); if (reduce || !running) frame(opts.still || 6.5); }, stop() { halted = true; running = false; cancelAnimationFrame(raf); } };
  }

})();
