'use strict';
(function(scope){
 const M=scope.Ridge,A=scope.ChartArt,V=scope.BayViews;
 const {P,C,clamp,smooth,span,lerp,mix,branch,line,disc,box,label,poly,signal,atlas,glow}=A;
 const full=[0,0,1], inset=[4,162,.60], table=[0,148,.65], twinL=[-10,141,.50], twinR=[810,141,.50];
 const stopBox=n=>n===29?twinL:n>=21&&n<=26?table:[13,19,20,27,30,33].includes(n)?inset:full;
 const xy=(p,f)=>[f[0]+p[0]*f[2],f[1]+p[1]*f[2]];
 const graphFamily=n=>n===3||n===4||n>=8&&n<=33||n===47||n===48;
 const interactiveCell=(x,y)=>[368+(x+.5)*96,155+(y+.5)*96];
 const cell=id=>interactiveCell(id%9,Math.floor(id/9));
 const edgeFor=(n,z)=>{
   if(n===30)return M.edges({AB:z.upper});
   if(n>=31&&n<=33)return M.edges({AB:7});
   if(n>=47)return M.edges({AB:9,DE:9});
   return M.edges();
 };
 const mapFrame=(n,u)=>stopBox(n).map((v,i)=>lerp(v,stopBox(Math.min(n+1,49))[i],smooth(u)));
 const groupColor=[C.sea,C.pink,C.gold,'#afbef4','#cab2ec','#d6d6bc','#b6d9ee'];
 function pathLine(g,path,f,frac,color=C.gold,weight=9,dash=[]){
   if(!path||path.length<2)return;
   let end=Math.min(path.length-1,(path.length-1)*clamp(frac)),pt=xy(P[path[0]],f);
   for(let i=0;i<Math.ceil(end);i++){
      let target=mix(pt,xy(P[path[i+1]],f),Math.min(1,end-i));
      line(g,[pt,target],color,weight,dash);pt=target;
   }
   if(frac<.99)disc(g,...pt,9,C.gold);
 }
 function components(n,z,E,k){
   if(n!==24||z.start7===-1)return M.sweep(E,k);
   const wait=z.start7===0?'ET':'DE';
   return M.sweep(E.filter(e=>e.id!==wait),7);
 }
 function graph(g,n,z,f,arrival=1,alternate=false){
   const size=f[2],dual=n===29,small=size<.8,nodeR=dual?19:small?24:29,
   rad=dual?14:small?18:22, valSize=dual?25:small?30:34,letterSize=dual?21:small?27:31;
   const E=dual?(alternate?M.edges({DE:9}):M.edges({AB:9})):edgeFor(n,z);
   const k=n===15?7:n===17||n===18?8:n===20?z.limit:n>=31&&n<=33?7:null;
   const search=k===null?null:M.search(E,k);
   const isSweep=n>=21&&n<=27,level=({21:12,22:10,23:8,24:8,25:7,26:V.rankSteps[z.rank],27:6})[n],uf=isSweep?components(n,z,E,level):null;
   const include=new Set(uf?.kept.map(e=>e.id)||[]),cycle=new Set(uf?.skip.map(e=>e.id)||[]);
   const eligible=search?.reached||[],cutMode=n===18||n===19||n===48;
   const timing=n===33?M.timingCase(z.timing===1):null;
   const low=(n===12?M.route(E,z.user.endsWith('T')?z.user:'SDET'):null);
   const path=({4:'SCT',9:'SA',10:'SA',11:z.user,12:low?.path,15:'SDET',19:'SDET',20:search?.path,25:'SDET',29:alternate?'SDET':'SABT',30:n===30?M.best(E)?.path:null,32:'SABT',33:timing?.route.path,48:'SABT'})[n];
   const selected=new Set(path?M.route(E,path).es.map(e=>e.id):[]);
   const hits=[];
   const cutAt=n===19?1:arrival;
   const cross=cutMode?E.filter(e=>'SAD'.includes(e.a)!=='SAD'.includes(e.b)):[]; // The same S,A,D side works for both maps.
   const tripTime=n===3||n===4||n>=31&&n<=33;
   const positions=Object.fromEntries(M.V.map(id=>[id,xy(P[id],f)]));
   if(cutMode||n===17){
     const x=f[0]+555*size, x0=f[0]+90*size, y0=f[1]+160*size,h=540*size;
     const gradient=g.createLinearGradient(x0,0,x,0);gradient.addColorStop(0,'#86d8ca05');gradient.addColorStop(1,'#86d8ca18');
     box(g,x0,y0,x-x0,h,gradient);
     if(cutMode)line(g,[[x,y0],[x,y0+h*cutAt]],C.pink,5,[13,8]);
   }
   for(const e of E){
     const p=positions[e.a],q=positions[e.b],chosen=selected.has(e.id),armed=n===28&&(e.id==='AB'||e.id==='DE');
     let color=C.gray,stroke=5,dash=[];
     if(k!==null&&e.h<k){color='#515553';stroke=3;dash=[6,10];}
     if(k!==null&&e.h>=k){color=C.sea;stroke=7;}
     if(n===17&&e.h>=8&&!eligible.includes(e.a)){color=C.gray;}
     if(n===10&&['AB','AC'].includes(e.id)){color=C.red;stroke=8;}
     if(n===12&&!chosen)color='#414743';
     if(n===15&&e.h>=k)color=C.sea;
     if(n===32&&['SD','DE','ET'].includes(e.id)){color=C.pink;stroke=7;}
     if(isSweep){
        color='#393e3d';stroke=3;
        if(include.has(e.id)){color=C.sea;stroke=7;}
        if(cycle.has(e.id)){color=C.pink;stroke=5;dash=[2,10];}
        if(n===24&&e.h===7&&!include.has(e.id)){color=C.gold;stroke=6;dash=[10,8];}
     }
     if(n===33&&e.id==='AB'){color=C.pink;stroke=6;dash=z.timing===0?[3,11]:[];}
     if(armed){color=C.pink;stroke=9;}
     const mid=mix(p,q,.5);
     line(g,[p,q],color,stroke,dash);
     if(cutMode&&cross.some(a=>a.id===e.id)){
       const x=f[0]+555*size;
       const y=lerp(p[1],q[1],(x-p[0])/(q[0]-p[0]));
       hits.push([x,y,e]);
     }
   }
   if(path)pathLine(g,path,f,arrival,C.gold,(small?7:10));
   hits.forEach(([x,y,e])=>{if((y-f[1]-160*size)/(540*size)<cutAt){
       disc(g,x,y,small?7:9,C.bg,C.pink,3);
       if(e.h===(n===48?9:7))disc(g,x,y,small?10:13,null,C.gold,3);
   }});
   for(const e of E){
     const p=positions[e.a],q=positions[e.b],mid=mix(p,q,.5);
     const v=tripTime?e.m:e.h;
     if(n>=31&&n<=33&&e.h<7)continue;
     let col=C.chalk;
     if(isSweep){col=include.has(e.id)?C.sea:cycle.has(e.id)?C.pink:'#909694';if(n===24&&e.h===7&&!include.has(e.id))col=C.gold;}
     if(n===10&&['AB','AC'].includes(e.id))col=C.red;
     if(n===12&&!selected.has(e.id))col='#858985';
     if(n===17&&e.h<8)col='#989b98';
     if(n===18||n===19)col=hits.some(([x,y,a])=>a.id===e.id&&(y-f[1]-160*size)/(540*size)<=cutAt)?C.pink:C.soft;
     if((n===28&&['AB','DE'].includes(e.id))||(n===30&&e.id==='AB')||(n===47&&['AB','DE'].includes(e.id)))col=C.pink;
     if(n===33&&e.id==='AB')col=C.pink;
     if(selected.has(e.id)&&(n!==12||low.critical.includes(e.id)))col=C.gold;
     if(n===12&&low.critical.includes(e.id))col=C.gold;
     const rx=v>=10?rad+8:rad;
     g.save();g.translate(...mid);g.scale(rx/rad,1);disc(g,0,0,rad+3,C.bg);g.restore();
     label(g,String(v),mid[0],mid[1]+1,valSize,col,'center',600);
   }
   for(const id of M.V){
     const [x,y]=positions[id];
     let border=id==='S'||id==='T'?C.sea:'#7b9691',fill='#18261f',fg=C.chalk;
     if(n===17||n===18||n===19||n===20||n===48){
       const found=(n===48||n===19?'SAD':eligible).includes(id);
       border=found?C.sea:'#85857e';fill=found?'#244c47':C.bg;
     }
     if(isSweep){
       const grp=uf.groups.find(a=>a.includes(id));
       const color=grp.includes('S')?C.sea:grp.includes('T')?C.pink:groupColor[3+M.V.indexOf(grp[0])%4];
       border=grp.length>1?color:C.gray;
       if(grp.length>1)fill='#213030';
     }
     if(path?.includes(id)){border=C.gold;fill=C.bg;fg=C.gold;}
     if(n===11&&!z.user.endsWith('T')&&M.edge(E,z.user.slice(-1),id)&&!z.user.includes(id)){
       disc(g,x,y,nodeR+8,null,C.sea,2);
     }
     disc(g,x,y,nodeR,fill,border,small?3:4);
     label(g,id,x,y+1,letterSize,fg,'center',600);
   }
   if(!small&&!dual&&n!==47&&n!==48&&n!==11){
      for(const v of ['S','T']){const [x,y]=positions[v];signal(g,x,y-nodeR-7,.65,v==='S'?1:-1,0);}
   }
 }
 function profile(g,amount,water,textAt,fill){
    const ax=165,ay=661,xscale=1270,yscale=31.5;
    const origin=u=>lerp(430,ay-yscale*M.profile(u),amount);
    const points=Array.from({length:241},(_,i)=>[ax+i/240*xscale,origin(i/240)]);
    const level=ay-yscale*water;
    branch(g,fill,()=>{
      const waterGrad=g.createLinearGradient(0,level,0,ay+10);waterGrad.addColorStop(0,'#255e68');waterGrad.addColorStop(1,'#112529');
      box(g,ax,level,xscale,Math.max(0,ay-level),waterGrad);
      for(let i=0;i<9;i++){const y=level+13+i*11;if(y<ay)line(g,Array.from({length:100},(_,k)=>[ax+xscale*k/99,y+Math.sin(k*.71+i)*1.5]),'#7bcbce36',1.7);}
      line(g,[[ax,level],[ax+xscale,level]],C.sea,4);
      if(water>0)line(g,[[ax,level-yscale],[ax+xscale,level-yscale]],C.pink,3,[10,9]);
      for(let j of [0,5,10,14]){
         const y=ay-j*yscale;line(g,[[ax-10,y],[ax+xscale,y]],'#a3b5b231',1.5);label(g,j+' m',ax-45,y,26,C.soft,'right');
      }
      line(g,[[ax,ay],[ax+xscale,ay]],C.soft,2);line(g,[[ax,ay],[ax,ay-14*yscale]],'#60716a',2);
      for(let i=0;i<=24;i++){const u=i/24;line(g,[[ax+u*xscale,origin(u)],[ax+u*xscale,ay]],'#877d6766',6);}
    });
    line(g,points,C.bg,18);
    line(g,points,C.gold,10);
    for(const [u,id] of [[0,'S'],[.5,'C'],[1,'T']]){const x=ax+u*xscale,y=origin(u);disc(g,x,y,25,C.bg,C.gold,3);label(g,id,x,y,30,C.gold,'center',600);}
    branch(g,textAt,()=>{
      for(const u of [.25,.75]){
        const x=ax+u*xscale,y=origin(u);
        disc(g,x,y,9,C.gold,C.bg,2);label(g,'5 m',x,y-44,32,C.gold,'center',600);
      }
      if(water>0){
        box(g,727,level+2,146,36,'#163d43');label(g,water.toFixed(water%1?1:0)+' m tide',800,level+20,25,C.chalk,'center',600);
        if(water===4)label(g,'1 m buffer',800,level-yscale-26,28,C.pink,'center',600);
        if(water===4)line(g,[[680,level],[680,level-yscale]],C.pink,4);
      }
    });
 }
 function side(g,n,z,a){
    if(n===13){
       label(g,'One route',1205,231,34,C.sea,'center',600);
       label(g,'All routes',1205,473,34,C.sea,'center',600);
    }
    if(n===33){
       const t=M.timingCase(z.timing===1);
       label(g,z.timing===0?'A B was skipped in the forest':'A B returns to the time search',1210,258,34,C.pink,'center',600,604);
       label(g,'Same floor: 7 m',1210,349,38,C.sea,'center',600);
       label(g,t.route.path.split('').join('   '),1210,450,42,C.gold,'center',600);
       label(g,'Shortest time: '+t.route.time+' min',1210,524,45,C.chalk,'center',600,610);
    }
    if(n===19){
       label(g,'Floor of the best route',1220,286,36,C.sea,'center',600);
       label(g,'Highest allowed tide',1220,494,32,C.sea,'center',600);
    }
    if(n===20){
       const scan=M.search(M.edges(),z.limit);
       label(g,scan.path?'Connected':'Disconnected',1235,337,48,scan.path?C.sea:C.red,'center',600);
       label(g,'Reachable from S',1235,456,32,C.soft);
       label(g,scan.reached.join('  '),1235,522,38,C.chalk,'center',600);
    }
    if(n>=21&&n<=26){
       const k=({21:12,22:10,23:8,24:8,25:7,26:V.rankSteps[z.rank]})[n],uf=components(n,z,M.edges(),k);
       label(g,'Floor (m)',1030,207,26,C.soft,'left');
       label(g,'Walkways',1220,207,26,C.soft,'left');
       for(let i=1;i<=7;i++){
          const height=V.rankSteps[i],y=230+i*56,active=height>=k,preview=n===24&&height===7;
          const p=active?C.sea:preview?C.gold:'#888b89';
          label(g,String(height),1080,y,33,p,'center',600);
          line(g,[[1132,y],[1191,y]],p,active?4:2,active?[]:[6,7]);
          label(g,M.edges().filter(e=>e.h===height).map(e=>e.id).join('   '),1220,y,30,p,'left',active?600:400,316);
       }
       label(g,uf.groups.length+(uf.groups.length===1?' group':' groups'),1250,698,32,C.chalk,'center',600);
    }
    if(n===27){
       label(g,'The ends already connect',1210,285,37,C.pink,'center',600,568);
       label(g,'The solid detour uses only',1210,396,34,C.chalk);
       label(g,'links at least as high.',1210,447,34,C.chalk);
       label(g,'The groups stay the same.',1210,572,34,C.sea,'center',600);
    }
    if(n===29){
       label(g,'Raise A B to 9 m',390,164,38,C.chalk,'center',600);
       label(g,'Raise D E to 9 m',1210,164,38,C.chalk,'center',600);
       line(g,[[800,125],[800,720]],C.rule,2);
       const bars=(x,val)=>{line(g,[[x-213,611],[x+213,611]],C.rule,13);line(g,[[x-213,611],[x-213+val*42.6*a,611]],C.sea,13);branch(g,span(a,.85,1),()=>label(g,'Best floor: '+val+' m',x,682,41,C.gold,'center',600));};
       bars(390,9);bars(1210,7);
    }
    if(n===30){
       const x0=995,y0=599,x=i=>x0+(i-4)*66,y=j=>y0-(j-6)*78;
       label(g,'Best floor (m)',1195,171,30,C.chalk,'center',600);
       for(let j=6;j<=10;j++){
         line(g,[[x0,y(j)],[x(11),y(j)]],C.rule,1);label(g,String(j),x0-23,y(j),25,C.soft,'right');
       }
       const series=[];for(let i=4;i<=11;i++){label(g,String(i),x(i),y0+31,24,C.soft);if(i<=z.upper)series.push([x(i),y(M.best(M.edges({AB:i})).floor)]);}
       line(g,series,C.sea,6);for(const p of series)disc(g,...p,5,C.sea);
       const h=M.best(M.edges({AB:z.upper})).floor;disc(g,x(z.upper),y(h),11,C.gold,C.bg,3);
       label(g,h+' m',x(z.upper),y(h)-40,30,C.gold,'center',600);
       label(g,'A B elevation (m)',1235,687,28,C.soft);
    }
 }
 function dualGraph(g,n,z,f,amount){
   if(n===29)graph(g,n,z,twinR,amount,true);
   graph(g,n,z,f,amount);side(g,n,z,amount);
 }
 function valve(g,x,y,open) {
   g.save();g.translate(x,y);disc(g,0,0,31,'#1c2626','#899995',4);g.rotate((1-open)*Math.PI/2);line(g,[[-20,0],[20,0]],open?C.gold:C.soft,7);g.restore();
 }
 function pipes(g,n,z,a){
   const split=M.divide(z.inflow),rates=n===34?[0,0]:n===35?[0,7]:[split[1],split[0]];
   for(const x of [202,1325]){
     box(g,x-62,257,125,407,'#1d302f');
     line(g,[[x-62,224],[x-62,664],[x+63,664],[x+63,224]],'#949f9f',5);
     for(let k=0;k<8;k++)line(g,[[x-62,299+k*42],[x-42,299+k*42]],C.soft,2);
   }
   for(const i of [0,1]){
     const y=i?543:342,capacity=i?7:5,h=capacity*11;
     box(g,265,y-h/2,997,h,'#293535');line(g,[[265,y-h/2],[1262,y-h/2]],'#80908f',3);line(g,[[265,y+h/2],[1262,y+h/2]],'#80908f',3);
     const fraction=rates[i]/capacity,flow=n===36&&i===1?1:a;
     if(fraction>0){
       box(g,265,y-h*fraction/2,997*flow,h*fraction,'#347671');
       for(let j=0;j<10;j++){const x=317+92*j+25*flow;if(x+17<265+997*flow)line(g,[[x-8,y-7],[x+2,y],[x-8,y+7]],C.sea,3);}
     }
     valve(g,544,y,fraction?flow:0);
     label(g,'Limit '+capacity+' L/s',414,y-h/2-39,31,C.chalk,'center',600);
     if(n!==34)branch(g,span(flow,.82,1),()=>label(g,rates[i]+' L/s',1050,y-h/2-39,36,rates[i]>0?C.gold:C.soft,'center',600));
   }
   if(n===36)branch(g,span(a,.82,1),()=>{
     label(g,'Delivered: '+(split[0]+split[1])+' L/s',535,689,34,C.sea,'center',600);
     label(g,'Unmet: '+split[2]+' L/s',1035,689,34,split[2]?C.red:C.soft,'center',600);
   });
 }
 function imagePlate(g,n,z,a){
   const fix=n===46?(z.fix<0?13:z.fix):-1,grid=M.board(fix),k=({39:7,41:6,43:8,44:z.shade,46:8})[n],diag=n===43||(n===44&&z.adj===1);
   const result=k==null?null:M.flood(grid,k,diag),idNr=n===45?z.fix:fix;
   if(n===37){
     const grad=g.createRadialGradient(800,436,50,800,436,750);grad.addColorStop(0,'#153332');grad.addColorStop(1,'#111111');box(g,52,131,1496,610,grad);
     for(let r=0;r<6;r++)for(let c=0;c<9;c++){
       let [x,y]=interactiveCell(c,r),v=grid[r][c];
       glow(g,x,y,88+v*7,'rgba(62,225,203,'+(v/13)+')');
       for(let j=0;j<v*19;j++){let s=Math.sin(r*679+c*120+j*79.451)*9181,t=Math.sin(j*815.32+c*91+r*77)*2693;
         disc(g,x+97*(s-Math.floor(s)-.5),y+97*(t-Math.floor(t)-.5),.55+v*.1,'rgba(181,255,242,'+v/13+')');}
       glow(g,x,y,48,'rgba(179,255,220,'+v*v/95+')');
     }
     return;
   }
   for(let i=0;i<54;i++){
      const r=Math.floor(i/9),c=i%9,[x,y]=cell(i),v=grid[r][c],pass=k==null||v>=k;
      const t=(v-1)/8,lum=Math.round(34+180*t),color=pass?'rgb('+Math.round(lum*.68)+','+lum+','+Math.round(lum*.93)+')':'#212628';
      box(g,x-45,y-45,90,90,color);
      if(result?.reached.includes(i)&&!result.path.length){
        branch(g,span(a,Math.min(.8,result.dist[i]*.1),Math.min(1,result.dist[i]*.1+.2)),()=>{
         line(g,[[x-42,y-42],[x+42,y-42],[x+42,y+42],[x-42,y+42],[x-42,y-42]],C.gold,5);});
      }
   }
   if(n===43){
      line(g,[[455,142],[455,742],[569,742],[569,142],[455,142]],C.pink,5,[10,9]);
   }
   if(result?.path?.length){
     const pts=result.path.map(cell);
     const length=a*(pts.length-1),part=pts.slice(0,Math.floor(length)+1);
     if(length%1)part.push(mix(pts[Math.floor(length)],pts[Math.ceil(length)],length%1));
     line(g,part,'#223e43',20);line(g,part,C.gold,11);
   }
   for(let i=0;i<54;i++){
      const r=Math.floor(i/9),c=i%9,[x,y]=cell(i),v=grid[r][c],pass=k==null||v>=k;
      const ink=pass?v>=5?'#061d23':'#efeedd':'#89928e';
      if(result?.path.includes(i)&&a*(result.path.length-1)>=result.path.indexOf(i))disc(g,x,y,25,'#ffe88d','#384847',2);
      label(g,String(v),x,y+1,37,ink,'center',600);
      if(i===idNr){
        line(g,[[x-46,y-46],[x+46,y-46],[x+46,y+46],[x-46,y+46],[x-46,y-46]],C.pink,6);
        disc(g,x+31,y-31,7,C.pink,C.bg,2);
      }
   }
   if(n===45||n===46){
     for(let r=0;r<6;r++)label(g,String(r+1),329,cell(9*r)[1],26,C.soft);
     for(let c=0;c<9;c++)label(g,String(c+1),cell(c)[0],751,26,C.soft);
   }
   if(n===45||n===46){
      label(g,'Start',236,444,32,C.soft,'center',600);
      label(g,'End',1352,444,32,C.soft,'center',600);
      line(g,[[284,444],[310,444]],C.sea,4);line(g,[[303,437],[310,444],[303,451]],C.sea,4);
      line(g,[[1265,444],[1293,444]],C.sea,4);line(g,[[1286,437],[1293,444],[1286,451]],C.sea,4);
   }
   if(n===38||n===39||n===41||n===43||n===44){
      label(g,'Start',276,444,32,C.soft,'center',600);label(g,'End',1324,444,32,C.soft,'center',600);
   }
   if(n===44)label(g,result.path.length?'Crossing found':'No crossing',800,76,45,result.path.length?C.gold:C.pink,'center',600);
 }
 function controls(g,o){
  for(const c of o.controls){
    if(c.kind==='choice'){
      const x=c.x,y=c.y;
      const color=c.selected?C.gold:C.soft;
      line(g,[[x,y+c.h-1],[x+c.w,y+c.h-1]],c.selected?C.gold:'#52645f',c.selected?5:2);
      label(g,c.key,x+19,y+c.h*.5,25,c.selected?C.gold:'#9ca59d','center',400);
      label(g,c.text,x+c.w*.5+15,y+c.h*.5,30,color,'center',600,c.w-47);
    }else{
      const {x,y,w,text,min,max,value,units}=c;
      const start=x+Math.min(327,w*.31),end=x+w-116,mid=y+32;
      label(g,text,x,mid,30,C.chalk,'left',600,start-x-25);
      line(g,[[start,mid],[end,mid]],'#52645f',7);
      const knob=start+(value-min)/(max-min)*(end-start);
      line(g,[[start,mid],[knob,mid]],C.sea,7);for(let v=min;v<=max;v+=c.step)disc(g,start+(v-min)/(max-min)*(end-start),mid,4,C.chalk);
      disc(g,knob,mid,14,C.gold,C.bg,3);label(g,String(value)+(units?' '+units:''),x+w,mid,34,C.gold,'right',600,97);
    }
  }
 }
 function copy(g,o){
   if(o.n!==44&&o.title)label(g,o.title,800,68,o.n===2?56:50,C.chalk,'center',600,1490);
   if(o.hint)label(g,o.hint,800,o.n===7?112:122,29,C.soft,'center',400,1450);
   if(o.foot)label(g,o.foot,800,o.n===33?693:o.n===45||o.n===46?798:779,o.n===11?42:34,o.n===11?C.gold:C.chalk,'center',o.n===11?600:400,1410);
   if(o.bottom)label(g,o.bottom,800,811,31,C.sea,'center',600);
   controls(g,o);
 }
 function graphic(g,n,z,f,a,make){
    if(n===1||n===2||n>=5&&n<=7||n===49)return;
    if(graphFamily(n))dualGraph(g,n,z,f,a);
    else if(n>=34&&n<=36)pipes(g,n,z,a);
    else if(n>=37&&n<=46)imagePlate(g,n,z,a);
 }
 // A union happens only when the moving evidence reaches the other end.
 // The count and the partition are always computed from the same prefix.
 function merging(g,n,z,u){
   const arrivals=n===21?['SA','BT']:['SD'];
   const first=n===21?0:2,clock=span(u,.05,.92)*arrivals.length,
         completed=Math.floor(clock),rank=first+completed,point=clock-completed;
   const state={...z,rank};
   graph(g,26,state,table,1);side(g,26,state,1);
   if(completed===arrivals.length)return;
   const id=arrivals[completed],e=M.edges().find(link=>link.id===id);
   const p=xy(P[e.a],table),q=xy(P[e.b],table),r=Math.hypot(q[0]-p[0],q[1]-p[1]);
   const left=29/r,right=1-left,t=lerp(left,right,point);
   const h0=.5-(e.h>=10?28:22)/r,h1=1-h0;
   const ink=e.id==='BT'?C.pink:C.sea;
   if(t>left)line(g,[mix(p,q,left),mix(p,q,Math.min(h0,t))],ink,7);
   if(t>h1)line(g,[mix(p,q,h1),mix(p,q,t)],ink,7);
   if(point>.01&&point<.99&&(t<=h0||t>=h1))disc(g,...mix(p,q,t),9,C.gold,C.bg,2);
 }
 function render(g,p,z,make){
   const n=Math.floor(p),m=Math.min(n+1,49),u=p-n,t=smooth(u);
   const from=V.heading(n,z),to=V.heading(m,z),f=mapFrame(n,u);
   const out=1-span(u,.05,.44),enter=span(u,.51,1);
   const curr=u<.5?from:to,visible=u<.5?out:enter;
   box(g,0,0,1600,900,C.bg);
   if(p<3){branch(g,1-span(p,2.08,2.82),()=>atlas(g,make,p));}
   if(p>=4&&p<=8){
     const shape=span(p,4.06,4.97)*(1-span(p,7.04,7.9)),water=p<6?4*span(p,5,6):p<=7?lerp(4,z.water,span(p,6,7)):z.water;
     if(shape>.001){
       if(p<5)branch(g,1-span(p,4.015,4.23),()=>graphic(g,4,z,full,1,make));
       branch(g,span(p,4.005,4.23)*(1-span(p,7.74,7.95)),()=>{
         profile(g,shape,water,span(p,4.68,5)*(1-span(p,7,7.32)),span(p,4.16,4.84)*(1-span(p,7.03,7.59)));
         if(p>=6.5&&p<7.5)branch(g,span(p,6.5,7)*(1-span(p,7,7.45)),()=>{
           label(g,'Clearance: '+(5-water).toFixed(1)+' m',800,162,36,water>4?C.red:C.sea,'center',600);
         });
       });
       if(p>7.72)branch(g,span(p,7.72,8),()=>graphic(g,8,z,full,1,make));
     }else if(p<=4.1)graphic(g,4,z,full,1,make);else graphic(g,8,z,full,1,make);
   }else if(n===1){/* Chart surface itself is the cover. */}
   else if(n===2){
     branch(g,span(u,.12,.92),()=>graphic(g,3,z,full,1,make));
   }else if(n===3){
     if(u===0)graphic(g,n,z,f,1,make);
     else graphic(g,4,z,f,t,make);
   }else if(n===5||n===6||n===7){/* Profile handled above. */}
   else if(n===49){/* DOM references. */}
   else if(n===8&&u===0)graphic(g,8,z,full,1,make);
   else if(u===0)graphic(g,n,z,f,1,make);
   else if(n===17){
      // The cut traverses the same frontier that was just discovered.
      graph(g,18,z,full,span(u,.09,.94));
   }else if(n===18){
      // Keep the bound in view while the successful route joins it.
      graph(g,19,z,f,span(u,.28,.97));
      branch(g,span(u,.66,.98),()=>side(g,19,z,1));
   }else if(n===21||n===22){
      merging(g,n,z,u);
   }else if(n===23){
      // The two equal-height candidates are suggestions, not accepted joins.
      graph(g,23,z,table,1);branch(g,t,()=>graph(g,24,z,table,1));
      branch(g,1-span(u,.20,.48),()=>side(g,23,z,1));
      branch(g,span(u,.49,.78),()=>side(g,24,z,1));
   }else if(graphFamily(n)&&graphFamily(m)){
     // Translate the walkway system as a single object. During the handoff,
     // preserve every endpoint and only numbers whose meaning is unchanged.
     const flux=n===30, oldOpacity=1-span(u,.16,.48), newOpacity=span(u,.53,.82);
     const baseOpacity=span(u,.05,.36)*(1-span(u,.68,.99));
     branch(g,baseOpacity,()=>{
       const a=edgeFor(n,z),b=edgeFor(m,z),displayMinutes=n>=31&&n<=33;
       for(const e of a){
         const p=xy(P[e.a],f),q=xy(P[e.b],f),pt=mix(p,q,.5);
         line(g,[p,q],'#596960',4);
         if(flux||displayMinutes&&e.h<7||e.h!==M.edge(b,e.a,e.b).h||e.id==='AB'&&(n>=28&&n<=30))continue;
         disc(g,...pt,22,C.bg);label(g,String(displayMinutes?e.m:e.h),...pt,28,C.soft,'center',600);
       }
       for(const id of M.V){const pt=xy(P[id],f);
          disc(g,...pt,23,C.bg,'#82a396',3);label(g,id,...pt,24,C.chalk,'center',600);}
     });
     // Keep side annotations out of the moving chart. In particular never
     // leave the second model behind while the surviving left map grows.
     branch(g,oldOpacity,()=>{graph(g,n,z,f,1);
       if(n===29)graph(g,n,z,twinR,1,true);
       branch(g,1-span(u,.02,.25),()=>side(g,n,z,1));});
     const walk=[9,15,19,25,29,32,33,48].includes(m),a=walk?span(u,.52,.99):1;
     branch(g,newOpacity,()=>{
       graph(g,m,z,f,a);if(m===29)branch(g,span(u,.60,.85),()=>graph(g,m,z,twinR,a,true));
       branch(g,span(u,.72,.97),()=>side(g,m,z,a));
     });
   }else if(n>=37&&m<=46){
     if(n===37){branch(g,1-t,()=>imagePlate(g,37,z,1));branch(g,t,()=>imagePlate(g,38,z,1));}
     else{
       // Every pixel stays put. Each new path grows from its left boundary.
       const on=span(u,.12,.58);
       if(m===39||m===41||m===43||m===46){
         branch(g,1-span(u,.43,.64),()=>imagePlate(g,n,z,1));
         branch(g,on,()=>imagePlate(g,m,z,span(u,.27,.98)));
       }else{
         branch(g,span(u,.13,.41),()=>imagePlate(g,m,z,1));
         branch(g,1-span(u,.09,.77),()=>imagePlate(g,n,z,1));
       }
     }
   }else if(n===34||n===35){pipes(g,m,z,smooth(u));}
   else{
     // A deliberate change of physical units. Nothing in the image is a literal pipe.
     // Reveal a change of units with a moving seam, not a claim that
     // capacities and brightness can be converted to one another.
     const seam=1600*(1-t);
     g.save();g.beginPath();g.rect(0,0,seam,900);g.clip();graphic(g,n,z,stopBox(n),1,make);g.restore();
     g.save();g.beginPath();g.rect(seam,0,1600-seam,900);g.clip();graphic(g,m,z,stopBox(m),1,make);g.restore();
     if(u>.04&&u<.96)branch(g,span(u,0,.15)*(1-span(u,.80,1)),()=>line(g,[[seam,152],[seam,730]],C.rule,3));
   }
   if(p>1.5)branch(g,visible,()=>copy(g,curr));
   return {view:curr,opacity:visible};
 }
 scope.BayScene={render,cell,stopBox,xy,interactiveCell};
})(globalThis);
