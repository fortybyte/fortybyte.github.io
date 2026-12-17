'use strict';
window.program=(()=>{
const tpf=['NASA TESS, Sector 9: TIC 29914747 (2019)\nMAST 120 s target pixels, camera 2 CCD 3, release 46. Calibrated FLUX and aperture bitmap replotted here.','https://stpubdata.s3.amazonaws.com/tess/public/tid/s0009/0000/0000/2991/4747/tess2019058134432-s0009-0000000029914747-0139-s_tp.fits'];
const how=['Calculating the detector maps and light curves\nTime windows, pixel weights, common samples, color scales, overlap, sensitivity and sky registration.','methods.html'];
const dict=['TESS Science Data Products Description, Rev. F\nTarget pixel table, p. 28; aperture definition and quality flags, Table 32.','https://archive.stsci.edu/files/live/sites/mast/files/home/missions-and-data/active-missions/tess/_documents/EXP-TESS-ARC-ICD-TM-0014-Rev-F.pdf#page=28'];
const inst=['TESS Instrument Handbook, v0.1\nCalibration and background subtraction, p. 61.','https://archive.stsci.edu/files/live/sites/mast/files/home/missions-and-data/active-missions/tess/_documents/TESS_Instrument_Handbook_v0.1.pdf#page=61'];
const phot=['NASA HEASARC, TESS aperture photometry tutorial\nMask construction and summing a target pixel time series.','https://heasarc.gsfc.nasa.gov/docs/tess/Aperture-Photometry-Tutorial.html'];
const timing=['D. Joffe & T. Tran, Physics 8, 81 (2026)\nTable 8: primary-event timing. §§2.2, 2.3, 2.6.2, 3.2: source positions and Gaia. Figure 12 and Table 9: joint fit.','https://www.mdpi.com/2624-8174/8/4/81'];
const imaging=['TESS Science Data Products Description, Rev. F\nData Validation difference images, p. 83. The classroom statistic is a separate calculation.','https://ntrs.nasa.gov/api/citations/20205008729/downloads/EXP-TESS-ARC-ICD-TM-0014-Rev-F_v2.pdf#page=83'];
const prf=['A. Hadjigeorghiou & D. J. Armstrong, MNRAS 527 (2024)\nThe positional probability and true host star identification of TESS exoplanet candidates, §§2.4–2.6.','https://academic.oup.com/mnras/article/527/2/4018/7330796'];
const data=['MAST at STScI, Data Use Policy\nPublic NASA science data. The archive license does not cover illustrations from journal articles.','https://archive.stsci.edu/publishing/data-use'];
const font=['Fira Sans, Mozilla Foundation and Telefonica S.A.\nLocal regular and semibold faces. SIL Open Font License.','fonts/OFL.txt'];
const katex=['KaTeX, Khan Academy and contributors\nLocal mathematical typesetting. MIT license.','katex/LICENSE'];
const mathfont=['KaTeX typefaces\nLocal mathematical fonts and license.','katex/FONT-LICENSE'];
const slides=Array.from({length:55},(_,j)=>{
 const n=j+1;
 let sources=n>=23&&n<=26?[how]:[tpf,how];
 if(n>=3&&n<=9||n>=27&&n<=33||n===38)sources.push(dict);
 if(n===3||n===5)sources.push(inst);
 if(n===4||n===5||n===27)sources.push(phot);
 if(n===5||n===6||n===7||n>=31)sources.push(timing);
 if(n===10||n===11||n>=50&&n<=53)sources.push(imaging);
 if(n>=51&&n<=54)sources.push(prf);
 if(n===55)sources.push(data,font,katex,mathfont);
 return {sources}
});
const entries=TalkSources.collect(slides),per=3;
const credits=[
'TESS observations were funded through the NASA Explorer Program, processed at NASA Ames by SPOC and retrieved from MAST at STScI.',
'The time series and maps here use new sums of the calibrated pixels. No published figures were imported.',
'The catalog comparison uses a static tangent-plane projection. No pixel-response fit was performed in this calculation.',
'All diagrams are drawn locally in code. Text, equations and charts work offline. External sources open separately.'
];
return {slides,entries,per,credits,count:slides.length+Math.ceil(entries.length/per)};
})();
