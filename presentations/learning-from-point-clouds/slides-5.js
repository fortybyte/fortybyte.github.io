'use strict';
// Module 3 · Residual point MLPs and geometric affine
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;

// ---------- 28 · Trace the official PointMLP base factory ----------
const st28 = [['embed', 1024, 64], ['1', 512, 128], ['2', 256, 256], ['3', 128, 512], ['4', 64, 1024]];
TALK.slide(17, {
  fix: [["Next we separate similarly named residual MLP models.", "Next: why sixteen stacked residual blocks still train."]],
  lead: { head: "Does local processing need a clever geometric operator?", sub: "PointMLP (2022) says no: <b>residual MLPs on kNN groups, plus one normalization step</b>. First the whole architecture, then each ingredient.", cue: "Frame the module: PointMLP claims plain residual MLPs are enough if grouping and normalization are right. Show the whole architecture first; the next slides open up its residual blocks and its geometric affine." },
  beats: [
    { cue: 'Embedding: 1024 points, xyz → 64 channels, pointwise.' },
    { cue: 'Stage 1: FPS halves the centres, kNN gathers 24, normalized neighbours concatenate with the anchor: 2C.' },
    { cue: 'Each stage halves centres and doubles width. Pre blocks act on neighbours, post blocks on centres.' },
    { cue: 'Read the factory overrides: k = 24, use_xyz = False, normalize = anchor, bias = False.' },
    { cue: 'Which tensor dominates memory? S × K × 2C is the same at every stage.' },
  ],
  html: () => {
    let s = S.open();
    st28.forEach(([lab, n, ch], i) => {
      const x = 120 + i * 270, w = 40 + n / 1024 * 170, hh = 40 + Math.log2(ch / 32) * 50, y = 560 - hh;
      s += S.g(S.rect(x, y, w, hh, i ? 'var(--teal)' : 'var(--blue)', { rx: 4, op: .85 }) +
        S.text(x + w / 2, 610, lab === 'embed' ? 'embedding' : 'stage ' + lab, { size: 25, anchor: 'middle', cls: 'ink' }) +
        S.text(x + w / 2, 645, `${n} × ${ch}`, { size: 23, anchor: 'middle' }) +
        (i ? S.text(x + w / 2, 680, `S×K×2C = ${fmt.n(n * 24 * 2 * ch / 2)}`, { size: 21, anchor: 'middle', cls: 'acc', b: 4 }) : ''), { b: i === 0 ? 0 : i === 1 ? 1 : 2 });
    });
    s += S.close;
    return s +
      h.at(120, 110, '<span class="small q">centres (width) × channels (height, log)</span>') +
      h.at(560, 140, `<pre class="code" style="font-size:22px">FPS → kNN(24) → [Δ normalized ‖ anchor]  <span class="c"># 2C</span>
transfer → 2 pre residual blocks on neighbours
max over K → 2 post residual blocks on centres</pre>`, { b: 1, e: 3 }) +
      h.at(560, 140, `<pre class="code" style="font-size:22px">pointMLP(): k=24, use_xyz=False,
            normalize="anchor", bias=False
head: global max 1024 → 512 → 256 → 40, dropout 0.5 twice</pre>`, { b: 3 }) +
      h.at(120, 760, 'Grouped values per cloud: 1,572,864 at every stage; ×32 clouds × 4 B ≈ 201 MB each, before gradients.', { cls: 'small q', w: 1400, b: 4 });
  },
});

// ---------- 25 · Exercise: derive the residual gradient ----------
// Graph nodes (x positions) along one horizontal line, skip arc above.
const G25 = { y: 330, x: 225, W1: 430, a: 570, relu: 710, hh: 850, W2: 990, plus: 1170, out: 1320, L: 1470 };
// 2D lab: y = x + α W2 ReLU(W1 x + b1); compare analytic Jv with finite differences.
const W1 = [[1.2, -.6], [.5, .9]], B1 = [.1, -.2], W2 = [[.8, .3], [-.4, .7]], X0 = [.6, .4], V0 = [1, .3];
const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
function F25(x, al) { const a = mv(W1, x).map((t, i) => t + B1[i]); const hv = a.map(t => Math.max(0, t)); const f = mv(W2, hv); return x.map((t, i) => t + al * f[i]); }
function J25(al) { const a = mv(W1, X0).map((t, i) => t + B1[i]); const D = a.map(t => t > 0 ? 1 : 0); const JF = [[0, 0], [0, 0]]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) JF[i][j] += W2[i][k] * D[k] * W1[k][j]; return [[1 + al * JF[0][0], al * JF[0][1]], [al * JF[1][0], 1 + al * JF[1][1]]]; }
TALK.slide(14, {
  title: 'Why does the shortcut help training?',
  fix: [['two in the residual lab and one to reveal. Set alpha to zero, then one; compare analytic Jv with finite differences. Its two-dimensional example differs from this scalar exercise.', 'two on the α slider and one to reveal. Set alpha to zero, then one; compare analytic Jv with finite differences. Its two-dimensional example differs from this scalar exercise.']],
  base: { al: 0, lab: 0 },
  beats: [
    { cue: 'PointMLP stacks sixteen residual blocks. Why does the shortcut help training? One tiny block: x = 2, W1 = 3, W2 = 0.5, no biases, L = y²/2. Ask: what reaches x on the way back — and what would without the shortcut?' },
    { cue: 'Forward: a = 6, h = 6, the branch adds 3, y = 5, L = 12.5.' },
    { cue: 'Backward: g = 5. The branch returns 7.5, the shortcut adds 5: 12.5.' },
    { cue: 'Parameter gradients: ∂L/∂W2 = g·h = 30, ∂L/∂W1 = 2.5·x = 5.' },
    { cue: 'A 2D block whose residual branch is scaled by α. At α = 0 the block is the identity, so its Jacobian J sends v to v exactly. Turn α up and compare the analytic Jv with finite differences.', lab: 1, demo: { key: 'al', seq: [0, 1, .5], dur: 3000 } },
  ],
  controls: [{ key: 'al', label: 'α', min: 0, max: 1, step: .01, x: 120, y: 800, b: 4, fmt: v => v.toFixed(2) }],
  html: () => {
    const y = G25.y, box = (x, t) => S.rect(x - 60, y - 36, 120, 72, 'none', { stroke: 'var(--quiet)', rx: 8 }) + S.text(x, y + 11, t, { size: 30, anchor: 'middle', cls: 'ink' });
    let s = S.open() + `<g data-e="4">`;
    s += S.text(G25.x, y + 11, 'x', { size: 34, anchor: 'middle', cls: 'ink' });
    s += S.arrow(G25.x + 24, y, G25.W1 - 64, y) + box(G25.W1, 'W₁') + S.arrow(G25.W1 + 64, y, G25.relu - 64, y) + box(G25.relu, 'ReLU') + S.arrow(G25.relu + 64, y, G25.W2 - 64, y) + box(G25.W2, 'W₂');
    s += S.arrow(G25.W2 + 64, y, G25.plus - 30, y) + S.circle(G25.plus, y, 28, 'none', { stroke: 'var(--ink)' }) + S.text(G25.plus, y + 11, '+', { size: 34, anchor: 'middle', cls: 'ink' });
    s += S.arrow(G25.plus + 30, y, G25.out - 24, y) + S.text(G25.out, y + 11, 'y', { size: 34, anchor: 'middle', cls: 'ink' }) + S.arrow(G25.out + 24, y, G25.L - 30, y) + S.text(G25.L, y + 11, 'L', { size: 34, anchor: 'middle', cls: 'ink' });
    s += S.path(`M${G25.x} ${y - 30} C ${G25.x} ${y - 190}, ${G25.plus} ${y - 190}, ${G25.plus} ${y - 34}`, 'var(--teal)', 3) + S.text((G25.x + G25.plus) / 2, y - 160, 'identity shortcut', { size: 24, anchor: 'middle', cls: 'teal' });
    // forward values
    const fw = [[G25.x, 'x = 2'], [(G25.W1 + G25.relu) / 2, 'a = 6'], [(G25.relu + G25.W2) / 2, 'h = 6'], [(G25.W2 + G25.plus) / 2, '3'], [G25.out, 'y = 5'], [G25.L, 'L = 12.5']];
    fw.forEach(([x, t], i) => s += S.text(x, y + 80, t, { size: 27, anchor: 'middle', cls: 'acc', b: i ? 1 : 0 }));
    const bw = [[G25.L - 70, 'g = 5'], [(G25.W2 + G25.plus) / 2, '5'], [(G25.relu + G25.W2) / 2, '2.5'], [(G25.W1 + G25.relu) / 2, '2.5'], [G25.x, '7.5 + 5 = 12.5']];
    bw.forEach(([x, t]) => s += S.text(x, y + 130, t, { size: 27, anchor: 'middle', cls: 'red', b: 2 }));
    s += S.text((G25.x + G25.plus) / 2, y - 120, '+5', { size: 27, anchor: 'middle', cls: 'red', b: 2 });
    s += S.text(28, y + 80, 'forward', { size: 21, cls: 'dim', b: 1 }) + S.text(28, y + 130, 'backward', { size: 21, cls: 'dim', b: 2 });
    s += `</g><g id="lab25"></g>` + S.close;
    return s +
      h.ask('Predict', 'x = 2, W₁ = 3, W₂ = 0.5, L = y²/2. What reaches x on the way back — with and without the shortcut?', { x: 140, y: 560, w: 700, e: 1 }) +
      h.at(140, 560, h.tex(String.raw`\frac{\partial L}{\partial x}=g+W_1^{\top}D\,W_2^{\top}g,\qquad D=\mathrm{diag}\big(\mathbf 1[a>0]\big)`, { cls: 'sm' }), { b: 2, e: 4 }) +
      h.at(140, 680, '∂L/∂W₂ = g h = <b>30</b> &nbsp; ∂L/∂W₁ = (W₂ᵀg) x = <b>5</b> &nbsp; biases 2.5 and 5', { cls: 'take', w: 1300, b: 3, e: 4 }) +
      h.at(140, 760, 'Valid for active ReLU, no BN, no output activation: the identity term does not guarantee stability.', { cls: 'small q', w: 1300, b: 3, e: 4 }) +
      h.at(980, 140, h.tex(String.raw`\mathbf y=\mathbf x+\alpha\,W_2\,\mathrm{ReLU}(W_1\mathbf x+\mathbf b_1)`, { cls: 'sm' }), { b: 4 }) +
      h.at(980, 90, 'A 2D block: α scales the residual branch; J = ∂y/∂x.', { cls: 'small q', w: 580, b: 4 }) +
      h.at(980, 260, '<div id="ro25" class="mono" style="font-size:26px;line-height:1.7"></div>', { b: 4 });
  },
  draw(c) {
    const p = c.p; if (c.beat < 4) { c.q('#lab25').innerHTML = ''; return; }
    const al = p.al, J = J25(al), Jv = mv(J, V0), eps = 1e-4;
    const fd = F25(X0.map((t, i) => t + eps * V0[i]), al).map((t, i) => (t - F25(X0, al)[i]) / eps);
    const O = [480, 520], k = 230, sc = v => [O[0] + v[0] * k, O[1] - v[1] * k];
    let s = S.line(O[0] - 340, O[1], O[0] + 420, O[1], 'var(--faint)', 1.5) + S.line(O[0], O[1] - 360, O[0], O[1] + 300, 'var(--faint)', 1.5);
    s += S.arrow(...O, ...sc(V0), 'var(--quiet)', 3) + S.text(...sc(V0).map((t, i) => t + (i ? 34 : 10)), 'v', { size: 28 });
    s += S.arrow(...O, ...sc(Jv), 'var(--teal)', 4) + S.text(sc(Jv)[0] + 14, sc(Jv)[1] - 14, 'Jv', { size: 28, cls: 'teal' });
    s += S.circle(...sc(fd), 15, 'none', { stroke: 'var(--accent)', sw: 3, dash: '5 4' });
    c.q('#lab25').innerHTML = s;
    c.q('#ro25').innerHTML = `analytic Jv = (${Jv[0].toFixed(4)}, ${Jv[1].toFixed(4)})<br><span class="acc">finite diff = (${fd[0].toFixed(4)}, ${fd[1].toFixed(4)})</span><br><span class="q">v = (1.0000, 0.3000)</span>`;
  },
});

// ---------- 26 · Geometric affine: name every reduction axis ----------
const blocks26 = Array.from({ length: 8 }, (_, b) => b);
TALK.slide(15, {
  base: { hl: 0 },
  beats: [
    { cue: 'Offsets from each sampled centre’s feature: axes B, S, K, C.' },
    { cue: 'The paper: an RMS over S, K and C for each cloud.', hl: 1 },
    { cue: 'The released code: torch.std on the flattened offsets, centred, correction = 1. Never across B.', hl: 1 },
    { cue: 'One shared denominator per cloud; α and β stay channelwise.' },
    { cue: 'With B = 8, how many denominators?', hl: 2 },
  ],
  html: () => {
    let s = S.open();
    blocks26.forEach(b => {
      const x = 110 + b * 175, y = 560;
      s += S.path(`M${x} ${y} h110 v-110 h-110 Z M${x} ${y - 110} l30 -30 h110 l-30 30 M${x + 110} ${y} l30 -30 v-110`, 'var(--quiet)', 2);
      s += S.text(x + 55, y + 44, 'b = ' + (b + 1), { size: 23, anchor: 'middle' });
      s += S.text(x + 70, y - 160, 'σ' + '₁₂₃₄₅₆₇₈'[b], { size: 30, anchor: 'middle', cls: 'acc', b: 4 });
    });
    s += S.rect(96, 400, 180, 190, 'none', { stroke: 'var(--accent)', sw: 3, rx: 8, b: 1, e: 4 });
    s += S.text(186, 630, 'S × K × C', { size: 24, anchor: 'middle', cls: 'acc', b: 1, e: 4 });
    s += S.close;
    return s +
      h.at(110, 34, 'In one line: divide every neighbour offset by <b>one scale per cloud</b>, never across the batch.', { cls: 'take small', w: 1380 }) +
      h.at(110, 110, h.tex(String.raw`\Delta_{bskc}=f_{bskc}-a_{bsc}`, { cls: 'sm' })) +
      h.at(110, 190, '<span class="small q">anchor = the sampled centre’s feature vector (use_xyz = False after the embedding)</span>', { w: 600 }) +
      h.at(800, 100, h.tex(String.raw`\sigma^{\text{paper}}_b=\sqrt{\tfrac{1}{SKC}\textstyle\sum_{s,k,c}\Delta_{bskc}^{2}}`, { cls: 'sm' }), { b: 1 }) +
      h.at(800, 220, h.tex(String.raw`\sigma^{\text{code}}_b=\mathrm{std}\big(\Delta_b.\mathrm{flatten}(),\ \text{correction}=1\big)`, { cls: 'sm' }), { b: 2 }) +
      h.at(110, 700, h.tex(String.raw`z_{bskc}=\alpha_c\,\frac{\Delta_{bskc}}{\sigma_b+10^{-5}}+\beta_c`, { cls: 'sm' }), { b: 3 }) +
      h.at(820, 720, 'α, β broadcast as [1, 1, 1, C]', { cls: 'small q', b: 3 }) +
      h.at(820, 770, '<b>8</b> denominators, one per cloud.', { cls: 'take', b: 4 });
  },
});

// ---------- 27 · A four-number normalization audit ----------
const nl27 = v => 220 + v * 220, Y27 = 520;
TALK.slide(16, {
  fix: [["Next we locate this operation inside the complete released base architecture.", "Next we separate PointMLP from a similarly named image model."], ["Next we separate PointMLP from a similarly named image model.", "If time is short, skip this slide: slide 15 states the rule, and this audit can move to the lab. Next we separate PointMLP from a similarly named image model."]],
  beats: [
    { cue: 'Anchor (1, 1); neighbours (1, 1) and (3, 5). Flatten the offsets: [0, 0, 2, 4].' },
    { cue: 'Paper: square, average, root. √(20/4) = 2.236.' },
    { cue: 'Code: subtract the mean 1.5, divide by M − 1 = 3. √(11/3) = 1.915.' },
    { cue: 'The numerator is still Δ, not Δ − 1.5, so normalized offsets need not have zero mean.' },
  ],
  html: () => {
    let s = S.open() + S.line(nl27(-.3), Y27, nl27(5.3), Y27, 'var(--quiet)', 2);
    for (let v = 0; v <= 5; v++) s += S.line(nl27(v), Y27, nl27(v), Y27 + 12, 'var(--quiet)') + S.text(nl27(v), Y27 + 46, v, { size: 26, anchor: 'middle' });
    [[0, -1], [0, 1], [2, 0], [4, 0]].forEach(([v, dy]) => s += S.circle(nl27(v), Y27 - 30 + dy * 22, 13, 'var(--ink)'));
    s += S.text(nl27(-.3), Y27 - 110, 'Δ, flattened over S, K, C', { size: 24 });
    s += S.g(S.rect(nl27(0), Y27 + 90, nl27(2.236) - nl27(0), 30, 'var(--teal)') + S.text(nl27(2.236) + 16, Y27 + 114, 'paper RMS 2.236', { size: 26, cls: 'teal' }), { b: 1 });
    s += S.g(S.line(nl27(1.5), Y27 - 90, nl27(1.5), Y27 + 20, 'var(--accent)', 3, { dash: '6 5' }) + S.text(nl27(1.5), Y27 - 100, 'mean 1.5', { size: 24, anchor: 'middle', cls: 'acc' }) +
      S.rect(nl27(0), Y27 + 150, nl27(1.915) - nl27(0), 30, 'var(--accent)') + S.text(nl27(1.915) + 16, Y27 + 174, 'code std 1.915', { size: 26, cls: 'acc' }), { b: 2 });
    return s + S.close +
      h.at(1180, 150, h.table([['quantity', 'value'], ['Δ', '[0, 0, 2, 4]'], ['Σ Δ²', '20'], ['Σ (Δ − 1.5)²', '11']], { num: [1], style: 'font-size:27px' })) +
      h.at(1180, 615, '<div style="line-height:1.6"><div class="small q">second neighbour, normalized</div><div style="margin-top:6px">paper ≈ (0.894, 1.789)</div><div class="acc">code ≈ (1.045, 2.089)</div></div>', { b: 3 }) +
      h.at(220, 780, 'Reproduce the code’s statistic; label a paper-formula variant separately.', { cls: 'take', w: 1300, b: 3 });
  },
});

// ---------- 29 · PointMLP is not image ResMLP ----------
// A thinned chair: one leg keeps only two samples. kNN with k = 24 from that leg.
const legIdx = C.pts.filter(q => q.part === 'Legs' && q.p[0] > .4 && q.p[1] < .06).map(q => q.i);
const kept29 = legIdx.slice(0, 2), drop29 = new Set(legIdx.slice(2));
const sub29 = C.pts.filter(q => !drop29.has(q.i));
const query29 = C.pts[kept29.sort((a, b) => C.pts[a].p[2] - C.pts[b].p[2])[0]];
const nn29 = sub29.map(q => [C.dist(q.p, query29.p), q]).sort((a, b) => a[0] - b[0]).slice(0, 24);
const off29 = nn29.filter(([, q]) => !(q.part === 'Legs' && q.p[0] > .4 && q.p[1] < .06)).length;
TALK.slide(18, {
  title: "The block name does not say which points interact",
  canvas: true,
  base: { thin: 0 },
  beats: [
    { cue: 'Two models are both called residual MLPs. ResMLP, for images, mixes fixed patches; PointMLP builds coordinate neighbourhoods. The name alone does not say which points interact.' },
    { cue: 'Thin one chair leg to two samples. Ask for 24 nearest neighbours from the lower one.', thin: 1 },
    { cue: 'The operator stays defined, but the support has left the leg. Measure neighbour radii and crossings.' },
  ],
  html: () => h.at(100, 140, h.table([
    ['', 'PointMLP', 'Image ResMLP'],
    ['tokens', 'sampled 3D points', 'fixed image patches'],
    ['mixing', 'kNN, then local max', 'learned patch mixing'],
    ['permute tokens', 'output follows', 'computation changes'],
    ['residual branch', 'shared feature MLPs', 'patch / channel sublayers'],
  ], { style: 'font-size:29px' }), { e: 1 }) +
    h.at(100, 640, 'The block name does not say which points interact.', { cls: 'take', e: 1 }) +
    h.at(1060, 230, `<div class="small q">neighbours off the thinned leg</div><div class="huge acc">${off29} of 24</div><div class="small q" style="margin-top:20px">farthest neighbour</div><div class="huge">${nn29[23][0].toFixed(2)} m</div>`, { b: 1 }) +
    h.at(1060, 640, 'A proposed failure mechanism, not a published error rate.', { cls: 'small q', w: 480, b: 2 }),
  draw(c) {
    if (c.p.thin < .5) return;
    const v = C.view({ ox: 560, oy: 450, scale: 860, yaw: .5 }), nn = new Set(nn29.map(([, q]) => q.i));
    C.drawPoints(c.g, v, q => {
      if (drop29.has(q.i)) return null;
      if (q.i === query29.i) return { c: '#f2f3f3', r: 8, ring: '#ffc581' };
      if (nn.has(q.i)) return { c: '#ffc581', r: 5 };
      return { c: '#3b5450', r: 2 };
    });
    const [x, y] = C.proj(query29.p, v); const g = c.g;
    g.strokeStyle = '#ffc581'; g.setLineDash([7, 6]); g.lineWidth = 2; g.beginPath(); g.arc(x, y, nn29[23][0] * v.scale, 0, 6.29); g.stroke(); g.setLineDash([]);
  },
});

// ---------- 30 · Reported comparison: which PointMLP parts help? ----------
const r30 = [['Without pre-extraction', 82.8, 0], ['Without post-extraction', 84.7, .2], ['Without geometric affine', 81.5, 1.4], ['Full PointMLP', 85.4, .3]];
const bx30 = v => 740 + (v - 79) / 8 * 760;
TALK.slide(19, {
  fix: [["The values belong to the verified arXiv v1 table; later summaries may carry different uncertainty. ", ""]],
  beats: [
    { cue: 'Reported ScanObjectNN PB_T50_RS (the hardest ScanObjectNN variant: boxes translated, rotated and scaled) overall accuracy, PointMLP v1 Table 5, mean ± run variation.' },
    { cue: 'Removing the affine module costs 3.9 points here, with the widest spread.' },
    { cue: '±0.0 is a rounded value, not zero uncertainty, and the run count for this table is not restated.' },
    { cue: 'The affine module bundles centring, scaling and learned parameters. Ablate them separately.' },
  ],
  html: () => {
    let s = S.open();
    for (let v = 79; v <= 87; v++) s += S.line(bx30(v), 170, bx30(v), 600, 'var(--faint)', 1) + (v % 2 ? '' : S.text(bx30(v), 640, v, { size: 24, anchor: 'middle' }));
    s += S.text(bx30(83), 690, 'overall accuracy (%) · axis starts at 79', { size: 23, anchor: 'middle' });
    r30.forEach(([lab, v, e], i) => {
      const y = 220 + i * 110;
      s += S.text(700, y + 10, lab, { size: 28, anchor: 'end', cls: i === 2 ? 'acc' : 'ink' });
      s += S.line(bx30(v - e), y, bx30(v + e), y, 'var(--quiet)', 4) + S.line(bx30(v - e), y - 12, bx30(v - e), y + 12, 'var(--quiet)', 3) + S.line(bx30(v + e), y - 12, bx30(v + e), y + 12, 'var(--quiet)', 3);
      s += S.circle(bx30(v), y, 12, i === 3 ? 'var(--teal)' : i === 2 ? 'var(--accent)' : 'var(--ink)');
      s += S.text(bx30(v) + (i === 2 ? 0 : 0), y - 26, `${v.toFixed(1)} ± ${e.toFixed(1)}`, { size: 24, anchor: 'middle', cls: 'ink' });
    });
    s += S.g(S.line(bx30(81.5), 610 - 40, bx30(85.4), 610 - 40, 'var(--accent)', 4) + S.text(bx30(83.45), 555, '−3.9 points', { size: 27, anchor: 'middle', cls: 'acc' }), { b: 1 });
    return s + S.close + h.at(740, 760, 'Centring + scaling + learned α, β: one ablation, three changes.', { cls: 'take', w: 820, b: 3 }) +
      h.at(740, 760, '“± 0.0” after rounding ≠ zero uncertainty.', { cls: 'take', w: 820, b: 2, e: 3 });
  },
});
})();
