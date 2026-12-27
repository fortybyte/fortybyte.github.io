// Choosing with the folds, keeping a test set, and the same steps in scikit-learn.
(() => {
  const K = Kit, { C, D, P, clamp, ease, lerp, seg, pct } = K, BX = K.BOX, KS = D.ks;

  /* ---------- how many neighbors should vote? ---------- */
  const GX = i => 1200 + i * 88, GY = v => lerp(660, 130, (v - .75) / .25), BEST = D.cv.indexOf(Math.max(...D.cv));
  const curve = (L, k) => { const n = Math.floor(k), p = L.slice(0, n + 1).map((v, i) => [GX(i), GY(v)]); if (k > n) p.push([lerp(GX(n), GX(n + 1), k - n), lerp(GY(L[n]), GY(L[n + 1]), k - n)]); return p; };
  Deck.add({
    id: 'choose', name: 'Choose with the folds', sources: [SRC.cal, SRC.cv],
    frames: [
      { k: 0, far: 0, best: 0, sl: 1 },
      { k: 7, far: 7, _d: 6500, _lin: ['k', 'far'] },
      { k: BEST, best: 1, _d: 2200, _t: { k: [0, .75], best: [.8, 1] } }
    ],
    build(x) {
      const cl = K.sheet(x), ax = K.axes(x), G = x.g(); for (const v of [.8, .9, 1]) { x.svg('line', { x1: 1170, x2: 1850, y1: GY(v), y2: GY(v), stroke: '#333330', 'stroke-width': 2 }, G); x.svg('text', { x: 1156, y: GY(v) + 10, class: 'tick', 'text-anchor': 'end' }, G, pct(v)); }
      KS.forEach((k, i) => x.svg('text', { x: GX(i), y: 706, class: 'tick', 'text-anchor': 'middle' }, G, String(k))); x.svg('text', { x: GX(3.5), y: 756, class: 'lab', 'text-anchor': 'middle' }, G, 'neighbors that vote');
      const a = x.html(1282, GY(.985), 'lab', 'right on tumors it has seen'), b = x.html(1190, GY(.8) + 34, 'lab', `<b style="color:${C.yellow}">five-fold average</b>`), r = x.html(0, 0, 'lab halo2', pct(D.cv[BEST]), 'center'); r.style.fontSize = '44px'; a.style.color = C.muted;
      x.slider({ x: 1170, y: 880, w: 680, label: 'neighbors that vote', key: 'k', show: 'sl', min: 0, max: 7, step: 1, fmt: v => KS[Math.round(v)] });
      return s => {
        const g = cl(); g.drawImage(K.byK(s.k), BX.x, BX.y, BX.w, BX.h); g.strokeStyle = C.rule; g.lineWidth = 2; g.strokeRect(BX.x, BX.y, BX.w, BX.h); for (const p of P) K.dot(g, ...K.at(BX, p), p.y, 7);
        for (const [L, c] of [[D.seen, C.muted], [D.cv, C.yellow]]) {
          const q = curve(L, s.far); g.strokeStyle = c; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.fillStyle = c; for (let i = 0; i <= Math.floor(s.far + 1e-6); i++) { g.beginPath(); g.arc(GX(i), GY(L[i]), 8, 0, K.TAU); g.fill(); }
          const e = curve(L, s.k).at(-1); K.ring(g, ...e, 17, c, 1, 4);
        }
        g.globalAlpha = .5; g.strokeStyle = C.grey; g.lineWidth = 2; g.beginPath(); g.moveTo(GX(s.k), 130); g.lineTo(GX(s.k), 660); g.stroke(); g.globalAlpha = 1;
        r.style.left = GX(BEST) + 'px'; r.style.top = GY(D.cv[BEST]) + 58 + 'px'; x.op(r, s.best); x.op(ax, 1); x.op(a, 1); x.op(b, 1);
      };
    }
  });

  /* ---------- the winner was also lucky ---------- */
  const QX = n => 960 + (n - 45.5) * 62, [q1, q2] = D.quiz, WIN = q1.indexOf(Math.max(...q1)), A = K.pile(q1, 1, 2), B = K.pile(q2, 1, 2), QS = 25;
  Deck.add({
    id: 'quiz', name: 'The winner was lucky', sources: [SRC.cal],
    frames: [{ two: 0, tx: 0 }, { two: 1, tx: 1, _d: 2200, _t: { two: [0, .75], tx: [.8, 1] } }],
    build(x) {
      const cl = K.sheet(x), Y1 = 420, Y2 = 850, ax = (Y, o) => { const G = x.g(); x.svg('line', { x1: QX(32), x2: QX(59), y1: Y, y2: Y, stroke: C.grey, 'stroke-width': 2.5 }, G); for (const n of [35, 40, 45, 50, 55]) x.svg('text', { x: QX(n), y: Y + 42, class: 'tick', 'text-anchor': 'middle' }, G, String(n)); return G; };
      const a1 = ax(Y1), a2 = ax(Y2); x.html(120, 100, 'lab', '100 people guess on a true-or-false quiz<br>with 91 questions'); const w1 = x.html(QX(q1[WIN]), Y1 - 78, 'lab halo2', `<b style="color:${C.yellow}">best guesser, ${q1[WIN]} (${pct(q1[WIN] / 91)})</b>`, 'center'), h2 = x.html(120, 560, 'lab', 'the same people, a new quiz'), w2 = x.html(1690, 640, 'lab halo2', `<b style="color:${C.yellow}">same person, ${q2[WIN]} (${pct(q2[WIN] / 91)})</b>`, 'right'); x.html(QX(45.5), Y1 + 84, 'lab', 'right answers', 'center'); const why = x.html(960, 975, 'say', 'The best of many scores is <b>partly luck</b>. So is our 91%.', 'center'); why.style.cssText += ';font-size:54px;white-space:nowrap';
      return s => {
        const g = cl(), at = (p, Y) => [QX(p.v) + p.c * QS, Y - 16 - p.r * QS];
        A.forEach((p, i) => { const [X, Y] = at(p, Y1); g.fillStyle = i === WIN ? C.yellow : C.grey; g.beginPath(); g.arc(X, Y, 10.5, 0, K.TAU); g.fill(); });
        if (s.two > 0) A.forEach((p, i) => { if (i === WIN) return; const [X, Y] = at(p, Y1), [U, V] = at(B[i], Y2); g.globalAlpha = Math.min(1, s.two * 4); g.fillStyle = C.grey; g.beginPath(); g.arc(lerp(X, U, s.two), lerp(Y, V, s.two), 10.5, 0, K.TAU); g.fill(); g.globalAlpha = 1; });
        const [X, Y] = at(A[WIN], Y1), [U, V] = at(B[WIN], Y2), e = [lerp(X, U, s.two), lerp(Y, V, s.two)]; if (s.two > 0) { g.strokeStyle = C.yellow; g.globalAlpha = .6; g.lineWidth = 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(X, Y + 14); g.lineTo(...e); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = C.yellow; g.beginPath(); g.arc(...e, 13, 0, K.TAU); g.fill(); }
        x.op(a1, 1); x.op(a2, s.two * 3); x.op(h2, s.two * 3); x.op(w1, 1); x.op(w2, s.tx); x.op(why, s.tx);
      };
    }
  });

  /* ---------- the sealed box, then its code ---------- */
  const BS = 15, BW = 13 * BS, bx = i => 100 + i * (BW + 22), XB = 1290, TW = 19;
  function box(g, X, Y, s, open = 0, mark = 0, a = 1) {            // 114 test tumors, grey until the box is opened
    for (let i = 0; i < 114; i++) { const u = X + (i % TW + .5) * s, v = Y + (Math.floor(i / TW) + .5) * s, w = clamp(open * 3 - 2 * i / 114); g.globalAlpha = a * (1 - w); g.fillStyle = C.grey; g.beginPath(); g.arc(u, v, s * .3, 0, K.TAU); g.fill(); g.globalAlpha = 1; K.dot(g, u, v, D.testy[i], s * .33, a * w); if (D.testwrong[i]) K.ring(g, u, v, s * .56, C.yellow, a * mark, Math.max(2, s * .13)); }
    g.globalAlpha = a; g.strokeStyle = C.yellow; g.lineWidth = 5; g.strokeRect(X - 16, Y - 16, TW * s + 32, 6 * s + 32); g.globalAlpha = 1;
  }
  Deck.add({
    id: 'box', name: 'The sealed box', sources: [SRC.cal, SRC.cv, SRC.data],
    frames: [{ up: 0, code: 0 }, { up: 1, code: 1, _d: 1500, _t: { up: [0, .6], code: [.6, 1] } }],
    build(x) {
      const cl = K.sheet(x), a = x.html(100, 0, 'lab', '455 tumors: learn and choose'), b = x.html(XB - 16, 0, 'lab', `<b style="color:${C.yellow}">114 tumors: the test set</b>`), t = x.html(960, 830, 'say', 'Open the box <b>once</b>, at the end.', 'center'), t0 = x.html(960, 690, 'lab', 'There were 569 tumors. These 114 were locked away before slide 1.', 'center'), c = K.code(x, 100, 440, 'split', ['train_test_split', 'X_test', 'y_test'], 34);
      return s => { const g = cl(), Y = lerp(430, 150, s.up); for (let f = 0; f < 5; f++) K.piece(g, f, bx(f), Y, BS); box(g, XB, Y, 24); a.style.top = b.style.top = Y - 62 + 'px'; x.op(t, 1 - s.up * 3); x.op(t0, 1 - s.up * 3); x.op(c, s.code); };
    }
  });

  /* ---------- a leak ---------- */
  const NX = 1290, NY = 150, NC = 26, NR = 40, CW = 20, CH = 17, rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), noise = Array.from({ length: NC * NR }, rnd), COIN = Array.from({ length: NR }, () => rnd() < .5), PICK = [3, 8, 9, 15, 21], AGAIN = [1, 8, 12, 18, 23];
  Deck.add({
    id: 'leak', name: 'A leak', sources: [SRC.leak],
    frames: [{ q: 1, wrong: 0, right: 0 }, { q: 0, wrong: 1, _d: 1300, _t: { q: [0, .3], wrong: [.35, 1] } }, { wrong: 0, right: 1, _d: 1300, _t: { wrong: [0, .35], right: [.4, 1] } }],
    build(x) {
      const cn2 = [0, 1].map(() => { const e = x.html(330, 806, 'lab', 'a coin would get 0.5'); e.style.color = C.muted; return e; }), cl = K.sheet(x), n = K.code(x, 100, 140, 'noise', ['noise', 'coins'], 31), q = x.html(100, 720, 'say', 'Random numbers. Coin-flip answers.<br><b>There is nothing to learn.</b>'); q.style.fontSize = '50px';
      const w = K.code(x, 100, 250, 'wrong', ['SelectKBest', 'fit_transform'], 31), wo = K.out(x, 100, 760, 'wrong'), r = K.code(x, 100, 140, 'right', ['Pipeline', 'SelectKBest', 'pipe'], 31), ro = K.out(x, 100, 760, 'right');
      const lw = x.html(NX - 20, 930, 'lab', `The 25 columns that best match<br>the coins, picked with the<br><b style="color:${C.bad}">hidden rows in view.</b>`), lr = x.html(NX - 20, 910, 'lab', `Picked again in every fold, from<br>the <b style="color:${C.ben}">training rows only.</b>`), hd = x.html(NX - 26, 0, 'lab', 'hidden', 'right'); hd.style.color = C.yellow; const cn = x.html(NX + NC * CW + 30, 106, 'lab', 'coin', 'center'), nm = x.html(NX, 106, 'lab', 'random columns'); [cn, nm].forEach(e => { e.style.color = C.muted; e.style.fontSize = '28px'; });
      for (const e of [wo, ro]) e.style.fontSize = '64px';
      return s => {
        const g = cl(), z = Math.max(s.wrong, s.right), L = s.right > s.wrong ? AGAIN : PICK; g.globalAlpha = 1;
        for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) { const v = noise[j * NC + i], hidRow = j < 8, on = L.includes(i) ? (hidRow ? s.wrong : z) : 0; g.globalAlpha = lerp(.12 + .5 * v, on > 0 ? .35 + .65 * v : .1 + .22 * v, on > 0 ? on : z); g.fillStyle = on > .01 ? (s.wrong > s.right ? C.bad : C.ben) : C.ink; g.fillRect(NX + i * CW, NY + j * CH, CW - 2, CH - 2); }
        g.globalAlpha = 1; for (let j = 0; j < NR; j++) { g.fillStyle = COIN[j] ? C.ink : C.rule; g.beginPath(); g.arc(NX + NC * CW + 30, NY + (j + .5) * CH, 6.5, 0, K.TAU); g.fill(); }
        g.globalAlpha = z; g.strokeStyle = C.yellow; g.lineWidth = 4; g.strokeRect(NX - 8, NY - 6, NC * CW + 58, 8 * CH + 10); g.globalAlpha = 1; hd.style.top = NY + 4 * CH + 'px';
        x.op(hd, z); x.op(n, s.q); x.op(q, s.q); x.op(w, s.wrong); x.op(wo, s.wrong * 2 - 1); x.op(r, s.right); x.op(ro, s.right * 2 - 1); x.op(cn2[0], s.wrong * 2 - 1); x.op(cn2[1], s.right * 2 - 1); x.op(lw, s.wrong * 2 - 1); x.op(lr, s.right * 2 - 1);
      };
    }
  });

  /* ---------- what a pipeline does in each fold ---------- */
  const mini = (g, f, X, Y, s, o) => K.piece(g, f, X, Y, s, o), PX = 1215, MS = 8.6, MW = 13 * MS, mx = f => PX + f * (MW + 14);
  Deck.add({
    id: 'pipe', name: 'A pipeline', sources: [SRC.cv, SRC.leak],
    intro: { fit: 0 },
    frames: [{ fit: 1, test: 0, _d: 3200 }, { test: 1, _d: 3000 }],
    build(x) {
      const cl = K.sheet(x), c = K.code(x, 100, 200, 'pipe', ['Pipeline', '"scale"', '"knn"'], 31), X0 = PX, W = 5 * MW + 56, bxs = [[410, 'scale', `radius: average ${D.fit0[0]}, spread ${D.fit0[1]}`], [640, 'knn', 'remembers 364 tumors']];
      const T = bxs.map(([Y, n, l]) => [x.html(X0 + 30, Y + 42, 'mono', n), x.html(X0 + 30, Y + 98, 'lab', l)]), f = x.html(X0 - 8, 82, 'lab', `<b style="color:${C.ben}">fit</b>: the four training pieces go in`), t = x.html(X0 - 8, 82, 'lab', `<b style="color:${C.yellow}">score</b>: the hidden piece goes through`), IN = X0 + W - MW - 14, r = x.html(IN + MW / 2, 920, 'read', pct(D.folds[0][0]), 'center'), note = x.html(100, 760, 'lab', 'Two steps, one object. The first puts radius<br>and texture on the same scale. Fitting the<br>pipeline fits both steps, scoring uses both.'); r.style.fontSize = '84px'; T.forEach(e => { e[1].style.color = C.muted; });
      return s => {
        const g = cl(); for (const [Y] of bxs) { g.strokeStyle = C.rule; g.lineWidth = 3; g.fillStyle = '#191918'; g.fillRect(X0, Y, W, 140); g.strokeRect(X0, Y, W, 140); }
        g.strokeStyle = C.grey; g.fillStyle = C.grey; g.lineWidth = 4; for (const [a, b] of [[270, 394], [560, 624], [790, 854]]) { const X = IN + MW / 2; g.globalAlpha = a > 700 ? clamp(s.test * 4 - 2) : 1; g.beginPath(); g.moveTo(X, a); g.lineTo(X, b - 8); g.stroke(); g.beginPath(); g.moveTo(X - 11, b - 12); g.lineTo(X + 11, b - 12); g.lineTo(X, b + 4); g.fill(); g.globalAlpha = 1; }
        for (let i = 0; i < 5; i++) mini(g, i, mx(i), 130, MS, { a: i ? lerp(1, .4, s.test) : lerp(.35, 1, s.test), frame: i ? 0 : lerp(.45, 1, s.test) });
        const move = (i, u) => { if (u <= 0 || u >= 1) return; const Y = u < .5 ? lerp(130, 450, ease(u * 2)) : lerp(450, 680, ease(u * 2 - 1)), X = lerp(mx(i), IN, ease(clamp(u * 2.6))); mini(g, i, X, Y, MS, { a: Math.min(1, (1 - u) * 6, u * 12), frame: i ? 0 : 1 }); };
        for (let i = 1; i < 5; i++) move(i, clamp(s.fit * 1.75 - .25 * (4 - i))); move(0, clamp(s.test * 1.35));
        x.op(c, 1); x.op(note, s.fit); x.op(f, s.fit * 5 * (1 - s.test * 5)); x.op(t, s.test * 5 - 1.2); x.op(r, s.test * 5 - 4); T.forEach(([a, b], i) => { x.op(a, 1); x.op(b, clamp((s.fit - .3 - .25 * i) * 6)); });
      };
    }
  });

  /* ---------- cross_val_score, then a search ---------- */
  Deck.add({
    id: 'score', name: 'Cross-validate it', sources: [SRC.cv],
    intro: { r: 0 }, frames: [{ r: 5, _d: 3600, _lin: ['r'] }],
    build(x) {
      const cl = K.sheet(x), c = K.code(x, 100, 220, 'cv', ['cross_val_score', 'cv=5'], 31), o = K.out(x, 100, 610, 'cv'), Y = r => 190 + r * 118, L = D.folds[0].map((v, r) => x.html(1880, Y(r) + 30, 'lab', `<b>${v.toFixed(2)}</b>`, 'right')), av = x.html(1880, Y(5) + 30, 'lab', `<b style="color:${C.yellow}">average ${D.cv[0].toFixed(2)}</b>`, 'right');
      return s => { const g = cl(); for (let r = 0; r < 5; r++) { const u = clamp(s.r - r); for (let f = 0; f < 5; f++) K.piece(g, f, PX + f * 113, Y(r), 7.8, { a: f === r ? lerp(.45, 1, u) : lerp(.45, .3, u), frame: f === r ? u : 0, mark: f === r ? u : 0 }); x.op(L[r], u); } x.op(c, 1); x.op(o, s.r - 4); x.op(av, s.r - 4); };
    }
  });
  Deck.add({
    id: 'search', name: 'Search for the best setting', sources: [SRC.grid, SRC.cv],
    intro: { n: 0, best: 0 }, frames: [{ n: 40, best: 1, _d: 4600, _lin: ['n'], _t: { n: [0, .82], best: [.85, 1] } }],
    build(x) {
      const cl = K.sheet(x), c = K.code(x, 100, 200, 'grid', ['GridSearchCV', 'knn__n_neighbors', 'grid', 'cv=5'], 28), nm = x.html(100, 130, 'lab', `<span class="mono" style="color:${C.yellow}">knn__n_neighbors</span> &ensp; step, two underscores, setting`), o = K.out(x, 100, 640, 'grid'), t = x.html(100, 860, 'lab', '40 models to choose, then one more<br>trained on all 455 with the winner'), X = i => 1290 + i * 72, Y = r => 250 + r * 72;
      KS.forEach((k, i) => { const e = x.html(X(i) + 33, 212, 'lab', String(k), 'center'); e.style.fontSize = '28px'; e.style.color = C.muted; }); x.html(X(4) - 3, 150, 'lab', 'neighbors that vote', 'center'); const e = x.html(1270, Y(2) + 33, 'lab', 'folds', 'right'), av = x.html(1270, Y(5) + 63, 'lab', 'average', 'right');
      const cells = [...Array(40)].map((_, n) => { const i = Math.floor(n / 5), r = n % 5, q = x.html(X(i) + 33, Y(r) + 33, 'lab', String(Math.round(D.folds[i][r] * 100)), 'center'); q.style.fontSize = '26px'; return q; }), avg = KS.map((_, i) => { const q = x.html(X(i) + 33, Y(5) + 63, 'lab', `<b>${Math.round(D.cv[i] * 100)}</b>`, 'center'); q.style.fontSize = '30px'; return q; });
      return s => {
        const g = cl(); cells.forEach((q, n) => { const i = Math.floor(n / 5), r = n % 5, u = clamp(s.n - n), v = (D.folds[i][r] - .7) / .25; g.globalAlpha = 1; g.strokeStyle = '#333330'; g.lineWidth = 2; g.strokeRect(X(i), Y(r), 66, 66); g.globalAlpha = u * lerp(.08, .55, clamp(v) ** 1.5); g.fillStyle = C.ben; g.fillRect(X(i), Y(r), 66, 66); x.op(q, u); }); g.globalAlpha = s.best; g.strokeStyle = C.yellow; g.lineWidth = 5; g.strokeRect(X(BEST) - 6, Y(0) - 6, 78, 72 * 5 + 104); g.globalAlpha = 1;
        avg.forEach((q, i) => { x.op(q, s.n - 5 * i - 4); q.style.color = s.best > .5 && i === BEST ? C.yellow : C.ink; }); x.op(c, 1); x.op(o, s.best); x.op(t, s.best); x.op(e, 1); x.op(av, 1);
      };
    }
  });

  /* ---------- open the box ---------- */
  Deck.add({
    id: 'test', name: 'Open the box', sources: [SRC.data, SRC.cv],
    intro: { open: 0, mark: 0, sc: 0 }, frames: [{ open: 1, mark: 1, sc: 1, _d: 3800, _t: { open: [.15, .62], mark: [.65, .8], sc: [.82, 1] } }],
    build(x) {
      const cl = K.sheet(x), c = K.code(x, 0, 150, 'test', ['search.score', 'X_test', 'y_test'], 40), o = K.out(x, 960, 830, 'test'), l = x.html(960, 730, 'lab', `${D.testright} of 114 right. This is the number to report.`, 'center'); c.style.left = '960px'; c.style.transform = 'translateX(-50%)'; o.style.transform = 'translateX(-50%)'; o.style.fontSize = '64px';
      return s => { const g = cl(); box(g, 960 - 19 * 23, 330, 46, s.open, s.mark); x.op(c, 1); x.op(o, s.sc); x.op(l, s.sc); };
    }
  });

  /* ---------- when a shuffle is the wrong cut ---------- */
  const call = (cv, more = '') => `cross_val_score(pipe, X, y, <b style="color:${C.yellow}">cv=${cv}${more}</b>)`;
  const TL = 92, TX = (i, n) => 960 - n * (TL + 8) / 2 + i * (TL + 8);
  const tiles = (g, Y, n, name, state, a = 1) => { for (let i = 0; i < n; i++) { const [m, hot] = state(i), X = TX(i, n); g.globalAlpha = a * (m === 'off' ? .16 : 1); g.fillStyle = m === 'hide' ? '#3a3216' : m === 'off' ? '#191918' : '#22302e'; g.fillRect(X, Y, TL, TL); g.strokeStyle = m === 'hide' ? C.yellow : hot ? C.bad : C.rule; g.lineWidth = m === 'hide' || hot ? 5 : 2; g.strokeRect(X, Y, TL, TL); g.fillStyle = m === 'hide' ? C.yellow : hot ? C.bad : C.ink; g.font = '600 38px "Fira Sans", sans-serif'; g.textAlign = 'center'; g.fillText(name(i), X + TL / 2, Y + 60); } g.globalAlpha = 1; };
  Deck.add({
    id: 'groups', name: 'Several rows from one patient', sources: [SRC.cv],
    intro: { g: 0 }, frames: [{ g: 1, _d: 3600, _t: { g: [.65, 1] } }],
    build(x) {
      const cl = K.sheet(x), N = i => 'ABCDE'[Math.floor(i / 3)], H = [1, 8, 12]; x.html(TX(0, 15), 130, 'say', 'Three scans from each patient').style.fontSize = '50px';
      const a = x.html(TX(0, 15), 270, 'mono', call('KFold(5, shuffle=True)')), a2 = x.html(TX(0, 15), 470, 'lab', `<span style="color:${C.yellow}">Hidden</span> scans, but <span style="color:${C.bad}">the same patients</span> are in training.`), b = x.html(TX(0, 15), 660, 'mono', call('GroupKFold(5)', ', groups=patient')), b2 = x.html(TX(0, 15), 860, 'lab', 'A whole patient is hidden at a time.');
      return s => { const g = cl(); tiles(g, 320, 15, N, i => H.includes(i) ? ['hide'] : ['train', H.some(h => N(h) === N(i))]); tiles(g, 710, 15, N, i => i < 3 ? ['hide'] : ['train'], s.g); x.op(a, 1); x.op(a2, 1); x.op(b, s.g); x.op(b2, s.g); };
    }
  });
  Deck.add({
    id: 'time', name: 'Data in time order', sources: [SRC.cv],
    intro: { t: 0 }, frames: [{ t: 5, _d: 4200, _lin: ['t'], _t: { t: [.25, 1] } }],
    build(x) {
      const cl = K.sheet(x), X0 = TX(0, 12); x.html(X0, 100, 'say', 'One row per day').style.fontSize = '50px'; const H = [2, 6, 9], a = x.html(X0, 200, 'mono', call('KFold(5, shuffle=True)')), a2 = x.html(X0, 385, 'lab', `It studies <span style="color:${C.bad}">day 12</span> to predict <span style="color:${C.yellow}">day 3</span>.`), b = x.html(X0, 480, 'mono', call('TimeSeriesSplit(5)')), b2 = x.html(X0, 1010, 'lab', 'Learn from the past, score the days that follow. Keep the last days of all as the test set.');
      const small = (g, r, u) => { const S = 74, n = 12; for (let i = 0; i < n; i++) { const X = X0 + i * (TL + 8), Y = 525 + r * 88, tr = i < 2 + 2 * r, hi = !tr && i < 4 + 2 * r; g.globalAlpha = u * (tr || hi ? 1 : .22); g.fillStyle = hi ? '#3a3216' : tr ? '#22302e' : '#191918'; g.fillRect(X, Y, TL, S); g.strokeStyle = hi ? C.yellow : C.rule; g.lineWidth = hi ? 5 : 2; g.strokeRect(X, Y, TL, S); g.fillStyle = hi ? C.yellow : C.ink; g.font = '600 32px "Fira Sans", sans-serif'; g.textAlign = 'center'; g.fillText(i + 1, X + TL / 2, Y + 48); } g.globalAlpha = 1; };
      return s => { const g = cl(); tiles(g, 245, 12, i => String(i + 1), i => H.includes(i) ? ['hide'] : ['train', i === 11]); for (let r = 0; r < 5; r++) small(g, r, clamp(s.t - r)); x.op(a, 1); x.op(a2, 1); x.op(b, s.t * 3); x.op(b2, s.t - 4); };
    }
  });

  Deck.add({ id: 'end', name: 'What to keep', sources: [SRC.cal, SRC.cv], frames: [{ a: 1 }], build(x) { x.say(960, 500, 1500, 'Let the folds choose.<br><b>Let the test set judge, once.</b>', 84); return () => { }; } });
  Deck.add({
    id: 'refs', name: 'References and credits', frames: [{ a: 1 }],
    build(x) { const b = document.createElement('div'); b.id = 'bib'; x.root.append(b); TalkSources.render(b, TalkSources.collect(Deck.scenes), { columns: 2 }); const c = x.html(100, 930, 'credit', 'Every score, map and code output comes from <a href="https://github.com/fortybyte/fortybyte.github.io/blob/main/presentations/cross-validation/examples.py" target="_blank" rel="noopener noreferrer"><b>examples.py</b></a> and <a href="https://github.com/fortybyte/fortybyte.github.io/blob/main/presentations/cross-validation/calc/build-data.py" target="_blank" rel="noopener noreferrer">calc/build-data.py</a> with scikit-learn 1.6.1. The quiz is simulated. The patients and days on slides 27 and 28 are made up.'); c.style.width = '1700px'; c.style.fontSize = '26px'; return () => { }; }
  });
})();
