'use strict';
// Module 1 · PointNet: symmetry, features and gradients
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;

// ---------- 13 · One shared MLP, applied to every row ----------
const pick13 = [5, 40, 220, 610, 990, 1500, 2100, 2600, 3050]; // chair rows shown in the matrix
const RX = 640, RY0 = 170, RH13 = 56;
const wC = c => 60 + 640 * Math.log2(c) / 10; // drawn width for c channels
TALK.slide(2, {
  fix: [["The two transform networks also consume sets. Next we inspect what those transforms learn and what their regularizer does not guarantee.", "The two transform networks (T-Nets, later in this module) also consume sets. Next, the whole architecture on one line — then we prove that the max pool really makes the output independent of row order."]],
  lead: { label: "Module 1 · PointNet", head: "Drop the grid. Can a network read the points directly?", sub: "A point cloud is a set: shuffle its rows and it is the same chair. Whatever we build must give <b>the same answer for every ordering</b>.", cue: "State the problem before the figure: the grid is gone and the input is a set. Shuffling the rows leaves the chair unchanged, so the answer must not change either. Ask how a network could guarantee that." },
  canvas: true,
  base: { lc: Math.log2(3), col: 0, head: 0 },
  beats: [
    { cue: 'Nine of the 1024 rows, each a chair point: x, y, z.' },
    { cue: 'The same 3→64→64 map runs on every row. Its weights do not depend on N.', lc: 6, dur: 1200 },
    { cue: 'Widen to 1024 channels. Every row still belongs to one input point.', lc: 10, dur: 1200 },
    { cue: 'Which axis disappears? Channelwise max over the points.', col: 1, dur: 1300 },
    { cue: 'The classifier reads one 1024-vector and emits 40 logits.', head: 1 },
  ],
  html: () => S.open() + `<g id="m13"></g>` + S.close +
    h.at(RX, 100, '<span class="small q" id="lab13"></span>') +
    h.at(RX, 760, '3 × 64 weights + 64 biases, for any number of points', { cls: 'small q', b: 1, e: 2 }) +
    h.at(RX, 760, 'B × 1024 points × 1024 channels → B × 1024 channels: the point axis is gone.', { cls: 'take', b: 3, e: 4 }) +
    h.at(RX, 740, h.table([['global', 'classifier', 'output'], ['1024', '512 → 256 → 40', '40 logits']], { style: 'font-size:27px' }), { b: 4 }),
  draw(c) {
    const p = c.p, v = C.view({ ox: 290, oy: 470, scale: 480 }), sel = new Set(pick13);
    C.drawPoints(c.g, v, q => sel.has(q.i) ? { c: '#ffc581', r: 6 } : { c: '#3d5552', r: 1.8 });
    const ch = Math.round(2 ** p.lc), w = wC(2 ** p.lc), col = p.col;
    let s = '';
    pick13.forEach((pi, r) => {
      const y = RY0 + r * RH13 * (1 - col) + col * (RY0 + 4 * RH13 - RY0);
      const [x2, y2] = C.proj(C.pts[pi].p, v);
      if (col < .05) s += S.line(x2 + 6, y2, RX - 10, y + 22, 'var(--accent)', 1, { attr: ` opacity="${.45 * (1 - col * 20)}"` });
      s += S.rect(RX, y, w, RH13 - 10, col > .5 && r ? 'none' : 'var(--teal)', { op: col > .02 ? (r ? .9 * (1 - col) : .9) : .85, rx: 3 });
      if (ch === 3 && col < .5) s += S.text(RX + 14, y + 33, C.pts[pi].p.map(t => t.toFixed(2)).join('  '), { size: 22, fill: '#111', cls: 'mono' });
    });
    if (col > .5) { s += S.rect(RX, RY0 + 4 * RH13, w, RH13 - 10, 'var(--accent)', { rx: 3 }); s += S.text(RX + w + 18, RY0 + 4 * RH13 + 34, 'max over N', { size: 25, cls: 'acc' }); }
    if (p.head > .01) {
      [512, 256, 40].forEach((k, i) => { s += S.rect(RX + 90 + i * 220, 470 + 30, wC(k) * .25, 40, 'var(--blue)', { op: p.head, rx: 3 }); });
    }
    c.q('#m13').innerHTML = s;
    c.q('#lab13').textContent = col > .5 ? 'one vector per cloud · 1024 channels' : `N rows × ${ch} channels`;
  },
});

// ---------- 13b · The architecture, end to end (PointNet Fig. 2, redrawn) ----------
const bx28 = (x, y, w, hh, label, sub, o = {}) =>
  S.rect(x, y, w, hh, 'none', { stroke: o.acc ? 'var(--accent)' : 'var(--rule)', sw: 2, rx: 10, b: o.b, e: o.e }) +
  S.text(x + w / 2, y + (sub ? 40 : hh / 2 + 9), label, { size: 25, anchor: 'middle', b: o.b, e: o.e }) +
  (sub ? S.text(x + w / 2, y + 70, sub, { size: 20, anchor: 'middle', cls: 'q', b: o.b, e: o.e }) : '');
const dim28 = (x, t, o = {}) => S.text(x, 478, t, { size: 21, anchor: 'middle', cls: 'teal mono', b: o.b, e: o.e });
TALK.add({
  title: 'The architecture, end to end', minutes: 5, canvas: true,
  base: { sg: 0 },
  beats: [
    { cue: 'The paper’s Figure 2, redrawn: follow the chair through the whole network. Input: n rows of xyz — 3,090 here, in any order.' },
    { cue: 'First an input transform: a tiny network reads the whole set, predicts one 3×3 matrix, and applies it to every row — a learned alignment. We open this T-Net two slides from now.' },
    { cue: 'Then the shared MLP from the last slide: 3 → 64 → 64, identical weights on every row. The tensor is n × 64 — still one row per point.' },
    { cue: 'A second T-Net aligns the 64-channel features, and the MLP widens: 64 → 128 → 1024. So far no point has exchanged a word with any other.' },
    { cue: 'The one meeting point: max over the n rows, channel by channel. A single 1024-vector for the whole chair — this is where row order dies.' },
    { cue: 'Classification is three fully connected layers on that vector: 512 → 256 → k scores. The chair reads out as “chair”.' },
    { cue: 'Segmentation keeps every row: staple the global 1024 onto each row’s local 64 — n × 1088 — and a per-point MLP labels every point. The parts from the opening, as predictions.', sg: 1, dur: 900 },
  ],
  notes: 'This slide is the map of module 1; the deep dives before and after it each own one box. It redraws PointNet’s Figure 2 in the deck’s own style — same stages, same dimensions, our chair as the running input. Walk it box by box and keep two questions alive: where could order sensitivity enter, and where does it die? Beat 1: the input T-Net predicts one 3×3 applied to all rows; note it reads the whole set, so it is itself built from shared layers and a max — a small PointNet inside PointNet (details and the regularizer on the T-Net slide). Beat 2 is the previous slide’s object relocated into the pipeline. Beat 3: feature T-Net (64×64, the one that needs the orthogonality penalty) and the widening MLP; say aloud that “no point has spoken to any other” is exact at inference — during training, batch-norm statistics do couple rows, a caveat the critical-points slide returns to. Beat 4 is the thesis cashed in: the only symmetric reduction, and the only place the point axis disappears; everything upstream is per-row. Beat 5: the k is 40 for ModelNet40 — the same 512 → 256 → 40 head the first slide drew. Beat 6, segmentation: concatenate the 64-channel local feature with the 1024 global to get n × 1088, then a per-point MLP (512 → 256 → 128, then m scores per point); the part colours deliberately match the opening slide’s bookkeeping colours — there they were given, here they are predicted. Next slide: prove the max really ignores row order, and meet the critical points that survive it.',
  sources: [
    ['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — Fig. 2 and §5.1', 'https://arxiv.org/abs/1612.00593'],
    ['PointNet official code — models/pointnet_cls.py', 'https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py'],
  ],
  html: () => S.open() +
    // main pipeline
    S.arrow(252, 376, 268, 376, 'var(--quiet)', 2.5, { b: 1 }) +
    bx28(270, 330, 150, 92, 'T-Net', '3 × 3 transform', { b: 1 }) +
    S.arrow(420, 376, 468, 376, 'var(--quiet)', 2.5, { b: 2 }) +
    bx28(470, 330, 200, 92, 'shared MLP', '3 → 64 → 64', { b: 2 }) + dim28(570, 'n × 64', { b: 2 }) +
    S.arrow(670, 376, 718, 376, 'var(--quiet)', 2.5, { b: 3 }) +
    bx28(720, 330, 150, 92, 'T-Net', '64 × 64', { b: 3 }) +
    S.arrow(870, 376, 918, 376, 'var(--quiet)', 2.5, { b: 3 }) +
    bx28(920, 330, 210, 92, 'shared MLP', '64 → 128 → 1024', { b: 3 }) + dim28(1025, 'n × 1024', { b: 3 }) +
    S.arrow(1130, 376, 1178, 376, 'var(--quiet)', 2.5, { b: 4 }) +
    bx28(1180, 330, 130, 92, 'max', 'over n rows', { b: 4, acc: true }) + dim28(1245, '1024', { b: 4 }) +
    S.arrow(1310, 376, 1358, 376, 'var(--quiet)', 2.5, { b: 5 }) +
    bx28(1360, 330, 190, 92, 'FC head', '512 → 256 → k', { b: 5 }) +
    S.text(1455, 300, '“chair”', { size: 30, anchor: 'middle', b: 5 }) +
    // segmentation branch
    S.path('M 570 426 L 570 646 L 758 646', 'var(--quiet)', 2.5, { b: 6 }) +
    S.arrow(758, 646, 768, 646, 'var(--quiet)', 2.5, { b: 6 }) +
    S.path('M 1245 426 L 1245 540 L 1010 540 L 1010 588', 'var(--quiet)', 2.5, { b: 6 }) +
    S.arrow(1010, 588, 1010, 598, 'var(--quiet)', 2.5, { b: 6 }) +
    bx28(770, 600, 240, 92, 'concat', 'local 64 ∥ global 1024', { b: 6 }) +
    S.text(890, 740, 'n × 1088', { size: 21, anchor: 'middle', cls: 'teal mono', b: 6 }) +
    S.arrow(1010, 646, 1078, 646, 'var(--quiet)', 2.5, { b: 6 }) +
    bx28(1080, 600, 230, 92, 'per-point MLP', '512 → 256 → 128 → m', { b: 6 }) +
    S.arrow(1310, 646, 1352, 646, 'var(--quiet)', 2.5, { b: 6 }) +
    S.text(1448, 775, 'one part per point', { size: 21, anchor: 'middle', cls: 'q', b: 6 }) +
    S.close +
    h.at(100, 545, '<span class="mono teal" style="font-size:21px">n × 3</span> <span class="tiny q">· 3,090 rows</span>', { w: 220 }) +
    h.at(110, 90, 'PointNet, Fig. 2 — redrawn, dimensions as published', { cls: 'small q', w: 700 }) +
    h.at(110, 790, 'Per-row layers everywhere; <b>points meet exactly once, at the max</b>.', { cls: 'take', b: 4 }),
  draw(c) {
    const p = c.p, g = c.g;
    C.drawPoints(g, C.view({ ox: 165, oy: 360, scale: 280 }), () => ({ c: '#79ddd2', r: 1.4 }));
    if (p.sg > .01) C.drawPoints(g, C.view({ ox: 1448, oy: 650, scale: 240 }), q => ({ c: C.partColor[q.part], r: 1.3, a: p.sg }));
  },
});

// ---------- 15 · Exercise: max pooling and critical points ----------
const H15 = { A: [1, 4, 0], B: [3, 2, 5], C: [2, 1, 1], D: [9, 0, 0] };
const names15 = ['A', 'B', 'C', 'D'];
const MX15 = 180, MY15 = 230, RW = 74, CW15 = 150;
TALK.slide(4, {
  fix: [["Recomputing a data-dependent T-Net", "Recomputing a data-dependent T-Net (introduced later in this module)"], ["Next we keep point identities while adding the global summary for segmentation.", "Next, the same theorem at full scale: critical sets and ceiling sets, computed live on four different objects."], ['two in the PointNet lab and one to reveal. The lab has a separate five-point, four-channel example: delete and restore a winner, then create a tie.', 'two letting learners click rows on and off and one to reveal. Clicking a row toggles it; try deleting a winner and restoring it.']],
  base: { ord: [0, 1, 2, 3], pres: [1, 1, 1, 0], showMax: 0, crit: 0 },
  beats: [
    { cue: 'Does a shared MLP plus max really ignore order? Columns are learned channels, not xyz. Compute the max after reordering, deleting C, deleting B, adding D.' },
    { cue: 'Reorder to C, A, B. The max does not move.', ord: [1, 2, 0, 3], showMax: 1, dur: 1200 },
    { cue: 'Delete C: unchanged. C wins nothing.', pres: [1, 1, 0, 0] },
    { cue: 'Restore C, delete B: (2, 4, 1). B was a winner.', pres: [1, 0, 1, 0] },
    { cue: 'Restore B, add an outlier D = (9, 0, 0).', pres: [1, 1, 1, 1] },
    { cue: 'Remove D. One winner per channel: {A, B} is a minimal critical set. Now let learners click rows.', pres: [1, 1, 1, 0], crit: 1 },
  ],
  html: () => {
    let s = S.open() + ['h₁', 'h₂', 'h₃'].map((t, j) => S.text(MX15 + 140 + j * CW15, MY15 - 30, t, { size: 30, anchor: 'middle' })).join('');
    s += S.line(MX15 - 40, MY15 - 10, MX15 + 140 + 2.6 * CW15, MY15 - 10, 'var(--rule)', 2);
    s += `<g id="rows15"></g>` + S.close;
    return s + names15.map((n, i) => `<button class="abs btn" data-i id="tog15${i}" style="width:520px;height:64px;opacity:0" aria-label="Toggle row ${n}"></button>`).join('') +
      h.ask('Exercise · 8 min', 'Max after ordering C, A, B; delete C; delete B; then add D = (9, 0, 0). Find a minimal critical set.', { x: 1000, y: 150, w: 540 }) +
      h.at(1000, 440, h.tex(String.raw`g_c=\max_{i} h_{ic}\qquad g(PX)=g(X)`, { cls: 'sm' }), { b: 1 }) +
      h.at(1000, 560, 'Order never matters.<br><b>Deletion and outliers can.</b>', { cls: 'take', w: 560, b: 3 });
  },
  enter(c) {
    names15.forEach((n, i) => { c.q('#tog15' + i).onclick = e => { e.stopPropagation(); TALK.cur.pres = TALK.cur.pres.map((v, k) => k === i ? (v > .5 ? 0 : 1) : v); TALK.redraw(); }; });
  },
  draw(c) {
    const p = c.p; let s = '';
    const live = names15.filter((n, i) => p.pres[i] > .5);
    const mx = [0, 1, 2].map(j => Math.max(...live.map(n => H15[n][j])));
    const base = [0, 1, 2].map(j => Math.max(H15.A[j], H15.B[j], H15.C[j]));
    names15.forEach((n, i) => {
      const y = MY15 + 40 + p.ord[i] * RW, op = n === 'D' ? p.pres[i] : .12 + .88 * p.pres[i];
      s += S.text(MX15, y, n, { size: 34, cls: n === 'D' ? 'red' : 'ink', attr: ` opacity="${op}"` });
      H15[n].forEach((v, j) => {
        const win = p.showMax > .5 && p.pres[i] > .5 && v === mx[j];
        s += S.text(MX15 + 140 + j * CW15, y, v, { size: 36, anchor: 'middle', cls: win ? 'acc' : 'ink', weight: win ? 600 : 400, attr: ` opacity="${op}"` });
      });
      if (p.crit > .5 && (n === 'A' || n === 'B')) s += S.rect(MX15 - 30, y - 42, 530, 60, 'none', { stroke: 'var(--accent)', sw: 2.5, rx: 8 });
      const bt = c.q('#tog15' + i); if (bt) { bt.style.left = (MX15 - 40) + 'px'; bt.style.top = (y - 46) + 'px'; }
    });
    const ym = MY15 + 40 + 4 * RW + 30;
    s += S.line(MX15 - 40, ym - 52, MX15 + 140 + 2.6 * CW15, ym - 52, 'var(--rule)', 2);
    s += S.text(MX15, ym, 'max', { size: 30 });
    mx.forEach((v, j) => s += S.text(MX15 + 140 + j * CW15, ym, p.showMax > .5 ? (live.length ? v : '—') : '?', { size: 42, anchor: 'middle', weight: 600, cls: p.showMax > .5 && v !== base[j] ? 'red' : 'acc' }));
    c.q('#rows15').innerHTML = s;
  },
});

// ---------- 15b · Critical sets and ceilings, at scale ----------
// Three extra objects sampled live, and a fixed seeded random point function h.
// Theorem 2 holds for ANY fixed h, so an untrained network gives genuine critical/ceiling sets.
const lcg15 = s => { let x = s; return () => (x = x * 48271 % 2147483647) / 2147483647; };
function boxes15(boxes, n, rnd) { // area-weighted samples on box surfaces
  const faces = [];
  for (const [o, s] of boxes) for (let ax = 0; ax < 3; ax++) for (const sg of [0, 1]) {
    const ot = [0, 1, 2].filter(d => d !== ax);
    faces.push({ o, s, ax, sg, ot, A: s[ot[0]] * s[ot[1]] });
  }
  const tot = faces.reduce((t, f) => t + f.A, 0), out = [];
  for (let i = 0; i < n; i++) {
    let r = rnd() * tot, f = faces[faces.length - 1];
    for (const ff of faces) { if ((r -= ff.A) <= 0) { f = ff; break; } }
    const p = [0, 0, 0];
    p[f.ax] = f.o[f.ax] + f.sg * f.s[f.ax];
    p[f.ot[0]] = f.o[f.ot[0]] + rnd() * f.s[f.ot[0]];
    p[f.ot[1]] = f.o[f.ot[1]] + rnd() * f.s[f.ot[1]];
    out.push(p);
  }
  return out;
}
function table15(n) {
  const r = lcg15(4101), L = .045, bx = [[[0, 0, .55], [.48, .48, .045]]];
  for (const x of [.02, .48 - .02 - L]) for (const y of [.02, .48 - .02 - L]) bx.push([[x, y, 0], [L, L, .55]]);
  return boxes15(bx, n, r);
}
function mug15(n) {
  const r = lcg15(5203), out = [], R = .17, cx = .24, cy = .24, H = .42;
  const aSide = 2 * Math.PI * R * H, aBot = Math.PI * R * R, aHan = 2 * Math.PI * .028 * (2.4 * .11);
  const tot = aSide + aBot + aHan;
  for (let i = 0; i < n; i++) {
    const u = r() * tot;
    if (u < aSide) { const a = r() * 6.2832; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a), r() * H]); }
    else if (u < aSide + aBot) { const a = r() * 6.2832, rr = R * Math.sqrt(r()); out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), 0]); }
    else { // half-torus handle in the x–z plane
      const ph = r() * 2.4 - 1.2, th = r() * 6.2832, T = .028, RR = .11;
      out.push([.37 + (RR + T * Math.cos(th)) * Math.cos(ph), cy + T * Math.sin(th), .21 + (RR + T * Math.cos(th)) * Math.sin(ph)]);
    }
  }
  return out;
}
function lamp15(n) {
  const r = lcg15(6301), out = [], cx = .24, cy = .24;
  const aBase = 2 * Math.PI * .15 * .03 + Math.PI * .15 * .15, aPole = 2 * Math.PI * .018 * .55, aShade = Math.PI * (.20 + .07) * Math.hypot(.13, .2);
  const tot = aBase + aPole + aShade;
  for (let i = 0; i < n; i++) {
    const u = r() * tot, a = r() * 6.2832;
    if (u < aBase) {
      if (r() < .4) out.push([cx + .15 * Math.cos(a), cy + .15 * Math.sin(a), r() * .03]);
      else { const rr = .15 * Math.sqrt(r()); out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), .03]); }
    } else if (u < aBase + aPole) out.push([cx + .018 * Math.cos(a), cy + .018 * Math.sin(a), .03 + r() * .55]);
    else { const t = r(), rr = .20 - t * .13; out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), .58 + t * .2]); }
  }
  return out;
}
const OBJ15 = (() => {
  const mk = (raw, scale) => ({
    list: raw.map((p, i) => ({ p, i })),
    cen: [0, 1, 2].map(d => raw.reduce((t, p) => t + p[d], 0) / raw.length),
    scale,
  });
  return [{ list: C.pts, cen: C.centroid, scale: 700 }, mk(table15(2600), 700), mk(mug15(2600), 1050), mk(lamp15(2400), 740)];
})();
const feats15 = (() => { // fixed random 2-layer ReLU point function, 3 → 16 → 128
  const r = lcg15(777), g = () => { const u = Math.max(r(), 1e-9), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); };
  const H = 16, K = 128;
  const W1 = [...Array(H)].map(() => [g() * 2.2, g() * 2.2, g() * 2.2]), b1 = [...Array(H)].map(() => g() * .6);
  const W2 = [...Array(K)].map(() => [...Array(H)].map(() => g() / Math.sqrt(H))), b2 = [...Array(K)].map(() => g() * .3);
  return (p, cen) => {
    const x = (p[0] - cen[0]) / .35, y = (p[1] - cen[1]) / .35, z = (p[2] - cen[2]) / .35;
    const h1 = W1.map((w, i) => Math.max(0, w[0] * x + w[1] * y + w[2] * z + b1[i]));
    return W2.map((w, k) => { let s = b2[k]; for (let i = 0; i < H; i++) s += w[i] * h1[i]; return Math.max(0, s); });
  };
})();
const dat15c = [], ceil15c = [];
function dat15(oi) { // per-channel winners and the channel maxima
  if (dat15c[oi]) return dat15c[oi];
  const o = OBJ15[oi], K = 128, M = Array(K).fill(-1), wi = Array(K).fill(0);
  for (const q of o.list) {
    const f = feats15(q.p, o.cen);
    for (let k = 0; k < K; k++) if (f[k] > M[k]) { M[k] = f[k]; wi[k] = q.i; }
  }
  return dat15c[oi] = { win: new Set(wi), M };
}
function ceil15(oi) { // every bbox candidate the max can never see
  if (ceil15c[oi]) return ceil15c[oi];
  const o = OBJ15[oi], { M } = dat15(oi), r = lcg15(90 + oi), out = [];
  const lo = [0, 1, 2].map(d => Math.min(...o.list.map(q => q.p[d]))), hi = [0, 1, 2].map(d => Math.max(...o.list.map(q => q.p[d])));
  for (let i = 0; i < 20000; i++) {
    const p = [0, 1, 2].map(d => lo[d] - .12 * (hi[d] - lo[d]) + 1.24 * (hi[d] - lo[d]) * r());
    const f = feats15(p, o.cen);
    let ok = true;
    for (let k = 0; k < 128; k++) if (f[k] > M[k] + 1e-9) { ok = false; break; }
    if (ok) out.push({ p, i: i });
  }
  return ceil15c[oi] = out;
}
const cl15 = u => `rgb(${Math.round(121 + 134 * u)},${Math.round(221 - 8 * u)},${Math.round(210 - 136 * u)})`;
TALK.add({
  title: 'Critical sets and ceilings, at scale', minutes: 4, canvas: true,
  base: { ob: 0, cr: 0, hd: 0, ub: 0 },
  beats: [
    { cue: 'The theorem you just proved, at full scale: push the chair through a fixed 128-channel point function and keep each channel’s winner. Everyone else fades — the critical set, about fifty points.', demo: { key: 'cr', seq: [0, 1], dur: 2400 } },
    { cue: 'Delete the faded points outright and recompute: all 128 channel maxima are identical. The exercise’s proof, three thousand points at a time.', cr: 1, hd: 1, dur: 900 },
    { cue: 'Now the other direction. The fog is 20,000 candidate points, keeping those that never beat any channel’s ceiling. Add any of them and the max cannot see them. Everything between skeleton and ceiling reads identically.', ub: 1, dur: 1600 },
    { cue: 'Same machine, new object: a table. Its own skeleton emerges — leg tips, corners, edge runs.', ob: 1, cr: 0, hd: 0, ub: 0, dur: 0, demo: { key: 'cr', seq: [0, 1], dur: 2000 } },
    { cue: 'A mug: rim, base and handle claim the channels.', ob: 2, cr: 0, hd: 0, dur: 0, demo: { key: 'cr', seq: [0, 1], dur: 2000 } },
    { cue: 'A lamp, with its ceiling fog: the skeleton is object-specific; the two-sided blindness is universal.', ob: 3, cr: 1, hd: 0, dur: 0, demo: { key: 'ub', seq: [0, 1], dur: 1800 } },
    { cue: 'Robustness and blindness are one fact about max. Lose anything but the skeleton: nothing changes. Gain anything under the ceiling: nothing changes either. The exercise’s outlier D changed the max precisely because it broke the ceiling.', ub: 1, dur: 0 },
  ],
  notes: 'This is PointNet’s Theorem 2 made visible, and it must be staged honestly: h here is a seeded, untrained random network (16 ReLU units into 128 channels), computed live in the page. Say that aloud — the theorem is a statement about ANY fixed per-point function followed by max, so training changes WHICH points are critical, never THAT a small critical set exists. The paper’s Fig. 7 shows trained-network critical sets tracing object skeletons; our random one favours corners and extremal structure instead — comparing the two is a good question for the room. Sizes: at most one winner per channel, so the critical set has at most 128 points (about fifty for the chair, with repeat winners); the real 1,024-channel PointNet allows up to 1,024. The ceiling set is the paper’s upper-bound shape N_S: 20,000 bounding-box candidates, kept when every channel value stays at or below that channel’s max — computed, not asserted, and the deletion equality on beat 2 is likewise exact by construction (winners alone reproduce every channel max). Two readings to leave in the room: robustness — occlusion, dropout and resampling cost nothing until they touch the skeleton — and blindness — clutter under the ceiling is invisible, so a max-pooled network can be fooled by added structure that stays inside the envelope. Connect back to the exercise: outlier D = (9, 0, 0) changed the max precisely because it was NOT under the ceiling. The batch-norm caveat from the architecture slide resolves here: at inference h really is fixed. Next we follow training gradients back through the same max — only winners learn.',
  sources: [
    ['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — Thm. 2 and Fig. 7', 'https://arxiv.org/abs/1612.00593'],
  ],
  html: () =>
    h.at(110, 90, 'a fixed, untrained point function — 16 ReLU units → 128 channels, computed live; the argument holds for any fixed h', { cls: 'small q', w: 700 }) +
    h.at(1060, 150, '<div style="font-size:30px;line-height:1.7"><span class="q">surface points</span> <b id="c15n"></b><br><span class="q">critical set</span> <b class="acc" id="c15c"></b><br><span class="q">channels</span> <b>128</b></div>', { w: 460 }) +
    h.at(1060, 400, 'delete every faded point:<br>all 128 channel maxima <b>unchanged ✓</b>', { cls: 'small', w: 460, b: 1, e: 3 }) +
    h.at(1060, 530, '<span style="color:#8ba3d6">●</span> the ceiling set: candidates the max can never see', { cls: 'small q', w: 440, b: 2, e: 3 }) +
    h.at(1060, 530, '<span style="color:#8ba3d6">●</span> this object’s ceiling set', { cls: 'small q', w: 440, b: 5 }) +
    h.at(1060, 640, 'Lose anything but the skeleton,<br>gain anything under the ceiling:<br><b>the global feature cannot tell</b>.', { cls: 'take', w: 520, b: 6 }),
  draw(c) {
    const p = c.p, g = c.g, oi = Math.round(p.ob), o = OBJ15[oi];
    const v = C.view({ ox: 560, oy: 470, scale: o.scale, c: o.cen });
    const D = dat15(oi);
    if (p.ub > .01) C.drawPoints(g, v, () => ({ c: '#8ba3d6', r: 1, a: .2 * p.ub }), ceil15(oi));
    C.drawPoints(g, v, q => {
      if (D.win.has(q.i)) return { c: cl15(p.cr), r: 2.1 + 2.7 * p.cr, ring: p.ub > .01 ? '#111' : undefined, rw: 2 };
      const a = (1 - .93 * p.cr) * (1 - p.hd);
      return a > .015 ? { c: '#79ddd2', r: 2.1, a } : null;
    }, o.list);
    if (c.q('#c15n')) {
      c.q('#c15n').textContent = fmt.n(o.list.length);
      c.q('#c15c').textContent = D.win.size + ' points';
    }
  },
});

// ---------- 17 · Max routes gradients; shared weights accumulate ----------
const G17 = { A: [0, 2, 0], B: [1, 0, 3], C: [0, 0, 0] };
TALK.slide(6, {
  fix: [["Allocate two minutes to backpropagation, two to historical settings and two to training diagnostics.", "Allocate three minutes to backpropagation and ties, and three to training diagnostics; the historical settings below are for questions, not the screen."], ["Next we examine whether alignment helped in the reported controlled study.", "Next we keep point identities while adding the global summary for segmentation."]],
  base: {},
  beats: [
    { cue: 'Same matrix. Upstream gradient on the pooled vector: (1, 2, 3).' },
    { cue: 'The direct route reaches only the winner of each channel. C gets zeros.' },
    { cue: 'Shared weights still collect a contribution from every winning row.' },
    { cue: 'Ties: torch.amax splits equally; max(dim) picks one index.' },
  ],
  html: () => {
    let s = S.open();
    const x0 = 150, y0 = 230, cw = 140, rw = 70;
    ['h₁', 'h₂', 'h₃'].forEach((t, j) => { s += S.text(x0 + 130 + j * cw, y0 - 58, t, { size: 28, anchor: 'middle' }); s += S.text(x0 + 130 + j * cw - 18, y0 - 26, 'H', { size: 18, anchor: 'middle', cls: 'dim', b: 1 }) + S.text(x0 + 130 + j * cw + 30, y0 - 26, '∂', { size: 18, anchor: 'middle', cls: 'red', b: 1 }); });
    ['A', 'B', 'C'].forEach((n, i) => {
      s += S.text(x0, y0 + i * rw, n, { size: 32, cls: 'ink' });
      H15[n].forEach((v, j) => {
        const win = v === [3, 4, 5][j];
        s += S.text(x0 + 130 + j * cw - 18, y0 + i * rw, v, { size: 32, anchor: 'middle', cls: win ? 'acc' : 'dim', weight: win ? 600 : 400 });
        s += S.text(x0 + 130 + j * cw + 30, y0 + i * rw, G17[n][j], { size: 28, anchor: 'middle', cls: G17[n][j] ? 'red' : 'dim', b: 1 });
      });
    });
    s += S.line(x0 - 20, y0 + 2.45 * rw, x0 + 130 + 2.5 * cw, y0 + 2.45 * rw, 'var(--rule)');
    s += S.text(x0, y0 + 3.3 * rw, 'max', { size: 28 });
    [3, 4, 5].forEach((v, j) => s += S.text(x0 + 130 + j * cw - 18, y0 + 3.3 * rw, v, { size: 32, anchor: 'middle', cls: 'acc', weight: 600 }));
    s += S.text(x0, y0 + 4.4 * rw, '∂L/∂g', { size: 28, cls: 'red' });
    [1, 2, 3].forEach((v, j) => s += S.text(x0 + 130 + j * cw + 30, y0 + 4.4 * rw, v, { size: 32, anchor: 'middle', cls: 'red', weight: 600 }));
    return s + S.close +
      h.at(900, 160, h.tex(String.raw`\frac{\partial L}{\partial H_{ic}}=\frac{\partial L}{\partial g_c}\,\mathbf 1\!\left[i=\arg\max_j H_{jc}\right]`, { cls: 'sm' }), { b: 1, e: 2 }) +
      h.at(900, 160, h.tex(String.raw`\frac{\partial L}{\partial W}=\sum_i \frac{\partial L}{\partial h_i}\,\frac{\partial h_i}{\partial W}`, { cls: 'sm' }), { b: 2, e: 3 }) +
      h.at(900, 140, h.table([['tie [2, 2, 1]', 'gradient'], ['torch.amax', '[0.5, 0.5, 0]'], ['max(dim)', '[1, 0, 0]']], { style: 'font-size:28px' }), { b: 3 });
  },
});

// ---------- 16 · Classification and segmentation need different heads ----------
const blk = (x, y, w, hh, col, lab, sub, o = {}) => S.g(S.rect(x, y, w, hh, col, { rx: 4, op: .85 }) + S.text(x + w / 2, y + hh + 34, lab, { size: 24, anchor: 'middle', cls: 'ink' }) + (sub ? S.text(x + w / 2, y + hh + 64, sub, { size: 21, anchor: 'middle' }) : ''), o);
TALK.slide(5, {
  fix: [["Do not silently substitute the schematic dimensions when reproducing that code.", "Do not silently substitute the schematic dimensions when reproducing that code; this is notes-only detail, so mention it only if someone asks about reproduction."], ["Next we trace how training gradients reach those shared weights.", "Both heads read coordinates as given, so the pose of the object still matters. Next: T-Nets, which try to learn an alignment first."]],
  beats: [
    { cue: 'So far, one label per chair. Segmentation needs one per point. Classification: one global vector, one label per set.' },
    { cue: 'Segmentation keeps a row per point: concatenate local 64 with the broadcast global 1024.' },
    { cue: 'Permute the input rows and the output labels permute the same way: equivariance.' },
  ],
  html: () => S.open() +
    blk(100, 150, 300, 40, 'var(--accent)', 'global 1024', '') + S.arrow(420, 170, 500, 170, 'var(--quiet)') + blk(520, 150, 220, 40, 'var(--blue)', '512 → 256', '') + S.arrow(760, 170, 840, 170, 'var(--quiet)') + blk(860, 150, 60, 40, 'var(--ink)', 'K', 'one label per set') +
    S.g(blk(100, 400, 90, 300, 'var(--teal)', 'local', 'N × 64') + S.text(215, 560, '+', { size: 44, anchor: 'middle', cls: 'ink' }) +
      blk(240, 400, 300, 300, 'var(--accent)', 'global, repeated', 'N × 1024') + S.text(570, 560, '=', { size: 44, anchor: 'middle', cls: 'ink' }) +
      blk(600, 400, 390, 300, 'var(--quiet)', 'N × 1088', '') + S.arrow(1010, 550, 1090, 550, 'var(--quiet)') +
      blk(1110, 400, 160, 300, 'var(--blue)', 'shared MLP', '512→256→128→128') + S.arrow(1290, 550, 1370, 550, 'var(--quiet)') +
      blk(1390, 400, 60, 300, 'var(--ink)', 'N × M', 'label per point'), { b: 1 }) +
    S.close +
    h.at(1000, 160, h.tex(String.raw`f(PX)=P\,f(X)`), { b: 2 }) +
    h.at(1000, 250, 'Each row keeps its own local features,<br>so a shared global vector does not<br>give every point the same label.', { cls: 'small q', b: 2 }),
});

// ---------- 14 · T-Nets learn alignment, not exact invariance ----------
const T0 = [800 + 200, 470];
TALK.slide(3, {
  fix: [["Next we prove the exact invariance that max pooling actually supplies.", "Next we examine whether alignment helped in the reported controlled study."]],
  base: { a: [1, 0, 0, 1] },
  beats: [
    { cue: 'Both heads read raw coordinates, so pose still matters. A T-Net predicts a matrix from the set itself; the network multiplies by it.' },
    { cue: 'The regularizer pushes AAᵀ toward I. At A = I the penalty is zero.' },
    { cue: 'Stretch one axis: A = diag(2, 1). AAᵀ − I = diag(3, 0); penalty 9.', a: [2, 0, 0, 1], dur: 1200 },
    { cue: 'A reflection is perfectly orthogonal: penalty 0. And the penalty is soft.', a: [1, 0, 0, -1], dur: 1400 },
  ],
  html: () => S.open() + `<g id="t14"></g>` + S.close +
    h.at(90, 150, h.tex(String.raw`X'=X\,T_{3}\qquad H'=H\,A_{64}`, { cls: 'sm' })) +
    h.at(90, 240, '<span class="small q">PointNet multiplies row vectors, x A — not column vectors R p, as geometry texts write rotations.</span>') +
    h.at(90, 340, h.tex(String.raw`L_{\text{reg}}=\lVert I-AA^{\top}\rVert_F^{2}`, { cls: 'sm' }), { b: 1 }) +
    h.at(90, 460, '<span class="q small">penalty</span><div class="huge" id="pen14"></div>', { b: 1 }) +
    h.at(90, 680, 'Orthogonal still permits reflection,<br>and a soft penalty enforces neither.', { cls: 'take', w: 560, b: 3 }),
  draw(c) {
    const [a, b, cc, d] = c.p.a, k = 150;
    const M = v => [a * v[0] + b * v[1], cc * v[0] + d * v[1]];
    const sc = v => [T0[0] + v[0] * k, T0[1] - v[1] * k];
    let s = S.line(T0[0] - 400, T0[1], T0[0] + 400, T0[1], 'var(--faint)', 1.5) + S.line(T0[0], T0[1] - 330, T0[0], T0[1] + 330, 'var(--faint)', 1.5);
    const circ = [], ref = [];
    for (let t = 0; t <= 64; t++) { const u = [Math.cos(t / 64 * 6.2832), Math.sin(t / 64 * 6.2832)]; ref.push(sc(u)); circ.push(sc(M(u))); }
    s += S.path('M' + ref.map(q => q.join(' ')).join('L'), 'var(--rule)', 2, { dash: '6 7' });
    s += S.path('M' + circ.map(q => q.join(' ')).join('L'), 'var(--teal)', 3.5);
    // an orientation marker: an "F" drawn in feature space
    const F = [[[-.3, -.5], [-.3, .5], [.35, .5]], [[-.3, .05], [.2, .05]]];
    for (const stroke of F) s += S.path('M' + stroke.map(q => sc(M(q)).join(' ')).join('L'), 'var(--accent)', 6);
    s += S.text(T0[0] + 290, T0[1] + 300, 'feature channels 1, 2', { size: 22, anchor: 'end', cls: 'dim' });
    c.q('#t14').innerHTML = s;
    const P = [a * a + b * b - 1, a * cc + b * d, a * cc + b * d, cc * cc + d * d - 1];
    const el = c.q('#pen14'); if (el) el.textContent = P.reduce((x, y) => x + y * y, 0).toFixed(1);
  },
});

// ---------- 18 · Reported comparison: alignment needs regularization ----------
const r18 = [['No transform', 87.1], ['Input transform', 87.9], ['Feature transform, no regularizer', 86.9], ['Feature transform + regularizer', 87.4], ['Both transforms, regularized', 89.2]];
const bx = v => 760 + (v - 86) / 4 * 700;
TALK.slide(7, {
  beats: [
    { cue: 'Reported ModelNet40 overall accuracy, PointNet Table 5. Not a run of ours.' },
    { cue: 'Which pair isolates the regularizer? The two feature-transform rows: +0.5 points.' },
    { cue: 'None to both: +2.1 points, but two components changed at once.' },
    { cue: 'No run-level uncertainty is reported. Do not claim significance.' },
  ],
  html: () => {
    let s = S.open();
    for (const v of [86, 87, 88, 89, 90]) s += S.line(bx(v), 170, bx(v), 680, 'var(--faint)', 1) + S.text(bx(v), 720, v, { size: 24, anchor: 'middle' });
    s += S.text(bx(88), 770, 'test overall accuracy (%) · axis starts at 86', { size: 23, anchor: 'middle' });
    r18.forEach(([lab, v], i) => {
      const y = 210 + i * 100, hl = i === 2 || i === 3;
      s += S.text(720, y + 10, lab, { size: 27, anchor: 'end', cls: 'ink' });
      s += S.circle(bx(v), y, 13, i === 4 ? 'var(--accent)' : 'var(--teal)');
      s += S.text(bx(v) + 26, y + 10, v.toFixed(1), { size: 27, cls: 'ink' });
      if (hl) s += S.rect(60, y - 40, 1480, 80, 'none', { stroke: 'var(--accent)', sw: 2, rx: 8, b: 1, e: 2 });
    });
    s += S.g(S.line(bx(86.9), 450, bx(87.4), 450, 'var(--accent)', 4) + S.text(bx(87.15), 430, '+0.5', { size: 28, anchor: 'middle', cls: 'acc' }), { b: 1, e: 2 });
    s += S.g(S.path(`M${bx(87.1)} 190 V 590`, 'var(--accent)', 2, { dash: '6 6' }) + S.text(bx(88.15), 165, '+2.1 points, two changes', { size: 26, anchor: 'middle', cls: 'acc' }), { b: 2, e: 3 });
    return s + S.close + h.at(760, 815, 'Differences are percentage points, without reported uncertainty.', { cls: 'small q', b: 3 });
  },
});
})();
