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
  title: 'Introduction to Point Cloud Processing', minutes: 0, canvas: true,
  notes: 'Title card. Leave it up while people settle. The chair on the right is a real 3D model of a painted kitchen chair (Painted Wooden Chair 01 by Kuutti Siitonen, Poly Haven, CC0). On the next slide it dissolves into samples of its surface, which then glide into the simplified chair used for the rest of the talk.',
  sources: [],
  html: () => h.at(110, 330, '<div style="font-size:76px;line-height:1.08;font-weight:500;color:var(--ink)">Introduction to<br>Point Cloud Processing</div>', { w: 820 }),
  draw(c) { C.model.draw(c.g, C.view({ ox: 1150, oy: 480, scale: 640 })); },
});

// Morph: point i fades in over its own window, so the surface fills in as the solid fades out.
const clamp01 = x => Math.max(0, Math.min(1, x));
let m1 = 1;
const appear1 = q => clamp01((m1 - (.12 + .6 * q.i / C.N)) / .22);
const ease1 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const MP = C.model.points;
// The representation lineup: the same chair in five data modes, drawn live from the same model.
const REPX = [170, 485, 800, 1115, 1430], REPY = 500, REPS = 290;
let vox6 = null, depthCv = null;
function depthImage() { // a small real depth map, rendered from the beat-6 camera
  if (depthCv) return depthCv;
  const vc = Object.assign(C.view(), camView, { scale: 1, ox: 0, oy: 0 });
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
function drawReps(g) {
  const pv = i => C.view({ ox: REPX[i], oy: REPY, scale: REPS });
  C.drawSolid(g, pv(0));
  C.drawPoints(g, pv(1), () => ({ c: '#79ddd2', r: 1.6 }));
  vox6 = vox6 || C.voxels(.06);
  C.drawVoxels(g, pv(2), .06, undefined, vox6);
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  g.drawImage(depthImage(), REPX[3] - 130, REPY - 155, 260, 260);
  g.imageSmoothingEnabled = sm;
  const vis = C.visible(camView);
  C.drawPoints(g, pv(4), q => {
    if (!vis[q.i]) return null;
    const m = ((q.p[2] % .05) + .05) % .05;
    return m < .011 ? { c: '#ffd6a3', r: 1.9 } : null;
  });
}
TALK.slide(1, {
  fix: [["The supplied CVPR video is retained as contextual reading; its transcript and timestamps could not be verified, so no exact technical claim is attributed to a video moment. ", ""],
    ['Ask what lies behind the front surface of a chair.', 'Ask what lies behind the front surface of a chair. The lineup beat shows the one chair in five data modes at once, all drawn live from the same model: the solid six-box mesh; its 3,090 surface samples; voxel occupancy at 6 cm; a real depth image rendered from the camera of the previous beat (dark holes where it saw nothing); and LiDAR-style rings, the camera-visible points on horizontal range bands. Name each mode, ask which sensor or pipeline produces it, and ask what each one cannot say about the back of the chair — then advance to the table, which records exactly that.']],
  canvas: true,
  base: { m: 1, gl: 1, n: C.N, part: 0, vis: 0, rep: 0, ox: 760, scale: 820, yaw: .68 },
  beats: [
    { cue: 'Start from a familiar thing: a real chair model, with surfaces and volume.', m: 0, gl: 0 },
    { cue: 'Keep only samples of its surface: 3,090 dots, in metres. The faces, materials and inside are gone.', m: 1, gl: 0, dur: 2600 },
    { cue: 'For the rest of the talk, the same 3,090-point budget on a simplified six-box version of this chair, whose geometry we know exactly.', gl: 1, dur: 2400 },
    { cue: 'Primer moment: sweep the point budget, then let someone take the slider.', demo: { key: 'n', seq: [3090, 48, 480], dur: 3200, round: true } },
    { cue: 'Colour by the generated part ID. It is bookkeeping, not a prediction.', n: C.N, part: 1 },
    { cue: 'Now only one camera looks at the chair. What lies behind the surface it sees?', part: 0, vis: 1, yaw: .2, dur: 1300 },
    { cue: 'One chair, five data modes: solid mesh, point samples, voxels, a depth image from that same camera, LiDAR rings. Each answers “where is the surface?” differently.', rep: 1, vis: 0, dur: 0 },
    { cue: 'Different sensors leave different holes. Read the missingness column.', rep: 0, vis: 1, ox: 420, scale: 600, dur: 1100 },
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
    { cue: 'One backbone, three heads. Module 2 first takes the grid road and prices it; module 3 feeds the set directly; module 6 measures what the promise actually bought.' },
  ],
  notes: 'This sequence states the talk’s thesis before any math, in the 2017 PointNet talk’s own terms: end-to-end learning for scattered, unordered point data, one unified framework for many tasks. Beat 1 carries the five-mode lineup forward with its motive exposed: the voxel grid and the depth image are not neutral choices — they exist because 3D and 2D convolution already existed — and module 2 prices the conversion (quantization bounds, the 687.5 MiB dense bill, mostly-empty cells). Beats 2–3: the raw set as a tensor; the ring and the yellow row are the same point, so the room can watch identity survive the shuffle while the tensor is rewritten. With 3,090 rows there are 3,090! orderings — beyond astronomical — and a usable network must answer identically on all of them; that is exactly the property module 3 proves for shared-MLP-plus-max. Beat 4 redraws the familiar PointNet overview figure with our chair instead of the paper’s scatter: raw set in, one end-to-end backbone, task heads out — classification, part segmentation in the opening’s part colours, scene parsing. Keep the promise honest and say so: order symmetry is not pose robustness (module 6 measures that directly), and the unified framework of 2017 still groups and samples by hand in its descendants. The talk exists to test this slide, not to preach it.',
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
    h.at(100, 824, '<span class="tiny q">grids first: module 2 · the raw set: module 3 · neighbourhoods: module 4 · recipes and evidence: modules 5–6</span>', { w: 1400, b: 4 }),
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

// ---------- 2 · Deproject a calibrated depth pixel ----------
const O = [860, 560], M = 280; // top view: camera centre and px per metre
const fx = 500, cx = 320, cy = 240;
TALK.slide(2, {
  fix: [['and two in the camera lab: change depth, pixel and pose. The lab uses f=520 pixels, so its off-axis numbers differ from this f=500 exercise.', 'and two with the on-slide sliders: move the pixel and the depth. The sliders use the same f=500 pixels as the worked example.']],
  base: { u: 420, v: 290, Z: 2, ray: 0, rng: 0 },
  beats: [
    { cue: 'One pixel of a calibrated depth image. It reports 2000 in millimetres.' },
    { cue: 'Units first, then intrinsics. Which way does the pixel offset point?', ray: 1 },
    { cue: 'Substitute. Slopes 0.2 and 0.1, times two metres.' },
    { cue: 'If the sensor reports range along the ray, the same number lands farther out.', rng: 1 },
    { cue: 'Move the pixel left of the principal point: X goes negative. Then change the depth.', rng: 0, demo: { key: 'u', seq: [420, 170, 420], dur: 2600 } },
  ],
  controls: [
    { key: 'u', label: 'pixel u', min: 120, max: 620, x: 80, y: 740, b: 4 },
    { key: 'Z', label: 'depth Z (m)', min: .5, max: 2.2, step: .05, x: 80, y: 800, b: 4, fmt: v => v.toFixed(2) },
  ],
  html: () => {
    let grid = '';
    const gx = 80, gy = 110, s = .6; // 640x480 image at 0.6 px per pixel
    for (let i = 0; i <= 8; i++) grid += S.line(gx + i * 80 * s, gy, gx + i * 80 * s, gy + 480 * s, 'var(--faint)', 1);
    for (let j = 0; j <= 6; j++) grid += S.line(gx, gy + j * 80 * s, gx + 640 * s, gy + j * 80 * s, 'var(--faint)', 1);
    return S.open() +
      S.rect(gx, gy, 640 * s, 480 * s, 'none', { stroke: 'var(--rule)' }) + grid +
      S.text(gx, gy - 16, 'depth image · pixels', { size: 23 }) +
      S.circle(gx + cx * s, gy + cy * s, 6, 'none', { stroke: 'var(--quiet)' }) +
      S.text(gx + cx * s - 12, gy + cy * s + 30, 'c = (320, 240)', { size: 22, anchor: 'end' }) +
      `<g id="pix"></g>` +
      // top view axes
      S.line(O[0], O[1], O[0] + 2.35 * M, O[1], 'var(--rule)', 2) +
      S.text(O[0] + 2.35 * M, O[1] + 40, 'Z (m)', { size: 23, anchor: 'end' }) +
      [0, 1, 2].map(z => S.line(O[0] + z * M, O[1], O[0] + z * M, O[1] + 10, 'var(--quiet)', 2) + S.text(O[0] + z * M, O[1] + 40, z, { size: 23, anchor: 'middle' })).join('') +
      S.line(O[0], O[1] + 230, O[0], O[1] - 400, 'var(--rule)', 2) +
      S.text(O[0] - 14, O[1] - 410, 'X (m)', { size: 23, anchor: 'end' }) +
      S.text(O[0] - 14, O[1] + 9, 'camera', { size: 23, anchor: 'end' }) +
      S.text(O[0] + 1.18 * M, 160, 'top view', { size: 23, cls: 'dim' }) +
      `<g id="ray"></g>` + S.close +
      h.at(80, 415, h.tex(String.raw`Z=\frac{d}{1000}`, { cls: 'sm' }), { b: 1 }) +
      h.at(80, 540, h.tex(String.raw`X=\frac{(u-c_x)\,Z}{f_x}\qquad Y=\frac{(v-c_y)\,Z}{f_y}`, { cls: 'sm' }), { b: 1 }) +
      h.at(80, 655, h.tex(String.raw`X=\frac{(420-320)\cdot 2}{500}=0.4,\quad Y=0.2`, { cls: 'sm' }), { b: 2, e: 3 }) +
      h.at(80, 760, 'p<sub>C</sub> = (0.4, 0.2, 2.0) m', { cls: 'take', b: 2, e: 3 }) +
      h.at(80, 655, h.tex(String.raw`\mathbf q=\Big(\tfrac{u-c_x}{f_x},\tfrac{v-c_y}{f_y},1\Big)\quad \mathbf p=r\,\frac{\mathbf q}{\lVert\mathbf q\rVert}`, { cls: 'sm' }), { b: 3, e: 4 }) +
      h.at(80, 770, 'Reading range <i>r</i> as <i>Z</i> stretches oblique rays.', { cls: 'take', b: 3, e: 4 }) +
      h.at(80, 668, '<span id="readout" class="mono" style="font-size:34px"></span>', { b: 4 });
  },
  draw(c) {
    const p = c.p, gx = 80, gy = 110, s = .6;
    const X = (p.u - cx) * p.Z / fx, Y = (p.v - cy) * p.Z / fx;
    c.q('#pix').innerHTML = S.rect(gx + p.u * s - 6, gy + p.v * s - 6, 12, 12, 'var(--accent)') +
      S.text(gx + p.u * s + 14, gy + p.v * s - 12, `(${Math.round(p.u)}, ${p.v})`, { size: 22, cls: 'acc' }) +
      S.text(gx + p.u * s + 14, gy + p.v * s + 18, `d = ${Math.round(p.Z * 1000)}`, { size: 22, cls: 'ink' });
    const px = O[0] + p.Z * M, py = O[1] - X * M;
    let r = '';
    if (p.ray > .01) {
      const ext = 1.08;
      r += S.line(O[0], O[1], O[0] + (px - O[0]) * ext, O[1] + (py - O[1]) * ext, 'var(--accent)', 2.5, { attr: ` opacity="${p.ray}"` });
      r += S.line(px, O[1], px, py, 'var(--rule)', 1.5, { dash: '6 6' });
      r += S.circle(px, py, 9, 'var(--accent)', { op: p.ray });
      r += S.text(px - 18, py + 40, `X = ${fmt.minus(X.toFixed(2))} m`, { size: 25, cls: 'acc', anchor: 'end', attr: ` opacity="${p.ray}"` });
      r += S.text(px - 18, py + 72, `Y = ${fmt.minus(Y.toFixed(2))} m, out of page`, { size: 21, cls: 'dim', anchor: 'end', attr: ` opacity="${p.ray}"` });
      r += S.text((O[0] + px) / 2, O[1] + 74, `axial depth Z = ${p.Z.toFixed(2)} m`, { size: 23, anchor: 'middle', cls: 'ink', attr: ` opacity="${p.ray}"` });
    }
    if (p.rng > .01) {
      const qn = Math.hypot((p.u - cx) / fx, (p.v - cy) / fx, 1), rr = p.Z * qn; // true range of this point
      const ang = Math.atan2(X, p.Z), wrongZ = rr; // treating range as Z
      const wx = O[0] + wrongZ * M, wy = O[1] - (p.u - cx) * wrongZ / fx * M;
      r += S.path(`M${O[0] + rr * M} ${O[1]} A${rr * M} ${rr * M} 0 0 0 ${O[0] + rr * M * Math.cos(ang)} ${O[1] - rr * M * Math.sin(ang)}`, 'var(--teal)', 2, { dash: '7 6', op: p.rng });
      r += S.circle(wx, wy, 8, 'none', { stroke: 'var(--red)', sw: 3, op: p.rng });
      r += S.text(wx + 4, wy - 48, 'range used as Z', { size: 22, cls: 'red', anchor: 'middle', attr: ` opacity="${p.rng}"` });
      r += S.text(O[0] + rr * M + 10, O[1] - 40, `r = ${rr.toFixed(3)} m`, { size: 22, cls: 'teal', attr: ` opacity="${p.rng}"` });
    }
    c.q('#ray').innerHTML = r;
    const ro = c.q('#readout'); if (ro) ro.textContent = `p_C = (${fmt.minus(X.toFixed(2))}, ${fmt.minus(Y.toFixed(2))}, ${p.Z.toFixed(2)}) m`;
  },
});

// ---------- 3 · Exercise: move a point between frames ----------
const W0 = [470, 640], WS = 260; // world origin on screen, px per metre (top view, x right, y up)
const wpx = (x, y) => [W0[0] + x * WS, W0[1] - y * WS];
TALK.slide(3, {
  base: { th: 0, tx: 0, ans: 0 },
  beats: [
    { cue: 'Start with the camera at the world origin. Read R, t and the point. Compute before advancing.' },
    { cue: 'Apply R first: a quarter turn about +z. The point rides with the camera.', th: 90, dur: 1500 },
    { cue: 'Then translate by t. Watch the normal: its direction does not change.', tx: 1, dur: 1200 },
    { cue: 'Reveal. Check the first row: 0·0.4 − 1·0.2 + 1 = 0.8.', ans: 1 },
    { cue: 'The inverse undoes the steps in reverse order: subtract t, then apply Rᵀ.' },
  ],
  html: () => {
    let grid = '';
    for (let i = -1; i <= 3; i++) grid += S.line(...wpx(i * .5 - .5, -.6), ...wpx(i * .5 - .5, 1.6), 'var(--faint)', 1);
    for (let j = -1; j <= 4; j++) grid += S.line(...wpx(-1, j * .5 - .5), ...wpx(1.5, j * .5 - .5), 'var(--faint)', 1);
    return S.open() + grid +
      S.arrow(...wpx(0, 0), ...wpx(1.45, 0), 'var(--quiet)', 2.5) + S.text(...wpx(1.5, -.1), 'x<tspan font-size="18" dy="6">W</tspan>', { size: 28 }) +
      S.arrow(...wpx(0, 0), ...wpx(0, 1.55), 'var(--quiet)', 2.5) + S.text(...wpx(.05, 1.55), 'y<tspan font-size="18" dy="6">W</tspan>', { size: 28 }) +
      S.text(...wpx(-.55, -.45), 'top view · z<tspan font-size="16" dy="5">W</tspan> out of page', { size: 22, cls: 'dim' }) +
      `<g id="frm"></g>` + S.close +
      h.ask('Exercise · 8 min', 'Find p<sub>W</sub> and n<sub>W</sub>, then recover p<sub>C</sub> from p<sub>W</sub>.', { x: 1000, y: 90, w: 540 }) +
      h.at(1000, 250, h.tex(String.raw`R=\begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}\quad \mathbf t=\begin{bmatrix}1\\0\\0\end{bmatrix}`, { cls: 'sm' })) +
      h.at(1000, 430, h.tex(String.raw`\mathbf p_C=(0.4,\,0.2,\,2)\quad \mathbf n_C=(1,0,0)`, { cls: 'sm' })) +
      h.at(1000, 530, h.tex(String.raw`\mathbf p_W=R\,\mathbf p_C+\mathbf t=(0.8,\,0.4,\,2.0)`, { cls: 'sm' }), { b: 3 }) +
      h.at(1000, 600, h.tex(String.raw`\mathbf n_W=R\,\mathbf n_C=(0,1,0)`, { cls: 'sm' }) + '<div class="small q" style="margin-top:4px">normals rotate; they never translate</div>', { b: 3 }) +
      h.at(1000, 715, h.tex(String.raw`\mathbf p_C=R^{\top}(\mathbf p_W-\mathbf t)`, { cls: 'sm' }), { b: 4 }) +
      h.at(1000, 790, h.tex(String.raw`T_{AW}=T_{AB}\,T_{BW}`, { cls: 'sm' }), { b: 4 });
  },
  draw(c) {
    const p = c.p, a = p.th * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), t = [p.tx, 0];
    const R = (v) => [ca * v[0] - sa * v[1], sa * v[0] + ca * v[1]];
    const o = t, ex = R([1, 0]), ey = R([0, 1]);
    const pc = [.4, .2], pw = R(pc).map((v, i) => v + o[i]), nw = R([1, 0]);
    let s = '';
    s += S.arrow(...wpx(...o), ...wpx(o[0] + ex[0] * .8, o[1] + ex[1] * .8), 'var(--teal)', 3);
    s += S.arrow(...wpx(...o), ...wpx(o[0] + ey[0] * .8, o[1] + ey[1] * .8), 'var(--teal)', 3);
    s += S.text(...wpx(o[0] + ex[0] * .9 - .04, o[1] + ex[1] * .9 + .02), 'x<tspan font-size="17" dy="6">C</tspan>', { size: 27, cls: 'teal' });
    s += S.text(...wpx(o[0] + ey[0] * .9 - .04, o[1] + ey[1] * .9 + .02), 'y<tspan font-size="17" dy="6">C</tspan>', { size: 27, cls: 'teal' });
    s += S.circle(...wpx(...o), 6, 'var(--teal)');
    s += S.text(...wpx(o[0] - .04, o[1] - .16), 'camera', { size: 22, cls: 'teal', anchor: 'end' });
    // dashed camera-frame coordinates of the point
    const along = R([pc[0], 0]).map((v, i) => v + o[i]);
    s += S.path(`M${wpx(...o)} L${wpx(...along)} L${wpx(...pw)}`, 'var(--teal)', 1.5, { dash: '5 6', op: .7 });
    s += S.arrow(...wpx(...pw), ...wpx(pw[0] + nw[0] * .42, pw[1] + nw[1] * .42), 'var(--blue)', 3);
    s += S.text(...wpx(pw[0] + nw[0] * .46 + .02, pw[1] + nw[1] * .46 + .03), 'n', { size: 28, cls: 'blue' });
    s += S.circle(...wpx(...pw), 10, 'var(--accent)');
    const lab = `(${pw[0].toFixed(2)}, ${pw[1].toFixed(2)}, 2.00)`;
    s += S.text(wpx(...pw)[0], wpx(...pw)[1] + 48, fmt.minus(lab), { size: 24, cls: 'acc mono', anchor: 'middle' });
    c.q('#frm').innerHTML = s;
  },
});

// ---------- 4 · Keep coordinates, labels and IDs aligned ----------
const rows4 = [
  ['0.41, 0.20, 2.00', 'seat', '1042'],
  ['0.43, 0.22, 2.01', 'seat', '1043'],
  ['NaN, NaN, NaN', 'back', '1044'],
  ['0.12, 0.61, 1.88', 'leg', '1045'],
  ['0.13, 0.63, 1.90', 'leg', '1046'],
  ['0.30, −0.10, 2.20', 'back', '1047'],
];
const Y4 = r => 220 + r * 70;
TALK.slide(4, {
  base: { xr: [0, 1, 2, 3, 4, 5], lr: [0, 1, 2, 3, 4, 5], ir: [0, 1, 2, 3, 4, 5], xo: [1, 1, 1, 1, 1, 1], lo: [1, 1, 1, 1, 1, 1], io: [1, 1, 1, 1, 1, 1], bad: 0 },
  beats: [
    { cue: 'Four point-aligned arrays share row index i. Row 2 has invalid depth.' },
    { cue: 'Planted bug: filter xyz, keep the old labels, truncate to length. Lengths match. What broke?', xr: [0, 1, 1.5, 2, 3, 4], xo: [1, 1, 0, 1, 1, 1], lr: [0, 1, 2, 3, 4, 5], lo: [1, 1, 1, 1, 1, 0], ir: [0, 1, 2, 3, 4, 5], io: [1, 1, 1, 1, 1, 0], bad: 1, dur: 1200 },
    { cue: 'Apply one index selection to every aligned field. Keep the IDs so predictions can return.', xr: [0, 1, 1.5, 2, 3, 4], xo: [1, 1, 0, 1, 1, 1], lr: [0, 1, 1.5, 2, 3, 4], lo: [1, 1, 0, 1, 1, 1], ir: [0, 1, 1.5, 2, 3, 4], io: [1, 1, 0, 1, 1, 1], bad: 0, dur: 1200 },
  ],
  html: () => {
    let cells = '';
    rows4.forEach((r, i) => {
      cells += `<div class="cell q mono" id="i${i}" style="left:90px;width:60px">${i}</div>`;
      cells += `<div class="cell mono${i === 2 ? ' red' : ''}" id="x${i}" style="left:170px;width:400px">${r[0]}</div>`;
      cells += `<div class="cell" id="l${i}" style="left:610px;width:150px">${r[1]}</div>`;
      cells += `<div class="cell mono q" id="d${i}" style="left:790px;width:130px">${r[2]}</div>`;
    });
    return h.at(90, 150, 'i', { cls: 'small dimc' }) + h.at(170, 150, 'xyz (m)', { cls: 'small dimc' }) + h.at(610, 150, 'label', { cls: 'small dimc' }) + h.at(790, 150, 'source id', { cls: 'small dimc' }) +
      `<div class="abs" style="left:80px;top:202px;width:860px;border-top:1px solid var(--rule)"></div>` + cells +
      h.at(1010, 160, `<pre class="code"><span class="c"># planted bug</span>
valid = finite(xyz)
xyz   = xyz[valid]
<span class="bad">label = label[:len(xyz)]</span>
assert len(xyz) == len(label)  <span class="c">✓</span></pre>`, { b: 1, e: 2 }) +
      h.at(1010, 520, 'Shapes agree. Supervision is wrong.', { cls: 'take', w: 520, b: 1, e: 2 }) +
      h.at(1010, 160, `<pre class="code" style="font-size:21px">valid = finite(xyz) &amp; valid_depth
xyz, feat, label, id = select_all(valid)
assert same_length(xyz, feat, label, id)
perm = seeded_permutation(len(xyz))
xyz, feat, label, id = permute_all(perm)
save(frame, units, transform, id, crop_map)</pre>`, { b: 2, cls: 'small', style: 'font-size:22px' }) +
      h.at(1010, 520, 'One index for every aligned field.<br>Keep <b>id</b> to map predictions back.', { cls: 'take', w: 540, b: 2 });
  },
  draw(c) {
    const p = c.p;
    for (let i = 0; i < 6; i++) {
      const set = (id, r, o) => { const el = c.q('#' + id + i); el.style.top = Y4(r) + 'px'; el.style.opacity = o; };
      set('x', p.xr[i], p.xo[i]); set('l', p.lr[i], p.lo[i]); set('d', p.ir[i], p.io[i]); set('i', Math.min(p.xr[i], 9), p.xo[i]);
      // a label is wrong when its row no longer matches the xyz row it sits beside
      const lab = c.q('#l' + i);
      const sitsWith = [0, 1, 2, 3, 4, 5].find(j => Math.abs(p.xr[j] - p.lr[i]) < .01 && p.xo[j] > .5);
      const wrong = p.bad > .5 && p.lo[i] > .5 && sitsWith !== undefined && sitsWith !== i;
      lab.style.color = wrong ? 'var(--red)' : '';
      lab.textContent = rows4[i][1] + (wrong ? '  ✗' : '');
    }
  },
});

// ---------- 5 · Sampling changes which structures survive ----------
const P5 = { l: 170, r: 980, t: 150, b: 720 };
const lx = N => P5.l + (Math.log2(N) - 4) / (12 - 4) * (P5.r - P5.l);
const ly = v => P5.b - v * (P5.b - P5.t);
TALK.slide(5, {
  base: { draw: 0, mk: 0, occ: 0 },
  beats: [
    { cue: 'A thin part holds 1% of the sampling mass. Expect 0.64 points at N = 64. How often do you get none?' },
    { cue: 'Draw the miss probability. At 64 points the part is absent more often than not.', draw: 1, mk: 1, dur: 1600 },
    { cue: 'Read 256 and 1024. Expected counts do not guarantee coverage.', mk: 3 },
    { cue: 'If the sensor never saw the part, no resampling recovers it.', occ: 1 },
  ],
  html: () => {
    let ax = S.path(`M${P5.l} ${P5.t}V${P5.b}H${P5.r}`, 'var(--quiet)', 2);
    for (const N of [16, 64, 256, 1024, 4096]) ax += S.line(lx(N), P5.b, lx(N), P5.b + 8, 'var(--quiet)') + S.text(lx(N), P5.b + 40, fmt.n(N), { size: 24, anchor: 'middle' });
    for (const v of [0, .25, .5, .75, 1]) ax += S.line(P5.l - 8, ly(v), P5.l, ly(v), 'var(--quiet)') + S.line(P5.l, ly(v), P5.r, ly(v), 'var(--faint)', 1) + S.text(P5.l - 16, ly(v) + 8, (v * 100) + '%', { size: 24, anchor: 'end' });
    ax += S.text((P5.l + P5.r) / 2, P5.b + 84, 'points sampled, N (log scale)', { size: 25, anchor: 'middle' });
    ax += S.text(P5.l, P5.t - 30, 'P(no sample on the thin part)', { size: 25, cls: 'ink' });
    return S.open() + ax + `<g id="crv"></g>` + S.close +
      h.ask('Predict', 'A thin part holds <span class="acc">q = 1%</span> of the sampling mass. At N = 64 you expect 0.64 points on it. How often do you get <i>none</i>?', { x: 1060, y: 150, w: 480, e: 1 }) +
      h.at(1060, 170, h.tex(String.raw`P(\text{miss})=(1-q)^N`), { b: 1 }) +
      h.at(1060, 290, h.table([['N', 'expected', 'P(miss)'], ['64', '0.64', '52.56%'], ['256', '2.56', '7.63%'], ['1024', '10.24', '0.0034%']], { num: [0, 1, 2], rowB: [1, 2, 2], hlRows: [0] }), {}) +
      h.at(1060, 590, 'Occluded by the sensor:<br><b>100% at every N.</b>', { cls: 'take', w: 480, b: 3 });
  },
  draw(c) {
    const p = c.p; let s = '';
    if (p.draw > 0) {
      const pts = [];
      for (let e = 4; e <= 4 + 8 * p.draw; e += .02) { const N = 2 ** e; pts.push([lx(N), ly(Math.pow(.99, N))]); }
      s += S.path('M' + pts.map(q => q.join(' ')).join('L'), 'var(--teal)', 4);
    }
    const marks = [[64, .5256], [256, .0763], [1024, .0000339]];
    marks.slice(0, Math.round(p.mk)).forEach(([N, v], i) => {
      s += S.circle(lx(N), ly(v), 9, i === 0 ? 'var(--accent)' : 'var(--ink)');
      s += S.text(lx(N) + 16, ly(v) - 14, ['52.6%', '7.6%', '0.003%'][i], { size: 26, cls: i === 0 ? 'acc' : 'ink' });
    });
    if (p.occ > .01) s += S.line(P5.l, ly(1), P5.r, ly(1), 'var(--red)', 3.5, { dash: '10 8', attr: ` opacity="${p.occ}"` }) + S.text(P5.r - 6, ly(1) + 34, 'part occluded', { size: 24, cls: 'red', anchor: 'end', attr: ` opacity="${p.occ}"` });
    c.q('#crv').innerHTML = s;
  },
});

// ---------- 6 · Split by the unit that must generalize ----------
// Eight objects, four views each. Positions for the three states.
const objCol = ['#79ddd2', '#a7b9ff', '#ef9fca', '#9fd89a', '#ffd6a3', '#c9a7ff', '#8fd3ff', '#ffa8a0'];
const views6 = []; for (let o = 0; o < 8; o++) for (let j = 0; j < 4; j++) views6.push([o, j]);
let s6 = 7; const r6 = () => { s6 = (1103515245 * s6 + 12345) % 2147483648; return s6 / 2147483648; };
const order6 = views6.map((_, i) => i).sort(() => r6() - .5); // a fixed shuffle
const testRand = new Set(order6.slice(0, 8)); // 8 of 32 views go to test at random
const testGroup = new Set(views6.map((v, i) => i).filter(i => views6[i][0] >= 6)); // 2 of 8 objects
function layout6(mode) {
  const xs = [], ys = [];
  if (mode === 0) views6.forEach(([o, j]) => { xs.push(120 + j * 62); ys.push(170 + o * 70); });
  else {
    const test = mode === 1 ? testRand : testGroup; let a = 0, b = 0;
    views6.forEach((v, i) => {
      if (test.has(i)) { xs.push(640 + (b % 2) * 62); ys.push(170 + Math.floor(b / 2) * 70); b++; }
      else { const col = a % 4; xs.push(120 + col * 62); ys.push(170 + Math.floor(a / 4) * 70); a++; }
    });
  }
  return { px: xs, py: ys };
}
TALK.slide(6, {
  base: Object.assign(layout6(0), { leak: 0, grp: 0 }),
  beats: [
    { cue: 'Eight objects, four views each. A view is not an independent example.' },
    { cue: 'Split views at random. Count the test views whose object also trains.', ...layout6(1), leak: 1, dur: 1400 },
    { cue: 'Split by object ID instead. No object appears on both sides.', ...layout6(2), leak: 0, grp: 1, dur: 1400 },
    { cue: 'Choose the group key before looking at any score.' },
  ],
  html: () => S.open() + S.text(120, 130, 'train', { size: 25, cls: 'dim' }) + S.text(640, 130, 'test', { size: 25, cls: 'dim', b: 1 }) +
    S.line(580, 140, 580, 760, 'var(--rule)', 2, { b: 1 }) + `<g id="v6"></g>` + S.close +
    h.at(800, 640, '<span id="leak6"></span>', { cls: 'take', w: 300, b: 1, e: 2 }) +
    h.at(800, 640, 'No leakage.', { cls: 'take', w: 300, b: 2, e: 3 }) +
    h.at(900, 130, h.table([
      ['Data', 'Split unit', 'Audit'],
      ['CAD views', 'object (mesh ID)', 'no mesh overlap'],
      ['Indoor crops', 'room or building', 'no room overlap'],
      ['Driving frames', 'sequence / route', 'adjacent frames'],
      ['Augmented scans', 'parent scan', 'children stay together'],
      ['Preprocessing', 'training manifest', 'fit stats on train only'],
    ], { quiet: [2], style: 'font-size:25px' }), { b: 3 }),
  draw(c) {
    const p = c.p; let s = '';
    const test = c.beat === 1 ? testRand : testGroup;
    if (p.leak > .01) {
      let leaks = new Set();
      views6.forEach(([o], i) => { if (!testRand.has(i)) return; views6.forEach(([o2], k) => { if (o2 === o && !testRand.has(k)) { leaks.add(o); s += S.line(p.px[i] + 22, p.py[i] + 22, p.px[k] + 22, p.py[k] + 22, objCol[o], 1.6, { attr: ` opacity="${.55 * p.leak}"` }); } }); });
      const el = c.q('#leak6'); if (el) el.innerHTML = `<b>${leaks.size} of ${new Set([...testRand].map(i => views6[i][0])).size}</b> test objects also train.`;
    }
    views6.forEach(([o, j], i) => {
      s += S.rect(p.px[i], p.py[i], 44, 44, objCol[o], { rx: 6, op: .9 });
      s += S.text(p.px[i] + 22, p.py[i] + 32, String.fromCharCode(65 + o), { size: 24, anchor: 'middle', fill: '#111' });
    });
    c.q('#v6').innerHTML = s;
  },
});
})();
