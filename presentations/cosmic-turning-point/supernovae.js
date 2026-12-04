'use strict';
// Riess et al. (2004), Table 5, gold subset: SN, redshift, distance modulus, 1-sigma error (mag).
const goldSNe=[
 ["1990T", 0.04, 36.38, 0.19],
 ["1990af", 0.05, 36.84, 0.21],
 ["1990O", 0.0307, 35.9, 0.2],
 ["1991S", 0.056, 37.31, 0.18],
 ["1991U", 0.0331, 35.54, 0.2],
 ["1991ag", 0.0141, 34.13, 0.25],
 ["1992J", 0.046, 36.35, 0.21],
 ["1992P", 0.0265, 35.64, 0.2],
 ["1992aq", 0.101, 38.73, 0.2],
 ["1992ae", 0.075, 37.77, 0.19],
 ["1992au", 0.061, 37.3, 0.22],
 ["1992al", 0.0141, 34.12, 0.25],
 ["1992ag", 0.0262, 35.06, 0.24],
 ["1992bl", 0.043, 36.53, 0.19],
 ["1992bh", 0.045, 36.97, 0.18],
 ["1992bg", 0.036, 36.17, 0.19],
 ["1992bk", 0.058, 37.13, 0.19],
 ["1992bs", 0.063, 37.67, 0.19],
 ["1992bc", 0.0186, 34.96, 0.22],
 ["1992bp", 0.079, 37.94, 0.18],
 ["1992br", 0.088, 38.07, 0.28],
 ["1992bo", 0.0178, 34.7, 0.23],
 ["1993B", 0.071, 37.78, 0.19],
 ["1993H", 0.0251, 35.09, 0.21],
 ["1993O", 0.052, 37.16, 0.18],
 ["1993ah", 0.0286, 35.53, 0.21],
 ["1993ac", 0.049, 36.9, 0.2],
 ["1993ag", 0.05, 37.08, 0.19],
 ["1993ae", 0.018, 34.29, 0.23],
 ["1994M", 0.0244, 35.09, 0.2],
 ["1994Q", 0.029, 35.7, 0.19],
 ["1994S", 0.0161, 34.5, 0.24],
 ["1994T", 0.036, 36.01, 0.2],
 ["1995K", 0.478, 42.48, 0.23],
 ["1995az", 0.45, 42.13, 0.21],
 ["1995ay", 0.48, 42.37, 0.2],
 ["1995ax", 0.615, 42.85, 0.23],
 ["1995aw", 0.4, 42.04, 0.19],
 ["1995ac", 0.049, 36.52, 0.2],
 ["1995ak", 0.0219, 34.7, 0.22],
 ["1995ba", 0.388, 42.07, 0.19],
 ["1995bd", 0.0152, 34.11, 0.25],
 ["1996C", 0.0276, 35.9, 0.2],
 ["1996E", 0.425, 41.7, 0.4],
 ["1996H", 0.62, 43.11, 0.3],
 ["1996I", 0.57, 42.81, 0.25],
 ["1996J", 0.3, 41.01, 0.25],
 ["1996K", 0.38, 42.02, 0.22],
 ["1996U", 0.43, 42.33, 0.34],
 ["1996ab", 0.124, 39.2, 0.22],
 ["1996bo", 0.0165, 33.82, 0.27],
 ["1996bv", 0.0167, 34.21, 0.23],
 ["1996bl", 0.0348, 36.17, 0.19],
 ["1996cl", 0.828, 43.96, 0.46],
 ["1996ci", 0.495, 42.25, 0.19],
 ["1997E", 0.0132, 34.02, 0.26],
 ["1997F", 0.58, 43.04, 0.21],
 ["1997H", 0.526, 42.56, 0.18],
 ["1997I", 0.172, 39.79, 0.18],
 ["1997N", 0.18, 39.98, 0.18],
 ["1997P", 0.472, 42.46, 0.19],
 ["1997Q", 0.43, 41.99, 0.18],
 ["1997R", 0.657, 43.27, 0.2],
 ["1997Y", 0.0166, 34.54, 0.23],
 ["1997ai", 0.45, 42.1, 0.23],
 ["1997ac", 0.32, 41.45, 0.18],
 ["1997aj", 0.581, 42.63, 0.19],
 ["1997aw", 0.44, 42.57, 0.4],
 ["1997as", 0.508, 41.64, 0.35],
 ["1997am", 0.416, 42.1, 0.19],
 ["1997ap", 0.83, 43.85, 0.19],
 ["1997af", 0.579, 42.86, 0.19],
 ["1997bh", 0.42, 41.76, 0.23],
 ["1997bb", 0.518, 42.83, 0.3],
 ["1997bj", 0.334, 40.92, 0.3],
 ["1997cn", 0.0175, 34.52, 0.25],
 ["1997cj", 0.5, 42.74, 0.2],
 ["1997ce", 0.44, 42.08, 0.19],
 ["1997dg", 0.0297, 36.12, 0.2],
 ["1997do", 0.0104, 33.73, 0.33],
 ["1997ez", 0.778, 43.81, 0.35],
 ["1997ek", 0.86, 44.03, 0.3],
 ["1997eq", 0.538, 42.66, 0.18],
 ["1997ff", 1.755, 45.53, 0.35],
 ["1998I", 0.886, 42.91, 0.81],
 ["1998J", 0.828, 43.61, 0.61],
 ["1998M", 0.63, 42.62, 0.24],
 ["1998V", 0.017, 34.47, 0.23],
 ["1998ac", 0.46, 41.83, 0.4],
 ["1998bi", 0.74, 43.35, 0.3],
 ["1998ba", 0.43, 42.36, 0.25],
 ["1998bp", 0.0104, 33.21, 0.32],
 ["1998co", 0.0171, 34.68, 0.24],
 ["1998cs", 0.0327, 36.08, 0.19],
 ["1998dx", 0.053, 36.97, 0.18],
 ["1998ef", 0.017, 34.18, 0.23],
 ["1998eg", 0.0234, 35.36, 0.2],
 ["1999Q", 0.46, 42.56, 0.27],
 ["1999U", 0.5, 42.75, 0.19],
 ["1999X", 0.0257, 35.41, 0.2],
 ["1999aa", 0.0157, 34.58, 0.24],
 ["1999cc", 0.0316, 35.85, 0.19],
 ["1999cp", 0.0104, 33.56, 0.31],
 ["1999dk", 0.0141, 34.43, 0.26],
 ["1999dq", 0.0136, 33.73, 0.26],
 ["1999ef", 0.038, 36.67, 0.18],
 ["1999fw", 0.278, 41.0, 0.41],
 ["1999fk", 1.056, 44.25, 0.23],
 ["1999fm", 0.949, 43.99, 0.25],
 ["1999fj", 0.815, 43.76, 0.33],
 ["1999ff", 0.455, 42.29, 0.28],
 ["1999fv", 1.19, 44.19, 0.34],
 ["1999fn", 0.477, 42.38, 0.21],
 ["1999gp", 0.026, 35.62, 0.2],
 ["2000B", 0.0193, 34.59, 0.23],
 ["2000bk", 0.0266, 35.36, 0.21],
 ["2000cf", 0.036, 36.39, 0.18],
 ["2000cn", 0.0233, 35.14, 0.21],
 ["2000dk", 0.0164, 34.41, 0.24],
 ["2000dz", 0.5, 42.75, 0.24],
 ["2000eh", 0.49, 42.41, 0.25],
 ["2000ee", 0.47, 42.74, 0.23],
 ["2000eg", 0.54, 41.96, 0.41],
 ["2000ec", 0.47, 42.77, 0.21],
 ["2000fr", 0.543, 42.68, 0.19],
 ["2000fa", 0.0218, 35.06, 0.21],
 ["2001V", 0.0162, 34.13, 0.23],
 ["2001fs", 0.873, 43.75, 0.38],
 ["2001fo", 0.771, 43.12, 0.17],
 ["2001hy", 0.811, 43.97, 0.35],
 ["2001hx", 0.798, 43.88, 0.31],
 ["2001hs", 0.832, 43.55, 0.29],
 ["2001hu", 0.882, 43.9, 0.3],
 ["2001iw", 0.34, 40.71, 0.27],
 ["2001iv", 0.397, 40.89, 0.3],
 ["2001iy", 0.57, 42.88, 0.31],
 ["2001ix", 0.71, 43.05, 0.32],
 ["2001jp", 0.528, 42.77, 0.25],
 ["2001jh", 0.884, 44.23, 0.19],
 ["2001jf", 0.815, 44.09, 0.28],
 ["2001jm", 0.977, 43.91, 0.26],
 ["2002dc", 0.475, 42.14, 0.19],
 ["2002dd", 0.95, 44.06, 0.26],
 ["2002fw", 1.3, 45.27, 0.19],
 ["2002hr", 0.526, 43.01, 0.27],
 ["2002hp", 1.305, 44.7, 0.22],
 ["2002kd", 0.735, 43.09, 0.19],
 ["2002ki", 1.14, 44.84, 0.3],
 ["2003az", 1.265, 45.2, 0.2],
 ["2003ak", 1.551, 45.3, 0.22],
 ["2003bd", 0.67, 43.19, 0.28],
 ["2003be", 0.64, 43.07, 0.21],
 ["2003dy", 1.34, 45.05, 0.25],
 ["2003es", 0.954, 44.28, 0.31],
 ["2003eq", 0.839, 43.86, 0.22],
 ["2003eb", 0.899, 43.64, 0.25],
 ["2003lv", 0.94, 43.87, 0.2]
];

const coastDistance=z=>z*(1+z/2);
const modulusOffset=([,z,mu])=>mu-5*Math.log10(coastDistance(z));
const weight=row=>1/row[3]**2;
function weightedMean(rows,value){
 return rows.reduce((s,row)=>s+weight(row)*value(row),0)/rows.reduce((s,row)=>s+weight(row),0);
}
const meanVariance=rows=>1/rows.reduce((s,row)=>s+weight(row),0);
const localAnchor=goldSNe.filter(row=>row[1]<.1);
const zeroPoint=weightedMean(localAnchor,modulusOffset);
const residualEdges=[.1,.3,.5,.7,1,1.25,1.5,2];
const distanceBins=residualEdges.slice(1).map((upper,i)=>{
 const rows=goldSNe.filter(row=>row[1]>=residualEdges[i]&&row[1]<upper);
 return {z:weightedMean(rows,row=>row[1]),residual:weightedMean(rows,modulusOffset)-zeroPoint,
  sigma:Math.sqrt(meanVariance(rows)+meanVariance(localAnchor)),count:rows.length};
});

// The earlier worked example, projected into the observed distance modulus.
function modelOffset(z){
 const steps=128,dz=z/steps;
 let integral=0;
 for(let i=0;i<steps;i++){
  const mid=(i+.5)*dz;
  integral+=dz/Math.sqrt(matter*(1+mid)**3+vacuum);
 }
 return 5*Math.log10((1+z)*integral/coastDistance(z));
}
const modelZero=weightedMean(localAnchor,row=>modelOffset(row[1]));

function residualFigure(){
 const small=narrow(),w=small?355:880,h=small?332:385;
 const left=small?41:64,right=w-15,top=47,bottom=h-61;
 const x=z=>left+(right-left)*z/1.85;
 const y=r=>top+(bottom-top)*(.4-r);
 const font=small?13:18;
 let grid=label(left,22,'Distance residual (mag)',ink,'start',font+2)+label(right,22,'+ farther / − nearer',dim,'end',font);
 for(const r of [.4,.2,0,-.2,-.4,-.6]){
  grid+=line(left,y(r),right,y(r),r===0?'#b8b9b6':'#383c39',r===0?1.7:1);
  grid+=label(left-7,y(r)+4,r===0?'0':(r>0?'+':'−')+Math.abs(r).toFixed(1),dim,'end',font);
 }
 for(const z of [0,.5,1,1.5]){
  grid+=line(x(z),bottom,x(z),bottom+6)+label(x(z),bottom+23,String(z),dim,'middle',font);
 }
 grid+=label((left+right)/2,h-5,'Redshift, z',ink,'middle',font+1);
 const points=distanceBins.map((b,i)=>{
  const px=x(b.z),py=y(b.residual),lo=y(b.residual-b.sigma),hi=y(b.residual+b.sigma);
  return '<g class="distance-bin"'+(i>=4?' data-far="'+(i-4)+'"':'')+'><title>'+b.count+' supernovae, z = '+b.z.toFixed(2)+', residual '+b.residual.toFixed(2)+' ± '+b.sigma.toFixed(2)+' mag</title>'+
   line(px,lo,px,hi,amber,2)+line(px-4,lo,px+4,lo,amber,2)+line(px-4,hi,px+4,hi,amber,2)+dot(px,py,amber,small?4.8:6)+'</g>';
 }).join('');
 const path=Array.from({length:186},(_,i)=>{
  const z=.001+i*(1.849/185);
  return (i?'L':'M')+x(z).toFixed(2)+' '+y(modelOffset(z)-modelZero).toFixed(2);
 }).join(' ');
 return '<figure class="residual-figure"><figcaption>2004 gold sample · Type Ia supernovae</figcaption>'+
  svg(w,h,'Binned distance residuals relative to an empty, coasting universe. Positive means farther. Whiskers show one standard uncertainty.',grid+'<path class="distance-model" d="'+path+'" fill="none" stroke="'+mint+'" stroke-width="3" />'+points)+
  '<div class="residual-key"><span class="warm">● Bin mean ± 1σ</span><span>0 = empty, coasting universe</span></div>'+
  '</figure><div class="residual-caption"><p>Where will the points beyond <i>z</i> = 1 fall?</p><p>Farthest bin · two supernovae · −0.29 ± 0.19 mag</p><p><span class="cool">━</span> Earlier deceleration followed by recent acceleration</p></div>';
}
