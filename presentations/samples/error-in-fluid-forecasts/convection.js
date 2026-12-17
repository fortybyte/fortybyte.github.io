'use strict';
const Plumes=(()=>{
 const D=Study,C=D.classCase;
 const cache=new Map(), LUT=Array.from({length:1025},(_,i)=>color(signTone,i/1024));
 function field(key,snapshot,contrast=false,lim=.032,mult=1){
   if(cache.has(key))return cache.get(key);
   const cv=bitmap(512,128,(x,j)=>{
     const p=x*128+127-j;
     if(contrast)return LUT[Math.round(1024*clamp(.5+snapshot.diff[p]*mult/(2*lim)))];
     return color(driftTone,snapshot.raw[p]);
   });
   cache.set(key,cv);
   return cv;
 }
 const live=document.createElement('canvas');live.width=512;live.height=128;
 const liveContext=live.getContext('2d'),pixels=liveContext.createImageData(512,128);
 let last;
 function altered(k){
   if(last===k)return live;
   const a=C.pred.diff;
   for(let j=0;j<128;j++)for(let i=0;i<512;i++){
     const z=a[128*i+(127-j)]*k,t=4*(j*512+i);
     const v=LUT[Math.round(1024*clamp(.5+z/.064))];
     pixels.data[t]=v[0];pixels.data[t+1]=v[1];pixels.data[t+2]=v[2];pixels.data[t+3]=255;
   }
   liveContext.putImageData(pixels,0,0);last=k;
   return live;
 }
 function map(g,cv,x,y,w,a=1){
   g.drawImage(cv,x,y,w,w/4,a,true);
   g.rect(x,y,w,w/4,rule,1.5,a);
 }
 function pair(g,first,second,lab1,lab2,a=1,w=1016,xx=190,yy=100){
   const h=w/4;
   map(g,first,xx,yy,w,a);map(g,second,xx,yy+h+73,w,a);
   g.mark(lab1,xx,yy-34,31,cool,'left',a);
   g.mark(lab2,xx,yy+h+39,31,rose,'left',a);
 }
 painters.tank=(g,p)=>{
   const peel=ramp(p,26,27),lift=ramp(p,27,28),align=ramp(p,25,26);
   const a=vis(p,25,26), b=vis(p,27), c=vis(p,28);
   const w=1400,y=mix(222,108,align)+114*lift,x=100,h=w/4;
   map(g,field('input',C.ref),x,y,w);
   if(lift) map(g,field('depart',C.ref,true),x,y,w,lift);
   g.mark('Simulated buoyancy',x,y-56,40,ink,'left',a);
   g.scale(1037,y-56,386,driftTone,'0','1',a);
   const ry=y+h*(1-19.5/128);
   const focus=align*(1-lift);
   g.line([[x,ry],[x+w,ry]],ground,7,focus);
   g.line([[x,ry],[x+w,ry]],gold,3.5,focus);
   g.point(x+w*24.5/512,ry,9,ground,focus);g.point(x+w*24.5/512,ry,5,gold,focus);
   g.mark('Row 19',x+11,y+h+35,33,gold,'left',vis(p,26));
   const mean=C.ref.mean[19],py=(val)=>614-(val-mean)*3970;
   g.line([[x,py(mean)],[x+w,py(mean)]],muted,2,b,[11,7]);
   g.line([[x+175,489],[x+248,489]],muted,2,b,[11,7]);g.mark('Mean '+fmt(mean,3),x+265,489,28,ink,'left',b);
   const values=Array.from({length:512},(_,i)=>[x+w*(i+.5)/512,py(C.ref.raw[128*i+19])]);
   const tip=g.segment(values,peel,cool,3,b);
   g.point(...tip,6,cool,b);g.point(...values[24],7,gold,b);
   g.line([[values[24][0],py(mean)],[values[24][0],values[24][1]]],gold,3,b);
   g.mark('+'+fmt(C.ref.diff[24*128+19],3),values[24][0]-11,530,28,gold,'right',b);
   g.mark('Departure from the row mean',x,y-55,39,ink,'left',c);
   g.scale(1045,y-55,278,signTone,'−0.032','+0.032',c,'0');
 };
 painters.erase=(g,p,ctl)=>{
   const transfer=ramp(p,29,30),free=ramp(p,32,33);
   const k=mix(1-transfer,ctl.gain,free),measure=D.measure(C.sums,k);
   
   const target=field('depart',C.ref,true);
   pair(g,target,altered(k),'Reference contrast','Forecast contrast',1,909,92,121);
   g.scale(561,81,266,signTone,'−0.032','+0.032',1);
   const model=vis(p,29,30);
   g.mark('Contrast multiplier',1264,215,37,muted,'center',model);
   g.eq('k='+fmt(k,1),1264,321,73,rose,model);
   g.eq(tex`\hat y=\bar f_{\rm row}+k(f-\bar f_{\rm row})`,1264,435,36,ink,model);
   const raw=fadeIn(p,31),later=fadeIn(p,32);
   g.mark('Full error',1100,155,37,muted,'left',raw);
   g.heavy(pct(measure.R,3),1096,241,68,ink,raw,'left');
   g.mark('Contrast error',1100,394,37,muted,'left',later);
   g.heavy(pct(measure.A,2),1096,479,68,measure.A<=.4?ink:bad,later,'left');
   g.mark('Full limit 12%',95,701,37,ink,'left',vis(p,31,32));
   g.mark('Contrast limit 40%',664,701,37,ink,'left',vis(p,31,32));
   g.eq('k='+fmt(k,2).replace('−','-'),1264,601,48,rose,vis(p,33));
 };
 painters.metric=(g,p)=>{
   const a=vis(p,34),b=vis(p,35),t=ramp(p,34,35),sample=C.ref;
   const global=sample.mean.reduce((u,v)=>u+v,0)/128;
   if(!cache.has('global'))cache.set('global',bitmap(512,128,(x,j)=>color(signTone,.5+(sample.raw[x*128+127-j]-global)/1.5)));
   map(g,cache.get('global'),115,263,1370);
   map(g,field('depart',sample,true),115,263,1370,t);
   g.mark('One spatial mean',115,166,47,ink,'left',a);
   g.mark('One mean per row',115,166,47,ink,'left',b);
   g.scale(947,164,342,signTone,'−0.75','+0.75',a,'0');
   g.scale(947,164,342,signTone,'−0.032','+0.032',b,'0');
   g.eq(tex`y-\operatorname{mean}(y)`,800,698,54,ink,a);
   g.eq(tex`Py=y-\operatorname{mean}_{x}(y)`,800,698,54,ink,b);
 };
 return {map,field,pair};
})();
