/* Geometry in metres; velocity in metres per second. Positive means along the chosen normal.
   Drop marks are equal-spaced guides to the ideal velocity field, not a precipitation dataset. */
(function(root){
  'use strict';
  const pi=Math.PI, rad=pi/180, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),
    vdot=(a,b)=>a.reduce((acc,v,i)=>acc+v*b[i],0),
    cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],
    mul=(a,k)=>a.map(v=>v*k), add=(a,b)=>a.map((v,i)=>v+b[i]);
  function plane(angle,stretch=0,u=0,sign=1){
    const a=angle*rad, c=Math.cos(a), s=Math.sin(a);
    // A one-metre hinge stays fixed. The other edge can be rigid or stretched to the unit footprint.
    const span=(1-stretch)+stretch/Math.max(c,1e-9);
    const d=span*c,h=span*s;
    const tx=[d,0,h],ty=[0,1,0],N=mul(cross(tx,ty),sign),F=[u,0,-2];
    const normal=mul(N,1/span);
    const phi=vdot(N,F);
    return {span,d,h,N,F,normal,phi,collection:Math.abs(phi),m:Math.tan(a)};
  }
  function dome(z,azimuth,lambda,swirl=false){
    const q=Math.sqrt(Math.max(0,1-z*z)), x=q*Math.cos(azimuth), y=q*Math.sin(azimuth);
    const n=[x,y,z],F=swirl?[-y,x,0]:[lambda*x,lambda*y,lambda*z-2];
    return {n,F,density:vdot(n,F)};
  }
  function balance(lambda){
    // Integrate (lambda - 2z) against the unit sphere's band measure 2 pi dz.
    const z0=clamp(lambda/2,0,1), plus=2*pi*(lambda*z0-z0*z0);
    const closed=2*pi*lambda, disk=2*pi, shell=closed-disk;
    return {z0,plus,minus:shell-plus,closed,disk,shell};
  }
  const api={pi,rad,clamp,vdot,cross,mul,add,plane,dome,balance};
  if(typeof module!=='undefined' && module.exports)module.exports=api;else root.Flux=api;
})(typeof window!=='undefined'?window:this);
