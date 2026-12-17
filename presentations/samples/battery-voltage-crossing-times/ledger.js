
const provenance = {
 A:['NASA Ames: Li-ion Battery Aging Datasets\nDASHlink 133, discharge fields and units','https://data.nasa.gov/dataset/li-ion-battery-aging-datasets'],
 B:['B. Saha and K. Goebel: Battery Data Set\nNASA Ames PCoE repository, item 5','https://www.nasa.gov/ames/intelligent-systems/pcoe-2/pcoe-data-set-repository/'],
 C:['Xiuze Zhou: RUL archive\nB0005, B0006, B0007 and B0018 at 26f1296','https://github.com/XiuzeZhou/RUL/tree/26f12968ffece1e14873273841889982af8135d5/datasets/NASA'],
 D:['Battery research mirror\nMatching MAT files at 30f8d54','https://github.com/19016415413/Battery/tree/30f8d54c328c253dd4242e832ea8fcb7548ed477'],
 E:['Driscoll and Braun: Piecewise linear interpolation\nDefinition 5.2.1 and Eq. (5.2.1)','https://fncbook.com/pwlin/'],
 F:['MIT 8.02: Current and Resistance\nSection 6.1, current as charge per unit time','https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/chapter6current.pdf#page=2'],
 G:['MIT 8.02: Electrical energy and power\nSection 6.3, Eq. (6.3.1)','https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/chapter6current.pdf#page=8'],
 H:['Driscoll and Braun: Numerical integration\nSection 5.6, Simpson’s rule, Eq. (5.6.14)','https://fncbook.com/integration/'],
 I:['Mozilla and Telefónica: Fira Sans\nLocal regular and semibold, SIL Open Font License','fonts/OFL.txt'],
 J:['KaTeX: mathematics renderer\nLocal distribution, MIT license','katex/LICENSE'],
 K:['KaTeX typefaces\nLocal distribution and font licensing','katex/FONT-LICENSE']
};
const cases = {
 4:['Which crosses 3.70 V later?', ['05','06','Unclear']],
 6:['Must 05 also cross 3.30 V later?', ['Yes','No']],
 12:['Which must cross 3.36 V later?', ['05','06','Unclear']],
 25:['Can the extra time erase the lead?', ['Yes','No']],
 32:['Which crosses later in this model?', ['05','06','Tie']],
 34:['Which has more energy in this model?', ['05','06','Tie']],
 42:['Which crosses 3.42 V later for certain?', ['05','06','Unclear']],
 45:['Could the crossing times tie?', ['Yes','No']]
};
const slides = Array.from({length:52},(_,i)=>{
 const j=i+1;
 let refs='ABCD';
 if(j>=9)refs+='E';
 if(j>=16)refs+='F';
 if(j>=19)refs+='G';
 if(j>=20)refs+='H';
 if(j===48)refs+='IJK';
 return {sources:Array.from(refs,k=>provenance[k]),choice:cases[j]};
});
const links=TalkSources.collect(slides);
const credits=[
 '<strong>Records.</strong> The four NASA Ames files match across two research mirrors. The catalog lists no license. Only derived results appear here.',
 '<strong>Clocks.</strong> From the first selected load sample, count seconds to the first recorded downward bracket. Number discharges separately for each cell.',
 '<strong>Models.</strong> Between readings, voltage and current vary linearly unless marked otherwise. Earlier unseen dips are outside this comparison.',
 '<strong>Artwork.</strong> All graphics use local code. The clock arcs show elapsed time at successive voltage levels.'
];

