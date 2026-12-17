window.ThreadGuide=(()=>{
'use strict';
const refs=[
  ['Hightower & Borriello, Location Sensing Techniques\nFigure 1 and “Lateration”: a distance supplies a radius.','https://dada.cs.washington.edu/research/tr/2001/07/UW-CSE-01-07-01.pdf#page=2'],
  ['Aspnes et al., A Theory of Network Localization\nLemma 2: why the third reference must be off the line.','https://courses.csail.mit.edu/6.885/spring06/papers/Aspnes-etal.pdf#page=13'],
  ['LaValle, Sensing and Filtering\nSection 4.1.2, Figure 25: distances with bounded error.','https://msl.cs.illinois.edu/~lavalle/papers/Lav11.pdf#page=39']
];
const slides=[];
function step(ref=0) {
  const id=slides.length+1;
  const sources=ref<0?[]:(Array.isArray(ref)?ref:[ref]).map(j=>refs[j]);
  slides.push({id,sources});
}
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(1);
step(1);
step(undefined);
step(undefined);
step(undefined);
step(1);
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(undefined);
step(1);
step(1);
step(1);
step(1);
step(1);
step(1);
step(2);
step(2);
step([1,2]);
step(2);
step(2);
step(2);
step(2);
step(2);
step(2);
step(2);
step([1,2]);
step([1,2]);
step([1,2]);
step(2);
step(1);
step(1);
step(2);
step(1);
step([1,2]);
step([1,2]);
step([1,2]);
step([1,2]);
step([1,2]);
step(-1);
return {slides,refs};
})();
