// Shared pictures, planes and roads. Everything drawn on stage comes from these functions and data.js.
window.Kit = (() => {
  const { clamp } = Deck, TAU = Math.PI * 2;
  const C = { ink: '#f2f0e9', muted: '#bdbbb5', rule: '#494946', ground: '#111111', yellow: '#ffd54a', one: '#86d8ca', sev: '#ff8370', bad: '#f3a6c8', grey: '#77766f', road: '#262625' };
  const lerp = (a, b, u) => a + (b - a) * u, seg = (u, a, b) => clamp((u - a) / (b - a)), pct = (v, d = 0) => (v * 100).toFixed(d) + '%', commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, hue = v => v > 0 ? C.sev : C.one;
  const line = (f, a, b, N = 160) => { let d = ''; for (let i = 0; i <= N; i++) { const [X, Y] = f(lerp(a, b, i / N)); d += (i ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); } return d; };

  /* ---------- pictures of digits ---------- */
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', code = Object.fromEntries([...A64].map((c, i) => [c, i]));
  const read = (s, k = 0, n = 256) => Float32Array.from({ length: n }, (_, i) => code[s[k * n + i]] / 63), all = (s, n = 256) => Array.from({ length: s.length / n }, (_, k) => read(s, k, n));
  const cr = (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const store = new WeakMap(), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // a smooth or a pixel-sharp sprite of one picture in one colour
  function sprite(img, color, n) {
    let m = store.get(img); if (!m) store.set(img, m = {}); const key = color + n; if (m[key]) return m[key];
    const S = 16 * n, c = canvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), [r, G, b] = rgb(color), P = (x, y) => x < 0 || y < 0 || x > 15 || y > 15 ? 0 : img[y * 16 + x];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      let v; if (n === 1) v = img[j * 16 + i]; else { const X = (i + .5) / n - .5, Y = (j + .5) / n - .5, a = Math.floor(X), e = Math.floor(Y), u = X - a, w = Y - e, R = q => cr(P(a - 1, q), P(a, q), P(a + 1, q), P(a + 2, q), u); v = cr(R(e - 1), R(e), R(e + 1), R(e + 2), w); if (n > 4) v = clamp((v - .2) / .52); }
      const k = 4 * (j * S + i); im.data[k] = r; im.data[k + 1] = G; im.data[k + 2] = b; im.data[k + 3] = 255 * clamp(v);
    }
    g.putImageData(im, 0, 0); return m[key] = c;
  }
  // one digit: x, y is the top left corner. `crisp` shows the sixteen by sixteen squares.
  function digit(g, img, x, y, size, color = C.ink, { a = 1, crisp = 0, frame = 0 } = {}) {
    if (a < .004 || size < 1) return; const was = g.globalAlpha;
    if (crisp < 1) { g.globalAlpha = was * a * (1 - crisp); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sprite(img, color, size > 90 ? 12 : size > 36 ? 4 : 1), x, y, size, size); }
    if (crisp > 0) { g.globalAlpha = was * a * crisp; g.imageSmoothingEnabled = false; g.drawImage(sprite(img, color, 1), x, y, size, size); g.imageSmoothingEnabled = true; }
    if (frame) { g.globalAlpha = was * a * frame; g.strokeStyle = C.rule; g.lineWidth = 2.5; g.strokeRect(x, y, size, size); }
    g.globalAlpha = was;
  }
  function grid(g, x, y, size, a = 1) { if (a < .004) return; g.globalAlpha = a; g.strokeStyle = 'rgba(120,118,111,.55)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = i * size / 16; g.moveTo(x + v, y); g.lineTo(x + v, y + size); g.moveTo(x, y + v); g.lineTo(x + size, y + v); } g.stroke(); g.globalAlpha = 1; }

  /* ---------- the record: 1,650 ones and sevens ---------- */
  const R = DATA.road, pics = all(R.img), pts = R.y.map((y, i) => ({ i, y: y ? 1 : -1, w: R.wide[i], h: R.high[i], f: R.f[i], side: R.side[i], img: pics[i], id: R.id[i] }));
  const guest = Object.fromEntries(Object.entries(DATA.guest).map(([k, v]) => [k, { ...v, w: v.wide, h: v.high, img: read(v.img) }])), me = guest[354], bad = guest[1814];
  const batch = DATA.batch.map(i => pts[i]);

  /* ---------- the widest road between two groups: the shortest bridge between their rubber bands ---------- */
  function hull(P) {
    const q = [...P].sort((a, b) => a.w - b.w || a.h - b.h), cross = (o, a, b) => (a.w - o.w) * (b.h - o.h) - (a.h - o.h) * (b.w - o.w), half = L => { const o = []; for (const p of L) { while (o.length > 1 && cross(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
    return q.length < 3 ? q : [...half(q), ...half(q.reverse())];
  }
  const inside = (p, H) => H.length > 2 && H.every((a, i) => { const b = H[(i + 1) % H.length]; return (b.w - a.w) * (p.h - a.h) - (b.h - a.h) * (p.w - a.w) >= 0; });
  function road(P) {
    const A = hull(P.filter(p => p.y < 0)), B = hull(P.filter(p => p.y > 0)); if (!A.length || !B.length || A.some(p => inside(p, B)) || B.some(p => inside(p, A))) return null;
    let best = null; const take = (d, one, sev) => { if (!best || d < best.d - 1e-12) best = { d, one, sev }; };
    const near = (p, a, b) => { const dw = b.w - a.w, dh = b.h - a.h, L = dw * dw + dh * dh, u = L ? clamp(((p.w - a.w) * dw + (p.h - a.h) * dh) / L) : 0, q = { w: a.w + u * dw, h: a.h + u * dh }; return [Math.hypot(p.w - q.w, p.h - q.h), u < 1e-9 ? [[a, 1]] : u > 1 - 1e-9 ? [[b, 1]] : [[a, 1 - u], [b, u]]]; };
    for (const p of A) B.forEach((a, i) => { const [d, m] = near(p, a, B[(i + 1) % B.length]); take(d, [[p, 1]], m); });
    for (const p of B) A.forEach((a, i) => { const [d, m] = near(p, a, A[(i + 1) % A.length]); take(d, m, [[p, 1]]); });
    const at = m => m.reduce((o, [p, c]) => ({ w: o.w + c * p.w, h: o.h + c * p.h }), { w: 0, h: 0 }), p = at(best.one), q = at(best.sev), k = 2 / best.d ** 2, w = [k * (q.w - p.w), k * (q.h - p.h)], b = -(w[0] * (p.w + q.w) + w[1] * (p.h + q.h)) / 2;
    return { p, q, w, b, width: best.d, sv: [...best.one, ...best.sev].map(([z, c]) => ({ z, c, a: c * k })) };
  }
  const score = (r, p) => r.w[0] * p.w + r.w[1] * p.h + r.b;
  // blend two roads by turning and sliding, never by averaging weights
  function between(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const f = r => { const n = Math.hypot(...r.w); return [Math.atan2(r.w[1], r.w[0]), -r.b / n, 2 / n]; }, A = f(a), B = f(b), t = lerp(A[0], B[0], u), c = lerp(A[1], B[1], u), W = lerp(A[2], B[2], u), n = 2 / W; return { w: [n * Math.cos(t), n * Math.sin(t)], b: -c * n, width: W, sv: [] }; }
  // all straight lines that leave at least r of room on both sides: tilts t0..t1, and an interval of positions for each
  function fan(P, r) {
    const one = P.filter(p => p.y < 0), sev = P.filter(p => p.y > 0), gap = t => { const c = Math.cos(t), s = Math.sin(t); return [Math.max(...one.map(p => p.w * c + p.h * s)), Math.min(...sev.map(p => p.w * c + p.h * s))]; };
    const best = road(P), t = Math.atan2(best.w[1], best.w[0]), ok = a => { const [u, v] = gap(a); return v - u >= 2 * r - 1e-9; }, edge = d => { let a = 0, b = Math.PI / 2; if (!ok(t)) return t; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; ok(t + d * m) ? a = m : b = m; } return t + d * a; };
    const t0 = edge(-1), t1 = edge(1); return (u, v) => { const a = lerp(t0, t1, u), [lo, hi] = gap(a), c = lerp(lo + r, Math.max(lo + r, hi - r), v); return { t: a, c }; };
  }

  /* ---------- the plane of two measurements ---------- */
  const BOX = { x: 170, y: 60, w: 830, h: 850 }, NEAR = { w: 2.3, h: .88, s: 214 }, FAR = { w: 2.42, h: .6, s: 146 };
  const view = (v = NEAR, box = BOX) => ({ ...v, box, X: w => box.x + box.w / 2 + (w - v.w) * v.s, Y: h => box.y + box.h / 2 - (h - v.h) * v.s });
  const mix = (a, b, u) => { const s = a.s * (b.s / a.s) ** u, k = a.s === b.s ? u : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s); return view({ w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), s }); };
  const clip = (g, v) => { g.save(); g.beginPath(); g.rect(v.box.x, v.box.y, v.box.w, v.box.h); g.clip(); };
  // sevens are filled, ones are open
  function dot(g, X, Y, y, r = 11, a = 1, col) { if (a < .004) return; const was = g.globalAlpha; g.globalAlpha = was * a; g.beginPath(); g.arc(X, Y, r, 0, TAU); if (y > 0) { g.fillStyle = col || C.sev; g.fill(); } else { g.fillStyle = C.ground; g.fill(); g.strokeStyle = col || C.one; g.lineWidth = Math.max(1.4, r * .34); g.stroke(); } g.globalAlpha = was; }
  const dots = (g, v, P, r = 11, a = 1) => { for (const p of P) dot(g, v.X(p.w), v.Y(p.h), p.y, r, typeof a === 'function' ? a(p) : a); };
  function ring(g, X, Y, r, a = 1, col = C.yellow, lw = 4) { if (a < .004) return; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  const star = (g, X, Y, r = 13, a = 1) => { if (a < .004) return; g.globalAlpha = a; g.fillStyle = C.yellow; g.strokeStyle = C.ground; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; };
  // a straight line {t, c}: all points whose distance along the direction t is c
  function straight(g, v, { t, c }, col = C.yellow, lw = 4, a = 1, dash) { if (a < .004) return; const ct = Math.cos(t), st = Math.sin(t), x = c * ct, y = c * st, L = 9; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); g.moveTo(v.X(x - L * st), v.Y(y + L * ct)); g.lineTo(v.X(x + L * st), v.Y(y - L * ct)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  const polar = r => { const n = Math.hypot(...r.w); return { t: Math.atan2(r.w[1], r.w[0]), c: -r.b / n, half: 1 / n }; };
  // a road drawn as a road: two kerbs and a dashed middle line
  function drive(g, v, r, { a = 1, open = 1, mid = 1 } = {}) {
    if (a < .004 || !r) return; const { t, c, half } = polar(r), ct = Math.cos(t), st = Math.sin(t), L = 9, e = half * open, P = (d, l) => [v.X((c + d) * ct - l * st), v.Y((c + d) * st + l * ct)];
    g.globalAlpha = a; g.fillStyle = C.road; g.beginPath(); [[-e, -L], [-e, L], [e, L], [e, -L]].forEach((q, i) => i ? g.lineTo(...P(...q)) : g.moveTo(...P(...q))); g.fill(); g.globalAlpha = 1;
    straight(g, v, { t, c: c - e }, C.ink, 3.5, a); straight(g, v, { t, c: c + e }, C.ink, 3.5, a); straight(g, v, { t, c }, C.yellow, 5, a * mid, [30, 22]);
  }
  function axes(x, names = ['width, pixels', 'balance point, pixels above the middle']) {
    const g = x.g(), fr = x.svg('rect', { fill: 'none', stroke: C.rule, 'stroke-width': 3 }, g), tk = x.g('', g), a = x.svg('text', { class: 'lab', 'text-anchor': 'middle' }, g, names[0]), b = x.svg('text', { class: 'lab', 'text-anchor': 'middle' }, g, names[1]); let was = '';
    return (v, on = 1, step = 1) => {
      x.op(g, on); if (on < .004) return; const q = v.box, key = [q.x, q.y, q.w, q.h, v.w, v.h, v.s].join(); if (key === was) return; was = key;
      x.at(fr, { x: q.x, y: q.y, width: q.w, height: q.h }); x.at(a, { x: q.x + q.w / 2, y: q.y + q.h + 92 }); x.at(b, { transform: `translate(${q.x - 74} ${q.y + q.h / 2}) rotate(-90)` }); tk.replaceChildren();
      for (let t = -4; t <= 6; t += step) { const X = v.X(t), Y = v.Y(t), n = String(t).replace('-', '−'); if (X > q.x + 14 && X < q.x + q.w - 8) { x.svg('line', { x1: X, x2: X, y1: q.y + q.h, y2: q.y + q.h + 12, stroke: C.rule, 'stroke-width': 3 }, tk); x.svg('text', { class: 'tick', 'text-anchor': 'middle', x: X, y: q.y + q.h + 44 }, tk, n); } if (Y > q.y + 14 && Y < q.y + q.h - 8) { x.svg('line', { x1: q.x - 12, x2: q.x, y1: Y, y2: Y, stroke: C.rule, 'stroke-width': 3 }, tk); x.svg('text', { class: 'tick', 'text-anchor': 'end', x: q.x - 20, y: Y + 10 }, tk, n); } }
    };
  }
  const legend = (x, X = 1100, Y = 110, A = 'sevens', B = 'ones') => { const g = x.g(); x.svg('circle', { cx: X + 12, cy: Y - 11, r: 12, fill: C.sev }, g); x.svg('text', { x: X + 36, y: Y, class: 'lab', fill: C.sev }, g, A); const q = X + 78 + A.length * 17; x.svg('circle', { cx: q, cy: Y - 11, r: 10.5, fill: 'none', stroke: C.one, 'stroke-width': 4 }, g); x.svg('text', { x: q + 24, y: Y, class: 'lab', fill: C.one }, g, B); return g; };
  const sheetOn = x => { const c = x.canvas(0, 0, 1920, 1080, 1.5), g = c.getContext('2d'); return () => { g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); return g; }; };
  // horizontal bars with a name above and a share beside
  function bar(x, X, Y, name, v, full, { col = C.grey, W = 620, d = 1, text } = {}) { const g = x.g(); x.svg('text', { x: X, y: Y - 18, class: 'lab' }, g, name); const r = x.svg('rect', { x: X, y: Y, height: 52, fill: col, width: 1 }, g), t = x.svg('text', { y: Y + 40, class: 'big' }, g, ''); return (a, u = 1) => { x.op(g, a); const w = Math.max(2, v / full * W * u); x.at(r, { width: w }); x.at(t, { x: X + w + 20 }); t.textContent = text ? text(v * u) : pct(v * u, d); }; }
  return { C, lerp, seg, pct, commas, rgba, rgb, hue, line, read, all, canvas, sprite, digit, grid, R, pts, guest, me, bad, batch, hull, road, score, between, fan, BOX, NEAR, FAR, view, mix, clip, dot, dots, ring, star, straight, polar, drive, axes, legend, sheetOn, bar, TAU, cr };
})();
