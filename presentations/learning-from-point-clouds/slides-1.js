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
  title: 'An Introduction to PointNets', minutes: 0, canvas: true,
  notes: 'Title card. Leave it up while people settle. The chair on the right is a real 3D model of a painted kitchen chair (Painted Wooden Chair 01 by Kuutti Siitonen, Poly Haven, CC0). On the next slide it dissolves into samples of its surface, which then glide into the simplified chair used for the rest of the talk. This lecture follows one lineage: PointNet, PointNet++, then the modern residual recipes (PointMLP, PointNeXt) and what controlled trials say about them. Sensors, frames and voxel pipelines are the companion lecture, Point Clouds: Measurements, Voxels and Surfaces.',
  sources: [],
  html: () => h.at(110, 330, '<div style="font-size:76px;line-height:1.08;font-weight:500;color:var(--ink)">An Introduction<br>to PointNets</div>', { w: 820 }),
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
const SMX = [140, 268, 396, 524, 652], SMY = 470, SMS = 100; // the small row on the left
function drawReps(g, t = 1, z = 0, s2 = 0, includeCloud = true) {
  // t: the split into the lineup; s2: shrink the lineup to a small row on the left; z: zoom into the point copy.
  const L = (a, b, u) => a + (b - a) * u;
  const cx = 760, cy = 470, cs = 820; // copies start at the model's own size and place
  const px = i => L(L(cx, REPX[i], t), SMX[i], s2);
  const py = () => L(L(cy, REPY, t), SMY, s2);
  const ps = () => L(L(cs, REPS, t), SMS, s2);
  const pv = i => C.view({ yaw: REPYAW, ox: px(i), oy: py(), scale: ps() });
  const u = ease1(clamp01(z)), fade = 1 - u;
  const ai = Math.min(1, t * 1.8) * fade; // copies materialize as they fly apart; fade again for the zoom
  if (ai > .01) {
    C.drawSolid(g, pv(0), ai);
    vox6 = vox6 || C.voxels(.06);
    g.globalAlpha = ai;
    C.drawVoxels(g, pv(2), .06, undefined, vox6);
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    const dw = L(L(cs * .32, 260, t), SMS * .92, s2);
    g.drawImage(depthImage(), px(3) - dw / 2, py() - dw * .6, dw, dw);
    g.imageSmoothingEnabled = sm;
    g.globalAlpha = 1;
    const vis = C.visible(camView);
    C.drawPoints(g, pv(4), q => {
      if (!vis[q.i]) return null;
      const m = ((q.p[2] % .05) + .05) % .05;
      return m < .011 ? { c: '#ffd6a3', r: L(1.9, 1.1, s2), a: ai } : null;
    });
  }
  if (!includeCloud) return;
  // The point copy last: it survives the zoom and grows into the working chair.
  const pz = C.view({ yaw: L(REPYAW, .68, u), ox: L(px(1), 760, u), oy: L(py(), 470, u), scale: L(ps(), 820, u) });
  C.drawPoints(g, pz, () => ({ c: '#79ddd2', r: L(L(1.6, .95, s2), 2.5, u), a: Math.min(1, t * 1.8) }));
}
TALK.slide(1, {
  fix: [["The supplied CVPR video is retained as contextual reading; its transcript and timestamps could not be verified, so no exact technical claim is attributed to a video moment. ", ""],
    ['Ask what lies behind the front surface of a chair.', 'Ask what lies behind the front surface of a chair. The split beat shows the one chair become five records at once, all computed live from the same model: the solid six-box mesh; its 3,090 surface samples; voxel occupancy at 6 cm; a real depth image rendered from the audience’s own viewpoint, with dark holes where that view sees nothing; and LiDAR-style rings, the points a front-left camera can see, on horizontal range bands. The projection carries no captions: name each record aloud and ask which sensor or pipeline produces it. Then pull back so the five sit as a small row on the left while the missingness table records what each sensor cannot say; put the table away and zoom into the point set, the representation this lecture lives in.'],
    ['Next we turn a depth pixel into a metric coordinate.', 'Next, the talk’s thesis: one network that reads this raw set directly.']],
  canvas: true,
  base: { rep: 0, sm: 0, pz: 0, n: C.N, part: 0, vis: 0, ox: 760, scale: 820, yaw: .68 },
  beats: [
    { cue: 'Start from the thing itself: a real chair — a continuous surface in space.' },
    { cue: 'Record it, and you must choose how. One object splits into five records: a solid mesh, surface points, occupied cells, a depth image, LiDAR returns. Name each aloud; nothing on screen does.', rep: 1, dur: 1800 },
    { cue: 'Pull back: the five shrink to a row on the left, and the missingness table takes the stage. Different sensors leave different holes — read the missingness column against the row of records.', sm: 1, dur: 1100 },
    { cue: 'Put the table away. This talk lives in the second record — zoom in: 3,090 samples of the surface, in metres, and nothing else.', pz: 1, dur: 1400 },
    { cue: 'Primer moment: sweep the point budget, then let someone take the slider.', demo: { key: 'n', seq: [3090, 48, 480], dur: 3200, round: true } },
    { cue: 'Colour by the generated part ID. It is bookkeeping, not a prediction.', n: C.N, part: 1 },
    { cue: 'Now only one camera looks at the chair. What lies behind the surface it sees?', part: 0, vis: 1, yaw: .2, dur: 1300 },
  ],
  controls: [{ key: 'n', label: 'Points', min: 48, max: 3090, x: 560, y: 820, b: 4, e: 5, fmt: v => fmt.n(Math.round(v)) }],
  html: () =>
    h.at(1110, 640, '<span class="pink">●</span> legs &nbsp; <span class="blue">●</span> seat &nbsp; <span class="teal">●</span> back', { cls: 'small', b: 5, e: 6 }) +
    h.at(1030, 300, '<span class="teal">●</span> seen by this camera<br><span class="dimc">●</span> not observed', { cls: 'small q', b: 6 }) +
    h.at(1030, 640, 'Point clouds have <b>only one perspective</b>.', { cls: 'take', b: 6 }) +
    h.at(790, 190, h.table([
      ['Source', 'What is measured', 'Typical missingness'],
      ['RGB-D', 'pixel + axial depth', 'occlusion, invalid depth'],
      ['LiDAR', 'range along a beam', 'occlusion, sparse far range'],
      ['Mesh sampling', 'chosen surface point', 'sampler-dependent coverage'],
      ['Fused scan', 'registered views', 'registration artefacts'],
    ], { quiet: [1], style: 'font-size:27px' }), { b: 2, e: 3 }),
  draw(c) {
    const p = c.p, g = c.g;
    const t = ease1(clamp01(p.rep));
    if (p.rep < .001) { // before the split: the real chair
      C.model.draw(g, C.view({ ox: 760, oy: 470, scale: 820 }), 1);
      return;
    }
    if (p.pz < .999) { // split into five records, shrink to the small row, then zoom into the point copy
      if (t < .62) C.model.draw(g, C.view({ ox: 760, oy: 470, scale: 820 }), Math.max(0, 1 - t * 1.6));
      drawReps(g, t, p.pz, ease1(clamp01(p.sm)));
      return;
    }
    const v = C.view({ yaw: p.yaw, ox: p.ox, scale: p.scale, oy: 470 });
    const vis = p.vis > 0 ? C.visible(camView) : null;
    const n = Math.round(p.n);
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

// Fig. 1, with the same chair at three levels of labelling. For the scene
// example, sample a floor and two walls around it in the chair's XYZ frame.
const tasks1B = [
  { y: 195, title: 'Object classification', labels: [['chair', 'acc']] },
  { y: 450, title: 'Part segmentation', labels: [['back', 'teal'], ['seat', 'blue'], ['legs', 'pink']] },
  { y: 705, title: 'Semantic scene parsing', labels: [['chair', 'acc'], ['wall', 'q'], ['floor', 'teal']] },
];
function overview1B() {
  const line = 'var(--quiet)';
  const branches = S.line(490, 450, 737, 450, line, 2.5) +
    tasks1B.map(({ y }) =>
      (y === 450 ? S.line(737, y, 843, y, line, 2.5) : S.path(`M737 450 C815 450 765 ${y} 843 ${y}`, line, 2.5)) +
      S.arrow(843, y, 872, y, line, 2.5)
    ).join('');
  return h.at(0, 0,
    S.open() + branches + S.close +
    h.at(60, 694, `<div class="semi">${fmt.n(C.N)} × 3 tensor</div><div class="small q">rows in any order</div>`, { w: 420, align: 'center' }) +
    h.at(465, 370, 'PointNet', { cls: 'acc semi', w: 298, align: 'center', style: 'font-size:54px;letter-spacing:-.03em' }) +
    h.at(465, 465, 'one shared encoder', { cls: 'small q', w: 298, align: 'center' }) +
    tasks1B.map(({ y, title, labels }) =>
      h.at(1144, y - 46, `<div>${title}</div><div style="font-size:28px;margin-top:7px">` +
        labels.map(([word, color]) => `<span class="${color}">${word}</span>`).join('&ensp;<span class="dimc">·</span>&ensp;') +
        '</div>', { w: 436, style: 'font-size:34px;letter-spacing:-.015em' })
    ).join(''), { id: 'pointnet-overview', w: 1600 });
}

// The chair always faces the same octant. Dim its rear-facing samples.
const rear1B = q => q.n[1] > 0 || q.n[2] < 0 || q.n[0] < 0;
function drawOutputs1B(g, alpha) {
  const [object, parts, scene] = tasks1B;
  const view = (y, scale) => C.view({ yaw: REPYAW, ox: 1004, oy: y, scale });
  const chair = (v, r, byPart = false) => C.drawPoints(g, v, q => ({
    c: byPart ? C.partColor[q.part] : '#ffc581', r, a: alpha * (rear1B(q) ? .4 : 1)
  }));
  chair(view(object.y, 200), 1.44);
  chair(view(parts.y, 200), 1.44, true);
  const room = view(scene.y, 133);
  room.c = [.24, .24, .55];
  const dot = (p, color, opacity) => {
    const [u, v] = C.proj(p, room);
    g.globalAlpha = alpha * opacity;
    g.fillStyle = color;
    g.beginPath(); g.arc(u, v, 1.12, 0, 2 * Math.PI); g.fill();
  };
  const lo = -.28, hi = .76, step = (hi - lo) / 36;
  for (let i = 0; i <= 36; i++) for (let j = 0; j <= 36; j++) {
    const x = lo + i * step, z = j * step;
    dot([x, lo + z, 0], '#79ddd2', .78);
    dot([x, hi, z], '#b8c1c6', .55);
    dot([lo, x, z], '#b8c1c6', .32);
  }
  chair(room, 1.18);
}

TALK.add({
  title: 'One network for the raw set', minutes: 3, canvas: true,
  base: { zoom: 0, sh: 0, dg: 0 },
  beats: [
    { cue: 'Pick the lineup back up: which of these should a network take as input? For years the honest answer was: whichever fits a network we already had — voxels for 3D convolution, images for 2D.', dur: 1200 },
    { cue: 'The raw set resists. A point cloud is a tensor of rows — x, y, z in metres — in whatever order the sensor or the file produced. The ringed point is the yellow row.', zoom: 1, dur: 1350 },
    { cue: 'Shuffle the rows. The tensor changes completely; the chair does not move. 3,090 rows have 3,090! orderings, and every one is the same chair.', sh: 1, dur: 1400 },
    { cue: 'The 2017 promise, PointNet: skip the conversion. Feed the scattered, unordered set directly, end-to-end, and let one backbone serve many tasks. Module 1 builds the symmetry that makes it possible; modules 2 and 3 add neighbourhoods and modern recipes; module 4 measures what the promise bought; module 5 brings it to 2024.', dg: 1, dur: 850 },
  ],
  notes: 'This sequence states the talk’s thesis before any math, in the 2017 PointNet talk’s own terms: end-to-end learning for scattered, unordered point data, one unified framework for many tasks. Beat 1 carries the five-mode lineup forward with its motive exposed: the voxel grid and the depth image are not neutral choices — they exist because 3D and 2D convolution already existed — and the companion lecture (Point Clouds: Measurements, Voxels and Surfaces) prices the conversion: quantization bounds, a 687.5 MiB dense bill, mostly-empty cells. Beats 2–3: the raw set as a tensor; the ring and the yellow row are the same point, so the room can watch identity survive the shuffle while the tensor is rewritten. With 3,090 rows there are 3,090! orderings — beyond astronomical — and a usable network must answer identically on all of them; that is exactly the property module 1 proves for shared-MLP-plus-max. Beat 4 adapts Figure 1 of Qi et al. (CVPR 2017). Follow the same seat point through the three tasks. The object is a chair, the point belongs to the seat, and in a room it belongs to the chair. Scene parsing takes the whole room as input. The floor and walls are synthetic, and the colours show example labels. Each task uses the PointNet design with its own training and output head. Keep the promise honest and say so: order symmetry is not pose robustness (module 4 measures that directly), and the unified framework of 2017 still groups and samples by hand in its descendants. The talk exists to test this slide, not to preach it.',
  sources: [['Qi, Su, Mo & Guibas, PointNet: Deep Learning on Point Sets for 3D Classification and Segmentation, CVPR 2017', 'https://arxiv.org/abs/1612.00593']],
  html: () =>
    // beat 1: the lineup again, tagged by what each mode was made to fit
    h.at(0, 0, [['solid mesh', ''], ['point cloud', '<span class="acc" style="font-size:34px;font-weight:600">?</span>'], ['voxel grid', 'made to fit 3D convolution'], ['depth image', 'made to fit 2D convolution'], ['LiDAR rings', 'often projected to 2D']].map(([lab, tag], i) =>
      h.at(REPX[i] - 150, 680, `<div class="ink">${lab}</div><div class="tiny teal" style="margin-top:2px">${tag}</div>`, { cls: 'small', w: 300, align: 'center' })).join(''), { id: 'lineup-labels', w: 1600 }) +
    overview1B(),
  draw(c) {
    const p = c.p, g = c.g;
    // Clear the label area before bringing in the annotations.
    const t = clamp01(p.dg / .65), show = clamp01((p.dg - .5) * 2);
    const diagram = c.q('#pointnet-overview');
    diagram.style.opacity = show;
    diagram.setAttribute('aria-hidden', String(!show));
    // Fade the other four views as one layer, leaving the cloud at full opacity.
    const z = clamp01(p.zoom), surround = clamp01(1 - 4 * z);
    const labels = c.q('#lineup-labels');
    labels.style.opacity = surround;
    labels.setAttribute('aria-hidden', String(!surround));
    if (surround) {
      drawReps(g, 1, 0, 0, false);
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1 - surround;
      g.fillRect(0, 0, c.W, c.H);
      g.restore();
    }

    // Track the second chair from the lineup through the tensor to the tasks.
    const input = C.view({
      ox: REPX[1] + (400 - REPX[1]) * z - 130 * t,
      oy: REPY + (480 - REPY) * z - 76 * t,
      scale: REPS + (540 - REPS) * z - 20 * t,
      yaw: REPYAW + (.68 - REPYAW) * z * (1 - t)
    });
    const reveal = clamp01((z - .78) / .22) * clamp01(1 - 4 * t);
    C.drawPoints(g, input, q => ({
      c: '#79ddd2', r: 1.6 + .6 * z + .24 * t, a: 1 - t * (rear1B(q) ? .42 : 0)
    }));
    if (show) drawOutputs1B(g, show);
    if (reveal) {
      g.save();
      g.globalAlpha = reveal;
      const [x, y] = C.proj(C.pts[0].p, input);
      g.fillStyle = g.strokeStyle = '#ffd54a';
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(x, y, 4, 0, 2 * Math.PI); g.fill();
      g.beginPath(); g.arc(x, y, 9, 0, 2 * Math.PI); g.stroke();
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
      g.restore();
    }
  },
});

})();
