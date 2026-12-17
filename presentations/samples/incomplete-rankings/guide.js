(function(root,factory){
 const d=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=d;else root.Guide=d;
})(typeof window==='undefined'?globalThis:window,()=>{
 'use strict';
 const refs={
  irv:['Tomlinson, Ugander & Kleinberg, AAAI 2023\nBallot Length in Instant Runoff Voting, p. 5843, Preliminaries','https://www.cs.cornell.edu/~kt/publication/2023-tomlinson-ballot-length/2023-tomlinson-ballot-length.pdf#page=3'],
  lab:['Film-club model and invented ballots\ncount, lab1, lab2, probabilities, cases','model.js'],
  flow:['Tenner & Warrington, University of Vermont\nAccumulation charts: transfers and exhausted votes','https://gswarrin.w3.uvm.edu/accumulation-chart/accumulation-chart.html'],
  base:['Burnett & Kogan, Electoral Studies 37 (2015)\nActive versus original totals, p. 44','https://cpb-us-w2.wpmucdn.com/u.osu.edu/dist/e/1083/files/2014/12/ElectoralStudies-2fupfhd.pdf#page=4'],
  suffix:['Tomlinson, Ugander & Kleinberg, AAAI 2023\nPartial rankings and the possible-winner question, p. 5842','https://www.cs.cornell.edu/~kt/publication/2023-tomlinson-ballot-length/2023-tomlinson-ballot-length.pdf#page=2'],
  odds:['Ellen Vitercik, MS&E 120 course reader\n§6.1.1, joint probabilities and independence','https://vitercik.github.io/120notes/chapter6.html'],
  math:['UC Berkeley CS 70, Note 20\nDefinitions 20.2–20.3, joint and marginal distributions','https://www.eecs70.org/assets/pdf/notes/n20.pdf#page=5']
 };
 const rows=[
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  []
];
 const slides=rows.map((_,i)=>{
  const n=i+1;const names=n===47?[]:n<5?['irv','lab']:n<12?['irv','lab','flow']:n<19?['irv','lab','flow','base']:n<27?['irv','lab','suffix']:n<33?['lab','odds','math']:['irv','lab','suffix'];
  return {n,sources:names.map(x=>refs[x])};
 });
 return {refs,slides};
});
