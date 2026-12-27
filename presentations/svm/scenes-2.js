(() => {
  const K = Kit, { C, lerp, seg, pct } = K, { clamp, ease } = Deck, R = String.raw, X0 = 1100, S = SRC, V = K.view(), best = K.best, B = K.batch, by = id => B.find(p => p.id === id);
  const SV = best.sv.map(s => s.z), away = B.filter(p => !SV.includes(p)), isSV = p => SV.includes(p);

  /* ---------- who holds the road ---------- */
  const MOVER = by(188), GOAL = { w: 1.45, h: .85 }, rest = B.filter(p => p !== MOVER);
  Deck.add({
    id: 'holders', name: 'What holds the road', sources: [S.cv, S.shew3, S.mit],
    enter: { ring: 0 },
    frames: [
      { ring: 1, gone: 0, u: 0, show: 0, name: 0, _d: 1500 },
      { gone: 1, _d: 2200 },
      { gone: 0, show: 1, u: .4, _d: 3800, _t: { gone: [0, .2], show: [.15, .3], u: [.35, 1] } },
      { u: 1, _d: 3600 },
      { u: 0, show: 0, name: 1, _d: 1800, _t: { u: [0, .6], show: [0, .3], name: [.6, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), wd = x.html(X0, 640, 'lab', ''), sy = x.say(1460, 800, 760, 'The digits at the curb are<br>the <b>support vectors.</b>', 60); wd.style.lineHeight = 1.5; const was = x.html(X0, 360, 'lab', `room around every digit<br><span class="read" style="color:${C.yellow}">${(best.width / 2).toFixed(2)} pixels</span>`); was.style.lineHeight = 1.5;
      x.slider({ x: X0, y: 880, w: 560, label: 'move one seven toward the road', key: 'u', show: 'show', min: 0, max: 1, step: .01, fmt: v => pct(v) });
      return s => {
        const g = cl(); ax(V); K.clip(g, V); const m = { ...MOVER, w: lerp(MOVER.w, GOAL.w, s.u), h: lerp(MOVER.h, GOAL.h, s.u) }, P = [...rest, m], r = K.road(P); K.drive(g, V, r);
        if (s.u > .01) { g.globalAlpha = s.show * .8; g.strokeStyle = C.sev; g.lineWidth = 2.5; g.setLineDash([6, 9]); g.beginPath(); g.moveTo(V.X(MOVER.w), V.Y(MOVER.h)); g.lineTo(V.X(GOAL.w), V.Y(GOAL.h)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
        const hold = r.sv.map(z => z.z); K.dots(g, V, P, 11, p => hold.includes(p) || SV.includes(p) ? 1 : 1 - s.gone); if (s.show > 0) K.dot(g, V.X(m.w), V.Y(m.h), 1, lerp(11, 16, s.show));
        for (const p of hold) K.ring(g, V.X(p.w), V.Y(p.h), 23, s.ring); g.restore();
        SV.forEach((p, i) => { const X = X0 + i * 225, Y = 260; K.digit(g, p.img, X, Y, 180, K.hue(p.y), { a: s.ring * (1 - s.show) * 2 - 1, frame: 1 }); });
        x.op(lg, 1); x.op(was, 1 - s.ring * 2.5); K.star(g, V.X(K.me.w), V.Y(K.me.h), 13, 1 - s.ring * 2.5); wd.innerHTML = `the widest road<br><span class="read">${r.width.toFixed(2)} pixels</span>`; wd.style.top = lerp(640, 330, s.show) + 'px'; x.op(wd, Math.max(1 - s.name * 2, 0) * (s.show > .02 && s.show < .98 ? Math.abs(2 * s.show - 1) : 1)); x.op(sy, s.name);
      };
    }
  });

  /* ---------- hide one digit at a time ---------- */
  const HID = by(196), without = K.road(B.filter(p => p !== HID));
  Deck.add({
    id: 'promise', name: 'A limit on mistakes', sources: [S.cv, S.lfd14, S.burges],
    enter: { ring: 1, one: 0, was: 1 },
    frames: [
      { ring: 0, one: 1, sweep: 0, swing: 0, law: 0, was: 0, _d: 1700, _t: { was: [0, .4], ring: [.2, .6], one: [.4, 1] } },
      { sweep: 18, _d: 5200, _lin: ['sweep'] },
      { ring: 1, one: 0, sweep: 18, swing: 1, _d: 3000, _t: { one: [0, .15], ring: [.05, .25], swing: [.4, .85] } },
      { swing: 0, law: 1, _d: 1900, _t: { swing: [0, .5], law: [.45, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), t = x.html(X0, 330, 'lab', ''), eq = x.tex(X0, 520, R`\frac{\text{mistakes when hidden}}{22}\;\le\;\frac{\hot{3}}{22}`, 54), say = x.html(X0, 700, 'lab', 'Only a support vector can be missed<br>when it is hidden.'), sy = x.say(1460, 800, 760, 'The digits at the curb are<br>the <b>support vectors.</b>', 60); t.style.lineHeight = say.style.lineHeight = 1.5;
      return s => {
        const g = cl(); ax(V); SV.forEach((p, i) => K.digit(g, p.img, X0 + i * 225, 260, 180, K.hue(p.y), { a: s.was, frame: 1 })); x.op(sy, s.was); const r = K.between(best, without, ease(s.swing)); K.clip(g, V); K.drive(g, V, r);
        const k = Math.min(18, Math.floor(s.sweep + 1e-6)), h = s.one > .5 ? away[k] : s.swing > .02 ? HID : null; K.dots(g, V, B, 11, p => p === h ? .001 : 1);
        for (const p of SV) K.ring(g, V.X(p.w), V.Y(p.h), 23, p === h ? 0 : s.ring * .9);
        if (h) { g.setLineDash([7, 7]); K.ring(g, V.X(h.w), V.Y(h.h), 15, 1, K.hue(h.y), 4); g.setLineDash([]); } g.restore();
        x.op(lg, 1); x.op(eq, s.law * 1.6); x.op(say, s.law * 2 - 1);
        const n = k + 1; t.innerHTML = s.one > .5 ? s.sweep > 0 ? `hidden, then tested<br><span class="read">${n} of ${n} right</span><br>the road has not moved` : '' : s.swing > .02 ? `hide a support vector<br><span class="read">the road moves</span><br>this digit still lands on its own side` : ''; x.op(t, s.one > .5 ? s.one * 2 - 1 : s.law > 0 ? 0 : s.swing * 3 - 1.5);
      };
    }
  });

  /* ---------- the ramp ---------- */
  const po = K.polar(best), ct = Math.cos(po.t), st = Math.sin(po.t), mid = { w: (best.p.w + best.q.w) / 2, h: (best.p.h + best.q.h) / 2 }, N = 1 / po.half, PICK = by(178), Q = 74;
  const dOf = p => (p.w - mid.w) * ct + (p.h - mid.h) * st, lOf = p => -(p.w - mid.w) * st + (p.h - mid.h) * ct;
  Deck.add({
    id: 'ramp', name: 'Distance is height over steepness', sources: [S.shew3, S.ng, S.lfd14, S.mit],
    enter: { turn: 0, was: 1 },
    frames: [
      { turn: 1, side: 0, f: 0, pick: 0, k: 1, free: 0, pin: 0, goal: 0, was: 0, _d: 3000, _t: { was: [0, .3], turn: [.2, 1] } },
      { side: 1, f: 1, _d: 2800, _t: { side: [0, .8], f: [.7, 1] } },
      { pick: 1, _d: 1300 },
      { pick: 2, _d: 1700 },
      { pick: 0, free: 1, k: 1.9, _d: 3000, _t: { pick: [0, .2], free: [.2, .4], k: [.35, 1] } },
      { k: 1, free: 0, pin: 1, _d: 2400, _t: { free: [0, .15], k: [.1, .6], pin: [.55, 1] } },
      { goal: 1, _d: 1200 }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), cx = 1060, cy = 560, sc = 235, eq = x.tex(X0, 520, R`\frac{\text{mistakes when hidden}}{22}\;\le\;\frac{\hot{3}}{22}`, 54), eqs = x.html(X0, 700, 'lab', 'Only a support vector can be missed<br>when it is hidden.'); eqs.style.lineHeight = 1.5;
      const f = x.tex(130, 150, R`f(x)=w\cdot x+b`, 66), fl = x.html(130, 242, 'lab quiet', 'zero on the middle line, positive for a 7'), d = x.tex(130, 390, R`\text{distance}=\frac{\text{height}}{\text{steepness}}=\frac{\hot{f(x)}}{\|w\|}=\frac{3.1}{1.75}`, 46), same = x.html(130, 380, 'lab', '<span class="read">same line, same answers</span>'), wide = x.tex(130, 390, R`\text{width}=\frac{\hot{2}}{\|w\|}`, 66);
      const goal = x.tex(1240, 770, R`\min_{w,\,b}\ \tfrac12\|w\|^2`, 60), con = x.tex(1240, 880, R`y_i\,(w\cdot x_i+b)\ge 1\ \text{ for every digit}`, 44), yl = x.html(1240, 955, 'lab quiet', '<i>y<sub>i</sub></i> is +1 for a 7, −1 for a 1'), xl = x.html(1240, 955, 'lab', 'distance from the middle line, pixels');
      const pl = [x.html(0, 0, 'lab', '+1', 'right'), x.html(0, 0, 'lab', '−1', 'right')], wl = x.tex(0, 74, R`\hot{w}`, 50), hv = [x.html(0, 0, 'lab', ''), x.html(0, 0, 'lab', '', 'center')]; for (const e of hv) e.style.color = C.yellow;
      return s => {
        const g = cl(), a = po.t * ease(s.turn), T = ease(s.turn), ca = Math.cos(a), sa = Math.sin(a), ox = lerp(V.X(mid.w), cx, T), oy = lerp(V.Y(mid.h), cy, T), z = lerp(V.s, sc, T), e = ease(s.side); ax(V, 1 - s.turn * 4);
        const P = p => { const w = p.w - mid.w, h = p.h - mid.h, X = ox + (w * ca + h * sa) * z, Y = oy - (-w * sa + h * ca) * z; return [X, lerp(Y, cy - K.score(best, p) * s.k * Q, e)]; };
        g.save(); if (s.turn < .02) { g.beginPath(); g.rect(V.box.x, V.box.y, V.box.w, V.box.h); g.clip(); }
        // the road, turning with the plane
        { const q = [[-1, -9], [-1, 9], [1, 9], [1, -9]].map(([i, l]) => { const w = i * po.half * ct - l * st, h = i * po.half * st + l * ct; return [ox + (w * ca + h * sa) * z, oy - (-w * sa + h * ca) * z]; }); x.op(lg, 1 - s.turn * 3); x.op(eq, s.was); x.op(eqs, s.was); g.fillStyle = C.road; g.beginPath(); q.forEach((c, i) => i ? g.lineTo(...c) : g.moveTo(...c)); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3.5; g.globalAlpha = 1 - .55 * e; g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.moveTo(...q[2]); g.lineTo(...q[3]); g.stroke(); const m = [[0, -9], [0, 9]].map(([, l]) => { const w = -l * st, h = l * ct; return [ox + (w * ca + h * sa) * z, oy - (-w * sa + h * ca) * z]; }); g.strokeStyle = C.yellow; g.lineWidth = 5; g.setLineDash([30, 22]); g.beginPath(); g.moveTo(...m[0]); g.lineTo(...m[1]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
        if (e > 0) {
          g.globalAlpha = e; g.strokeStyle = C.muted; g.lineWidth = 3; g.beginPath(); g.moveTo(130, cy); g.lineTo(1860, cy); g.stroke(); for (let t = -3; t <= 3; t++) if (t) { g.beginPath(); g.moveTo(cx + t * sc, cy - 9); g.lineTo(cx + t * sc, cy + 9); g.stroke(); g.fillStyle = C.muted; g.font = '30px "Fira Sans", sans-serif'; g.textAlign = 'center'; g.fillText(String(t).replace('-', '−'), cx + t * sc, cy + 42); }
          const L = 3.4, top = v => cy - v * N * s.k * Q; g.beginPath(); g.moveTo(cx - L * sc, cy); g.lineTo(cx - L * sc, top(-L)); g.lineTo(cx, cy); g.fillStyle = K.rgba(C.one, .1); g.fill(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + L * sc, top(L)); g.lineTo(cx + L * sc, cy); g.fillStyle = K.rgba(C.sev, .1); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - L * sc, top(-L)); g.lineTo(cx + L * sc, top(L)); g.stroke(); g.globalAlpha = 1;
        }
        if (s.pin > 0) { g.globalAlpha = s.pin; g.strokeStyle = C.yellow; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); for (const j of [-1, 1]) { g.moveTo(cx - 210, cy - j * Q); g.lineTo(cx + 210, cy - j * Q); } g.stroke(); g.setLineDash([]); g.lineWidth = 6; const y = cy + 200; g.beginPath(); g.moveTo(cx - po.half * sc, y); g.lineTo(cx + po.half * sc, y); for (const j of [-1, 1]) { g.moveTo(cx + j * po.half * sc, y - 16); g.lineTo(cx + j * po.half * sc, y + 16); } g.stroke(); g.globalAlpha = 1; }
        for (const p of B) K.dot(g, ...P(p), p.y, 11); for (const p of SV) K.ring(g, ...P(p), 21, s.pin);
        if (s.pick > 0) { const [X, Y] = P(PICK), p1 = clamp(s.pick), p2 = clamp(s.pick - 1); g.globalAlpha = p1; K.ring(g, X, Y, 21, p1); g.globalAlpha = p1; g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(X, Y + 14); g.lineTo(X, lerp(Y + 14, cy, ease(p1))); if (p2 > 0) { g.moveTo(X, cy); g.lineTo(lerp(X, cx, ease(p2)), cy); } g.stroke(); g.globalAlpha = 1; hv[0].style.left = X + 18 + 'px'; hv[0].style.top = (Y + cy) / 2 + 20 + 'px'; hv[0].textContent = `height ${K.score(best, PICK).toFixed(1)}`; hv[1].style.left = (X + cx) / 2 + 60 + 'px'; hv[1].style.top = cy + 78 + 'px'; hv[1].textContent = `${dOf(PICK).toFixed(2)} pixels`; }
        g.restore(); x.op(hv[0], s.pick * 3 - 2); x.op(hv[1], (s.pick - 1) * 3 - 2); if (s.f > 0) { const y = 78, l = N * s.k * 110; g.globalAlpha = s.f; g.strokeStyle = g.fillStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + l - 14, y); g.stroke(); g.beginPath(); g.moveTo(cx + l, y); g.lineTo(cx + l - 24, y - 13); g.lineTo(cx + l - 24, y + 13); g.fill(); g.globalAlpha = 1; wl.style.left = cx + l + 18 + 'px'; } x.op(wl, s.f);
        pl[0].style.left = cx - 224 + 'px'; pl[0].style.top = cy - Q + 'px'; pl[1].style.left = cx + 290 + 'px'; pl[1].style.top = cy + Q + 'px'; for (const q of pl) x.op(q, s.pin);
        x.op(f, s.f); x.op(fl, s.f - s.pick * 0); x.op(d, (s.pick - 1) * 2 - 1); x.op(same, s.free); x.op(wide, s.pin * 2 - 1); x.op(goal, s.goal); x.op(con, s.goal * 2 - 1); x.op(yl, s.goal * 2 - 1); x.op(xl, s.side * (1 - s.goal * 3));
      };
    }
  });

  /* ---------- the shortest bridge ---------- */
  const HA = K.hull(B.filter(p => p.y < 0)), HB = K.hull(B.filter(p => p.y > 0)), far1 = by(129), far7 = by(188);
  Deck.add({
    id: 'bridge', name: 'The shortest bridge', sources: [S.nyu, S.burges, S.cv, S.lfd14],
    frames: [
      { band: 0, road: 0, span: 0, u: 0, say: 0, mix: 0, eq: 0, push: 0, dual: 0, f: 0 },
      { band: 1, _d: 2000 },
      { road: 1, span: 1, _d: 2200, _t: { road: [0, .5], span: [.5, 1] } },
      { u: 1, _d: 3600 },
      { say: 1, _d: 1000 },
      { say: 0, mix: 1, _d: 1700, _t: { say: [0, .3], mix: [.35, 1] } },
      { eq: 1, _d: 1500 },
      { eq: 2, mix: 0, push: 1, _d: 2000, _t: { mix: [0, .3], push: [.3, .8], eq: [.4, 1] } },
      { dual: 1, _d: 2000 },
      { f: 1, _d: 1500 }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), L = x.html(X0, 330, 'lab', ''), W = x.html(X0, 520, 'lab', `the widest road<br><span class="read">${best.width.toFixed(2)} pixels</span>`), sy = x.say(1470, 790, 780, 'No road is wider than any bridge.<br><b>These two are equal.</b>', 58);
      const [a7, b7] = [best.sv.find(z => z.z.id === 196), best.sv.find(z => z.z.id === 217)], tg = [x.html(0, 0, 'lab halo2', pct(a7.c)), x.html(0, 0, 'lab halo2', pct(b7.c)), x.html(0, 0, 'lab halo2', '100%')], m = x.html(X0, 760, 'lab', 'The bridge ends at a mixture of two sevens.');
      const du = x.tex(X0, 262, R`\max_{\hot{\alpha}\ge 0}\ \sum_i\hot{\alpha_i}-\tfrac12\sum_{i,j}\hot{\alpha_i\alpha_j}\,y_iy_j\,(x_i\cdot x_j)`, 45), du2 = x.tex(X0, 400, R`\text{largest value}=\frac{2}{\text{bridge}^2}=\tfrac12\|w\|^2=1.52`, 41), e1 = x.tex(X0, 262, R`w=\frac{2\,(\sev{q}-\one{p})}{\|q-p\|^2}`, 58), mx1 = x.tex(X0, 425, R`\sev{q}=0.38\,s+0.62\,t,\qquad \one{p}=u`, 50), mx2 = x.tex(X0, 415, R`w=\hot{0.57}\,s+\hot{0.95}\,t-\hot{1.52}\,u`, 54), e2 = x.tex(X0, 545, R`w=\sum_i \hot{\alpha_i}\,y_i\,x_i`, 62), e3 = x.tex(X0, 680, R`\sum_i \hot{\alpha_i}\,y_i=0`, 50), e4 = x.html(X0, 780, 'lab', `<span style="color:${C.yellow}"><i>α<sub>i</sub></i></span> is zero unless the digit is a support vector`), e5 = x.tex(X0, 470, R`f(x)=\sum_i \hot{\alpha_i}\,y_i\,(x_i\cdot x)+b`, 62), e6 = x.html(X0, 640, 'lab', '<span class="read" style="font-size:42px">Digits enter only through dot products.</span>'); const pq = [x.tex(0, 0, R`\one{p}`, 44), x.tex(0, 0, R`\sev{q}`, 44)]; for (const e of [L, W]) e.style.lineHeight = 1.5;
      const put = (e, X, Y) => { e.style.left = X + 'px'; e.style.top = Y + 'px'; };
      return s => {
        const g = cl(); ax(V); K.clip(g, V); K.drive(g, V, best, { a: s.road, open: ease(s.road), mid: 1 - .7 * s.span });
        for (const [H, c] of [[HA, C.one], [HB, C.sev]]) { const o = H.reduce((q, p) => ({ w: q.w + p.w / H.length, h: q.h + p.h / H.length }), { w: 0, h: 0 }), k = 1 + 1.2 * (1 - ease(s.band)) ** 2; g.globalAlpha = clamp(s.band * 2); g.beginPath(); H.forEach((p, i) => { const X = V.X(o.w + (p.w - o.w) * k), Y = V.Y(o.h + (p.h - o.h) * k); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fillStyle = K.rgba(c, .1); g.fill(); g.strokeStyle = c; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(); g.globalAlpha = 1; }
        const e = ease(s.u), p = { w: lerp(far1.w, best.p.w, e), h: lerp(far1.h, best.p.h, e) }, q = { w: lerp(far7.w, best.q.w, e), h: lerp(far7.h, best.q.h, e) }, d = Math.hypot(p.w - q.w, p.h - q.h);
        if (s.span > 0) { const v = ease(s.span) * (1 - s.push * .75); g.globalAlpha = s.push ? 1 - s.push * .8 : 1; g.strokeStyle = C.yellow; g.lineWidth = 8; g.beginPath(); g.moveTo(V.X(p.w), V.Y(p.h)); g.lineTo(V.X(lerp(p.w, q.w, ease(s.span))), V.Y(lerp(p.h, q.h, ease(s.span)))); g.stroke(); g.globalAlpha = 1; }
        K.dots(g, V, B, 11, z => isSV(z) ? 1 : 1 - .6 * Math.max(s.mix, s.push)); if (s.span > .9 && s.push < .5) { K.star(g, V.X(p.w), V.Y(p.h), 9); K.star(g, V.X(q.w), V.Y(q.h), 9); }
        if (s.push > 0) best.sv.forEach(z => { const n = z.z.y > 0 ? -1 : 1, X = V.X(z.z.w), Y = V.Y(z.z.h), l = z.a * 92 * ease(s.push), dx = n * ct, dy = -n * st; g.strokeStyle = C.yellow; g.fillStyle = C.yellow; g.lineWidth = 7; g.beginPath(); g.moveTo(X + dx * 16, Y + dy * 16); g.lineTo(X + dx * (16 + l), Y + dy * (16 + l)); g.stroke(); g.beginPath(); const hx = X + dx * (30 + l), hy = Y + dy * (30 + l); g.moveTo(hx, hy); g.lineTo(hx - dx * 22 - dy * 12, hy - dy * 22 + dx * 12); g.lineTo(hx - dx * 22 + dy * 12, hy - dy * 22 - dx * 12); g.fill(); });
        g.restore();
        x.op(lg, 1 - s.eq * 0); L.innerHTML = `this bridge<br><span class="read" style="color:${C.yellow}">${d.toFixed(2)} pixels</span>`; const on = 1 - s.eq * 2; x.op(L, Math.min(s.u * 8, on)); x.op(W, Math.min(s.u * 8, on)); x.op(sy, s.say);
        const T = (z, dx, dy) => [V.X(z.z.w) + dx, V.Y(z.z.h) + dy], sv1 = best.sv.find(z => z.z.y < 0), lab = s.push > .5 ? best.sv.map(z => z.a.toFixed(2)) : null; put(tg[0], ...T(a7, 26, -26)); put(tg[1], ...T(b7, 26, 26)); put(tg[2], ...T(sv1, 24, 30)); tg[0].innerHTML = '<i>s</i>&ensp;' + (lab ? a7.a.toFixed(2) : pct(a7.c)); tg[1].innerHTML = '<i>t</i>&ensp;' + (lab ? b7.a.toFixed(2) : pct(b7.c)); tg[2].innerHTML = '<i>u</i>&ensp;' + (lab ? sv1.a.toFixed(2) : '100%'); for (const z of tg) { z.style.color = C.yellow; x.op(z, Math.max(s.mix * 2 - 1, s.push * 2 - 1)); }
        put(pq[0], V.X(p.w) - 44, V.Y(p.h) - 34); put(pq[1], V.X(q.w) + 18, V.Y(q.h) - 34); for (const z of pq) x.op(z, s.eq > 0 && s.push < .5 ? Math.min(s.eq * 2, 1 - s.push * 2) : 0);
        x.op(m, s.mix * 2 - 1 - s.eq * 4); x.op(e1, Math.min(s.eq * 2 - 1, 1 - s.dual * 2.5)); x.op(du, s.dual * 2 - 1); x.op(du2, Math.min(s.dual * 2 - 1, 1 - s.f * 3)); x.op(mx1, Math.min(s.eq * 2 - 1, 1 - (s.eq - 1) * 3)); x.op(mx2, Math.min((s.eq - 1) * 2 - 1, 1 - s.dual * 2.5)); for (const z of [e2, e3, e4]) x.op(z, Math.min((s.eq - 1) * 2 - 1, 1 - s.f * 2.5)); x.op(e5, s.f * 1.6 - .6); x.op(e6, s.f * 2 - 1);
      };
    }
  });

  /* ---------- digits that stand in the way ---------- */
  const PIN = K.pts[DATA.pinch], SO = DATA.soft, softAt = l => { const i = clamp((l - SO.C[0]) / (SO.C[1] - SO.C[0]), 0, SO.C.length - 1.0001), j = Math.floor(i), u = i - j, f = k => { const [a, b, c] = SO.wb[k], n = Math.hypot(a, b); return { w: [a, b], b: c, width: 2 / n, sv: [] }; }; return K.between(f(j), f(j + 1), u); };
  const PINCH = K.road([...B, PIN]), CLOSE = { w: 1.62, h: .72, s: 330 }, pay = (r, p) => Math.max(0, 1 - p.y * K.score(r, p)), odd = [383, 3543, 1720, 6738].map(id => K.pts.find(p => p.id === id));
  Deck.add({
    id: 'mess', name: 'Digits in the road', sources: [S.cv, S.shew4, S.lfd15],
    frames: [
      { come: 0, all: 0, near: 0, odd: 0, slack: 0, C: 0, obj: 0, show: 0, cap: 0 },
      { come: 1, _d: 4200 },
      { all: 1, _d: 2600 },
      { odd: 1, _d: 1500 },
      { odd: 0, near: 1, slack: 1, _d: 3000, _t: { odd: [0, .2], near: [.15, .6], slack: [.6, 1] } },
      { obj: 1, _d: 1300 },
      { show: 1, C: -2.5, _d: 3000, _t: { show: [0, .2], C: [.25, 1] } },
      { C: 2, _d: 4200 },
      { C: 0, show: 1, cap: 1, _d: 2000, _t: { C: [0, .7], cap: [.6, 1] } }
    ],
    build(x) {
      const cl = K.sheetOn(x), ax = K.axes(x), lg = K.legend(x, X0, 130), wd = x.html(X0, 640, 'lab', ''), n = x.html(X0, 250, 'lab', '<span class="read">1,650 digits</span><br>no straight line gets them all'), sl = x.tex(X0, 260, R`y_i\,f(x_i)\ \ge\ 1-\alt{\xi_i}`, 60), sn = x.html(X0, 370, 'lab', `<span style="color:${C.bad}"><i>ξ<sub>i</sub></i></span> is how far a digit falls short of its curb.<br>From the curb to the middle line counts as 1.`), ob = x.tex(X0, 500, R`\min\ \tfrac12\|w\|^2+\hot{C}\sum_i\alt{\xi_i}`, 62), rd = x.html(X0, 690, 'lab', ''), cp = x.tex(X0 + 440, 620, R`0\le\alpha_i\le \hot{C}`, 54); for (const e of [wd, n, rd, sn]) e.style.lineHeight = 1.5; cp.style.zIndex = 1;
      x.slider({ x: X0, y: 905, w: 560, label: 'price <i>C</i>', key: 'C', show: 'show', min: -2.5, max: 2, step: .02, fmt: v => { const c = 10 ** v; return c < .1 ? c.toFixed(3) : c < 10 ? c.toFixed(2) : c.toFixed(0); } });
      return s => {
        const g = cl(), za = ease(s.all), zn = ease(s.near), v0 = K.mix(K.NEAR, K.FAR, za), v = K.mix({ w: v0.w, h: v0.h, s: v0.s }, CLOSE, zn); ax(v); K.clip(g, v);
        const u = ease(seg(s.come, .55, 1)), z = PIN, r = K.between(best, PINCH, u); K.drive(g, v, r, { a: 1 - s.all * 3 });
        const q = softAt(s.C); K.drive(g, v, q, { a: s.slack * 2 - (s.slack ? 0 : 1) });
        if (s.all > 0) K.dots(g, v, K.pts, lerp(6, 10, zn), clamp(s.all * 1.6) * .85); K.dots(g, v, B, lerp(11, lerp(6, 10, zn), za), 1 - s.all); if (s.come > .5 && s.all < 1) { K.dot(g, v.X(z.w), v.Y(z.h), 1, lerp(14, 6, za)); for (const q of PINCH.sv) K.ring(g, v.X(q.z.w), v.Y(q.z.h), q.z === PIN ? 25 : 21, Math.min(u * 2, 1 - s.all * 3)); }
        if (s.odd > 0) for (const p of odd) K.ring(g, v.X(p.w), v.Y(p.h), 18, s.odd);
        if (s.slack > .5) { const po = K.polar(q); g.strokeStyle = C.bad; g.lineWidth = 4; for (const p of K.pts) { const xi = pay(q, p); if (xi < .004) continue; const k = xi * po.half * p.y; g.globalAlpha = clamp(s.slack * 2 - 1); g.beginPath(); g.moveTo(v.X(p.w), v.Y(p.h)); g.lineTo(v.X(p.w + k * Math.cos(po.t)), v.Y(p.h + k * Math.sin(po.t))); g.stroke(); g.globalAlpha = 1; } }
        g.restore();
        const wv = r ? r.width : 0; if (s.all < .5) { K.digit(g, PIN.img, X0, 230, 250, C.sev, { a: 1 - s.all * 4, frame: 1 }); const q = seg(s.come, 0, .5), e = ease(q), z = lerp(250, 26, e); if (q > 0 && q < 1) K.digit(g, PIN.img, lerp(X0, v.X(PIN.w) - 13, e), lerp(230, v.Y(PIN.h) - 13, e), z, C.sev); }
        odd.forEach((p, i) => K.digit(g, p.img, X0 + (i % 2) * 260, 400 + Math.floor(i / 2) * 270, 230, K.hue(p.y), { a: s.odd * 2 - 1, frame: 1 }));
        x.op(lg, 1); wd.innerHTML = `the widest road<br><span class="read">${wv.toFixed(2)} pixels</span>`; x.op(wd, 1 - s.all * 4); x.op(n, Math.min(s.all * 2 - 1, 1 - s.slack * 5)); x.op(sl, s.slack * 2 - 1); x.op(sn, s.slack * 2 - 1); x.op(ob, s.obj);
        const pd = K.pts.map(p => pay(q, p)), c = pd.filter(e => e > .004).length, T = pd.reduce((a, b) => a + b, 0); rd.innerHTML = `road <span class="read" style="font-size:46px">${q.width.toFixed(2)} pixels</span><br>${c} digits pay, <span style="color:${C.bad}">${T.toFixed(1)}</span> in total`; x.op(rd, s.show); x.op(cp, 0);
        cp.style.left = X0 + 'px'; cp.style.top = '800px'; x.op(cp, s.cap);
      };
    }
  });
})();
