'use strict';
// Module 1 · From measurements to trustworthy point sets
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;

// ---------- 1 · A point is a measurement with a frame ----------
// Camera used for the visibility beat: in front of the chair, slightly left and above.
const camView = { yaw: -.35, pitch: .28 };
// Title card: the solid model the talk's points will be sampled from.
TALK.module('Opening');
TALK.add({
  title: 'PointNet and Its Descendants', minutes: 0, canvas: true,
  notes: 'Title card. Leave it up while people settle. The chair on the right is a real 3D model of a painted kitchen chair (Painted Wooden Chair 01 by Kuutti Siitonen, Poly Haven, CC0). On the next slide it dissolves into samples of its surface, which then glide into the simplified chair used for the rest of the talk. This lecture follows one lineage: PointNet, PointNet++, then the modern residual recipes (PointMLP, PointNeXt) and what controlled trials say about them. Sensors, frames and voxel pipelines are the companion lecture, Point Clouds: Measurements, Voxels and Surfaces.',
  sources: [],
  html: () => h.at(110, 330, '<div style="font-size:76px;line-height:1.08;font-weight:500;color:var(--ink)">PointNet and<br>Its Descendants</div>', { w: 820 }) +
    h.at(112, 600, 'learning directly from unordered point sets', { cls: 'small q', w: 700 }),
  draw(c) { C.model.draw(c.g, C.view({ ox: 1150, oy: 480, scale: 640 })); },
});

const clamp01 = x => Math.max(0, Math.min(1, x));
const ease1 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// The representation lineup: the same chair in five data modes, drawn live from the same model.
const REPX = [170, 485, 800, 1115, 1430], REPY = 500, REPS = 290;
const REPYAW = .5; // at the default .68 two legs project almost on top of each other
let vox6 = null, depthCv = null;
function depthImage() { // a small real depth map, rendered from the audience's own viewpoint
  if (depthCv) return depthCv;
  const vc = Object.assign(C.view({ yaw: REPYAW }), { scale: 1, ox: 0, oy: 0 });
  const pr = C.pts.map(q => C.proj(q.p, vc));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of pr) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const G = 56, span = Math.max(x1 - x0, y1 - y0) * 1.04;
  const gx = x0 - (span - (x1 - x0)) / 2, gy = y0 - (span - (y1 - y0)) / 2;
  const zb = new Float32Array(G * G).fill(Infinity);
  for (const [x, y, d] of pr) {
    const k = Math.min(G - 1, Math.floor((y - gy) / span * G)) * G + Math.min(G - 1, Math.floor((x - gx) / span * G));
    if (d < zb[k]) zb[k] = d;
  }
  let zmin = Infinity, zmax = -Infinity;
  for (const d of zb) if (d < Infinity) { zmin = Math.min(zmin, d); zmax = Math.max(zmax, d); }
  const cv = document.createElement('canvas'); cv.width = cv.height = G;
  const g2 = cv.getContext('2d'), id = g2.createImageData(G, G);
  for (let k = 0; k < G * G; k++) {
    const d = zb[k], p4 = 4 * k;
    if (d === Infinity) { id.data[p4] = 20; id.data[p4 + 1] = 22; id.data[p4 + 2] = 24; }
    else { const v = Math.round(235 - (d - zmin) / (zmax - zmin) * 175); id.data[p4] = id.data[p4 + 1] = id.data[p4 + 2] = v; }
    id.data[p4 + 3] = 255;
  }
  g2.putImageData(id, 0, 0); return depthCv = cv;
}
function drawReps(g, t = 1, z = 0) {
  // t: 0 = five copies stacked on the centre chair, 1 = the lineup; z: zoom into the point copy.
  const L = (a, b, u) => a + (b - a) * u;
  const cx = 760, cy = 470, cs = 500;
  const pv = i => C.view({ yaw: REPYAW, ox: L(cx, REPX[i], t), oy: L(cy, REPY, t), scale: L(cs, REPS, t) });
  const u = ease1(clamp01(z)), fade = 1 - u;
  if (fade > .01) {
    g.globalAlpha = fade;
    C.drawSolid(g, pv(0));
    vox6 = vox6 || C.voxels(.06);
    C.drawVoxels(g, pv(2), .06, undefined, vox6);
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    const dw = L(cs * .5, 260, t);
    g.drawImage(depthImage(), L(cx, REPX[3], t) - dw / 2, L(cy, REPY, t) - dw * .6, dw, dw);
    g.imageSmoothingEnabled = sm;
    const vis = C.visible(camView);
    C.drawPoints(g, pv(4), q => {
      if (!vis[q.i]) return null;
      const m = ((q.p[2] % .05) + .05) % .05;
      return m < .011 ? { c: '#ffd6a3', r: 1.9 } : null;
    });
    g.globalAlpha = 1;
  }
  // The point copy last: it survives the zoom and grows into the working chair.
  const pz = C.view({ yaw: L(REPYAW, .68, u), ox: L(L(cx, REPX[1], t), 760, u), oy: L(L(cy, REPY, t), 470, u), scale: L(L(cs, REPS, t), 820, u) });
  C.drawPoints(g, pz, () => ({ c: '#79ddd2', r: L(1.6, 2.5, u) }));
}
TALK.slide(1, {
  fix: [["The supplied CVPR video is retained as contextual reading; its transcript and timestamps could not be verified, so no exact technical claim is attributed to a video moment. ", ""],
    ['Ask what lies behind the front surface of a chair.', 'Ask what lies behind the front surface of a chair. The split beat shows the one chair become five records at once, all computed live from the same model: the solid six-box mesh; its 3,090 surface samples; voxel occupancy at 6 cm; a real depth image rendered from the audience’s own viewpoint, with dark holes where that view sees nothing; and LiDAR-style rings, the points a front-left camera can see, on horizontal range bands. The projection carries no captions: name each record aloud and ask which sensor or pipeline produces it. Then zoom into the point set, the representation this lecture lives in; the missingness table at the end of the slide records what each sensor cannot say.'],
    ['Next we turn a depth pixel into a metric coordinate.', 'Next, the talk’s thesis: one network that reads this raw set directly.']],
  canvas: true,
  base: { rep: 0, pz: 0, n: C.N, part: 0, vis: 0, ox: 760, scale: 820, yaw: .68 },
  beats: [
    { cue: 'Start from the thing itself: a real chair — a continuous surface in space.' },
    { cue: 'Record it, and you must choose how. One object splits into five records: a solid mesh, surface points, occupied cells, a depth image, LiDAR returns. Name each aloud; nothing on screen does.', rep: 1, dur: 1800 },
    { cue: 'This talk lives in the second one. Zoom in: 3,090 samples of the surface, in metres, and nothing else.', pz: 1, dur: 1400 },
    { cue: 'Primer moment: sweep the point budget, then let someone take the slider.', demo: { key: 'n', seq: [3090, 48, 480], dur: 3200, round: true } },
    { cue: 'Colour by the generated part ID. It is bookkeeping, not a prediction.', n: C.N, part: 1 },
    { cue: 'Now only one camera looks at the chair. What lies behind the surface it sees?', part: 0, vis: 1, yaw: .2, dur: 1300 },
    { cue: 'Different sensors leave different holes. Read the missingness column.', vis: 1, ox: 420, scale: 600, dur: 1100 },
  ],
  controls: [{ key: 'n', label: 'Points', min: 48, max: 3090, x: 560, y: 820, b: 3, e: 4, fmt: v => fmt.n(Math.round(v)) }],
  html: () =>
    h.at(1060, 640, 'Surface samples only: no faces, no inside.', { cls: 'small q', w: 460, b: 1, e: 2 }) +
    h.at(1060, 640, 'Simplified chair: six boxes, exact geometry, same 3,090 points.', { cls: 'small q', w: 460, b: 2, e: 3 }) +
    h.at(1110, 640, '<span class="pink">●</span> legs &nbsp; <span class="blue">●</span> seat &nbsp; <span class="teal">●</span> back<div class="small q" style="margin-top:6px">generated part IDs</div>', { cls: 'small', b: 4, e: 5 }) +
    h.at(1030, 420, 'Camera frame: x right, y down, z forward, in metres.', { cls: 'small q', w: 480, b: 5, e: 6 }) +
    h.at(1030, 300, '<span class="teal">●</span> seen by this camera<br><span class="dimc">●</span> not observed', { cls: 'small q', b: 5, e: 6 }) +
    h.at(1030, 640, 'Behind the observed surface:<br><b>unknown</b>, not empty.', { cls: 'take', b: 5, e: 6 }) +
    [['solid mesh', 'the object itself'], ['point cloud', 'surface samples'], ['voxel grid', 'occupied cells'], ['depth image', 'that camera’s pixels'], ['LiDAR rings', 'range along beams']].map(([lab, sub], i) =>
      h.at(REPX[i] - 150, 680, `<div class="ink">${lab}</div><div class="tiny q" style="margin-top:2px">${sub}</div>`, { cls: 'small', w: 300, align: 'center', b: 6, e: 7 })).join('') +
    h.at(REPX[0] - 150, 150, 'the same chair, five ways', { cls: 'small q', w: 400, b: 6, e: 7 }) +
    h.at(820, 170, h.table([
      ['Source', 'What is measured', 'Typical missingness'],
      ['RGB-D', 'pixel + axial depth', 'occlusion, invalid depth'],
      ['LiDAR', 'range along a beam', 'occlusion, sparse far range'],
      ['Mesh sampling', 'chosen surface point', 'sampler-dependent coverage'],
      ['Fused scan', 'registered views', 'registration artefacts'],
    ], { quiet: [1], style: 'font-size:27px' }), { b: 7 }),
  draw(c) {
    const p = c.p;
    if (p.rep > .5) { drawReps(c.g); return; }
    const v = C.view({ yaw: p.yaw, ox: p.ox, scale: p.scale, oy: 470 });
    const vis = p.vis > 0 ? C.visible(camView) : null;
    const n = Math.round(p.n);
    m1 = p.m;
    if (p.gl < 1) { // opening: real model -> its samples -> glide into the box chair
      const e = ease1(clamp01(p.gl));
      const vm = Object.assign({}, v, { scale: v.scale });
      if (p.m < 1) C.model.draw(c.g, vm, clamp01(1 - (p.m - .25) / .6));
      const list = MP.map(q => { const t = C.pts[C.model.pair[q.i]].p; return { i: q.i, p: q.p.map((x, d) => x + (t[d] - x) * e) }; });
      C.drawPoints(c.g, vm, q => { const a = p.m < 1 ? appear1(q) : 1; return a > 0 ? { c: '#79ddd2', r: 2.5 + 2 * (1 - a), a } : null; }, list);
      return;
    }
    C.drawPoints(c.g, v, q => {
      if (q.i >= n) return null;
      let col = p.part > .5 ? C.partColor[q.part] : '#79ddd2';
      if (vis && !vis[q.i]) return { c: '#4b5559', r: 2.1, a: 1 - .55 * p.vis };
      return { c: col, r: n < 400 ? 4 : 2.5 };
    });
    if (p.vis > .01) { // camera glyph in the same view
      const cam = C.proj([-.12, -.7, .95], v);
      const g = c.g; g.globalAlpha = Math.min(1, p.vis);
      g.strokeStyle = '#79ddd2'; g.lineWidth = 3; g.strokeRect(cam[0] - 26, cam[1] - 18, 52, 36);
      g.beginPath(); g.moveTo(cam[0] + 26, cam[1] - 8); g.lineTo(cam[0] + 44, cam[1] - 18); g.lineTo(cam[0] + 44, cam[1] + 18); g.lineTo(cam[0] + 26, cam[1] + 8); g.stroke();
      g.globalAlpha = 1;
    }
  },
});

// ---------- 1b · The thesis: one network for the raw set ----------
// Redraws the 2017 PointNet overview (Qi et al., CVPR 2017) with the talk's own chair.
const ROWS1B = 7, PERM1B = [4, 0, 6, 2, 5, 1, 3];
TALK.add({
  title: 'One network for the raw set', minutes: 3, canvas: true,
  base: { ln: 1, tb: 0, sh: 0, dg: 0 },
  beats: [
    { cue: 'Pick the lineup back up: which of these should a network eat? For years the honest answer was: whichever fits a network we already had — voxels for 3D convolution, images for 2D.' },
    { cue: 'The raw set resists. A point cloud is a tensor of rows — x, y, z in metres — in whatever order the sensor or the file produced. The ringed point is the yellow row.', ln: 0, tb: 1, dur: 0 },
    { cue: 'Shuffle the rows. The tensor changes completely; the chair does not move. 3,090 rows have 3,090! orderings, and every one is the same chair.', sh: 1, dur: 1400 },
    { cue: 'The 2017 promise, PointNet: skip the conversion. Feed the scattered, unordered set directly, end-to-end, and let one backbone serve many tasks.', tb: 0, dg: 1, dur: 0 },
    { cue: 'One backbone, three heads. Module 1 builds the symmetry that makes it possible; modules 2 and 3 add neighbourhoods and modern recipes; module 4 measures what the promise bought; module 5 brings it to 2024.' },
  ],
  notes: 'This sequence states the talk’s thesis before any math, in the 2017 PointNet talk’s own terms: end-to-end learning for scattered, unordered point data, one unified framework for many tasks. Beat 1 carries the five-mode lineup forward with its motive exposed: the voxel grid and the depth image are not neutral choices — they exist because 3D and 2D convolution already existed — and the companion lecture (Point Clouds: Measurements, Voxels and Surfaces) prices the conversion: quantization bounds, a 687.5 MiB dense bill, mostly-empty cells. Beats 2–3: the raw set as a tensor; the ring and the yellow row are the same point, so the room can watch identity survive the shuffle while the tensor is rewritten. With 3,090 rows there are 3,090! orderings — beyond astronomical — and a usable network must answer identically on all of them; that is exactly the property module 1 proves for shared-MLP-plus-max. Beat 4 redraws the familiar PointNet overview figure with our chair instead of the paper’s scatter: raw set in, one end-to-end backbone, task heads out — classification, part segmentation in the opening’s part colours, scene parsing. Keep the promise honest and say so: order symmetry is not pose robustness (module 4 measures that directly), and the unified framework of 2017 still groups and samples by hand in its descendants. The talk exists to test this slide, not to preach it.',
  sources: [['Qi, Su, Mo & Guibas, PointNet: Deep Learning on Point Sets for 3D Classification and Segmentation, CVPR 2017', 'https://arxiv.org/abs/1612.00593']],
  html: () =>
    // beat 1: the lineup again, tagged by what each mode was made to fit
    h.at(REPX[0] - 150, 150, 'which of these should a network eat?', { cls: 'small q', w: 500, b: 0, e: 1 }) +
    [['solid mesh', ''], ['point cloud', '<span class="acc" style="font-size:34px;font-weight:600">?</span>'], ['voxel grid', 'made to fit 3D convolution'], ['depth image', 'made to fit 2D convolution'], ['LiDAR rings', 'often projected to 2D']].map(([lab, tag], i) =>
      h.at(REPX[i] - 150, 680, `<div class="ink">${lab}</div><div class="tiny teal" style="margin-top:2px">${tag}</div>`, { cls: 'small', w: 300, align: 'center', b: 0, e: 1 })).join('') +
    // beats 2-3: the tensor view
    h.at(880, 150, 'the same chair as a tensor · row order: whatever the file gave', { cls: 'small q', w: 620, b: 1, e: 3 }) +
    h.at(110, 150, 'the <span class="acc">ringed point</span> is the <span class="acc">yellow row</span>', { cls: 'small q', w: 500, b: 1, e: 3 }) +
    // beats 4-5: the PointNet-style overview, with our chair
    S.open() +
    S.arrow(445, 450, 545, 450, 'var(--quiet)', 3, { b: 3 }) +
    S.arrow(850, 420, 950, 310, 'var(--quiet)', 3, { b: 3 }) +
    S.arrow(850, 450, 950, 450, 'var(--quiet)', 3, { b: 3 }) +
    S.arrow(850, 480, 950, 600, 'var(--quiet)', 3, { b: 3 }) +
    S.close +
    h.at(560, 385, '<div style="border:2px solid var(--rule);border-radius:12px;padding:24px 28px;text-align:center;font-size:30px;color:var(--ink)">one network<br><span class="small q">end-to-end on the raw set</span></div>', { w: 280, b: 3 }) +
    h.at(120, 600, '3,090 × 3 tensor, any row order', { cls: 'small q', w: 320, b: 3 }) +
    h.at(980, 250, '<div style="font-size:36px" class="ink">“chair”</div><div class="small q">object classification</div>', { b: 3 }) +
    h.at(1190, 430, '<div class="small q">part<br>segmentation</div>', { b: 3 }) +
    h.at(980, 592, '<div style="font-size:30px" class="ink">every point labelled</div><div class="small q">semantic scene parsing</div>', { b: 3 }) +
    h.at(100, 775, 'Scattered, unordered, end-to-end: <b>one network, many tasks</b>.', { cls: 'take', b: 4 }) +
    h.at(100, 824, '<span class="tiny q">the raw set: module 1 · neighbourhoods: module 2 · modern recipes: module 3 · evidence: module 4 · order and pretraining: module 5</span>', { w: 1400, b: 4 }),
  draw(c) {
    const p = c.p, g = c.g;
    if (p.ln > .5) { drawReps(g); return; }
    if (p.tb > .5) { // the chair and its tensor, rows shuffling
      C.drawPoints(g, C.view({ ox: 400, oy: 480, scale: 540 }), q =>
        q.i === 0 ? { c: '#ffd54a', r: 4, ring: '#ffd54a' } : { c: '#79ddd2', r: 2.2 });
      const x0 = 880, y0 = 260, dy = 62;
      g.textBaseline = 'middle';
      g.font = '24px ui-monospace, Menlo, monospace';
      for (let i = 0; i < ROWS1B; i++) { // fixed slot numbers
        g.fillStyle = '#7d888f'; g.fillText(String(i), x0, y0 + i * dy);
      }
      for (let i = 0; i < ROWS1B; i++) { // the rows glide to their shuffled slots
        const y = y0 + (i + (PERM1B[i] - i) * p.sh) * dy, q = C.pts[i];
        g.font = '26px ui-monospace, Menlo, monospace';
        g.fillStyle = i === 0 ? '#ffd54a' : '#f2f0e9';
        g.fillText(`[${q.p.map(x => x.toFixed(3)).join(', ')}]`, x0 + 56, y);
      }
      g.fillStyle = '#7d888f'; g.font = '24px ui-monospace, Menlo, monospace';
      g.fillText('⋮   3,083 more rows', x0 + 56, y0 + ROWS1B * dy);
      g.textBaseline = 'alphabetic';
      return;
    }
    if (p.dg > .5) { // overview: raw cloud in, part-coloured answer out
      C.drawPoints(g, C.view({ ox: 270, oy: 440, scale: 300 }), () => ({ c: '#79ddd2', r: 1.7 }));
      C.drawPoints(g, C.view({ ox: 1075, oy: 455, scale: 180 }), q => ({ c: C.partColor[q.part], r: 1.4 }));
    }
  },
});

})();
