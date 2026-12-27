// Shared pictures: the tumor map, the strip of folds and the code panels. All data come from data.js.
window.Kit = (() => {
  const { clamp, ease } = Deck, TAU = Math.PI * 2, D = DATA;
  const C = { ink: '#f2f0e9', muted: '#bdbbb5', rule: '#494946', ground: '#111111', yellow: '#ffd54a', ben: '#86d8ca', mal: '#ff8370', bad: '#f3a6c8', grey: '#77766f' };
  const lerp = (a, b, u) => a + (b - a) * u, seg = (u, a, b) => clamp((u - a) / (b - a)), pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const sheet = x => { const c = x.canvas(0, 0, 1920, 1080), g = c.getContext('2d'); return () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); return g; }; };

  /* ---------- the tumors ---------- */
  const [x0, x1, y0, y1, W, H] = D.box, P = D.z.map(([a, b], i) => ({ i, a, b, y: D.y[i], wrong: D.wrong[i], fold: Math.floor(i / 91) }));
  function dot(g, X, Y, y, r = 7, a = 1) {                       // malignant is filled, benign is open
    if (a < .01) return; const was = g.globalAlpha; g.globalAlpha = was * a; g.beginPath(); g.arc(X, Y, r, 0, TAU);
    if (y) { g.fillStyle = C.ground; g.fill(); g.lineWidth = Math.max(1.6, r * .34); g.strokeStyle = C.ben; g.stroke(); } else { g.fillStyle = C.mal; g.fill(); }
    g.globalAlpha = was;
  }
  function ring(g, X, Y, r, color, a = 1, w = 4) { if (a < .01) return; const was = g.globalAlpha; g.globalAlpha = was * a; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.stroke(); g.globalAlpha = was; }

  /* ---------- the vote map: coral where the model says malignant, teal where it says benign ---------- */
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const maps = D.maps.map(raw), hid = raw(D.hidmap), SW = 804, SH = 768, face = canvas(SW, SH), fg = face.getContext('2d'), img = fg.createImageData(SW, SH), [R0, G0, B0] = [17, 17, 17], M = rgb(C.mal), T = rgb(C.ben);
  const col = Array.from({ length: SW }, (_, i) => { const v = Math.max(0, Math.min(W - 1.001, (i + .5) * W / SW - .5)); return [Math.floor(v), v % 1]; }); let key = '';
  const tint = (p, d, k) => { const t = clamp((p - 100) / 5 + .5), m = .15 + .2 * Math.abs(p - 100) / 100; d[k] = lerp(R0, lerp(M[0], T[0], t), m); d[k + 1] = lerp(G0, lerp(M[1], T[1], t), m); d[k + 2] = lerp(B0, lerp(M[2], T[2], t), m); d[k + 3] = 255; };
  function surface(a, b, u, id) {
    const k = id + u.toFixed(4); if (k === key) return face; key = k;
    const F = u <= 0 ? a : u >= 1 ? b : Float32Array.from(a, (v, i) => lerp(v, b[i], u));
    for (let j = 0, k = 0; j < SH; j++) {
      const v = Math.max(0, Math.min(H - 1.001, (j + .5) * H / SH - .5)), r = Math.floor(v) * W, w = v % 1;
      for (let i = 0; i < SW; i++, k += 4) { const [c, s] = col[i], q = r + c; tint((F[q] * (1 - s) + F[q + 1] * s) * (1 - w) + (F[q + W] * (1 - s) + F[q + W + 1] * s) * w, img.data, k); }
    }
    fg.putImageData(img, 0, 0); return face;
  }
  const byK = k => { const a = Math.min(maps.length - 2, Math.floor(k)); return surface(maps[a], maps[a + 1], k - a, 'k' + a + '/'); };
  const toHidden = u => surface(maps[0], hid, u, 'h');
  // an exact close-up of the one-neighbor map around a point
  function closeup(p, half, n = 420) {
    const c = canvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), near = P.filter(q => Math.hypot(q.a - p.a, q.b - p.b) < half * 4);
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const a = p.a + ((i + .5) / n * 2 - 1) * half, b = p.b - ((j + .5) / n * 2 - 1) * half; let best = 1e9, y = 0; for (const q of near) { const d = (q.a - a) ** 2 + (q.b - b) ** 2; if (d < best) { best = d; y = q.y; } } tint(y * 200, im.data, k); }
    g.putImageData(im, 0, 0); return c;
  }
  const BOX = { x: 150, y: 60, w: 890, h: 850 }, WIDE = { x: 985, y: -60, w: 1257, h: 1200 }, at = (r, p) => [r.x + (p.a - x0) / (x1 - x0) * r.w, r.y + (y1 - p.b) / (y1 - y0) * r.h];
  const rect = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u) });
  function axes(x) {
    const G = x.g(), X = v => BOX.x + ((v - D.mean[0]) / D.sd[0] - x0) / (x1 - x0) * BOX.w, Y = v => BOX.y + (y1 - (v - D.mean[1]) / D.sd[1]) / (y1 - y0) * BOX.h;
    for (const v of [10, 15, 20, 25]) x.svg('text', { x: X(v), y: BOX.y + BOX.h + 38, class: 'tick', 'text-anchor': 'middle' }, G, String(v));
    for (const v of [10, 15, 20, 25, 30, 35]) x.svg('text', { x: BOX.x - 16, y: Y(v) + 10, class: 'tick', 'text-anchor': 'end' }, G, String(v));
    x.svg('text', { x: BOX.x + BOX.w / 2, y: BOX.y + BOX.h + 84, class: 'lab', 'text-anchor': 'middle' }, G, 'cell nucleus radius');
    x.svg('text', { x: 0, y: 0, class: 'lab', 'text-anchor': 'middle', transform: `translate(66 ${BOX.y + BOX.h / 2}) rotate(-90)` }, G, 'texture'); return G;
  }
  const legend = (x, X, Y) => x.html(X, Y, 'lab', `<i class="key" style="background:${C.mal};border-color:${C.mal}"></i>malignant &emsp;<i class="key" style="border-color:${C.ben}"></i>benign`);

  /* ---------- five pieces of 91 ---------- */
  const PC = 13, PR = 7;
  function piece(g, f, X, Y, s, { a = 1, mark = 0, frame = 0, blind = 0 } = {}) {   // s is the spacing of the dots
    if (a < .01) return; const was = g.globalAlpha; g.globalAlpha = was * a;
    for (let i = 0; i < 91; i++) { const p = P[f * 91 + i], u = X + (i % PC + .5) * s, v = Y + (Math.floor(i / PC) + .5) * s; dot(g, u, v, p.y, s * .33); if (mark && p.wrong) ring(g, u, v, s * .56, C.yellow, mark, Math.max(2, s * .16)); }
    g.globalAlpha = was; if (frame > .01) { g.globalAlpha = was * frame; g.strokeStyle = C.yellow; g.lineWidth = 4; g.strokeRect(X - 7, Y - 7, PC * s + 14, PR * s + 14); g.globalAlpha = was; }
  }
  // dots piled up over an axis, `wide` to a row
  function pile(vals, bin, wide) { const n = {}; return vals.map(v => { const b = Math.round(v / bin), i = n[b] = (n[b] ?? -1) + 1; return { v: b * bin, c: i % wide - (wide - 1) / 2, r: Math.floor(i / wide) }; }); }

  /* ---------- code ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function paintCode(src, hot = []) {
    return src.split('\n').map(l => {
      if (/^(from|import) /.test(l)) return `<span class="imp">${esc(l)}</span>`;
      const [body, com] = l.split(/(?=#)/); let h = esc(body).replace(/"[^"]*"/g, m => `<span class="str">${m}</span>`);
      for (const w of hot) h = h.split(w).join(`<span class="hot">${w}</span>`);
      return h + (com ? `<span class="com">${esc(com)}</span>` : '');
    }).join('\n');
  }
  const code = (x, X, Y, name, hot, size) => { const el = x.html(X, Y, 'code', paintCode(D.code[name].src, hot)); el.style.transform = 'none'; if (size) el.style.fontSize = size + 'px'; return el; };
  const out = (x, X, Y, name) => { const el = x.html(X, Y, 'out', esc(D.code[name].out)); el.style.transform = 'none'; return el; };
  return { C, D, P, TAU, clamp, ease, lerp, seg, pct, mix, canvas, sheet, dot, ring, byK, toHidden, closeup, BOX, WIDE, at, rect, axes, legend, piece, pile, code, out, PC, PR, scale: [x0, x1, y0, y1] };
})();
