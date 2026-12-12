'use strict';
// Module 4 · Reproduction, controlled trials and evaluation, then References.
(() => {
const { h, svg: S, fmt } = TALK;
const RD = window.LAB_RUN_DATA, TR = window.LAB_TRANSFER;
const pct = v => (100 * v).toFixed(2) + '%';

// ---------- 31 · Two protocols: reproduction and a learner baseline ----------
const lr31 = e => 1e-5 + (1e-3 - 1e-5) * (1 + Math.cos(Math.PI * e / 100)) / 2;
const P31 = { x0: 150, x1: 760, y0: 820, y1: 600 };
const px31 = e => P31.x0 + e / 100 * (P31.x1 - P31.x0), py31 = v => P31.y0 - v / 1e-3 * (P31.y0 - P31.y1);
TALK.slide(20, {
  fix: [["L1", "B1"]],
  base: { ce: 0 },
  beats: [
    { cue: 'Two different promises. A reproduction pins everything historical; B1 is an instructor-proposed baseline, not a claimed reproduction of 2017.' },
    { cue: 'B1, row by row: one shared validation manifest, 1024 points resampled per epoch, normalize the full cloud first, no voting.' },
    { cue: 'The schedule as a formula: cosine from 0.001 to 1e−5 over 100 epochs, updated once per epoch.', ce: 100, dur: 1800 },
    { cue: 'A reproduction example: the verified PointMLP ModelNet40 recipe. Its test-based checkpoint selection must be disclosed.' },
  ],
  html: () =>
    h.at(110, 150, `<div class="lbl acc" style="font-size:22px;letter-spacing:.06em;text-transform:uppercase">Reproduction</div>
      <div style="font-size:31px;line-height:1.55;margin-top:10px">pin source revision · data hashes<br>historical recipe · evaluation script<br>original trial count, every seed<br><span class="q">explain each score gap</span></div>`, { w: 640, e: 1 }) +
    h.at(860, 150, `<div class="lbl teal" style="font-size:22px;letter-spacing:.06em;text-transform:uppercase">Learner baseline B1</div>
      <div style="font-size:31px;line-height:1.55;margin-top:10px">official PointNet++ SSG architecture<br>one fixed, declared protocol<br>proposed, <span class="acc">not executed</span><br><span class="q">not a 2017 reproduction</span></div>`, { w: 640, e: 1 }) +
    h.at(110, 110, h.table([
      ['Setting', 'B1 value', 'Protocol detail'],
      ['Data', 'Official 9843 train / 2468 test', 'Stratified 10% of train → validation'],
      ['Input / batch', '1024 xyz; batch 32', 'Normalize full cloud before subsampling'],
      ['Optimizer', 'Adam lr = 0.001; wd = 0', 'β = (0.9, 0.999), ε = 1e−8'],
      ['Schedule', '100 epochs; cosine to 1e−5', 'No warmup; update once per epoch'],
      ['Loss', 'Cross-entropy; no smoothing', 'SSG head dropout 0.5; BN'],
      ['Trials', 'Seeds 0, 1, 2; best validation OA', 'Tie: lower val loss, then earlier epoch'],
    ], { style: 'font-size:24px', quiet: [2] }), { b: 1 }) +
    S.open() + S.g(
      S.line(P31.x0, P31.y0, P31.x1 + 10, P31.y0, 'var(--quiet)', 2) + S.line(P31.x0, P31.y0, P31.x0, P31.y1 - 20, 'var(--quiet)', 2) +
      S.text(P31.x0 - 12, P31.y1 + 8, '0.001', { size: 21, anchor: 'end' }) + S.text(P31.x0 - 12, P31.y0 + 6, '1e−5', { size: 21, anchor: 'end' }) +
      S.text(P31.x1, P31.y0 + 34, 'epoch 100', { size: 21, anchor: 'middle' }) + S.text(P31.x0, P31.y0 + 34, '0', { size: 21, anchor: 'middle' }) +
      S.g('', { id: 'c31' }), { b: 2 }) + S.close +
    h.at(830, 620, h.tex(String.raw`\mathrm{lr}(e)=10^{-5}+\big(10^{-3}-10^{-5}\big)\,\tfrac{1+\cos(\pi e/100)}{2}`, { cls: 'sm' }), { b: 2, e: 3 }) +
    h.at(830, 600, `<div class="small q">Reproduction example · PointMLP ModelNet40 code</div>
      <div style="font-size:27px;line-height:1.5;margin-top:6px">SGD momentum 0.9 · wd 0.0002 · batch 32<br>300 epochs · cosine 0.1 → 0.005</div>
      <div class="acc" style="font-size:27px;margin-top:10px">Test-based checkpoint selection: disclose it.</div>`, { w: 700, b: 3 }),
  draw(c) {
    const el = c.q('#c31'); if (!el) return;
    const n = Math.round(c.p.ce); if (n < 1) { el.innerHTML = ''; return; }
    let d = ''; for (let e = 0; e <= n; e++) d += (e ? 'L' : 'M') + px31(e).toFixed(1) + ' ' + py31(lr31(e)).toFixed(1);
    el.innerHTML = S.path(d, 'var(--teal)', 4);
  },
});

// ---------- 32 · Training habits are part of the method ----------
// A surface patch with normals under translation, rotation and a general linear map.
const O32 = [1190, 450], K32 = 150;
const mm = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const nrm = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
const sc32 = v => [O32[0] + v[0] * K32, O32[1] - v[1] * K32];
TALK.slide(21, {
  fix: [["L1", "B1"]],
  base: { tx: 0, th: 0, sh: 0 },
  beats: [
    { cue: 'B1 augmentation: yaw U(0, 2π) and isotropic scale U(0.8, 1.2) after centring. Nothing else at first.' },
    { cue: 'Translate the object: points move, normals do not.', tx: 1, dur: 1200 },
    { cue: 'Rotate: a rigid rotation uses R n for column-vector normals.', th: .55, dur: 1200 },
    { cue: 'A general invertible map A, here a non-uniform stretch: transforming the normal by A breaks perpendicularity. Use normalize(A⁻ᵀ n).', sh: 1, dur: 1400 },
    { cue: 'Training state is method too: seeds for workers, BN momentum and ε, what a resume must save, what to log.' },
  ],
  html: () =>
    h.at(90, 130, h.table([
      ['Concern', 'Concrete rule', 'Failure to catch'],
      ['B1 augmentation', 'Yaw U(0, 2π); scale U(0.8, 1.2)', 'No jitter, translation or dropout'],
      ['Normals / labels', 'Rotate normals; permute labels with points', 'Never translate normals or class IDs'],
      ['Seeds / checkpoint', 'Python, NumPy, framework, workers; save RNG', 'Resume changes sampling otherwise'],
      ['BN / batches', 'Momentum 0.1, ε = 1e−5; eval freezes stats', 'Accumulation does not enlarge BN batches'],
      ['Memory', 'Peak memory; record B, N, K, C, precision', 'Grouping can dominate parameters'],
      ['Imbalance', 'Report OA and class mean accuracy', 'Change loss weights as a labelled variant'],
    ], { style: 'font-size:21px;max-width:840px', quiet: [2], rowB: [0, 0, 4, 4, 4, 4] })) +
    S.open() + S.g('', { id: 'g32' }) + S.close +
    h.at(960, 700, h.tex(String.raw`\mathbf p'=\mathbf p+\mathbf t,\qquad \mathbf n'=\mathbf n`, { cls: 'sm' }), { b: 1, e: 2 }) +
    h.at(960, 700, h.tex(String.raw`\mathbf n'=R\,\mathbf n`, { cls: 'sm' }), { b: 2, e: 3 }) +
    h.at(960, 700, h.tex(String.raw`\mathbf n'=\mathrm{normalize}\big(A^{-\top}\mathbf n\big)`, { cls: 'sm' }), { b: 3 }) +
    h.at(960, 790, '<span class="red">dashed: A n, no longer perpendicular</span>', { cls: 'small', b: 3 }) +
    h.at(90, 760, 'First overfit a tiny subset; log loss, gradient norms and peak memory.', { cls: 'small q', w: 820, b: 4 }),
  draw(c) {
    const p = c.p, R = [[Math.cos(p.th), -Math.sin(p.th)], [Math.sin(p.th), Math.cos(p.th)]];
    const Sh = [[1 + .8 * p.sh, 0], [0, 1 - .4 * p.sh]]; // non-uniform stretch
    const A = [[Sh[0][0] * R[0][0] + Sh[0][1] * R[1][0], Sh[0][0] * R[0][1] + Sh[0][1] * R[1][1]], [Sh[1][0] * R[0][0] + Sh[1][1] * R[1][0], Sh[1][0] * R[0][1] + Sh[1][1] * R[1][1]]];
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0], AiT = [[A[1][1] / det, -A[1][0] / det], [-A[0][1] / det, A[0][0] / det]];
    const t = [.55 * p.tx, .3 * p.tx], T = v => { const w = mm(A, v); return [w[0] + t[0], w[1] + t[1]]; };
    const xs = [-1, -.67, -.33, 0, .33, .67, 1];
    let s = S.line(...sc32([-1, 0]), ...sc32([1, 0]), 'var(--faint)', 3) + S.arrow(...sc32([0, 0]), ...sc32([0, .6]), 'var(--faint)', 3);
    s += S.line(...sc32(T([-1, 0])), ...sc32(T([1, 0])), 'var(--quiet)', 3);
    xs.forEach(x => s += S.circle(...sc32(T([x, 0])), 7, 'var(--ink)'));
    const good = nrm(mm(AiT, [0, 1])), bad = nrm(mm(A, [0, 1]));
    for (const x of [-.67, 0, .67]) {
      const b = T([x, 0]);
      if (p.sh > .02) s += S.arrow(...sc32(b), ...sc32([b[0] + .6 * bad[0], b[1] + .6 * bad[1]]), 'var(--red)', 3, { dash: '7 6' });
      s += S.arrow(...sc32(b), ...sc32([b[0] + .6 * good[0], b[1] + .6 * good[1]]), 'var(--teal)', 4);
    }
    s += S.text(O32[0] - K32 - 20, O32[1] + 40, 'original', { size: 21, anchor: 'end' });
    c.q('#g32').innerHTML = s;
  },
});

// ---------- 33 · Reported comparison: the recipe changes the baseline ----------
const r33 = [['Original', 'PointNet++', 77.9, 0, 'base'], ['+ point', 'resampling', 81.4, .6, 'rec'], ['through', 'AdamW', 85.6, .1, 'rec'], ['+ cosine', 'schedule', 86.1, .7, 'rec'], ['+ radius,', 'Δp normalization', 86.7, .3, 'arch'], ['+ PointNeXt-S', 'scaling', 87.7, .4, 'arch']];
const y33 = v => 700 - (v - 75) / 15 * 520, x33 = i => 190 + i * 160;
TALK.slide(22, {
  fix: [["L1", "B1"], ["Next we evaluate outputs at the observations the task actually asks us to label.", "So far every metric has scored one label per object. Next: segmentation, one label per original point, and how to score it."]],
  beats: [
    { cue: 'PointNeXt Table 4, ScanObjectNN PB_T50_RS (the hardest ScanObjectNN variant: boxes translated, rotated and scaled), cumulative. Start: 77.9, then resampling adds 3.5.' },
    { cue: 'Through AdamW and cosine, still the PointNet++ architecture: 86.1, an 8.2-point rise.' },
    { cue: 'Only now does the architecture change: radius and Δp normalization, then PointNeXt-S scaling.' },
    { cue: 'Recipe matching matters. Each step is cumulative, so increments need not transfer independently.' },
  ],
  html: () => {
    let s = S.open();
    for (let v = 75; v <= 90; v += 5) s += S.line(140, y33(v), 1110, y33(v), 'var(--faint)', 1) + S.text(124, y33(v) + 8, v, { size: 22, anchor: 'end' });
    s += S.text(124, 150, 'OA (%)', { size: 21, anchor: 'end' }) + S.text(140, 828, 'axis starts at 75', { size: 20, cls: 'dim' });
    r33.forEach(([a, b, v, e, k], i) => {
      const x = x33(i), col = k === 'base' ? 'var(--quiet)' : k === 'rec' ? 'var(--teal)' : 'var(--blue)';
      const beat = i < 2 ? 0 : i < 4 ? 1 : 2;
      s += S.g(S.rect(x - 50, y33(v), 100, y33(75) - y33(v), col, { op: .85, rx: 3 }) +
        (e ? S.line(x, y33(v - e), x, y33(v + e), 'var(--ink)', 2.5) + S.line(x - 10, y33(v + e), x + 10, y33(v + e), 'var(--ink)', 2.5) + S.line(x - 10, y33(v - e), x + 10, y33(v - e), 'var(--ink)', 2.5) : '') +
        S.text(x, y33(v + e) - 14, v.toFixed(1), { size: 26, anchor: 'middle', cls: 'ink' }) +
        S.text(x, 740, a, { size: 20, anchor: 'middle' }) + S.text(x, 766, b, { size: 20, anchor: 'middle' }), { b: beat });
    });
    s += S.g(S.line(x33(0) - 50, y33(77.9), x33(3) + 50, y33(77.9), 'var(--accent)', 2, { dash: '6 5' }) +
      S.line(x33(3) + 80, y33(77.9), x33(3) + 80, y33(86.1), 'var(--accent)', 3) +
      S.text(x33(3) + 80, y33(86.1) - 16, '+8.2', { size: 28, anchor: 'middle', cls: 'acc', weight: 600 }), { b: 1 });
    s += S.close;
    return s +
      h.at(1170, 170, '<div class="teal" style="font-size:26px">■ training recipe</div><div class="blue" style="font-size:26px;margin-top:6px">■ architecture</div><div class="small q" style="margin-top:6px">mean ± SD, three runs</div>') +
      h.at(1170, 330, '“Through AdamW” folds in earlier changes: not AdamW alone. The SGD row was a rejected alternative; don’t subtract from it.', { cls: 'small q', w: 380, b: 1 }) +
      h.at(1170, 560, 'Reported by PointNeXt, not B1 results.', { cls: 'small q', w: 380, b: 2 }) +
      h.at(1170, 660, 'Match the recipe before crediting the architecture.', { cls: 'take', w: 380, b: 3 });
  },
});

// ---------- 34 · Evaluate on original points, then compute mIoU ----------
const M34 = { x: 960, y: 230, c: 150 };
const cell34 = (r, k) => [M34.x + k * M34.c, M34.y + r * M34.c];
TALK.slide(23, {
  fix: [["Next we distinguish variation across seeds from variation across objects and scenes. Mapping check: voxel logits [[3,1],[0,2]] with inverse [1,0,1,0] give original-point labels [B,A,B,A]. Sorting points without restoring IDs corrupts this correspondence.", "Mapping check: voxel logits [[3,1],[0,2]] with inverse [1,0,1,0] give original-point labels [B,A,B,A]. Sorting points without restoring IDs corrupts this correspondence. Next: PointNet’s max pool made the output ignore point order. Does that also buy robustness to rotation? We measured it."]],
  beats: [
    { cue: 'Now segmentation: one label per original point. Preprocessing voxelized; the stored inverse map undoes it. Mapping check: voxel logits [[3,1],[0,2]], inverse map [1,0,1,0]. Each original point reads its voxel’s logits.' },
    { cue: 'Now the confusion counts on original points. Learners: TP, FP and FN for each class.' },
    { cue: 'Class A: TP 80, FN 20 in its row, FP 10 in its column. IoU 80 / 110.' },
    { cue: 'Class B: TP 90, FN 10, FP 20. IoU 90 / 120.' },
    { cue: 'Mean the class IoUs: 73.86%. Overall accuracy is a different number: 85%.' },
  ],
  html: () => {
    let s = S.open();
    // Mapping: two voxels, four points.
    const vx = [200, 470], vy = 260, px = [130, 270, 410, 550], py = 520, inv = [1, 0, 1, 0], lab = ['A', 'B'];
    s += S.text(110, 170, 'voxel logits', { size: 22 }) + S.text(110, 640, 'original points', { size: 22 });
    vx.forEach((x, j) => s += S.rect(x - 75, vy - 50, 150, 100, 'none', { stroke: 'var(--quiet)', rx: 8 }) +
      S.text(x, vy - 6, j ? '[0, 2]' : '[3, 1]', { size: 27, anchor: 'middle', cls: 'ink' }) + S.text(x, vy + 32, '→ ' + lab[j], { size: 25, anchor: 'middle', cls: j ? 'pink' : 'blue' }));
    px.forEach((x, i) => {
      s += S.line(x, py - 24, vx[inv[i]], vy + 52, 'var(--rule)', 2);
      s += S.circle(x, py, 20, 'none', { stroke: 'var(--quiet)' }) + S.text(x, py + 62, 'p' + i, { size: 22, anchor: 'middle' });
      s += S.text(x, py + 9, lab[inv[i]], { size: 26, anchor: 'middle', cls: inv[i] ? 'pink' : 'blue', weight: 600 });
    });
    // Confusion matrix
    s += S.g(S.text(M34.x + M34.c, M34.y - 50, 'predicted', { size: 22, anchor: 'middle' }) +
      S.text(M34.x - 70, M34.y + M34.c, 'true', { size: 22, anchor: 'middle' }) +
      ['A', 'B'].map((t, k) => S.text(M34.x + (k + .5) * M34.c, M34.y - 14, t, { size: 26, anchor: 'middle', cls: 'ink' }) + S.text(M34.x - 24, M34.y + (k + .5) * M34.c + 9, t, { size: 26, anchor: 'middle', cls: 'ink' })).join('') +
      [[80, 20], [10, 90]].map((row, r) => row.map((v, k) => S.rect(...cell34(r, k), M34.c, M34.c, 'none', { stroke: 'var(--rule)' }) + S.text(cell34(r, k)[0] + M34.c / 2, cell34(r, k)[1] + M34.c / 2 + 14, v, { size: 42, anchor: 'middle', cls: 'ink' })).join('')).join(''), { b: 1 });
    const hl = (r, k, col, b, e) => S.rect(cell34(r, k)[0] + 5, cell34(r, k)[1] + 5, M34.c - 10, M34.c - 10, 'none', { stroke: col, sw: 5, rx: 6, b, e });
    const tag = (r, k, t, col, b, e) => S.text(cell34(r, k)[0] + M34.c / 2, cell34(r, k)[1] + 34, t, { size: 21, anchor: 'middle', fill: col, b, e });
    s += hl(0, 0, 'var(--accent)', 2, 3) + hl(0, 1, 'var(--pink)', 2, 3) + hl(1, 0, 'var(--blue)', 2, 3);
    s += tag(0, 0, 'TP', 'var(--accent)', 2, 3) + tag(0, 1, 'FN', 'var(--pink)', 2, 3) + tag(1, 0, 'FP', 'var(--blue)', 2, 3);
    s += hl(1, 1, 'var(--accent)', 3, 4) + hl(1, 0, 'var(--pink)', 3, 4) + hl(0, 1, 'var(--blue)', 3, 4);
    s += tag(1, 1, 'TP', 'var(--accent)', 3, 4) + tag(1, 0, 'FN', 'var(--pink)', 3, 4) + tag(0, 1, 'FP', 'var(--blue)', 3, 4);
    s += S.close;
    return s +
      h.at(110, 730, 'Gather logits to every original point, then one argmax. Never interpolate class IDs.', { cls: 'small q', w: 640, e: 1 }) +
      h.ask('Predict', 'From this matrix: how far apart can IoU and overall accuracy sit?', { x: 110, y: 700, w: 700, b: 1, e: 2 }) +
      h.at(1290, 260, '<div style="font-size:30px">IoU<sub>A</sub> = 80 / 110</div><div class="acc huge">72.73%</div>', { b: 2 }) +
      h.at(1290, 440, '<div style="font-size:30px">IoU<sub>B</sub> = 90 / 120</div><div class="acc huge">75.00%</div>', { b: 3 }) +
      h.at(960, 580, '<div style="font-size:30px">mIoU = <b class="acc">73.86%</b> &nbsp;&nbsp; OA = 170 / 200 = <b>85%</b></div>', { w: 620, b: 4 }) +
      h.at(110, 720, 'Counting only sampled representatives would be a different evaluation.', { cls: 'take', w: 700, b: 4 });
  },
});

// ---------- 35 · Measured trial: order symmetry is not pose robustness ----------
const P35 = { x0: 150, x1: 900, y0: 680, y1: 170, lo: 40 };
const ex35 = e => P35.x0 + (e - 1) / 23 * (P35.x1 - P35.x0), ey35 = v => P35.y0 - (v * 100 - P35.lo) / (100 - P35.lo) * (P35.y0 - P35.y1);
const seeds35 = RD.results.seeds, conds35 = ['none', 'SO(3)'], col35 = { none: '#ef9fca', 'SO(3)': '#79ddd2' };
const curve35 = (seed, aug, key) => RD.curves.filter(r => r.seed === seed && r.augmentation === aug).sort((a, b) => a.epoch - b.epoch).map(r => r[key]);
const mean35 = (aug, key) => { const cs = seeds35.map(sd => curve35(sd, aug, key)); return cs[0].map((_, i) => cs.reduce((a, c) => a + c[i], 0) / cs.length); };
const runs35 = RD.results.runs, endp35 = (aug, key) => runs35.filter(r => r.augmentation === aug).reduce((a, r) => a + r[key], 0) / 3;
const maxDelta35 = Math.max(...runs35.map(r => r.max_abs_shuffle_logit_delta));
TALK.slide(24, {
  fix: [['Open the training laboratory and scrub epochs; the test endpoint must stay fixed', 'Scrub epochs with the slider on the slide; the test endpoint must stay fixed']],
  base: { ep: 24, val: 'rot' },
  beats: [
    { cue: 'Synthetic rods and plates, 96 points each. One intervention: fresh random 3D rotation during training. Predict first.' },
    { cue: 'Rotated validation accuracy, epochs 1 to 24. Thin lines per seed, bold mean. Then hand over the epoch slider.', demo: { key: 'ep', seq: [1, 24], dur: 2600, round: true } },
    { cue: 'Test endpoints are fixed at epoch 24. Moving the slider does not move them.' },
    { cue: 'Reversing point order changes no recorded logit. Rotation still costs 31 points without augmentation.' },
  ],
  controls: [
    { key: 'ep', label: 'epoch', min: 1, max: 24, step: 1, x: 150, y: 790, b: 1 },
    { type: 'choice', key: 'val', label: 'validation', options: [['rot', 'rotated'], ['can', 'canonical']], x: 700, y: 784, b: 2 },
  ],
  html: () => {
    let s = S.open() + `<g data-b="1">`;
    for (let v = 40; v <= 100; v += 20) s += S.line(P35.x0, ey35(v / 100), P35.x1, ey35(v / 100), 'var(--faint)', 1) + S.text(P35.x0 - 12, ey35(v / 100) + 7, v + '%', { size: 21, anchor: 'end' });
    for (const e of [1, 6, 12, 18, 24]) s += S.text(ex35(e), P35.y0 + 34, e, { size: 21, anchor: 'middle' });
    s += S.text((P35.x0 + P35.x1) / 2, P35.y0 + 64, 'epoch', { size: 21, anchor: 'middle' });
    s += `<g id="c35"></g></g>` + S.close;
    return s +
      h.ask('Predict', 'Should reversing point order and rotating coordinates have the same effect?', { x: 150, y: 260, w: 680, e: 1 }) +
      h.at(1000, 150, h.table([
        ['Measured synthetic trial', ''],
        ['objects', '320 / 96 / 192'],
        ['model', 'shared MLP, max (4,386 params)'],
        ['fitting', 'Adam 0.001, batch 32, 24 epochs'],
        ['only change', 'none vs random 3D rotation, SO(3)'],
      ], { style: 'font-size:22px', quiet: [0] }), { e: 1 }) +
      h.at(1000, 170, `<div class="small q">validation at epoch <span id="ep35">24</span></div><div id="ro35" style="font-size:28px;line-height:1.55;margin-top:6px"></div>`, { w: 520, b: 1 }) +
      h.at(1000, 390, `<div class="small q">test endpoints · epoch 24 · rotated</div>
        <div style="font-size:30px;line-height:1.5;margin-top:6px"><span class="pink">no augmentation ${pct(endp35('none', 'rotated_accuracy'))}</span><br><span class="teal">SO(3) ${pct(endp35('SO(3)', 'rotated_accuracy'))}</span></div>
        <div class="small q" style="margin-top:8px">canonical: ${pct(endp35('none', 'canonical_accuracy'))} / ${pct(endp35('SO(3)', 'canonical_accuracy'))}</div>`, { w: 540, b: 2 }) +
      h.at(1000, 600, `<div class="small q">reversed point order</div><div style="font-size:30px">max |Δ logit| = <b class="acc">${maxDelta35}</b> in all six runs</div>`, { w: 540, b: 3 }) +
      h.at(1000, 690, 'Order symmetry is not pose robustness.', { cls: 'take', w: 540, b: 3 });
  },
  draw(c) {
    const el = c.q('#c35'); if (!el || c.beat < 1) return;
    const key = c.p.val === 'can' ? 'val_canonical_accuracy' : 'val_rotated_accuracy', ep = Math.round(c.p.ep);
    const path = ys => ys.slice(0, ep).map((v, i) => (i ? 'L' : 'M') + ex35(i + 1).toFixed(1) + ' ' + ey35(v).toFixed(1)).join('');
    let s = '';
    for (const aug of conds35) {
      for (const sd of seeds35) s += S.path(path(curve35(sd, aug, key)), col35[aug], 1.6, { op: .55 });
      const m = mean35(aug, key); s += S.path(path(m), col35[aug], 4.5);
      s += S.circle(ex35(ep), ey35(m[ep - 1]), 8, col35[aug]);
    }
    s += S.line(ex35(ep), P35.y1, ex35(ep), P35.y0, 'var(--quiet)', 1.5, { dash: '5 5' });
    el.innerHTML = s;
    c.q('#ep35').textContent = ep + (c.p.val === 'can' ? ' · canonical' : ' · rotated');
    c.q('#ro35').innerHTML = conds35.map(aug => `<span style="color:${col35[aug]}">${aug === 'none' ? 'no augmentation' : 'SO(3)'} ${pct(mean35(aug, key)[ep - 1])}</span>`).join('<br>');
  },
});

// ---------- 36 · Exercise: paired gains and a point-count transfer ----------
const y36 = v => 700 - (v - 60) / 40 * 520;
const X36 = [260, 560, 1000, 1300];
const acc36 = (src, seed, aug, key) => src.find(r => r.seed === seed && r.augmentation === aug)[key];
const seed36 = RD.results.seeds;
const gains36 = seed36.map(sd => 100 * (acc36(runs35, sd, 'SO(3)', 'rotated_accuracy') - acc36(runs35, sd, 'none', 'rotated_accuracy')));
const gMean = gains36.reduce((a, b) => a + b) / 3, gSD = Math.sqrt(gains36.reduce((a, g) => a + (g - gMean) ** 2, 0) / 2);
const tMean = aug => 100 * TR.runs.filter(r => r.augmentation === aug).reduce((a, r) => a + r.accuracy, 0) / 3;
TALK.slide(25, {
  title: 'Paired gains and a point-count transfer',
  fix: [["Finish by asking what new evidence would be needed for unseen shape families, scenes or sensors.", "Finish by asking what new evidence would be needed for unseen shape families, scenes or sensors. Then the lineage’s latest turn, module 5: neighbourhoods from a sort instead of a search, and supervision from the geometry itself."]],
  beats: [
    { cue: 'Rotated test accuracy, 192 objects, paired by seed. Subtract within each seed before averaging.' },
    { cue: 'Gains 33.85, 29.69, 29.17 pp. Mean 30.90, sample SD 2.57: variation across seeds, not an object-level interval.' },
    { cue: 'Now keep a fixed 48 of the 96 points. Same objects, same checkpoints, no refitting. Predict.' },
    { cue: 'Measured: 65.80% and 95.14%. One supported claim, and what new evidence unseen shape families would need.' },
  ],
  html: () => {
    let s = S.open();
    for (let v = 60; v <= 100; v += 10) s += S.line(160, y36(v), 1420, y36(v), 'var(--faint)', 1) + S.text(140, y36(v) + 7, v + '%', { size: 21, anchor: 'end' });
    const lab = ['no aug.', 'SO(3)', 'no aug.', 'SO(3)'];
    X36.forEach((x, i) => s += S.text(x, 750, lab[i], { size: 24, anchor: 'middle', cls: i % 2 ? 'teal' : 'pink', b: i < 2 ? 0 : 2 }));
    s += S.text((X36[0] + X36[1]) / 2, 790, '96 points', { size: 24, anchor: 'middle', cls: 'ink' }) + S.text((X36[2] + X36[3]) / 2, 790, '48 of 96 points', { size: 24, anchor: 'middle', cls: 'ink', b: 2 });
    seed36.forEach((sd, i) => {
      const a = 100 * acc36(runs35, sd, 'none', 'rotated_accuracy'), b = 100 * acc36(runs35, sd, 'SO(3)', 'rotated_accuracy');
      s += S.line(X36[0], y36(a), X36[1], y36(b), 'var(--quiet)', 2.5) + S.circle(X36[0], y36(a), 8, 'var(--pink)') + S.circle(X36[1], y36(b), 8, 'var(--teal)');
      s += S.text(X36[0] - 18, y36(a) + 7, `${sd}: ${Math.round(a * 1.92)}/192`, { size: 20, anchor: 'end' });
      s += S.text(X36[1] + 18, y36(b) + 7 + (i === 2 ? 8 : i === 0 ? -6 : 0), `${Math.round(b * 1.92)}/192`, { size: 20 });
      const ta = 100 * acc36(TR.runs, sd, 'none', 'accuracy'), tb = 100 * acc36(TR.runs, sd, 'SO(3)', 'accuracy');
      s += S.g(S.line(X36[2], y36(ta), X36[3], y36(tb), 'var(--quiet)', 2.5) + S.circle(X36[2], y36(ta), 8, 'var(--pink)') + S.circle(X36[3], y36(tb), 8, 'var(--teal)'), { b: 3 });
    });
    s += S.g(S.text(X36[2], y36(80), '?', { size: 60, anchor: 'middle', cls: 'dim' }) + S.text(X36[3], y36(80), '?', { size: 60, anchor: 'middle', cls: 'dim' }), { b: 2, e: 3 });
    s += S.g(S.text(X36[2] - 18, y36(tMean('none')) + 40, tMean('none').toFixed(2) + '%', { size: 26, anchor: 'end', cls: 'pink' }) + S.text(X36[3] + 18, y36(tMean('SO(3)')) + 8, tMean('SO(3)').toFixed(2) + '%', { size: 26, cls: 'teal' }), { b: 3 });
    s += S.close;
    return s +
      h.ask('Predict', 'Paired by seed: how big is the rotation gain, and how steady across seeds?', { x: 700, y: 150, w: 520, e: 1 }) +
      h.at(700, 130, `<div class="small q">paired gain (pp)</div><div style="font-size:28px;line-height:1.5">${gains36.map((g, i) => `${seed36[i]}: ${g.toFixed(2)}`).join('<br>')}</div><div style="font-size:28px;margin-top:6px">mean <b class="acc">${gMean.toFixed(2)}</b> · SD ${gSD.toFixed(2)}</div>`, { w: 300, b: 1, e: 2 }) +
      h.at(160, 820, 'SD across three paired seeds on one fixed test set; not an object-level confidence interval.', { cls: 'small q', w: 1300, b: 1, e: 3 }) +
      h.at(160, 820, 'This probes point-count shift on the same objects, not new shape families.', { cls: 'small q', w: 1300, b: 3 });
  },
});

})();
