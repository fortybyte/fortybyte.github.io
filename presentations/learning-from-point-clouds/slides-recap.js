'use strict';
// Closing recap: one takeaway per module, before further reading and references.
(() => {
const { h } = TALK;
TALK.module('Wrap-up');
const rows = [
  ['1', 'PointNet', 'A shared MLP plus a symmetric max ignores point order. It does not ignore pose.'],
  ['2', 'PointNet++', 'Local groups at several scales. Radius or kNN is an assumption about density.'],
  ['3', 'PointMLP', 'Plain residual MLPs suffice when grouping and normalization are right; name every reduction axis.'],
  ['4', 'Evidence', 'Match the recipe and the evaluation before crediting an architecture; report what varied.'],
  ['5', 'Order & pretraining', 'Serialized order buys neighbourhoods without search; masked completion buys features without labels.'],
];
TALK.add({
  title: 'What to take away', minutes: 3,
  notes: 'One line per module. Read them aloud as a checklist rather than a summary, and ask which one the room found least obvious. The closing question applies to every number in the talk, reported or measured: what was measured, what changed, and what was assumed? Then move to further reading and leave the references up for questions.',
  sources: [],
  beats: [
    { cue: 'One takeaway per module. Read them as a checklist.' },
    { cue: 'The question to ask of every claim, ours included.' },
  ],
  html: () =>
    h.at(110, 70, '<div class="lead-lbl" style="margin:0">What to take away</div>', { w: 900 }) +
    h.at(110, 130, `<table class="t" style="font-size:27px">${rows.map(([n, m, t]) => `<tr><td class="q num" style="padding-right:18px">${n}</td><td class="acc" style="white-space:nowrap">${m}</td><td>${t}</td></tr>`).join('')}</table>`, { w: 1380 }) +
    h.at(110, 780, 'Of every claim, ask: <b>what was measured, what changed, and what was assumed?</b>', { cls: 'take', b: 1, w: 1380 }),
});
})();
