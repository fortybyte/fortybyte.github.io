(function(root){
'use strict';
const K = {
 field:['Beery and collaborators, Caltech Camera Traps\nDetails and Evaluation; Annotation Format: location, sequence and frame','https://beerys.github.io/CaltechCameraTraps/'],
 blocks:['Roberts et al., Ecography (2017)\nBlocking for random effects and extrapolation, PDF p. 5','https://www.biom.uni-freiburg.de/mitarbeiter/dormann/roberts-et-al-2017-ecography.pdf/at_download/file#page=5'],
 groups:['scikit-learn, Cross-validation\nGrouped records and GroupKFold, §3.1.2.4','https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data'],
 time:['scikit-learn, TimeSeriesSplit\nChronological evaluation and the optional gap','https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html'],
 keep:['Li, Wu and Gao, Stanford CS231n (2022)\nLecture 2, slide 48: validation versus final test','https://cs231n.stanford.edu/slides/2022/lecture_2_ruohan.pdf#page=48'],
 model:['Eight synthetic coves\nLocal source: labels, lookup, two folds and all 18 partitions','model.js'],
 art:['The coast and the looms\nLocal drawing code: procedural scenery and diagrams','draw.js']
};
const rows=[
  ['When a Model Remembers the Camera', 'field model art'],
  ['The next installation', 'field blocks model'],
  ['One gust', 'field model art'],
  ['One burst, two jobs', 'model field'],
  ['How the archive was made', 'model field'],
  ['Count the overlap', 'model groups'],
  ['A leak relative to what?', 'blocks model'],
  ['Score every picture once', 'groups model'],
  ['A perfect report', 'model'],
  ['Remove the obvious clue', 'model art'],
  ['The model without eyes', 'model'],
  ['Two things survived', 'model field'],
  ['Copy one known label', 'model'],
  ['Turn the sock', 'model art'],
  ['Seal an entire visit', 'model groups'],
  ['No matching burst', 'model'],
  ['A useful assumption', 'model'],
  ['What a camera can tell us', 'model'],
  ['Whole visits cross together', 'model blocks'],
  ['Pool the held visits', 'model'],
  ['Hold four entire coves', 'model groups'],
  ['Which mast is closest?', 'model'],
  ['C borrows E’s answer', 'model'],
  ['A wrong majority can still score', 'model'],
  ['Four sites, then four more', 'model'],
  ['Averages can hide the mechanism', 'model'],
  ['Three jobs for one rule', 'model blocks'],
  ['Follow one file through all three tests', 'model groups'],
  ['More pictures?', 'model blocks'],
  ['A copier is not a field trip', 'model blocks'],
  ['Other legal cove splits', 'model'],
  ['Count each partition once', 'model'],
  ['Which boundary helps the shortcut?', 'model'],
  ['Rewire the same eight cameras', 'model'],
  ['Every legal allocation', 'model blocks'],
  ['What to request next', 'groups blocks keep'],
  ['A factory changes the question', 'time groups art'],
  ['An unfamiliar loom', 'groups model'],
  ['Same calendar, different loom', 'groups model'],
  ['Familiar looms, later readings', 'time model'],
  ['Point the clock one way', 'time model'],
  ['New loom, later reading', 'groups time model'],
  ['Why five cells are unused', 'time groups model'],
  ['Back to the coast', 'model blocks'],
  ['Scope the score', 'model blocks'],
  ['References and credits', '']
];
const slides=rows.map(([title,src],i)=>({number:i+1,title,sources:src?src.split(' ').map(k=>K[k]):[]}));
if(typeof module!=='undefined'&&module.exports)module.exports=slides;
else root.CoveSlides=slides;
})(globalThis);
