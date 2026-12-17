/* Scalar monochromatic Fraunhofer model, ideal 1-D slit, normal incidence.
   Position is measured from the incoming plane wave's axial direction.
   Slit widths in µm, wavelengths in nm, screen distances in m, offsets in mm. */
(function(root){
  'use strict';
  const pi=Math.PI, TAU=2*pi, clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
  function sinc(x){
    if(Math.abs(x)<1e-6) return 1-(pi*x)**2/6;
    if(Number.isInteger(x)) return 0;
    return Math.sin(pi*x)/(pi*x);
  }
  // lab / screen
  const rad=deg=>deg*pi/180, deg=r=>r*180/pi;
  const sinAt=(mm,L)=>mm/Math.hypot(mm,1000*L);
  const angle=(a,w)=>w>1000*a?null:Math.asin(w/(1000*a));
  const width=(a,w,L)=>w>=1000*a?Infinity:2000*L*Math.tan(angle(a,w));
  const cycles=(mm,a,w,L)=>a*1000/w*sinAt(mm,L);
  const x0=width(100,500,2)/2;
  const intensity=(mm,a=100,w=500,L=2)=>sinc(cycles(mm,a,w,L))**2;
  // Use the SAME laser, distance and slit height for width comparisons.
  const fixed=(mm,a)=>intensity(mm,a)*(a/100)**2;
  const fresnel=(a,w,L)=>(a*1e-6/2)**2/(w*1e-9*L);
  const sagCycles=(a,w,L)=>(a*1e-6/2)**2/((Math.hypot(L,a*1e-6/2)+L)*w*1e-9);
  // Complex contribution from the first fraction f of the ORIGINAL aperture:
  // integral_0^f exp(2 pi i q u) du. Global phase origin at the fixed jaw.
  function z(q,f){
    const h=f*sinc(q*f),phase=pi*q*f;
    return [h*Math.cos(phase),h*Math.sin(phase)];
  }
  const power=(q,f)=>Math.hypot(...z(q,f))**2;
  const direction=.21/24;
  // Ideal 24 m × 6 m rectangular receiver. Angle of long axis east of north.
  function radio(s,rotation,waveCm){
    const r=rad(rotation),lambda=waveCm/100;
    return (sinc(24*s*Math.sin(r)/lambda)*sinc(6*s*Math.cos(r)/lambda))**2;
  }
  const api={pi,TAU,clamp,sinc,rad,deg,sinAt,angle,width,cycles,x0,intensity,fixed,fresnel,sagCycles,z,power,direction,radio};
  root.Optics=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);
