/* The light moves in one dimension, one millimetre per tick. Probability
   calculations use integer path counts. Only plotting converts to Number. */
(function(scope){
  "use strict";
  const GOLD_SEED=243249, SEEDS=[8731,4277,5607,9173];
  function rng(seed) {
    let s=seed|0;
    return function() {
      let t=s=(s+0x6D2B79F5)|0;
      t=Math.imul(t^t>>>15,t|1);
      t^=t+Math.imul(t^t>>>7,t|61);
      return ((t^t>>>14)>>>0)/4294967296;
    };
  }
  function sample(random,n) {
    const path=[0];
    for(let k=0;k<n;k++) path.push(path[k]+(random()<.5?-1:1));
    return path;
  }
  function paths(n) {
    if(!Number.isInteger(n)||n<0||n>12)throw RangeError('Enumerate only short paths.');
    let result=[[0]];
    for(let i=0;i<n;i++)result=result.flatMap(p=>[-1,1].map(s=>p.concat(p[i]+s)));
    return result;
  }
  const cache=new Map();
  function exact(n,block=1){
    if(!Number.isInteger(n)||n<0||n>128||!Number.isInteger(block)||block<1||n%block)throw RangeError('Use completed blocks.');
    const key=n+':'+block;
    if(cache.has(key))return cache.get(key);
    let m=n/block, total=1n<<BigInt(m),ways=1n;
    const rows=[];
    let m1=0n, ab=0n, sq=0n;
    for(let k=0;k<=m;k++) {
      let x=(2*k-m)*block;
      rows.push(Object.freeze({x,k,ways,p:Number(ways)/Number(total)}));
      m1+=BigInt(x)*ways;ab+=BigInt(Math.abs(x))*ways;sq+=BigInt(x*x)*ways;
      ways=ways*BigInt(m-k)/BigInt(k+1);
    }
    const mean=Number(m1)/Number(total),mad=Number(ab)/Number(total),ms=Number(sq)/Number(total);
    const out=Object.freeze({n,block,total,rows:Object.freeze(rows),mean,mad,ms,rms:Math.sqrt(ms)});
    cache.set(key,out);
    return out;
  }
  function coverage(n,w,block=1){
    const d=exact(n,block);
    if(!Number.isFinite(w)||w<0)throw RangeError('Invalid half-width.');
    const hits=d.rows.reduce((a,r)=>Math.abs(r.x)<=w?a+r.ways:a,0n);
    return {hits,total:d.total,frac:Number(hits)/Number(d.total),pass:10n*hits>=9n*d.total};
  }
  // Surviving prefixes: names outside the window drop out permanently.
  const tracked=new Map();
  function survival(n,w){
    if(!Number.isInteger(n)||n<0||n>128||!Number.isInteger(w)||w<0||w>128)throw RangeError('Whole nonnegative frames and half-widths only.');
    const key=n+':'+w;
    if(tracked.has(key))return tracked.get(key);
    let row=new Map([[0,1n]]), history=[1],counts=[1n];
    for(let i=1;i<=n;i++){
      const update=new Map();
      for(let [x,k] of row)for(let d of [-1,1]){
        const y=x+d;if(Math.abs(y)<=w)update.set(y,(update.get(y)||0n)+k);
      }
      row=update;
      const ok=[...row.values()].reduce((a,b)=>a+b,0n);
      counts.push(ok);history.push(Number(ok)/2**i);
    }
    const hits=counts[n],total=1n<<BigInt(n);
    const res={hits,total,frac:history[n],history,counts,pass:10n*hits>=9n*total};
    tracked.set(key,res);return res;
  }
  function gateMinimum(n,block=1) {
    for(let w=0;w<=n;w++) if(coverage(n,w,block).pass)return w;
  }
  function fork(x,a=1){
    const left=x-a,right=x+a;
    return {left,right,left2:left*left,right2:right*right,ms:(left*left+right*right)/2,old:x*x};
  }
  function group(p){
    const N=p[0].length-1,cnt=new Map(),mass=p.map((path,i)=>{
      let x=path[N]; const rank=cnt.get(x)||0;cnt.set(x,rank+1);
      return {i,path,x,rank};
    });
    let totals=new Map();
    return mass.map(m=>{
      const a=Math.abs(m.x),j=totals.get(a)||0;
      totals.set(a,j+1);
      return Object.assign({},m,{freq:cnt.get(m.x),fold:j});
    });
  }
  const witness=sample(rng(GOLD_SEED),64);
  const cloud=Array.from({length:196},(_,i)=>sample(rng((129113+104729*i)>>>0),64));
  const panels=SEEDS.map(seed=>{
    const draw=rng(seed);
    return Array.from({length:512},()=>sample(draw,16));
  });
  function batch(index,size){
    if(!Number.isInteger(index)||index<0||index>=SEEDS.length||!Number.isInteger(size)||size<1||size>512)throw RangeError('Invalid batch or count.');
    let rows=panels[index].slice(0,size),counts=Array(17).fill(0),sum=0,sq=0,ax=0;
    for(let p of rows){const x=p[16];counts[(x+16)/2]++;sum+=x;sq+=x*x;ax+=Math.abs(x)}
    return {rows,counts,mean:sum/size,rms:Math.sqrt(sq/size),mad:ax/size,size};
  }
  const four=group(paths(4)), three=group(paths(3));
  const scratch=()=>({size:0,batch:0,x:5,time:7,pair:1,earlier:null,window:2,later:null,repair:2,track:2});
  const groups={
    16:[['batch','Run',[0,1,2,3],['A','B','C','D']]],
    17:[['size','Simulated paths',[8,32,128,512]],['batch','Run',[0,1,2,3],['A','B','C','D']]],
    21:[['x','Start (mm)',[-4,-3,-2,0,1,3,4]]],
    30:[['time','Elapsed time',[1,4,9,16,25,36,49,64],[1,4,9,16,25,36,49,64].map(x=>x+' s')]],
    34:[['pair','Steps per coin',[1,2,4,8,16]]],
    37:[['earlier','Half-width',[4,6,8],['±4 mm','±6 mm','±8 mm']]],
    39:[['window','Half-width',[4,5,6,7,8],['±4 mm','±5 mm','±6 mm','±7 mm','±8 mm']]],
    41:[['later','At least 90%?',[false,true],['No','Yes']]],
    43:[['repair','Half-width',[10,11,12,13,14,15,16],['±10','±11','±12','±13','±14','±15','±16'].map(x=>x+' mm')]],
    47:[['track','Half-width',[12,13,14,15,16,17],['±12','±13','±14','±15','±16','±17'].map(x=>x+' mm')]]
  };
  function live(k,s){
    const g=Object.values(groups).flat().find(group=>group[0]===k);
    return g[2][s[k]];
  }
  const exports={GOLD_SEED,SEEDS,rng,sample,paths,exact,coverage,survival,gateMinimum,fork,group,witness,cloud,batch,four,three,scratch,groups,live};
  if(typeof module!=='undefined')module.exports=exports;
  scope.Walk=exports;
})(globalThis);
