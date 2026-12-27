(() => {
  const K = Kit, { C, lerp, seg, pct } = K, { clamp, ease } = Deck, R = String.raw, S = SRC, RD = K.R, me = K.me;
  const SVs = RD.sv.map((i, k) => ({ p: K.pts[i], a: RD.a[k], dot: DATA.guest[354].dots[k] })), dotp = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  /* ---------- a dot product of two pictures ---------- */
  const one = SVs.filter(z => z.p.y < 0).sort((a, b) => b.a * b.dot - a.a * a.dot)[0].p, sev = SVs.filter(z => z.p.y > 0).sort((a, b) => a.dot - b.dot)[2].p;
  Deck.add({
    id: 'pixels', name: 'Ink in common', sources: [S.usps, S.lfd15, S.ng],
    frames: [
      { crisp: 0, mult: 0, who: 0, w256: 0 },
      { crisp: 1, mult: 1, _d: 3200, _t: { crisp: [0, .3], mult: [.3, 1] } },
      { who: 1, _d: 2600 }
    ],
    build(x) {
      const cl = K.sheetOn(x), Z = 460, Y = 210, XA = 130, XB = 730, XC = 1330, ops = [x.tex(660, Y + Z / 2, R`\times`, 80, 'center'), x.tex(1260, Y + Z / 2, R`\rightarrow`, 80, 'center')], eq = x.tex(130, 850, R`x_i\cdot x=\sum_{j=1}^{256}x_{ij}\,x_j`, 66), rd = x.html(1330, 780, 'lab', ''); rd.style.lineHeight = 1.5; const nm = [x.tex(XA, Y - 48, R`\hot{x}`, 52), x.tex(XB, Y - 48, R`x_i`, 52)];
      return s => {
        const g = cl(), wh = ease(s.who), cr = clamp(s.crisp), A = wh < .5 ? one : sev, f = Math.abs(2 * wh - 1);
        K.digit(g, me.img, XA, Y, Z, C.yellow, { crisp: cr, frame: 1 }); K.grid(g, XA, Y, Z, cr); K.digit(g, A.img, XB, Y, Z, K.hue(A.y), { crisp: cr, frame: 1, a: f }); K.grid(g, XB, Y, Z, cr);
        if (s.mult > 0) { const n = Math.floor(256 * s.mult + 1e-6), q = Z / 16; g.strokeStyle = C.rule; g.lineWidth = 2.5; g.globalAlpha = clamp(s.mult * 8); g.strokeRect(XC, Y, Z, Z); let sum = 0; for (let i = 0; i < n; i++) { const v = me.img[i] * A.img[i]; sum += v; g.globalAlpha = v * f; g.fillStyle = C.ink; g.fillRect(XC + (i % 16) * q, Y + Math.floor(i / 16) * q, q + .5, q + .5); } g.globalAlpha = 1; K.grid(g, XC, Y, Z, clamp(s.mult * 8)); rd.innerHTML = `ink in common<br><span class="read">${sum.toFixed(1)}</span>`; rd.style.opacity = Math.max(.02, f); rd.style.visibility = 'visible'; } else rd.style.visibility = 'hidden';
        x.op(ops[0], s.mult * 8); x.op(ops[1], s.mult * 8); x.op(eq, s.mult * 3 - 2); for (const n of nm) x.op(n, 1);
      };
    }
  });

  /* ---------- twenty-five digits pull on one ---------- */
  const O = SVs.filter(z => z.p.y < 0).sort((a, b) => b.a * b.dot - a.a * a.dot), T = SVs.filter(z => z.p.y > 0).sort((a, b) => b.a * b.dot - a.a * a.dot), top = Math.max(...SVs.map(z => z.a * z.dot)), sO = O.reduce((s, z) => s + z.a * z.dot, 0), sT = T.reduce((s, z) => s + z.a * z.dot, 0), wmax = Math.max(...RD.w.map(Math.abs));
  Deck.add({
    id: 'pull', name: 'Twenty-five digits decide', sources: [S.cv, S.lfd14, S.usps],
    frames: [
      { pull: 0, sum: 0, w: 0 },
      { pull: 1, _d: 2600 },
      { sum: 1, _d: 1800 },
      { pull: 0, sum: 0, w: 1, _d: 3200, _t: { pull: [0, .15], sum: [0, .15], w: [.12, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), P = 92, G = 14, mx = 850, put = (z, i, L) => [(L ? mx - 70 - (i % 7 + 1) * (P + G) : mx + 220 + (i % 7) * (P + G) - 0), 130 + Math.floor(i / 7) * 270];
      const h = [x.html(110, 760, 'lab', ''), x.html(1070, 760, 'lab', '')], tot = x.tex(960, 940, R`\text{pull}=\hot{\alpha_i}\,(x_i\cdot x)`, 54, 'center'), eq = x.tex(1080, 330, R`w=\sum_i\hot{\alpha_i}\,y_i\,x_i`, 72), ex = x.html(1080, 560, 'lab', `<span style="color:${C.sev}">ink here votes 7</span><br><span style="color:${C.one}">ink here votes 1</span>`), f = x.tex(1080, 760, R`f(x)=w\cdot x+b`, 66); ex.style.lineHeight = 1.7; for (const e of h) e.style.lineHeight = 1.5;
      return s => {
        const g = cl(), W = ease(seg(s.w, 0, .75)), WX = 190, WY = 170, WS = 720;
        for (const [L, set] of [[1, O], [0, T]]) set.forEach((z, i) => { const c = i % 7, r = Math.floor(i / 7), X0 = L ? 110 : 1070, x0 = X0 + c * (P + G), y0 = 130 + r * 270, X = lerp(x0, WX, W), Y = lerp(y0, WY, W), D = lerp(P, WS, W); K.digit(g, z.p.img, X, Y, D, K.hue(z.p.y), { a: lerp(1, .05 + .3 * z.a / .3, W) * (1 - seg(s.w, .7, .9)), frame: 1 - W }); const v = z.a * z.dot / top * 118 * ease(clamp(s.pull * 1.8 - i * .05)); if (s.pull > 0) { g.globalAlpha = clamp(s.pull * 3); g.fillStyle = C.yellow; g.fillRect(x0 + 26, y0 + P + 14, P - 52, v); g.globalAlpha = 1; } });
        const a = seg(s.w, .7, .95); if (a > 0) { const q = WS / 16; for (let i = 0; i < 256; i++) { const v = RD.w[i] / wmax; g.globalAlpha = a * Math.abs(v); g.fillStyle = K.hue(v); g.fillRect(WX + (i % 16) * q, WY + Math.floor(i / 16) * q, q + .5, q + .5); } g.globalAlpha = 1; K.grid(g, WX, WY, WS, a); }
        h[0].innerHTML = `13 ones pull<br><span class="read" style="color:${C.one}">${sO.toFixed(2)}</span>`; h[1].innerHTML = `12 sevens pull, with <i>b</i><br><span class="read" style="color:${C.sev}">${(sT + RD.b).toFixed(2)}</span>`; for (const e of h) x.op(e, s.sum * 2);
        K.digit(g, me.img, 850, 660, 190, C.yellow, { a: s.w > 0 ? 1 - s.w * 6 : 1 }); x.op(tot, Math.min(s.pull * 2 - 1, 1 - s.w * 6));
        x.op(eq, s.w * 5 - 4); x.op(ex, s.w * 5 - 4); x.op(f, s.w * 5 - 4);
      };
    }
  });

  /* ---------- the road from the title, now with its holders ---------- */
  Deck.add({
    id: 'again', name: 'Twenty-five of 1,650', sources: [S.usps, S.cv, S.lfd14],
    frames: [
      { lit: 0, limit: 0, real: 0 },
      { lit: 1, _d: 2200 },
      { limit: 1, _d: 1600 },
      { real: 1, _d: 1400 }
    ],
    build(x) {
      const cl = K.sheetOn(x), n = x.html(130, 540, '', '<span class="title" style="font-size:104px"><span style="color:#ffd54a">25</span> of 1,650</span>'), a = x.html(130, 540, 'lab', `at most<br><span class="title" style="font-size:96px;color:${C.yellow}">1.5% wrong</span><br>when one digit is hidden`), b = x.html(960, 540, 'lab', `on 411 new digits<br><span class="title" style="font-size:96px">1.0% wrong</span><br>4 mistakes`); for (const e of [a, b]) e.style.lineHeight = 1.25;
      return s => { const g = cl(); K.paint = 1; K.field(g, { lit: ease(s.lit), dim: s.lit, whoX: 1735, whoA: 1 - s.limit * 2 }); x.op(n, Math.min(s.lit * 2 - 1, 1 - s.limit * 2.5)); x.op(a, s.limit * 2 - 1); x.op(b, s.real); };
    }
  });

  /* ---------- ten digits ---------- */
  const TEN = K.all(DATA.ten.img); K.TEN = TEN; const DG = DATA.score.degree, NT = DATA.n[1]; K.er = w => w / NT;
  Deck.add({
    id: 'ten', name: 'Ten digits', sources: [S.cv, S.usps, S.mit],
    frames: [
      { ten: 1, ours: 0, human: 0 },
      { human: 1, _d: 1300 },
      { ours: 1, _d: 1500 }
    ],
    build(x) {
      const cl = K.sheetOn(x), b1 = K.bar(x, 180, 560, 'people', .025, .1, { W: 1300, d: 1 }), b2 = K.bar(x, 180, 760, 'ten straight roads, one per digit', DG[0].wrong / NT, .1, { W: 1300, d: 1, col: C.yellow }), q = x.html(180, 930, 'lab quiet', 'share of 2,007 new digits read wrong');
      return s => { const g = cl(); TEN.forEach((im, i) => { const pair = i === 1 || i === 7, a = pair ? 1 : clamp(s.ten * 2.4 - (i % 5) * .2); K.digit(g, im, 180 + i * 157, 170, 140, pair ? K.hue(i === 7 ? 1 : -1) : C.ink, { a }); }); b1(s.human, ease(s.human)); b2(s.ours, ease(s.ours)); x.op(q, s.human); };
    }
  });

  /* ---------- where does an eight balance? ---------- */
  const M = DATA.mid, MID = M.high.map((h, i) => ({ h, w: M.wide[i], d: M.d[i], y: M.d[i] === 8 ? 1 : -1, j: ((i * .61803399) % 1) - .5 })), MX = K.all(['6', '8', '9'].map(k => M.ex[k]).join('')), wrongCut = c => { let a = 0; for (const p of MID) a += (p.h > c) !== (p.y > 0); return Math.min(a, MID.length - a) / MID.length; };
  const [qa, qb, qc] = M.quad, root = [-1, 1].map(k => (-qa + k * Math.sqrt(qa * qa - 4 * qb * qc)) / (2 * qb)).sort((a, b) => a - b); K.MID = MID;
  Deck.add({
    id: 'balance', name: 'An 8 in the middle', sources: [S.usps, S.shew4, S.mit],
    frames: [
      { pics: 1, bal: 0, dots: 0, cut: 0, c: -2.2, bend: 0, slice: 0, back: 0 },
      { bal: 1, _d: 1500 },
      { pics: 0, dots: 1, _d: 2800, _t: { pics: [0, .25], dots: [.28, 1] } },
      { cut: 1, c: 2.8, _d: 4200, _t: { cut: [0, .1], c: [.12, 1] } },
      { cut: 0, bend: 1, _d: 3200, _t: { cut: [0, .15], bend: [.15, 1] } },
      { slice: 1, _d: 1700 },
      { bend: 0, slice: 0, back: 1, _d: 2400, _t: { slice: [0, .3], bend: [.15, .85], back: [.6, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), Yh = h => 500 - h * 140, Xs = (h, u) => 640 + h * h * 118 * u, rd = x.html(1330, 250, 'lab', ''), ax = x.g(), yl = x.svg('text', { class: 'lab', 'text-anchor': 'middle', transform: 'translate(118 500) rotate(-90)' }, ax, 'balance point, pixels above the middle'), xl = x.svg('text', { class: 'lab', 'text-anchor': 'middle', x: 1130, y: 990 }, ax, 'the same number, squared'); rd.style.lineHeight = 1.5;
      for (const t of [-2, -1, 0, 1, 2]) x.svg('text', { class: 'tick', 'text-anchor': 'end', x: 196, y: Yh(t) + 10 }, ax, String(t).replace('-', '−'));
      const lg = x.g(); x.svg('circle', { cx: 1342, cy: 99, r: 12, fill: C.sev }, lg); x.svg('text', { x: 1366, y: 110, class: 'lab', fill: C.sev }, lg, 'eights'); x.svg('circle', { cx: 1510, cy: 99, r: 10.5, fill: 'none', stroke: C.one, 'stroke-width': 4 }, lg); x.svg('text', { x: 1534, y: 110, class: 'lab', fill: C.one }, lg, 'sixes and nines'); const hs = [6, 8, 9].map((d, i) => x.html(420 + i * 540, 880, 'lab', '', 'center'));
      return s => {
        const g = cl(), u = ease(s.bend);
        if (s.pics > 0) [6, 8, 9].forEach((d, i) => { const X = 220 + i * 540, Z = 400, Y = 300, h = M.exh[d]; K.digit(g, MX[i], X, Y, Z, d === 8 ? C.sev : C.one, { a: s.pics, frame: 1 }); if (s.bal > 0) { const q = Z / 16, mid = Y + Z / 2, yy = mid - h * q * ease(s.bal); g.globalAlpha = s.pics * clamp(s.bal * 3); g.setLineDash([8, 10]); g.strokeStyle = C.muted; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 20, mid); g.lineTo(X + Z + 20, mid); g.stroke(); g.setLineDash([]); g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(X - 20, yy); g.lineTo(X + Z + 20, yy); g.stroke(); g.fillStyle = C.yellow; g.beginPath(); g.moveTo(X - 20, yy); g.lineTo(X - 52, yy - 18); g.lineTo(X - 52, yy + 18); g.fill(); g.globalAlpha = 1; } hs[i].innerHTML = `<span class="read" style="color:${C.yellow}">${(h > 0 ? '+' : '−') + Math.abs(h).toFixed(1)}</span>`; x.op(hs[i], Math.min(s.pics, s.bal * 2 - 1)); });
        for (const e of hs) if (!s.pics) x.op(e, 0); x.op(ax, s.dots); x.op(lg, s.dots); x.op(xl, u * 2 - 1);
        if (s.dots > 0) {
          g.globalAlpha = s.dots; g.strokeStyle = C.rule; g.lineWidth = 3; g.beginPath(); g.moveTo(230, 90); g.lineTo(230, 920); g.stroke(); g.globalAlpha = 1;
          if (s.back > 0) { const [a, b] = root; g.globalAlpha = s.back; g.fillStyle = K.rgba(C.sev, .13); g.fillRect(240, Yh(b), 1000, Yh(a) - Yh(b)); g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); for (const r of root) { g.moveTo(240, Yh(r)); g.lineTo(1240, Yh(r)); } g.stroke(); g.globalAlpha = 1; }
          for (const p of MID) { const spread = lerp(p.j * 640, p.j * 16, u), X = Xs(p.h, u) + spread - lerp(0, 330, u), Y = Yh(p.h); K.dot(g, X, Y, p.y, 5.5, clamp(s.dots * 1.6 - (p.h + 2.5) * .1) * .8); }
          if (s.cut > 0) { const Y = Yh(s.c); g.globalAlpha = s.cut; g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(240, Y); g.lineTo(1240, Y); g.stroke(); g.globalAlpha = 1; }
          if (s.slice > 0) { const L = h => 310 + (-(qa * h + qc) / qb) * 118; g.globalAlpha = s.slice; g.strokeStyle = C.yellow; g.lineWidth = 6; const h0 = 2.6, h1 = -2.6; g.beginPath(); g.moveTo(L(h0), Yh(h0)); g.lineTo(lerp(L(h0), L(h1), ease(s.slice)), lerp(Yh(h0), Yh(h1), ease(s.slice))); g.stroke(); g.globalAlpha = 1; }
        }
        if (s.cut > .3) rd.innerHTML = `one cut, wrong on<br><span class="read">${pct(wrongCut(s.c))}</span><br>never saying 8: ${pct(MID.filter(p => p.y > 0).length / MID.length)}`; else if (s.bend > .5 && !s.back) rd.innerHTML = `one straight cut, wrong on<br><span class="read" style="color:${C.yellow}">${pct(M.qerr)}</span>`; else if (s.back > 0) rd.innerHTML = `back in one number: two cuts<br><span class="read" style="color:${C.yellow}">${pct(M.qerr)}</span> wrong`;
        x.op(rd, s.back > 0 ? s.back : Math.max(s.cut * 1.4 - .4, s.slice * 2 - 1));
      };
    }
  });

  /* ---------- two pixels that agree or disagree ---------- */
  const PR = DATA.pair, PA = K.read(PR.a, 0, PR.y.length), PB = K.read(PR.b, 0, PR.y.length), EX = K.all(PR.ex.join('')), PP = PR.y.map((y, i) => ({ a: PA[i], b: PB[i], y: y ? 1 : -1, ja: ((i * .61803399) % 1 - .5) * .09, jb: ((i * .75487767) % 1 - .5) * .09 }));
  Deck.add({
    id: 'pair', name: 'Two pixels that agree', sources: [S.usps, S.shew4, S.lfd15],
    frames: [
      { pic: 1, mark: 1, plane: 0, line: 0, lift: 0, cut: 0 },
      { pic: 0, plane: 1, _d: 2600, _t: { pic: [0, .3], plane: [.25, 1] } },
      { line: 1, _d: 1400 },
      { line: 0, lift: 1, _d: 3600, _t: { line: [0, .12], lift: [.12, 1] } },
      { cut: 1, _d: 2000 }
    ],
    build(x) {
      const cl = K.sheetOn(x), t = [x.html(520, 170, 'lab', 'ones: the two pixels agree', 'center'), x.html(1400, 170, 'lab', 'fours: they disagree', 'center')], rd = x.html(1330, 330, 'lab', ''), al = [x.html(0, 0, 'lab halo', 'upper pixel', 'center'), x.html(0, 0, 'lab halo', 'lower pixel', 'center'), x.html(0, 0, 'lab halo', 'product', 'center')], ed = [x.html(0, 0, 'lab halo', 'both blank', 'center'), x.html(0, 0, 'lab halo', 'one inked', 'center'), x.html(0, 0, 'lab halo', 'both inked', 'center')]; t[0].style.color = C.one; t[1].style.color = C.sev; rd.style.lineHeight = 1.5;
      const lg = x.g(); x.svg('circle', { cx: 1342, cy: 169, r: 12, fill: C.sev }, lg); x.svg('text', { x: 1366, y: 180, class: 'lab', fill: C.sev }, lg, 'fours'); x.svg('circle', { cx: 1500, cy: 169, r: 10.5, fill: 'none', stroke: C.one, 'stroke-width': 4 }, lg); x.svg('text', { x: 1524, y: 180, class: 'lab', fill: C.one }, lg, 'ones');
      return s => {
        const g = cl(), Z = 360;
        if (s.pic > 0) EX.forEach((im, i) => { const X = [130, 540, 1010, 1420][i], Y = 330, q = Z / 16; K.digit(g, im, X, Y, Z, i < 2 ? C.one : C.sev, { a: s.pic, crisp: 1, frame: 1 }); for (const r of [7, 9]) { const xx = X + 6 * q, yy = Y + r * q; g.globalAlpha = s.pic * s.mark; g.strokeStyle = C.yellow; g.lineWidth = 5; g.strokeRect(xx - 2, yy - 2, q + 4, q + 4); g.globalAlpha = 1; } });
        for (const e of t) x.op(e, Math.min(s.mark, s.pic * 2 - 1)); x.op(lg, s.plane * 2 - 1);
        if (s.plane > 0) {
          const u = ease(s.lift), k = ease(s.cut), th = lerp(-.5 * u, -Math.PI / 4, k), tl = lerp(lerp(Math.PI / 2, .5, u), .07, k), sc = lerp(lerp(620, 540, u), 640, k), ox = 690, oy = lerp(lerp(520, 750, u), 800, k), P = (a, b, c) => { const X = a - .5, Y = b - .5, x1 = X * Math.cos(th) - Y * Math.sin(th), y1 = X * Math.sin(th) + Y * Math.cos(th); return [ox + x1 * sc, oy - (y1 * Math.sin(tl) + c * Math.cos(tl)) * sc, y1]; };
          g.globalAlpha = s.plane; g.strokeStyle = C.rule; g.lineWidth = 3; const path = (L, close) => { g.beginPath(); L.forEach((p, i) => { const [X, Y] = P(...p); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); if (close) g.closePath(); }; path([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 1); g.stroke(); if (u > .02) { path([[0, 1, 0], [0, 1, 1]]); g.stroke(); } g.globalAlpha = 1;
          const f3 = (a, b, c) => PR.w[0] * a + PR.w[1] * b + PR.w[2] * c + PR.b0, zc = (a, b) => (-PR.b0 - PR.w[0] * a - PR.w[1] * b) / PR.w[2];
          const D = PP.map(p => { const c = p.a * p.b * u, [X, Y, z] = P(p.a + p.ja, p.b + p.jb, c); return { X, Y, z, y: p.y, up: p.a * p.b > zc(p.a, p.b) }; }), draw = p => K.dot(g, p.X, p.Y, p.y, 6.5, s.plane * .75);
          D.filter(p => !p.up).forEach(draw); if (s.cut > 0) { g.globalAlpha = s.cut; path([[0, 0, zc(0, 0)], [1, 0, zc(1, 0)], [1, 1, zc(1, 1)], [0, 1, zc(0, 1)]], 1); g.fillStyle = 'rgba(255,213,74,.16)'; g.fill(); g.strokeStyle = C.yellow; g.lineWidth = 4; g.stroke(); g.globalAlpha = 1; } D.filter(p => p.up).forEach(draw);
          if (s.line > 0) { g.globalAlpha = s.line; g.strokeStyle = C.yellow; g.lineWidth = 5; { const [t, c] = PR.cutat, ct = Math.cos(t), st = Math.sin(t), E = []; for (const [a, b] of [[-.05, 0], [1.05, 0], [0, -.05], [0, 1.05]]) { const o = b === 0 && a !== 0 ? [a, (c - a * ct) / st] : [(c - b * st) / ct, b]; if (o.every(v => v > -.051 && v < 1.051)) E.push(o); } const [p, q] = E.map(e => P(...e, 0)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(lerp(p[0], q[0], ease(s.line)), lerp(p[1], q[1], ease(s.line))); g.stroke(); } g.globalAlpha = 1; }
          const put = (e, [X, Y], dx, dy) => { e.style.left = X + dx + 'px'; e.style.top = Y + dy + 'px'; }; put(al[0], P(.5, 0, 0), lerp(0, -40, u), 74); put(al[1], u < .5 ? P(0, .5, 0) : P(1, .5, 0), lerp(-120, 120, u), lerp(0, 40, u)); put(al[2], P(0, 1, 1), 0, -34); put(ed[0], P(0, 0, 0), 0, 74); put(ed[1], P(.5, .5, 0), 0, 74); put(ed[2], P(1, 1, 1), -150, 0);
        }
        const fd = 1 - s.cut * 3; x.op(al[0], Math.min(s.plane * 2 - 1, fd)); x.op(al[1], Math.min((s.plane * 2 - 1) * Math.abs(2 * s.lift - 1), fd)); x.op(al[2], Math.min(s.lift * 3 - 2, fd)); for (const e of ed) x.op(e, s.cut * 3 - 2);
        rd.innerHTML = s.cut > 0 ? `a flat cut, with the product<br><span class="read" style="color:${C.yellow}">${pct(PR.lift)} wrong</span>` : `the best straight line<br><span class="read">${pct(PR.line)} wrong</span><br>always saying “1”: ${pct(PR.base)}`; x.op(rd, s.cut > 0 ? s.cut * 2 - 1 : s.line);
      };
    }
  });

  /* ---------- how many products? ---------- */
  const CNT = [256]; for (let d = 2; d <= 7; d++) CNT.push(Math.round(CNT[d - 2] * (255 + d) / d)); K.CNT = CNT; K.short = n => n < 1e8 ? K.commas(n) : n < 1e9 ? `${(n / 1e6).toFixed(0)} million` : n < 1e12 ? `${(n / 1e9).toFixed(n < 1e10 ? 1 : 0)} billion` : `${(n / 1e12).toFixed(1)} trillion`;
  Deck.add({
    id: 'count', name: 'Too many products', sources: [S.cv, S.lfd15],
    frames: [
      { d: 1, say: 0 },
      { d: 2, _d: 2600 },
      { d: 7, _d: 6200, _lin: ['d'] },
      { say: 1, _d: 900 }
    ],
    build(x) {
      const cl = K.sheetOn(x), n = x.html(1060, 440, '', ''), sy = x.html(1060, 700, 'lab', '<span class="read">62 terabytes</span><br>to write down one digit'), side = CNT.map(Math.sqrt), im = me.img; sy.style.lineHeight = 1.5;
      return s => {
        const g = cl(), i = clamp(Math.floor(s.d + 1e-6), 1, 7), u = s.d - i, L = i < 7 ? side[i - 1] * (side[i] / side[i - 1]) ** u : side[6], Z = 760, X = 150, Y = 920, px = Z / L; g.save(); g.beginPath(); g.rect(X - 4, Y - Z - 4, Z + 8, Z + 8); g.clip();
        for (let k = 6; k >= 0; k--) { const z = side[k] * px; if (z < 1.5) continue; const a = k ? clamp((s.d - k) * 2.2) : 1; if (a <= 0) continue; if (z < Z * 1.6) { g.globalAlpha = a; g.fillStyle = k % 2 ? '#3a3937' : '#262625'; g.fillRect(X, Y - z, z, z); g.strokeStyle = C.muted; g.lineWidth = 2.5; g.strokeRect(X, Y - z, z, z); g.globalAlpha = 1; } }
        const z = side[0] * px; if (z > 14) K.digit(g, im, X, Y - z, z, C.yellow, { crisp: 1 }); else { g.fillStyle = C.yellow; g.fillRect(X, Y - Math.max(7, z), Math.max(7, z), Math.max(7, z)); } g.restore();
        const r = Math.round(s.d); n.innerHTML = `<span class="lab">${r === 1 ? 'pixels' : `products of ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][r]} pixels`}</span><br><span class="title" style="font-size:88px">${K.short(CNT[r - 1])}</span>`; x.op(n, 1.5 - 3 * Math.abs(s.d - r)); x.op(sy, s.say);
      };
    }
  });
})();
