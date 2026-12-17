/* Motion and the dashboard never have different sources of truth.
   No clock advances a position. All durations below are morph durations in milliseconds. */
(function(root){
'use strict';
const {plane,dome,balance,clamp,pi,rad}=Flux;
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const ramp=(v,lo,hi)=>smooth((v-lo)/(hi-lo));
// The steepest supported stretched roof has slope 2 (about 63.435 degrees).
// Never create a stretched panel while passing through a near-vertical rigid state.
const stretchCeiling=64;
function morph(a,b,p){
  if(p<=0)return {...a}; if(p>=1)return {...b};
  const w=smooth(p),v={};
  for(const k of Object.keys(a))v[k]=a[k]+(b[k]-a[k])*w;
  const aSteep=a.tilt>stretchCeiling,bSteep=b.tilt>stretchCeiling;
  if(aSteep!==bSteep && (a.stretch||b.stretch)){
    // The high-angle endpoint is rigid. Trace the same numerical path in reverse:
    // turn to the low-angle endpoint, then stretch while holding that angle.
    // This also works when one endpoint is a live snapshot after interruption.
    const high=aSteep?a:b,low=aSteep?b:a,q=aSteep?p:1-p;
    v.tilt=high.tilt+(low.tilt-high.tilt)*smooth(2*q);
    v.stretch=high.stretch+(low.stretch-high.stretch)*smooth(2*q-1);
  }
  // A new comparison is distinct from the canopy already in motion.
  if(b.twin>a.twin)v.twin=a.twin+(b.twin-a.twin)*ramp(p,.53,1);
  if(b.twin<a.twin)v.twin=a.twin+(b.twin-a.twin)*ramp(p,0,.48);
  // Do not imply that a physical roof turns into a mathematical hemisphere.
  if(b.dome<a.dome && b.roof>a.roof) {
    v.dome=a.dome+(b.dome-a.dome)*ramp(p,0,.38);
    v.roof=a.roof+(b.roof-a.roof)*ramp(p,.38,1);
  }
  if(b.dome>a.dome && b.roof<a.roof) {
    v.roof=a.roof+(b.roof-a.roof)*ramp(p,0,.38);
    v.dome=a.dome+(b.dome-a.dome)*ramp(p,.38,1);
  }
  return v;
}
function fmt(x,dp=2,plus=false){
  const y=Number(x.toFixed(dp));
  return (y<0?'−':y>0&&plus?'+':'')+Math.abs(y);
}
function values(v){
  const rigid=plane(v.tilt),fixed=plane(v.tilt,1),roof=plane(v.tilt,v.stretch,v.u,v.sign<0?-1:1);
  const rate=x=>fmt(x)+' m³/s', phi=roof.phi, k=balance(v.lambda).shell/pi;
  const point=dome(v.z,-pi/3.25,v.lambda);
  const local=point.density;
  return {
    rainA:rate(rigid.collection),rainB:rate(fixed.collection),
    width:fmt(roof.d)+' m', fluxA:fmt(roof.phi),area:fmt(roof.span)+' m²',
    fluxB:rate(phi),phiA:rate(rigid.phi),phiB:rate(fixed.phi),
    windSplit:fmt(-roof.h*v.u,2,true)+' − 2 = '+rate(phi),windPhi:fmt(phi,2,true)+' m³/s',
    face:v.sign>0?'Upward normal':'Downward normal',
    swirlPhi:fmt(dome(v.z,-pi/3.25,v.lambda,true).density),
    shellPhi:Math.abs(k)<1e-8?'0':(k<0?'−':'+')+(Math.abs(Math.abs(k)-1)<1e-8?'':fmt(Math.abs(k)))+'π',
    local:fmt(local,2,true),direction:Math.abs(local)<1e-8?'Tangent here':local>0?'Outward here':'Inward here'
  }
}
function set(v,k,x){ if(k==='m') v.tilt=Math.atan(x)/rad; else v[k]=x; }
function get(v,k){return k==='m'?Math.tan(v.tilt*rad):v[k]}
const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
root.Score={morph,ramp,values,fmt,set,get,time};
})(window);
