(() => {
  const K = Kit, { C, lerp, seg, pct } = K, { clamp, ease } = Deck, R = String.raw, S = SRC, SC = DATA.score, NT = DATA.n[1], NL = DATA.n[0], me = K.me, bad = K.bad, TAU = K.TAU;

  /* ---------- the same answer without writing the products down ---------- */
  Deck.add({
    id: 'trick', name: 'The kernel trick', sources: [S.cv, S.lfd15, S.ng, S.mit],
    frames: [
      { xy: 1, long: 0, dot: 0, short: 0, gen: 0, legal: 0 },
      { long: 1, _d: 1900 },
      { dot: 1, _d: 1500 },
      { short: 1, _d: 2000 },
      { xy: 0, long: 0, dot: 0, short: 0, gen: 1, _d: 1900, _t: { xy: [0, .3], long: [0, .3], dot: [0, .3], short: [0, .3], gen: [.35, 1] } },
      { gen: 2, legal: 1, _d: 2000, _t: { gen: [0, .3], legal: [.35, 1] } }
    ],
    build(x) {
      const T = (X, Y, t, n = 60, a) => x.tex(X, Y, t, n, a), xy = [T(190, 250, R`\hot{x}=(2,\,1)`, 70), T(190, 420, R`\one{z}=(3,\,1)`, 70)];
      const up = x.html(760, 120, 'lab', 'write out every product of two'), l1 = T(760, 250, R`(\hot{2^2},\ \sqrt2\cdot\hot{2\cdot1},\ \hot{1^2})`, 58), l2 = T(760, 420, R`(\one{3^2},\ \sqrt2\cdot\one{3\cdot1},\ \one{1^2})`, 58), dt = T(1810, 335, R`36+12+1=\mathbf{49}`, 58, 'right'), ln = x.g();
      x.svg('line', { x1: 190, x2: 1790, y1: 590, y2: 590, stroke: C.rule, 'stroke-width': 3 }, ln); const s1 = x.html(760, 690, 'lab', 'multiply once, then square'), s2 = T(760, 810, R`(\hot{2}\cdot\one{3}+\hot{1}\cdot\one{1})^2=7^2=\mathbf{49}`, 66);
      const g1 = T(960, 300, R`\hot{k(x,z)}\;=\;\underbrace{(x\cdot z)^{d}}_{\text{one dot product}}\;=\;\underbrace{\phi(x)\cdot\phi(z)}_{\text{every product of }d\text{ pixels}}`, 72, 'center'), g2 = T(960, 640, R`f(x)=\sum_i\alpha_i\,y_i\,\hot{k(x_i,x)}+b`, 78, 'center'), g3 = x.html(960, 830, 'lab', 'degree 7: 256 multiplications and one power, in place of 15.5 trillion products', 'center');
      const h1 = T(960, 280, R`\Bigl\|\sum_i c_i\,\phi(x_i)\Bigr\|^2=\sum_{i,j}c_i\,c_j\,\hot{k(x_i,x_j)}\;\ge\;0`, 78, 'center'), h2 = x.say(960, 640, 1400, 'A kernel is legal if no choice of weights<br>makes this <b>squared length</b> negative.', 62);
      return s => {
        for (const e of xy) x.op(e, s.xy); for (const e of [up, l1, l2]) x.op(e, s.long); x.op(dt, s.dot); x.op(ln, s.short); x.op(s1, s.short); x.op(s2, s.short * 2 - 1);
        const v = s.gen > 1 ? 1 - (s.gen - 1) * 1.6 : s.gen; x.op(g1, v); x.op(g2, s.gen > 1 ? v : s.gen * 2 - 1); x.op(g3, s.gen > 1 ? v : s.gen * 3 - 2); x.op(h1, s.legal); x.op(h2, s.legal * 2 - 1);
      };
    }
  });

  /* ---------- likeness that fades with distance ---------- */
  const M = DATA.mid, RS = M.ras.map(r => ({ ...r, v: K.read(r.f, 0, M.nx * M.ny).map(v => v * 2 - 1) })), LG = RS.map(r => Math.log10(r.g)), [w0, w1, h0, h1] = M.box, off = K.canvas(M.nx * 4, M.ny * 4);
  const field = l => { const i = clamp((l - LG[0]) / (LG[1] - LG[0]), 0, RS.length - 1.0001), j = Math.floor(i), u = i - j; return { j, u, near: Math.round(i), at: k => lerp(RS[j].v[k], RS[j + 1].v[k], u) }; };
  Deck.add({
    id: 'gauss', name: 'Likeness fades with distance', sources: [S.ng, S.lfd15, S.burges, S.usps],
    frames: [
      { bump: 1, map: 0, g: -.7, show: 0 },
      { map: 1, bump: 0, _d: 2200, _t: { bump: [0, .3], map: [.3, 1] } },
      { show: 1, g: 2.31, _d: 5200, _t: { show: [0, .12], g: [.15, 1] } },
      { g: -.7, _d: 2600 }
    ],
    build(x) {
      const cl = K.sheetOn(x), box = { x: 230, y: 60, w: 523, h: 850 }, v = K.view({ w: (w0 + w1) / 2, h: (h0 + h1) / 2, s: 163.4 }, box), ax = K.axes(x), eq = x.tex(960, 170, R`k(x,z)=e^{-\gamma\,\|x-z\|^2}`, 76), nt = x.html(960, 285, 'lab', '1 when two digits match, near 0 when they are far apart'), fk = x.tex(960, 665, R`f(x)=\sum_i\alpha_i\,y_i\,k(x_i,x)+b`, 54), rd = x.html(960, 520, 'lab', ''), hid = x.html(1380, 520, 'lab', ''); for (const e of [rd, hid]) e.style.lineHeight = 1.5;
      x.slider({ x: 960, y: 830, w: 640, label: 'how fast likeness fades, <i>γ</i>', key: 'g', show: 'show', min: -1.3, max: 2.31, step: .01, fmt: v => { const n = 10 ** v; return n < 1 ? n.toFixed(2) : n < 10 ? n.toFixed(1) : n.toFixed(0); } });
      const lg = x.g(); x.svg('circle', { cx: 972, cy: 389, r: 12, fill: C.sev }, lg); x.svg('text', { x: 996, y: 400, class: 'lab', fill: C.sev }, lg, 'eights'); x.svg('circle', { cx: 1140, cy: 389, r: 10.5, fill: 'none', stroke: C.one, 'stroke-width': 4 }, lg); x.svg('text', { x: 1164, y: 400, class: 'lab', fill: C.one }, lg, 'sixes and nines'); let was = null;
      const HOT = [K.MID.find(p => p.d === 8 && Math.abs(p.w - 2.5) < .1 && Math.abs(p.h - .2) < .15), K.MID.find(p => p.d === 9 && Math.abs(p.h - 1.7) < .1 && p.w > 2.2), K.MID.find(p => p.d === 6 && Math.abs(p.h + 1.8) < .1 && p.w > 2)];
      return s => {
        const g = cl(); ax(v); K.clip(g, v); const F = field(s.g);
        if (s.map > 0 || was === null) {
          if (was !== s.g) { was = s.g; const q = off.getContext('2d'), W = off.width, H = off.height, im = q.createImageData(W, H), A = K.rgb(C.sev), B = K.rgb(C.one); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const X = i / (W - 1) * (M.nx - 1), Y = (H - 1 - j) / (H - 1) * (M.ny - 1), a = Math.min(M.nx - 2, X | 0), b = Math.min(M.ny - 2, Y | 0), u = X - a, t = Y - b, k = b * M.nx + a, z = lerp(lerp(F.at(k), F.at(k + 1), u), lerp(F.at(k + M.nx), F.at(k + M.nx + 1), u), t), c = z > 0 ? A : B, o = 4 * (j * W + i); if (Math.abs(z) < .035) { im.data[o] = 255; im.data[o + 1] = 213; im.data[o + 2] = 74; im.data[o + 3] = 255; } else { im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 20 + 70 * Math.min(1, Math.abs(z) * 1.6); } } q.putImageData(im, 0, 0); }
          g.globalAlpha = s.map; g.imageSmoothingEnabled = true; g.drawImage(off, v.X(w0), v.Y(h1), v.X(w1) - v.X(w0), v.Y(h0) - v.Y(h1)); g.globalAlpha = 1;
        }
        if (s.bump > 0) for (const p of HOT) { const X = v.X(p.w), Y = v.Y(p.h), gm = 1.6, rr = 2.2 * v.s, gr = g.createRadialGradient(X, Y, 0, X, Y, rr); for (let i = 0; i <= 12; i++) { const d = i / 12 * 2.2; gr.addColorStop(i / 12, K.rgba(K.hue(p.y), .6 * Math.exp(-gm * d * d))); } g.globalAlpha = s.bump; g.fillStyle = gr; g.fillRect(X - rr, Y - rr, 2 * rr, 2 * rr); g.globalAlpha = 1; }
        for (const p of K.MID) K.dot(g, v.X(p.w), v.Y(p.h), p.y, 5, lerp(.18, .75, s.map)); if (s.bump > 0) for (const p of HOT) K.dot(g, v.X(p.w), v.Y(p.h), p.y, 13, s.bump); g.restore();
        const r = RS[F.near]; rd.innerHTML = `wrong on these 1,850<br><span class="read">${pct(r.seen, 1)}</span>`; hid.innerHTML = `wrong when hidden<br><span class="read" style="color:${C.bad}">${pct(r.hid, 1)}</span>`; x.op(fk, s.map * 2 - 1); x.op(rd, s.map * 2 - 1); x.op(hid, s.map * 2 - 1);
      };
    }
  });

  /* ---------- the price C is chosen by hidden digits ---------- */
  const HD = SC.hidden;
  Deck.add({
    id: 'price', name: 'Hidden digits choose', sources: [S.lfd14, S.shew4, S.usps],
    frames: [
      { t: 0 },
      { t: 1, _d: 3000 }
    ],
    build(x) {
      const cl = K.sheetOn(x), X = c => 300 + (Math.log10(c) + 2) * 345, Y = e => 830 - e * 5400, ax = x.g(), cap = x.html(1000, 170, 'lab', 'ten machines, products of four pixels'); for (const e of [0, .05, .1]) { x.svg('line', { x1: 200, x2: 1720, y1: Y(e), y2: Y(e), stroke: C.rule, 'stroke-width': 2 }, ax); x.svg('text', { class: 'tick', 'text-anchor': 'end', x: 184, y: Y(e) + 10 }, ax, pct(e)); } HD.forEach(([c]) => x.svg('text', { class: 'tick', 'text-anchor': 'middle', x: X(c), y: 880 }, ax, String(c))); x.svg('text', { class: 'lab', 'text-anchor': 'middle', x: 960, y: 950 }, ax, 'price C'); x.svg('text', { class: 'lab', 'text-anchor': 'middle', transform: 'translate(82 550) rotate(-90)' }, ax, 'hidden training digits read wrong');
      const lb = x.html((X(10) + X(100)) / 2, Y(HD[6][1] / NL) - 60, 'lab halo2', pct(HD[6][1] / NL, 1), 'center'), l0 = x.html(X(.01) + 34, Y(HD[0][1] / NL), 'lab halo2', pct(HD[0][1] / NL, 1)); lb.style.color = C.yellow;
      return s => {
        const g = cl(), P = HD.map(([c, w]) => [X(c), Y(w / NL)]), n = s.t * (P.length - 1); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); P.forEach(([a, b], i) => { if (i <= n) i ? g.lineTo(a, b) : g.moveTo(a, b); else if (i - n < 1) { const u = n - i + 1, q = P[i - 1]; g.lineTo(lerp(q[0], a, u), lerp(q[1], b, u)); } }); g.stroke(); P.forEach(([a, b], i) => { if (i <= n + .01) { g.fillStyle = i > 5 ? C.yellow : C.ink; g.beginPath(); g.arc(a, b, i > 5 ? 14 : 10, 0, TAU); g.fill(); } }); x.op(lb, s.t * 6 - 5); x.op(l0, 1); x.op(cap, 1);
      };
    }
  });

  /* ---------- the published chart ---------- */
  const PUB = [12, 4.7, 4.4, 4.3, 4.3, 4.2, 4.3], DG = SC.degree;
  Deck.add({
    id: 'flat', name: 'Who buys dinner?', sources: [S.cv, S.mit, S.usps],
    frames: [
      { net: 1, n: 1, ours: 0, many: 0, sv: 0 },
      { n: 2, _d: 1600 },
      { n: 7, many: 1, _d: 4200, _lin: ['n'] },
      { ours: 1, sv: 1, _d: 2200, _t: { ours: [0, .45], sv: [.5, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), X = d => 300 + (d - 1) * 215, Y = e => 800 - e * 52, a = x.g(), nl = x.html(1640, Y(5.1) - 34, 'lab', 'LeNet1, a neural network, 5.1%', 'right'), pl = x.html(1640, Y(2.5) + 34, 'lab', 'people, 2.5%', 'right'); nl.style.color = C.bad;
      for (const e of [0, 5, 10]) { x.svg('line', { x1: 200, x2: 1660, y1: Y(e), y2: Y(e), stroke: C.rule, 'stroke-width': 2 }, a); x.svg('text', { class: 'tick', 'text-anchor': 'end', x: 184, y: Y(e) + 10 }, a, e + '%'); }
      x.svg('text', { class: 'lab', 'text-anchor': 'middle', transform: 'translate(82 500) rotate(-90)' }, a, 'new digits read wrong'); for (let d = 1; d <= 7; d++) x.svg('text', { class: 'tick', 'text-anchor': 'middle', x: X(d), y: 846 }, a, String(d)); x.svg('text', { class: 'lab', x: 1700, y: 846 }, a, 'degree');
      const v = PUB.map((e, i) => x.html(X(i + 1), i ? Y(e) + 46 : Y(e) - 48, 'lab halo2', e.toFixed(1) + '%', 'center')), cn = K.CNT.map((c, i) => x.html(X(i + 1), 905, 'lab', K.short(c).replace(' ', '<br>'), 'center')), cl2 = x.html(1700, 905, 'lab', 'products'), k = x.html(1080, 130, 'lab', `<span style="color:${C.yellow}">Cortes and Vapnik, 1995</span><br><span class="oursk">ten machines trained for this lecture</span>`), km = x.g(), km1 = x.svg('circle', { cx: 1046, cy: 104, r: 12, fill: C.yellow }, km), km2 = x.svg('rect', { x: 1035, y: 145, width: 22, height: 22, fill: C.ground, stroke: C.ink, 'stroke-width': 4 }, km), sv = DG.map((d, i) => x.html(X(i + 1), 985, 'lab', K.commas(Math.round(d.sv)), 'center')), sl = x.html(1700, 985, 'lab', 'support<br>vectors'); k.style.lineHeight = 1.6; for (const e of cn) e.style.lineHeight = 1.2; sl.style.lineHeight = 1.2; const ok = k.querySelector('.oursk');
      return s => {
        const g = cl(); if (s.net > 0) { g.globalAlpha = s.net; g.lineWidth = 4; for (const [e, c] of [[5.1, C.bad], [2.5, C.ink]]) { g.strokeStyle = c; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(200, Y(e)); g.lineTo(lerp(200, 1660, ease(s.net)), Y(e)); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; } x.op(nl, s.net * 2 - 1); x.op(pl, s.net * 2 - 1);
        g.strokeStyle = C.yellow; g.lineWidth = 5; g.beginPath(); for (let d = 1; d <= s.n + 1e-6; d += .05) { const i = Math.min(5, Math.floor(d - 1)), u = d - 1 - i, y = Y(lerp(PUB[i], PUB[i + 1], clamp(u))); d === 1 ? g.moveTo(X(1), y) : g.lineTo(X(d), y); } g.stroke();
        PUB.forEach((e, i) => { const on = clamp((s.n - i - 1) * 6 + 1); if (on > 0) { g.globalAlpha = on; g.fillStyle = C.yellow; g.beginPath(); g.arc(X(i + 1), Y(e), 13, 0, TAU); g.fill(); g.globalAlpha = 1; } x.op(v[i], i < 2 ? on : on * (1 - s.ours)); if (i === 1) x.op(v[1], on); x.op(cn[i], i < s.n - .999 || s.many ? clamp(on) * (s.many ? 1 : i < 2 ? 1 : 0) : 0); });
        x.op(cl2, 1); DG.forEach((d, i) => { if (s.ours > 0) { g.globalAlpha = s.ours; g.strokeStyle = C.ink; g.lineWidth = 4; g.fillStyle = C.ground; g.beginPath(); g.rect(X(i + 1) - 11, Y(100 * d.wrong / NT) - 11, 22, 22); g.fill(); g.stroke(); g.globalAlpha = 1; } x.op(sv[i], s.sv); }); x.op(sl, s.sv); x.op(ok, s.ours); x.op(km2, s.ours); x.op(k, 1);
      };
    }
  });

  /* ---------- the limit at work ---------- */
  const D4 = DG[3];
  Deck.add({
    id: 'limit', name: 'The limit, again', sources: [S.cv, S.lfd14, S.usps],
    frames: [
      { a: 1, b: 0 },
      { b: 1, _d: 1300 }
    ],
    build(x) {
      const cl = K.sheetOn(x), b1 = K.bar(x, 180, 420, `limit: ${Math.round(D4.sv)} support vectors out of ${K.commas(NL)} digits`, D4.sv / NL, .09, { W: 1300, d: 1, col: C.yellow }), b2 = K.bar(x, 180, 660, 'measured on 2,007 new digits', D4.one, .09, { W: 1300, d: 1 }), h = x.html(180, 260, 'lab quiet', 'one machine, products of four pixels: is it this digit or not?');
      return s => { cl(); b1(s.a, ease(s.a)); b2(s.b, ease(s.b)); x.op(h, 1); };
    }
  });

  Deck.add({
    id: 'transfer', name: 'Forty patients', sources: [S.lfd14, S.cv],
    frames: [
      { a: 0 },
      { a: 1, _d: 1900 }
    ],
    build(x) {
      const cl = K.sheetOn(x), t = x.html(1060, 350, 'lab', '<span class="read">40 patients</span><br>7,000 readings each<br><span class="read">0 training mistakes</span>'), n = x.html(1060, 545, 'lab', `<span class="read" style="color:${C.yellow}">34 support vectors</span>`), l = x.tex(1060, 720, R`\text{limit}=\frac{34}{40}=\hot{85\%}`, 74); t.style.lineHeight = 1.75;
      return s => { const g = cl(); for (let i = 0; i < 40; i++) { const X = 220 + (i % 8) * 92, Y = 290 + Math.floor(i / 8) * 110; K.dot(g, X, Y, i % 2 ? 1 : -1, 22); if (![6, 13, 19, 26, 31, 37].includes(i)) K.ring(g, X, Y, 36, s.a, C.yellow, 4); } x.op(t, 1); x.op(n, s.a * 2); x.op(l, s.a * 2 - 1); };
    }
  });

  /* ---------- scrambled pixels ---------- */
  const PERM = DATA.ten.perm, TO = new Int16Array(256); PERM.forEach((from, to) => TO[from] = to);
  Deck.add({
    id: 'scramble', name: 'Scrambled pixels', sources: [S.cv, S.usps],
    frames: [
      { mix: 0, res: 0, why: 0 },
      { mix: 1, _d: 4200 },
      { res: 1, _d: 1500 },
      { why: 1, _d: 1700 }
    ],
    build(x) {
      const cl = K.sheetOn(x), Z = 300, q = Z / 16, b1 = x.html(180, 890, 'lab', `trained and tested as written<br><span class="read">83 of 2,007 wrong</span>`), b2 = x.html(760, 890, 'lab', `trained and tested scrambled<br><span class="read" style="color:${C.yellow}">83 of 2,007 wrong</span>`), b3 = x.html(1340, 890, 'lab', 'digits answered differently<br><span class="read">none</span>'), eq = x.tex(960, 865, R`x_i\cdot x=x_{i1}x_1+x_{i2}x_2+\cdots+x_{i,256}\,x_{256}`, 66, 'center'), et = x.html(960, 965, 'lab', 'A sum does not care about the order.', 'center'); for (const e of [b1, b2, b3]) e.style.lineHeight = 1.5;
      const at = i => [100 + (i % 5) * 356, 70 + Math.floor(i / 5) * 350];
      return s => {
        const g = cl(); K.TEN.forEach((im, d) => { const [X, Y] = at(d); g.strokeStyle = C.rule; g.lineWidth = 2.5; g.strokeRect(X, Y, Z, Z); for (let i = 0; i < 256; i++) { const v = im[i]; if (v < .02) continue; const t = TO[i], u = ease(clamp(s.mix * 1.7 - ((i * .618034) % 1) * .7)), x0 = X + (i % 16) * q, y0 = Y + (i >> 4) * q, x1 = X + (t % 16) * q, y1 = Y + (t >> 4) * q; g.globalAlpha = v; g.fillStyle = C.ink; g.fillRect(lerp(x0, x1, u), lerp(y0, y1, u), q + .4, q + .4); } g.globalAlpha = 1; });
        for (const [e, d] of [[b1, 0], [b2, .25], [b3, .5]]) x.op(e, Math.min(clamp((s.res - d) * 2), 1 - s.why * 3)); x.op(eq, s.why * 2 - 1); x.op(et, s.why * 2 - 1);
      };
    }
  });

  /* ---------- two pixels to the left ---------- */
  const MANY = K.all(DATA.ten.many), SH = SC.shift, SAY = DATA.ten, svp = K.pts[K.R.sv[K.R.sv.length - 1]];
  Deck.add({
    id: 'shift', name: 'Two pixels to the left', sources: [S.dec, S.usps, S.cv],
    frames: [
      { move: 0, bars: 0, teach: 0, after: 0 },
      { move: 1, _d: 3000 },
      { bars: 1, _d: 1900 },
      { bars: 0, teach: 1, _d: 2600, _t: { bars: [0, .25], teach: [.25, 1] } },
      { teach: 0, after: 1, _d: 2200, _t: { teach: [0, .25], after: [.3, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), Z = 104, at = i => [96 + (i % 12) * 146, 56 + Math.floor(i / 12) * 196], e = (o, k) => o[k] / NT, W = { W: 1120, d: 1 };
      const B = [K.bar(x, 180, 300, 'as written', e(SH.before, '0,0'), .42, W), K.bar(x, 180, 480, 'every digit two pixels to the left', e(SH.before, '-2,0'), .42, { ...W, col: C.bad })], A = [K.bar(x, 180, 660, 'as written, trained on shifted copies', e(SH.after, '0,0'), .42, { ...W, col: C.yellow }), K.bar(x, 180, 840, 'two pixels to the left, trained on shifted copies', e(SH.after, '-2,0'), .42, { ...W, col: C.yellow })];
      const t = x.say(960, 830, 1500, 'Shift only the <b>support vectors</b>, then train again.', 62), hd = x.html(180, 170, 'lab quiet', 'share of 2,007 new digits read wrong');
      return s => {
        const g = cl(), off = Math.max(s.bars, s.teach, s.after), a = 1 - off * 4, u = ease(s.move);
        if (a > 0 && !s.teach && !s.after) MANY.forEach((im, i) => { const [X, Y] = at(i), said = u > .5 ? SAY.said2[i] : SAY.said[i], miss = said !== SAY.true[i], f = u > .02 && u < .98 ? Math.abs(2 * u - 1) : 1; g.save(); g.globalAlpha = a; g.beginPath(); g.rect(X, Y, Z, Z); g.clip(); K.digit(g, im, X - 2 * Z / 16 * u, Y, Z, C.ink, { a }); g.restore(); g.globalAlpha = a; g.strokeStyle = miss ? K.rgba(C.bad, lerp(.3, 1, f)) : C.rule; g.lineWidth = miss ? 5 : 2.5; g.strokeRect(X, Y, Z, Z); g.globalAlpha = a * f; g.fillStyle = miss ? C.bad : C.muted; g.font = `${miss ? 600 : 400} 34px "Fira Sans", sans-serif`; g.textAlign = 'center'; g.fillText(String(said), X + Z / 2, Y + Z + 44); g.globalAlpha = 1; });
        x.op(hd, Math.max(s.bars, s.after)); B[0](Math.max(s.bars, s.after), Math.max(ease(s.bars), s.after ? 1 : 0)); B[1](Math.max(s.bars, s.after), Math.max(ease(s.bars), s.after ? 1 : 0)); A.forEach(b => b(s.after * 2 - 1, ease(clamp(s.after * 2 - 1))));
        if (s.teach > 0) { const P = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], z = 240, k = ease(s.teach); P.forEach(([dx, dy], i) => { const X = 960 - z / 2 + dx * 420 * k * (dy ? 0 : 1), X2 = 960 - z / 2 + [0, -300, 300, -600, 600][i] * k, Y = 330, q = z / 16; g.save(); g.beginPath(); g.rect(X2, Y, z, z); g.clip(); K.digit(g, svp.img, X2 + dx * q * k, Y + dy * q * k, z, K.hue(svp.y), { crisp: 1, a: clamp(s.teach * 2) }); g.restore(); g.globalAlpha = clamp(s.teach * 2); g.strokeStyle = i ? C.rule : C.yellow; g.lineWidth = i ? 2.5 : 5; g.strokeRect(X2, Y, z, z); g.globalAlpha = 1; }); } x.op(t, s.teach * 2 - 1);
      };
    }
  });

  /* ---------- back to the envelope ---------- */
  const LS = DATA.lesson, AC1 = K.R.width / 2 * 262, sgn = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2);
  Deck.add({
    id: 'answer', name: 'New York or Texas', sources: [S.usps, S.dec, S.earth, S.lfd14],
    frames: [
      { crowd: 1, f: LS.me[0], who: 0, near: 0, map: 0, truth: 0, read: 1, after: 0, end: 0 },
      { crowd: 0, f: LS.me[1], after: 1, _d: 3000, _t: { crowd: [0, .3], f: [.4, 1], after: [.15, .4] } },
      { near: 1, map: 1, truth: 1, read: 0, _d: 3200, _t: { read: [0, .15], near: [.05, .65], map: [.55, .85], truth: [.8, 1] } },
      { who: 1, map: 0, truth: 0, after: 0, f: LS.bad[0], _d: 1800, _t: { map: [0, .35], truth: [0, .3], who: [.35, 1], f: [.5, .51] } },
      { near: 0, crowd: 1, read: 1, _d: 2600, _t: { near: [0, .7], crowd: [.45, .9], read: [.75, 1] } },
      { crowd: 0, f: LS.bad[1], after: 1, _d: 2600, _t: { crowd: [0, .3], f: [.4, 1], after: [.15, .4] } },
      { near: 1, map: 1, truth: 1, read: 0, _d: 3400, _t: { read: [0, .15], near: [.05, .6], map: [.5, .75], truth: [.85, 1] } },
      { map: 0, truth: 0, near: 1, end: 1, _d: 1900, _t: { map: [0, .35], truth: [0, .3], end: [.4, 1] } }
    ],
    build(x) {
      for (const g of [me, bad]) K.sprite(g.img, C.ink, 12);
      const cl = K.sheetOn(x), t = [x.html(1500, 880, 'lab', '', 'center'), x.html(330, 930, 'lab', `labeled <span class="read" style="color:${C.one}">1</span>`, 'center')], rd = x.html(1290, 540, 'lab', ''), pl = [x.html(60, 540 - AC1 - 34, 'lab', '+1'), x.html(60, 540 + AC1 + 38, 'lab', '−1')], ls = x.html(130, 455, 'lab', 'after training on shifted copies of its 25 support vectors'), e = x.say(960, 540, 1500, 'Leave the widest road.<br><b>Then test it on new digits.</b>', 78); rd.style.lineHeight = 1.4; rd.style.background = 'rgba(17,17,17,.8)'; rd.style.padding = '0 18px';
      return s => {
        const g = cl(), W = s.who > .5 ? bad : me, zoom = ease(s.near), dip = s.who > 0 && s.who < 1 ? Math.abs(2 * s.who - 1) : 1; K.paint = 0;
        K.field(g, { who: W, sc: s.f, crowd: s.crowd, whoX: 1735, zoom, whoA: dip * (1 - s.end), end: [330, 540, 430], roadA: 1 - Math.max(s.map, s.end) });
        if (s.map > 0) K.states(g, 1215, 500, 1250, s.map, s.who > .5 ? 0 : s.map, s.who > .5 ? s.map : 0);
        t[0].innerHTML = s.who > .5 ? `<span class="read" style="color:${C.sev}">Texas</span>` : `<span class="read" style="color:${C.one}">New York</span>`; x.op(t[0], s.map); x.op(t[1], s.truth);
        const y = 540 - s.f * AC1; rd.style.top = clamp(y - 46 * Math.exp(-(((y - 540 - AC1) / 40) ** 2)), 90, 990) + 'px'; rd.innerHTML = `score <span class="read">${sgn(s.f)}</span>`; x.op(rd, s.read); for (const p of pl) x.op(p, s.after * (1 - s.near * 3) * (1 - s.crowd * 2)); x.op(ls, Math.min(s.after, s.read)); x.op(e, s.end * 1.5 - .5);
      };
    }
  });

  Deck.add({ id: 'refs', name: 'References and credits', sources: [], frames: [{ on: 1 }],
    build(x) {
      const b = document.createElement('div'); b.id = 'bib'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'References'); x.root.append(b); TalkSources.render(b, TalkSources.collect(Deck.scenes), { columns: 2 });
      const c = x.html(100, 960, 'credit', 'Digits: U.S. Postal Service envelopes, Buffalo, New York, 16 by 16 pixels, 7,291 to learn from and 2,007 to test. State outlines: Natural Earth, public domain.<br>Every road, count and score is computed from those digits, except the yellow curve, the 5.1% and the 2.5%, which are published, and the forty patients, who are made up.'); c.style.width = '1700px'; c.style.whiteSpace = 'normal'; return () => { };
    }
  });

  /* ---------- how a machine finds the weights: two at a time ---------- */
  const B = K.batch, Kij = B.map(a => B.map(b => a.w * b.w + a.h * b.h)), TR = (() => {
    const n = B.length, a = new Float64Array(n), G = new Float64Array(n).fill(-1), log = [{ a: [...a], i: -1, j: -1, gap: 2, D: 0 }];
    for (let t = 0; t < 4000; t++) {
      let i = -1, j = -1, up = -1e9, lo = 1e9; for (let k = 0; k < n; k++) { const v = -B[k].y * G[k], y = B[k].y; if ((y > 0 || a[k] > 1e-12) && v > up) { up = v; i = k; } if ((y < 0 || a[k] > 1e-12) && v < lo) { lo = v; j = k; } } if (up - lo < 1e-6) break;
      let d = (up - lo) / (Kij[i][i] + Kij[j][j] - 2 * Kij[i][j]); if (B[i].y < 0) d = Math.min(d, a[i]); if (B[j].y > 0) d = Math.min(d, a[j]); const di = B[i].y * d, dj = -B[j].y * d; a[i] += di; a[j] += dj; for (let k = 0; k < n; k++) G[k] += B[k].y * (B[i].y * Kij[k][i] * di + B[j].y * Kij[k][j] * dj); let D = 0; for (let k = 0; k < n; k++) D += a[k] * (1 - G[k]) / 2; log.push({ a: [...a], i, j, gap: up - lo, D });
    } return log;
  })(); K.smo = TR;
  const roadOf = t => { const a = TR[t].a, w = [0, 0]; a.forEach((v, k) => { w[0] += v * B[k].y * B[k].w; w[1] += v * B[k].y * B[k].h; }); const n = Math.hypot(...w); if (n < 1e-9) return null; const f = B.map(p => w[0] * p.w + w[1] * p.h), lo = Math.max(...f.filter((_, k) => B[k].y < 0)), hi = Math.min(...f.filter((_, k) => B[k].y > 0)); return { w, b: -(lo + hi) / 2, width: 2 / n, sv: [] }; }, RT = TR.map((_, t) => t ? roadOf(t) : null), LAST = TR.length - 1;
  Deck.add({
    id: 'smo', name: 'Two weights at a time', sources: [S.ng, S.cv, S.lfd14],
    frames: [
      { t: 0, rule: 0, done: 0 },
      { rule: 1, _d: 1300 },
      { t: 1, _d: 1500 },
      { t: 6, _d: 4800, _lin: ['t'] },
      { t: LAST, done: 1, _d: 3600, _lin: ['t'], _t: { t: [0, .8], done: [.8, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), V = K.view(), ax = K.axes(x), lg = K.legend(x, 1100, 130), r1 = x.tex(1100, 230, R`\sum_i\hot{\alpha_i}\,y_i=0`, 60), r2 = x.html(1100, 380, 'lab', 'Change one weight and the sum breaks.<br>So move two together.'), rd = x.html(1100, 860, 'lab', ''); r2.style.lineHeight = rd.style.lineHeight = 1.5;
      return s => {
        const g = cl(), i = Math.floor(s.t + 1e-6), u = s.t - i, A = TR[i], N = TR[Math.min(LAST, i + 1)], al = A.a.map((v, k) => lerp(v, N.a[k], ease(u))), r = i ? K.between(RT[i], RT[Math.min(LAST, i + 1)], ease(u)) : u > .5 ? RT[1] : null, act = u > .02 ? N : A; ax(V); K.clip(g, V); if (r) K.drive(g, V, r, { a: i ? 1 : seg(u, .5, 1) }); K.dots(g, V, B); if (s.t > .02 && !s.done) for (const k of [act.i, act.j]) if (k >= 0) K.ring(g, V.X(B[k].w), V.Y(B[k].h), 23, 1); if (s.done) B.forEach((p, k) => { if (al[k] > 1e-4) K.ring(g, V.X(p.w), V.Y(p.h), 23, s.done); }); g.restore();
        const X0 = 1100, Y0 = 730, st = 35; g.strokeStyle = C.rule; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X0 + 22 * st, Y0); g.stroke(); [...B.keys()].sort((a, b) => B[a].y - B[b].y).forEach((k, c) => { const h = al[k] / 1.7 * 250, on = s.t > .02 && !s.done && (k === act.i || k === act.j); g.fillStyle = K.hue(B[k].y); g.fillRect(X0 + c * st + 6, Y0 - Math.max(2, h), st - 12, Math.max(2, h)); if (on) { g.strokeStyle = C.yellow; g.lineWidth = 4; g.strokeRect(X0 + c * st + 2, Y0 - Math.max(2, h) - 5, st - 4, Math.max(2, h) + 10); } });
        x.op(lg, 1); x.op(r1, s.rule); x.op(r2, s.rule * 2 - 1); rd.innerHTML = s.done ? `after ${LAST} pair moves<br><span class="read">${TR[LAST].a.filter(v => v > 1e-4).length} weights left</span><br>road ${RT[LAST].width.toFixed(2)} pixels wide` : `pair moves<br><span class="read">${Math.round(s.t)}</span>`; x.op(rd, s.t > .5 ? 1 : 0);
      };
    }
  });
})();
