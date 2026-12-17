'use strict';
const Study = (() => {
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  function decode(s,Type){const bytes=Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));return new Type(bytes.buffer)}
  const phi=SEA.phi[0]/SEA.phi[1];
  const maps=decode(SEA.map,Int16Array);
  const temp=(day,cell=56,region='equatorial')=>SEA[region][day][cell]/100;
  const factor=(day,a)=>a===1?day:a*(1-a**day)/(1-a);
  const extrap=(day,h,cell=56,a=1,reg='equatorial')=>temp(day,cell,reg)+factor(h,a)*(temp(day,cell,reg)-temp(day-1,cell,reg));
  function seaScore(reg,h,a,skip=false){
    let abs=0,sq=0,target=0,truthSq=0,n=0,series=[];
    for(let day=1;day<=355;day++){
      if(skip && day>=163 && day<=174)continue;
      let part=0;
      for(let i=0;i<64;i++){
        const z=temp(day+h,i,reg), d=extrap(day,h,i,a,reg)-z;
        part+=Math.abs(d); sq+=d*d; truthSq+=z*z;target+=z;n++;
      }
      series.push(part/64);abs+=part;
    }
    return {n,series,abs:abs/n,rms:Math.sqrt(sq/n),level:target/n,level2:truthSq/n};
  }
  const sea=['equatorial','atlantic'].map(r=>[1,phi].map(a=>seq(10,i=>seaScore(r,i+1,a))));
  const long=sea[0][0][9];
  const shift=a=>Math.sqrt(long.level2+2*a*long.level+a*a);
  const witness=seq(64,k=>extrap(173,10,k)-temp(183,k));
  const tileMAE=witness.reduce((acc,x)=>acc+Math.abs(x),0)/64;
  const chart=seq(12,i=>temp(172+i));
  const size=512*128;
  function cellField(arr){
    const raw=Float64Array.from(arr),mean=new Float64Array(128),diff=new Float64Array(size);
    for(let p=0;p<size;p++) mean[p%128]+=raw[p]/512;
    for(let p=0;p<size;p++) diff[p]=raw[p]-mean[p%128];
    return {raw,mean,diff};
  }
  const runs=TANK.map(series=>{
    const data=decode(series.field,Float32Array);
    return Object.fromEntries(series.indices.map((n,i)=>[n,{...cellField(data.subarray(i*size,(i+1)*size)),t:series.time[i]}]));
  });
  function project(run,origin,h,method='straight'){
    const ref=run[origin+h],last=run[origin],prev=run[origin-1];
    const weight=method==='straight'?(ref.t-last.t)/(last.t-prev.t):0;
    const pred=cellField(last.raw.map((v,i)=>v+weight*(v-prev.raw[i])));
    const sums={truth:0,signal:0,profile:0,forecast:0,cross:0,centered:0};
    const overall=ref.mean.reduce((a,b)=>a+b)/128;
    for(let p=0;p<size;p++){
      sums.truth+=ref.raw[p]**2;
      sums.signal+=ref.diff[p]**2;
      sums.profile+=(pred.mean[p%128]-ref.mean[p%128])**2;
      sums.forecast+=pred.diff[p]**2;
      sums.cross+=pred.diff[p]*ref.diff[p];
      sums.centered+=(ref.raw[p]-overall)**2;
    }
    return {sums,pred,ref,weight,origin,h,method};
  }
  function measure(s,k=1){
    const lateral=s.signal+k*k*s.forecast-2*k*s.cross;
    const total=s.profile+lateral, R=Math.sqrt(total/s.truth), q=Math.sqrt(s.signal/s.truth);
    return {R,q,A:Math.sqrt(lateral/s.signal),P:Math.sqrt(s.profile/s.truth),U:Math.sqrt(lateral/s.truth),
            bound:R/q,global:Math.sqrt(total/(s.centered+1e-7*size)),angle:Math.atan2(Math.sqrt(lateral),Math.sqrt(s.profile))*180/Math.PI};
  }
  function pool(run,origins,h,method){
    const totals={};
    for(const origin of origins){
      const sums=project(run,origin,h,method).sums;
      for(const name of Object.keys(sums)) totals[name]=(totals[name]||0)+sums[name];
    }
    return measure(totals);
  }
  const classCase=project(runs[0],29,1),hold=[1,10].map(h=>project(runs[1],29,h));
  const suite=(r,origins)=>['straight','hold'].map(k=>[1,10].map(h=>pool(r,origins,h,k)));
  const pooled=suite(runs[0],[5,17,29]), fresh=suite(runs[1],[29]);
  const tables = [
    {name:'DPOT 396M',steps:[4.3,11.5,19.7],domains:[19.3,18.8,7.1,17.6,27.1,41.6,5.6,10.3,38.2,43.1,9.1,17.9,9,25.1,15.5,9.3]},
    {name:'LGS 387M',steps:[6.0,12.1,18.3],domains:[24.7,29.8,9.2,27.5,17.2,37.6,5.1,8.2,18.4,34.2,14.8,10.5,22.6,12.7,12.6,6.9]}
  ];
  const labels=['FNO-v5','FNO-v4','FNO-v3','PA-NS','PA-NSC','PA-SWE','PB-CNSL','PB-CNSH','PB-SWE','W-AM','W-GS','W-SWE','W-RB','W-SF','W-TR','W-VE'];
  return {phi,maps,seaScore,sea,long,temp,extrap,shift,witness,tileMAE,chart,runs,classCase,hold,measure,pooled,fresh,tables,labels};
})();
