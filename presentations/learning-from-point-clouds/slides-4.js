'use strict';
// Module 4 · PointNet++: neighborhoods and density
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;
const rng = seed => () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };

// ---------- 19 · Exercise: farthest from the selected set ----------
const X19 = [0, 1, 4, 5, 10];
const fx19 = x => 220 + x * 116, BASE19 = 600, DS = 36;
const fpsChairRandom = (() => { const r = rng(91), idx = C.pts.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; })();
TALK.slide(19, {
  lead: { label: "Module 4 · PointNet++", head: "PointNet sees each point alone, then the whole object. Nothing in between.", sub: "PointNet++ adds the middle: <b>pick centres → gather neighbours → a small PointNet per group</b>, repeated at coarser scales. Step one is picking the centres.", cue: "Name the gap: PointNet has no neighbourhoods. PointNet++ samples centres, gathers their neighbours and runs a small PointNet on each group. Step one is choosing centres, which is this exercise." },
  canvas: true,
  base: { d: [0, 1, 4, 5, 10], sel: [1, 0, 0, 0, 0], lab: 0, mode: 'fps' },
  beats: [
    { cue: 'Seed at 0. Each bar is the distance to the nearest selected centre. Find the next two, then the fourth.' },
    { cue: 'Largest bar: 10. Select it and update every bar.', sel: [1, 0, 0, 0, 1], d: [0, 1, 4, 5, 0], dur: 1000 },
    { cue: 'Now 5 wins with distance 5. Farthest from the most recent centre alone would return toward 0.', sel: [1, 0, 0, 1, 1], d: [0, 1, 1, 0, 0], dur: 1000 },
    { cue: 'A tie at distance 1: smallest coordinate wins, so 1 is fourth.', sel: [1, 1, 0, 1, 1], d: [0, 0, 1, 0, 0], dur: 1000 },
    { cue: 'On the chair: 32 FPS centres against 32 random ones. Which covers the legs?', lab: 1 },
  ],
  controls: [{ type: 'choice', key: 'mode', label: '', options: [['fps', 'farthest point'], ['rand', 'random']], x: 1040, y: 780, b: 4 }],
  html: () => `<div data-e="4">` + S.open() + S.line(fx19(-.5), BASE19, fx19(10.5), BASE19, 'var(--quiet)', 2) +
    X19.map(x => S.text(fx19(x), BASE19 + 44, x, { size: 28, anchor: 'middle' })).join('') + S.text(fx19(10.5), BASE19 + 44, 'x (m)', { size: 24 }) +
    `<g id="b19"></g>` + S.close +
    h.ask('Exercise · 8 min', 'Start at 0 in {0, 1, 4, 5, 10}. Find the next two centres, then the fourth with smallest-coordinate tie breaking.', { x: 1000, y: 110, w: 560 }) +
    h.at(1000, 370, h.tex(String.raw`d_i\leftarrow\min\big(d_i,\ \lVert x_i-c_{\text{new}}\rVert\big)`, { cls: 'sm' }), { b: 1 }) +
    h.at(1000, 450, h.tex(String.raw`c_{\text{next}}=\arg\max_i d_i`, { cls: 'sm' }), { b: 1 }) +
    h.at(220, 760, 'Order: 0, 10, 5, then 1', { cls: 'take', b: 3 }) + `</div>` +
    h.at(1040, 300, 'Same budget, 32 centres.<br><span class="small q">Farthest-point sampling spreads them;<br>random follows the density of samples.</span>', { cls: 'take', w: 520, b: 4 }),
  draw(c) {
    const p = c.p;
    if (c.beat === 4) {
      const set = new Set(p.mode === 'fps' ? C.fps(32) : fpsChairRandom.slice(0, 32));
      C.drawPoints(c.g, C.view({ ox: 560, oy: 450, scale: 820 }), q => set.has(q.i) ? { c: '#ffc581', r: 9 } : { c: '#3b5450', r: 2 });
      return;
    }
    let s = '';
    X19.forEach((x, i) => {
      const hh = p.d[i] * DS;
      if (hh > .5) s += S.rect(fx19(x) - 26, BASE19 - 12 - hh, 52, hh, 'var(--teal)', { op: .75 }) + S.text(fx19(x), BASE19 - 24 - hh, p.d[i].toFixed(p.d[i] % 1 ? 1 : 0), { size: 26, anchor: 'middle', cls: 'ink' });
      s += S.circle(fx19(x), BASE19, p.sel[i] > .5 ? 16 : 10, p.sel[i] > .5 ? 'var(--accent)' : 'var(--ink)');
    });
    c.q('#b19').innerHTML = s;
  },
});

// ---------- 20 · Radius and kNN encode different assumptions ----------
const rows20 = [['dense', [.05, .1, .2, .5]], ['sparse', [.1, .6, 1]], ['empty ball', [.6, 1, 1.4]]];
const qx = d => 330 + d * 560;
// 2D lab cloud: dense left half, thinned right half; query near the boundary.
const lab20 = (() => { const r = rng(2020), out = []; for (let i = 0; i < 900; i++) out.push([-1.5 + 3 * r(), -.9 + 1.8 * r(), r()]); return out; })();
const Q20 = [.02, 0], L20 = { cx: 760, cy: 450, k: 300 };
TALK.slide(20, {
  canvas: true,
  fix: [['two in the neighbors lab. Reduce right-side density and compare fixed radius with fixed k. The lab uses r=0.36 and k=12, distinct from this table.', 'two on the density slider. Reduce right-side density and compare fixed radius with fixed k. The slider uses r=0.36 and k=12, distinct from this table.']],
  base: { rad: 0, knn: 0, lab: 0, dens: 1 },
  beats: [
    { cue: 'Query at 0, excluded. Three clouds, sorted distances in metres.' },
    { cue: 'Radius r = 0.25: fixed physical support, variable count. One ball is empty.', rad: 1 },
    { cue: 'k = 2: fixed count. In sparse clouds the support stretches to 0.6 and 1.0 m.', knn: 1 },
    { cue: 'Thin the right side. The ball keeps its 0.36 m radius; kNN keeps 12 and reaches farther.', lab: 1, demo: { key: 'dens', seq: [1, .12, .35], dur: 3200 } },
  ],
  controls: [{ key: 'dens', label: 'right-side density', min: .05, max: 1, step: .01, x: 960, y: 800, b: 3, fmt: v => Math.round(v * 100) + '%' }],
  html: () => `<div data-e="3">` + S.open() + rows20.map(([lab, ds], r) => {
    const y = 230 + r * 190;
    let s = S.text(300, y + 10, lab, { size: 27, anchor: 'end', cls: 'ink' }) + S.line(qx(0), y, qx(1.5), y, 'var(--rule)', 2);
    s += S.rect(qx(0), y - 30, qx(.25) - qx(0), 60, 'var(--teal)', { op: .16, b: 1 }) + S.line(qx(.25), y - 34, qx(.25), y + 34, 'var(--teal)', 2, { dash: '5 5', b: 1 });
    s += S.circle(qx(0), y, 11, 'none', { stroke: 'var(--ink)', sw: 3 });
    ds.forEach((d, i) => {
      s += S.circle(qx(d), y, 10, 'var(--ink)');
      s += S.circle(qx(d), y, 18, 'none', { stroke: 'var(--accent)', sw: 3, b: i < 2 ? 2 : 99 });
      s += S.text(qx(d), y + 46 + (r === 0 && i % 2 ? 28 : 0), d.toFixed(2), { size: 22, anchor: 'middle' });
    });
    const inR = ds.filter(d => d <= .25).length;
    s += S.text(qx(1.62), y - 6, inR ? `radius: ${inR}` : 'radius: none', { size: 25, cls: 'teal', b: 1 });
    s += S.text(qx(1.62), y + 28, `kNN reaches ${ds[1].toFixed(2)} m`, { size: 25, cls: 'acc', b: 2 });
    return s;
  }).join('') + S.close + `</div>` +
    h.at(80, 120, '<span class="small q">slider example, not the table: r = 0.36 m · k = 12 · query ⊗</span>', { b: 3 }) +
    h.at(1240, 260, '<div class="small teal">ball count</div><div class="huge teal" id="bc20"></div><div class="small acc" style="margin-top:26px">kNN radius</div><div class="huge acc" id="kr20"></div>', { b: 3 }),
  draw(c) {
    const p = c.p; if (c.beat < 3) return;
    const g = c.g, P = lab20.filter(([x, y, u]) => x < 0 || u < p.dens);
    const sx = x => L20.cx + x * L20.k, sy = y => L20.cy - y * L20.k;
    const dists = P.map(q => Math.hypot(q[0] - Q20[0], q[1] - Q20[1])).sort((a, b) => a - b);
    const kr = dists[11], inBall = dists.filter(d => d <= .36).length;
    g.strokeStyle = '#3a4246'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx(0), sy(-.95)); g.lineTo(sx(0), sy(.95)); g.stroke();
    for (const [x, y] of P) { const d = Math.hypot(x - Q20[0], y - Q20[1]); g.fillStyle = d <= kr ? '#ffc581' : d <= .36 ? '#79ddd2' : '#6d777c'; g.beginPath(); g.arc(sx(x), sy(y), d <= kr ? 6 : 4, 0, 6.29); g.fill(); }
    g.lineWidth = 3; g.strokeStyle = '#79ddd2'; g.setLineDash([8, 7]); g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), .36 * L20.k, 0, 6.29); g.stroke();
    g.strokeStyle = '#ffc581'; g.setLineDash([]); g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), kr * L20.k, 0, 6.29); g.stroke();
    g.strokeStyle = '#f2f3f3'; g.lineWidth = 3; g.beginPath(); g.arc(sx(Q20[0]), sy(Q20[1]), 11, 0, 6.29); g.stroke();
    g.font = '24px "Fira Sans"'; g.fillStyle = '#b8c1c6'; g.fillText('dense', sx(-1.4), sy(-.98) + 34); g.fillText('thinned', sx(1.05), sy(-.98) + 34);
    c.q('#bc20').textContent = inBall; c.q('#kr20').textContent = kr.toFixed(2) + ' m';
  },
});

// ---------- 21 · Set abstraction keeps a local coordinate frame ----------
const cen21 = C.fps(512, 'unit');
const show21 = cen21.filter((_, i) => i % 64 === 5).slice(0, 7); // a few groups to draw
const focus21 = C.nearest([.45, .04, .43]); // a centre near the front seat corner
const grp21 = C.ball(focus21, .2, 'unit').slice(0, 32);
TALK.slide(21, {
  canvas: true,
  base: { cen: 0, grp: 0, tx: 0, rot: 0, panel: 0 },
  beats: [
    { cue: 'Unit-ball chair. FPS picks 512 centres for SA1.', cen: 1 },
    { cue: 'Each centre gathers up to 32 neighbours within r = 0.2 in normalized units, not 20 cm.', grp: 1 },
    { cue: 'Subtract the centre. Translate the whole chair: the local group does not change.', panel: 1, tx: .35, dur: 1600 },
    { cue: 'Rotate the chair instead: the local coordinates rotate too. Translation cancels; rotation does not.', tx: 0, rot: .9, dur: 1800 },
    { cue: 'The single-scale grouping (SSG) classifier trace. Where do 131 and 259 come from?', panel: 0, rot: 0, grp: 0 },
  ],
  html: () => h.at(1110, 120, '<span class="small q">group around one centre, p − c</span>', { b: 2, e: 4 }) +
    h.at(1110, 700, h.tex(String.raw`(\mathbf p+\mathbf t)-(\mathbf c+\mathbf t)=\mathbf p-\mathbf c`, { cls: 'sm' }), { b: 2, e: 3 }) +
    h.at(1110, 700, h.tex(String.raw`R\mathbf p-R\mathbf c=R(\mathbf p-\mathbf c)\neq \mathbf p-\mathbf c`, { cls: 'sm' }), { b: 3, e: 4 }) +
    h.at(820, 130, h.table([['Stage', 'grouped input', 'output'], ['SA1: 512, r 0.2, K 32', '512 × 32 × 3', '512 × 128'], ['SA2: 128, r 0.4, K 64', '128 × 64 × <b class="acc">131</b>', '128 × 256'], ['global SA', '128 × <b class="acc">259</b>', '1024'], ['classifier', '512 → 256 → 40', 'dropout keep 0.5']], { quiet: [2], style: 'font-size:25px' }), { b: 4 }) +
    h.at(820, 560, '131 = 3 relative xyz + 128 features<br>259 = 3 xyz + 256 features', { cls: 'take', b: 4 }),
  draw(c) {
    const p = c.p, g = c.g;
    const small = c.beat === 4;
    const v = C.view({ ox: small ? 380 : 560, oy: 460, scale: small ? 600 : 820, yaw: .68 + p.rot });
    const shift = [p.tx * .9, 0, 0];
    const cen = new Set(cen21), grp = new Set(grp21);
    const P = q => [q.p[0] + shift[0], q.p[1], q.p[2]];
    const items = C.pts.map(q => { const xy = C.proj(P(q), v); return [xy, q]; }).sort((a, b) => b[0][2] - a[0][2]);
    for (const [[x, y], q] of items) {
      let col = '#3b5450', r = 2;
      if (p.cen > .5 && cen.has(q.i)) { col = '#a7b9ff'; r = 3.2; }
      if (p.grp > .5 && grp.has(q.i)) { col = '#ffc581'; r = 4.5; }
      g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
    }
    if (p.grp > .5) {
      const rpx = .2 * C.maxR * v.scale;
      for (const i of [...show21, focus21]) { const [x, y] = C.proj(P(C.pts[i]), v); g.strokeStyle = i === focus21 ? '#ffc581' : '#a7b9ff'; g.lineWidth = 2; g.globalAlpha = .8; g.beginPath(); g.arc(x, y, rpx, 0, 6.29); g.stroke(); g.globalAlpha = 1; }
    }
    if (p.panel > .01) { // the local group in its own translated frame, same view rotation as the chair
      const pc = [1330, 420], k = 1500, cpt = C.pts[focus21].p;
      g.globalAlpha = Math.min(1, p.panel);
      g.strokeStyle = '#5d676e'; g.lineWidth = 1.5; g.strokeRect(1110, 160, 440, 520);
      const vv = Object.assign({}, v, { ox: pc[0], oy: pc[1], scale: k, c: [0, 0, 0] });
      for (const i of grp21) { const rel = C.pts[i].p.map((t, d) => t - cpt[d]); const [x, y] = C.proj(rel, vv); g.fillStyle = '#ffc581'; g.beginPath(); g.arc(x, y, 6, 0, 6.29); g.fill(); }
      g.strokeStyle = '#f2f3f3'; g.lineWidth = 3; g.beginPath(); g.arc(pc[0], pc[1], 10, 0, 6.29); g.stroke();
      g.globalAlpha = 1;
    }
  },
});

// ---------- 22 · MSG trains across scales and missing points ----------
const cen22 = C.nearest([.45, .03, .39]); // front-right seat corner, above a leg
const keep22 = (() => { const r = rng(2222); return C.pts.map(() => r()); })();
const radii22 = [[.1, 16, 64, '#79ddd2'], [.2, 32, 128, '#a7b9ff'], [.4, 128, 128, '#ef9fca']];
TALK.slide(22, {
  title: "Multi-scale grouping and input dropout",
  canvas: true,
  base: { theta: 0, drop: 0 },
  beats: [
    { cue: 'One centre, three radii in unit-ball coordinates. Count the points in each ball, before the cap.' },
    { cue: 'Each branch has its own MLP; concatenate 64 + 128 + 128 = 320.' },
    { cue: 'Random input dropout: one θ per cloud from U(0, 0.95), then drop each point with probability θ.', drop: 1, demo: { key: 'theta', seq: [0, .9, .5], dur: 3000 } },
    { cue: 'Compare single-scale (SSG) and multi-scale grouping (MSG), each with and without input dropout, under matched budgets; occlusion is a separate test.' },
  ],
  controls: [{ key: 'theta', label: 'θ (drop probability)', min: 0, max: .95, step: .01, x: 120, y: 810, b: 2, fmt: v => v.toFixed(2) }],
  html: () => h.at(1000, 150, h.table([['branch', 'radius', 'cap K', 'channels', 'in ball'], ...radii22.map(([r, k, ch], i) => [['small', 'middle', 'large'][i], r, k, ch, `<span id="n22_${i}"></span>`])], { num: [1, 2, 3, 4], style: 'font-size:27px' })) +
    h.at(1000, 480, h.tex(String.raw`64+128+128=320`, { cls: 'sm' }) + '<div class="small q">channels per centre</div>', { b: 1, e: 2 }) +
    h.at(1000, 470, '<span class="small q">points kept</span><div class="huge" id="kept22"></div>', { b: 2, e: 3 }) +
    h.at(1000, 470, h.table([['', 'no dropout', 'input dropout'], ['single-scale', 'baseline', '+ dropout'], ['multi-scale', '+ scales', '+ scales + dropout']], { style: 'font-size:27px' }), { b: 3 }) +
    h.at(1000, 700, 'θ &lt; 1 still allows an empty cloud:<br>keep a fallback point or mask it.', { cls: 'small q', b: 2 }),
  draw(c) {
    const p = c.p, g = c.g, v = C.view({ ox: 520, oy: 450, scale: 860 });
    const th = p.drop > .5 ? p.theta : 0;
    const alive = q => keep22[q.i] >= th;
    const cu = C.unit[cen22];
    const du = q => Math.hypot(...C.unit[q.i].map((t, d) => t - cu[d]));
    C.drawPoints(c.g, v, q => {
      if (!alive(q) && q.i !== cen22) return null;
      const d = du(q);
      const col = d <= .1 ? '#79ddd2' : d <= .2 ? '#a7b9ff' : d <= .4 ? '#ef9fca' : '#3b4a48';
      return { c: col, r: d <= .4 ? 3 : 2 };
    });
    const [x, y] = C.proj(C.pts[cen22].p, v);
    radii22.forEach(([r, , , col]) => { g.strokeStyle = col; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.beginPath(); g.arc(x, y, r * C.maxR * v.scale, 0, 6.29); g.stroke(); });
    g.setLineDash([]); g.strokeStyle = '#ffc581'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 6.29); g.stroke();
    radii22.forEach(([r], i) => { const el = c.q('#n22_' + i); if (el) el.textContent = C.pts.filter(q => alive(q) && du(q) <= r).length; });
    const k = c.q('#kept22'); if (k) k.textContent = fmt.n(C.pts.filter(alive).length) + ' / 3,090';
  },
});

// ---------- 23 · Interpolate features, then recover local detail ----------
const P23 = [800 - 300, 450], nb23 = [[1, 2, -.3], [2, 8, 2.2], [2, 8, 4.0]]; // distance, feature, angle
TALK.slide(23, {
  beats: [
    { cue: 'A fine point needs a feature. Its three coarse neighbours sit at 1, 2 and 2 m with features 2, 8, 8. Predict f̂.' },
    { cue: 'Inverse squared distances: 1, ¼, ¼.' },
    { cue: 'Normalize by 1.5: weights ⅔, ⅙, ⅙. f̂ = 4.' },
    { cue: 'Then concatenate the saved fine-resolution skip features and apply a shared MLP.' },
    { cue: 'Porting trap: the kernel already returns squared distance. Squaring again gives fourth-power weights.' },
  ],
  html: () => {
    let s = S.open();
    nb23.forEach(([d, f, a], i) => {
      const x = P23[0] + Math.cos(a) * d * 150, y = P23[1] - Math.sin(a) * d * 150;
      s += S.line(P23[0], P23[1], x, y, 'var(--rule)', 2, { dash: '6 6' });
      s += S.circle(x, y, 34, 'var(--blue)', { op: .9 }) + S.text(x, y + 10, f, { size: 30, anchor: 'middle', fill: '#111', weight: 600 });
      const mx = (P23[0] + x) / 2, my = (P23[1] + y) / 2;
      s += S.text(mx, my - 14, 'd = ' + d, { size: 23, anchor: 'middle' });
      s += S.text(mx, my + 22, ['1', '¼', '¼'][i], { size: 26, anchor: 'middle', cls: 'teal', b: 1, e: 2 });
      s += S.text(mx, my + 22, ['⅔', '⅙', '⅙'][i], { size: 26, anchor: 'middle', cls: 'acc', b: 2, e: 4 });
    });
    s += S.circle(P23[0], P23[1], 30, 'none', { stroke: 'var(--ink)', sw: 3 }) + S.text(P23[0], P23[1] + 10, '?', { size: 30, anchor: 'middle', cls: 'ink', e: 2 }) + S.text(P23[0], P23[1] + 10, '4', { size: 30, anchor: 'middle', cls: 'acc', weight: 600, b: 2 });
    return s + S.close +
      h.at(960, 170, h.tex(String.raw`w_i=\frac{1/d_i^{2}}{\sum_j 1/d_j^{2}}\qquad \hat f=\sum_i w_i f_i`, { cls: 'sm' })) +
      h.at(960, 320, h.tex(String.raw`\hat f=\tfrac23\cdot2+\tfrac16\cdot8+\tfrac16\cdot8=4`, { cls: 'sm' }), { b: 2 }) +
      h.at(960, 440, h.tex(String.raw`F^{\text{new}}_{\text{fine}}=\mathrm{MLP}\big([\hat f,\ F^{\text{skip}}_{\text{fine}}]\big)`, { cls: 'sm' }), { b: 3 }) +
      h.at(960, 540, 'Interpolation restores resolution;<br>the skip features restore detail.', { cls: 'take', w: 600, b: 3, e: 4 }) +
      h.at(960, 560, 'Weights ∝ 1/d⁴ by mistake:<br>(8/9, 1/18, 1/18) → <b class="red">f̂ ≈ 2.67</b>', { cls: 'take', w: 600, b: 4 });
  },
});

// ---------- 24 · Reported comparison: hierarchy and input budget ----------
TALK.slide(24, {
  fix: [["Keep the source label Ours rather than silently assigning an unverified SSG or MSG identity to that table row. ", "The paper does not say whether this row is SSG or MSG, so do not assign it one. "]],
  beats: [
    { cue: 'Reported ModelNet40 accuracy, PointNet++ Table 2. Read the input and point columns.' },
    { cue: 'Matched xyz, 1024 points: 89.2 to 90.7, +1.5 points.' },
    { cue: 'The 91.9 row changes two factors at once: normals and 5000 points.' },
    { cue: 'Propose the missing factorial experiment, holding architecture and recipe fixed.' },
  ],
  html: () => h.at(100, 130, h.table([
    ['Variant', 'Input', 'Points', 'Accuracy (%)'],
    ['PointNet vanilla', 'xyz, no T-Nets', '1024', '87.2'],
    ['PointNet', 'xyz', '1024', '89.2'],
    ['PointNet++ (as reported)', 'xyz', '1024', '90.7'],
    ['PointNet++ with normals (as reported)', 'xyz + normals', '5000', '91.9'],
  ], { num: [2, 3], style: 'font-size:29px' })) +
    `<div class="abs" style="left:90px;top:224px;width:1080px;height:118px;border:2px solid var(--accent);border-radius:8px"${h.rv(1, 2)}></div>` +
    h.at(1200, 245, '+1.5', { cls: 'huge acc', b: 1, e: 2 }) +
    `<div class="abs" style="left:90px;top:342px;width:1080px;height:62px;border:2px solid var(--red);border-radius:8px"${h.rv(2, 3)}></div>` +
    h.at(1200, 350, 'two factors', { cls: 'take red', b: 2, e: 3 }) +
    h.at(100, 560, h.table([['', 'xyz', 'xyz + normals'], ['1024 points', '90.7', '?'], ['5000 points', '?', '91.9']], { num: [1, 2], style: 'font-size:32px' }), { b: 3 }) +
    h.at(760, 600, 'Two missing cells separate the<br>point budget from the normals.', { cls: 'take', b: 3 }),
});
})();
