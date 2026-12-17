'use strict';
const SOURCE={
 late:['Barkjohn et al., EPA archive 1528138','Finaldataset, LOSO A raw PA, RH and matched monitor, July–October 2020','https://doi.org/10.23719/1528138'],
 methods:['Barkjohn et al., Sensors 22 (2022)','§§2.1–2.2 and Tables 1–2. Oakridge: nearby BAM-1022.','https://www.mdpi.com/1424-8220/22/24/9669'],
 errata:['Barkjohn et al., Sensors 24 (2024)','Correction to §3.5. The Nilson formula is not used here.','https://doi.org/10.3390/s24247871'],
 data:['Barkjohn et al., EPA archive 1522388','Full24hrdataset.csv: cf1, onboard RH and paired FRM/FEM readings','https://doi.org/10.23719/1522388'],
 paper:['Barkjohn, Gantt & Clements, AMT (2021)','§§2–3, 5.3: paired daily means and sensor channels. New fits here.','https://amt.copernicus.org/articles/14/4617/2021/'],
 ols:['NIST/SEMATECH Engineering Statistics Handbook','§4.1.4.1: linear least squares and its objective','https://www.itl.nist.gov/div898/handbook/pmd/section1/pmd141.htm'],
 split:['Angelopoulos & Bates, A Gentle Introduction to Conformal Prediction','§1.1, steps 1–4 and Theorem 1. Split score and rank.','https://arxiv.org/pdf/2107.07511#page=5'],
 rank:['Tibshirani et al., NeurIPS 2019','Theorem 1, Eq. 4: exchangeability, ties and the extra infinity score','https://proceedings.neurips.cc/paper/2019/file/8fb21ee7a2207526da55a679f0332de2-Paper.pdf#page=3'],
 hier:['Lee, Barber & Willett, Distribution-free inference with hierarchical data','Definition 1 and §2: why grouping and row exchangeability differ','https://arxiv.org/pdf/2306.06342#page=3'],
 dep:['Barber & Pananjady, ALT 2026','Temporal dependence in split conformal prediction; no time bound used here','https://proceedings.mlr.press/v313/barber26a.html'],
 shift:['Koh et al., WILDS, ICML 2021','Why a shift across place or time deserves its own test','https://proceedings.mlr.press/v139/koh21a.html'],
 mix:['Yang & Jin, ICML 2026','Uniform coverage across distributions is a stronger objective','https://proceedings.mlr.press/v306/yang26ad.html'],
 replay:['Rebuild the numerical experiment','Python and NumPy with the two original EPA ZIPs; no network access needed once downloaded.','study_replay.py'],
 detail:['Inspect the data and assumptions','Selection rules, coverage ledger, maximum checks and sensitivity','audit.html'],
 license:['US EPA data terms','Historical research data, not an endorsement. All plots drawn from code.','https://pasteur.epa.gov/license/sciencehub-license.html'],
 fira:['Fira Sans','SIL Open Font License','fonts/OFL.txt'],
 katex:['KaTeX 0.16.22','MIT License','katex/LICENSE'],
 kfont:['KaTeX fonts','Font licensing terms','katex/FONT-LICENSE']
};
function citations(i){
 let S=[];
 if (i<=4)S=['late','methods','errata'];
 else if(i===5)S=['late','data','paper','ols'];
 else if(i<=11)S=['data','paper','ols','split'];
 else if(i<=16)S=['data','split','rank'];
 else if(i<=19)S=['rank','split','data'];
 else if(i<=23)S=['data','split','hier','dep'];
 else if(i<=32)S=['late','methods','data','shift'];
 else if(i<=35)S=['late','mix','rank'];
 else if(i<=47)S=['late','methods','rank','hier'];
 else S=['rank','hier','dep','mix','replay','detail','license','fira','katex','kfont'];
 return S.map(k=>[SOURCE[k][0]+'\n'+SOURCE[k][1],SOURCE[k][2]])
}
const lessons=49, slides=Array.from({length:lessons},(_,j)=>({sources:citations(j+1)})), bibliography=TalkSources.collect(slides);
for(let i=0;i<bibliography.length;i+=3)slides.push({sources:[],refs:bibliography.slice(i,i+3),start:i+1});

