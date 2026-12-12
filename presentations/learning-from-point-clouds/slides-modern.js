'use strict';
// Module 5 · Order and pretraining: serialized attention (PTv3) and masked autoencoding (Point-MAE).
// Everything drawn here is computed live on the box chair: Z-order codes, walk lengths,
// serialized runs, kNN overlaps, FPS patches and masking. Reported numbers are quoted from the papers.
(() => {
const { h, svg: S } = TALK;
const C = CHAIR;
const thou = n => Math.round(n).toLocaleString('en-US');

// ---------- shared geometry ----------
const LO = [0, 1, 2].map(k => Math.min(...C.pts.map(q => q.p[k])));
const HI = [0, 1, 2].map(k => Math.max(...C.pts.map(q => q.p[k])));
const SPAN = Math.max(HI[0] - LO[0], HI[1] - LO[1], HI[2] - LO[2]) * 1.0001; // one cube, like a voxel grid
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Z-order (Morton) code: quantize each axis to 2^bits cells, interleave the bits.
function mcode(p, bits) {
  const n = 1 << bits;
  const q = [0, 1, 2].map(k => Math.min(n - 1, Math.floor((p[k] - LO[k]) / SPAN * n)));
  let code = 0;
  for (let b = bits - 1; b >= 0; b--) for (let k = 0; k < 3; k++) code = code * 2 + ((q[k] >> b) & 1);
  return code;
}
const ordCache = new Map();
function order(bits) { // point indices sorted by Z-order code
  if (!ordCache.has(bits)) {
    const codes = C.pts.map(q => mcode(q.p, bits));
    ordCache.set(bits, C.pts.map((_, i) => i).sort((a, b) => codes[a] - codes[b] || a - b));
  }
  return ordCache.get(bits);
}
const STORAGE = C.pts.map((_, i) => i); // file order: the seeded shuffle the points arrived in
const wlCache = new Map();
function walkLen(key, ord) { // total length, in metres, of the polyline visiting every point once
  if (!wlCache.has(key)) {
    let s = 0;
    for (let i = 1; i < ord.length; i++) s += d3(C.pts[ord[i]].p, C.pts[ord[i - 1]].p);
    wlCache.set(key, s);
  }
  return wlCache.get(key);
}
function knn(idx, k) { // brute-force true nearest neighbours
  const p = C.pts[idx].p;
  return C.pts.map((q, i) => [d3(p, q.p), i]).sort((a, b) => a[0] - b[0]).slice(0, k).map(x => x[1]);
}

// ---------- 26 · Order from a curve ----------
const RUN = 64; // toy serialized patch: one run of 64 consecutive points
// Query point for the overlap check: the sample nearest the middle of the seat.
const seatMid = [(LO[0] + HI[0]) / 2, (LO[1] + HI[1]) / 2, 0.47];
let QI = 0; { let best = 1e9; C.pts.forEach((q, i) => { const d = d3(q.p, seatMid); if (d < best) { best = d; QI = i; } }); }
const QNN = knn(QI, RUN + 1).slice(1); // the 64 true nearest, the query itself excluded
const ovCache = new Map();
function overlap(bits) { // the serial run holding QI, and how many of QI's true 64-NN it contains
  if (!ovCache.has(bits)) {
    const ord = order(bits), pos = ord.indexOf(QI), r0 = Math.floor(pos / RUN) * RUN;
    const run = ord.slice(r0, r0 + RUN), set = new Set(run);
    ovCache.set(bits, { run, shared: QNN.filter(i => set.has(i)).length });
  }
  return ovCache.get(bits);
}
const PAL = ['#86d8ca', '#a7b9ff', '#ef9fca', '#ffd54a', '#bdbbb5'];
const worstCache = new Map();
function worstRun(bits) { // the run with the largest spatial diameter: a seam casualty
  if (!worstCache.has(bits)) {
    const ord = order(bits);
    let worst = 0, wd = -1;
    for (let r = 0; r * RUN < ord.length; r++) {
      const m = ord.slice(r * RUN, r * RUN + RUN);
      let dmax = 0;
      for (let i = 0; i < m.length; i += 7) for (let j = i + 7; j < m.length; j += 7) dmax = Math.max(dmax, d3(C.pts[m[i]].p, C.pts[m[j]].p));
      if (dmax > wd) { wd = dmax; worst = r; }
    }
    worstCache.set(bits, worst);
  }
  return worstCache.get(bits);
}
function drawWalk(g, v, ord, color, alpha, frac = 1) { // frac < 1 draws the walk mid-trace
  const n = Math.max(2, Math.round(frac * ord.length));
  g.strokeStyle = color; g.globalAlpha = alpha; g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const s = C.proj(C.pts[ord[i]].p, v);
    i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]);
  }
  g.stroke(); g.globalAlpha = 1;
  return n;
}
const cumCache = new Map();
function walkCum(key, ord) { // cumulative metres along the walk, for the counting readout
  if (!cumCache.has(key)) {
    const a = new Float64Array(ord.length);
    for (let i = 1; i < ord.length; i++) a[i] = a[i - 1] + d3(C.pts[ord[i]].p, C.pts[ord[i - 1]].p);
    cumCache.set(key, a);
  }
  return cumCache.get(key);
}
const c01 = x => Math.max(0, Math.min(1, x));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
TALK.module('5. Order and pretraining');
TALK.add({
  lead: { head: 'Every generation so far paid for neighbourhoods. The 2024 answer: sort, don’t search.', sub: 'Serialize the points along a space-filling curve, and <b>position in the sequence approximates position in space</b> — a transformer gets its neighbourhoods nearly free.', cue: 'Frame the module: PointNet++ and everything after it spends real time on farthest-point sampling and neighbour search. Point Transformer V3 replaces the search with a sort along a space-filling curve. First feel what an ordering is worth.' },
  title: 'Order from a curve', minutes: 7, canvas: true,
  base: { md: 0, bt: 5 },
  beats: [
    { cue: 'The chair in storage order: connect row to row as the tensor stores them, and watch the metre count climb. 3,089 hops of spatial nonsense.', md: 1, dur: 1700 },
    { cue: 'Sort the rows by one number and connect again: the new walk traces itself through the chair and the counter barely moves. The number is the Z-order code: quantize to a grid, interleave the bits of (x, y, z). A short walk means consecutive rows are neighbours in space.', md: 2, dur: 1700 },
    { cue: 'Resolution is the knob: drop to 4³ cells, climb to 128³, settle back at 32³ — the setting the next beats keep. Even a coarse curve finds most of the locality.', demo: { key: 'bt', seq: [5, 2, 7, 5], dur: 4800, round: true } },
    { cue: 'A sequence model reads contiguous runs. Sweep along the sequence and colour each run of 64 rows as it passes: mostly local blobs — neighbourhoods without a single distance computed. The order module 1 made meaningless returns only as an index that picks the groups. And the pink ring: one run split across a seam of the curve — hold onto it.', md: 3, dur: 1500 },
    { cue: 'How good is the free neighbourhood? Fly into the seat: the query’s 64-row run against its 64 true nearest. About a third are shared — one curve’s patch is a crude neighbourhood. That sounds fatal; the fix is one advance away.', md: 4, dur: 1600 },
    { cue: 'PTv3’s fix: four curves — Z-order, Hilbert, their transposed forms — shuffled between blocks, so successive blocks see different crude neighbourhoods whose union covers the true one. Reported: 3.3× faster and 10.2× leaner than PTv2, at state-of-the-art accuracy.' },
  ],
  notes: 'This slide earns PTv3’s headline idea with live computation; nothing is an artist’s impression. Beat 1: the storage order is the seeded shuffle the chair arrived in — the walk through all 3,090 points in that order is about 1.25 km at chair scale, and the on-slide number is computed each frame. Beat 2 is a representation cut, not a camera move: the dots never move, only the reading order changes; the Z-order walk at 32³ cells is tens of metres — read both numbers aloud and take the ratio. Beat 3: locality versus resolution; at 4³ the curve is coarse and the walk grows, at 128³ the runs track the surface. Beat 4: runs of 64 consecutive rows are the toy version of serialized patch attention — our single fixed curve with 64-point runs is a simplification; PTv3 uses larger patches and re-serializes with a different curve in different blocks. The pink-ringed run shows a seam: one run split across two limbs of the chair, the price of forcing 3D onto a 1D curve. Beat 5 quantifies the approximation: around the seat query point the aligned 64-row run shares only a minority of the true 64 nearest (about a third at 32³ — the live count is computed each frame, and the slider changes it). Say why that is tolerable: a single curve’s patches are crude neighbourhoods, and PTv3 compensates by shuffling four curve variants across blocks and re-serializing, so successive blocks see different crude neighbourhoods whose union covers the true one. (The displayed count excludes the query itself from its own neighbour list.) Beat 6, reported numbers from the PTv3 paper: 3.3× faster inference and 10.2× lower memory than PTv2, measured on nuScenes (44 ms vs 146 ms; 1.2 GB vs 12.3 GB); the paper also drops relative positional encoding, which alone accounted for 26% of forward time, in favour of a sparse convolution before attention; and it reports state-of-the-art results across more than twenty downstream tasks, so the speedup is not bought with accuracy — we quote the latency pair on-slide because its setting is unambiguous. Note what did not change: attention still acts within local groups; what changed is how the groups are found. Transfer question for the room: where else does “sort once, then treat sequence-near as space-near” appear? (Databases index on space-filling curves; texture caches use Morton layout.)',
  sources: [
    ['Wu et al., Point Transformer V3: Simpler, Faster, Stronger, CVPR 2024', 'https://arxiv.org/abs/2312.10035'],
    ['Wu et al., Point Transformer V2, NeurIPS 2022', 'https://arxiv.org/abs/2210.05666'],
  ],
  controls: [{ key: 'bt', label: 'grid resolution', min: 2, max: 7, step: 1, x: 120, y: 820, b: 2, fmt: v => { const n = 1 << Math.round(v); return `${n}³ cells`; } }],
  html: () =>
    h.at(1120, 120, '<span class="small q">one walk through all 3,090 points</span>', { w: 440, b: 0 }) +
    h.at(1120, 170, '<div style="font-size:30px;line-height:1.7"><span class="q">storage order</span> <b id="w26a"></b><br><span id="w26bl" class="q"></span> <b id="w26b" class="teal"></b><br><span class="q" id="w26hl"></span> <b id="w26h" class="teal"></b><br><span class="q" id="w26rl"></span> <b id="w26r" class="acc"></b></div>', { w: 460, b: 0 }) +
    h.at(1120, 480, '<span class="small q">runs of 64 consecutive rows<br>= serialized patches</span>', { w: 420, b: 3, e: 4 }) +
    h.at(1120, 560, '<span class="small"><span class="pink">◦ pink outline:</span> one run split<br>across a seam of the curve</span>', { w: 440, b: 3, e: 4 }) +
    h.at(1120, 440, '<div class="small q">around the seat point:</div><div style="font-size:30px;line-height:1.65"><span class="teal">its 64-row run</span><br><span class="acc">its true 64 nearest</span><br>nearest found in the run <b id="ov26"></b></div>', { w: 460, b: 4 }) +
    h.at(1120, 680, '<div class="small q" style="line-height:1.5">PTv3, reported vs PTv2 (nuScenes):<br>inference <b class="ink">3.3× faster</b> · memory <b class="ink">10.2× lower</b><br>44 ms vs 146 ms · 1.2 GB vs 12.3 GB</div>', { w: 460, b: 5 }) +
    h.at(110, 720, 'Sorting is cheaper than searching: <b>order approximates nearness</b>.', { cls: 'take', b: 5 }),
  draw(c) {
    const p = c.p, g = c.g, bits = Math.max(2, Math.min(7, Math.round(p.bt)));
    const v = C.view({ ox: 560, oy: 460, scale: 700 });
    const ord = order(bits), m = p.md;
    const f01 = eio(c01(m)), f12 = eio(c01(m - 1)), f23 = eio(c01(m - 2)), f34 = eio(c01(m - 3));
    const L = (a, b, u) => a + (b - a) * u;
    // readouts: each walk's metre counter climbs as the trace draws itself
    const wa = walkLen('s', STORAGE), wb = walkLen('z' + bits, ord);
    const cumS = walkCum('s', STORAGE), cumZ = walkCum('z' + bits, ord);
    if (c.q('#w26a')) {
      c.q('#w26a').textContent = m > .02 ? thou(cumS[Math.max(1, Math.round(f01 * (C.N - 1)))]) + ' m' : '—';
      c.q('#w26bl').textContent = f12 > 0 ? 'Z-order sorted' : '';
      c.q('#w26b').textContent = f12 > 0 ? thou(cumZ[Math.max(1, Math.round(f12 * (C.N - 1)))]) + ' m' : '';
      c.q('#w26hl').textContent = f12 >= 1 ? 'per hop, average' : '';
      c.q('#w26h').textContent = f12 >= 1 ? (wa / 3089 * 100).toFixed(0) + ' cm → ' + (wb / 3089 * 100).toFixed(1) + ' cm' : '';
      c.q('#w26r').textContent = f12 >= 1 ? (wa / wb).toFixed(0) + '× shorter' : '';
      c.q('#w26rl').textContent = f12 >= 1 ? 'same points, new order:' : '';
    }
    if (f23 <= 0) { // the two walks trace themselves through the standing chair
      if (f01 > 0) drawWalk(g, v, STORAGE, '#bdbbb5', .22 * (1 - .6 * f12), f01);
      if (f12 > 0) drawWalk(g, v, ord, '#86d8ca', .5, f12);
      C.drawPoints(g, v, () => ({ c: '#79ddd2', r: m < .5 ? 2.2 : 1.6, a: f12 > 0 ? .8 : 1 }));
      return;
    }
    // runs of 64 as patches, coloured by a sweep along the sequence
    const runOf = new Int32Array(C.N), posIn = new Int32Array(C.N);
    ord.forEach((pt, i) => { runOf[pt] = Math.floor(i / RUN); posIn[pt] = i; });
    const worst = worstRun(bits);
    if (f34 <= 0) {
      if (f23 < 1) drawWalk(g, v, ord, '#86d8ca', .5 * (1 - f23));
      const T = f23 * C.N;
      C.drawPoints(g, v, q => posIn[q.i] <= T
        ? { c: PAL[runOf[q.i] % PAL.length], r: 2.4, a: .95 }
        : { c: '#79ddd2', r: 1.5, a: .8 });
      const sa = c01((f23 * C.N - worst * RUN) / RUN); // seam rings arrive with the sweep
      if (sa > 0) {
        g.strokeStyle = '#ef9fca'; g.lineWidth = 1.4; g.globalAlpha = sa;
        for (const i of ord.slice(worst * RUN, worst * RUN + RUN)) {
          const s = C.proj(C.pts[i].p, v);
          g.beginPath(); g.arc(s[0], s[1], 5, 0, 7); g.stroke();
        }
        g.globalAlpha = 1;
      }
      return;
    }
    // md 3 → 4: fly into the seat, pinning the query point, then the run-vs-kNN verdict
    const { run, shared } = overlap(bits);
    const inRun = new Set(run), qp = C.pts[QI].p;
    const late = c01((f34 - .8) / .2);
    if (c.q('#ov26')) c.q('#ov26').textContent = late > 0 ? shared + ' of 64' : '';
    const S = 700 * Math.pow(2400 / 700, f34);
    const q0 = C.proj(qp, C.view({ ox: 0, oy: 0, scale: S }));
    const start = C.proj(qp, v);
    const vz = C.view({ ox: L(start[0], 560, f34) - q0[0], oy: L(start[1], 440, f34) - q0[1], scale: S });
    const rN = Math.max(...QNN.map(i => d3(C.pts[i].p, qp))), lim = rN * 2.2;
    C.drawPoints(g, vz, q => {
      if (f34 > .98 && d3(q.p, qp) > lim) return null;
      if (inRun.has(q.i)) return { c: f34 > .3 ? '#86d8ca' : PAL[runOf[q.i] % PAL.length], r: L(2.4, 6.5, f34) };
      return { c: f34 > .3 ? '#4b5559' : PAL[runOf[q.i] % PAL.length], r: L(2.4, 3, f34), a: L(.95, .55, f34) };
    });
    if (late > 0) {
      g.globalAlpha = late;
      g.strokeStyle = '#ffd54a'; g.lineWidth = 2;
      for (const i of QNN) { const s = C.proj(C.pts[i].p, vz); g.beginPath(); g.arc(s[0], s[1], 11, 0, 7); g.stroke(); }
      const sq = C.proj(qp, vz);
      g.fillStyle = '#f2f0e9'; g.beginPath(); g.arc(sq[0], sq[1], 8, 0, 7); g.fill();
      g.globalAlpha = 1;
      // context inset: the whole chair, run in teal, query marked
      const vi = C.view({ ox: 190, oy: 250, scale: 190 });
      C.drawPoints(g, vi, q => inRun.has(q.i) ? { c: '#86d8ca', r: 1.6, a: late } : { c: '#4b5559', r: .9, a: .5 * late });
      const si = C.proj(qp, vi);
      g.strokeStyle = '#ffd54a'; g.lineWidth = 1.5; g.globalAlpha = late;
      g.beginPath(); g.arc(si[0], si[1], 10, 0, 7); g.stroke();
      g.globalAlpha = 1;
    }
  },
});

// ---------- 27 · Pretrain by hiding patches ----------
const NC = 48; // FPS centres; each point joins its nearest centre for display
const fpsIdx = (() => { // greedy farthest point sampling from point 0
  const picked = [0], dist = C.pts.map(q => d3(q.p, C.pts[0].p));
  while (picked.length < NC) {
    let bi = 0; for (let i = 1; i < C.N; i++) if (dist[i] > dist[bi]) bi = i;
    picked.push(bi);
    for (let i = 0; i < C.N; i++) dist[i] = Math.min(dist[i], d3(C.pts[i].p, C.pts[bi].p));
  }
  return picked;
})();
const patchOf = (() => { // each point joins its nearest centre: a Voronoi partition for display
  const a = new Int32Array(C.N);
  for (let i = 0; i < C.N; i++) {
    let bi = 0, bd = 1e9;
    fpsIdx.forEach((ci, k) => { const d = d3(C.pts[i].p, C.pts[ci].p); if (d < bd) { bd = d; bi = k; } });
    a[i] = bi;
  }
  return a;
})();
const maskRank = (() => { // seeded shuffle of patch indices: the masking order
  const a = [...Array(NC).keys()]; let s = 1783;
  for (let i = NC - 1; i > 0; i--) { s = (s * 48271) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  const r = new Int32Array(NC); a.forEach((pi, rank) => r[pi] = rank); return r;
})();
TALK.add({
  title: 'Pretrain by hiding patches', minutes: 6, canvas: true,
  base: { md: 0, mr: 0 },
  beats: [
    { cue: 'Rewind two years, to the other question: not where neighbourhoods come from — where supervision comes from. Cut the chair into patches: 48 farthest-point centres, each point joining its nearest. Module 2’s machinery, reused as a tokenizer.' },
    { cue: 'Hide 60% of the patches. That is the whole pretext task: no labels, no classes — from the visible points, predict the hidden patches. The decoder is told the empty centres’ positions, nothing else.', md: 1, mr: .6, dur: 1800 },
    { cue: 'Reveal the answer key — the hidden points glow back in as targets. These are the true points, not a prediction; no network has been run on this chair. The loss is Chamfer distance between a predicted patch and these targets. Geometry is its own supervision.', md: 2, dur: 1100 },
    { cue: 'The payoff, reported by Point-MAE on real scans: the same transformer scores 77.2% trained from scratch, 85.2% after masked pretraining on synthetic ShapeNet objects.' },
  ],
  notes: 'Point-MAE’s pretext task, shown as a task rather than a trained model — say that plainly: nothing here is a network’s output; the demo shows what the network is asked to do. Beat 1 reuses module 2’s machinery with a new job title: FPS centres and nearest-centre patches as tokens (our display partition assigns each point to one centre; Point-MAE itself takes each centre’s k nearest points, so its patches overlap). Beat 2 is the task: masking at 60%, the ratio Point-MAE illustrates, with 60–80% reported to work well — a high ratio matters, since completing a nearly-complete chair is too easy to force good features. The hollow rings are the masked centres: the decoder receives their coordinates as queries, so the task is “what does the surface look like here?”, not “where is the surface?”. Let someone drive the mask-ratio slider to 90% and ask what becomes impossible. Beat 3: the target is the chair itself — Chamfer distance between predicted and true patch points; no annotator ever touched the data. Beat 4, reported numbers from Point-MAE Table (ScanObjectNN, hardest PB-T50-RS split; the official hardest-split config uses 2,048 points in 128 patches of 32 nearest points — ModelNet uses 1,024): plain transformer from scratch 77.24%, Point-MAE pretrained 85.18% — an eight-point gain on real, noisy scans from pretraining on clean synthetic ShapeNet, which is the striking part. Point-BERT preceded it with discrete tokens from a learned vocabulary; Point-MAE showed plain coordinate regression suffices. Caveats to say aloud: single-object pretraining, and module 4’s rules apply — the from-scratch baseline shares the architecture but recipes still differ across papers. Transfer: this is the image-MAE story (75% masking) replayed on sets; ask why the working ratios are similar.',
  sources: [
    ['Pang et al., Masked Autoencoders for Point Cloud Self-supervised Learning (Point-MAE), ECCV 2022', 'https://arxiv.org/abs/2203.06604'],
    ['Yu et al., Point-BERT: Pre-training 3D Point Cloud Transformers, CVPR 2022', 'https://arxiv.org/abs/2111.14819'],
  ],
  controls: [{ key: 'mr', label: 'mask ratio', min: 0, max: .9, step: .05, x: 120, y: 820, b: 1, fmt: v => Math.round(v * 100) + '%' }],
  html: () =>
    h.at(110, 70, '48 patches · farthest-point centres', { cls: 'small q', w: 600, e: 1 }) +
    h.at(1100, 150, '<span class="small q">hollow ring = masked centre:<br>its position is given,<br>its points must be predicted</span>', { w: 440, b: 1, e: 2 }) +
    h.at(1100, 150, '<span class="small"><span class="acc">●</span> the target: true points<br><span class="q">loss: Chamfer distance,<br>predicted vs true patch</span></span>', { w: 440, b: 2, e: 3 }) +
    h.at(1100, 130, `<div class="small q">ScanObjectNN, hardest split<br>same transformer, 2,048 points</div>
      <div style="font-size:34px;line-height:1.6;margin-top:10px">from scratch <b>77.2%</b><br>after pretraining <b class="acc">85.2%</b></div>
      <div class="tiny q" style="margin-top:10px">reported, Point-MAE · pretrained on synthetic<br>ShapeNet, tested on real scans · same architecture,<br>recipes as the papers report — module 4 applies</div>`, { w: 480, b: 3 }) +
    h.at(110, 730, 'No labels: <b>completing geometry is the supervision</b>.', { cls: 'take', b: 3 }),
  draw(c) {
    const p = c.p, g = c.g, v = C.view({ ox: 620, oy: 460, scale: 720 });
    const md = Math.round(p.md), hidden = k => maskRank[k] < p.mr * NC - 1e-9;
    const fT = eio(c01(p.md - 1)); // the answer key glows back in
    const tcol = `rgb(${Math.round(75 + 180 * fT)},${Math.round(85 + 128 * fT)},${Math.round(89 - 15 * fT)})`;
    C.drawPoints(g, v, q => {
      const k = patchOf[q.i];
      if (md >= 1 && hidden(k)) return fT > 0 ? { c: tcol, r: 1.2 + fT, a: .18 + .77 * fT } : { c: '#4b5559', r: 1.2, a: .18 };
      return { c: md === 0 ? PAL[k % PAL.length] : '#79ddd2', r: 2.2, a: .95 };
    });
    // centres: filled when visible, hollow when masked
    fpsIdx.forEach((ci, k) => {
      const s = C.proj(C.pts[ci].p, v);
      if (md >= 1 && hidden(k)) { g.strokeStyle = fT > .5 ? '#ffd54a' : '#bdbbb5'; g.lineWidth = 1.6; g.beginPath(); g.arc(s[0], s[1], 6, 0, 7); g.stroke(); }
      else { g.fillStyle = '#f2f0e9'; g.beginPath(); g.arc(s[0], s[1], 3.2, 0, 7); g.fill(); }
    });
  },
});

// ---------- 28 · The lineage, 2017 → 2024 ----------
TALK.add({
  title: 'The lineage keeps two questions open', minutes: 4,
  base: {},
  beats: [
    { cue: 'The whole arc in five rows. Each generation changes one answer and keeps the rest — except row three, which changed the recipe: module 4’s axis, the reminder that training can masquerade as either answer. And the transformer arrived between the rows: Point Transformer v1 in 2021, v2 in 2022.' },
    { cue: 'And module 4 travels with it: these results cross benchmarks, point budgets and pretraining data. Read every new leaderboard the way we read the recipe table.' },
  ],
  notes: 'Close the module by making the through-line explicit: since 2017 the lineage keeps re-answering two questions — where do neighbourhoods come from, and where does supervision come from. PointNet answered “nowhere” and “labels”; PointNet++ bought neighbourhoods with FPS and search; PointNeXt and PointMLP showed the recipe and normalization mattered as much as the operator; Point-MAE changed the supervision, not the architecture; PTv3 changed the neighbourhood mechanism, not the attention. Between PointNet++ and PTv3 sit Point Transformer v1 (2021, vector attention per neighbourhood) and v2 (2022, grouped vector attention) — name them when walking the table; PTv3’s own claim is that scale and simplicity beat operator cleverness, which is PointNeXt’s lesson restated. The 2024 Mamba-family models ride the same serialization trick with a different sequence model. The warning beat is the module-4 callback and the honest close: the table’s models report on different benchmarks, with different point budgets, pretraining corpora and recipes, so the rows are a map of ideas, not a ranking. Hand off to the wrap-up and the further-reading map, where the transformer and pretraining families continue.',
  sources: [
    ['Zhao et al., Point Transformer, ICCV 2021', 'https://arxiv.org/abs/2012.09164'],
  ],
  html: () =>
    h.at(110, 90, h.table([
      ['', 'Model', 'What changed', 'What stayed'],
      ['2017', 'PointNet', 'read the raw set: a shared MLP and one max', 'labels as supervision'],
      ['2017', 'PointNet++', 'neighbourhoods: FPS centres + radius/kNN search', 'the shared MLP inside each group'],
      ['2022', 'PointMLP / PointNeXt', 'the recipe and normalization, not the operator', 'the grouping machinery'],
      ['2022', 'Point-MAE', 'the supervision: mask patches, predict geometry', 'the transformer backbone'],
      ['2024', 'PTv3', 'the search: serialized order from a curve', 'attention within local patches'],
    ], { quiet: [0], style: 'font-size:28px' }), { w: 1400 }) +
    h.at(110, 700, 'Two questions since 2017: <b>where do neighbourhoods come from, and where does supervision come from?</b>', { cls: 'take', w: 1400 }) +
    h.at(110, 790, '<span class="small q">Different benchmarks, point budgets and pretraining data across rows: a map of ideas, not a ranking.</span>', { w: 1400, b: 1 }),
});
})();
