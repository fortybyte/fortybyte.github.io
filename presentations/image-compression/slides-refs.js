'use strict';
// References and figure credits, collected from every slide's sources and credits.
(() => {
const { h } = TALK;
TALK.module('References');

const src = new Map();
for (const s of TALK.slides) for (const [l, u] of s.sources || []) if (!src.has(u)) src.set(u, l);
const refs = [...src].map(([u, l]) => `<li><a href="${h.esc(u)}" target="_blank" rel="noopener">${h.esc(l)}</a></li>`);
const half = Math.ceil(refs.length / 2);
TALK.add({
  title: 'References', minutes: 0,
  sources: [],
  html: () =>
    h.at(80, 60, `<ol class="refs">${refs.slice(0, half).join('')}</ol>`, { w: 700 }) +
    h.at(820, 60, `<ol class="refs" start="${half + 1}">${refs.slice(half).join('')}</ol>`, { w: 700 }),
});

const made = [
  ['Photo: Eileen Collins, NASA portrait (public domain), via scikit-image’s astronaut test image', 'public domain', 'https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'],
  ['Live panels (computer-to-computer transfer, fictional server rental, packed RGB PCA, held-out PCA, AC Huffman tree, quality slider, 8 × 8 numbers, rotating ruler, keep-k rebuild and error map, which-error-can-you-see, divide and round, neighbour-difference scatter, return to the photo): this browser’s JPEG encoder and the DCT in lib.js, computed from the photo at run time', 'made for this talk', ''],
  ['Pair sample and lattice · seed 12345. Triple sample · seed 98765. Energy and rate curves use analysis.js and figures.js. Symbol and step charts use saved results from make_figures.py.', 'made for this talk', ''],
  ['Image panels (PCA and DCT patterns, colour channels, quality ladder, blocking gradient, JPEG text, red-on-blue text, generation loss): build/make_data.py with Pillow (libjpeg); gradient and text are synthetic', 'made for this talk', ''],
];
const pub = [];
for (const s of TALK.slides) for (const c of s.credits || []) if (!pub.some(p => p[0] === c[0])) pub.push(c);
const item = ([what, terms, url]) => `<li>${url ? `<a href="${h.esc(url)}" target="_blank" rel="noopener">${h.esc(what)}</a>` : h.esc(what)} <span class="dimc">· ${h.esc(terms)}</span></li>`;
TALK.add({
  title: 'References and figure credits', minutes: 0,
  sources: [],
  html: () =>
    h.at(80, 60, `<div class="small q" style="margin-bottom:10px">published figures</div><ul class="refs">${pub.map(item).join('')}</ul>`, { w: 1440 }) +
    h.at(80, 470, `<div class="small q" style="margin-bottom:10px">made for this talk</div><ul class="refs">${made.map(item).join('')}</ul>`, { w: 1440 }) +
    h.at(80, 789, '<span class="tiny dimc">Fira Sans (SIL OFL) · KaTeX (MIT)</span>', { w: 1440 }),
});
})();
