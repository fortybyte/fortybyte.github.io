'use strict';
/* All controls are recomputed from decoded centroids or CC BY 4.0 annotation spans.
   The calibration rule was fixed outside this browser. The browser redoes the
   fit without accepting changes to the held-back model. */
window.lab=(()=>{
 const groups=[[],[]],clips=[[],[]],grids=[],typed=[[],[]];
 const threshold=(q,k)=>k===0?q>1e-12:q>=k/10-1e-12;
 for(const [split,id,frames,fps,spans] of timingRecords){
   const bounds=spans.map(([a,b])=>[a*fps/(frames*1e6),b*fps/(frames*1e6)]);
   groups[split].push(...bounds);clips[split].push({id,bounds});
 }
 function metric(a,b,x,y){const common=Math.max(0,Math.min(b,y)-Math.max(a,x));return common/(y-x+b-a-common)}
 function tally(dataset,x,y,k){
   let n=0;
   for(let j=0;j<dataset.length;j++){
     const [a,b]=dataset[j];
     if(threshold(metric(a,b,x,y),k))n++;
   }
   return n;
 }
 for(let i=0;i<20;i++)for(let j=i+1;j<=20;j++)
   grids.push({i,j,n:tally(groups[0],i/20,j/20,5)});
 const lead=[...grids].sort((a,b)=>b.n-a.n||(a.j-a.i)-(b.j-b.i)||a.i-b.i)[0];
 const models={whole:[0,1],fixed:[lead.i/20,lead.j/20],middle:[.45,.55]};
 const results={};
 for(const [model,[x,y]] of Object.entries(models)){
   results[model]=Array.from({length:10},(_,k)=>{
     let macro=0,n=0;
     for(const row of clips[1]){
       const r=tally(row.bounds,x,y,k);
       n+=r;macro+=r/row.bounds.length;
     }
     const published=frozenAudit.held[model][k];
     if(n!==published.n||Math.abs(macro/clips[1].length-published.video_macro)>1e-10)throw new Error('Timing cross-check failed');
     return {n,macro:macro/clips[1].length,p:n/groups[1].length};
   });
 }
 const [cal,test]=groups.map(g=>g.length);
 if(cal!==17251||test!==18189||lead.i!==2||lead.j!==6||lead.n!==1074)throw new Error('Grid validation failed');
 const pts=recordings.order.centroids,pass=pts.filter(q=>Math.abs(q[1]-175)<=8);
 const pairs=[];
 for(const [i,a] of pass)for(const [j,b] of pass)if(i<j)
   pairs.push({i,j,a,b,first:[a<175,b>=175],delta:[b-a>=1,b-a>=1]});
 const classify=(stride,phase)=>pass.filter(([i])=>(i-193)%stride===phase);
 const probabilities=f=>[Math.min(1,f/5),Math.min(1,Math.max(0,f/5-1))];
 return {metric,threshold,clips,grids,lead,results,cal,test,pts,pass,pairs,classify,probabilities,
  example:clips[0].find(q=>q.id==='video_10096'),
  stats:frozenAudit.bootstrap_4000_fixed_minus_whole,
  data:recordings.audio.data};
})();
