(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.AliasingTalk=make();})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const U=['University of Michigan, EECS 461, Lecture 2 (2008)\n“Aliasing and the Wheel,” pp. 15–19. Signed motion and strict half-turn bound.','https://web.eecs.umich.edu/~jfr/embeddedctrls/files/Lecture2.pdf#page=15'];
const V=['Torralba, Isola & Freeman, Foundations of Computer Vision\n§20.6. Uniform times, global shutter and the limits of a frame model.','https://visionbook.mit.edu/sampling_and_aliasing.html'];
const S=['Condon & Ransom, Essential Radio Astronomy\nAppendix A.3, wheel example before Eq. A.6. Identical spokes and sampling.','https://www.cv.nrao.edu/~sransom/web/A1.html'];
const C=['The simulation in this talk\nmodel.js: periodic, exposure, arcGap, options and belt. Original worked examples.','model.js'];
const G=['Geometry and motion\nscenes.js: machined wheel, filmstrip, path comparisons and conveyor.','scenes.js'];
const rows=[
  [[U,V,C,G]],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [undefined],
  [[]]
];
const palette=i=>i<=16?[U,V,C]:i<=21?[U,C]:i<=29?[S,U,C]:i<=40?[V,S,C]:[U,C,G];
const beats=rows.map(([sources],n)=>({id:n+1,sources:sources||palette(n+1)}));
return {beats};
});
