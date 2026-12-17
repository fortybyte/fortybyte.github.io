'use strict';
const atlasPages=(()=>{
 const cdr=['Huang et al. (2020). NOAA 0.25° Daily OISST v2.1\nNCEI, ice and coordinates. Final daily files, June–July 2024.','https://doi.org/10.25921/RE9P-PT57'];
 const usage=['NOAA Climate Data Record Program\nData use and attribution, p. 1.','https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/UseAgreement_01B-09.pdf#page=1'];
 const full=['Daily files, calculations and integrity checks\nSubset, dates, credits, grid transformations and SHA-256 pins.','reconstruction.txt'];
 const field=['NOAA NCEI. Additional data\nSeven-day median and proxy sea-surface temperatures.','https://www.ncei.noaa.gov/products/optimum-interpolation-sst'];
 const warning=['NOAA CDRP-ATBD-0303, Rev. 2 (2013)\n§2.1 p. 8, fraction convention and limits on use.','https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/AlgorithmDescription_01B-09.pdf#page=8'];
 const nsidc=['NSIDC. Sea ice area and extent\n15% rule and whole versus fractional cells. Not the grid used here.','https://nsidc.org/learn/ask-scientist/what-difference-between-sea-ice-area-and-extent'];
 const nga=['NGA. World Geodetic System 1984\nEllipsoid defining parameters.','https://earth-info.nga.mil/?action=wgs84&dir=wgs84'];
 const osu=['Oregon State. The Geometry of Vector Calculus\nSimple Scalar Surface Integrals, sphere. Latitude replaces colatitude.','https://sites.science.oregonstate.edu/BridgeBook/book/math/sphereint.html'];
 const rhumb=['C. F. F. Karney. The area of rhumb polygons\nWhy a boundary along a parallel matters.','https://link.springer.com/article/10.1007/s11200-024-0709-z'];
 const geom=['Recompute the displayed quantities\nEditable JavaScript: areas, selection, lottery, packing bounds.','geometry.js'];
 const cea=['PROJ. Equal Area Cylindrical\nSpherical and ellipsoidal forms.','https://proj.org/en/stable/operations/projections/cea.html'];
 const merc=['PROJ. Mercator\nMathematical definition, spherical coordinates.','https://proj.org/en/stable/operations/projections/merc.html'];
 const shal=['C. R. Shalizi. Data collection (CMU)\nLecture 2, pp. 7–8, Eq. 8 and inclusion probabilities.','https://www.stat.cmu.edu/~cshalizi/networks/16-1/lectures/02/lecture-02.pdf#page=7'];
 const pages=Array.from({length:51},(_,i)=>({number:i+1,sources:[]}));
 const add=(a,b,...s)=>{for(let i=a;i<=b;i++)pages[i-1].sources.push(...s)};
 add(1,7,cdr,full);add(1,1,usage);add(2,7,field,warning);add(4,9,nsidc);
 add(8,16,nga,osu,geom);add(13,14,rhumb);add(15,48,cdr,full);add(15,28,geom,nga);
 add(22,22,osu);add(23,26,nsidc,warning);add(27,27,cea);add(28,28,merc);
 add(29,34,shal,geom);add(35,48,nga,geom);add(46,48,nsidc,warning);
 const links=TalkSources.collect(pages);
 const credits=[
   "Huang et al. (2020), NOAA NCEI. Final ice fields: 23 and 30 June, 7 and 31 July 2024, accessed 17 December 2026. The Climate Data Record originated with Richard Reynolds and colleagues. Data reused under NOAA’s CDR open-data policy.",
   "All maps and measurements were recomputed from the gridded estimates. These classroom calculations are not NOAA sea-ice products. The dark field makes no claim about land or open water.",
   "The eight-column experiment samples a fixed grid, not an instrument. Original diagrams and animations are rendered locally. Fira Sans (SIL OFL) and KaTeX (MIT and bundled font licenses)."
 ];
 function show(n){
   const pane=document.getElementById('references');pane.hidden=n<49;
   if(n<49)return;
   const p=n-49,start=[0,5,9][p],end=[5,9,links.length][p];
   TalkSources.render(document.getElementById('bibliography'),links.slice(start,end),{columns:innerWidth<600?1:2,start:start+1});
   document.getElementById('credit').textContent=credits[p];
   pane.scrollTop=0;
 }
 return {pages,links,show};
})();
