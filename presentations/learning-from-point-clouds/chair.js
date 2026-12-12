'use strict';
// The synthetic chair that runs through the whole talk.
// Same generator and seed as the preserved chair primer (release 1.1, primer/figures.js):
// 3,090 surface samples on six boxes, metres, z up. No sensor recorded these points.
const CHAIR = (() => {
  let seed = 1783;
  const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  const pts = []; // {p:[x,y,z], part, n:[nx,ny,nz]}
  function box(origin, size, count, part) {
    const weights = [size[1] * size[2], size[0] * size[2], size[0] * size[1]];
    const sum = weights.reduce((a, b) => a + b);
    for (let i = 0; i < count; i++) {
      const face = random() * sum;
      const axis = face < weights[0] ? 0 : face < weights[0] + weights[1] ? 1 : 2;
      let side = 0;
      const p = size.map((s, d) => { if (d === axis) { side = Math.round(random()); return origin[d] + s * side; } return origin[d] + s * random(); });
      const n = [0, 0, 0]; n[axis] = side ? 1 : -1;
      pts.push({ p, part, n });
    }
  }
  const boxes = []; // the solid model the samples come from: {o, s, part}
  const addBox = (o, sz, count, part) => { boxes.push({ o, s: sz, part }); box(o, sz, count, part); };
  addBox([0, 0, .39], [.48, .48, .045], 1200, 'Seat');
  addBox([0, .445, .43], [.48, .035, .42], 1050, 'Back');
  for (const x of [.015, .43]) for (const y of [.015, .43]) addBox([x, y, 0], [.035, .035, .39], 210, 'Legs');
  for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
  pts.forEach((q, i) => q.i = i);

  const N = pts.length;
  const centre = [.24, .24, .43];
  const partColor = { Seat: '#a7b9ff', Back: '#79ddd2', Legs: '#ef9fca' };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // Unit-ball normalisation used by PointNet++ / PointMLP object pipelines.
  const centroid = [0, 1, 2].map(d => pts.reduce((s, q) => s + q.p[d], 0) / N);
  const maxR = Math.max(...pts.map(q => dist(q.p, centroid)));
  const unit = pts.map(q => q.p.map((v, d) => (v - centroid[d]) / maxR));

  // Orthographic view: yaw about z, then pitch (positive looks down on the chair).
  function view(o = {}) { return Object.assign({ yaw: .68, pitch: .32, scale: 900, ox: 800, oy: 470, c: centre }, o); }
  function proj(p, v) {
    const x = p[0] - v.c[0], y = p[1] - v.c[1], z = p[2] - v.c[2];
    const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
    const u = x * cy + y * sy, d = -x * sy + y * cy;
    return [v.ox + u * v.scale, v.oy - (z * cp + d * sp) * v.scale, d * cp - z * sp];
  }
  // Draw points back to front. style(q) -> {c: colour, r: radius} or null to skip.
  function drawPoints(g, v, style, list = pts) {
    const items = [];
    for (const q of list) { const s = style(q); if (!s) continue; const xy = proj(q.p, v); items.push([xy, s]); }
    items.sort((a, b) => b[0][2] - a[0][2]);
    for (const [[x, y], s] of items) {
      g.globalAlpha = s.a ?? 1; g.fillStyle = s.c; g.beginPath(); g.arc(x, y, s.r ?? 2.4, 0, 6.2832); g.fill();
      if (s.ring) { g.globalAlpha = 1; g.strokeStyle = s.ring; g.lineWidth = s.rw || 2.5; g.beginPath(); g.arc(x, y, (s.r ?? 2.4) + 5, 0, 6.2832); g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  // Visibility from a viewpoint by a coarse depth buffer in that view's image plane.
  const visCache = new Map();
  function visible(vcam, cell = .011, tol = .02) {
    const key = vcam.yaw + ',' + vcam.pitch;
    if (visCache.has(key)) return visCache.get(key);
    const v = Object.assign(view(), vcam, { scale: 1, ox: 0, oy: 0 });
    const zb = new Map(), pr = pts.map(q => proj(q.p, v));
    pr.forEach(([x, y, d]) => { const k = Math.floor(x / cell) + ',' + Math.floor(y / cell); if (!zb.has(k) || d < zb.get(k)) zb.set(k, d); });
    const out = new Uint8Array(N);
    pr.forEach(([x, y, d], i) => {
      let best = Infinity;
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { const z = zb.get((Math.floor(x / cell) + dx) + ',' + (Math.floor(y / cell) + dy)); if (z !== undefined && z < best) best = z; }
      out[i] = d <= best + tol ? 1 : 0;
    });
    visCache.set(key, out);
    return out;
  }
  // Voxel occupancy for cubic width s with origin o.
  function voxels(s, o = [0, 0, 0]) {
    const cells = new Map();
    for (const q of pts) { const v = q.p.map((x, d) => Math.floor((x - o[d]) / s)); const k = v.join(','); if (!cells.has(k)) cells.set(k, { v, n: 0 }); cells.get(k).n++; }
    return [...cells.values()];
  }
  function bounds() { const lo = [0, 1, 2].map(d => Math.min(...pts.map(q => q.p[d]))), hi = [0, 1, 2].map(d => Math.max(...pts.map(q => q.p[d]))); return { lo, hi }; }
  const B = bounds();
  function denseCells(s) { return [0, 1, 2].map(d => Math.floor(B.hi[d] / s) + 1).reduce((a, b) => a * b, 1); }
  function drawVoxels(g, v, s, o = { top: '#a3e4d9', a: '#66b5ae', b: '#427f7e' }, cells = voxels(s)) {
    const faces = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]];
    const shade = { '0': o.a, '1': o.b, '2': o.top };
    const vis = faces.filter(([ax, sg]) => { const n = [0, 0, 0]; n[ax] = sg; const p0 = proj([0, 0, 0], Object.assign({}, v, { c: [0, 0, 0] })), p1 = proj(n, Object.assign({}, v, { c: [0, 0, 0] })); return p1[2] - p0[2] < 0; });
    const items = cells.map(c => ({ c, d: proj(c.v.map(x => (x + .5) * s), v)[2] })).sort((a, b) => b.d - a.d);
    g.lineWidth = .7; g.strokeStyle = '#111';
    for (const { c } of items) {
      for (const [ax, sg] of vis) {
        const corners = [];
        const other = [0, 1, 2].filter(d => d !== ax);
        for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const w = [0, 0, 0]; w[ax] = sg > 0 ? 1 : 0; w[other[0]] = a; w[other[1]] = b; corners.push(proj(c.v.map((x, d) => (x + w[d]) * s), v)); }
        g.fillStyle = shade[ax]; g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
      }
    }
  }
  // Farthest-point sampling, seeded at index 0, smallest index on ties.
  const fpsCache = {};
  function fps(m, coords = 'metric') {
    const key = coords + m;
    if (fpsCache[key]) return fpsCache[key];
    const P = coords === 'unit' ? unit : pts.map(q => q.p);
    const d = new Float64Array(N).fill(Infinity), out = [0];
    for (let k = 1; k < m; k++) {
      const c = P[out[k - 1]];
      let best = -1, bi = 0;
      for (let i = 0; i < N; i++) { const e = (P[i][0] - c[0]) ** 2 + (P[i][1] - c[1]) ** 2 + (P[i][2] - c[2]) ** 2; if (e < d[i]) d[i] = e; if (d[i] > best) { best = d[i]; bi = i; } }
      out.push(bi);
    }
    fpsCache[key] = out; return out;
  }
  function knn(i, k, coords = 'metric') {
    const P = coords === 'unit' ? unit : pts.map(q => q.p);
    return P.map((p, j) => [dist(p, P[i]), j]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, k);
  }
  function ball(i, r, coords = 'metric') {
    const P = coords === 'unit' ? unit : pts.map(q => q.p);
    const out = []; P.forEach((p, j) => { if (dist(p, P[i]) <= r) out.push(j); }); return out;
  }
  // Shaded solid model: visible box faces, far to near, lit from above-front-left.
  const L = (() => { const l = [-.35, -.55, .76], n = Math.hypot(...l); return l.map(x => x / n); })();
  function drawSolid(g, v, alpha = 1, base = [206, 210, 216]) {
    if (alpha <= 0) return;
    const faces = [];
    const v0 = Object.assign({}, v, { c: [0, 0, 0] }), z0 = proj([0, 0, 0], v0)[2];
    for (const b of boxes) for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const n = [0, 0, 0]; n[ax] = sg;
      if (proj(n, v0)[2] - z0 >= 0) continue; // faces away from the viewer
      const other = [0, 1, 2].filter(d => d !== ax), pts3 = [];
      for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const w = [0, 0, 0]; w[ax] = sg > 0 ? 1 : 0; w[other[0]] = a; w[other[1]] = c; pts3.push(b.o.map((o, d) => o + w[d] * b.s[d])); }
      const ctr = [0, 1, 2].map(d => pts3.reduce((t, q) => t + q[d], 0) / 4);
      const lit = .38 + .62 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
      faces.push({ xy: pts3.map(q => proj(q, v)), d: proj(ctr, v)[2], part: b.part, col: `rgb(${base.map(x => Math.round(x * lit)).join(',')})` });
    }
    // Centre-depth sorting mis-stacks the small leg faces against the seat's large
    // skirt faces where the seat overhangs a leg; the chair's occlusion order is
    // fixed for this deck's above-front views, so sort by part first.
    const zo = { Legs: 0, Back: 1, Seat: 2 };
    faces.sort((a, b) => (zo[a.part] - zo[b.part]) || (b.d - a.d));
    g.globalAlpha = alpha; g.lineJoin = 'round';
    for (const f of faces) {
      g.fillStyle = f.col; g.strokeStyle = 'rgba(17,17,17,.55)'; g.lineWidth = 1.2;
      g.beginPath(); f.xy.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
    }
    g.globalAlpha = 1;
  }
  function nearest(target) { let bi = 0, bd = Infinity; pts.forEach((q, i) => { const d = dist(q.p, target); if (d < bd) { bd = d; bi = i; } }); return bi; }
  // ---------- the real chair model (Painted Wooden Chair 01, Poly Haven, CC0) used for the opening ----------
  const model = (() => {
    const M = window.CHAIR_MODEL; if (!M) return null;
    const V = []; for (let k = 0; k < M.verts.length; k += 3) V.push([M.verts[k] / 1e4, M.verts[k + 1] / 1e4, M.verts[k + 2] / 1e4]);
    const col = { W: [226, 222, 212] }; // white-painted wood
    const T = [];
    for (let k = 0, t = 0; k < M.tris.length; k += 3, t++) {
      const a = V[M.tris[k]], b = V[M.tris[k + 1]], c = V[M.tris[k + 2]];
      const u = b.map((x, d) => x - a[d]), w = c.map((x, d) => x - a[d]);
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
      T.push({ a, b, c, n, m: [0, 1, 2].map(d => (a[d] + b[d] + c[d]) / 3), col: col[M.mats[t]] });
    }
    const points = M.points.map(([x, y, z, part], i) => ({ p: [x / 1e4, y / 1e4, z / 1e4], part, i }));
    // Shaded, two-sided, painter-sorted triangles.
    function draw(g, v, alpha = 1) {
      if (alpha <= 0) return;
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      const D = [-sy * cp, cy * cp, -sp]; // direction of increasing depth (away from the viewer)
      const items = T.map(t => {
        let n = t.n; if (n[0] * D[0] + n[1] * D[1] + n[2] * D[2] > 0) n = n.map(x => -x);
        const lit = .3 + .7 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
        return { t, d: proj(t.m, v)[2], lit };
      }).sort((p, q) => q.d - p.d);
      g.globalAlpha = alpha; g.lineJoin = 'round'; g.lineWidth = .8;
      for (const { t, lit } of items) {
        const A = proj(t.a, v), B = proj(t.b, v), C = proj(t.c, v);
        const c = `rgb(${Math.round(t.col[0] * lit)},${Math.round(t.col[1] * lit)},${Math.round(t.col[2] * lit)})`;
        g.fillStyle = c; g.strokeStyle = c;
        g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); g.fill(); g.stroke();
      }
      g.globalAlpha = 1;
    }
    // Pair each model sample with the nearest unused box-chair sample, after fitting the
    // model's bounding box onto the box chair's, so the glide moves every dot only a little.
    const bb = list => [0, 1, 2].map(d => [Math.min(...list.map(q => q.p[d])), Math.max(...list.map(q => q.p[d]))]);
    const mb = bb(points), kb = bb(pts);
    const fit = p => p.map((x, d) => kb[d][0] + (x - mb[d][0]) / (mb[d][1] - mb[d][0]) * (kb[d][1] - kb[d][0]));
    const used = new Uint8Array(pts.length), pair = new Int32Array(points.length);
    for (const q of points) {
      const f = fit(q.p); let best = -1, bd = Infinity;
      for (let j = 0; j < pts.length; j++) { if (used[j]) continue; const p = pts[j].p, e = (p[0] - f[0]) ** 2 + (p[1] - f[1]) ** 2 + (p[2] - f[2]) ** 2; if (e < bd) { bd = e; best = j; } }
      used[best] = 1; pair[q.i] = best;
    }
    return { draw, points, pair, triangles: T.length };
  })();
  return { pts, N, boxes, drawSolid, model, unit, centroid, maxR, partColor, view, proj, drawPoints, visible, voxels, denseCells, drawVoxels, fps, knn, ball, nearest, dist, bounds: B };
})();
