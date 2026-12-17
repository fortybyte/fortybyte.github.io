(function(scope){
'use strict';
const refs={
  W:['Feynman, Leighton & Sands, The Feynman Lectures on Physics I','https://www.feynmanlectures.caltech.edu/I_06.html'],
  I:['Rycroft & Bazant, MIT 18.366, Lecture 1','https://math.mit.edu/classes/18.366/lec05/lec01.pdf#page=2'],
  P:['Rycroft & Bazant, MIT 18.366, Lecture 1','https://math.mit.edu/classes/18.366/lec05/lec01.pdf#page=3'],
  H:['Titievsky & Bazant, MIT 18.366, Lecture 18\np. 5. Survival up to a boundary. The rail uses discrete, inclusive edges.','https://math.mit.edu/classes/18.366/lec05/lec18.pdf#page=5'],
  M:['The light on the rail: experiment code','walk.js']
};
refs.W[0]+='\nCh. 6, §§2–3. Coin counts and the mean-square recursion, Eqs. 6.5–6.10';
refs.I[0]+='\npp. 2–3. Independent increments and Eq. 2';
refs.P[0]+='\np. 3. The clock convention t = NΔt, before the continuum limit';
refs.M[0]+='\nSeeded traces, exact endpoints and first exits';
const records=[
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WI'],
  ['W'],
  ['W'],
  ['WM'],
  ['W'],
  ['W'],
  ['W'],
  ['WI'],
  ['W'],
  ['WP'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WI'],
  ['WM'],
  ['WI'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['WM'],
  ['HM'],
  ['HM'],
  ['']
];
const beats=records.map(([letters],i)=>({id:i+1,sources:[...letters].map(ch=>refs[ch])}));
const data={beats,refs};
scope.Runbook=data;if(typeof module!=='undefined')module.exports=data;
})(globalThis);
