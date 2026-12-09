'use strict';
// References and credits: every source cited on any slide, listed once.
(() => {
const { h } = TALK;
// ---------- References ----------
TALK.module('References');
const src = new Map();
for (const s of TALK.slides) for (const [l, u] of s.sources || []) if (!src.has(u)) src.set(u, l);
const all = [...src].map(([u, l]) => `<li><a href="${h.esc(u)}" target="_blank" rel="noopener">${h.esc(l)}</a></li>`);
const third = Math.ceil(all.length / 3), col = k => `<ol class="refs" start="${k * third + 1}" style="font-size:19px;line-height:1.3">${all.slice(k * third, (k + 1) * third).join('')}</ol>`;
TALK.add({
  title: 'References and credits', minutes: 0,
  notes: 'Leave this up during questions. The opening chair model is Painted Wooden Chair 01 by Kuutti Siitonen (Poly Haven, CC0); only its geometry is used. Every source cited in the slide notes is listed once, with a link. The chair is synthetic: the primer’s generator, seed 1783, 3,090 surface samples on six boxes; no sensor recorded it. All toy figures are constructed for teaching. Measured curves and endpoints on the two measured-trial slides (lecture slides 35 and 36) come from the release’s lab/results files. Reported numbers (lecture slides 18, 24, 30 and 33) are quoted from the cited papers. Module 7 (from scans back to surfaces) is computed live on the box chair: simulated scans, constructed RANSAC matches, and real PCA, RANSAC, ICP and splatting code.',
  sources: [],
  html: () =>
    h.at(60, 50, col(0), { w: 480 }) + h.at(560, 50, col(1), { w: 480 }) + h.at(1060, 50, col(2), { w: 480 }) +
    h.at(90, 805, 'Opening chair: <a href="https://polyhaven.com/a/painted_wooden_chair_01" target="_blank" rel="noopener">Painted Wooden Chair 01</a> by Kuutti Siitonen, Poly Haven, CC0. The box chair (seed 1783, 3,090 samples) and every toy figure are synthetic. Measured curves: release lab/results. Reported numbers: the cited papers. The further-reading map links to the NeurIPS papers and tutorials. Fira Sans (SIL OFL) · KaTeX (MIT).', { cls: 'tiny q', w: 1420 }),
});
})();
