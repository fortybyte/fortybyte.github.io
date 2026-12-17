'use strict';
const api='https://api.tidesandcurrents.noaa.gov/api/prod/';
const query=(a,b,s,k)=>api+'datagetter?begin_date='+a+'&end_date='+b+'&product='+k+'&datum=MLLW&station='+s+'&time_zone=gmt&units=metric&format=csv'+(k==='predictions'?'&interval=6':'')+'&application=trajectory_feasibility';
const cite={
 origin:['NOAA CO-OPS San Francisco 9414290\nStation metadata and the January to July 2024 exclusion notice','https://tidesandcurrents.noaa.gov/stationhome.html?id=9414290'],
 obs:['NOAA CO-OPS verified six-minute levels, 9414290\nMarch 10–17, 2025 GMT; MLLW; metric',query('20250310','20250317','9414290','water_level')],
 pred:['NOAA CO-OPS harmonic predictions, 9414290\nMarch 10–17, 2025 GMT; six-minute grid',query('20250310','20250317','9414290','predictions')],
 fmt:['NOAA CO-OPS Data API\nParameter definitions: predictions, water_level, GMT, MLLW and units',api],
 ver:['NOAA CO-OPS Data API response help\nVerified water level fields, quality code and flags',api+'responseHelp.html'],
 harmonic:['NOAA, About Harmonic Constituents\nPrediction as a sum of periodic constituents','https://tidesandcurrents.noaa.gov/about_harmonic_constituents'],
 datum:['NOAA station 9414290 datums\nMLLW is the local height reference','https://tidesandcurrents.noaa.gov/datums.html?id=9414290'],
 octO:['NOAA CO-OPS verified six-minute levels, 9414290\nOctober 10–17, 2025 GMT, MLLW, metric',query('20251010','20251017','9414290','water_level')],
 octP:['NOAA CO-OPS harmonic predictions, 9414290\nOctober 10–17, 2025 GMT; matched six-minute grid',query('20251010','20251017','9414290','predictions')],
 bos:['NOAA CO-OPS Boston 8443970\nStation metadata and height references','https://tidesandcurrents.noaa.gov/stationhome.html?id=8443970'],
 bosO:['NOAA CO-OPS verified six-minute levels, 8443970\nOctober 10–17, 2025 GMT, MLLW, metric',query('20251010','20251017','8443970','water_level')],
 bosP:['NOAA CO-OPS harmonic predictions, 8443970\nOctober 10–17, 2025 GMT; matched six-minute grid',query('20251010','20251017','8443970','predictions')],
 methods:['Computation record\nPinned inputs and reproducible peak and clock rules','computations.html'],
 ktx:['KaTeX 0.16.22\nLocal typesetting and bundled math fonts','katex/LICENSE'],
 fonts:['Fira Sans\nTypeface license','fonts/OFL.txt']
};
const contentCount=52;
const slides=Array.from({length:contentCount},(_,i)=>{
 const n=i+1;
 const k=n<=5?['origin','obs','datum']:n<=10?['pred','fmt','harmonic']:n<=22?['obs','pred','ver']:n<=30?['octO','octP','ver']:n<=32?['ver','octO','obs']:n<=37?['obs','pred','fmt']:n<=46?['bos','bosO','bosP','ver']:n<=50?['origin','bosO','obs','octO','methods']:['obs','pred','methods','ktx','fonts'];
 return {sources:k.map(j=>cite[j])}
});
const biblio=TalkSources.collect(slides);
for(let at=0;at<biblio.length;at+=4)slides.push({sources:[],start:at});
const activities={
 5:{name:'Shift of the reference zero',min:-20,max:20,step:1,value:14,unit:' cm'},
 7:['Can a shared correction put B above A?','Yes','No','Unsure'],
 9:{name:'Extra correction to B',min:0,max:70,step:1,value:33,unit:' mm'},
 13:['What B residual gives a strictly higher B?','109 mm','142 mm','Over 142 mm'],
 20:['Which is higher after opening both windows?','A','B','Tie'],
 22:['Can keeping fewer samples raise that window’s maximum?','Yes','No','It depends'],
 27:['Must A’s 1 mm lead survive when retaining every other report?','Yes','No','Unsure'],
 28:{name:'12-minute clock phase',min:0,max:6,step:6,value:0,unit:' min'},
 32:{name:'Assumed bound on each reported height',min:0,max:65,step:1,value:5,unit:' mm'},
 33:['How many joint choices if both windows share one clock?','10','20','100'],
 35:{name:'Common hourly phase after midnight GMT',min:0,max:54,step:6,value:30,unit:' min'},
 42:['When can the sampled Boston B exceed A?','Shared only','Separate only','Both','Neither'],
 44:{name:'B hourly phase while A stays at 48 minutes',min:0,max:54,step:6,value:12,unit:' min'},
 49:['When is the reported Boston +12 mm possible?','Shared','Separate','Both']
};
const spokenDecisions=new Set([10,12,17,18,25,31,34,40,41,48,50]);

