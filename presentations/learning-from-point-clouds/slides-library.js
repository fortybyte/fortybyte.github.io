'use strict';
(() => {
const { h, svg: S } = TALK;
const LIB = window.NEURIPS_LIBRARY; if (!LIB) return;
const find = t => LIB.papers.find(p => p.title.toLowerCase().startsWith(t.toLowerCase()));

// ---------- map: year × model family ----------
const short = ['MLP / conv', 'Voxel / sparse', 'Transformers', 'Mamba / RNN', 'Pre-training', 'Sets & theory', 'Detection & other'];
const Y0 = 2016, X0 = 330, CW = 121, R0 = 110, RH = 76;
const cellXY = (year, cat, k) => [X0 + (year - Y0) * CW + 20 + (k % 4) * 26, R0 + cat * RH + 26 + Math.floor(k / 4) * 24];
const pos = new Map(), count = {};
for (const p of LIB.papers) { const c = LIB.cats.indexOf(p.cat), key = p.year + ',' + c; const k = count[key] = (count[key] ?? -1) + 1; pos.set(p, cellXY(p.year, c, k)); }
const BEATS = [
  { cue: 'NeurIPS 2016–2025: 71 point-cloud papers, by year and model family, with posters and slides where the authors uploaded them. PointNet itself appeared at CVPR 2017, so this NeurIPS map starts with PointNet++ and Deep Sets, the same year.', hl: [1, 0, 0, 0, 0, 1, 0], picks: ['PointNet++', 'Deep Sets', 'PointCNN'] },
  { cue: 'Backbones kept improving on points and voxels. PointNeXt (module 6) is here; PVCNN mixes the two.', hl: [1, 1, 0, 0, 0, 0, 0], picks: ['PointNeXt', 'Point-Voxel CNN', 'Spherical Frustum'] },
  { cue: 'From 2022: attention, then state-space models that serialise points into sequences.', hl: [0, 0, 1, 1, 0, 0, 0], picks: ['Point Transformer V2', 'PointMamba', 'How Many Tokens'] },
  { cue: 'The biggest recent row: pre-training, masked autoencoding and transfer from images and text.', hl: [0, 0, 0, 0, 1, 0, 0], picks: ['Point-M2AE', 'PointGPT', 'OpenShape', 'Concerto'] },
  { cue: 'Theory, equivariance and robustness run through the whole decade; detection and augmentation work on LiDAR.', hl: [0, 0, 0, 0, 0, 1, 1], picks: ['SE(3)-Transformers', 'Smooth, exact rotational', 'PolarMix'] },
  { cue: 'These four NeurIPS tutorials cover related methods used in point-cloud learning.', hl: [1, 1, 1, 1, 1, 1, 1], picks: [] },
];
const pickHTML = (picks, b) => h.at(X0 - 230, 700, picks.map(t => { const p = find(t); return `<div style="margin-bottom:4px"><span class="q">${p.year}</span> ${h.esc(p.title)} <span class="tiny">· <a href="${h.esc(p.url)}" target="_blank" rel="noopener">NeurIPS page</a></span></div>`; }).join(''), { cls: 'small libpick', w: 1440, b, e: b + 1 });
TALK.module('Further reading');
TALK.add({
  title: 'Further reading: NeurIPS 2016–2025', minutes: 0,
  base: { hl: BEATS[0].hl },
  beats: BEATS.map(({ cue, hl }) => ({ cue, hl, dur: 700 })),
  html: () => {
    let s = S.open();
    for (let y = Y0; y <= 2025; y++) s += S.text(X0 + (y - Y0) * CW + CW / 2, R0 - 18, String(y), { size: 20, anchor: 'middle', cls: 'dim' });
    short.forEach((n, c) => { s += S.text(X0 - 20, R0 + c * RH + 44, n, { size: 21, anchor: 'end', attr: ` id="lr${c}"` }) + S.line(X0, R0 + c * RH, X0 + 10 * CW, R0 + c * RH, 'var(--faint)', 1); });
    s += S.line(X0, R0 + 7 * RH, X0 + 10 * CW, R0 + 7 * RH, 'var(--faint)', 1);
    LIB.cats.forEach((cat, c) => {
      let g = '';
      for (const p of LIB.papers.filter(q => q.cat === cat)) {
        const [x, y] = pos.get(p), extra = p.hasMaterials;
        g += `<a href="${h.esc(p.url)}" target="_blank" rel="noopener"><title>${h.esc(p.year + ' · ' + p.title)}</title>` + S.circle(x, y, 9, extra ? 'var(--teal)' : 'var(--quiet)') + '</a>';
      }
      s += `<g id="lc${c}">${g}</g>`;
    });
    BEATS.forEach((bt, b) => { let r = ''; for (const t of bt.picks) { const [x, y] = pos.get(find(t)); r += S.circle(x, y, 15, 'none', { stroke: 'var(--accent)', sw: 3 }); } s += S.g(r, { b, e: b + 1 }); });
    s += S.text(X0 + 10 * CW, R0 + 7 * RH + 28, '<tspan fill="var(--teal)">●</tspan> paper with slides or poster · <tspan fill="var(--quiet)">●</tspan> paper only · click a dot to open it', { size: 18, anchor: 'end', cls: 'dim' });
    s += S.close;
    let html = s + BEATS.map((bt, b) => bt.picks.length ? pickHTML(bt.picks, b) : '').join('');
    html += h.at(X0 - 230, 700, LIB.tutorials.map(t => `<div style="margin-bottom:4px"><a href="${h.esc(t.url)}" target="_blank" rel="noopener">${h.esc(t.title)}</a> <span class="tiny q">· NeurIPS tutorial</span></div>`).join(''), { cls: 'small libpick', w: 1440, b: 5 });
    return html;
  },
  draw(c) {
    c.p.hl.forEach((w, k) => { const g = c.q('#lc' + k), l = c.q('#lr' + k); if (g) g.style.opacity = .16 + .84 * w; if (l) l.style.opacity = .4 + .6 * w; });
  },
  notes: 'A reading map of point-cloud papers at NeurIPS. Each dot is one main-track NeurIPS paper, placed by year and model family; teal dots also have the authors’ slides or poster. Each dot and highlighted title opens the conference page for that paper. Use it during questions or as a reading list: start from PointNet++ and PointNeXt, which the talk covers, then follow one row forward. NeurIPS has never run a tutorial on point clouds; the four nearest (geometric deep learning 2017, optimal transport 2017, message passing 2021, geometric machine learning 2025) are listed on the last step. The 2020 equivariant networks tutorial has video only and is not included.',
  sources: [['NeurIPS proceedings', 'https://proceedings.neurips.cc/']],
});
})();
