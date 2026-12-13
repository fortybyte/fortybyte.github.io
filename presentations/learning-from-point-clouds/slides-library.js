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
  { hl: [1, 0, 0, 0, 0, 1, 0], picks: ['PointNet++', 'Deep Sets', 'PointCNN'] },
  { hl: [1, 1, 0, 0, 0, 0, 0], picks: ['PointNeXt', 'Point-Voxel CNN', 'Spherical Frustum'] },
  { hl: [0, 0, 1, 1, 0, 0, 0], picks: ['Point Transformer V2', 'PointMamba', 'How Many Tokens'] },
  { hl: [0, 0, 0, 0, 1, 0, 0], picks: ['Point-M2AE', 'PointGPT', 'OpenShape', 'Concerto'] },
  { hl: [0, 0, 0, 0, 0, 1, 1], picks: ['SE(3)-Transformers', 'Smooth, exact rotational', 'PolarMix'] },
  { hl: [1, 1, 1, 1, 1, 1, 1], picks: [] },
];
const pickHTML = (picks, b) => h.at(X0 - 230, 700, picks.map(t => { const p = find(t); return `<div style="margin-bottom:4px"><span class="q">${p.year}</span> ${h.esc(p.title)} <span class="tiny">· <a href="${h.esc(p.url)}" target="_blank" rel="noopener">NeurIPS page</a></span></div>`; }).join(''), { cls: 'small libpick', w: 1440, b, e: b + 1 });
TALK.module('Further reading');
TALK.add({
  title: 'Further reading: NeurIPS 2016–2025', minutes: 0,
  base: { hl: BEATS[0].hl },
  beats: BEATS.map(({ hl }) => ({ hl, dur: 700 })),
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
  sources: [['NeurIPS proceedings', 'https://proceedings.neurips.cc/']],
});
})();
