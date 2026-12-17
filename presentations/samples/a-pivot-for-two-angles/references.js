'use strict';
const lessons=41,
 S={
  nasa:['Ladson, Hill and Johnson, NASA TM 100526 (1987)','Table II, pp. 19, 21 and 22: Test 119, Run 43. Public use.','https://ntrs.nasa.gov/citations/19880009181'],
  table:['NASA TM 100526: original scanned measurements','PDF pages 21, 23 and 24. Point 4, 11 and 16.','https://ntrs.nasa.gov/api/citations/19880009181/downloads/19880009181.pdf#page=23'],
  tap:['TMBWG mirror of Ladson pressure taps','Immutable measured-pressure table. Not model-generated taps.','https://raw.githubusercontent.com/TMBWG/turbmodels/ce4e1c4d2259ff20359fd40c517772701e2eace9/NACA0012_validation/CP_Ladson.dat'],
  scope:['NASA Turbulence Modeling Resource','NACA 0012 case: sparse leading-edge data and wind-tunnel limitations.','https://tmbwg.github.io/turbmodels/naca0012_val.html'],
  new:['Wind Energy Science 9 (2024)','Tap position and density affect the reconstruction of aerodynamic coefficients.','https://wes.copernicus.org/articles/9/1713/2024/index.html'],
  uncertainty:['Murakami et al., NASA SciTech (2025)','A treatment of experimental measurement uncertainty distinct from resampling sensitivity.','https://ntrs.nasa.gov/citations/20240015319'],
  audit:['Methods and exact arithmetic','Window, basis, moment definitions, independently checked coefficients and holdout.','audit.html'],
  replay:['Reproduce the calculations offline','Read the measured tap file and compute every reported value without external packages.','replay/README.md'],
  fira:['Fira Sans','SIL Open Font License','fonts/OFL.txt'],
  katex:['KaTeX','MIT license','katex/LICENSE'],
  math:['KaTeX fonts','Font license','katex/FONT-LICENSE']
};
function sources(n){
 const v=n<=5?['nasa','table','tap','scope']:n<=29?['nasa','tap','audit']:n<=35?['table','new','scope','uncertainty','audit']:['audit','replay','fira','katex','math'];
 return v.map(k=>[S[k][0]+'\n'+S[k][1],S[k][2]])
}
const slides=Array.from({length:lessons},(_,j)=>({sources:sources(j+1)})),
 cards=TalkSources.collect(slides);
for(let i=0;i<cards.length;i+=3)slides.push({sources:[],refs:cards.slice(i,i+3),start:1+i});

