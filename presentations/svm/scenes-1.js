(() => {
  const K = Kit, { C, lerp, seg, pct } = K, { clamp, ease } = Deck, R = String.raw, X0 = 1100;
  window.SRC = {
    lfd14: ['Abu-Mostafa, Learning from Data, Lecture 14: Support Vector Machines\nCaltech, 2012, slides 3–17 (margin and dual) and 20 (support vectors limit the error)', 'https://work.caltech.edu/slides/slides14.pdf'],
    lfd15: ['Abu-Mostafa, Learning from Data, Lecture 15: Kernel Methods\nCaltech, 2012, slides 3–13 (kernels) and 14–19 (soft margin)', 'https://work.caltech.edu/slides/slides15.pdf'],
    mit: ['Winston, 6.034 Artificial Intelligence, Lecture 16: Support Vector Machines\nMIT, 2010, transcript pp. 3–11 (the widest street) and 26–27 (the dinner bet)', 'https://ocw.mit.edu/courses/6-034-artificial-intelligence-fall-2010/resources/lecture-16-learning-support-vector-machines/'],
    shew3: ['Shewchuk, CS 189, Lecture 3: Maximum Margin Classifiers\nUC Berkeley, 2025, pp. 16–17', 'https://people.eecs.berkeley.edu/~jrs/189s25/lec/03.pdf'],
    shew4: ['Shewchuk, CS 189, Lecture 4: Soft-Margin Support Vector Machines; Features\nUC Berkeley, 2025, pp. 18–23', 'https://people.eecs.berkeley.edu/~jrs/189s25/lec/04.pdf'],
    nyu: ['Geometrical intuition behind the dual problem\nNYU G22.2565, 2010, slides 1–12, after Bennett and Bredensteiner, ICML 2000', 'https://cs.nyu.edu/~yann/2011f-G22-2565-001/diglib/lecture03b-svm-2010.pdf'],
    ng: ['Ng and Ma, CS229 Lecture Notes, chapters 5 and 6\nStanford, pp. 48–60 (kernels) and 61–80 (margins and SMO)', 'https://cs229.stanford.edu/main_notes.pdf'],
    cv: ['Cortes and Vapnik, Support-Vector Networks\nMachine Learning 20 (1995), pp. 273–297. Bound, p. 275. Postal digits, Tables 1 and 2, pp. 287–288. Scrambled pixels, p. 290', 'https://doi.org/10.1007/BF00994018'],
    burges: ['Burges, A Tutorial on Support Vector Machines for Pattern Recognition\nData Mining and Knowledge Discovery 2 (1998), pp. 121–167. Forces on a sheet, pp. 136–137. Leave-one-out, p. 156', 'https://doi.org/10.1023/A:1009715923555'],
    dec: ['DeCoste and Schölkopf, Training Invariant Support Vector Machines\nMachine Learning 46 (2002), pp. 161–190. Virtual support vectors, Table 1, p. 174', 'https://doi.org/10.1023/A:1012454411458'],
    usps: ['Handwritten ZIP code digits, U.S. Postal Service\nLeCun et al., AT&T; distributed with Hastie, Tibshirani and Friedman, The Elements of Statistical Learning', 'https://hastie.su.domains/ElemStatLearn/datasets/zip.info.txt'],
    earth: ['Natural Earth, 1:110m states and provinces\nPublic domain', 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/']
  };
  const S = SRC;

  /* ---------- the whole record on its road, in all 256 pixels ---------- */
  const AC = 262, FX = K.R.width / 2;
  K.field = (g, { a = 1, crowd = 1, sc = null, zoom = 0, who = K.me, dim = 0, lit = 0, size = 38, roadA = 1, whoA = 1, end = [960, 540, 620], whoX = null, y0 = 540 } = {}) => {
    // position on the stage: up is distance across the road, sideways is a second direction in the pictures
    const pos = p => [p === who && whoX ? whoX : 960 + p.side * 285, y0 - (p === who && sc !== null ? sc : p.f) * FX * AC];
    const [mx, my] = pos(who), k = (end[2] / size) ** zoom, u = k === 1 ? 0 : (1 - 1 / k) / (1 - size / end[2]), cx = lerp(960, mx, u), cy = lerp(540, my, u), ex = lerp(960, end[0], zoom), ey = lerp(540, end[1], zoom), P = p => { const [x, y] = pos(p); return [ex + (x - cx) * k, ey + (y - cy) * k]; };
    if (roadA * a > .004) {
      const Y = d => ey + (y0 - d - cy) * k, e = FX * AC; g.globalAlpha = a * roadA; g.fillStyle = C.road; g.fillRect(0, Y(e), 1920, Y(-e) - Y(e)); g.strokeStyle = C.muted; g.lineWidth = 3; g.beginPath(); for (const d of [-e, e]) { g.moveTo(0, Y(d)); g.lineTo(1920, Y(d)); } g.stroke();
      g.globalAlpha = a * roadA * (1 - (K.paint || 0)); g.strokeStyle = C.yellow; g.lineWidth = 5; g.setLineDash([34 * k, 26 * k]); g.beginPath(); g.moveTo(ex - (cx + 60) * k, Y(0)); g.lineTo(1920, Y(0)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    }
    if (a * crowd > .004) for (const p of K.pts) { const [x, y] = P(p), s = size * k; if (x < -s || y < -s || x > 1920 + s || y > 1080 + s) continue; K.digit(g, p.img, x - s / 2, y - s / 2, s, K.hue(p.y), { a: a * crowd * (1 - .84 * dim) }); }
    if (lit > 0) for (const i of K.R.sv) { const p = K.pts[i], q = P(p), y = q[1], x = lerp(q[0], K.apart[i], lit), s = size * k * (1 + .6 * lit); g.globalAlpha = lit; g.fillStyle = C.ground; g.fillRect(x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; K.digit(g, p.img, x - s / 2, y - s / 2, s, K.hue(p.y)); g.globalAlpha = lit; g.strokeStyle = C.yellow; g.lineWidth = 3; g.strokeRect(x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6); g.globalAlpha = 1; }
    if (whoA > 0) { const [x, y] = P(who), s = lerp(size * 1.35, end[2], zoom); K.digit(g, who.img, x - s / 2, y - s / 2, s, C.ink, { a: whoA }); }
    return P;
  };
  // the twenty-five holders, moved sideways along their curb until none covers another
  K.apart = {}; for (const v of [-1, 1]) { const L = K.R.sv.filter(i => K.pts[i].y === v).map(i => [i, clamp(960 + K.pts[i].side * 285, 60, 1860)]).sort((a, b) => a[1] - b[1]), gap = 76; for (let i = 1; i < L.length; i++) L[i][1] = Math.max(L[i][1], L[i - 1][1] + gap); let top = 1860; for (let i = L.length - 1; i >= 0; i--) { L[i][1] = Math.min(L[i][1], top); top = L[i][1] - gap; } for (const [i, X] of L) K.apart[i] = X; }
  // the forty-eight states in an equal-area view, with two mail regions lit
  K.states = (g, X, Y, s, a, one, sev) => {
    if (a < .004) return; const Z1 = ['NY', 'PA', 'DE'], Z7 = ['TX', 'OK', 'AR', 'LA']; g.globalAlpha = a; g.lineWidth = 1.6; g.strokeStyle = '#5a5954';
    for (const pass of [0, 1]) for (const [k, rings] of DATA.states) { const z = Z1.includes(k) ? 1 : Z7.includes(k) ? 7 : 0; if (!!z !== !!pass) continue; g.beginPath(); for (const r of rings) { for (let i = 0; i < r.length; i += 2) { const x = X + r[i] * s, y = Y - r[i + 1] * s; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); } g.fillStyle = z === 1 ? K.rgba(C.one, .1 + .8 * one) : z === 7 ? K.rgba(C.sev, .1 + .8 * sev) : '#1c1c1b'; g.fill(); g.stroke(); }
    g.globalAlpha = 1;
  };

  Deck.add({
    id: 'road', name: 'Support Vector Machines', sources: [S.usps, S.cv, S.earth],
    frames: [
      { title: 1, field: 1, zoom: 0, map: 0 },
      { title: 0, field: 0, zoom: 1, _d: 3600, _t: { title: [0, .2], zoom: [.08, 1], field: [.62, .95] } },
      { map: 1, _d: 2000 }
    ],
    build(x) {
      const cl = K.sheetOn(x), t = x.html(120, 540, '', '<h1 class="title" style="font-size:132px">Support Vector Machines</h1>'), n1 = x.html(1445, 200, '', '<span class="title" style="font-size:90px;color:#86d8ca">1</span>', 'center'), n7 = x.html(1190, 905, '', '<span class="title" style="font-size:90px;color:#ff8370">7</span>', 'center'), a1 = x.html(1490, 200, 'lab', 'New York'), a7 = x.html(1235, 905, 'lab', 'Texas');
      return s => {
        const g = cl(), m = ease(clamp(s.map)); K.paint = s.title; K.field(g, { a: s.field, zoom: s.zoom, whoX: 1735, end: [lerp(960, 330, m), 540, lerp(620, 430, m)] });
        K.states(g, 1215, 560, 1330, s.map * 2 - .6, seg(s.map, .55, .8), seg(s.map, .72, 1)); x.op(t, s.title);
        for (const e of [n1, a1]) x.op(e, seg(s.map, .6, .85)); for (const e of [n7, a7]) x.op(e, seg(s.map, .78, 1));
      };
    }
  });

  /* ---------- two measurements ---------- */
  const SEV = K.batch.find(p => p.id === 200), PX = 40, GX = 190, GY = 170, V = K.view();
  const rows = Array.from({ length: 16 }, (_, j) => SEV.img.slice(j * 16, j * 16 + 16).reduce((a, b) => a + b, 0)), cols = Array.from({ length: 16 }, (_, i) => Array.from({ length: 16 }, (_, j) => SEV.img[j * 16 + i]).reduce((a, b) => a + b, 0)), ink = rows.reduce((a, b) => a + b, 0), cx = cols.reduce((s, v, i) => s + v * i, 0) / ink, cy = rows.reduce((s, v, j) => s + v * j, 0) / ink;
  Deck.add({
    id: 'measure', name: 'Two measurements', sources: [S.usps, S.lfd14],
    frames: [
      { crisp: 0, rows: 0, cols: 0, fly: 0, all: 0, dots: 0 },
      { crisp: 1, _d: 1200 },
      { rows: 1, _d: 2200 },
      { cols: 1, _d: 2200 },
      { rows: 0, cols: 0, crisp: 0, fly: 1, _d: 2600, _t: { rows: [0, .2], cols: [0, .2], crisp: [.1, .4], fly: [.2, 1] } },
      { all: 1, _d: 2600 },
      { dots: 1, _d: 1600 }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), num = x.html(1040, 430, 'lab', '<span class="read">256 numbers</span><br>0 is paper, 1 is ink'); num.style.lineHeight = 1.5;
      const h = x.html(1240, 330, 'lab', `balance point<br><span class="read" style="color:${C.yellow}">${SEV.h.toFixed(1)} pixels</span><br>above the middle`), w = x.html(1240, 650, 'lab', `width<br><span class="read" style="color:${C.yellow}">${SEV.w.toFixed(1)} pixels</span><br>typical distance of the ink<br>to either side of its center line`); for (const e of [h, w]) e.style.lineHeight = 1.4;
      return s => {
        const g = cl(), f = ease(s.fly), sz = 640, side = lerp(sz, 58, f), px = lerp(GX, V.X(SEV.w) - 29, f), py = lerp(GY, V.Y(SEV.h) - 29, f); ax(V, s.fly * 2 - 1);
        const on = Math.max(0, 1 - s.dots * 1.6);
        if (s.all > 0) K.batch.forEach((p, i) => { if (p === SEV) return; const u = clamp(s.all * 2.2 - i / 22 * 1.2), e = ease(u), X = V.X(p.w), Y = V.Y(p.h); K.digit(g, p.img, X - 29, Y - 29 - (1 - e) * 60, 58, K.hue(p.y), { a: e * on }); });
        K.dots(g, V, K.batch, 11, s.dots);
        K.digit(g, SEV.img, px, py, side, s.all > .02 ? C.sev : C.ink, { crisp: s.crisp, frame: 1 - f, a: s.all > .02 ? on : 1 }); K.grid(g, px, py, side, s.crisp);
        if (s.rows > 0) { const u = ease(s.rows), Y = GY + (cy + .5) * PX, m = GY + 8 * PX; g.globalAlpha = Math.min(1, s.rows * 2); g.fillStyle = C.grey; rows.forEach((v, j) => g.fillRect(GX + sz + 24, GY + j * PX + 4, v * 26 * u, PX - 8)); g.setLineDash([8, 10]); g.strokeStyle = C.muted; g.lineWidth = 3; g.beginPath(); g.moveTo(GX - 30, m); g.lineTo(GX + sz + 330, m); g.stroke(); g.setLineDash([]); const yy = lerp(m, Y, u); g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(GX - 30, yy); g.lineTo(GX + sz + 330, yy); g.stroke(); g.fillStyle = C.yellow; g.beginPath(); g.moveTo(GX - 30, yy); g.lineTo(GX - 66, yy - 20); g.lineTo(GX - 66, yy + 20); g.fill(); g.globalAlpha = 1; }
        if (s.cols > 0) { const u = ease(s.cols), X = GX + (cx + .5) * PX, b = GY + sz + 24; g.globalAlpha = Math.min(1, s.cols * 2); g.fillStyle = C.grey; cols.forEach((v, i) => g.fillRect(GX + i * PX + 4, b, PX - 8, v * 9 * u)); g.strokeStyle = C.yellow; g.lineWidth = 6; const L = SEV.w * PX * u; g.beginPath(); g.moveTo(X, GY - 20); g.lineTo(X, b + 150); g.moveTo(X - L, b + 128); g.lineTo(X + L, b + 128); for (const e of [X - L, X + L]) { g.moveTo(e, b + 112); g.lineTo(e, b + 144); } g.stroke(); g.globalAlpha = 1; }
        x.op(num, s.crisp * 2 - 1 - s.rows * 3); x.op(h, s.rows * 2 - 1); x.op(w, s.cols * 2 - 1); x.op(lg, s.dots * 2 - 1);
      };
    }
  });

  /* ---------- many perfect lines ---------- */
  const best = K.road(K.batch), FAN = K.fan(K.batch, 0), lineOf = r => { const p = K.polar(r); return { t: p.t, c: p.c }; }, asOne = lineOf(K.road([...K.batch, { ...K.me, y: -1 }])), asSev = lineOf(K.road([...K.batch, { ...K.me, y: 1 }]));
  // one fixed set of perfect lines. Each keeps some room to the nearest digit and disappears when more is asked for.
  const roomOf = l => Math.min(...K.batch.map(p => p.y * (p.w * Math.cos(l.t) + p.h * Math.sin(l.t) - l.c))), SET = Array.from({ length: 110 }, (_, i) => { const l = i === 109 ? lineOf(best) : K.fan(K.batch, i < 60 ? 0 : best.width / 2 * ((i - 60) / 49) ** .8)((i * .61803399) % 1, (i * .75487767 + .37) % 1); return { ...l, room: i === 109 ? 9 : roomOf(l) }; }).sort((a, b) => a.t - b.t), FIRST = FAN(.1, .55);
  K.best = best;
  Deck.add({
    id: 'lines', name: 'Which line?', sources: [S.lfd14, S.mit],
    enter: { one: 0 },
    frames: [
      { one: 1, many: 0, two: 0, say: 0, _d: 1300 },
      { many: 1, _d: 2600 },
      { one: 0, many: 0, two: 1, _d: 2400, _t: { one: [0, .2], many: [0, .3], two: [.35, 1] } },
      { say: 1, _d: 900 }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), ok = x.html(X0, 330, 'lab', '<span class="read">0 of 22 wrong</span>'), sy = x.say(1460, 800, 760, 'Both are perfect so far.<br><b>Which would you trust?</b>', 60);
      const tag = [[C.one, 'this line says 1', 320], [C.sev, 'this line says 7', 400]].map(([c, w, y]) => { const q = x.g(); x.svg('line', { x1: 1450, x2: 1520, y1: y, y2: y, stroke: c, 'stroke-width': 6 }, q); x.svg('text', { x: 1545, y: y + 11, class: 'lab', fill: c }, q, w); return q; });
      return s => {
        const g = cl(); ax(V); K.clip(g, V);
        if (s.many > 0) SET.forEach((l, i) => K.straight(g, V, l, C.yellow, 2.5, .45 * clamp(s.many * 3 - 2 * i / SET.length)));
        K.straight(g, V, FIRST, C.yellow, 5, s.one); K.straight(g, V, asOne, C.one, 5, s.two * 2 - .6); K.straight(g, V, asSev, C.sev, 5, s.two * 2 - 1);
        K.dots(g, V, K.batch); K.star(g, V.X(K.me.w), V.Y(K.me.h), 13, s.two * 3); g.restore();
        if (s.two > 0) { const X = X0 + 10, Y = 210; K.digit(g, K.me.img, X, Y, 300, C.yellow, { a: s.two * 2 }); }
        x.op(ok, Math.max(s.one, s.many) * 2 - 1 - s.two * 4); x.op(lg, 1); x.op(sy, s.say);
        x.op(tag[0], s.two * 3 - 2); x.op(tag[1], s.two * 3 - 2);
      };
    }
  });

  /* ---------- room to wobble ---------- */
  const W = DATA.wobble, WP = K.all(W.img), HOME = K.pts[W.home], RMAX = best.width / 2;
  Deck.add({
    id: 'wobble', name: 'Room to wobble', sources: [S.mit, S.lfd14, S.shew3],
    frames: [
      { near: 1, cloud: 0, disc: 0, r: 0, road: 0 },
      { cloud: 1, _d: 4200, _lin: ['cloud'] },
      { near: 0, cloud: 0, disc: 1, r: .14, _d: 2600, _t: { cloud: [0, .3], near: [.1, .5], disc: [.5, .7], r: [.5, 1] } },
      { r: RMAX, _d: 5200 },
      { road: 1, disc: 0, _d: 1700, _t: { road: [0, .7], disc: [.5, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), CL = { w: HOME.w + .1, h: HOME.h - .15, s: 520 };
      const rd = x.html(X0, 360, 'lab', ''), wd = x.html(X0, 640, 'lab', `<span class="read">the widest road</span><br>${best.width.toFixed(2)} pixels from curb to curb`), cap = x.html(X0, 860, 'lab', 'one seven, as it might have been written'); wd.style.lineHeight = rd.style.lineHeight = 1.5;
      return s => {
        const g = cl(), v = K.mix(K.NEAR, CL, ease(s.near)); ax(v); K.clip(g, v);
        if (s.road > 0) K.drive(g, v, best, { a: s.road, open: ease(s.road) });
        if (s.disc > 0 && s.r > 0) for (const p of K.batch) { g.globalAlpha = s.disc; g.beginPath(); g.arc(v.X(p.w), v.Y(p.h), s.r * v.s, 0, K.TAU); g.fillStyle = K.rgba(K.hue(p.y), .16); g.fill(); g.strokeStyle = K.rgba(K.hue(p.y), .55); g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
        if (s.disc > 0) for (const l of SET) { const z = clamp((l.room - s.r) * 60 + .5); K.straight(g, v, l, C.yellow, l.room > 1 ? lerp(2.5, 5, seg(s.r, RMAX * .9, RMAX)) : 2.5, (l.room > 1 ? lerp(.45, 1, seg(s.r, RMAX * .9, RMAX)) : .45) * z * s.disc * clamp((s.disc - .4) * 3)); }
        const n = s.cloud * W.at.length; W.at.forEach(([w, h], i) => { if (i < n) { g.globalAlpha = clamp(n - i) * .75; g.fillStyle = C.sev; g.beginPath(); g.arc(v.X(w), v.Y(h), 6, 0, K.TAU); g.fill(); g.globalAlpha = 1; } });
        K.dots(g, v, K.batch, lerp(11, 15, s.near)); g.restore();
        const i = Math.min(WP.length - 1, Math.floor(s.cloud * WP.length)), im = s.cloud > 0 ? WP[i] : HOME.img; K.digit(g, im, X0 + 20, 260, 520, C.sev, { a: s.near * 2 - 1 });
        x.op(cap, Math.min(s.near * 3 - 2, s.cloud * 8)); K.star(g, v.X(K.me.w), v.Y(K.me.h), 13, s.road * 2 - 1); x.op(lg, 1 - s.near * 2); rd.innerHTML = `room around every digit<br><span class="read" style="color:${C.yellow}">${s.r.toFixed(2)} pixels</span>`; x.op(rd, Math.max(s.disc, s.road) * 2 - 1); x.op(wd, s.road * 2 - 1);
      };
    }
  });
})();
