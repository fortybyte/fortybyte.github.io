'use strict';
const Ice = (source=>{
 const PI=Math.PI, step=PI/720, a=6378.137, f=1/298.257223563, e2=f*(2-f), e=Math.sqrt(e2), R=6371.007180918;
 const rad=x=>x*PI/180, range=n=>Array.from({length:n},(_,i)=>i);
 const lat=k=>89.875-.25*k, width=x=>a*Math.cos(rad(x))*step/Math.sqrt(1-e2*Math.sin(rad(x))**2);
 function integral(phi){
   const u=Math.sin(phi);
   return a*a*(1-e2)/2*(u/(1-e2*u*u)+Math.atanh(e*u)/e);
 }
 const area=k=>step*(integral(PI/2-k*step)-integral(PI/2-(k+1)*step));
 const sphere=k=>step*R*R*(Math.cos(k*step)-Math.cos((k+1)*step));
 const W=range(360).map(area);
 function unpack(runs,w){
   const columns=new Float64Array(w), bins=range(101).map(()=>[0,0]);
   let n=0,A=0,I=0,S=0;
   const rows=runs.map((r,k)=>{
     const p=new Uint8Array(w).fill(255), weight=W[k];
     let num=0,codeSum=0;
     for(const [start,seq] of r){
       const bytes=atob(seq);
       for(let j=0;j<bytes.length;j++){
         const t=bytes.charCodeAt(j),i=start+j;
         if(t<15||t>100||i<0||i>=w||p[i]!==255)throw Error('Invalid grid run');
         p[i]=t;num++;codeSum+=t;columns[i]+=weight;
         bins[t][0]++;bins[t][1]+=weight;
       }
     }
     n+=num;A+=num*weight;S+=num*sphere(k);I+=codeSum/100*weight;
     return {k,n:num,p,weight,A:num*weight,I:codeSum/100*weight,S:num*sphere(k),avg:num?codeSum/num:0};
   });
   return {w,rows,columns,bins,n,A,I,S,mean:A/n};
 }
 const june=source.june.map(r=>unpack(r,1440)),july=source.july.map(r=>unpack(r,480));
 const anchor=[40,120].map((k,h)=>({k,lat:lat(k),p:june[h].rows[k].p[0],A:W[k],width:width(lat(k))}));
 const thresholds=[10,15,16,20,30,50], labels=['≥10%','≥15%','>15%','≥20%','≥30%','≥50%'];
 function tally(bins,t){
   let n=0,A=0,I=0;
   for(let p=t;p<=100;p++){n+=bins[p][0];A+=bins[p][1];I+=bins[p][1]*p/100;}
   return {n,A,I};
 }
 const bins=[source.bins['20240623'],june.map(m=>m.bins),source.bins['20240707']];
 const tests=thresholds.map(t=>bins.map(b=>b.map(z=>tally(z,t))));
 const extra=bins[1].map(b=>tally(b,99));
 function lottery(step){
   const starts=step===1?1440:180;
   const trials=range(starts).map(i=>{
     const z=june.map(m=>180*range(8).reduce((s,k)=>s+m.columns[(i+k*step)%1440],0));
     return {gap:z[1]-z[0],z};
   });
   const average=trials.reduce((s,r)=>s+r.gap,0)/starts;
   const wrong=trials.filter(r=>r.gap<0).length;
   const rms=Math.sqrt(trials.reduce((s,r)=>s+(r.gap-average)**2,0)/starts);
   return {step,starts,trials,average,wrong,rms};
 }
 const games=[lottery(1),lottery(180)];
 function pack(n,k,depth,start){
   if(!Number.isInteger(n)||!Number.isInteger(start)||n<0||start<0||start+n>depth*480)throw Error('Capacity exceeded');
   return range(depth).reduce((s,j)=>s+Math.max(0,Math.min((j+1)*480,start+n)-Math.max(j*480,start))*W[j+k],0);
 }
 function margins(deg){
   const depth=deg*4;
   return july.map(m=>{
     const bands=range(30/deg).map(i=>{
       const k=i*depth, n=m.rows.slice(k,k+depth).reduce((s,r)=>s+r.n,0);
       return {n,k,depth,lo:pack(n,k,depth,0),hi:pack(n,k,depth,480*depth-n)};
     });
     if(bands.reduce((s,b)=>s+b.n,0)!==m.n)throw Error('Unexpected low latitude');
     return {bands,lo:bands.reduce((s,b)=>s+b.lo,0),hi:bands.reduce((s,b)=>s+b.hi,0)};
   });
 }
 const limits={10:margins(10),15:margins(15),30:margins(30)};
 const cutoff=Math.atan(Math.sinh(Math.PI))*180/PI;
 const clipped=june.map(m=>m.rows.filter(r=>lat(r.k)>cutoff).reduce((s,r)=>({n:s.n+r.n,A:s.A+r.A}),{n:0,A:0}));
 if(!W.every((x,i)=>x>0&&(!i||x>W[i-1]))||Math.abs(W.reduce((s,w)=>s+2880*w,0)-510065621.724)>0.01)throw Error('Geometry mismatch');
 return {W,R,step,e2,a,width,area,sphere,lat,range,rad,june,july,anchor,thresholds,labels,tests,extra,games,pack,limits,cutoff,clipped};
})(iceField);
