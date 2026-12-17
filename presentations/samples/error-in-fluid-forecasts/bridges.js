'use strict';
const bridges=(()=>{
 const ids=new Set([3,6,10,28,33,37,39,49]);
 function points(g,f,from,to,r0,r1,c0,c1){
   const p=ramp(f,.17,.83),x=mix(from[0],to[0],p),y=mix(from[1],to[1],p);
   const r=mix(r0,r1,p);
   g.point(x,y,r+2,ground);
   g.point(x,y,r,c0);g.point(x,y,r,c1,p);
 }
 function join(g,i,f,ctl){
  if(!ids.has(i))return false;
  g.sheet.hidden=false;g.sheet.inert=true;g.sheet.style.transform='translate3d(0,0,0)';
  g.reset();
  const first=1-ramp(f,.01,.29),second=ramp(f,.68,.99),middle=min(ramp(f,.08,.25),1-ramp(f,.75,.99));
  const p=ramp(f,.14,.86);
  function pose(id,a){
    if(a>0)g.wash(a,()=>painters[HOLDS[id].scene](g,id,i===3?{...ctl,bridgeAnchor:true}:ctl));
  }
  if(i===28){
    const x=mix(100,92,p),y=mix(222,121,p),w=mix(1400,909,p);
    pose(i,first);pose(i+1,second);
    Plumes.map(g,Plumes.field('depart',Study.classCase.ref,true),x,y,w);
    g.scale(mix(1045,561,p),mix(167,81,p),mix(278,266,p),signTone,'−0.032','+0.032',min(ramp(f,.29,.39),1-ramp(f,.56,.68)));
    g.finish();return true;
  }
  if(i===37){
    pose(i,first);pose(i+1,second);
    const a=ramp(f,.24,.48),b=ramp(f,.42,.65),c=ramp(f,.58,.81);
    const x=202,y=610,dx=436*Math.sqrt(2/3),dy=436*Math.sqrt(1/3);
    g.line([[x,y],[x+dx*a,y]],rose,7,a);
    g.line([[x+dx,y],[x+dx,y-dy*b]],cool,7,b);
    g.line([[x,y],[x+dx*c,y-dy*c]],gold,5,c);
    g.point(x+dx*c,y-dy*c,10,ink,c);
    g.finish();return true;
  }
  {
   pose(i,first);pose(i+1,second);
   if(i===3){
     const s=36.75,k=mix(s,10,p),x=mix(148+s,256,p),y=mix(112+s,677-(Study.chart[1]-25.5)*204,p);
     g.rect(x-k,y-k,2*k,2*k,gold,5,1-p);
     points(g,f,[148+s,112+s],[256,677-(Study.chart[1]-25.5)*204],7,9,gold,cool);
     witnessTag(g,mix(892,150,p),mix(416,50,p),mix(34,31,p));
     g.mark('26.73 °C',x+42,y,45,ink,'left',min(ramp(f,.29,.39),1-ramp(f,.56,.68)));
   }
   if(i===6){
     const x=mix(1316,128+35.625,p),y=mix(677-(26.955-25.5)*204,116+35.625,p);
     const w=mix(0,34.6,p),h=mix(.95*102-15,34.6,p);
     g.rect(x-w,y-h,2*w,2*h,gold,mix(4,5,p));
     g.mark('0.95 °C',x+67,y,42,gold,'left',min(ramp(f,.29,.38),1-ramp(f,.61,.68)));
   }
   if(i===10){
     const a=min(ramp(f,.29,.39),1-ramp(f,.56,.68));
     g.heavy(fmt(Study.long.abs,3)+' °C',mix(1188,1150,p),mix(207,258,p),mix(40,68,p),gold,a);
   }
   if(i===33){
     Plumes.map(g,Plumes.field('depart',Study.classCase.ref,true),mix(92,115,p),mix(121,263,p),mix(909,1370,p),middle*(1-ramp(f,.49,.72)));
   }
   if(i===39){
     const t=ctl.split*Math.PI/180;
     const x=mix(202,455,p),y=mix(610,173,p);
     const dx=mix(436*Math.cos(t),120,p),dy=mix(436*Math.sin(t),0,p);
     const offset=mix(99,42,ramp(p,.83,.99))/Math.hypot(dx,dy);
     g.line([[x,y],[x+dx,y-dy]],gold,mix(5,2,p),middle);
     g.eq(tex`\|e\|_2`,x+dx/2-offset*dy,y-dy/2-offset*dx,62,gold,min(ramp(f,.29,.38),1-ramp(f,.58,.68)));
   }
   if(i===49){
     const x=mix(1012.6,1161,p),y=mix(547,468,p);
     g.line([[x,y-36-107*(1-p)],[x,y-36]],muted,3,middle*(1-p),[8,8]);
     g.mark('40% limit',x,y,mix(31,38,p),ink,'center',min(ramp(f,.29,.38),1-ramp(f,.58,.68)));
   }
   g.finish();return true;
  }
 }
 return {join};
})();
