'use strict';
// Module 7 · From scans back to surfaces.
// Everything here is computed live on the box chair (seed 1783): two simulated depth
// scans, PCA normals, RANSAC on constructed matches, ICP and splats. Toy, not sensor data.
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

// ---------- small linear algebra ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const nrm = a => scl(a, 1 / (Math.hypot(...a) || 1));
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const mv = (R, v) => [dot(R[0], v), dot(R[1], v), dot(R[2], v)];
const mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const apply = (T, p) => add(mv(T.R, p), T.t);
const compose = (A, B) => ({ R: mm(A.R, B.R), t: add(mv(A.R, B.t), A.t) }); // A after B
const lerpT = (T, u) => { // identity → T, by axis–angle and translation
  const tr = T.R[0][0] + T.R[1][1] + T.R[2][2], th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  if (th < 1e-9) return { R: I3(), t: scl(T.t, u) };
  const k = nrm([T.R[2][1] - T.R[1][2], T.R[0][2] - T.R[2][0], T.R[1][0] - T.R[0][1]]);
  return { R: rodrigues(scl(k, th * u)), t: scl(T.t, u) };
};
function rodrigues(w) {
  const th = Math.hypot(...w); if (th < 1e-12) return I3();
  const [x, y, z] = scl(w, 1 / th), c = Math.cos(th), s = Math.sin(th), v = 1 - c;
  return [[c + x * x * v, x * y * v - z * s, x * z * v + y * s], [y * x * v + z * s, c + y * y * v, y * z * v - x * s], [z * x * v - y * s, z * y * v + x * s, c + z * z * v]];
}
// Symmetric eigen-decomposition by cyclic Jacobi rotations. Columns of vecs are eigenvectors.
function jacobi(M) {
  const n = M.length, a = M.map(r => r.slice()), V = a.map((_, i) => a.map((_, j) => +(i === j)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = V[k][p], kq = V[k][q]; V[k][p] = c * kp - s * kq; V[k][q] = s * kp + c * kq; }
    }
  }
  return { vals: a.map((r, i) => r[i]), vecs: V };
}
// Closed-form rigid fit of src onto dst (Horn 1987, unit quaternions; always a proper rotation).
function fitRigid(src, dst) {
  const n = src.length, ps = [0, 1, 2].map(d => src.reduce((s, p) => s + p[d], 0) / n), qs = [0, 1, 2].map(d => dst.reduce((s, p) => s + p[d], 0) / n);
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) { const a = sub(src[i], ps), b = sub(dst[i], qs); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) H[r][c] += a[r] * b[c]; }
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = H;
  const N = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
  const E = jacobi(N); let bi = 0; E.vals.forEach((v, i) => { if (v > E.vals[bi]) bi = i; });
  const [w, x, y, z] = E.vecs.map(r => r[bi]);
  const R = [[w * w + x * x - y * y - z * z, 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), w * w - x * x + y * y - z * z, 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), w * w - x * x - y * y + z * z]];
  return { R, t: sub(qs, mv(R, ps)) };
}
function solve(A, b) { // Gaussian elimination with partial pivoting
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]]; if (Math.abs(M[c][c]) < 1e-14) return null;
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// k nearest neighbours of P[i] within P (indices, nearest first), by top-k insertion.
function knnIn(P, q, k) {
  const bi = [], bd = [];
  for (let j = 0; j < P.length; j++) {
    const e = d2(P[j], q); if (bd.length === k && e >= bd[k - 1]) continue;
    let s = bd.length < k ? bd.length : k - 1; while (s > 0 && bd[s - 1] > e) { bd[s] = bd[s - 1]; bi[s] = bi[s - 1]; s--; }
    bd[s] = e; bi[s] = j;
  }
  return bi;
}
function pcaNormal(P, idx) {
  const m = [0, 1, 2].map(d => idx.reduce((s, j) => s + P[j][d], 0) / idx.length), Cv = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const j of idx) { const a = sub(P[j], m); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Cv[r][c] += a[r] * a[c] / idx.length; }
  const E = jacobi(Cv); let lo = 0; E.vals.forEach((v, i) => { if (v < E.vals[lo]) lo = i; });
  return { n: nrm(E.vecs.map(r => r[lo])), m };
}

// ---------- the two scans ----------
const camA = { yaw: -.35, pitch: .28 }; // the same camera as slide 1
const camB = cb => ({ yaw: +(camA.yaw + rad(Math.round(cb / 5) * 5)).toFixed(4), pitch: .28 });
const CB = 60; // camera B's yaw offset (degrees) on the registration slides
const camPos = v => { const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch); return sub(C.view().c, scl([-sy * cp, cy * cp, -sp], 3)); };
const noise = (() => { const r = mulberry(7), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return C.pts.map(() => [g(), g(), g()].map(x => .002 * x)); })();
const meas = i => add(C.pts[i].p, noise[i]);
// Exact visibility for an orthographic camera: the sample's face must point at the camera and
// the ray towards the camera must miss all six boxes (slab test).
const visMemo = new Map();
function visible(cam) {
  const key = cam.yaw + ',' + cam.pitch; if (visMemo.has(key)) return visMemo.get(key);
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const dir = [sy * cp, -cy * cp, sp]; // from the surface towards the camera
  const out = new Uint8Array(C.N);
  C.pts.forEach((q, i) => {
    if (dot(q.n, dir) <= 1e-9) return;
    const o = add(q.p, scl(q.n, 1e-6));
    for (const b of C.boxes) {
      let t0 = 1e-9, t1 = Infinity;
      for (let d = 0; d < 3 && t0 <= t1; d++) {
        if (Math.abs(dir[d]) < 1e-12) { if (o[d] < b.o[d] || o[d] > b.o[d] + b.s[d]) t1 = -1; continue; }
        let a = (b.o[d] - o[d]) / dir[d], c = (b.o[d] + b.s[d] - o[d]) / dir[d]; if (a > c) [a, c] = [c, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, c);
      }
      if (t0 <= t1) return;
    }
    out[i] = 1;
  });
  visMemo.set(key, out); return out;
}
// A scan keeps every visible point of one parity, so the two scans never share a sample.
const scan = (cam, parity) => { const vis = visible(cam), idx = []; for (let i = 0; i < C.N; i++) if (vis[i] && i % 2 === parity) idx.push(i); return { idx, P: idx.map(meas) }; };
const SA = scan(camA, 0), SB = scan(camB(CB), 1);
// How scan B arrives: in its own sensor frame, i.e. moved by an unknown rigid G.
const ctr = C.view().c;
const aboutZ = (a, t) => { const R = rodrigues([0, 0, rad(a)]); return { R, t: add(sub(ctr, mv(R, ctr)), t) }; };
const G = aboutZ(40, [.12, -.07, .02]);

const teal = '#79ddd2', pink = '#ef9fca', acc = '#ffc581', red = '#ff8f87', dim = '#5d676e';
const dots = (g, v, list) => C.drawPoints(g, v, q => q.s, list);

// ---------- Two views never agree ----------
TALK.module('From scans back to surfaces');
TALK.add({
  lead: { label: 'Module 7 · From scans back to surfaces', head: 'So far every object arrived as one complete, clean cloud.', sub: 'Real scanners see only what faces them, each in its own frame. Recall slide 1: behind the surface is <b>unknown, not empty</b>. Now we line scans up and rebuild a surface.', cue: 'Bridge from the learning modules: every dataset so far handed us one complete cloud per object. Real scans are partial and each sits in its own frame, as on slide 1. This module lines them up and turns them back into a surface.' },
  title: 'Two views never agree', minutes: 6, canvas: true,
  base: { ov: 0, al: 0, col: 0, cb: CB },
  beats: [
    { cue: 'Two depth cameras look at the same chair. Each returns only what it can see, in its own frame.' },
    { cue: 'Put both scans in one picture as recorded: they do not line up. Nothing tells us how camera B was placed.', ov: 1, dur: 1400 },
    { cue: 'If we knew camera B’s pose, the scans would agree. Finding that pose is registration.', al: 1, dur: 1600 },
    { cue: 'Colour by who saw what. Only the amber region was seen twice; that overlap is all registration can use.', col: 1 },
    { cue: 'Move camera B. Close cameras overlap a lot but add little new surface; far cameras add surface but share little.', demo: { key: 'cb', seq: [CB, 30, 180, CB], dur: 4200, round: true } },
  ],
  controls: [{ key: 'cb', label: 'camera B yaw offset', min: 30, max: 180, step: 5, x: 470, y: 820, b: 4, fmt: v => Math.round(v / 5) * 5 + '°' }],
  html: () =>
    h.at(110, 70, '<span class="teal">scan A</span>', { cls: 'small', id: 'la1', e: 1 }) + h.at(820, 70, '<span class="pink">scan B, its own frame</span>', { cls: 'small', e: 1 }) +
    h.at(1180, 160, `<div class="small q">seen by</div><div style="font-size:30px;line-height:1.6"><span class="teal">A only</span> <b id="n1a"></b><br><span class="acc">both</span> <b id="n1b"></b><br><span class="pink">B only</span> <b id="n1c"></b></div><div class="small q" style="margin-top:12px">overlap / union</div><div class="huge acc" id="n1o"></div>`, { w: 380, b: 3 }) +
    h.at(1180, 620, 'Overlap is measured on the chair’s 3,090 samples, by exact ray casting.', { cls: 'tiny q', w: 360, b: 3 }) +
    h.at(110, 820, 'Registration: find the rigid transform that carries scan B into scan A’s frame.', { cls: 'small', w: 1300, b: 2, e: 3 }),
  draw(c) {
    const p = c.p, g = c.g;
    if (p.col > .5) {
      const va = visible(camA), vb = visible(camB(p.cb)); let a = 0, b = 0, ab = 0; const list = [];
      for (let i = 0; i < C.N; i++) { if (!va[i] && !vb[i]) continue; const k = va[i] && vb[i] ? 2 : va[i] ? 0 : 1; if (k === 0) a++; else if (k === 1) b++; else ab++; list.push({ p: C.pts[i].p, s: { c: [teal, pink, acc][k], r: 2.6 } }); }
      dots(g, C.view({ ox: 620, oy: 440, scale: 700 }), list);
      c.q('#n1a').textContent = fmt.n(a); c.q('#n1b').textContent = fmt.n(ab); c.q('#n1c').textContent = fmt.n(b);
      c.q('#n1o').textContent = Math.round(100 * ab / (a + b + ab)) + '%';
      return;
    }
    const scale = 520 + 240 * p.ov, oy = 470;
    const vA = C.view({ ox: 430 + 210 * p.ov, oy, scale }), vB = C.view({ ox: 1140 - 500 * p.ov, oy, scale });
    const Ga = lerpT(G, 1 - p.al);
    dots(g, vA, SA.P.map(q => ({ p: q, s: { c: teal, r: 2.4 } })));
    dots(g, vB, SB.P.map(q => ({ p: apply(Ga, q), s: { c: pink, r: 2.4 } })));
  },
  notes: 'Two simulated depth cameras look at the box chair. Camera A is the one from lecture slide 1; camera B starts 60 degrees round. Each scan keeps the samples whose face points at the camera and whose ray to the camera misses every box, and the two scans use alternate samples, so no point appears in both. That is closer to reality: two sensors never measure the same surface point twice. Scan B is shown in its own frame, moved by a rigid transform we pretend not to know (40 degrees about the vertical axis plus a shift). The overlap counter uses the 3,090 chair samples. Make the trade-off explicit with the slider: overlap is what registration needs, and new surface is what reconstruction needs.',
  sources: [['Open3D — Global registration tutorial', 'https://www.open3d.org/docs/release/tutorial/pipelines/global_registration.html']],
});

// ---------- Normals from neighbours ----------
const N38 = (() => { // per point of the full camera-A view: 60 nearest neighbours, computed once
  const vis = visible(camA), idx = []; for (let i = 0; i < C.N; i++) if (vis[i]) idx.push(i);
  const P = idx.map(meas);
  let nb = null; const nbs = () => nb || (nb = P.map(q => knnIn(P, q, 60)));
  const cache = new Map(), eye = camPos(camA);
  function at(k) {
    if (cache.has(k)) return cache.get(k);
    const L = nbs(), out = P.map((q, i) => {
      const { n } = pcaNormal(P, L[i].slice(0, k)), t = C.pts[idx[i]].n;
      const raw = n, ori = dot(n, sub(eye, q)) < 0 ? scl(n, -1) : n;
      return { raw, ori, err: deg(Math.acos(Math.min(1, Math.abs(dot(n, t))))) };
    });
    const e = out.map(o => o.err).sort((a, b) => a - b);
    const res = { out, med: e[e.length >> 1], bad: e.filter(x => x > 20).length / e.length };
    cache.set(k, res); return res;
  }
  let focus = 0, bd = Infinity; P.forEach((q, i) => { const e = d2(q, [.24, .05, .435]); if (e < bd) { bd = e; focus = i; } });
  return { idx, P, at, nbs, focus };
})();
const errCol = e => { const t = Math.max(0, Math.min(1, (e - 4) / 36)); return `rgb(${Math.round(121 + 134 * t)},${Math.round(221 - 78 * t)},${Math.round(210 - 75 * t)})`; };
TALK.add({
  title: 'Normals from neighbours', minutes: 7, canvas: true,
  base: { k: 16, ec: 0, ar: 0, or: 0 },
  beats: [
    { cue: 'Point-to-plane ICP and surface reconstruction both need normals, and scanners don’t supply them. Scan A, a point 5 cm from the seat’s front edge. Take its 16 nearest neighbours, fit a plane by PCA: the normal is the direction of least spread.' },
    { cue: 'Do it for every point. Colour is the angle to the true face normal, ignoring sign.', ec: 1 },
    { cue: 'Sweep k and watch the median: too few neighbours and 2 mm noise tilts the plane; too many and patches wrap round edges. The 3.5 cm legs are never right: they are thinner than any patch.', demo: { key: 'k', seq: [16, 4, 60, 16], dur: 4200, round: true } },
    { cue: 'PCA returns a line, not an arrow: the sign of each eigenvector is arbitrary.', ar: 1 },
    { cue: 'Orient each normal towards the scanner that saw it. One scan, one viewpoint: this is easy. Fused scans need propagation, which fails at thin parts.', or: 1 },
  ],
  controls: [{ key: 'k', label: 'neighbours k', min: 4, max: 60, x: 110, y: 820, b: 2, fmt: v => String(Math.round(v)) }],
  html: () =>
    h.at(1040, 90, h.tex(String.raw`\Sigma=\tfrac1k\sum_{j\in\mathcal N_k(i)}(\mathbf p_j-\bar{\mathbf p})(\mathbf p_j-\bar{\mathbf p})^{\top}`, { cls: 'sm' })) +
    h.at(1040, 200, h.tex(String.raw`\mathbf n_i=\mathbf v_{\min}(\Sigma),\qquad \lambda_0\le\lambda_1\le\lambda_2`, { cls: 'sm' })) +
    h.at(1040, 310, `<div class="small q">seat point · k = <b class="ink" id="k38"></b></div><div style="font-size:30px">error <b class="acc" id="f38"></b></div>`, { w: 480 }) +
    h.at(1040, 420, `<div class="small q">all ${fmt.n(N38.P.length)} points of the view</div><div style="font-size:30px;line-height:1.5">median error <b class="acc" id="m38"></b><br>over 20° <b class="red" id="b38"></b></div>`, { w: 480, b: 1 }) +
    h.at(1040, 600, `<div style="font-size:24px"><span style="color:${errCol(0)}">■</span> 0–4° <span style="color:${errCol(22)}">■</span> 22° <span style="color:${errCol(40)}">■</span> ≥ 40°</div>`, { b: 1 }) +
    h.at(1040, 680, '<span class="q">flipped so that</span> ' + h.itex(String.raw`\mathbf n_i\cdot(\mathbf c-\mathbf p_i)>0`) + '<div class="tiny q" style="margin-top:6px">c: the scanner’s position</div>', { cls: 'small', w: 500, b: 4 }),
  draw(c) {
    const p = c.p, g = c.g, k = Math.round(p.k), R = N38.at(k), v = C.view({ ox: 520, oy: 450, scale: 880 });
    const nbSet = new Set(N38.nbs()[N38.focus].slice(0, k));
    dots(g, v, N38.P.map((q, i) => ({ p: q, s: nbSet.has(i) ? { c: acc, r: 3.6 } : { c: p.ec > .5 ? errCol(R.out[i].err) : '#8d989e', r: 2.4, a: p.ec > .5 ? 1 : .55 } })));
    const arrow = (q, n, len, col, w) => { const a = C.proj(q, v), b = C.proj(add(q, scl(n, len)), v); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    if (p.ar > .5) N38.P.forEach((q, i) => { if (i % 9) return; const o = R.out[i]; const n = p.or > .5 ? o.ori : o.raw; const bad = dot(n, sub(camPos(camA), q)) < 0; arrow(q, n, .045, p.or > .5 ? teal : bad ? red : teal, 1.6); });
    const f = R.out[N38.focus]; arrow(N38.P[N38.focus], p.or > .5 ? f.ori : f.raw, .09, acc, 4);
    c.q('#k38').textContent = k; c.q('#f38').textContent = f.err.toFixed(1) + '°';
    c.q('#m38').textContent = R.med.toFixed(1) + '°'; c.q('#b38').textContent = Math.round(100 * R.bad) + '%';
  },
  notes: 'PCA normals as in Hoppe et al. (1992): fit a plane to the k nearest neighbours; the normal is the eigenvector of the covariance with the smallest eigenvalue. The view here is everything camera A sees, with 2 mm Gaussian noise added, so small k is noisy and large k bleeds across the chair’s edges and round its 3.5 cm legs. The colour compares against the true face normal of the box each sample came from, ignoring sign. Read the median and the over-20-degree share off the slide as you sweep; the best k is in the middle, and it depends on noise and on how thin the object is. PCA gives an axis, so the sign is arbitrary; red arrows point away from the scanner. With one scan, flip towards the scanner. A fused cloud has no single viewpoint, so Hoppe propagates orientation along a minimum spanning tree, which can jump across a thin part and flip a whole region.',
  sources: [['Hoppe et al. 1992 — Surface reconstruction from unorganized points', 'https://doi.org/10.1145/142920.134011'], ['Open3D — estimate_normals and orientation', 'https://www.open3d.org/docs/release/tutorial/geometry/pointcloud.html']],
});

// ---------- Global registration: match, then vote ----------
const R39 = (() => {
  const rnd = mulberry(39), Bown = SB.P.map(q => apply(G, q));
  const near = SB.P.map(q => { let bi = -1, bd = Infinity; SA.P.forEach((a, j) => { const e = d2(a, q); if (e < bd) { bd = e; bi = j; } }); return [bi, Math.sqrt(bd)]; });
  const good = SB.P.map((_, i) => i).filter(i => near[i][1] < .012);
  const pick = arr => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
  const pool = good.slice(), M = [];
  for (let k = 0; k < 15; k++) { const i = pick(pool); M.push({ b: i, a: near[i][0], ok: true }); }
  while (M.length < 60) { const i = Math.floor(rnd() * SB.P.length), j = Math.floor(rnd() * SA.P.length); if (d2(SB.P[i], SA.P[j]) > .05 ** 2) M.push({ b: i, a: j, ok: false }); }
  for (let i = M.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; }
  const tries = []; let best = { inl: -1 };
  for (let t = 0; t < 400; t++) {
    const s = []; while (s.length < 3) { const k = Math.floor(rnd() * M.length); if (!s.includes(k)) s.push(k); }
    const T = fitRigid(s.map(k => Bown[M[k].b]), s.map(k => SA.P[M[k].a]));
    const inl = M.filter(m => d2(apply(T, Bown[m.b]), SA.P[m.a]) < .03 ** 2).length;
    if (inl > best.inl) best = { inl, T, at: t + 1, good: s.every(k => M[k].ok) };
    tries.push({ s, inl, best });
  }
  return { Bown, M, tries };
})();
TALK.add({
  title: 'Global registration: match, then vote', minutes: 7, canvas: true,
  base: { truth: 0, tr: 0, ov: 0 },
  beats: [
    { cue: 'Describe each point by its local shape (FPFH in practice) and match descriptors across scans: 60 candidate matches.' },
    { cue: 'With hindsight: 15 are right, 45 are wrong. Most matches are wrong, and least squares over all of them would fail.', truth: 1 },
    { cue: 'RANSAC: pick 3 matches, solve the pose, count matches that agree within 3 cm. Keep the best. Repeat.', demo: { key: 'tr', seq: [1, 400], dur: 5200, round: true } },
    { cue: 'Apply the best pose: coarse, but close. Expected tries for 99% confidence with w = 1/4 and s = 3: about 292.', tr: 400, ov: 1, dur: 1600 },
  ],
  controls: [{ key: 'tr', label: 'RANSAC tries', min: 1, max: 400, x: 110, y: 820, b: 2, fmt: v => String(Math.round(v)) }],
  html: () =>
    h.at(90, 60, '<span class="teal">scan A</span>', { cls: 'small', e: 3 }) + h.at(640, 60, '<span class="pink">scan B, own frame</span>', { cls: 'small', e: 3 }) +
    h.at(1180, 90, `<div class="small q">candidate matches</div><div style="font-size:30px">60 <span class="q" style="font-size:24px">· <span class="teal">15 right</span> · <span class="red">45 wrong</span></span></div>`, { w: 400, b: 1 }) +
    h.at(1180, 210, `<div class="small q">this try</div><div style="font-size:30px"><b id="c39"></b> agree</div><div class="small q" style="margin-top:14px">best so far</div><div class="huge acc" id="b39"></div><div class="small q" id="a39"></div>`, { w: 400, b: 2 }) +
    h.at(1180, 560, h.tex(String.raw`N=\frac{\log(1-p)}{\log(1-w^{s})}\approx 292`, { cls: 'sm' }) + '<div class="tiny q">p = 0.99 · w = 15/60 · s = 3</div>', { w: 400, b: 3 }) +
    h.at(90, 820, 'Matches are constructed for this demonstration (15 true, 45 random); RANSAC and the pose fit run live.', { cls: 'tiny q', w: 1000, e: 2 }),
  draw(c) {
    const p = c.p, g = c.g, n = Math.round(p.tr), T = n ? R39.tries[n - 1] : null;
    const vA = C.view({ ox: 330 + 250 * p.ov, oy: 450, scale: 480 + 220 * p.ov }), vB = C.view({ ox: 880 - 300 * p.ov, oy: 450, scale: 480 + 220 * p.ov });
    const Tb = T && p.ov > 0 ? lerpT(T.best.T, p.ov) : null, Bp = q => Tb ? apply(Tb, q) : q;
    if (Tb) { // interpolate in A's frame from where B sits on screen to the RANSAC pose
      dots(g, vA, SA.P.map(q => ({ p: q, s: { c: teal, r: 2.2 } })));
      dots(g, vA, R39.Bown.map(q => ({ p: apply(T.best.T, q), s: { c: pink, r: 2.2, a: p.ov } })));
    } else {
      dots(g, vA, SA.P.map(q => ({ p: q, s: { c: teal, r: 2.2, a: .5 } })));
      dots(g, vB, R39.Bown.map(q => ({ p: Bp(q), s: { c: pink, r: 2.2, a: .5 } })));
      const cur = new Set(T ? T.s : []);
      R39.M.forEach((m, k) => {
        const a = C.proj(SA.P[m.a], vA), b = C.proj(R39.Bown[m.b], vB);
        const hot = cur.has(k);
        g.strokeStyle = hot ? acc : p.truth > .5 ? (m.ok ? teal : red) : '#7d888f';
        g.globalAlpha = hot ? 1 : n ? .22 : .55; g.lineWidth = hot ? 3 : 1.3;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      });
      g.globalAlpha = 1;
    }
    if (T) { c.q('#c39').textContent = T.inl; c.q('#b39').textContent = T.best.inl + ' / 60'; c.q('#a39').textContent = 'found on try ' + T.best.at + (T.best.good ? ' · sample all right' : ''); }
  },
  notes: 'Global registration needs no starting pose. In practice each point gets a descriptor of its local geometry (FPFH, Rusu et al. 2009) and descriptors are matched across scans. Here the matches are constructed so the count is known: 15 pair a scan B point with the nearest scan A point under the true pose, and 45 are random. Say this aloud. RANSAC (Fischler and Bolles 1981) then runs for real: three matches fix a rigid pose (Horn’s closed form), every match votes, and the best pose is kept. Read the best-so-far counter: when the three chosen matches are all right, about 15 matches agree; a wrong sample usually collects only its own three. The formula gives the tries needed for 99% confidence of drawing one all-right sample, assuming independent draws. The result is coarse because three noisy points fix it; the next slide refines it.',
  sources: [['Fischler & Bolles 1981 — Random sample consensus', 'https://doi.org/10.1145/358669.358692'], ['Rusu, Blodow & Beetz 2009 — Fast Point Feature Histograms', 'https://doi.org/10.1109/ROBOT.2009.5152473'], ['Horn 1987 — Closed-form absolute orientation using unit quaternions', 'https://doi.org/10.1364/JOSAA.4.000629']],
});

// ---------- ICP refines; it does not search ----------
const ICP = (() => {
  const A = C.pts.map(q => q.p), NA = C.pts.map(q => q.n), rnd = mulberry(40);
  const sel = SB.P.map((_, i) => i).filter(() => rnd() < .3), Bt = sel.map(i => SB.P[i]);
  const IT = 25, DMAX = .1, angles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(k => k * 7.5);
  const nn = x => { let bi = 0, bd = Infinity; for (let j = 0; j < A.length; j++) { const e = d2(A[j], x); if (e < bd) { bd = e; bi = j; } } return [bi, bd]; };
  const rms = T => Math.sqrt(Bt.reduce((s, q, i) => s + d2(apply(T, src0[i]), q), 0) / Bt.length);
  let src0 = null;
  function run(ang, mth) {
    const Gx = aboutZ(ang, [.04, -.03, .02]); src0 = Bt.map(q => apply(Gx, q));
    let T = { R: I3(), t: [0, 0, 0] }; const Ts = [T], err = [rms(T)];
    for (let it = 0; it < IT; it++) {
      const X = src0.map(q => apply(T, q)), pr = [];
      X.forEach(x => { const [j, e] = nn(x); if (e < DMAX * DMAX) pr.push([x, j]); });
      let dT = null;
      if (pr.length >= 6) {
        if (mth === 'pp') dT = fitRigid(pr.map(q => q[0]), pr.map(q => A[q[1]]));
        else {
          const M = Array.from({ length: 6 }, () => Array(6).fill(0)), b = Array(6).fill(0);
          for (const [x, j] of pr) { const n = NA[j], J = [...cross(x, n), ...n], r = dot(sub(x, A[j]), n); for (let u = 0; u < 6; u++) { b[u] -= J[u] * r; for (let w = 0; w < 6; w++) M[u][w] += J[u] * J[w]; } }
          const lam = 1e-4 * (M[0][0] + M[1][1] + M[2][2] + M[3][3] + M[4][4] + M[5][5]) / 6; for (let u = 0; u < 6; u++) M[u][u] += lam; // damp unconstrained directions
          const s = solve(M, b); if (s) dT = { R: rodrigues(s.slice(0, 3)), t: s.slice(3) };
        }
      }
      if (dT) T = compose(dT, T);
      Ts.push(T); err.push(rms(T));
    }
    return { Ts, err, src: src0, ok: err[IT] < .01 };
  }
  const memo = {};
  const get = (ang, mth) => { const a = angles.reduce((b, x) => Math.abs(x - ang) < Math.abs(b - ang) ? x : b, 0), k = mth + a; return memo[k] || (memo[k] = run(a, mth)); };
  return { get, angles, IT, A };
})();
const P40 = { x0: 1060, x1: 1500, y0: 470, y1: 170 };
const ex40 = e => P40.y0 - (Math.log10(Math.max(e, 1e-3)) + 3) / 2.6 * (P40.y0 - P40.y1); // 1 mm … 0.4 m, log
TALK.add({
  title: 'ICP refines; it does not search', minutes: 8, canvas: true,
  base: { ang: 22.5, it: 0, mth: 'pp' },
  beats: [
    { cue: 'Refine scan B against the chair’s reference model (scan-to-model, as in inspection against CAD). Start close: 22.5° and a few centimetres off, like a RANSAC result.' },
    { cue: 'Point-to-point ICP: pair each point with its nearest neighbour, solve the best rigid fit, repeat. Steady, but about a dozen iterations.', demo: { key: 'it', seq: [0, 25], dur: 3800, round: true } },
    { cue: 'Point-to-plane: penalise only the distance along the target’s normal, so points may slide along flat faces. Converged in about four iterations.', mth: 'pl', it: 0, dur: 300, demo: { key: 'it', seq: [0, 25], dur: 3800, round: true } },
    { cue: 'Now start 75° off. Nearest neighbours are wrong from the first step, and ICP settles confidently in the wrong place.', ang: 75, it: 0, dur: 300, demo: { key: 'it', seq: [0, 25], dur: 3800, round: true } },
    { cue: 'The band: every starting angle, both variants. Green converged below 1 cm RMS. Move the start yourself.', it: 25 },
  ],
  controls: [
    { key: 'ang', label: 'start rotation', min: 0, max: 90, step: 7.5, x: 110, y: 820, b: 4, fmt: v => v.toFixed(1) + '°' },
    { type: 'choice', key: 'mth', label: '', options: [['pp', 'point-to-point'], ['pl', 'point-to-plane']], x: 640, y: 812, b: 4 },
  ],
  html: () => {
    let s = S.open();
    s += S.line(P40.x0, P40.y0, P40.x1, P40.y0, 'var(--quiet)', 2) + S.line(P40.x0, P40.y0, P40.x0, P40.y1 - 10, 'var(--quiet)', 2);
    for (const [e, l] of [[.001, '1 mm'], [.01, '1 cm'], [.1, '10 cm']]) s += S.line(P40.x0, ex40(e), P40.x1, ex40(e), 'var(--faint)', 1) + S.text(P40.x0 - 10, ex40(e) + 7, l, { size: 19, anchor: 'end' });
    s += S.text(P40.x1, P40.y0 + 30, 'iteration 25', { size: 19, anchor: 'end' }) + S.text(P40.x0, P40.y1 - 24, 'RMS error to the true pose', { size: 20, cls: 'dim' });
    s += S.g('', { id: 'c40' });
    s += S.g(S.text(P40.x0, 560, 'start rotation →', { size: 19, cls: 'dim' }) + S.text(P40.x0 - 10, 602, 'pt-pt', { size: 19, anchor: 'end' }) + S.text(P40.x0 - 10, 648, 'pt-plane', { size: 19, anchor: 'end' }) + S.g('', { id: 'k40' }), { b: 4 });
    return s + S.close +
      h.at(90, 70, '<span class="teal">reference model</span> · <span class="pink">scan B</span> · <span class="q" id="t40"></span>', { cls: 'small', w: 900 }) +
      h.at(1060, 62, 'Refined against the model for a clean demo; scan-to-scan ICP also needs outlier trimming.', { cls: 'tiny q', w: 480 }) +
      h.at(1060, 690, '<div class="take" style="font-size:27px">Registration is <b>search plus refinement</b>. ICP is only as good as its starting pose.</div>', { w: 480, b: 4 });
  },
  draw(c) {
    const p = c.p, g = c.g, it = Math.round(p.it), run = ICP.get(p.ang, p.mth), T = run.Ts[it];
    const v = C.view({ ox: 520, oy: 460, scale: 760 });
    dots(g, v, ICP.A.map(q => ({ p: q, s: { c: teal, r: 1.8, a: .35 } })));
    dots(g, v, run.src.map(q => ({ p: apply(T, q), s: { c: pink, r: 3.2 } })));
    let s = '';
    for (const m of ['pp', 'pl']) {
      const r = ICP.get(p.ang, m), on = m === p.mth;
      let d = ''; for (let k = 0; k <= (on ? it : ICP.IT); k++) d += (k ? 'L' : 'M') + (P40.x0 + k / ICP.IT * (P40.x1 - P40.x0)).toFixed(1) + ' ' + ex40(r.err[k]).toFixed(1);
      s += S.path(d, m === 'pp' ? 'var(--accent)' : 'var(--blue)', on ? 4 : 2, { op: on ? 1 : .45 });
    }
    s += S.text(P40.x1, P40.y1 - 24, '<tspan fill="var(--accent)">pt-pt</tspan> · <tspan fill="var(--blue)">pt-plane</tspan>', { size: 20, anchor: 'end' });
    c.q('#c40').innerHTML = s;
    const band = c.q('#k40');
    if (band) {
      let b = ''; const w = (P40.x1 - P40.x0) / ICP.angles.length;
      ICP.angles.forEach((a, i) => ['pp', 'pl'].forEach((m, r) => {
        const ok = ICP.get(a, m).ok, x = P40.x0 + i * w, y = 580 + r * 46;
        b += S.rect(x + 2, y, w - 4, 36, ok ? 'var(--green)' : 'var(--red)', { op: Math.abs(a - p.ang) < 1 && m === p.mth ? 1 : .55, rx: 3 });
      }));
      ICP.angles.forEach((a, i) => { if (i % 4 === 0) b += S.text(P40.x0 + (i + .5) * w, 700 - 4, a + '°', { size: 17, anchor: 'middle', cls: 'dim' }); });
      band.innerHTML = c.beat >= 4 ? b : '';
    }
    c.q('#t40').textContent = `start ${p.ang.toFixed(1)}° · iteration ${it} · RMS ${(100 * run.err[it]).toFixed(1)} cm`;
  },
  notes: 'ICP (Besl and McKay 1992) alternates two steps: pair each source point with its nearest target point, then solve the rigid transform that best fits those pairs in closed form. Here scan B is refined against the chair’s reference samples (scan-to-model registration, as when a scanned part is checked against its CAD model); scan-to-scan ICP with partial overlap needs outlier trimming and is harder to watch. Pairs farther than 10 cm are dropped. Point-to-plane ICP (Chen and Medioni 1992) minimises distance along the target normal instead, linearised as a 6-by-6 solve with light damping; it uses the box faces’ true normals. The error curve is the RMS distance of 30% of scan B’s points from their true positions, log scale, so a straight fall means steady geometric convergence. Every number is computed live on this toy. On it, point-to-plane converges from starts up to 52.5 degrees and point-to-point up to 37.5; both fail from 60. Do not generalise those angles beyond this chair. The point to land: each step only improves the current pairing, so ICP finds the nearest local minimum. That is why the previous slide’s search comes first. Rusinkiewicz and Levoy (2001) compare the many ICP variants.',
  sources: [['Besl & McKay 1992 — A method for registration of 3-D shapes', 'https://doi.org/10.1109/34.121791'], ['Chen & Medioni 1992 — Object modelling by registration of multiple range images', 'https://doi.org/10.1016/0262-8856(92)90066-C'], ['Rusinkiewicz & Levoy 2001 — Efficient variants of the ICP algorithm', 'https://doi.org/10.1109/IM.2001.924423'], ['Open3D — ICP registration tutorial', 'https://www.open3d.org/docs/release/tutorial/pipelines/icp_registration.html']],
});

// ---------- Exercise: closed-form alignment ----------
const P41 = [[0, 0], [1, 0], [0, 1]], Q41 = [[1, 2], [1, 3], [0, 2]];
const O41 = [330, 640], K41 = 130, px41 = ([x, y]) => [O41[0] + x * K41, O41[1] - y * K41];
TALK.add({
  title: 'Exercise: closed-form alignment', minutes: 7,
  base: { cen: 0, al: 0 },
  beats: [
    { cue: 'Three matched pairs, z = 0 throughout. Find R and t with q = R p + t. Five minutes, by hand.' },
    { cue: 'Step 1: subtract centroids. Rotation is then decoupled from translation.', cen: 1 },
    { cue: 'Step 2: cross-covariance H. In the plane, the angle comes from its antisymmetric and symmetric parts.' },
    { cue: 'Step 3: R is a quarter turn, t = q̄ − R p̄ = (1, 2). Apply it: all three points land exactly.', al: 1, dur: 1800 },
    { cue: 'In 3D: SVD of H. If det(V Uᵀ) = −1 the best orthogonal fit is a reflection; flip the last singular vector.' },
  ],
  html: () => {
    let s = S.open();
    for (let x = -1; x <= 3; x++) s += S.line(...px41([x, -.6]), ...px41([x, 3.6]), 'var(--faint)', 1);
    for (let y = -0; y <= 3; y++) s += S.line(...px41([-1.2, y]), ...px41([2.6, y]), 'var(--faint)', 1);
    s += S.arrow(...px41([-1.2, 0]), ...px41([2.7, 0]), 'var(--quiet)', 2) + S.arrow(...px41([0, -.6]), ...px41([0, 3.7]), 'var(--quiet)', 2);
    P41.forEach((p, i) => s += S.circle(...px41(p), 11, 'var(--teal)') + S.text(px41(p)[0] - 18, px41(p)[1] + 34, 'p' + (i + 1), { size: 22, cls: 'teal', anchor: 'end' }));
    Q41.forEach((q, i) => s += S.circle(...px41(q), 13, 'none', { stroke: 'var(--pink)', sw: 3 }) + S.text(px41(q)[0] + 22, px41(q)[1] - 14, 'q' + (i + 1), { size: 22, cls: 'pink' }));
    s += S.g(S.text(...px41([1 / 3 + .08, 1 / 3 - .25]), 'p̄', { size: 26, cls: 'teal' }) + S.text(...px41([2 / 3 + .1, 7 / 3 + .1]), 'q̄', { size: 26, cls: 'pink' }) +
      S.circle(...px41([1 / 3, 1 / 3]), 6, 'var(--teal)') + S.circle(...px41([2 / 3, 7 / 3]), 6, 'var(--pink)'), { b: 1 });
    s += S.g('', { id: 'g41' }) + S.close;
    return s +
      h.ask('Exercise · 7 min', 'Find the rotation R and translation t that carry each p onto its q.', { x: 780, y: 60, w: 760 }) +
      h.at(780, 230, h.table([['', 'p', 'q'], ['1', '(0, 0)', '(1, 2)'], ['2', '(1, 0)', '(1, 3)'], ['3', '(0, 1)', '(0, 2)']], { style: 'font-size:25px', num: [1, 2] }), { e: 1 }) +
      h.at(780, 225, h.tex(String.raw`\bar{\mathbf p}=(\tfrac13,\tfrac13),\quad \bar{\mathbf q}=(\tfrac23,\tfrac73)`, { cls: 'sm' }), { b: 1 }) +
      h.at(780, 300, h.tex(String.raw`H=\sum_i \mathbf p_i'\,\mathbf q_i'^{\top}=\begin{bmatrix}\tfrac13&\tfrac23\\-\tfrac23&-\tfrac13\end{bmatrix}`, { cls: 'sm' }), { b: 2 }) +
      h.at(780, 430, h.tex(String.raw`\theta=\operatorname{atan2}(H_{12}-H_{21},\,H_{11}+H_{22})`, { cls: 'sm' }) + h.tex(String.raw`\phantom{\theta}=\operatorname{atan2}(\tfrac43,\,0)=90^{\circ}`, { cls: 'sm' }), { b: 2 }) +
      h.at(780, 580, h.tex(String.raw`\mathbf t=\bar{\mathbf q}-R\,\bar{\mathbf p}=(\tfrac23,\tfrac73)-(-\tfrac13,\tfrac13)=(1,2)`, { cls: 'sm' }), { b: 3 }) +
      h.at(780, 670, h.tex(String.raw`H=U\Sigma V^{\top},\quad R=V\,\mathrm{diag}\big(1,1,\det(VU^{\top})\big)\,U^{\top}`, { cls: 'sm' }), { b: 4 }) +
      h.at(780, 770, 'Every ICP iteration on the last slide solved exactly this, for hundreds of pairs.', { cls: 'small q', w: 720, b: 4 });
  },
  draw(c) {
    const a = rad(90) * c.p.al, ca = Math.cos(a), sa = Math.sin(a), t = [c.p.al, 2 * c.p.al];
    let s = '';
    if (c.p.al > 0) P41.forEach(p => { const q = [ca * p[0] - sa * p[1] + t[0], sa * p[0] + ca * p[1] + t[1]]; s += S.circle(...px41(q), 8, 'var(--accent)'); });
    c.q('#g41').innerHTML = s;
  },
  exercise: 'Three matched pairs (z = 0): p = (0,0), (1,0), (0,1) and q = (1,2), (1,3), (0,2). Find R and t with q = R p + t by the closed-form (Kabsch) procedure.',
  answer: 'Centroids p̄ = (1/3, 1/3), q̄ = (2/3, 7/3). Centred pairs give H = Σ p′ q′ᵀ = [[1/3, 2/3], [−2/3, −1/3]]. In the plane θ = atan2(H12 − H21, H11 + H22) = atan2(4/3, 0) = 90°, so R is a quarter turn anticlockwise. t = q̄ − R p̄ = (2/3, 7/3) − (−1/3, 1/3) = (1, 2). Check: R(1,0) + t = (0,1) + (1,2) = (1,3). In 3D take the SVD H = U Σ Vᵀ and R = V diag(1, 1, det(V Uᵀ)) Uᵀ; the determinant term prevents a reflection.',
  notes: 'This is the inner step of every ICP iteration and of every RANSAC hypothesis. Give five minutes. The 2D shortcut works because in the plane a rotation has one parameter: the numerator collects cross products of centred pairs, the denominator dot products. Then show the general form: SVD of the 3-by-3 cross-covariance (Kabsch 1976; Umeyama 1991 adds scale and the reflection correction). Horn’s 1987 quaternion method, used in this module’s code, gives the same answer. Reflection case: with noisy or near-planar data, the orthogonal matrix that best fits can have determinant −1; flipping the sign of the last singular vector gives the best proper rotation.',
  sources: [['Kabsch 1976 — A solution for the best rotation to relate two sets of vectors', 'https://doi.org/10.1107/S0567739476001873'], ['Umeyama 1991 — Least-squares estimation of transformation parameters', 'https://doi.org/10.1109/34.88573']],
});

// ---------- Back to a surface ----------
const F42 = (() => { // fused, registered scans with oriented PCA normals (k = 16)
  const va = visible(camA), vb = visible(camB(CB)), idx = [], from = [];
  for (let i = 0; i < C.N; i++) if (va[i] || vb[i]) { idx.push(i); from.push(va[i] ? camA : camB(CB)); }
  const P = idx.map(meas); let N = null;
  const normals = () => N || (N = P.map((q, i) => { const { n } = pcaNormal(P, knnIn(P, q, 16)); return dot(n, sub(camPos(from[i]), q)) < 0 ? scl(n, -1) : n; }));
  const unseen = []; for (let i = 0; i < C.N; i++) if (!va[i] && !vb[i]) unseen.push(i);
  return { P, normals, unseen };
})();
const L42 = nrm([-.35, -.55, .76]);
function splats(g, v, list, r) { // list: {q, n, col: [r, g, b]}
  const items = list.map(o => Object.assign({ d: C.proj(o.q, v)[2] }, o)).sort((a, b) => b.d - a.d);
  for (const { q, n, col } of items) {
    const u = nrm(Math.abs(n[2]) < .9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0])), w = cross(n, u);
    const o = C.proj(q, v), a = C.proj(add(q, scl(u, r)), v), b = C.proj(add(q, scl(w, r)), v);
    const lit = .3 + .7 * Math.abs(dot(n, L42));
    g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]);
    g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.restore();
    g.fillStyle = `rgb(${col.map(x => Math.round(x * lit)).join(',')})`; g.fill();
  }
}
TALK.add({
  title: 'Back to a surface', minutes: 5, canvas: true,
  base: { mode: 'pts' },
  beats: [
    { cue: 'Both scans, registered: a cloud with oriented normals. Still only points.' },
    { cue: 'Give each point a small disc in its tangent plane: a splat. It already reads as a surface.', mode: 'spl' },
    { cue: 'But red is surface neither camera saw. Any watertight mesh must invent it.', mode: 'gap' },
    { cue: 'Poisson reconstruction: find an indicator function whose gradient matches the oriented normals, then take a level set. Gaussian splatting instead learns splats to match photographs.' },
  ],
  controls: [{ type: 'choice', key: 'mode', label: '', options: [['pts', 'points'], ['spl', 'splats'], ['gap', 'unseen']], x: 110, y: 812, b: 1 }],
  html: () =>
    h.at(1060, 110, `<div class="small q">fused cloud</div><div style="font-size:30px">${fmt.n(F42.P.length)} points · k = 16 normals</div>`, { w: 480 }) +
    h.at(1060, 230, `<div class="small q">never observed</div><div style="font-size:30px"><b class="red">${fmt.n(F42.unseen.length)}</b> of 3,090 surface samples (${Math.round(100 * F42.unseen.length / C.N)}%)</div>`, { w: 480, b: 2 }) +
    h.at(1060, 380, h.tex(String.raw`\Delta\chi=\nabla\!\cdot\!\vec V`, { cls: 'sm' }) + '<div class="tiny q">χ: inside/outside indicator · V: normals splatted into a vector field</div>', { w: 480, b: 3 }) +
    h.at(1060, 520, '<div style="font-size:26px;line-height:1.45">Poisson: one watertight mesh, holes closed by smoothness.<br><span class="q">3D Gaussian splatting: millions of anisotropic splats fitted to images; renders, but no mesh.</span></div>', { w: 480, b: 3 }) +
    h.at(1060, 720, '<div class="take" style="font-size:27px">A surface from scans is <b>measurement plus assumption</b>; know where the assumption starts.</div>', { w: 480, b: 3 }),
  draw(c) {
    const g = c.g, v = C.view({ ox: 540, oy: 450, scale: 820 }), m = c.p.mode;
    if (m === 'pts') dots(g, v, F42.P.map(q => ({ p: q, s: { c: '#d8d4ca', r: 2.3 } })));
    else {
      const Nn = F42.normals(), list = F42.P.map((q, i) => ({ q, n: Nn[i], col: [226, 221, 212] }));
      if (m === 'gap') for (const i of F42.unseen) list.push({ q: C.pts[i].p, n: C.pts[i].n, col: [255, 120, 110] });
      splats(g, v, list, .016);
    }
  },
  notes: 'The two registered scans, fused, with PCA normals oriented towards whichever camera saw each point. Splatting draws each point as a small disc in its tangent plane, lit by its normal; with good normals the cloud already reads as a surface. Switch to unseen: the red samples were visible to neither camera (underneath the seat, the back of the backrest, inner leg faces). Poisson surface reconstruction (Kazhdan, Bolitho and Hoppe 2006) solves for an indicator function whose gradient best matches the oriented normal field and extracts a level set, so it returns a watertight mesh and fills those regions by smoothness: plausible, not measured. 3D Gaussian Splatting (Kerbl et al. 2023) goes the other way: it optimises anisotropic Gaussians to reproduce photographs, renders in real time, and yields no mesh. Neither recovers what no sensor saw.',
  sources: [['Kazhdan, Bolitho & Hoppe 2006 — Poisson surface reconstruction', 'https://doi.org/10.2312/SGP/SGP06/061-070'], ['Kerbl et al. 2023 — 3D Gaussian Splatting for real-time radiance field rendering', 'https://doi.org/10.1145/3592433']],
});

// Warm the ICP band and normal tables after load so the slides open without a pause.
setTimeout(() => { for (const a of ICP.angles) for (const m of ['pp', 'pl']) ICP.get(a, m); N38.at(16); F42.normals(); }, 1200);
})();
