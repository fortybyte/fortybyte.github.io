'use strict';
// Module 2 · Voxel computation and the VoxelNet path
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;

// ---------- 7 · Exercise: floor is not integer truncation ----------
const NL = { x0: 160, x1: 1060, y: 330 }; // number line from −0.3 to 0.3 m
const nx = x => NL.x0 + (x + .3) / .6 * (NL.x1 - NL.x0);
const pts7 = [-.12, -.01, 0, .19, .2];
const occ7 = {};
TALK.slide(7, {
  lead: { label: "Module 2 · Voxels", head: "Points are scattered. Convolutions need a grid.", sub: "So put every point in a cell. That first step, <b>which cell does this point fall in?</b>, is easy to get wrong.", cue: "Before the exercise, give the motivation: points sit anywhere, but convolution needs a regular lattice. Voxelizing means assigning each point to a cell, and that is where we start." },
  canvas: true,
  fix: [['two in the voxel lab and one to reveal. Sweep cells/metre from 5 to 40; compare occupied and dense counts while the chair remains fixed.', 'two on the chair voxel slider and one to reveal. Sweep cells/metre from 5 to 40; compare occupied cells with the dense 1 m³ grid while the chair stays fixed.']],
  base: { cpm: 5, lab: 0 },
  beats: [
    { cue: 'Cells are half-open: [0.1v, 0.1(v+1)). Which cell holds each point?' },
    { cue: 'Divide by the width first.' },
    { cue: 'Floor sends −1.2 to −2. Truncation sends it to −1: wrong cell.' },
    { cue: 'Now in 3D, and then move the origin. Compute before the reveal.' },
    { cue: 'Reveal. Shifting the origin makes the array index nonnegative.' },
    { cue: 'Same rule on the chair. Sweep 5 to 40 cells per metre; compare occupied with dense.', lab: 1, demo: { key: 'cpm', seq: [5, 16, 40, 16], dur: 3600, round: true } },
  ],
  controls: [{ key: 'cpm', label: 'cells per metre', min: 5, max: 40, x: 980, y: 780, b: 5, fmt: v => String(Math.round(v)) }],
  html: () => {
    let s = S.open() + S.line(NL.x0 - 20, NL.y, NL.x1 + 20, NL.y, 'var(--quiet)', 2);
    for (let k = -3; k <= 3; k++) { const x = nx(k / 10); s += S.line(x, NL.y - 14, x, NL.y + 14, 'var(--quiet)', 2) + S.text(x, NL.y + 46, fmt.minus((k / 10).toFixed(1)), { size: 24, anchor: 'middle' }); }
    for (let v = -3; v <= 2; v++) s += S.text(nx(v / 10 + .05), NL.y - 70, 'v = ' + fmt.minus(v), { size: 24, anchor: 'middle', cls: v < 0 ? 'acc' : 'teal', b: 2 });
    s += S.text(NL.x1 + 30, NL.y + 46, 'x (m)', { size: 24 });
    pts7.forEach(x => { s += S.circle(nx(x), NL.y, 9, 'var(--ink)'); });
    s += S.close;
    const fl = pts7.map(x => Math.floor(Math.round(x * 1000) / 100)), tr = pts7.map(x => Math.trunc(Math.round(x * 1000) / 100));
    const row = (lab, vals, cls = '', b) => `<tr${h.rv(b)}><td class="q">${lab}</td>${vals.map((v, i) => `<td class="num ${typeof cls === 'function' ? cls(i) : cls}">${fmt.minus(v)}</td>`).join('')}</tr>`;
    const tbl = `<table class="t" style="font-size:30px"><tr><th></th>${pts7.map(() => '<th class="num"></th>').join('')}</tr>
      ${row('x (m)', pts7.map(x => x.toFixed(2)))}
      ${row('x / 0.1', pts7.map(x => (x * 10).toFixed(1)), 'q', 1)}
      ${row('floor', fl, 'acc', 2)}
      ${row('truncate', tr, i => tr[i] !== fl[i] ? 'red' : 'q', 2)}</table>`;
    return `<div data-e="5">` + s +
      h.at(120, 450, tbl) +
      h.ask('Exercise · 8 min', 'p = (−0.12, 0.07, 0.43) m, s = 0.1 m.<br>Find v at o = (0, 0, 0), then at o = (−0.2, 0, 0).', { x: 1130, y: 420, w: 430, b: 3 }) +
      h.at(1130, 640, h.tex(String.raw`\mathbf v=\Big\lfloor\frac{\mathbf p-\mathbf o}{s}\Big\rfloor`, { cls: 'sm' }), { b: 3 }) +
      h.at(1130, 760, '(−2, 0, 4) then <b>(0, 0, 4)</b>', { cls: 'take', b: 4 }) + `</div>` +
      h.at(980, 300, '<div class="small q">occupied cells</div><div class="huge" id="occ7"></div><div class="small q" style="margin-top:22px">dense cells, 1 m³ grid</div><div class="huge q" id="den7"></div>', { b: 5 }) +
      h.at(980, 650, 'Occupancy is sampled surface,<br>not solid volume.', { cls: 'take small', b: 5 });
  },
  draw(c) {
    if (c.p.lab < .5) return;
    const k = Math.round(c.p.cpm), s = 1 / k;
    if (!occ7[k]) occ7[k] = C.voxels(s);
    C.drawVoxels(c.g, C.view({ ox: 520, oy: 470, scale: 820, yaw: .68, pitch: .32 }), s, undefined, occ7[k]);
    c.q('#occ7').textContent = fmt.n(occ7[k].length);
    c.q('#den7').textContent = fmt.n(k ** 3);
  },
});

// ---------- 8 · Scatter, reduce, then gather ----------
const f8 = [2, 4, 10, 8], inv8 = [0, 0, 1, 1];
const ry = [230, 350, 470, 590], vy = [290, 530];
const vc = ['var(--teal)', 'var(--blue)'];
TALK.slide(8, {
  base: { sc: 0, gt: 0 },
  beats: [
    { cue: 'Four point features. The voxelizer has already returned inverse = [0,0,1,1].' },
    { cue: 'Scatter: each row adds into its voxel. Keep a count.', sc: 1, dur: 1300 },
    { cue: 'Reduce with the mean: 3 and 9.' },
    { cue: 'Gather with the same inverse map. Can we recover 2 and 4?', gt: 1, dur: 1300 },
    { cue: 'Backward: gradients (6, 2) on the means split evenly across their rows.' },
  ],
  html: () => S.open() +
    S.text(150, 150, 'point features f', { size: 24, anchor: 'middle' }) +
    S.text(310, 150, 'inverse', { size: 24, anchor: 'middle' }) +
    S.text(720, 150, 'voxels', { size: 24, anchor: 'middle', b: 1 }) +
    S.text(1340, 150, 'gathered to points', { size: 24, anchor: 'middle', b: 3 }) +
    f8.map((v, i) => S.circle(150, ry[i], 34, 'none', { stroke: vc[inv8[i]], sw: 3 }) + S.text(150, ry[i] + 11, v, { size: 32, anchor: 'middle', cls: 'ink' }) + S.text(310, ry[i] + 10, inv8[i], { size: 30, anchor: 'middle', cls: 'mono', fill: vc[inv8[i]] })).join('') +
    vy.map((y, j) => S.rect(560, y - 90, 320, 180, 'none', { stroke: vc[j], sw: 2.5, rx: 10, b: 1 }) +
      S.text(580, y - 56, 'voxel ' + j, { size: 23, fill: vc[j], b: 1 }) +
      S.text(720, y + 6, j ? 'sum 18 · count 2' : 'sum 6 · count 2', { size: 28, anchor: 'middle', cls: 'ink', b: 1 }) +
      S.text(720, y + 60, j ? 'g = 9' : 'g = 3', { size: 34, anchor: 'middle', cls: 'acc', b: 2 })).join('') +
    `<g id="mv8"></g>` +
    f8.map((v, i) => S.circle(1340, ry[i], 34, 'none', { stroke: vc[inv8[i]], sw: 3, b: 3 }) + S.text(1340, ry[i] + 11, inv8[i] ? 9 : 3, { size: 32, anchor: 'middle', cls: 'ink', b: 3 })).join('') +
    // gradients
    S.text(940, vy[0] + 60, '∂L/∂g = 6', { size: 27, cls: 'red', b: 4 }) + S.text(940, vy[1] + 60, '∂L/∂g = 2', { size: 27, cls: 'red', b: 4 }) +
    f8.map((v, i) => S.text(40, ry[i] + 10, inv8[i] ? '1' : '3', { size: 30, cls: 'red', anchor: 'middle', b: 4 })).join('') +
    S.text(40, 108, '∂L/∂f', { size: 24, cls: 'red', anchor: 'middle', b: 4 }) +
    S.close +
    h.at(1000, 700, 'Gather copies the mean back.<br><b>2 and 4 cannot be recovered from 3.</b>', { cls: 'take', w: 580, b: 3, e: 4 }) +
    h.at(980, 700, 'Mean reduction sends ∂L/∂g / count<br>to every row: (3, 3, 1, 1).', { cls: 'take', w: 600, b: 4 }),
  draw(c) {
    const p = c.p; let s = '';
    // tokens travelling from the point column into the voxels, then out to the gathered column
    if (p.sc > 0 && p.sc < 1) f8.forEach((v, i) => { const t = p.sc, x = 190 + (600 - 190) * t, y = ry[i] + (vy[inv8[i]] - 40 + (i % 2) * 20 - ry[i]) * t; s += S.circle(x, y, 16, vc[inv8[i]], { op: .8 }) + S.text(x, y + 8, v, { size: 22, anchor: 'middle', fill: '#111' }); });
    if (p.gt > 0 && p.gt < 1) f8.forEach((v, i) => { const t = p.gt, x = 880 + (1300 - 880) * t, y = vy[inv8[i]] + (ry[i] - vy[inv8[i]]) * t; s += S.circle(x, y, 16, 'var(--accent)', { op: .9 }) + S.text(x, y + 8, inv8[i] ? 9 : 3, { size: 22, anchor: 'middle', fill: '#111' }); });
    c.q('#mv8').innerHTML = s;
  },
});

// ---------- 9 · Quantization bounds and the memory bill ----------
const iso = (x, y, z, o = [200, 600], k = 300) => [o[0] + x * k + y * k * .45, o[1] - z * k - y * k * .32];
const mem = [['0.10 m', '100³ = 1,000,000 cells', 122.07], ['0.05 m', '200³ = 8,000,000 cells', 976.56], ['sparse', '20,000 active cells', 2.44]];
TALK.slide(9, {
  fix: [["Next we distinguish sparse storage from the actual convolution rule.", "Next we trace a real voxel detector, VoxelNet, and watch it pay this memory bill."]],
  base: {},
  beats: [
    { cue: 'Replace a point by its cell centre. The worst case is a corner.' },
    { cue: 'The bound is geometric. Close points can still split; two surfaces can share a cell.' },
    { cue: 'The memory bill: a 10 m cube, 32 float32 channels, at 0.10 m.' },
    { cue: 'Halve the width: eight times the cells.' },
    { cue: 'Store only active cells, then add the coordinate maps.' },
  ],
  html: () => {
    const e = (a, b, col = 'var(--rule)', w = 2) => S.line(...iso(...a), ...iso(...b), col, w);
    let cube = '';
    const V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => cube += e(V[a], V[b], 'var(--quiet)', 2));
    const c0 = iso(.5, .5, .5), pc = iso(1, 0, 1);
    cube += S.circle(...c0, 9, 'var(--teal)') + S.text(c0[0] - 18, c0[1] + 8, 'centre', { size: 23, cls: 'teal', anchor: 'end' });
    cube += S.circle(...pc, 9, 'var(--accent)') + S.line(...c0, ...pc, 'var(--accent)', 3, { dash: '8 6' });
    cube += S.text(pc[0] + 16, pc[1] - 10, 'point at a corner', { size: 23, cls: 'acc' });
    cube += S.text(...iso(.5, 0, -.12), 's', { size: 26, anchor: 'middle' });
    return S.open() + `<g data-e="1">` + cube + `</g>` +
      // boundary failure illustration
      S.g(S.rect(120, 230, 260, 260, 'none', { stroke: 'var(--quiet)' }) + S.rect(380, 230, 260, 260, 'none', { stroke: 'var(--quiet)' }) +
        S.circle(372, 360, 9, 'var(--accent)') + S.circle(388, 360, 9, 'var(--accent)') + S.text(380, 540, '1 mm apart, different cells', { size: 23, anchor: 'middle', cls: 'acc' }) +
        S.path('M410 270 Q 520 300 630 280', 'var(--teal)', 4) + S.path('M410 460 Q 520 430 630 450', 'var(--pink)', 4) +
        S.text(510, 620, 'seat top and underside share a cell', { size: 23, anchor: 'middle' }), { b: 1, e: 2 }) +
      S.close +
      h.at(820, 200, h.tex(String.raw`\lVert\mathbf p-\mathbf c\rVert\le\tfrac12\sqrt{s_x^2+s_y^2+s_z^2}=\tfrac{\sqrt3}{2}s`, { cls: 'sm' }), { e: 2 }) +
      h.at(820, 320, 's = 0.1 m → at most <b>0.0866 m</b>', { cls: 'take', e: 1 }) +
      h.at(820, 320, 'A displacement bound is not<br>a classification-error bound.', { cls: 'take', b: 1, e: 2 }) +
      h.at(100, 120, h.tex(String.raw`\text{bytes}=\text{cells}\times C\times 4`, { cls: 'sm' }), { b: 2 }) +
      `<div id="bars9"${h.rv(2)}>` + mem.map(([w, n, mib], i) => h.at(100, 250 + i * 170, `<div class="small q">${w} · ${n}</div><div style="margin-top:10px;height:46px;width:${Math.max(4, mib / 976.56 * 1150)}px;background:${i === 2 ? 'var(--teal)' : i ? 'var(--accent)' : 'var(--ink)'}"></div><div class="${i === 1 ? 'acc' : 'ink'}" style="margin-top:8px">${fmt.n(mib, 2)} MiB${i === 2 ? ' features + 0.31 MiB int32 coordinates' : ''}</div>`, { b: 2 + i })).join('') + `</div>` +
      h.at(1290, 395, '× 8', { cls: 'huge acc', b: 3 }) +
      h.at(820, 760, 'Feature storage only: activations, gradients<br>and optimizer state come on top.', { cls: 'small q', b: 4 });
  },
});

// ---------- 11 · VoxelNet: trace one occupied voxel ----------
// Matrix of five valid points; widths tween with the channel count.
const MX = 250, MY = 210, RH = 52;
TALK.slide(11, {
  base: { C: 7, pool: 0, cat: 0 },
  beats: [
    { cue: 'One occupied voxel with five valid points. Seven numbers each; thirty padded slots are masked.' },
    { cue: 'A shared FC lifts every row from 7 to 16 channels.', C: 16, dur: 1100 },
    { cue: 'Predict: what is pooled, and what is concatenated? Then max over the five rows.', pool: 1 },
    { cue: 'Repeat the max for every point and concatenate: 5 × 32.', cat: 1, C: 32, dur: 1100 },
    { cue: 'VFE-2 repeats the pattern to 128; a final FC and max give one vector per voxel.' },
  ],
  html: () => S.open() + `<g id="m11"></g>` + S.close +
    h.at(MX, 130, '<span class="q small">x y z r · x−x̄ y−ȳ z−z̄</span>', { e: 1 }) +
    h.at(MX, 130, '<span class="q small" id="w11"></span>', { b: 1 }) +
    h.at(1060, 200, h.table([['Stage', 'Shape (K voxels, ≤ 35 points each)'], ['input + offsets', 'K × 35 × 7'], ['VFE-1(7, 32)', 'K × 35 × 32'], ['VFE-2(32, 128)', 'K × 35 × 128'], ['FC + max', 'K × 128'], ['scatter to grid', '128 × 10 × 400 × 352']], { quiet: [1], style: 'font-size:26px' }), { b: 4 }) +
    h.at(1060, 720, 'Padding to 35 never changes<br>the valid-point maximum.', { cls: 'take small', b: 4 }),
  draw(c) {
    const p = c.p, cw = Math.min(46, 700 / p.C), Ci = Math.round(p.C);
    let s = '';
    const half = p.cat > .5 ? 16 : Ci;
    for (let r = 0; r < 5; r++) for (let j = 0; j < Math.round(p.C); j++) {
      const isMax = p.cat > .5 && j >= 16;
      const v = .35 + .6 * Math.abs(Math.sin((r + 1) * (j + 3) * .77));
      s += S.rect(MX + j * cw, MY + r * RH, cw - 3, RH - 6, isMax ? 'var(--accent)' : 'var(--teal)', { op: isMax ? .85 : v * .9 });
    }
    s += S.text(MX - 18, MY + 2.5 * RH, '5 points', { size: 23, anchor: 'end' });
    for (let r = 5; r < 8; r++) s += S.rect(MX, MY + r * RH, Math.round(p.C) * cw - 3, RH - 6, 'none', { stroke: 'var(--faint)', dash: '6 6' });
    s += S.text(MX - 18, MY + 6.6 * RH, 'padded ×30', { size: 23, anchor: 'end', cls: 'dim' });
    if (p.pool > .01) {
      const y = MY + 8.6 * RH;
      for (let j = 0; j < 16; j++) s += S.rect(MX + j * cw, y, cw - 3, RH - 6, 'var(--accent)', { op: p.pool * .85 });
      s += S.text(MX - 18, y + 34, 'max', { size: 25, anchor: 'end', cls: 'acc', attr: ` opacity="${p.pool}"` });
      s += S.text(MX + 16 * cw + 20, y + 34, 'one 16-vector, ignoring masked slots', { size: 23, cls: 'acc', attr: ` opacity="${p.pool}"` });
    }
    c.q('#m11').innerHTML = s;
    const w = c.q('#w11'); if (w) w.textContent = p.cat > .5 ? '16 pointwise  |  16 repeated max  →  32 channels' : `${Ci} channels per point`;
  },
});

// ---------- 12 · VoxelNet: height becomes BEV channels ----------
const D12 = [10, 5, 3, 2];
TALK.slide(12, {
  fix: [["We verified the architecture from the primary paper; no author-maintained original VoxelNet repository was verified, so no third-party port is presented as official. ", ""], ["We next remove the grid and ask how a network can consume an unordered point array directly.", "That dense volume, mostly empty cells, motivates the next slide: store and compute only the active sites."]],
  base: { k: 0 },
  beats: [
    { cue: 'The dense volume: 128 channels, 10 height cells, 400 × 352 in bird’s-eye view.' },
    { cue: 'Kernel 3, stride 2, padding 1 on height: (10 + 2 − 3) / 2 + 1 = 5.', k: 1 },
    { cue: 'Strides 1 then 2: 3, then 2.', k: 3 },
    { cue: 'Fold the two height cells into channels. A reshape, not a learned projection.', k: 4 },
    { cue: 'Region proposal network (RPN): two anchors, fixed template boxes, per BEV cell: 2 scores and 14 box offsets. Detection outputs, not point labels.', k: 5 },
  ],
  html: () => {
    let s = S.open();
    const labs = ['128 × 10 × 400 × 352', '64 × 5', '64 × 3', '64 × 2'];
    D12.forEach((d, i) => {
      const x = 120 + i * 250, base = 560;
      let g = '';
      for (let l = 0; l < d; l++) g += S.path(`M${x} ${base - l * 30} l120 0 l60 -40 l-120 0 Z`, 'var(--ground)', 1.5, { fill: i ? 'var(--teal)' : 'var(--blue)', op: .85 });
      g += S.text(x + 90, base + 60, labs[i], { size: 24, anchor: 'middle', cls: 'ink' });
      g += S.text(x + 90, base + 92, 'D = ' + d, { size: 24, anchor: 'middle' });
      s += S.g(g, { b: i === 0 ? 0 : i === 1 ? 1 : 2 });
      if (i) s += S.arrow(x - 70, 470, x - 20, 470, 'var(--quiet)', 2.5, { b: i === 1 ? 1 : 2 });
    });
    // folded BEV map
    s += S.g(S.arrow(1090, 470, 1140, 470, 'var(--accent)', 2.5) + S.path('M1170 560 l160 0 l80 -60 l-160 0 Z', 'var(--ground)', 1.5, { fill: 'var(--accent)' }) +
      S.text(1290, 620, '128 × 400 × 352', { size: 24, anchor: 'middle', cls: 'acc' }) + S.text(1290, 652, 'BEV map', { size: 24, anchor: 'middle' }), { b: 3 });
    s += S.close;
    return s +
      h.at(120, 110, h.tex(String.raw`D_{\text{out}}=\Big\lfloor\frac{D+2p-k}{\text{stride}}\Big\rfloor+1`, { cls: 'sm' }), { b: 1 }) +
      h.at(1000, 110, '<span class="small q">strides 2, 1, 2 · padding 1, 0, 1</span>', { b: 2 }) +
      h.at(120, 760, 'Region proposal network: 2 anchor boxes per cell → <b>2</b> objectness scores, <b>14</b> box offsets', { cls: 'take', w: 1300, b: 4 }) +
      h.at(120, 820, 'Dense input alone: 128 × 10 × 400 × 352 × 4 B = 687.5 MiB', { cls: 'small q', b: 4 });
  },
});

// ---------- 10 · Sparse kernels need an activity rule ----------
const cells10 = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
const cx10 = v => 360 + (v + 3) * 110;
const rows10 = [
  ['input', [0, 2], 0],
  ['sparse conv', [-1, 0, 1, 2, 3], 1],
  ['submanifold', [0, 2], 2],
  ['two submanifold layers', [0, 2], 3],
];
TALK.slide(10, {
  fix: [["Original VoxelNet predates today's common sparse backbones; its learned sparse voxel list is subsequently densified.", "Original VoxelNet predates today's common sparse backbones; its learned sparse voxel list is subsequently densified, which is why its dense input alone costs 687.5 MiB. Sparse kernels remove that cost but keep the grid. The companion lecture, PointNet and its descendants, drops the grid and reads the points directly. Here we instead return to the scans themselves: real captures are partial, and each sits in its own frame."]],
  base: { pos: -3, sweep: 0 },
  beats: [
    { cue: 'VoxelNet’s dense input was 687.5 MiB, mostly empty cells. Keep only the active sites: here two, at 0 and 2. Kernel offsets −1, 0, +1, stride 1.', sweep: 1, demo: { key: 'pos', seq: [-3, 5], dur: 2800 } },
    { cue: 'Ordinary sparse convolution: an output is active wherever the stencil touches an active input.' },
    { cue: 'Submanifold: evaluate only where an input is already active.' },
    { cue: 'Stack two. Does site 0 ever hear from site 2?', sweep: 0 },
  ],
  html: () => S.open() + rows10.map(([lab, act, b], r) => {
    const y = 190 + r * 150;
    return S.g(S.text(320, y + 50, lab, { size: 26, anchor: 'end', cls: r ? 'ink' : '' }) +
      cells10.map(v => S.rect(cx10(v) - 48, y, 96, 80, act.includes(v) ? (r === 0 ? 'var(--ink)' : r === 1 ? 'var(--accent)' : 'var(--teal)') : 'none', { stroke: 'var(--rule)', rx: 6, op: act.includes(v) ? .9 : 1 })).join('') +
      (r === 1 ? S.text(cx10(1), y + 52, 'both', { size: 22, anchor: 'middle', fill: '#111' }) : ''), { b }) + (r === 0 ? cells10.map(v => S.text(cx10(v), y - 16, fmt.minus(v), { size: 23, anchor: 'middle' })).join('') : '');
  }).join('') + `<g id="st10"></g>` + S.close +
    h.at(1400, 340, 'activity<br>grows', { cls: 'small acc', b: 1 }) +
    h.at(1400, 490, 'activity<br>preserved', { cls: 'small teal', b: 2 }) +
    h.at(360, 800, 'Repeating this operation cannot bridge the gap; a strided layer can.', { cls: 'take', w: 1100, b: 3 }),
  draw(c) {
    const p = c.p; let s = '';
    if (p.sweep > .01 && c.beat === 0) {
      const x = cx10(p.pos);
      s += S.rect(x - 160, 180, 320, 100, 'none', { stroke: 'var(--accent)', sw: 3, rx: 8, op: p.sweep });
      s += S.text(x, 312, 'stencil', { size: 22, anchor: 'middle', cls: 'acc', attr: ` opacity="${p.sweep}"` });
    }
    c.q('#st10').innerHTML = s;
  },
});
})();
