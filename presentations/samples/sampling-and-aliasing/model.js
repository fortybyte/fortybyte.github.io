(function(root,builder){
  const out=builder();
  if(typeof module==='object'&&module.exports)module.exports=out;
  else root.AliasingModel=out;
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const TAU=Math.PI*2;
  const wrap=(x,q=1)=>{let n=Math.round(x*q*1e9)/1e9;return (n-Math.floor(n))/q;};
  const sign=(v,precision=2)=>Math.abs(v)<1e-8?'0':(v>0?'+':'−')+Number(Math.abs(v).toFixed(precision));
  const periodic=(v,F,q=1)=>{
    if(!(F>0&&Number.isInteger(q)&&q>=1&&Number.isFinite(v)))throw RangeError('Expected a positive camera rate, integer symmetry order and finite signed velocity.');
    const dx=v/F,z=dx*q,k=Math.floor(z),r=z-k,tie=Math.abs(r-.5)<1e-9;
    const candidates=tie?[v-(k+1)*F/q,v-k*F/q]:[v-(k+(r>.5?1:0))*F/q];
    const clean=x=>Math.abs(x)<1e-9?0:x;
    return {v,F,q,dx,angle:360*dx,alias:candidates.map(clean),tie,pattern:v*q,spacing:F/q};
  };
  const exposure=(v,F,frame,q=1)=>wrap(v*frame/F,q);
  function options(v,F,q,M){
    const spacing=F/q,i=Math.ceil((-M-v)/spacing-1e-10),j=Math.floor((M-v)/spacing+1e-10);
    return Array.from({length:Math.max(0,j-i+1)},(_,k)=>v+(i+k)*spacing);
  }
  const belt=(v,F,pitch=40)=>{const model=periodic(v/pitch,F);return {v,F,pitch,step:v/F,phase:wrap(v/(pitch*F))*pitch,tie:model.tie,alias:model.alias.map(x=>x*pitch)};};
  function arcGap(a,b){return 360*Math.abs(wrap(a-b+.5)-.5);}
  function names(values,precision=2){return values.length===2?'±'+Number(Math.abs(values[0]).toFixed(precision)):sign(values[0],precision);}
  const widgets={
    8:{title:'Extra turns per frame',key:'laps',data:[-1,0,1,2,3],labels:['−1','0','+1','+2','+3'],normal:1,unit:'turns'},
    12:{title:'Time within one frame interval',key:'fraction',data:[0,.25,.5,.75,1],labels:['Start','¼','½','¾','End'],normal:.5,unit:'interval'},
    21:{title:'Frames per second',key:'camera',data:[5,6,8,9,10,11,12],normal:10,unit:'frames/s'},
    28:{title:'Frames per second',key:'symRate',data:[12,20,40,41],normal:12,unit:'frames/s'},
    29:{title:'Distinguishing marks',key:'marked',data:[0,1],labels:['Four alike','One marked'],normal:1,unit:''},
    35:{title:'New camera rate (frames/s)',key:'beltChoice',data:[6,9,10,12],normal:null,unit:'frames/s'},
    36:{title:'Frames per second',key:'pairRate',data:[6,9,10,12],normal:9,unit:'frames/s'},
    37:{title:'Camera rate (frames/s)',key:'allChoice',data:[6,9,10,12],normal:null,unit:'frames/s'},
    38:{title:'Frames per second',key:'boundRate',data:[6,9,10,12],normal:10,unit:'frames/s'}
  };
  const motorRange={min:-12,max:12,step:.5,normal:5};
  const chooseMotor=x=>Math.min(motorRange.max,Math.max(motorRange.min,Math.round(x/motorRange.step)*motorRange.step));
  function saw(F,q=1,lo=motorRange.min,hi=motorRange.max){
    if(!(F>0&&Number.isInteger(q)&&q>=1&&hi>lo))throw RangeError('Expected a positive sampled repeat rate and an ordered motor interval.');
    const gap=F/q,segments=[],ties=[];
    for(let k=Math.floor(lo/gap+.5);k<=Math.floor(hi/gap+.5);k++){
      const a=Math.max(lo,(k-.5)*gap),b=Math.min(hi,(k+.5)*gap);
      if(b>a)segments.push({a,b,y0:a-k*gap,y1:b-k*gap});
    }
    for(let k=Math.ceil(lo/gap-.5);k<=Math.floor(hi/gap-.5);k++){const v=(k+.5)*gap;ties.push({v,alias:periodic(v,F,q).alias});}
    return {lo,hi,segments,ties};
  }
  const initial=()=>({...Object.fromEntries(Object.values(widgets).map(x=>[x.key,x.normal])),motor:motorRange.normal});
  function rig(beat,d){
    if(![17,21,28,29].includes(beat))return null;
    return {F:beat===17?5:beat===21?d.camera:beat===28?d.symRate:12,q:beat===28||(beat===29&&!d.marked)?4:1,v:beat===21?d.motor:5};
  }
  function replay({F,q,v},seconds){
    const t=Math.max(0,Math.min(1,seconds)),n=Math.floor(t*F+1e-9);
    return {F,q,v,t,n,stamp:n/F,actual:wrap(v*t,q),sample:exposure(v,F,n,q)};
  }
  return {TAU,wrap,periodic,exposure,sign,names,arcGap,belt,widgets,initial,options,rig,replay,motorRange,chooseMotor,saw};
});
