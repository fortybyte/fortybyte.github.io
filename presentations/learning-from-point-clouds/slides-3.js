'use strict';
// Module 1 · PointNet: symmetry, features and gradients
(() => {
const { h, svg: S, fmt } = TALK;
const C = CHAIR;

// ---------- 12b · Symmetric functions ----------
const P12 = [40, 610, 1500, 2600]; // four chair rows
const PRM12 = [2, 0, 3, 1];
const RX12 = 600, RY12 = 230, RH12 = 72, OX12 = 1120;
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeS = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
TALK.add({
  title: 'Symmetric functions', minutes: 3, canvas: true,
  base: { pm: 0, expand: 0 },
  beats: [
    { cue: 'Four chair points, four rows — and we need one summary of the set. Three candidates, computed on the right: keep the first row, add the rows channelwise, take the channelwise max.' },
    { cue: 'Shuffle the rows: the chair has not moved. “First row” now reports a different point; the sum and the max have not budged. A function with that property — any reordering, same output — is a symmetric function.', pm: 1, dur: 1400 },
    { cue: 'The definition, and the trick that scales it: wrap any per-row map h inside a symmetric reduction and the whole thing stays symmetric, whatever h is. Max is the reduction PointNet picks; the next slide builds the h.' },
  ],
  notes: 'This slide owns the one word the whole module leans on. Beat 1 shows the three candidates computed live from the four highlighted chair rows — read the actual numbers aloud, they are metres. Beat 2 is the experiment: the permutation is applied to the rows while the chair stands still; “first row” flips to another point’s coordinates while sum and max keep every digit. That is the definition made operational: f(x_π(1),…,x_π(n)) = f(x_1,…,x_n) for every permutation π. Note the candidates aggregate each channel independently, exactly as PointNet will. Beat 3 states the composition rule that makes this an architecture rather than a curiosity: γ(max_i h(x_i)) is symmetric for ANY per-row h and any readout γ, so the design problem reduces to choosing h rich enough that the max keeps what matters — Theorem 1 in the paper says with enough channels this family can approximate any continuous set function (Deep Sets makes the same point with sum). Sum, mean and max are all symmetric; the paper’s ablation prefers max, and the critical-points slide later shows what max alone remembers. Next slide: the h — one shared MLP applied to every row.',
  sources: [
    ['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — §4.3 and Thm. 1', 'https://arxiv.org/abs/1612.00593'],
    ['Zaheer et al., Deep Sets, NeurIPS 2017', 'https://arxiv.org/abs/1703.06114'],
  ],
  html: () => rowFrame(true),
  draw: drawRows,
});

// ---------- 13 · One shared MLP, applied to every row ----------
// Retain the four shuffled rows in order and insert the five new samples between them.
const shuffled12 = PRM12.map(i => P12[i]);
const pick13 = [5, shuffled12[0], 220, shuffled12[1], 990, shuffled12[2], 2100, shuffled12[3], 3050];
const RX = 640, RY0 = 170, RH13 = 56;
const wC = c => 162 + 560 * Math.log2(c) / 10; // drawn width for c channels; wide enough at c=3 for all three printed values
TALK.slide(2, {
  fix: [["The two transform networks also consume sets. Next we inspect what those transforms learn and what their regularizer does not guarantee.", "Max pooling ignores row order. Next, turn the chair. Will its highest point still be at the same height?"]],
  canvas: true,
  fromPrevious: { key: 'expand', dur: 1250 },
  base: { expand: 1, pm: 1, lc: Math.log2(3), col: 0, head: 0 },
  beats: [
    { cue: 'Nine of the 1024 rows, each a chair point: x, y, z.' },
    { cue: 'The same 3→64→64 map runs on every row. Its weights do not depend on N.', lc: 6, dur: 1200 },
    { cue: 'Widen to 1024 channels. Every row still belongs to one input point.', lc: 10, dur: 1200 },
    { cue: 'Which axis disappears? Channelwise max over the points.', col: 1, dur: 1300 },
    { cue: 'The classifier reads one 1024-vector and emits 40 logits.', head: 1 },
  ],
  html: () => rowFrame(false) +
    h.at(RX, 760, '3 × 64 weights + 64 biases, for any number of points', { cls: 'small q', b: 1, e: 2 }) +
    h.at(RX, 760, 'B × 1024 points × 1024 channels → B × 1024 channels: the point axis is gone.', { cls: 'take', b: 3, e: 4 }) +
    h.at(RX, 740, h.table([['global', 'classifier', 'output'], ['1024', '512 → 256 → 40', '40 logits']], { style: 'font-size:27px' }), { b: 4 }),
  draw: drawRows,
});

function rowFrame(symmetry) {
  const beat = symmetry ? 2 : undefined;
  const equations =
    h.at(RX12 - 60, 640, h.tex(String.raw`f(x_{\pi(1)},\dots,x_{\pi(n)})=f(x_1,\dots,x_n)\ \ \forall\,\pi`, { cls: 'sm' }), { w: 620, b: beat }) +
    h.at(RX12 + 640, 640, h.tex(String.raw`\gamma\bigl(\textstyle\max_i\, h(x_i)\bigr)`, { cls: 'sm' }), { w: 300, b: beat }) +
    h.at(RX12 + 640, 720, 'symmetric for <b>any</b> per-row h, any readout γ', { cls: 'small q', w: 360, b: beat });
  return S.open() + '<g id="point-rows"></g>' + S.close +
    h.at(0, 0, equations, { id: 'symmetry-eqs', w: 1600 }) +
    h.at(RX, 100, '<span class="small q" id="lab13"></span>');
}

function reductions(pm) {
  const rows = P12.map(i => C.pts[i].p);
  const ord = pm > .5 ? PRM12 : [0, 1, 2, 3];
  let s = '';
  const fst = rows[ord[0]], sum = [0, 1, 2].map(d => rows.reduce((t, q) => t + q[d], 0)), mx = [0, 1, 2].map(d => Math.max(...rows.map(q => q[d])));
  const out = [['first row', fst, pm > .5], ['sum', sum, false], ['max', mx, false]];
  out.forEach(([lab, val, bad], r) => {
    const y = RY12 + 20 + r * 92;
    s += S.text(RX12 + 320, y, lab, { size: 25, cls: bad ? 'red' : 'q' });
    s += S.text(RX12 + 320, y + 38, val.map(t => t.toFixed(2)).join('  '), { size: 26, cls: bad ? 'red mono' : 'teal mono' });
    if (pm > .5) s += S.text(RX12 + 320 + 240, y + 38, bad ? '≠' : '✓', { size: 28, cls: bad ? 'red' : 'acc' });
  });
  return s;
}

function drawRows(c) {
  const { pm, expand, lc = Math.log2(3), col = 0, head = 0 } = c.p;
  // Let the comparison and equations clear before opening the gaps.
  const phase = timing28(expand);
  const results = 1 - phase(0, .38), spread = phase(.19, .82), added = phase(.67, 1);
  const mix = (a, b) => a + (b - a) * spread;
  const v = C.view({ ox: mix(280, 290), oy: 470, scale: mix(440, 480) });
  const dots = { c: '#3d5552', r: mix(1.6, 1.8) };
  const marked = { c: '#ffc581', r: 6 };
  C.drawPoints(c.g, v, q => {
    if (P12.includes(q.i)) return marked;
    if (added && pick13.includes(q.i)) return { ...marked, a: added };
    return dots;
  });

  const shuffle = easeS(clamp01(pm));
  const ch = Math.round(2 ** lc), w = wC(2 ** lc);
  const x = mix(RX12, RX);
  let s = '';
  pick13.forEach((pi, r) => {
    const original = P12.indexOf(pi);
    if (original < 0 && !added) return;
    const oldSlot = original + (PRM12.indexOf(original) - original) * shuffle;
    const targetY = RY0 + (r + (4 - r) * col) * RH13;
    const y = original < 0 ? targetY : mix(RY12 + oldSlot * RH12, targetY);
    const [x2, y2] = C.proj(C.pts[pi].p, v);
    let row = '';
    if (col < .05) row += S.line(x2 + 6, y2, x - 10, y + mix(26, 22), 'var(--accent)', 1, { attr: ` opacity="${mix(.4, .45) * (1 - col * 20)}"` });
    row += S.rect(x, y, mix(250, w), mix(RH12 - 12, RH13 - 10), col > .5 && r ? 'none' : 'var(--teal)', { op: col > .02 ? (r ? .9 * (1 - col) : .9) : .85, rx: 3 });
    if (ch === 3 && col < .5) row += S.text(x + 14, y + mix(38, 33), C.pts[pi].p.map(t => t.toFixed(2)).join('  '), { size: 22, fill: '#111', cls: 'mono' });
    s += original < 0 && added < 1 ? fade28(row, added) : row;
  });
  if (results) s += fade28(reductions(pm), results);
  if (col > .5) { s += S.rect(RX, RY0 + 4 * RH13, w, RH13 - 10, 'var(--accent)', { rx: 3 }); s += S.text(RX + w + 18, RY0 + 4 * RH13 + 34, 'max over N', { size: 25, cls: 'acc' }); }
  if (head > .01) {
    [512, 256, 40].forEach((k, i) => { s += S.rect(RX + 90 + i * 220, 470 + 30, wC(k) * .25, 40, 'var(--blue)', { op: head, rx: 3 }); });
  }
  c.q('#point-rows').innerHTML = s;
  const equations = c.q('#symmetry-eqs'), label = c.q('#lab13');
  equations.style.opacity = results;
  equations.setAttribute('aria-hidden', String(!results));
  label.style.opacity = added;
  label.setAttribute('aria-hidden', String(!added));
  label.textContent = col > .5 ? 'one vector per cloud · 1024 channels' : `N rows × ${ch} channels`;
}

// ---------- Why align a point cloud? ----------
// Centre the box chair once. Positive tilt maps the backrest toward +x.
// The correction below is an example prediction, not a fitted registration.
const centre28 = [.24, .24, .425];
const rad28 = degrees => degrees * Math.PI / 180;
function tip28(degrees) {
  const co = Math.cos(rad28(degrees)), si = Math.sin(rad28(degrees));
  return C.pts.map(q => {
    const x = q.p[0] - centre28[0], z = q.p[2] - centre28[2];
    return { p: [co * x + si * z, q.p[1] - centre28[1], co * z - si * x], i: q.i };
  });
}
const exampleAngle28 = 78;
const input28 = tip28(90), upright28 = tip28(0), corrected28 = tip28(90 - exampleAngle28);
const view28 = (ox, oy, scale) => C.view({ ox, oy, scale, yaw: .5, pitch: .29, c: [0, 0, 0] });
const middle28 = (x, y, label, size = 28, cls = 'ink', weight = 400) =>
  S.text(x, y, label, { size, cls, weight, anchor: 'middle' });
const A28 = 'var(--accent)', Q28 = 'var(--quiet)', T28 = 'var(--teal)';
function matrix28(x, y, degrees, grid = 1) {
  const co = Math.cos(rad28(degrees)), si = Math.sin(rad28(degrees));
  const rows = [[co, 0, si], [0, 1, 0], [-si, 0, co]];
  let s = '';
  for (const side of [-1, 1]) s += S.path(`M${x + side * 132} ${y - 78}h${side * 14}v156h${-side * 14}`, Q28, 2.5);
  s = fade28(s, grid);
  rows.forEach((r, j) => r.forEach((a, i) => {
    const value = Math.abs(a) < .005 ? '0' : Math.abs(a) > .995 ? Math.sign(a).toString() : a.toFixed(2);
    // Keep the prediction order as the nine scalars fold into three rows.
    const dx = (i - 1) * 92 * grid;
    const dy = (3 * j + i - 4) * 34 * (1 - grid) + (j - 1) * 50 * grid;
    s += middle28(x + dx, y + dy + 9, fmt.minus(value), 25, Math.abs(a) > .005 ? 'acc mono' : 'dim mono');
  }));
  return s;
}
const cutoff28 = .30;
function plane28(v) {
  const plane = [[-.46, -.32], [-.46, .32], [.46, .32], [.46, -.32]].map(([u, w]) => C.proj([u, w, cutoff28], v));
  const outline = 'M' + plane.map(([u, w]) => u + ' ' + w).join('L') + 'Z';
  return S.path(outline, A28, 1.7, { dash: '7 6', fill: 'rgba(255,197,129,.063)', op: .8 });
}
// Reuse the table and lamp from the critical-set comparison. These models are
// 44 and 72 cm high. Each frame is fixed at its upright bounding-box centre.
let examples28;
function comparisons28() {
  if (!examples28) {
    const centred = (points, z0, scale) => points.map(([x, y, z]) =>
      ({ p: [(x - .24) * scale, (y - .24) * scale, (z - z0) * scale] }));
    examples28 = [centred(table15(2400), .22, 1), centred(lamp15(2400), .27, 4 / 3)];
  }
  return examples28;
}
const fade28 = (content, opacity) => opacity <= 0 ? '' : S.g(content, { attr: ` opacity="${opacity}"` });
// Undo the deck's cubic easing to schedule several reversible motions in a single beat.
function timing28(progress) {
  const time = progress < .5 ? Math.cbrt(progress / 4) : 1 - Math.cbrt((1 - progress) / 4);
  return (a, b) => easeS(clamp01((time - a) / (b - a)));
}
function height28(g, x, points, opacity = 1, reading = 1, solo = 0) {
  if (opacity <= 0) return '';
  const v = view28(x, 406 + 49 * solo, 448 + 93 * solo);
  C.drawPoints(g, v, q => q.p[2] > cutoff28 ? { c: '#ffc581', r: 2.85, a: opacity } :
    { c: '#79ddd2', r: 2.05, a: .85 * opacity }, points);
  const highest = Math.max(...points.map(q => q.p[2]));
  return fade28(plane28(v) + middle28(x, 140, '30 cm above centre', 23, 'acc') +
    fade28(middle28(x, 703, (100 * highest).toFixed(1) + ' cm', 42, highest > cutoff28 ? 'acc' : 'ink', 600) +
      middle28(x, 740, 'maximum height above centre', 23, 'q'), reading), opacity);
}
TALK.add({
  title: 'Why PointNet learns to align the cloud', minutes: 2, canvas: true,
  base: { compare: 0, turn: 0, correction: exampleAngle28, predict: 0, applied: 0 },
  beats: [
    { cue: 'Suppose we want to classify objects by height. Does any point reach more than 30 cm above the centre? Look at the chair. Which part clears the plane?', dur: 750 },
    { cue: 'Try the same cutoff on the table and the lamp. The table falls short. The chair and lamp clear it. If I turn the chair on its side, should its class change?', compare: 1, dur: 950 },
    { cue: 'Watch the copy on the right. We turn the same 3,090 points through 90°. The maximum falls from 42.5 to 24 cm. The chair still has its backrest, but the test misses it.', turn: 1, dur: 2700 },
    { cue: 'We want the decision to survive a change of pose. The T-Net reads the whole cloud and predicts a single matrix to align every point. It learns a useful alignment without guaranteeing exact invariance to every rotation.', predict: 1, dur: 550 },
    { cue: 'Apply the matrix. A partial correction brings the backrest above the plane again. Try zero, 78 and 90 degrees. The classification loss rewards a useful transform without supplying a correct angle. Learned alignment does not guarantee rotation invariance.', applied: 1, dur: 1750 },
  ],
  controls: [{ key: 'correction', label: 'Correction', type: 'choice', options: [[0, '0°'], [78, '78°'], [90, '90°']], x: 620, y: 604, b: 4 }],
  notes: 'A listener can use the fixed plane to tell a change of pose from a change of shape. The goal is a stable decision about the upright object when the sensor sees it from a new angle. The orange samples sit more than 30 cm above the centre of the original upright bounding box. These are synthetic point clouds. The low table is 44 cm high, the chair is 85 cm and the lamp is 72 cm. Each has its own centre, and all use the same scale and camera. We rotate the right copy about y without moving its centre. The left chair is a visual reference only. The displayed 3 × 3 matrix is a hand-picked illustration of what the input T-Net could predict. Read points as rows and multiply on the right. A 78° correction leaves a 12° tilt, yet the same detector responds to the back again. The T-Net learns from task loss without a reference pose. The matrix can stretch or shear. The two heights still differ, so distinguish the goal of geometric invariance from the learned approximation here. Next, locate the two transforms in the architecture.',
  sources: [['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — §4.2, Joint Alignment Network', 'https://arxiv.org/abs/1612.00593'],
    ['PointNet official code — models/transform_nets.py, input_transform_net and feature_transform_net', 'https://github.com/charlesq34/pointnet/blob/master/models/transform_nets.py']],
  html: () => S.open() + '<g id="height28"></g>' + S.close,
  draw(c) {
    const { compare, turn, correction, predict, applied } = c.p;
    const phase = timing28(turn);
    const solo = 1 - clamp01(1.8 * compare);
    const others = clamp01((compare - .35) / .65) * (1 - phase(0, .19));
    const move = phase(.15, .43), copy = phase(.32, .51), rotation = phase(.48, 1);
    const reading = clamp01(2 * compare - 1);
    let s = '';
    if (others > 0) {
      const [table, lamp] = comparisons28();
      s += height28(c.g, 275, table, others, reading);
      s += height28(c.g, 1325, lamp, others, reading);
    }
    s += height28(c.g, 800 - 466 * move, upright28, 1, reading, solo);
    if (copy > 0) {
      const turned = tip28(90 * rotation - applied * correction);
      s += height28(c.g, 1266, turned, copy);
      if (predict < .45) {
        s += fade28(S.path('M705 428 Q800 315 895 428', Q28, 3) + S.arrow(887, 419, 902, 436, Q28, 3, { head: 17 }) +
          middle28(800, 455, Math.round(90 * rotation) + '° turn', 31), copy * (1 - predict / .45));
      }
    }
    const choice = c.s.controls[0].els[0][1].parentElement;
    choice.style.visibility = applied === 1 ? 'visible' : 'hidden';
    if (predict > .45) {
      const reveal = (predict - .45) / .55;
      s += fade28(middle28(800, 268, 'Input T-Net', 38, 'ink', 600) +
        middle28(800, 312, Math.round(correction) + '° rotation', 24, 'q') +
        matrix28(800, 424, correction) +
        middle28(800, 552, 'One matrix for all 3,090 points', 24), reveal);
      s += fade28(middle28(800, 827, 'T-net solves geometric invariance', 31), reveal * clamp01(1 - 4 * applied));
    }
    if (applied > .65) {
      const result = correction === 0 ? 'Without alignment, the entire chair falls below the 30 cm threshold.' :
        correction === 90 ? 'A full correction restores the original height. Learned alignment can be less precise.' :
        'Even with 12° of tilt left, the same height test finds the backrest again.';
      s += fade28(middle28(800, 827, result, 31), clamp01((applied - .65) / .35));
    }
    c.q('#height28').innerHTML = s;
  },
});

// ---------- PointNet, Figure 2. The overview and the close-ups share one camera. ----------
const blocks28 = [
  // centre x, centre y, width, operation, widths
  [348, 323, 158, 'Input T-Net', '3 × 3'],
  [564, 323, 198, 'Shared MLP', '3 → 64 → 64'],
  [792, 323, 180, 'Feature T-Net', '64 × 64'],
  [1020, 323, 202, 'Shared MLP', '64 → 128 → 1024'],
  [1228, 323, 143, 'Max pool', 'over n points'],
  [1440, 323, 205, 'Classifier', '512 → 256 → k'],
  [818, 619, 242, 'Concatenate', '64 + 1024'],
  [1124, 619, 280, 'Per-point MLP', '512 → 256 → 128 → 128 → m'],
];
const edges28 = [0, 1, 2, 3, 4, 6];
function map28() {
  const boxes = blocks28.map(([x, y, w, title, sub], i) =>
    S.g(S.rect(x - w/2, y - 48, w, 96, 'var(--ground)', { stroke: 'currentColor', sw: 2, rx: 10 }) +
      middle28(x, y - 5, title, 25, 'ink', 600) + middle28(x, y + 28, sub, i === 7 ? 19 : 21, 'q'), { id: 'block28-' + i })).join('');
  const go = (a, b) => {
    const [x, y, w] = blocks28[a], [u, , ww] = blocks28[b];
    return S.arrow(x + w/2, y, u - ww/2 - 3, y, Q28);
  };
  const links = edges28.map(i => S.g(go(i, i + 1), { id: 'edge28-' + i })).join('');
  const branches = S.path('M564 373 V599 Q564 619 584 619 H647', Q28, 2.5) +
    S.arrow(647, 619, 694, 619) +
    S.path('M1228 373 V481 Q1228 501 1208 501 H838 Q818 501 818 521 V535', Q28, 2.5) +
    S.arrow(818, 535, 818, 568);
  const extras = S.arrow(226, 323, 265, 323) + middle28(134, 487, '3,090 × 3', 24, 'teal') +
    middle28(1440, 238, '“chair”', 34, 'acc') +
    middle28(564, 235, 'n × 64', 23, 'teal') + middle28(1020, 235, 'n × 1024', 23, 'teal') +
    middle28(1228, 235, '1024', 23, 'acc') + middle28(818, 714, 'n × 1088', 23, 'teal') +
    S.arrow(1264, 619, 1312, 619) + middle28(1423, 776, 'One part per point', 23, 'q');
  return S.open() +
    '<defs><clipPath id="bounds28"><rect id="crop28" width="1600" height="900"/></clipPath></defs>' +
    '<g clip-path="url(#bounds28)"><g id="map28">' + S.g(links, { id: 'links28' }) +
    S.g(branches + extras, { id: 'extras28' }) + boxes + '</g></g><g id="example28"></g>' + S.close;
}
function camera28(c) {
  const { cx, cy, focus } = c.p;
  // Pull back to the fork in the diagram when moving between the two heads.
  const crossing = Math.min(focus[5], focus[6]);
  const zoom = Math.min(c.p.zoom, 1 - clamp01(crossing / .18));
  const z = clamp01(zoom / .78), scale = 1 + .54 * z;
  const dx = (800 - cx * 1.54) * z, dy = (116 - cy * 1.54) * z;
  c.q('#map28').setAttribute('transform', `translate(${dx} ${dy}) scale(${scale})`);
  c.q('#crop28').setAttribute('height', 900 - 680 * z);
  c.q('#extras28').style.opacity = 1 - clamp01(3 * z);
  c.q('#links28').style.opacity = 1 - .77 * z;
  for (const i of edges28) {
    c.q('#edge28-' + i).style.opacity = 1 - z + z * Math.max(focus[i], focus[i + 1]);
  }
  blocks28.forEach(([x, y], i) => {
    const distance = Math.hypot(x - cx, y - cy), block = c.q('#block28-' + i);
    const active = z * clamp01(1 - distance / 180);
    block.style.color = active > .5 ? A28 : 'var(--rule)';
    block.style.opacity = 1 - z + active + .4 * (z - active) * clamp01((380 - distance) / 135);
  });
  if (z < .34) {
    const a = 1 - clamp01(3 * z);
    c.g.save(); c.g.translate(dx, dy); c.g.scale(scale, scale);
    C.drawPoints(c.g, C.view({ ox: 134, oy: 323, yaw: .5, scale: 232 }), () => ({ c: '#79ddd2', r: 1.55, a }));
    C.drawPoints(c.g, C.view({ ox: 1423, oy: 619, yaw: .5, scale: 220 }), q => ({ c: C.partColor[q.part], r: 1.55, a }));
    c.g.restore();
  }
  return zoom;
}

// Transparent examples of the operations, not outputs of a trained checkpoint.
// Each row starts with scaled x, z and y. The other 61 channels are fixed ReLUs.
const rows28 = [319, 1564, 1795];
const local28 = C.pts.map(({p: [x, y, z]}) => {
  const a = x / .48, b = z / .85, d = y / .48;
  return [a, b, d, ...Array.from({length:61}, (_, i) =>
    Math.max(0, .25 + .55 * (a * Math.cos(i) + b * Math.sin(2*i) + d * Math.cos(3*i))))];
});
// Example feature transform exchanges channels 1 and 2 and leaves the rest fixed.
// Three of the later channels respond to high points, seat height, and low points.
const transformed28 = local28.map(([u, v, ...rest]) => [v, u, ...rest]);
// A score above 0.5 is the same test as crossing the 30 cm plane.
const heightScore28 = z => clamp01(.5 + (z - cutoff28) / .25);
const response28 = transformed28.map(([height]) => {
  const z = height * .85;
  return [heightScore28(z - centre28[2]), Math.max(0, 1 - Math.abs(z - .414) / .08), Math.max(0, 1 - z / .36)];
});
const pool28 = [0, 1, 2].map(j => response28.reduce((best, row, i) => row[j] > response28[best][j] ? i : best, 0));
const maxima28 = pool28.map((i, j) => response28[i][j]);
const parts28 = ['back', 'seat', 'leg'], hues28 = ['teal', 'blue', 'pink'];
const caption28 = [
  '',
  'Embed information',
  'The second T-Net aligns feature channels while the 3D points stay fixed.',
  'Each of the 1,024 channels can respond to a different pattern.',
  'Each channel keeps its highest score across all 3,090 points.',
  'Our 30 cm test mistakes the sideways chair for a stool. Alignment fixes that error.',
  'Every point keeps its own features and gets the same summary of the chair.',
  'A shared MLP predicts a part label for each point.',
];
const pointer28 = (x, y, r = 10) =>
  S.circle(x, y, r + 1, 'var(--ground)', { stroke: 'var(--ink)', sw: 2 }) + S.circle(x, y, r - 4, A28);
const line28 = (x, y, text) => middle28(x, y, text, 24, 'q');
// A miniature PointNet. Each column in this small feature grid contributes
// its actual maximum to the strip. The dense head and rotation are schematic.
const miniFeatures28 = Array.from({ length: 11 }, (_, row) => {
  const [x, y, z] = input28[row * 277 + 5].p;
  return Array.from({ length: 8 }, (_, j) => Math.max(0,
    .25 + x * Math.cos(j * 2.4) + y * Math.sin(j * 2.4) + z * Math.cos(1.7 * j)));
});
const miniMax28 = miniFeatures28[0].map((_, j) => Math.max(...miniFeatures28.map(row => row[j])));
function miniPointNet28() {
  const y = 505;
  let s = S.path('M435 372v-26H1110v26', Q28, 2) +
    middle28(772, 322, 'PointNet', 32, 'ink', 600);
  for (const [left, right] of [[374, 424], [623, 689], [873, 931], [1117, 1182]]) {
    s += S.arrow(left, y, right, y);
  }
  miniFeatures28.forEach((row, i) => row.forEach((value, j) => {
    const winner = value === miniMax28[j];
    s += S.rect(446 + j * 20, y - 98 + i * 18, 16, 15, winner ? A28 : T28,
      { op: winner ? 1 : .1 + .8 * value / miniMax28[j], rx: 2 });
  }));
  miniMax28.forEach((value, j) => {
    s += S.rect(704 + j * 20, y - 12, 16, 24, A28, { op: .5 + .5 * value, rx: 2 });
  });
  // The last layer has nine outputs. Hidden layer widths are abbreviated.
  const nodes = [7, 5, 9].map((n, i) =>
    Array.from({ length: n }, (_, j) => [950 + 72 * i, y + (j - (n - 1) / 2) * (i === 1 ? 33 : 23)]));
  for (let i = 1; i < nodes.length; i++) {
    for (const [a, b] of nodes[i - 1]) for (const [x, yy] of nodes[i]) {
      s += S.line(a, b, x, yy, 'var(--rule)', 1.35);
    }
  }
  nodes.forEach((layer, i) => layer.forEach(([x, yy]) => {
    s += S.circle(x, yy, 6.5, i === 2 ? A28 : T28);
  }));
  return s + line28(524, 684, 'Shared MLP') + line28(782, 684, 'Max pool') + line28(1022, 684, 'Dense layers');
}
const miniDiagram28 = miniPointNet28();
function zoomInput28(g, p) {
  const { reshape, applyMatrix } = p;
  const t = timing28(applyMatrix);
  const move = t(.12, .5), reveal = t(.38, .58), rotate = t(.54, 1);
  const x = 201 + 70 * move, scale = 304 + 83 * move;
  const y = 505 - 30 * move;
  C.drawPoints(g, view28(x, y, scale), () => ({ c: '#79ddd2', r: 1.7 + .25 * move }), input28);
  let s = fade28(miniDiagram28 + line28(201, 684, '3,090 × 3'), 1 - t(0, .2));
  const mx = 1360 - 560 * move;
  s += matrix28(mx, y, exampleAngle28, reshape);
  s += fade28(line28(mx, 684, '78° rotation'), reshape * (1 - move));
  if (reveal > 0) {
    const turned = tip28(90 - exampleAngle28 * rotate);
    C.drawPoints(g, view28(1330, 475, 387), q => ({
      c: q.p[2] > cutoff28 ? '#ffc581' : '#79ddd2', r: 1.95, a: reveal
    }), turned);
    s += fade28(S.arrow(495, 475, 603, 475) + S.arrow(997, 475, 1097, 475) +
      line28(271, 715, '90° tilt') + line28(800, 715, '78° rotation') +
      line28(1330, 715, Math.round(90 - exampleAngle28 * rotate) + '° tilt'), reveal);
  }
  return s;
}
function zoomRows28(g, stage) {
  const v = C.view({ ox: 310, oy: 478, yaw: .5, scale: 432 });
  C.drawPoints(g, v, () => ({ c: '#518782', r: 2 }));
  const headings = stage === 1 ? ['Coordinates (m)', '64 example features'] :
    stage === 2 ? ['Channels 1 and 2', 'After a channel swap'] : ['Local · 64', 'Global · 1024'];
  let s = line28(791, 292, headings[0]) + line28(1270, 292, headings[1]);
  rows28.forEach((i, index) => {
    const p = C.pts[i].p, f = local28[i], y = 367 + index * 121;
    const [u, w] = C.proj(p, v);
    s += S.path(`M${u} ${w} L540 ${y} H612`, Q28, 1.65, { op: .68 }) + pointer28(u, w);
    if (stage === 1) {
      s += middle28(791, y + 9, p.map(t => t.toFixed(2)).join('  '), 25, 'mono ink') +
        S.arrow(965, y, 1020, y);
      f.forEach((a, j) => { s += S.rect(1046 + j * 7, y - 26, 5.8, 52, T28, { op: .11 + .89 * clamp01(a) }); });
    } else if (stage === 2) {
      for (let j = 0; j < 2; j++) {
        const from = 707 + j * 167, to = 1354 - j * 167, color = j ? 'var(--blue)' : T28;
        for (const x of [from, to]) s += S.rect(x - 66, y - 28, 132, 56, color, { rx: 3, op: .1 }) +
          middle28(x, y + 10, f[j].toFixed(2), 29, j ? 'blue mono' : 'teal mono');
      }
      s += S.arrow(985, y - 22, 1071, y + 22, T28, 2.6) + S.arrow(985, y + 22, 1071, y - 22, 'var(--blue)', 2.6);
    } else {
      s += middle28(984, y + 9, '+', 31);
      [f.slice(0, 3), maxima28].forEach((values, col) => {
        const x = col ? 1270 : 791;
        s += S.rect(x - 158, y - 28, 316, 56, col ? A28 : T28, { op: .11, rx: 3 }) +
          middle28(x, y + 9, values.map(t => t.toFixed(2)).join('  ') + ' …', 23, col ? 'mono acc' : 'mono teal');
      });
    }
  });
  if (stage === 2) s += line28(1030, 710, 'Example swap in a 64 × 64 transform');
  if (stage === 6) s += middle28(1030, 710, '1,088 features per point', 28);
  return s;
}
function zoomChannels28(g, max) {
  return ['High points', 'Near seat height', 'Low points'].map((label, j) => {
    const x = 315 + 485 * j, v = C.view({ ox: x, oy: 463, yaw: .5, scale: 345 });
    C.drawPoints(g, v, q => {
      const value = response28[q.i][j];
      return value > .03 ? { c: '#ffc581', r: 1.6 + value, a: .24 + .76 * value } :
        { c: '#79ddd2', r: 1.6, a: .36 };
    });
    const [u, w] = C.proj(C.pts[pool28[j]].p, v);
    return line28(x, 258, label) + (max ? pointer28(u, w, 12) + middle28(x, 711, 'max  ' + maxima28[j].toFixed(2), 30, 'acc mono') : '');
  }).join('') + (!max ? line28(800, 714, 'Three example channels. Brighter points score higher.') : '');
}
const stool28 = upright28.filter(q => C.pts[q.i].part !== 'Back');
function zoomHead28(g) {
  // Hold the camera and threshold fixed. First change the pose, then show the upright stool.
  return [input28, corrected28, stool28].map((points, j) => {
    const height = Math.max(...points.map(q => q.p[2]));
    const score = heightScore28(height);
    const x = 315 + j * 485, v = view28(x, 449, 316);
    C.drawPoints(g, v, q => ({ c: q.p[2] > cutoff28 ? '#ffc581' : '#79ddd2', r: 1.85 }), points);
    return plane28(v) + line28(x, 253, ['Sideways chair', 'After alignment', 'Stool'][j]) +
      line28(x, 657, (height * 100).toFixed(1) + ' cm  ·  score ' + score.toFixed(2)) +
      middle28(x, 713, score > .5 ? '“chair”' : '“stool”', 39, 'acc', 600);
  }).join('');
}
function zoomParts28(g) {
  const v = C.view({ ox: 636, oy: 481, scale: 465, yaw: .5 });
  C.drawPoints(g, v, q => ({ c: C.partColor[q.part], r: 2.22 }));
  let s = '';
  rows28.forEach((i, j) => {
    const [x,y] = C.proj(C.pts[i].p, v), yy = 326 + 160*j, color = C.partColor[C.pts[i].part];
    s += S.path(`M${x} ${y} L926 ${yy} H1010`, color, 2) +
      S.circle(x, y, 8, 'var(--ground)', { stroke: color, sw: 3 }) +
      S.text(1038, yy + 11, parts28[j], { size: 36, cls: hues28[j] });
  });
  return s;
}

// Stay on the feature T-Net while inspecting two channels of its 64 × 64
// transform. The other 62 form an identity block, so the 2D penalty is exact.
const study28 = [
  { cue: 'We just swapped two features on every point. What stops a learned matrix from flattening them into one? The chair example used three coordinates. Here A acts on 64 learned features. Keep 62 fixed and start the other two at the identity. The circle tests lengths and the F marks orientation.', study: 1, dur: 750 },
  { cue: 'Turn the two feature axes through the same 78° we used for the chair. The F turns, yet the circle stays round. The rows of A still have unit length and are perpendicular. AAᵀ is the identity and the penalty stays zero throughout the turn.', angle: exampleAngle28, dur: 1350 },
  { cue: 'Double the first channel. The circle stretches into an ellipse. The first diagonal entry of AAᵀ is now four. The squared difference from one is nine. This penalty discourages distortion during training.', angle: 0, stretch: 2, dur: 1500 },
  { cue: 'Return to the channel swap. It reflects the F across the diagonal and preserves every length. That earns zero penalty too. The penalty is soft, so training can also accept some distortion. Now follow the aligned features into the next shared MLP.', angle: 90, stretch: 1, flip: -1, dur: 1550 },
];
function studyHTML28() {
  return '<div id="study28" hidden>' +
    h.at(68, 265, h.tex(String.raw`X'=X\,T_{3}\qquad H'=H\,A_{64}`, { cls: 'sm' }), { w: 640 }) +
    h.at(68, 601, h.tex(String.raw`L_{\text{reg}}=\lVert I-AA^{\top}\rVert_F^{2}`, { cls: 'sm' }), { w: 640 }) +
    S.open() + '<g id="studyPlot28"></g>' + S.close + '</div>';
}
function drawStudy28(c, opacity) {
  const panel = c.q('#study28');
  panel.hidden = opacity <= 0;
  if (panel.hidden) return;
  panel.style.opacity = opacity;
  const { angle, stretch, flip } = c.p;
  const co = Math.cos(rad28(angle)), si = Math.sin(rad28(angle));
  // Points are row vectors. Parametrize the angle so pure rotation stays
  // orthogonal on every animation frame, including during reverse playback.
  const a = stretch * co, b = stretch * si, d = -flip * si, e = flip * co;
  const error = (a*a + b*b - 1)**2 + 2*(a*d + b*e)**2 + (d*d + e*e - 1)**2;
  const ox = 1110, oy = 492, r = 165;
  const project = ([x,y]) => [ox + r*(x*a + y*d), oy - r*(x*b + y*e)];
  const curve = points => 'M' + points.map(v => project(v).join(' ')).join('L');
  let s = S.line(ox - 382, oy, ox + 382, oy, 'var(--faint)', 2) +
    S.line(ox, oy - 245, ox, oy + 245, 'var(--faint)', 2) +
    S.circle(ox, oy, r, 'none', { stroke: 'var(--rule)', sw: 2, dash: '6 7' });
  const circle = Array.from({length: 97}, (_, i) => [Math.cos(i*Math.PI/48), Math.sin(i*Math.PI/48)]);
  s += S.path(curve(circle), T28, 4);
  for (const stroke of [[[-.28,-.5],[-.28,.5],[.34,.5]],[[-.28,.05],[.18,.05]]]) {
    s += S.path(curve(stroke), A28, 7);
  }
  s += line28(388, 375, 'Feature channels 1 and 2') +
    S.path('M260 401h-14v129h14 M516 401h14v129h-14', Q28, 2.5);
  [a,b,d,e].forEach((value, i) => {
    const str = Math.abs(value) < .005 ? '0' : fmt.minus(value.toFixed(2));
    s += middle28(323 + (i % 2)*130, 448 + Math.floor(i / 2)*57, str, 28, 'mono ink');
  });
  const name = flip === -1 ? 'Channel swap · reflection' : stretch === 2 ? 'Stretch ×2' :
    angle === exampleAngle28 && stretch === 1 ? '78° rotation' : angle === 0 && stretch === 1 ? 'Identity' : '';
  s += middle28(ox, 753, name, 27, 'q') +
    line28(326, 712, 'Penalty') +
    S.g(middle28(448, 721, error.toFixed(1), 50, error < .05 ? 'teal' : 'acc', 600), { id: 'pen14' }) +
    middle28(800, 835, 'Points are processed using the same transformation', 31);
  c.q('#studyPlot28').innerHTML = s;
}

const cues28 = [
  'The input T-Net is a small PointNet. Follow the highlighted maximum of each column into the pooled vector. The dense layers predict nine numbers. Watch them form the 3 × 3 matrix from the chair example. Here it represents a rotation. The learned matrix can also stretch or shear.',
  'For the next examples, use the upright chair in its original frame. Follow three actual samples. One shared MLP uses the same weights to turn each point’s three coordinates into 64 features. Brighter marks mean a stronger response in that feature channel.',
  'The second T-Net sees all 64-dimensional rows and predicts one 64 × 64 matrix. Swapping two channels is an easy example to see. The same swap happens in every row. Imagine the height cue appears in channel two in this pose. Moving it to channel one lets the next layer look in the same place across poses. A learned matrix can mix many channels.',
  'The next shared MLP widens each row to 1,024 channels. These three simple responses use height. A learned network chooses its own features.',
  'For each channel, ring a point that supplies its highest score. Only the scores go into the pooled vector. There is now one number per channel, independent of the order of the rows.',
  'Here is the payoff for aligning the chair. The toy classifier predicts chair if the height score exceeds 0.5, meaning a point cleared our 30 cm plane. Before alignment it calls the chair a stool. A partial correction is enough for it to tell the two objects apart. The actual fully connected classifier uses the entire vector and learns its class scores.',
  'For segmentation we still need point identity. Join the local 64 to a copy of the global 1,024 for each original row. Read the first three entries of each side.',
  'A shared per-point MLP reads each combined row and gives it a part score for each possible label. The example colours are the same generated labels we started with.',
];
TALK.add({
  title: 'The architecture, end to end', minutes: 12, canvas: true,
  base: { zoom: 0, reshape: 0, applyMatrix: 0, study: 0, angle: 0, stretch: 1, flip: 1,
    cx: blocks28[0][0], cy: blocks28[0][1], focus: blocks28.map(() => 0) },
  beats: [
    { cue: 'Locate the two transforms. Follow the main path to a class label, then find the branch that keeps a feature row for each point.', dur: 860 },
    ...blocks28.flatMap(([cx, cy], i) => {
      const block = { cue: cues28[i], zoom: 1, cx, cy, focus: blocks28.map((_, j) => +(i === j)),
        dur: i === 6 ? 1750 : i === 0 || i === 5 ? 1000 : 740 };
      if (i === 2) return [block, ...study28];
      if (i !== 0) return [block];
      return [
        { ...block, demo: { key: 'reshape', seq: [0, 0, 1], dur: 1350 } },
        { cue: 'Multiply every point by the same matrix. We started with a 90° tilt and predicted a 78° correction. The remaining 12° is fine for our height test. Classification errors train this little PointNet without a target angle.', reshape: 1, applyMatrix: 1, dur: 2100 },
      ];
    }),
    { cue: 'Find where the point axis disappears, and where the segmentation branch gets it back. Next, those two heads side by side: one label for the set, or one for every point.', zoom: 0, focus: blocks28.map(() => 0), dur: 880 },
  ],
  notes: 'Walk Figure 2 of Qi et al. from input to output. The first T-Net predicts a coordinate transform for the set and the second predicts a feature transform. The inset shows eight example channels on eleven sampled rows, with one maximum highlighted per channel. The input transform in the reference implementation uses shared layers of width 64, 128 and 1,024, max pooling and dense layers of width 512 and 256. The last nine outputs include an identity bias and reshape into a 3 × 3 matrix. The hidden layers are drawn schematically. Each has a max pool inside it, so a transformed row can already depend on the whole set. The main max then reduces the point axis to a single vector. The classification head uses 512 and 256 hidden units before k class scores. For segmentation the schematic combines 64 local and 1,024 global features and predicts m scores per point. The examples use the synthetic chair, a hand-chosen rotation, illustrative fixed features, a two-channel swap and a toy chair versus stool rule. These show what the operations do. No trained weights were used. Pause at the feature T-Net for the four views of regularization. A acts on features, whose axes need not correspond to physical directions. Only the first two channels change here. The displayed loss is the squared Frobenius norm in Equation 2. The orange F distinguishes rotation from reflection. The final reflection exchanges the same two channels as the preceding table. An orthogonality penalty encourages the network to preserve distances and information. It cannot guarantee exact rotation invariance or a unique alignment. As a numerical check, setting all 64 channels to zero gives a penalty of 64. The original classification code uses tf.nn.l2_loss, half the sum of squared entries across the batch, with weight 0.001. Averaging over examples changes the effective weight.',
  sources: [
    ['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — Fig. 2 and §4.2, Eq. 2', 'https://arxiv.org/abs/1612.00593'],
    ['PointNet official code — models/transform_nets.py, input_transform_net', 'https://github.com/charlesq34/pointnet/blob/master/models/transform_nets.py'],
    ['PointNet official code — models/pointnet_cls.py', 'https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py'],
  ],
  html: () => map28() + studyHTML28(),
  draw(c) {
    const zoom = camera28(c);
    const { focus } = c.p, layer = c.q('#example28');
    const active = focus.indexOf(Math.max(...focus));
    const inView = clamp01((zoom - .78) / .22);
    // A study belongs only to the feature-transform block. Keep the camera
    // still and crossfade its table before advancing to the next shared MLP.
    const study = c.p.study;
    drawStudy28(c, clamp01((study - .5) * 2) * clamp01((focus[2] - .5) * 2) * inView);
    if (zoom <= .78 || (active === 2 && study >= .5)) { layer.replaceChildren(); return; }
    const tableAlpha = active === 2 ? clamp01(1 - 2 * study) : 1;
    const alpha = clamp01((focus[active] - .5) * 2) * inView * tableAlpha;
    // Keep the same cloud in place when only the feature readout changes.
    const sameCloud = (active === 1 || active === 2) ? focus[1] + focus[2] :
      (active === 3 || active === 4) ? focus[3] + focus[4] : 0;
    const cloudAlpha = Math.max(alpha, clamp01((sameCloud - .5) * 2) * tableAlpha);
    const g = c.g;
    const detail = active === 0 ? zoomInput28(g, c.p) :
      active === 3 || active === 4 ? zoomChannels28(g, active === 4) :
      active === 5 ? zoomHead28(g) :
      active === 7 ? zoomParts28(g) : zoomRows28(g, active);
    layer.style.opacity = alpha;
    layer.innerHTML = detail + (caption28[active] ? middle28(800, 813, caption28[active], 31) : '');
    if (cloudAlpha < 1) {
      g.save(); g.globalCompositeOperation = 'destination-in';
      g.globalAlpha = cloudAlpha; g.fillStyle = '#fff'; g.fillRect(0, 0, c.W, c.H); g.restore();
    }
  },
});

// ---------- 16 · Classification and segmentation need different heads ----------
const blk = (x, y, w, hh, col, lab, sub, o = {}) => S.g(S.rect(x, y, w, hh, col, { rx: 4, op: .85 }) + S.text(x + w / 2, y + hh + 34, lab, { size: 24, anchor: 'middle', cls: 'ink' }) + (sub ? S.text(x + w / 2, y + hh + 64, sub, { size: 21, anchor: 'middle' }) : ''), o);
TALK.slide(5, {
  fix: [["Do not silently substitute the schematic dimensions when reproducing that code.", "Do not silently substitute the schematic dimensions when reproducing that code; this is notes-only detail, so mention it only if someone asks about reproduction."], ["Next we trace how training gradients reach those shared weights.", "Next, test max pooling on four points from this same chair."]],
  beats: [
    { cue: 'So far, one label per chair. Segmentation needs one per point. Classification: one global vector, one label per set.' },
    { cue: 'Segmentation keeps a row per point: concatenate local 64 with the broadcast global 1024.' },
    { cue: 'Permute the input rows and the output labels permute the same way: equivariance.' },
  ],
  html: () => S.open() +
    blk(100, 150, 300, 40, 'var(--accent)', 'global 1024', '') + S.arrow(420, 170, 500, 170, 'var(--quiet)') + blk(520, 150, 220, 40, 'var(--blue)', '512 → 256', '') + S.arrow(760, 170, 840, 170, 'var(--quiet)') + blk(860, 150, 60, 40, 'var(--ink)', 'K', 'one label per set') +
    S.g(blk(100, 400, 90, 300, 'var(--teal)', 'local', 'N × 64') + S.text(215, 560, '+', { size: 44, anchor: 'middle', cls: 'ink' }) +
      blk(240, 400, 300, 300, 'var(--accent)', 'global, repeated', 'N × 1024') + S.text(570, 560, '=', { size: 44, anchor: 'middle', cls: 'ink' }) +
      blk(600, 400, 390, 300, 'var(--quiet)', 'N × 1088', '') + S.arrow(1010, 550, 1090, 550, 'var(--quiet)') +
      blk(1110, 400, 160, 300, 'var(--blue)', 'shared MLP', '512→256→128→128') + S.arrow(1290, 550, 1370, 550, 'var(--quiet)') +
      blk(1390, 400, 60, 300, 'var(--ink)', 'N × M', 'label per point'), { b: 1 }) +
    S.close +
    h.at(1000, 160, h.tex(String.raw`f(PX)=P\,f(X)`), { b: 2 }) +
    h.at(1000, 250, 'Each row keeps its own local features,<br>so a shared global vector does not<br>give every point the same label.', { cls: 'small q', b: 2 }),
});

// ---------- 15 · Exercise: max pooling and critical points, on the chair ----------
// Four real chair points through three per-point features anyone can read off the
// geometry; the channelwise max is computed live, so every claim is checkable.
const EX15 = [
  ['A', 319, 'top of the backrest', [18, -28]],
  ['B', 1564, 'front corner of the seat', [-52, 10]],
  ['C', 853, 'middle of the seat', [34, -24]],
  ['D', 1795, 'bottom of a front leg', [-48, 26]],
];
const E15 = [.90, .05, 1.00]; // a stray return, about a metre off the chair
const h15 = p => [p[2], p[0], Math.hypot(p[0] - C.centroid[0], p[1] - C.centroid[1], p[2] - C.centroid[2])];
const MX15 = 740, MY15 = 270, RW = 74, CW15 = 170;
TALK.add({
  title: 'Which points carry the max?', minutes: 8, canvas: true,
  base: { ord: [0, 1, 2, 3], pres: [1, 1, 1, 1], stray: 0, showMax: [0, 0, 0], crit: 0 },
  beats: [
    { cue: 'Four marked chair points, and three channels that each ask one question of a single point: how high is it (z), how far sideways (x), how far from the chair’s centre. The set’s summary is the channelwise max. Predict each channel’s winner before revealing.' },
    { cue: 'Start with z. A is at the top of the backrest, 0.85 m above the floor. Which point sticks out farthest along x?', showMax: [1, 0, 0], dur: 280 },
    { cue: 'D wins x at 0.46 m. Now consider distance from the centre in all three dimensions. Can the same point win twice?', showMax: [0, 1, 0], dur: 280 },
    { cue: 'D also lies farthest from the centre, 0.56 m away. Watch what happens to these three answers when the rows move.', showMax: [0, 0, 1], dur: 280 },
    { cue: 'Read all three maxima together as the rows change order. The chair stays fixed and every maximum keeps its value.', ord: [2, 0, 3, 1], showMax: [1, 1, 1], dur: 1200 },
    { cue: 'Delete C, the seat-middle point: all three maxima are untouched. The summary never saw C — it wins nothing.', pres: [1, 1, 0, 1] },
    { cue: 'Restore C and remove D. B now reaches farthest sideways at 0.44 m. A is farthest from the centre at 0.45 m. Removing one point changed two maxima.', pres: [1, 1, 1, 0] },
    { cue: 'Restore D, and let one stray return appear a metre off the chair: E hijacks all three channels at once. Max is robust to losing points, not to gaining junk.', pres: [1, 1, 1, 1], stray: 1, dur: 900 },
    { cue: 'Drop the stray and ring the winners: {A, D} is a critical set — keep those two and every maximum survives. Now hand it over: click rows on and off.', stray: 0, crit: 1 },
  ],
  notes: 'This is the max-pool theorem rehearsed on the object itself, with features honest enough to check by eye. The three channels are a stand-in for learned ones: height z, sideways position x, and distance from the chair’s centroid — each is a per-point function, exactly the shape of one PointNet channel, and the room can verify every number against the marked chair. Invite a prediction before each reveal. In steps 2–4, highlight just one column and its winning point. A wins height at 0.85 m. D wins both sideways position at 0.46 m and distance from the centre at 0.56 m. Step 5 combines the maxima and reorders the rows. In steps 6–7 remove C, then restore it and remove D. Removing C changes nothing. Without D, B wins sideways position at 0.44 m and A wins distance from the centre at 0.45 m. In step 8 a stray return takes all three maxima. Step 9 identifies the critical set {A, D}. Toggle rows to see which points preserve the original summary. Next, repeat the experiment with 1,024 fixed example channels on four objects.',
  sources: [['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — §5.3 and Thm. 2', 'https://arxiv.org/abs/1612.00593']],
  html: () => {
    let s = S.open();
    [['z', 'height'], ['x', 'sideways'], ['‖p − c‖', 'from centre']].forEach(([t, sub], j) => {
      s += S.text(MX15 + 150 + j * CW15, MY15 - 62, t, { size: 28, anchor: 'middle', cls: 'mono' });
      s += S.text(MX15 + 150 + j * CW15, MY15 - 30, sub, { size: 19, anchor: 'middle', cls: 'q' });
    });
    s += S.line(MX15 - 40, MY15 - 10, MX15 + 160 + 2.6 * CW15, MY15 - 10, 'var(--rule)', 2);
    s += `<g id="rows15"></g>` + S.close;
    return s + EX15.map(([n], i) => `<button class="abs btn" data-i id="tog15${i}" style="width:560px;height:64px;opacity:0" aria-label="Toggle point ${n}"></button>`).join('') +
      h.at(MX15, 790, h.tex(String.raw`g_c=\max_{i} h_c(x_i)\qquad g(PX)=g(X)`, { cls: 'sm' }), { b: 4 }) +
      h.at(70, 730, '', { cls: 'take', w: 480, b: 5, id: 'take15' });
  },
  enter(c) {
    EX15.forEach((_, i) => { c.q('#tog15' + i).onclick = e => { e.stopPropagation(); TALK.cur.pres = TALK.cur.pres.map((v, k) => k === i ? (v > .5 ? 0 : 1) : v); TALK.redraw(); }; });
  },
  draw(c) {
    const p = c.p, g = c.g; let s = '';
    const v = C.view({ ox: 330, oy: 500, scale: 380 });
    const H = EX15.map(([, i]) => h15(C.pts[i].p)), HE = h15(E15);
    const rows = EX15.map(([n], i) => ({ n, i, h: H[i], on: p.pres[i] > .5 }));
    if (p.stray > .5) rows.push({ n: 'E', i: 4, h: HE, on: true, stray: true });
    const live = rows.filter(r => r.on);
    const mx = [0, 1, 2].map(j => live.length ? Math.max(...live.map(r => r.h[j])) : -1);
    const base = [0, 1, 2].map(j => Math.max(...H.map(hh => hh[j])));
    // Use the same reveal mask for the table, the max row and the rings on the chair.
    const shown = p.showMax.map(value => value > .5);
    const winners = live.filter(r => r.h.some((x, j) => shown[j] && x === mx[j]));
    const wn = winners.map(r => r.n);
    const keep = wn.length < 3 ? wn.join(' and ') : wn.slice(0, -1).join(', ') + ' and ' + wn.at(-1);
    const takeaway = p.crit <= .5 ? 'Missing or stray points<br><b>can change the maxima.</b>' :
      wn.length ? `<b>Critical point set</b><br>Keep ${keep} to preserve all three maxima.` : 'Select a row to compute the maxima.';
    const result = c.q('#take15');
    if (result && result.innerHTML !== takeaway) result.innerHTML = takeaway;
    // the chair, with the four points marked and winners ringed
    const sel = new Map(EX15.map(([n, i], k) => [i, k]));
    C.drawPoints(g, v, q => sel.has(q.i) ? null : { c: '#3d5552', r: 1.6 });
    EX15.forEach(([n, pi, , off], k) => {
      const [sx, sy] = C.proj(C.pts[pi].p, v), on = p.pres[k] > .5;
      const isWin = winners.some(r => r.i === k);
      g.globalAlpha = on ? 1 : .25;
      g.fillStyle = '#f2f0e9'; g.beginPath(); g.arc(sx, sy, 5, 0, 7); g.fill();
      if (isWin) { g.strokeStyle = '#ffd54a'; g.lineWidth = 2.5; g.beginPath(); g.arc(sx, sy, 11, 0, 7); g.stroke(); }
      g.fillStyle = isWin ? '#ffd54a' : '#f2f0e9'; g.font = '600 27px "Fira Sans", sans-serif';
      g.fillText(n, sx + off[0], sy + off[1] * .55);
      g.globalAlpha = 1;
    });
    if (p.stray > .01) { // the stray return, floating off the chair
      const [sx, sy] = C.proj(E15, v);
      g.globalAlpha = Math.min(1, p.stray);
      g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(sx, sy, 6, 0, 7); g.fill();
      g.font = '600 27px "Fira Sans", sans-serif'; g.fillText('E', sx + 16, sy + 2);
      g.globalAlpha = 1;
    }
    // the matrix
    rows.forEach(r => {
      const y = MY15 + 40 + (r.stray ? 4.4 * RW : p.ord[r.i] * RW), op = r.stray ? p.stray : .12 + .88 * p.pres[r.i];
      s += S.text(MX15, y, r.n, { size: 34, cls: r.stray ? 'red' : 'ink', attr: ` opacity="${op}"` });
      r.h.forEach((x, j) => {
        const win = shown[j] && r.on && x === mx[j];
        s += S.text(MX15 + 150 + j * CW15, y, x.toFixed(2), { size: 32, anchor: 'middle', cls: (win ? 'acc' : r.stray ? 'red' : 'ink') + ' mono', weight: win ? 600 : 400, attr: ` opacity="${op}"` });
      });
      if (p.crit > .5 && !r.stray && r.on && winners.some(w => w.i === r.i))
        s += S.rect(MX15 - 30, y - 42, 580, 60, 'none', { stroke: 'var(--accent)', sw: 2.5, rx: 8 });
      if (!r.stray) { const bt = c.q('#tog15' + r.i); if (bt) { bt.style.left = (MX15 - 40) + 'px'; bt.style.top = (y - 46) + 'px'; } }
    });
    const ym = MY15 + 40 + (p.stray > .5 ? 5.4 : 4.6) * RW;
    s += S.line(MX15 - 40, ym - 52, MX15 + 160 + 2.6 * CW15, ym - 52, 'var(--rule)', 2);
    s += S.text(MX15, ym, 'max', { size: 30 });
    mx.forEach((x, j) => {
      const value = shown[j] ? (live.length ? x.toFixed(2) : '—') : '?';
      const cls = shown[j] && x !== base[j] ? 'red' : !shown[j] && shown.some(Boolean) ? 'q' : 'acc';
      s += S.text(MX15 + 150 + j * CW15, ym, value, { size: 38, anchor: 'middle', weight: 600, cls: cls + ' mono' });
    });
    c.q('#rows15').innerHTML = s;
  },
});

// ---------- 15b · Critical points and upper bounds (PointNet, Theorem 2) ----------
const lcg15 = s => { let x = s; return () => (x = x * 48271 % 2147483647) / 2147483647; };
function boxes15(boxes, n, rnd) { // area-weighted samples on box surfaces
  const faces = [];
  for (const [o, s] of boxes) for (let ax = 0; ax < 3; ax++) for (const sg of [0, 1]) {
    const ot = [0, 1, 2].filter(d => d !== ax);
    faces.push({ o, s, ax, sg, ot, A: s[ot[0]] * s[ot[1]] });
  }
  const tot = faces.reduce((t, f) => t + f.A, 0), out = [];
  for (let i = 0; i < n; i++) {
    let r = rnd() * tot, f = faces[faces.length - 1];
    for (const ff of faces) { if ((r -= ff.A) <= 0) { f = ff; break; } }
    const p = [0, 0, 0];
    p[f.ax] = f.o[f.ax] + f.sg * f.s[f.ax];
    p[f.ot[0]] = f.o[f.ot[0]] + rnd() * f.s[f.ot[0]];
    p[f.ot[1]] = f.o[f.ot[1]] + rnd() * f.s[f.ot[1]];
    out.push(p);
  }
  return out;
}
function table15(n) {
  const r = lcg15(4101), L = .045, bx = [[[0, 0, .395], [.48, .48, .045]]];
  for (const x of [.02, .48 - .02 - L]) for (const y of [.02, .48 - .02 - L]) bx.push([[x, y, 0], [L, L, .395]]);
  return boxes15(bx, n, r);
}
function mug15(n) {
  const r = lcg15(5203), out = [], R = .17, cx = .24, cy = .24, H = .42;
  const aSide = 2 * Math.PI * R * H, aBot = Math.PI * R * R, aHan = 2 * Math.PI * .028 * (2.4 * .13);
  const tot = aSide + aBot + aHan;
  for (let i = 0; i < n; i++) {
    const u = r() * tot;
    if (u < aSide) { const a = r() * 6.2832; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a), r() * H]); }
    else if (u < aSide + aBot) { const a = r() * 6.2832, rr = R * Math.sqrt(r()); out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), 0]); }
    else { // half-torus handle in the x–z plane
      const ph = r() * 2.4 - 1.2, th = r() * 6.2832, T = .028, RR = .13;
      out.push([.365 + (RR + T * Math.cos(th)) * Math.cos(ph), cy + T * Math.sin(th), .21 + (RR + T * Math.cos(th)) * Math.sin(ph)]);
    }
  }
  return out;
}
function lamp15(n) {
  const r = lcg15(6301), out = [], cx = .24, cy = .24;
  const aBase = 2 * Math.PI * .15 * .03 + Math.PI * .15 * .15, aPole = 2 * Math.PI * .018 * .22, aShade = Math.PI * (.20 + .08) * Math.hypot(.12, .29);
  const tot = aBase + aPole + aShade;
  for (let i = 0; i < n; i++) {
    const u = r() * tot, a = r() * 6.2832;
    if (u < aBase) {
      if (r() < .4) out.push([cx + .15 * Math.cos(a), cy + .15 * Math.sin(a), r() * .03]);
      else { const rr = .15 * Math.sqrt(r()); out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), .03]); }
    } else if (u < aBase + aPole) out.push([cx + .018 * Math.cos(a), cy + .018 * Math.sin(a), .03 + r() * .22]);
    else { const t = r(), rr = .20 - t * .12; out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a), .25 + t * .29]); }
  }
  return out;
}
// Frozen spatial targets give each max channel a visible interpretation.
// The score is minus squared distance. All sets use the original frame.
const K15 = 1024, candidates15 = 100000;
const targets15 = (() => {
  // A low-discrepancy sequence covers the cube without clumps of targets.
  function halton(n, base) {
    let x = 0, step = 1 / base;
    for (; n; n = Math.floor(n / base), step /= base) x += (n % base) * step;
    return x;
  }
  const targets = Array.from({ length: K15 }, (_, i) => [2, 3, 5].map(b => 1.55 * (halton(i + 1, b) - .5)));
  targets[0] = [.49, .255, .31]; // first example in clear view next to the backrest
  return targets;
})();
const distSq15 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
function pool15(points) {
  const winners = new Set();
  const max = targets15.map(t => {
    let best = -Infinity, winner;
    for (const p of points) {
      const score = -distSq15(p, t);
      if (score > best) { best = score; winner = p; }
    }
    winners.add(winner);
    return best;
  });
  return { max, winners };
}
function cloud15(raw) {
  const lo = [0, 1, 2].map(i => Math.min(...raw.map(p => p[i])));
  const hi = [0, 1, 2].map(i => Math.max(...raw.map(p => p[i])));
  const size = Math.max(...hi.map((x, i) => x - lo[i]));
  const pts = raw.map(p => p.map((x, i) => (x - (hi[i] + lo[i]) / 2) / size));
  const { max, winners } = pool15(pts);
  const extra = upper15(max);
  const rows = [pts, [...winners], pts.concat(extra)];
  // Re-pool each displayed set in the same frame and compare every channel.
  const matches = rows.slice(1).map(row => pool15(row).max.filter((v, k) => v === max[k]).length);
  return { rows, matches };
}
// Return allowable additions to the original shape, sampled in its fixed frame.
// Each target excludes the open ball closer than its original winner.
function upper15(max) {
  const r = lcg15(195), extra = [];
  // Test the largest empty balls first so most rejections take a few checks.
  const order = max.map((_, k) => k).sort((a, b) => max[a] - max[b]);
  candidate: for (let i = 0; i < candidates15; i++) {
    const p = [r(), r(), r()].map(x => 1.2 * x - .6);
    for (const k of order) if (-distSq15(p, targets15[k]) > max[k]) continue candidate;
    extra.push(p);
  }
  return extra;
}

// Colour by camera depth only. Reuse the original bounds for every row.
const ramp15 = ['#4c75ff', '#2daaff', '#28e1de', '#ffe45b', '#ff9537', '#ff4e42'];
const colors15 = Array.from({ length: 256 }, (_, i) => {
  const t = i / 255 * (ramp15.length - 1), k = Math.min(Math.floor(t), ramp15.length - 2);
  const rgb = [1, 3, 5].map(j => {
    const a = parseInt(ramp15[k].slice(j, j + 2), 16), b = parseInt(ramp15[k + 1].slice(j, j + 2), 16);
    return Math.round(a + (t - k) * (b - a));
  });
  return `rgb(${rgb})`;
});
const key15 = `<div class="small q" style="display:flex;align-items:center;gap:14px">Depth<span style="width:164px;height:7px;background:linear-gradient(90deg,${ramp15})"></span></div>`;
const objects15 = [() => C.pts.map(q => q.p), () => table15(2600), () => mug15(2600), () => lamp15(2400)];
const cache15 = [];
function example15(i) {
  if (cache15[i]) return cache15[i];
  const model = cloud15(objects15[i]());
  const v = C.view({ c: [0, 0, 0], ox: 0, oy: 0, scale: 1, yaw: [.52, .48, .15, .38][i], pitch: [.34, .3, .31, .22][i] });
  const project = p => C.proj(p, v);
  const original = model.rows[0].map(project);
  const lo = [0, 1, 2].map(j => Math.min(...original.map(p => p[j])));
  const hi = [0, 1, 2].map(j => Math.max(...original.map(p => p[j])));
  const height = hi[1] - lo[1];
  const pos = p => {
    const [x, y, d] = project(p);
    return [(x - (lo[0] + hi[0]) / 2) / height, (y - (lo[1] + hi[1]) / 2) / height, (hi[2] - d) / (hi[2] - lo[2])];
  };
  const images = new Map();
  // Rasterize each view once so a reveal only moves or fades whole layers.
  function image(row, large) {
    const key = row + (large ? 3 : 0);
    if (images.has(key)) return images.get(key);
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    const side = large ? 1680 : 720;
    cv.width = cv.height = side;
    g.translate(side / 2, side / 2);
    const r = large ? [6, 9, 6][row] : [5.55, 5.2, 5.8][row] * (i >= 2 ? 1.12 : 1);
    // Soften samples on the far side where two surfaces overlap in projection.
    const points = model.rows[row].map(pos).sort((a, b) => a[2] - b[2]);
    const front = new Float32Array(80 * 80);
    const cell = (x, y) => Math.round(40 + 50 * x) + 80 * Math.round(40 + 50 * y);
    for (const [x, y, d] of points) {
      const k = cell(x, y);
      for (const dy of [-80, 0, 80]) front.fill(d, k + dy - 1, k + dy + 2);
    }
    for (const [x, y, depth] of points) {
      const behind = front[cell(x, y)] - depth;
      g.globalAlpha = 1 - .84 * clamp01((behind - .16) * 4);
      g.fillStyle = colors15[Math.round(clamp01(depth) * 255)];
      g.beginPath(); g.arc(x * side / 1.4, y * side / 1.4, r, 0, Math.PI * 2); g.fill();
    }
    images.set(key, cv);
    return cv;
  }
  return cache15[i] = { ...model, pos, image };
}

function intro15() {
  const { rows, matches } = example15(0);
  const n = fmt.n(rows[0].length), keep = fmt.n(rows[1].length), added = fmt.n(rows[2].length - rows[0].length);
  const label = (b, title, description) => h.at(855, 298,
    `<div class="semi" style="font-size:48px;letter-spacing:-.02em">${title}</div><div class="q" style="margin-top:16px;line-height:1.45">${description}</div>`, { w: 650, id: 'detail15-' + b });
  const check = i => `<div class="acc" style="margin-top:24px">${matches[i] === K15 ? 'All ' : ''}${fmt.n(matches[i])} maxima stay the same.</div>`;
  return label(0, 'Original shape', `Which of these ${n} points set<br>the ${fmt.n(K15)} channel maxima?`) +
    label(1, 'One channel', 'In this example, the point closest to<br>a channel’s target scores highest.') +
    label(2, 'Critical point set', `Keep the ${keep} points that win.<br>One point can win several channels.` + check(0)) +
    label(3, 'Upper bound set', `We can add ${added} of ${fmt.n(candidates15)} test points.<br>None comes closer to a target<br>than its original winner.` + check(1)) +
    h.at(414, 780, key15, { id: 'depth15', style: 'transform:translateX(-50%)' });
}
const rowNames15 = ['Original shape', 'Critical point set', 'Upper bound set'];
function compare15() {
  const descriptions = [key15, 'Keep one winner<br>per channel.', 'Add points without<br>raising any maximum.'];
  return rowNames15.map((title, i) =>
    h.at(74, 0, `<div class="semi" style="font-size:36px;letter-spacing:-.015em">${title}</div><div class="small q" style="margin-top:10px">${descriptions[i]}</div>`,
      { w: 365, id: 'set15-' + i, style: 'transform:translateY(-50%)' })
  ).join('') + h.at(150, 804, '', { w: 1300, id: 'match15', align: 'center', cls: 'take' });
}

TALK.add({
  title: 'Critical points and upper bounds', minutes: 4, canvas: true,
  base: { focus: 0, critical: 0, upper: 0, grid: 0, keep: 0, add: 0 },
  beats: [
    { cue: 'We kept A and D because together they supplied all three maxima. What can we keep from this chair? Colour shows depth, from blue at the back to red at the front.' },
    { cue: 'Use a simple example. Each channel has a fixed target in space. It scores each point by negative squared distance, so the nearest one wins. This ring marks the winner for the first target.', focus: 1, dur: 640 },
    { cue: 'Now do that for 1,024 fixed targets. A point can win more than once. Drop the other points and recompute every maximum.', focus: 0, critical: 1, dur: 1050 },
    { cue: 'Start from the original chair and try adding points. Keep a candidate only if it comes no closer to any target than the original winner. The pooled vector stays the same.', critical: 0, upper: 1, dur: 1150 },
    { cue: 'Try three more shapes. Before the next reveal, predict which details of the table, mug and lamp will survive.', upper: 0, grid: 1, dur: 880 },
    { cue: 'Compare each column. Can you still trace the handle and the legs using only winners?', keep: 1, dur: 880 },
    { cue: 'The last row includes all original points plus the accepted samples. Within each column, keep the winners and add any subset of the allowed points. Every maximum stays fixed. Which winner got the gradient in the matrix exercise?', add: 1, dur: 880 },
  ],
  notes: 'Theorem 2 of Qi et al. applies to any fixed point function followed by channelwise max. This demonstration uses four synthetic objects and a transparent scoring rule. The trained network in Figure 7 learns its scores. Here each of 1,024 channels scores a point by its negative squared distance to a fixed spatial target. The first target is beside the backrest. The remaining targets follow a Halton sequence. We centre and scale each original once, then freeze the frame and targets. A point can win several channels. For ties we retain the first winner, so the critical set suffices and need not be unique. To sample the upper bound we test 100,000 candidate positions per object and include only those that raise no maximum. The bottom row includes the original points. Every set containing all selected winners and contained in that upper bound has exactly the original pooled vector. Each comparison recomputes the maxima. Recentring, refitting a transform or changing batch statistics can change scores. Next, follow gradients through the winning entries.',
  sources: [['Qi, Su, Mo & Guibas, PointNet, CVPR 2017 — Thm. 2 and Fig. 7', 'https://arxiv.org/abs/1612.00593']],
  html: () => intro15() + compare15(),
  enter(c) {
    // Prepare the other shapes between advances, outside the animated reveal.
    if (window.requestIdleCallback && c.beat < 4) {
      const prepare = i => requestIdleCallback(() => {
        if (!c.q('#match15')) return;
        example15(i);
        if (i + 1 < objects15.length) prepare(i + 1);
      });
      prepare(1);
    }
  },
  draw(c) {
    const { g, p } = c, chair = example15(0);
    const draw = (cv, x, y, size, a) => {
      g.globalAlpha = a;
      g.drawImage(cv, x - size * .7, y - size * .7, size * 1.4, size * 1.4);
    };
    const fade = (node, alpha) => {
      node.style.opacity = alpha;
      node.setAttribute('aria-hidden', String(!alpha));
    };
    // Let each explanation clear before its replacement becomes legible.
    const states = [1 - p.focus - p.critical - p.upper - p.grid, p.focus, p.critical, p.upper];
    states.forEach((a, i) => fade(c.q('#detail15-' + i), clamp01(2 * a - 1)));
    fade(c.q('#depth15'), 1 - p.grid);
    g.save();
    if (p.grid < 1) {
      const size = 592 - p.grid * 350, x = 414 + 76 * p.grid, y = 446;
      const base = 1 - .44 * p.focus - p.critical - p.upper - p.grid;
      if (base > 0) draw(chair.image(0, true), x, y, size, base);
      if (p.critical > 0) draw(chair.image(1, true), x, y, size, p.critical);
      if (p.upper > 0) draw(chair.image(2, true), x, y, size, p.upper);
      if (p.grid > 0) draw(chair.image(0, false), x, y, size, p.grid);
      if (p.focus > 0) {
        const target = targets15[0], winner = chair.rows[1][0];
        const xy = point => { const [u, v] = chair.pos(point); return [x + u * size, y + v * size]; };
        const [tx, ty] = xy(target), [wx, wy] = xy(winner);
        g.globalAlpha = p.focus;
        g.strokeStyle = g.fillStyle = '#f2f3f3';
        g.lineWidth = 2.5; g.setLineDash([5, 6]);
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(tx, ty); g.stroke();
        g.setLineDash([]);
        g.beginPath(); g.arc(wx, wy, 12, 0, 2 * Math.PI); g.stroke();
        g.beginPath(); g.arc(wx, wy, 5, 0, 2 * Math.PI); g.fill();
        g.beginPath(); g.moveTo(tx - 10, ty); g.lineTo(tx + 10, ty); g.moveTo(tx, ty - 10); g.lineTo(tx, ty + 10); g.stroke();
        g.font = '26px "Fira Sans"'; g.textAlign = 'center'; g.fillText('target', tx, ty - 23);
      }
    }
    // Each incoming row stays below the one above it throughout the move.
    const y = 446 - 142 * p.keep - 151 * p.add, gap = 284 - 28 * p.add;
    const size = 242 - 13 * p.keep - 26 * p.add;
    const opacity = [clamp01((p.grid - .65) / .35), p.keep, clamp01((p.add - .42) / .58)];
    opacity.forEach((a, j) => {
      const tag = c.q('#set15-' + j), cy = y + gap * j;
      tag.style.top = cy + 'px';
      fade(tag, a);
      if (!a) return;
      // During the pullback the large view already draws the first chair.
      for (let i = 0; i < objects15.length; i++) {
        if (!i && !j && p.grid < 1) continue;
        draw(example15(i).image(j, false), 490 + 303 * i, cy, size, a);
      }
    });
    const match = c.q('#match15');
    if (p.add > 0 && !match.textContent) {
      const verified = objects15.every((_, i) => example15(i).matches.every(n => n === K15));
      match.innerHTML = verified ? `Within each column, <b>all ${fmt.n(K15)} maxima</b> stay the same.` : 'The maxima differ.';
    }
    fade(match, clamp01(4 * p.add - 3));
    g.restore();
  },
});

// ---------- 17 · Max routes gradients; shared weights accumulate ----------
const G17 = { A: [1, 0, 0], B: [0, 0, 0], C: [0, 0, 0], D: [0, 2, 3] };
TALK.slide(6, {
  fix: [["Allocate two minutes to backpropagation, two to historical settings and two to training diagnostics.", "Allocate three minutes to backpropagation and ties, and three to training diagnostics; the historical settings below are for questions, not the screen."]],
  base: {},
  beats: [
    { cue: 'The exercise’s matrix again. Upstream gradient on the pooled vector: (1, 2, 3).' },
    { cue: 'The direct route reaches only each channel’s winner: A takes the height gradient, D takes the other two. B and C get zeros.' },
    { cue: 'Shared weights still collect a contribution from every winning row.' },
    { cue: 'Ties: torch.amax splits equally; max(dim) picks one index.' },
  ],
  html: () => {
    let s = S.open();
    const x0 = 150, y0 = 230, cw = 150, rw = 66;
    const H17 = EX15.map(([, pi]) => h15(C.pts[pi].p));
    const mx17 = [0, 1, 2].map(j => Math.max(...H17.map(hh => hh[j])));
    [['z', 'height'], ['x', 'sideways'], ['‖p − c‖', 'from centre']].forEach(([t, sub], j) => {
      s += S.text(x0 + 130 + j * cw, y0 - 88, t, { size: 26, anchor: 'middle', cls: 'mono' });
      s += S.text(x0 + 130 + j * cw, y0 - 60, sub, { size: 17, anchor: 'middle', cls: 'q' });
      s += S.text(x0 + 130 + j * cw - 22, y0 - 26, 'H', { size: 18, anchor: 'middle', cls: 'dim', b: 1 }) + S.text(x0 + 130 + j * cw + 34, y0 - 26, '∂', { size: 18, anchor: 'middle', cls: 'red', b: 1 });
    });
    EX15.forEach(([n], i) => {
      s += S.text(x0, y0 + i * rw, n, { size: 32, cls: 'ink' });
      H17[i].forEach((x, j) => {
        const win = x === mx17[j];
        s += S.text(x0 + 130 + j * cw - 22, y0 + i * rw, x.toFixed(2), { size: 28, anchor: 'middle', cls: (win ? 'acc' : 'dim') + ' mono', weight: win ? 600 : 400 });
        s += S.text(x0 + 130 + j * cw + 34, y0 + i * rw, G17[n][j], { size: 28, anchor: 'middle', cls: G17[n][j] ? 'red' : 'dim', b: 1 });
      });
    });
    s += S.line(x0 - 20, y0 + 3.45 * rw, x0 + 130 + 2.6 * cw, y0 + 3.45 * rw, 'var(--rule)');
    s += S.text(x0, y0 + 4.2 * rw, 'max', { size: 28 });
    mx17.forEach((x, j) => s += S.text(x0 + 130 + j * cw - 22, y0 + 4.2 * rw, x.toFixed(2), { size: 28, anchor: 'middle', cls: 'acc mono', weight: 600 }));
    s += S.text(x0, y0 + 5.2 * rw, '∂L/∂g', { size: 28, cls: 'red' });
    [1, 2, 3].forEach((v, j) => s += S.text(x0 + 130 + j * cw + 34, y0 + 5.2 * rw, v, { size: 32, anchor: 'middle', cls: 'red', weight: 600 }));
    return s + S.close +
      h.at(900, 160, h.tex(String.raw`\frac{\partial L}{\partial H_{ic}}=\frac{\partial L}{\partial g_c}\,\mathbf 1\!\left[i=\arg\max_j H_{jc}\right]`, { cls: 'sm' }), { b: 1, e: 2 }) +
      h.at(900, 160, h.tex(String.raw`\frac{\partial L}{\partial W}=\sum_i \frac{\partial L}{\partial h_i}\,\frac{\partial h_i}{\partial W}`, { cls: 'sm' }), { b: 2, e: 3 }) +
      h.at(900, 140, h.table([['tie [2, 2, 1]', 'gradient'], ['torch.amax', '[0.5, 0.5, 0]'], ['max(dim)', '[1, 0, 0]']], { style: 'font-size:28px' }), { b: 3 });
  },
});

// ---------- 18 · Reported comparison: alignment needs regularization ----------
const r18 = [['No transform', 87.1], ['Input transform', 87.9], ['Feature transform, no regularizer', 86.9], ['Feature transform + regularizer', 87.4], ['Both transforms, regularized', 89.2]];
const bx = v => 760 + (v - 86) / 4 * 700;
TALK.slide(7, {
  fix: [["PointNet's shared point encoding is elegant, but it does not explicitly build metric neighborhoods. The next module introduces that local structure.", "Move from benchmark shapes to two applications. Can a set model find a car among laser returns and label the furniture in a room?"]],
  beats: [
    { cue: 'Reported ModelNet40 overall accuracy, PointNet Table 5. Not a run of ours.' },
    { cue: 'Which pair isolates the regularizer? The two feature-transform rows: +0.5 points.' },
    { cue: 'None to both: +2.1 points, but two components changed at once.' },
    { cue: 'No run-level uncertainty is reported. Do not claim significance.' },
  ],
  html: () => {
    let s = S.open();
    for (const v of [86, 87, 88, 89, 90]) s += S.line(bx(v), 170, bx(v), 680, 'var(--faint)', 1) + S.text(bx(v), 720, v, { size: 24, anchor: 'middle' });
    s += S.text(bx(88), 120, 'ModelNet40 performance', { size: 28, anchor: 'middle', cls: 'ink' });
    s += S.text(bx(88), 770, 'test overall accuracy (%)', { size: 23, anchor: 'middle' });
    r18.forEach(([lab, v], i) => {
      const y = 210 + i * 100;
      s += S.text(720, y + 10, lab, { size: 27, anchor: 'end', cls: 'ink' });
      s += S.circle(bx(v), y, 13, i === 4 ? 'var(--accent)' : 'var(--teal)');
      s += S.text(bx(v) + 26, y + 10, v.toFixed(1), { size: 27, cls: 'ink' });
    });
    // One outline leaves a clear band for the difference between the two rows.
    const left = bx(r18[2][1]), right = bx(r18[3][1]);
    s += S.g(
      S.rect(60, 370, 1480, 180, 'none', { stroke: 'var(--accent)', sw: 2, rx: 8 }) +
      S.path(`M${left} 432 V460 H${right} V488`, 'var(--accent)', 3) +
      S.text(right + 26, 469, '+0.5', { size: 28, cls: 'acc', weight: 600 }),
      { b: 1, e: 2 });
    // Break the baseline guide around the value on the third row.
    const baseline = bx(r18[0][1]);
    s += S.g(S.path(`M${baseline} 233 V383 M${baseline} 437 V590`, 'var(--accent)', 2, { dash: '6 6' }) + S.text(bx(88.15), 165, '+2.1 points, two changes', { size: 26, anchor: 'middle', cls: 'acc' }), { b: 2, e: 3 });
    return s + S.close;
  },
});
})();
