// One model, scored on tumors it has seen, then on tumors it has not.
window.SRC = {
  cal: ['Abu-Mostafa, Learning from Data, Lecture 13: Validation\nCaltech, 2012, slides 5–9 (the validation set), 11–14 (choosing, and its bias) and 16–22 (cross-validation)', 'https://work.caltech.edu/slides/slides13.pdf'],
  data: ['Breast Cancer Wisconsin (Diagnostic) data\nWolberg, Street and Mangasarian, 1995, distributed with scikit-learn', 'https://scikit-learn.org/stable/datasets/toy_dataset.html'],
  cv: ['scikit-learn User Guide, Cross-validation\nSection 3.1', 'https://scikit-learn.org/stable/modules/cross_validation.html'],
  leak: ['scikit-learn, Common pitfalls\nSection 12.2 (data leakage)', 'https://scikit-learn.org/stable/common_pitfalls.html'],
  grid: ['scikit-learn, GridSearchCV reference', 'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html']
};
(() => {
  const K = Kit, { C, D, P, clamp, ease, lerp, seg, pct } = K, BX = K.BOX, RX = 1130;
  const clipTo = (g, r) => { g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); };
  const frame = (g, a) => { g.globalAlpha = a; g.strokeStyle = C.rule; g.lineWidth = 2; g.strokeRect(BX.x, BX.y, BX.w, BX.h); g.globalAlpha = 1; };

  // a malignant tumor alone among benign ones
  const dist = (p, q) => Math.hypot(p.a - q.a, p.b - q.b), nearest = (p, f) => P.filter(q => q !== p && f(q)).reduce((m, q) => dist(p, q) < dist(p, m) ? q : m, { a: 99, b: 99 });
  const LONE = P.filter(p => !p.y && p.a > -1.2 && p.a < .3 && p.b > -.9 && p.b < 1.6 && dist(p, nearest(p, q => q.y)) > .13).sort((p, q) => dist(q, nearest(q, r => !r.y)) - dist(p, nearest(p, r => !r.y)))[0];
  const HALF = .62, close = (() => { let c; return () => c ??= K.closeup(LONE, HALF); })(), ZOOM = BX.h / (2 * HALF * BX.h / (K.scale[3] - K.scale[2]));

  Deck.add({
    id: 'memory', name: 'A perfect score', sources: [SRC.data],
    frames: [
      { t: 1, p: 0, ax: 0, sc: 0, z: 0, nb: 0 },
      { t: 0, p: 1, ax: 1, sc: 1, _d: 2400, _t: { t: [0, .25], p: [.12, .7], ax: [.7, .9], sc: [.8, 1] } },
      { z: 1, sc: 0, nb: 1, _d: 2600, _t: { sc: [0, .2], z: [.1, .8], nb: [.82, 1] } }
    ],
    build(x) {
      const cl = K.sheet(x), ax = K.axes(x), ti = x.html(110, 540, 'title', 'Validation and<br>Cross-Validation'); ti.style.fontSize = '112px';
      const lg = K.legend(x, RX, 130), a = [x.html(RX, 330, 'lab', 'Each tumor gets the answer<br>of its nearest neighbor.'), x.html(RX, 520, 'lab', 'right on all 455 tumors'), x.html(RX, 590, 'read', pct(D.seen[0]))]; a[2].style.fontSize = '96px'; a[2].style.color = C.yellow;
      const b = x.html(RX, 420, 'say', 'The nearest tumor<br>is <b>itself</b>.'); b.style.fontSize = '58px';
      return s => {
        const g = cl(), base = K.rect(K.WIDE, BX, s.p), zz = Math.exp(Math.log(ZOOM) * s.z), [lx, ly] = K.at(base, LONE), cx = lerp(lx, BX.x + BX.w / 2, s.z), cy = lerp(ly, BX.y + BX.h / 2, s.z);
        const r = { x: cx - (lx - base.x) * zz, y: cy - (ly - base.y) * zz, w: base.w * zz, h: base.h * zz };
        clipTo(g, s.p < 1 ? base : BX); g.imageSmoothingQuality = 'high'; g.drawImage(K.byK(0), r.x, r.y, r.w, r.h);
        if (s.z > .3) { const h = HALF / (K.scale[1] - K.scale[0]) * r.w; g.globalAlpha = seg(s.z, .35, .7); g.drawImage(close(), cx - h, cy - h, 2 * h, 2 * h); g.globalAlpha = 1; }
        const R = lerp(lerp(10, 7, s.p), 20, s.z); for (const p of P) { const [X, Y] = K.at(r, p); if (X > -30 && X < 1950 && Y > -30 && Y < 1110) K.dot(g, X, Y, p.y, R); }
        K.ring(g, cx, cy, 44, C.yellow, s.nb, 6); g.restore(); frame(g, s.ax);
        x.op(ti, s.t); x.op(ax, s.ax * (1 - s.z * 3)); x.op(lg, Math.max(s.sc, s.z * s.p)); a.forEach(e => x.op(e, s.sc)); x.op(b, s.nb);
      };
    }
  });

  /* ---------- hide 91 of them ---------- */
  const SX = 1150, SY = 300, SS = 34, slot = i => [SX + (i % 13 + .5) * SS, SY + (Math.floor(i / 13) + .5) * SS];
  Deck.add({
    id: 'hide', name: 'Hide some first', sources: [SRC.cal, SRC.data],
    intro: { off: 0, m: 0, lab: 0 },
    frames: [
      { off: 1, m: 1, back: 0, mark: 0, lab: 1, sc: 0, _d: 2600, _t: { off: [0, .6], m: [.6, .85], lab: [.8, 1] } },
      { back: 1, mark: 1, lab: 0, sc: 1, _d: 2600, _t: { lab: [0, .15], back: [.1, .65], mark: [.68, .8], sc: [.82, 1] } }
    ],
    build(x) {
      const cl = K.sheet(x), ax = K.axes(x), lg = K.legend(x, RX, 130), wrong = P.slice(0, 91).filter(p => p.wrong).length;
      const a = [x.html(SX, 225, 'lab', '<b style="color:#ffd54a">hidden: 91 tumors</b>'), x.html(SX, 610, 'lab', 'The map is built from the other 364.')];
      const b = [x.html(RX, 330, 'lab', 'right on the 91 hidden tumors'), x.html(RX, 410, 'read', pct(D.folds[0][0])), x.html(RX, 500, 'lab', `${91 - wrong} right, <span style="color:${C.yellow}">${wrong} wrong</span>`), x.html(RX, 700, 'say', 'This is its<br><b>validation score</b>.')]; b[1].style.fontSize = '96px'; b[3].style.fontSize = '54px';
      return s => {
        const g = cl(); clipTo(g, BX); g.drawImage(K.toHidden(s.m), BX.x, BX.y, BX.w, BX.h); g.restore(); frame(g, 1);
        for (const p of P) if (p.fold) K.dot(g, ...K.at(BX, p), p.y, 7, .55);
        for (const p of P) if (!p.fold) { const u = 1 - (1 - ease(clamp(s.back * 1.5 - .5 * p.i / 91))) * ease(clamp(s.off * 1.5 - .5 * p.i / 91)), A = slot(p.i), B = K.at(BX, p), X = lerp(A[0], B[0], u), Y = lerp(A[1], B[1], u); K.dot(g, X, Y, p.y, lerp(11, 9, u)); if (p.wrong) K.ring(g, X, Y, 17, C.yellow, s.mark, 4); }
        x.op(ax, 1); x.op(lg, 1); a.forEach(e => x.op(e, s.lab)); b.forEach(e => x.op(e, s.sc));
      };
    }
  });

  /* ---------- one cut is a matter of luck ---------- */
  const AX = v => lerp(170, 1750, (v - .74) / .24), one = K.pile(D.one, 1 / 91, 3), five = K.pile(D.five, 1 / 91, 3), ST = 19;
  const axis = (x, Y, label) => { const G = x.g(); x.svg('line', { x1: AX(.75), x2: AX(.97), y1: Y, y2: Y, stroke: C.grey, 'stroke-width': 2.5 }, G); for (const v of [.75, .8, .85, .9, .95]) { x.svg('line', { x1: AX(v), x2: AX(v), y1: Y, y2: Y + 12, stroke: C.grey, 'stroke-width': 2.5 }, G); x.svg('text', { x: AX(v), y: Y + 46, class: 'tick', 'text-anchor': 'middle' }, G, pct(v)); } if (label) x.svg('text', { x: AX(.86), y: Y + 100, class: 'lab', 'text-anchor': 'middle' }, G, label); return G; };
  const heap = (g, L, Y, color, u, from = -40) => L.forEach((q, i) => { const w = ease(clamp(u * 2.2 - 1.2 * i / L.length)); if (w <= 0) return; g.globalAlpha = Math.min(1, w * 3); g.fillStyle = color; g.beginPath(); g.arc(AX(q.v) + q.c * ST, lerp(from, Y - 12 - q.r * ST, w), 8.2, 0, K.TAU); g.fill(); g.globalAlpha = 1; });
  const lo = L => Math.min(...L), hi = L => Math.max(...L);
  Deck.add({
    id: 'luck', name: 'The luck of one cut', sources: [SRC.cal],
    intro: { all: 0, tx: 0 },
    frames: [
      { all: 1, tx: 1, _d: 4200, _lin: ['all'], _t: { all: [.15, .87], tx: [.87, 1] } }
    ],
    build(x) {
      const cl = K.sheet(x), Y = 760, F = D.folds[0][0], l1 = x.html(AX(F), 0, 'lab halo2', 'our cut, ' + pct(F), 'center'), h = x.html(960, 150, 'lab', '', 'center'), t = x.html(960, 240, 'say', `From <b>${pct(lo(D.one))}</b> to <b>${pct(hi(D.one))}</b>.`, 'center'); axis(x, Y, 'right on the hidden tumors');
      return s => {
        const g = cl(); heap(g, one, Y, C.muted, s.all, 330); const top = Math.max(0, ...one.filter((q, i) => Math.abs(q.v - F) < .004 && s.all * 2.2 - 1.2 * i / 100 > .6).map(q => q.r + 1)), yy = Y - 12 - top * ST; g.fillStyle = C.yellow; g.beginPath(); g.arc(AX(F), yy, 11, 0, K.TAU); g.fill();
        l1.style.top = yy - 44 + 'px'; x.op(l1, 1 - s.all * 5); h.innerHTML = s.all > 0 ? `${Math.max(1, Math.min(100, Math.round(s.all * 100)))} different cuts of the same tumors, same model` : ''; x.op(h, s.all * 6); x.op(t, s.tx);
      };
    }
  });

  /* ---------- five folds ---------- */
  const S1 = 18, PW = 13 * S1, GAP = 26, FX = i => 130 + i * (PW + GAP), FY = r => 96 + r * 170;
  K.strip = { S1, PW, GAP, FX, FY };
  Deck.add({
    id: 'folds', name: 'Five folds', sources: [SRC.cal, SRC.cv],
    frames: [
      { cut: 1, rows: 0, avg: 0 },
      { rows: 1, _d: 1500 },
      { rows: 5, _d: 5200, _lin: ['rows'] },
      { avg: 1, _d: 1400 }
    ],
    build(x) {
      const cl = K.sheet(x), sc = D.folds[0].map((v, r) => { const e = x.html(1560, FY(r) + 63, 'read', pct(v)); e.style.fontSize = '64px'; return e; });
      const c0 = x.html(130, 330, 'lab', '455 tumors, shuffled and cut into five equal pieces, called folds'), c1 = x.html(FX(0), FY(1) + 6, 'lab', 'hidden'), c2 = x.html(FX(1), FY(1) + 6, 'lab', 'the model learns from these four'), av = x.html(1560, 985, 'read', pct(D.cv[0])), al = x.html(1530, 985, 'say', 'Each fold is hidden once. This is <b>five-fold cross-validation</b>. The average is'); al.style.cssText += ';font-size:42px;transform:translate(-100%,-50%);white-space:nowrap'; av.style.cssText += `;font-size:84px;color:${C.yellow}`; c1.style.color = C.yellow;
      return s => {
        const g = cl();
        for (let r = 0; r < 5; r++) {
          const u = r ? clamp(s.rows - r) : 1, v = r ? clamp(u * 2 - 1) : s.rows > 0 ? clamp(s.rows * 2 - 1) : 0, dim = r ? 1 : clamp(s.rows * 2); if (u <= 0) { x.op(sc[r], 0); continue; }
          for (let f = 0; f < 5; f++) { const h = f === r; K.piece(g, f, FX(f), FY(r), S1, { a: Math.min(1, u * 2) * (h ? 1 : lerp(1, lerp(.45, .16, s.avg), dim)), mark: h ? v : 0, frame: h ? dim * Math.min(1, u * 2) : 0 }); }
          x.op(sc[r], clamp(v * 2 - 1));
        }
        x.op(c0, 1 - s.rows * 3); const k = clamp(s.rows * 3 - 1) * (1 - clamp((s.rows - 1) * 8)); x.op(c1, k); x.op(c2, k); x.op(av, s.avg); x.op(al, s.avg);
      };
    }
  });

  /* ---------- the average is steadier ---------- */
  Deck.add({
    id: 'steady', name: 'A steadier number', sources: [SRC.cal],
    intro: { v: 0, tx: 0 },
    frames: [{ v: 1, tx: 1, _d: 3400, _lin: ['v'], _t: { v: [0, .85], tx: [.85, 1] } }],
    build(x) {
      const cl = K.sheet(x), Y1 = 380, Y2 = 850; axis(x, Y1); axis(x, Y2, 'right on the hidden tumors');
      x.html(AX(.75), 110, 'lab', '100 single cuts'); const b = x.html(AX(.75), 540, 'lab', `<b style="color:${C.yellow}">100 five-fold averages</b>`), t = x.html(1770, 640, 'lab', 'five times the training,<br>a much steadier answer', 'right');
      return s => { const g = cl(); heap(g, one, Y1, C.muted, 1); heap(g, five, Y2, C.yellow, s.v, 470); x.op(b, s.v * 5); x.op(t, s.tx); };
    }
  });
})();
