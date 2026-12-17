'use strict';
(()=>{
 const D=Study,pi=Math.PI;
 function triangle(g,x,y,r,degrees,a=1){
   const ang=degrees*pi/180,dx=r*Math.cos(ang),dy=r*Math.sin(ang);
   g.draw(a,c=>{c.lineWidth=2;c.strokeStyle=rule;c.beginPath();c.arc(x,y,r,-pi/2,0);c.stroke()});
   g.line([[x,y],[x+r+33,y]],rule,2,a);g.line([[x,y],[x,y-r-33]],rule,2,a);
   g.line([[x,y],[x+dx,y]],rose,7,a);
   g.line([[x+dx,y],[x+dx,y-dy]],cool,7,a);
   if(dx>23 && dy>23)g.line([[x+dx-18,y],[x+dx-18,y-18],[x+dx,y-18]],muted,3,a*clamp((min(dx,dy)-23)/20));
   g.line([[x,y],[x+dx,y-dy]],gold,5,a);
   g.point(x+dx,y-dy,10,ink,a);
 }
 painters.proof=(g,p,ctl)=>{
   const in1=vis(p,36,37),in2=vis(p,37),swing=ramp(p,38,39);
   g.eq(tex`\begin{bmatrix}1\\1\\4\end{bmatrix}=\color{#efafd0}{\begin{bmatrix}2\\2\\2\end{bmatrix}}\color{#f2f0e9}{+}\color{#86d8ca}{\begin{bmatrix}-1\\-1\\2\end{bmatrix}}`,800,283,73,ink,in1);
   g.mark('Row error',564,103,35,ink,'center',in1);
   g.mark('Mean',789,103,35,rose,'center',in1);
   g.mark('Contrast',1019,103,35,cool,'center',in1);
   g.eq(tex`2(-1-1+2)=0`,800,514,50,ink,in2);
   g.eq(tex`1^2+1^2+4^2=\color{#efafd0}{12}\color{#f2f0e9}{+}\color{#86d8ca}{6}`,800,660,52,ink,in2);
   const a=fadeIn(p,38),t=mix(35.26438968,ctl.split,swing);
   triangle(g,202,610,436,t,a);
   g.mark('Row means',430,650,33,rose,'center',a);
   g.mark('Contrast',213,104,33,cool,'left',a);
   g.eq(tex`\|e\|_2^2=\|(I-P)e\|_2^2+\|Pe\|_2^2`,1110,223,43,ink,a);
   g.mark('Total error',903,337,38,gold,'left',a);
   g.heavy(fmt(Math.sqrt(18),3),1425,337,41,gold,a,'right');
   g.mark('Row means',903,413,38,rose,'left',a);
   g.heavy(fmt(Math.sqrt(18)*Math.cos(t*pi/180),3),1425,413,41,rose,a,'right');
   g.mark('Contrast',903,489,38,cool,'left',a);
   g.heavy(fmt(Math.sqrt(18)*Math.sin(t*pi/180),3),1425,489,41,cool,a,'right');
   g.mark('Error angle: '+fmt(t,0)+'°',1028,628,33,muted,'center',vis(p,39));
 };
 painters.bound=(g,p)=>{
   g.eq(tex`R=\frac{\|e\|_2}{\|y\|_2}`,450,173,62,gold);
   g.eq(tex`q=\frac{\|Py\|_2}{\|y\|_2}`,1136,173,62,cool);
   g.mark('Full relative error',450,312,38,ink);
   g.mark('Contrast fraction',1136,312,38,ink);
   g.line([[206,402],[1394,402]],rule,2);
   g.eq(tex`e=\hat y-y`,800,555,58,ink,vis(p,40));
   g.eq(tex`A=\frac{\|Pe\|_2}{\|Py\|_2}\ \leq\ \frac{\|e\|_2}{\|Py\|_2}=\frac{R}{q}\quad (q>0)`,800,545,55,ink,vis(p,41));
   g.mark('Contrast error',800,704,37,muted,'center',vis(p,41));
   g.eq(tex`R\le 0.40\,q\quad\Longrightarrow\quad A\le 40\%`,800,543,65,ink,vis(p,42));
   g.eq(tex`q>0`,800,691,41,cool,vis(p,42));
 };
 function compare(g,p,x,y,scale,datum,k,label,lim,a,prec){
   const width=426;
   g.mark(label,x,y-75,32,ink,'left',a);
   g.line([[x,y+89],[x+width,y+89]],rule,2,a);
   const where=x+width*lim/scale;
   g.line([[where,y-40],[where,y+87]],muted,2,a,[7,8]);
   g.mark(pct(lim,0),where,y+125,26,muted,'center',a);
   datum.forEach((r,i)=>{
    const amount=r[k],yy=y+66*i,c=i===0?cool:rose;
    g.bar(x,yy-11,width*amount/scale,22,c,a);
    g.mark(pct(amount,prec),x+width+24,yy,34,ink,'left',a);
   });
 }
 function pairedScores(g,records,p,full){
   const a=full?1:vis(p,43),b=full?1:vis(p,44);
   const first=full?1:0;
   g.mark(full?'Ten steps':'Three launches pooled',800,89,45,ink);
   g.line([[139,199],[211,199]],cool,11);g.mark('Straight',240,199,34,ink,'left');
   g.line([[523,199],[595,199]],rose,11);g.mark('No change',624,199,34,ink,'left');
   g.line([[1060,199],[1137,199]],muted,3,1,[7,8]);g.mark('Limit',1162,199,34,ink,'left');
   const step=j=>[records[0][j],records[1][j]];
   if(!full){
     compare(g,p,130,423,.15,step(0),'R','1 step: full error',.12,a,3);
     compare(g,p,884,423,.15,step(1),'R','10 steps: full error',.12,a,3);
     compare(g,p,130,423,1,step(0),'A','1 step: contrast error',.4,b,2);
     compare(g,p,884,423,1,step(1),'A','10 steps: contrast error',.4,b,2);
     g.mark('Contrast fraction  '+pct(step(0)[0].q,3),130,647,32,ink,'left',a);
     g.mark('Contrast fraction  '+pct(step(1)[0].q,3),884,647,32,ink,'left',a);
     g.eq(tex`A\leq R/q`,800,737,43,ink,a);
   }else{
     compare(g,p,130,423,.15,step(first),'R','Full error',.12,a,2);
     compare(g,p,884,423,1,step(first),'A','Contrast error',.4,b,2);
   }
 }
 painters.aggregate=(g,p)=>pairedScores(g,D.pooled,p,false);
 painters.blind=(g,p)=>{
   const show=vis(p,45),cards=fadeIn(p,46), a=vis(p,46),b=vis(p,47);
   Plumes.pair(g,Plumes.field('input1',D.runs[1][28],true),Plumes.field('input2',D.runs[1][29],true),'Frame 28','Frame 29',show,1100,247,142);
   g.scale(787,108,319,signTone,'−0.032','+0.032',show);
   g.mark('Simulated row departures',800,44,45,ink,'center',show);
   g.mark('Is the contrast error at most 40%?',800,130,56,ink,'center',cards);
   for(const [i,f] of [[0,a],[1,b]]){
     const x=D.fresh[0][i];
     g.mark(i?'Straight forecast at 10 steps':'Straight forecast at 1 step',800,305,45,ink,'center',f);
     g.mark('Full error R',461,476,37,muted,'center',f);
     g.mark('Contrast fraction q',1126,476,37,muted,'center',f);
     g.heavy(pct(x.R,4),461,568,65,ink,f);
     g.heavy(pct(x.q,4),1126,568,65,ink,f);
   }
 };
 painters.decide=(g,p,ctl)=>{
   const one=vis(p,48),ten=vis(p,49),seen=vis(p,50),end=vis(p,51);
   const r=D.fresh[0][0],v=D.fresh[0][1];
   if(one>.001){
      g.mark('1 step',800,120,51,ink,'center',one);
      const left=198,span=1160;
      g.mark('Contrast error',left,263,37,ink,'left',one);
      g.line([[left,431],[left+span,431]],rule,3,one);
      g.bar(left,391,span*r.bound/.5,80,cool,.31*one);
      g.line([[left+span*.8,336],[left+span*.8,521]],muted,3,one,[8,8]);
      g.point(left+span*r.A/.5,431,12,cool,one);
      g.mark('40% limit',left+span*.8,292,32,muted,'center',one);
      g.mark('At most '+pct(r.bound,2),left+span*r.bound/.5,341,34,ink,'center',one);
      g.mark('Measured '+pct(r.A,2),left+span*r.A/.5,553,39,cool,'center',one);
      g.mark('0',left,480,28,muted,'center',one);
   }
   if(ten>.001){
     const ang=ctl.test,act=v.bound*Math.sin(ang*pi/180);
     g.mark('10 steps',1024,112,46,ink,'center',ten);
     triangle(g,169,579,394,ang,ten);
     g.mark('Row means',382,626,31,rose,'center',ten);
     g.mark('Contrast',169,108,31,cool,'left',ten);
     g.mark('Upper bound',761,234,36,muted,'left',ten);
     g.heavy(pct(v.bound,2),1390,234,48,ink,ten,'right');
     g.mark('Possible error',761,332,36,muted,'left',ten);
     g.heavy(pct(act,2),1390,332,48,cool,ten,'right');
     g.line([[761,463],[1390,463]],rule,3,ten);
     g.bar(761,451,629*act,24,cool,ten);
     g.line([[1012.6,404],[1012.6,511]],ink,3,ten,[8,8]);
     g.mark('40% limit',1012.6,547,31,ink,'center',ten);
     g.mark('Redistribute the same total miss',918,631,33,ink,'center',ten);
   }
   if(seen>.001){
     Plumes.pair(g,Plumes.field('truth10',D.hold[1].ref,true,.26),Plumes.field('predict10',D.hold[1].pred,true,.26),'Reference contrast','Forecast contrast',seen,934,89,120);
     g.scale(568,80,269,signTone,'−0.26','+0.26',seen);
     g.mark('Measured against withheld\nsimulation reference',1080,245,37,ink,'left',seen);
     g.heavy(pct(v.A,2),1071,376,84,bad,seen,'left');
     g.mark('40% limit',1080,468,38,ink,'left',seen);
     g.mark('Orthogonal projection cannot lengthen the error.\nAn 88.36% upper bound does not certify the 40% limit.',800,724,39,ink,'center',seen);
   }
   if(end>.001){
     const wrapper=new Proxy(g,{get(o,key){
       const slots={mark:6,line:3,bar:5,eq:5}, argsIndex=slots[key];
       if(argsIndex===undefined)return o[key];
       return (...args)=>{args[argsIndex]=(args[argsIndex]??1)*end;o[key](...args)};
     }});
     pairedScores(wrapper,D.fresh,p,true);
   }
 };
})();
