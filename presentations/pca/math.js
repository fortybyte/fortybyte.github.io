'use strict';
const PCA=(()=>{
  const vector=d=>new Float64Array(d);
  function dot(x,y) {
    let t=0;
    for(let i=0;i<x.length;i++)t+=x[i]*y[i];
    return t;
  }
  function addScaled(x,y,a) {
    for(let i=0;i<x.length;i++)x[i]+=y[i]*a;
    return x;
  }
  function diagonalize(C) {
    const d=C.length,V=C.map((_,i)=>{const v=vector(d);v[i]=1;return v});
    const scale=Math.max(...C.map((r,i)=>r[i]));
    if(scale===0)return [];
    for(let sweep=0;sweep<64;sweep++){
      let rotating=false;
      for(let i=0;i<d;i++)for(let j=i+1;j<d;j++){
        const off=C[i][j];
        if(Math.abs(off)<=scale*2e-15)continue;
        rotating=true;
        const tau=(C[j][j]-C[i][i])/(2*off);
        const t=(tau<0?-1:1)/(Math.abs(tau)+Math.hypot(1,tau));
        const c=1/Math.hypot(1,t),s=c*t;
        for(let k=0;k<d;k++){
          if(k!==i&&k!==j){
            const a=C[i][k],b=C[j][k];
            C[i][k]=C[k][i]=c*a-s*b;
            C[j][k]=C[k][j]=s*a+c*b;
          }
          const a=V[i][k],b=V[j][k];
          V[i][k]=c*a-s*b;V[j][k]=s*a+c*b;
        }
        C[i][i]-=t*off;C[j][j]+=t*off;C[i][j]=C[j][i]=0;
      }
      if(!rotating)break;
    }
    return V.map((v,i)=>({v,value:C[i][i]})).filter(o=>o.value>scale*1e-12).sort((a,b)=>b.value-a.value);
  }
  function fit(rows) {
    const n=rows.length,d=rows[0]?.length;
    if(n<2||!d||rows.some(r=>r.length!==d||!r.every(Number.isFinite)))throw TypeError('PCA expects finite, equal-length observations.');
    const mean=vector(d);
    for(const row of rows)addScaled(mean,row,1/n);
    const center=x=>addScaled(Float64Array.from(x),mean,-1);
    const z=rows.map(center),dual=n<d,l=Math.min(n,d),C=Array.from({length:l},()=>vector(l));
    if(dual) {
      for(let i=0;i<n;i++)for(let j=0;j<=i;j++)C[i][j]=C[j][i]=dot(z[i],z[j])/n;
    } else {
      for(const x of z)for(let i=0;i<d;i++){
        const row=C[i],a=x[i]/n;
        for(let j=0;j<=i;j++)row[j]+=a*x[j];
      }
      for(let i=0;i<d;i++)for(let j=0;j<i;j++)C[j][i]=C[i][j];
    }
    const spectrum=diagonalize(C),values=spectrum.map(o=>o.value);
    const modes=spectrum.map(({v,value})=>{
      let u=v;
      if(dual){
        u=vector(d);
        for(let i=0;i<n;i++)addScaled(u,z[i],v[i]/Math.sqrt(value*n));
      }
      let largest=0;
      for(const x of u)if(Math.abs(x)>Math.abs(largest))largest=x;
      if(largest<0)for(let i=0;i<d;i++)u[i]=-u[i];
      return u;
    });
    const rank=modes.length;
    const read=(x,k)=>modes.slice(0,k).map(v=>dot(x,v));
    const scores=z.map(x=>read(x,rank));
    function project(x,k=rank){return read(center(x),k)}
    function restore(weights){
      const x=mean.slice();
      weights.forEach((v,j)=>addScaled(x,modes[j],v));
      return x;
    }
    function reconstruct(x,k=rank){return restore(project(x,k))}
    return {mean,modes,values,scores,rank,project,restore,reconstruct};
  }
  return {fit,dot};
})();
