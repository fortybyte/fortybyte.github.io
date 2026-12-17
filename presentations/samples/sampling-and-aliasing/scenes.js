(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make(require('./model.js'));else root.AliasingScenes=make(root.AliasingModel);})(typeof window==='undefined'?globalThis:window,function(M){
'use strict';
const {TAU,periodic,exposure,names,sign,belt,arcGap}=M;
const C={ground:'#111111',ink:'#f2f0e9',mute:'#bdbbb5',line:'#494946',gold:'#ffd54a',mint:'#86d8ca',rose:'#ffa7c6',red:'#ff877a',steel:'#607271'};
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
function smooth(t){t=clamp(t);return t*t*(3-2*t);}
const gate=(p,a,b)=>smooth((p-a)/(b-a));
const from=(p,n)=>gate(p,n-.72,n-.04);
const at=(p,n,m=n)=>gate(p,n-.43,n-.02)*(1-gate(p,m+.03,m+.43));
const angle=t=>t*TAU-Math.PI/2;
const polar=(x,y,r,t)=>[x+Math.cos(angle(t))*r,y+Math.sin(angle(t))*r];
function draw(ctx,p,d=M.initial(),replay=null){
  const c=ctx,math=[],audit=[],marks=[];let inMotion=false;
  c.save();c.fillStyle=C.ground;c.fillRect(0,0,1600,900);c.lineCap='round';c.lineJoin='round';
  function fade(a,run){if(a<=.0001)return;c.save();c.globalAlpha*=clamp(a);run();c.restore();}
  function text(s,x,y,sz,color=C.ink,w=400,align='center'){
    if(c.globalAlpha<.001)return;
    if(!inMotion&&!Number.isInteger(p)){
      const k=Math.floor(p);
      if(k===15&&y<500&&['+5','+17'].includes(s))return;
      if((k===34||k===35)&&['−60 cm/s','+180 cm/s'].includes(s))return;
      if((k===39&&s==='12 frames/s')||(k===40&&s==='1/12 s'))return;
    }
    c.save();c.font=w+' '+sz+'px "Fira Sans", sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    const width=c.measureText(s).width,x0=x-(align==='left'?0:align==='right'?width:width/2);
    audit.push({s,x0,y0:y-.55*sz,x1:x0+width,y1:y+.55*sz,a:c.globalAlpha});c.fillText(s,x,y);c.restore();
  }
  function eq(id,tex,x,y,sz,a=1){
    const alpha=c.globalAlpha*clamp(a);
    if(alpha>.001)math.push({id,tex,x,y,sz,alpha});
  }
  function line(x,y,X,Y,col=C.line,w=2,dash=[]){c.save();c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.setLineDash(dash);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore();}
  function dot(x,y,r,fill,stroke,w=1){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function ring(x,y,r,width,fill){dot(x,y,r,null,fill,width);}
  function path(pts,fill,stroke,w=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
  function arrowHead(x,y,t,col,size=13){
    c.save();c.translate(x,y);c.rotate(t);path([[0,0],[-size,-size*.55],[-size*.77,0],[-size,size*.55]],col);c.restore();
  }
  function arrow(x,y,X,Y,col,w=4,dash=[],head=17){
    const t=Math.atan2(Y-y,X-x),dist=Math.hypot(X-x,Y-y);
    if(dist<3)return;const s=Math.min(head,dist*.33);
    line(x,y,X-Math.cos(t)*s*.7,Y-Math.sin(t)*s*.7,col,w,dash);arrowHead(X,Y,t,col,s);
  }
  function sweep(x,y,r,start,delta,color,progress=1,dashed=false,w=6){
    const step=delta*progress;if(Math.abs(step)<.002)return;
    const skip=Math.min(.013,Math.abs(step)*.25),end=angle(start+step);
    c.save();c.lineWidth=w;c.setLineDash(dashed?[12,12]:[]);c.strokeStyle=color;c.beginPath();
    c.arc(x,y,r,angle(start),end-Math.sign(step)*TAU*skip,step<0);c.stroke();
    arrowHead(x+r*Math.cos(end),y+r*Math.sin(end),end+Math.sign(step)*Math.PI/2,color,Math.min(23,TAU*r*skip*1.65));c.restore();
  }
  function cylinder(x,y,r,colors){
    const g=c.createLinearGradient(x-.8*r,y-.8*r,x+.65*r,y+.9*r);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function assembly(x,y,r,weight){
    if(weight<.001)return;
    fade(weight,()=>{
      // A stationary instrument housing surrounds the rotor. It provides no angular witness.
      c.save();c.translate(x,y);c.scale(r/400,r/400);
      const b=c.createRadialGradient(0,0,300,0,0,750);b.addColorStop(0,'#425250');b.addColorStop(.6,'#1b2323');b.addColorStop(1,C.ground);dot(0,0,750,b);
      ring(0,7,474,103,'#090e10');
      ring(0,0,467,88,cylinder(0,0,490,['#191f20','#53605f','#263331','#141a19','#344340']));
      ring(0,0,510,2,'#63716c');ring(0,0,427,5,'#0b0f0e');ring(0,0,411,24,'#101616');
      for(let j=0;j<24;j++){
        const a=j/24;const [X,Y]=polar(0,0,466,a);
        if(j%3===0){dot(X,Y+1,16,'#111716','#747e77',2);dot(X,Y,12,cylinder(X,Y,13,['#a2b3ae','#3b4441','#1d2624']));line(X-6,Y+5,X+6,Y-5,'#121c1d',3);}
        else {line(...polar(0,0,436,a),...polar(0,0,447,a),'#8b9990',2);}
      }
      c.restore();
    });
  }
  function wheel(x,y,r,turn=0,paint=1,detail=0){
    const geom=polar(x,y,r*.89,turn);
    marks.push({x,y,r,turn,paint,tip:geom,a:c.globalAlpha});
    c.save();c.translate(x,y);c.scale(r/200,r/200);
    dot(0,0,200,'#132322',C.mint,3.4);dot(0,0,179,'#172b2a','#47706d',2);dot(0,0,153,'#23403f','#345653',1.8);
    if(detail>.001)fade(detail,()=>{
      dot(0,0,201,cylinder(0,0,209,['#0f1718','#9fb8b2','#334640','#1e302f','#8ea09c','#20332f']));
      dot(0,0,196,cylinder(0,0,195,['#2f4746','#345f5c','#1b3636','#1d3130']),'#0b1718',2);
      ring(0,0,184,17,cylinder(0,0,200,['#415e5b','#8ba09a','#344544','#1b2927','#638680']));
      for(let i=0;i<6;i++)ring(0,0,178+2.4*i,.6,i%2?'#aab5ac':'#2c3533');
      ring(0,0,171,3,'#0f1a1c');ring(0,0,167,2,'#6eaaa1');
      for(let i=0;i<120;i++){
        const t=i/120;
        line(...polar(0,0,160-(i%5?0:6),t),...polar(0,0,164,t),'#9acac0',i%5?.7:1.4);
      }
    });
    c.rotate(turn*TAU);
    for(let i=0;i<4;i++){
      c.save();c.rotate(i*Math.PI/2);
      c.beginPath();c.moveTo(27,-62);c.bezierCurveTo(48,-104,38,-140,52,-143);c.quadraticCurveTo(105,-128,133,-79);c.quadraticCurveTo(154,-41,126,-38);c.lineTo(70,-27);c.quadraticCurveTo(28,-20,27,-62);c.closePath();c.fillStyle='#0d1717';c.fill();c.strokeStyle='#558783';c.lineWidth=2.6;c.stroke();
      line(0,-51,0,-155,'#5a8984',14);line(0,-56,0,-156,'#86beb7',5);
      if(detail>.01)fade(detail,()=>{
        for(let b=0;b<3;b++){
          const v=65+30*b;
          line(-16,-v+2,-16,-v-11,'#548581',2.2);line(16,-v+2,16,-v-11,'#172824',2);
        }
        dot(0,-149,9,'#18302d','#789690',1.3);dot(0,-149,6,'#7e9691');line(-3,-149,3,-149,'#1e302e',1.5);
        dot(0,-107,4,'#0f2223','#759893',.9);
      });
      c.restore();
    }
    const z=Math.max(1,Math.min(1.6,118/r));
    fade(paint,()=>{path([[-14*z,-193],[-14*z,-69],[0,-53],[14*z,-69],[14*z,-193],[0,-177]],C.gold,'#564922',1.5);});
    dot(0,0,44,'#152828','#82beb6',3);dot(0,0,25,'#405e5b','#081213',3);dot(0,0,14,'#0d1919','#62847d',2);
    if(detail>.001)fade(detail,()=>{
      ring(0,0,36,4,'#8fafaa');ring(0,0,31,1,'#c1d8d1');
      for(let j=0;j<8;j++)dot(...polar(0,0,36,j/8),2,'#041617');
    });
    c.restore();
  }
  function framePins(x,y,r,alpha=1){fade(alpha,()=>{for(const sx of [-1,1])for(const sy of [-1,1]){const u=x+sx*r,v=y+sy*r;line(u,v,u-sx*22,v,C.line,2.5);line(u,v,u,v-sy*22,C.line,2.5);}});}
  function ghost(x,y,r,turn=0){
    line(...polar(x,y,r*.5,turn),...polar(x,y,r+.8,turn),C.ink,2.7,[7,6]);
    dot(...polar(x,y,.86*r,turn),10,C.ground,C.ink,3);
  }
  function caption(s,x,y,color=C.ink,sz=36){text(s,x,y,sz,color,600);}
  function cover(q){
    const a=gate(q,1.13,1.72),b=gate(q,2.28,2.78),h=gate(q,3.26,3.85),k=from(q,6);
    const x=mix(mix(536,246,a),353,b),y=mix(mix(509,395,a),425,b),r=mix(mix(420,142,a),242,b);
    assembly(x,y,r,1-gate(q,1.24,1.71));
    fade(1-gate(q,1,1.43),()=>{
      const v=c.createLinearGradient(745,0,1350,0);
      v.addColorStop(0,'rgba(17,17,17,0)');v.addColorStop(1,C.ground);
      c.fillStyle=v;c.fillRect(745,0,856,900);
    });
    fade(1-gate(q,3.02,3.34),()=>{framePins(x,y,r+17,gate(q,1.79,2));wheel(x,y,r,0,1,1-gate(q,1.28,1.74));});
    fade(1-gate(q,1,1.21),()=>{
      text('Sampling',1495,260,106,C.ink,600,'right');
      text('and Aliasing',1495,375,98,C.ink,600,'right');
    });
    for(let j=1;j<4;j++)fade(gate(q,1.70+.072*(j-1),1.85+.072*(j-1))*(j>1?1-gate(q,2.02,2.32):1),()=>{
      const X=j===1?mix(mix(246+369*j,1247,b),800,h):246+369*j,Y=j===1?mix(y,414,h):395,R=j===1?mix(r,230-36*k,h):142;
      framePins(X,Y,R+17,1-h);wheel(X,Y,R,-j/6);
    });
    fade(gate(q,1.78,2)*(1-gate(q,2.03,2.33)),()=>{
      caption('6 frames/s',800,136,C.ink,44);
      for(let j=0;j<4;j++){text('Frame '+j,246+369*j,630,32,C.mute);}
      arrow(246,696,1353,696,C.mute,2.6,[],18);
    });
    fade(gate(q,2.77,3)*(1-gate(q,3,3.24)),()=>{
      caption('Clockwise is positive.',800,92,C.ink,43);
      arrow(659,427,942,427,C.mute,3);
      eq('interval','\\dfrac{1}{6}\\,\\mathrm{s}',800,344,46);
      ghost(1247,425,242,0);
    });
    fade(gate(q,3.80,3.98),()=>{
      const R=230-36*k;ghost(800,414,R);sweep(800,414,R+29,0,-1/6,C.mint,gate(q,3.78,3.98));
      sweep(800,414,R+57,0,5/6,C.rose,gate(q,4.1,4.9),true);
      caption('Clockwise is positive.',800,74,C.mute,34);
      text('−60°',320,404-137*k,76,C.mint,600);
      fade(gate(q,4.75,5),()=>text('+300°',1280,404-137*k,76,C.rose,600));
      fade(at(q,4,5),()=>text('1/6 s apart',800,768,37,C.ink));
      fade(at(q,6),()=>{
        eq('rate1','-\\frac{1}{6}\\times 6',320,422,53);eq('rate2','+\\frac{5}{6}\\times 6',1280,422,53);
        caption('−1 turn/s',320,586,C.mint,50);caption('+5 turns/s',1280,586,C.rose,50);
        text('6 frames/s',800,745,37,C.mute);
      });
    });
  }
  function film(v,F,y,col,amount=1){const namestr=sign(v)+' turn'+(Math.abs(v)===1?'':'s')+'/s';
    caption(namestr,153,y,col,36);
    for(let n=0;n<=6;n++)fade(gate(amount,n*.115,n*.115+.27),()=>{
      const x=336+n*183;
      wheel(x,y,74,exposure(v,F,n));
      if(n===0||n===6)framePins(x,y,85);
    });
  }
  function axis(candidates,domain,y,limit,sel,units='turns/s'){
    const coord=v=>178+1244*(v-domain[0])/(domain[1]-domain[0]);
    if(limit!=null){
      c.fillStyle='#1d3733';c.fillRect(coord(-limit),y-48,coord(limit)-coord(-limit),96);
      for(const v of [-limit,limit]){line(coord(v),y-63,coord(v),y+64,C.mint,3);text(sign(v),coord(v),y+107,36,C.mint);}
    }
    arrow(113,y,1490,y,'#bdbbb5',2.5);
    for(let n=Math.ceil(domain[0]);n<=Math.floor(domain[1]);n++){const x=coord(n);line(x,y-7,x,y+7,C.mute,1.6);}
    candidates.forEach(v=>{let x=coord(v);
      const color=limit!=null&&Math.abs(v)>limit?C.red:v===sel?C.gold:v===-1?C.mint:C.rose;
      dot(x,y,14,color);caption(sign(v),x,y-101,color,44);
      if(limit!=null&&Math.abs(v)>limit){line(x-22,y-22,x+22,y+22,C.red,4);line(x+22,y-22,x-22,y+22,C.red,4);}
    });
    text(units,1478,y+61,29,C.mute,400,'right');
  }
  function family(q){
    const f=from(q,9),u=gate(q,9.14,9.69);
    fade(at(q,7,8),()=>caption('6 frames/s',873,99,C.ink,41));
    fade(1-gate(q,9.01,9.36),()=>{
      film(-1,6,288-94*f,C.mint);
      fade(1-gate(q,8.04,8.34),()=>{
        film(-1+6*(q>=7.5?d.laps:1),6,553,C.rose);
        for(let n=0;n<7;n++){const x=336+n*183;line(x,386,x,455,C.line,2.4,[4,10]);}
      });
    });
    fade(at(q,7),()=>{text('0 s',336,724,34);text('1 s',1434,724,34);arrow(404,724,1360,724,C.mute,2.4);});
    fade(gate(q,8.33,8.86),()=>{
      const Y=512-270*u;
      axis([-7,-1,5,11,17],[-8,18],Y,null,5);
      let a=178+1244*7/26,b=178+1244*13/26;
      arrow(a+22,Y+52,b-22,Y+52,C.mute,2.4);
      text('+6',.5*(a+b),Y+100,33,C.mute,600);
    });
    fade(at(q,9),()=>eq('family','f=-1+6k,\\qquad k\\in\\mathbb{Z}',800,741,55));
    fade(gate(q,9.72,9.99),()=>{
      eq('allfamily',' f \\quad\\longleftrightarrow\\quad f+kF',800,445,64);
      eq('cancel','\\left[(f+kF)-f\\right]\\frac{n}{F}=kn\\ \\text{turns}',800,609,47);
      text('Frame n at F frames per second',800,754,35,C.mute);
    });
  }
  function extra(q){
    const v=from(q,14);
    const frac=d.fraction;
    fade(1-gate(q,11.02,11.29),()=>{
      wheel(298,384,151,0);wheel(1302,384,151,-1/6);framePins(298,384,171);framePins(1302,384,171);
      caption('One extra photograph. When?',800,100,C.ink,50);
      framePins(800,384,171);text('?',800,384,128,C.gold,600);
      line(298,671,1302,671,C.mute,3);dot(298,671,10,C.mint);dot(1302,671,10,C.mint);
      text('0 s',298,742,36);eq('endgap','1/6\\ \\mathrm{s}',1302,742,43);
    });
    if(q>11&&q<12.83){
      const divide=gate(q,11.26,11.63),run=gate(q,11.6,11.96),back=gate(q,12.08,12.55);
      const first=mix(298,356,divide)-86*back,second=mix(298,1244,divide)+86*back;
      const paintR=151+42*divide-32*back,yt=384+13*divide+14*back;
      const a=-frac/6*run,b=5*frac/6*run;
      fade(gate(q,11.01,11.23)*(1-gate(q,12.3,12.83)),()=>{
        wheel(first,yt,paintR,a);
        if(divide>0)fade(gate(q,11.27,11.47),()=>wheel(second,yt,paintR,b));
        fade(1-back,()=>{
          sweep(first,yt,paintR+27,0,a,C.mint,1);sweep(second,yt,paintR+27,0,b,C.rose,1,true);
        });
      });
    }
    fade(at(q,12),()=>{
      caption('−1 turn/s',356,125,C.mint,39);caption('+5 turns/s',1244,125,C.rose,39);
      const a=-frac/6,b=5*frac/6;
      fade(gate(q,11.91,12),()=>{caption(arcGap(a,b).toFixed(0)+'°',800,369,C.ink,78);text('apart',800,455,39,C.mute);});
    });
    fade(gate(q,12.45,12.91),()=>{
      caption('At 1/12 s',800,121,C.ink,48);wheel(800,411,213-52*v,5/12);
      framePins(800,411,239-52*v);text('Extra frame',800,698,37,C.ink);
    });
    fade(at(q,14),()=>{
      wheel(270,411,161,-1/12);wheel(1330,411,161,5/12);
      caption('−1 turn/s',270,698,C.mint,39);caption('+5 turns/s',1330,698,C.rose,39);
      const [x,y]=polar(1330,411,146,5/12),[X,Y]=polar(800,411,146,5/12);
      line(X+18,Y,x-24,y,C.gold,3,[9,9]);ring(x,y,23,3,C.gold);ring(X,Y,23,3,C.gold);
      const [a,b]=polar(270,411,146,-1/12);ring(a,b,25,3,C.red);
    });
  }
  function bound(q){
    fade(1-gate(q,15.03,15.29),()=>{
      caption('12 frames/s',870,117,C.ink,41);film(5,12,316,C.mint);film(17,12,600,C.rose);
      for(let n=0;n<=6;n++)line(336+183*n,415,336+183*n,501,C.line,2,[6,10]);
    });
    fade(gate(q,15.74,15.99),()=>{
      caption('At most 5 turns/s in either direction',800,143,C.ink,49);axis([-7,5,17],[-9,19],435,5,5);
      eq('bounded','f=5+12k,\\qquad k\\in\\mathbb{Z}',800,700,50);
    });
  }
  function velocityLabel(result,x,y){
    if(result.tie){caption('Tie: '+names(result.alias)+' turns/s',x,y,C.rose,48);return;}
    const n=result.alias[0],reading=names(result.alias)+' turn'+(Math.abs(n)===1?'':'s')+'/s';caption(reading,x,y,n===0?C.gold:C.mint,61);
  }
  function dial(y,v,F,q,paint,r=183,x=440){
    const result=periodic(v,F,q),a=result.dx,t=result.alias[0]/F;
    wheel(x,y,r,a,paint);ghost(x,y,r);
    sweep(x,y,r+60,0,a,C.rose,1,true,4.8);
    if(Math.abs(t)>.00001)sweep(x,y,r+27,0,t,C.mint,1,false,6);
    else ring(x,y-.84*r,24,4,C.gold);
    if(result.tie)sweep(x,y,r+27,0,-t,C.mint,1,true,5);
    return result;
  }
  function lab(y,F,q,paint){
    const result=dial(y,5,F,q,paint,196,415);
    caption('Motor: +5 turns/s',1100,y-145,C.rose,45);
    text('Apparent rate',1100,y+1,39,C.mute);
    velocityLabel(result,1100,y+81);
    return result;
  }
  function cameraChart(){
    const v=d.motor,F=d.camera,result=periodic(v,F),shape=M.saw(F);
    const x0=845,x1=1470,y0=211,y1=548,ym=(y0+y1)/2;
    const px=t=>mix(x0,x1,(t-shape.lo)/(shape.hi-shape.lo)),py=z=>ym-z*(y1-y0)/13;
    const x=415,y=351,r=196;
    wheel(x,y,r,result.dx);ghost(x,y,r);
    for(let i=0;i<result.alias.length;i++){
      const a=result.alias[i]/F;
      if(Math.abs(a)>1e-9)sweep(x,y,r+28,0,a,C.mint,1,Boolean(i),5.2);
    }
    if(Math.abs(result.alias[0])<1e-9)ring(x,y-.86*r,21,4,C.gold);
    velocityLabel(result,x,605);
    text('Apparent rate (turns/s)',819,153,37,C.ink,600,'left');
    text(F+' frames/s',1470,153,31,C.mute,400,'right');
    arrow(x0,ym,x1+21,ym,C.mute,2.3,[],12);
    arrow(x0,y1+6,x0,y0-12,C.mute,2.3,[],12);
    for(const t of [-10,-5,0,5,10]){
      const X=px(t);line(X,ym-7,X,ym+7,C.mute,1.8);
      text(sign(t),X,579,32,C.mute);
    }
    for(const a of [-F/2,F/2]){
      const Y=py(a);
      line(x0,Y,x1,Y,C.line,1.5,[4,9]);
      line(x0-7,Y,x0+7,Y,C.mute,2);
      text(sign(a),x0-18,Y,31,C.mute,400,'right');
    }
    for(const s of shape.segments)line(px(s.a),py(s.y0),px(s.b),py(s.y1),C.mint,4.2);
    for(const t of shape.ties){
      const X=px(t.v);line(X,py(t.alias[0]),X,py(t.alias[1]),C.line,2.5,[4,8]);
      for(const a of t.alias)dot(X,py(a),6,C.mint);
    }
    const X=px(v);
    const ay=result.tie?F/2:result.alias[0];
    line(X,py(ay),X,y1+4,C.gold,2.2,[6,8]);
    for(const a of result.alias)dot(X,py(a),10,C.gold,C.ground,2.3);
    text('Motor speed (turns/s)',1158,625,32,C.ink);
  }
  function threshold(q){
    const a=from(q,18),b=from(q,19),g=from(q,20),h=gate(q,20.03,20.49);
    const x=800-344*g-41*h,y=415-64*h,r=173+53*a-27*g-3*h;
    if(q<18){
      fade(1-gate(q,17,17.39),()=>{
        for(let j of [330,1270]){wheel(j,415,173,0,1,.45);framePins(j,415,194);}framePins(800,415,194);
        caption('5 frames/s',800,111,C.ink,49);
      });
    }
    if(q<20.84){
      fade(1-gate(q,20.54,20.84),()=>{
        // At the new camera rate, the second photograph is a new observation, not a spinning in-between.
        const split=gate(q,17.34,17.88);
        if(split<1)fade(1-split,()=>wheel(x,y,r,0,1,.45));
        if(split>0)fade(split,()=>wheel(x,y,r,.5));
        fade(a,()=>ghost(x,y,r,0));
        fade(at(q,18,19),()=>caption('10 frames/s',800,74,C.ink,46));
        fade(at(q,18),()=>{
          text('Previous frame',800,149,34,C.mute);
          line(x,176,x,y-r-7,C.mute,2);
          text('Which directions fit these frames?',800,763,43,C.ink);
        });
        if(b>0){
          fade(1-gate(q,20.01,20.23),()=>{sweep(x,y,r+23,0,-.5,C.mint,b);sweep(x,y,r+23,0,.5,C.rose,b,true);});
          fade(at(q,19),()=>{caption('−5 turns/s',280,y,C.mint,49);caption('+5 turns/s',1320,y,C.rose,49);text('Both directions fit.',800,763,43,C.ink);});
        }
      });
    }
    fade(at(q,20),()=>{caption('Maximum speed M',1098,215,C.ink,43);eq('closed','\\frac{M}{F}<\\frac{1}{2}',1098,410,70);eq('strict','\\color{#ffd54a}{F>2M}',1098,613,64);});
    fade(gate(q,20.53,20.84),cameraChart);
  }
  function spoke(q){
    const b=from(q,23),c0=gate(q,23.21,23.69),s=from(q,27),t=gate(q,27.03,27.49);
    const split=mix(1235,442,c0),x=mix(split,415,t),y=407-56*t,r=217-21*t;
    fade(1-gate(q,23.05,23.33),()=>{
      wheel(365,407,217,0,1-b);framePins(365,407,243);framePins(1235,407,243);
      arrow(687,408,912,408,C.mute,3);
      eq('symgap','1/12\\ \\mathrm{s}',800,321,42);
      caption('0 s',365,727,C.mute,37);caption('1/12 s',1235,727,C.mute,37);
    });
    fade(at(q,22,23),()=>{caption('12 frames/s',800,85,C.ink,48);});
    fade(gate(q,22.86,22.99)*(1-gate(q,23.02,23.28)),()=>text('Which way does it appear to turn?',800,806,43,C.ink));
    fade(1-gate(q,27.57,27.85),()=>{
      wheel(x,y,r,5/12,1-b);
      fade(gate(q,23.68,23.96)*(1-gate(q,24.02,24.39)),()=>{ghost(x,y,r);sweep(x,y,r+26,0,-1/12,C.mint,gate(q,23.67,23.96));sweep(x,y,r+53,0,5/12,C.rose,gate(q,23.67,23.96),true);});
      if(q>24)fade(gate(q,24.35,24.83)*(1-gate(q,27.03,27.29)),()=>{
        const start=5/12-.5;const da=s*.125;
        sweep(x,y,r+32,start,.25-da,C.gold,1,false);
        dot(...polar(x,y,r+32,start),6,C.gold);
        fade(at(q,25,26),()=>text('¼ turn',x,727,42,C.gold,600));
        fade(at(q,27),()=>text('⅛ turn',x,727,42,C.gold,600));
      });
    });
    fade(gate(q,23.7,23.98)*(1-gate(q,24.01,24.37)),()=>{
      caption('Short match',1115,231,C.mint,41);caption('−30°',1115,323,C.mint,67);
      caption('Motor step',1115,512,C.rose,41);caption('+150°',1115,604,C.rose,67);
    });
    fade(at(q,25),()=>{
      caption('4 repeats per turn',1120,171,C.ink,44);
      eq('twenty','4\\times 5=20',1120,289,60);text('repeats/s',1120,374,35,C.mute);
      eq('minusfour','20-2\\times 12=-4',1120,549,47);text('repeats/s',1120,630,35,C.mute);
    });
    fade(at(q,26),()=>{
      eq('divide','\\frac{-4\\ \\mathrm{repeats/s}}{4\\ \\mathrm{repeats/turn}}',1120,300,43);
      caption('−1 turn/s',1120,547,C.mint,73);
    });
    fade(at(q,27),()=>{
      caption('q repeats per turn',1120,165,C.ink,41);
      eq('newlimit','\\frac{M}{F}<\\frac{1}{2q}',1120,343,56);
      eq('safe','F>2qM',1120,546,58);
      eq('motorbound','M=5\\ \\mathrm{turns/s}',1120,683,35);
    });
    fade(gate(q,27.55,27.86)*(1-gate(q,28.02,28.37)),()=>{lab(351,d.symRate,4,0);});
    if(q>28&&q<29){
      const t=gate(q,28.32,28.65);
      fade(gate(q,28.01,28.34)*(1-gate(q,28.68,28.99)),()=>{
        fade(1-t,()=>wheel(415,351,196,5/d.symRate,0));
        fade(t,()=>wheel(415,351,196,5/12,d.marked*gate(q,28.55,28.91)));
      });
    }
    fade(gate(q,28.66,28.99),()=>{lab(351,12,d.marked?1:4,d.marked);text('12 frames/s',1100,574,36,C.ink);});
  }
  function strip(y,shift,x0=800){
    const offset=((shift%40)+40)%40;
    c.save();c.beginPath();c.rect(186,y-57,1228,114);c.clip();
    const f=c.createLinearGradient(0,y-57,0,y+57);f.addColorStop(0,'#3b5050');f.addColorStop(.11,'#223e3d');f.addColorStop(.45,'#1a302f');f.addColorStop(.9,'#203b3b');f.addColorStop(1,'#172523');c.fillStyle=f;c.fillRect(186,y-57,1228,114);
    for(let n=-3;n<=2;n++){
      const x=x0+10*(40*n+offset);c.fillStyle=C.mint;c.fillRect(x-17,y-56,34,112);
      c.fillStyle='#203a39';c.fillRect(x-3,y-56,6,112);
    }
    c.restore();
    line(186,y-57,1414,y-57,'#78918f',2);line(186,y+57,1414,y+57,'#364a47',3);
    for(let v of [183,1417]){line(v,y-65,v,y+65,C.mute,4);}
  }
  function ruler(y=420){
    line(200,y,1400,y,C.mute,2);
    for(let n=-12;n<=12;n++){
      const x=800+50*n,W=n%2?8:16;
      line(x,y-W,x,y+W,n===0?C.gold:C.mute,n===0?4:2);
      if(n%2===0)text(sign(n*5),x,y+46,27,n===0?C.gold:C.ink,n===0?600:400);
    }
    text('cm',1494,y+46,29,C.mute);
  }
  function beltScene(q){
    const u=gate(q,30.26,30.78),v=from(q,33),h=from(q,34),startY=418-163*u-66*h,endY=591+13*h;
    strip(startY,0);ruler(555-146*u-60*h);
    fade(1-gate(q,30,30.25),()=>{arrow(800,261,1200,261,C.gold,4,[],17);arrow(1200,261,800,261,C.gold,4,[],17);line(800,250,800,343,C.line,2);line(1200,250,1200,343,C.line,2);caption('40 cm',1000,188,C.gold,51);});
    fade(gate(q,30.72,30.99),()=>{
      strip(endY,-10);
      text('0 s',104,startY,31,C.ink,600);text('1/6 s',104,endY,31,C.ink,600);
    });
    fade(gate(q,30.72,30.99)*(1-gate(q,32.95,33.36)),()=>{
      for(const y of [startY,endY])line(800,y-66,800,y+66,C.gold,2.5,[6,9]);
    });
    fade(at(q,31),()=>text('Right is positive.',800,101,44,C.ink));
    fade(at(q,32),()=>{caption('At most 200 cm/s in either direction',800,97,C.ink,45);text('Assume the belt moves at a constant speed and direction.',800,154,35,C.mute);text('Which speeds fit both frames and the limit?',800,748,43,C.ink);});
    fade(v,()=>{
      const yy=startY+55,final=endY-59;
      const xA=800-100*v,xB=800+300*v,Y=mix(yy,final,v);
      // Keep both paths clear of the fixed ruler’s numbers and unmask the original line at the join.
      function trajectory(to,color,dashed){
        
        const yCross=409-60*h;
        if(v>.92){const m=yCross-23,n=yCross+80;
          const segX=y=>800+(to-800)*(y-yy)/(Y-yy);
          if(m>yy)line(800,yy,segX(m),m,color,5,dashed?[10,8]:[]);arrow(segX(n),n,to,Y,color,5,dashed?[10,8]:[],21);
        }else if(Y<yCross-18)arrow(800,yy,to,Y,color,4,dashed?[10,8]:[],18);
        else {
          let r=(yCross-18-yy)/(Y-yy);
          line(800,yy,800+(to-800)*r,yCross-18,color,5,dashed?[10,8]:[]);
          if(Y>yCross+80)arrow(800+(to-800)*(yCross+80-yy)/(Y-yy),yCross+80,to,Y,color,5,dashed?[10,8]:[],21);
        }
      }
      trajectory(xA,C.mint,false);trajectory(xB,C.rose,true);dot(800,yy,6,C.gold);
    });
    fade(at(q,33),()=>{
      caption('−10 cm',483,347,C.mint,39);caption('+30 cm',1190,347,C.rose,39);
      text('6 frames/s',800,103,43,C.ink);
      eq('stepbound','\\begin{gathered}d=(-10+40k)\\ \\mathrm{cm},\\quad k\\in\\mathbb Z\\\\ |d|\\leq\\frac{200}{6}=33\\tfrac{1}{3}\\ \\mathrm{cm}\\quad\\Longrightarrow\\quad k\\in\\{0,1\\}\\end{gathered}',800,752,42);
    });
    fade(at(q,34),()=>{
      caption('−60 cm/s',440,78,C.mint,43);caption('+180 cm/s',1160,78,C.rose,43);
      eq('beltfamily','v=(-60+240k)\\ \\mathrm{cm/s},\\quad k\\in\\mathbb Z',800,755,46);
    });
  }
  function design(q){
    
    const F=d.pairRate;
    const yA=240,yB=532;
    fade(1-gate(q,35.02,35.24),()=>{
      caption('Which is the lowest rate here that separates this pair?',800,123,C.ink,45);
      caption('−60 cm/s',432,342,C.mint,60);caption('+180 cm/s',1168,342,C.rose,60);
      text('Assume the belt moves at a constant speed and direction.',800,462,35,C.mute);
      text('40 cm per repeat',800,544,39,C.mute);
    });
    fade(gate(q,35.76,35.99)*(1-gate(q,36.02,36.31)),()=>{
      const A=belt(-60,F),B=belt(180,F);
      caption('1/'+F+' s after the start',800,99,C.ink,45);
      strip(yA,A.phase);strip(yB,B.phase);ruler(367);
      text('−60 cm/s',94,yA,28,C.mint,600);text('+180 cm/s',94,yB,28,C.rose,600);
      line(800,yA-66,800,yA+66,C.gold,2.5,[6,9]);line(800,yB-66,800,yB+66,C.gold,2.5,[6,9]);
      text(F===6?'Same stripe positions':F===9?'9 frames/s is the lowest offered rate.':'Different stripe positions',800,623,35,C.ink);
    });
    fade(gate(q,36.69,36.99)*(1-gate(q,37.02,37.26)),()=>{
      caption('Lowest listed frame rate that distinguishes',800,103,C.ink,43);
      caption('every constant velocity in two successive frames?',800,159,C.ink,43);
      text('40 cm per repeat',800,307,41,C.mute);
      line(275,482,1325,482,C.line,4);line(325,482,1275,482,C.mint,9);
      for(const [x,label] of [[325,'−200 cm/s'],[800,'0'],[1275,'+200 cm/s']]){dot(x,482,11,C.mint);caption(label,x,557,C.ink,38);}
    });
    fade(gate(q,37.73,37.99)*(1-gate(q,38.02,38.3)),()=>{
      const speed=Math.min(200,20*d.boundRate),step=speed/d.boundRate;
      const dist=step===20?'20':'16⅔';
      strip(205,-step);strip(521,step);ruler(328);
      caption('−'+speed+' cm/s',400,89,C.mint,37);caption('+'+speed+' cm/s',400,620,C.rose,37);
      line(800-10*step,268,800-10*step,305,C.mint,4,[6,7]);line(800+10*step,408,800+10*step,454,C.rose,4,[6,7]);
      caption('−'+dist+' cm',1170,89,C.mint,37);caption('+'+dist+' cm',1170,620,C.rose,37);
      text(step===20?'Same stripe positions':'Different stripe positions',800,620,33,C.ink);
    });
    fade(gate(q,38.71,38.99)*(1-gate(q,39.02,39.25)),()=>{
      caption('Half a repeat is 20 cm.',800,119,C.ink,49);
      eq('beltbound','\\frac{200}{F}<20\\quad\\Longrightarrow\\quad F>10',800,308,58);
      text('12 frames/s',800,486,66,C.gold,600);
      text('Lowest offered rate',800,553,38,C.ink);
      eq('beltmax','\\frac{200}{12}=16\\tfrac{2}{3}\\ \\mathrm{cm\\ per\\ frame}',800,674,44);
    });
    fade(gate(q,39.74,39.99)*(1-gate(q,40.02,40.24)),()=>{
      caption('12 frames/s',800,82,C.ink,47);text('What signed speed fits these two frames and the bound?',800,145,42,C.ink);strip(250,0);strip(593,15);ruler(411);
      text('0 s',100,250,30,C.ink);text('1/12 s',100,593,30,C.ink);
      text('At most 200 cm/s in either direction',800,727,40,C.ink);
      text('Assume the belt moves at a constant speed and direction.',800,791,35,C.mute);
    });
  }
  function returnToMark(q){
    const u=gate(q,40.44,40.96);
    fade(u,()=>{
      for(let j=0;j<3;j++){
        const x=318+j*482;wheel(x,401,171,5*j/12,1,.72);
        framePins(x,401,193);
        text(['0 s','1/12 s','1/6 s'][j],x,684,43,j===1?C.gold:C.ink,600);
      }
    });
  }
  function clockFrame(frame){
    const {t,v,F,q,n,actual,sample}=frame;
    caption('Motor: '+sign(v)+' turn'+(Math.abs(v)===1?'':'s')+'/s',422,99,C.rose,40);
    caption('Camera: '+F+' frames/s',1178,99,C.mint,40);
    wheel(422,367,185,actual,q===1?1:0);wheel(1178,367,185,sample,q===1?1:0);
    framePins(1178,367,213);
    const X=185,width=1230,y=655;
    line(X,y,X+width,y,C.line,3);
    line(X,y,X+t*width,y,C.rose,4);
    for(let i=0;i<=F;i++){
      const x=X+i/F*width;
      line(x,y-13,x,y+13,i<=n?C.mint:C.line,2.3);
      if(i<=n)dot(x,y,i===n?8:5,C.mint);
    }
    const cursor=X+t*width;
    path([[cursor,y-15],[cursor-10,y-35],[cursor+10,y-35]],C.gold);
    text('0 s',X,y+47,29,C.mute);text('1 s',X+width,y+47,29,C.mute);
    text('Frame '+n,800,y+46,33,C.mint,600);
    text('Time',800,272,32,C.mute);
    caption(t.toFixed(3)+' s',800,332,C.gold,46);
    text('Last exposure',800,419,30,C.mute);
    caption((n/F).toFixed(3)+' s',800,473,C.mint,39);
  }
  if(replay){
    clockFrame(replay);
    c.restore();return {math,audit,marks};
  }
  const groups=[[1,6,cover],[7,10,family],[11,14,extra],[15,16,bound],[17,21,threshold],[22,29,spoke],[30,34,beltScene],[35,40,design],[41,41,returnToMark]];
  for(const [lo,hi,painter] of groups){
    if(p<lo-1||p>hi+1)continue;
    const entered=lo===1?1:gate(p,lo-.26,lo-.02),departed=1-gate(p,hi+.02,hi+.27);
    fade(entered*departed,()=>painter(clamp(p,lo,hi)));
  }
  const steps=[
    [6,800,414,194,-1/6,519,288,74,-1/6],
    [10,513,242,13,0,298,384,151,0],
    [14,800,411,161,5/12,519,316,74,5/12],
    [16,800,435,13,0,800,415,173,0],
    [21,415,351,196,d.motor/d.camera,1235,407,217,5/12]
  ];
  for(const [n,x,y,r,t,X,Y,R,T] of steps)if(p>n&&p<n+1){
    const u=gate(p,n+.26,n+.74),a=gate(p,n+.02,n+.24)*(1-gate(p,n+.77,n+.99));
    fade(a,()=>{
      const radius=mix(r,R,u),xc=mix(x,X,u),yc=mix(y,Y,u);
      if(t===T)wheel(xc,yc,radius,t);
      else{fade(1-gate(u,.31,.69),()=>wheel(xc,yc,radius,t));fade(gate(u,.31,.69),()=>wheel(xc,yc,radius,T));}
    });
  }
  inMotion=true;
  if(p>15&&p<16){
    const u=gate(p,15.37,15.74),a=gate(p,15.25,15.36);
    fade(a,()=>{
      caption('+5',mix(105,800,u),mix(316,334,u),C.gold,36+8*u);
      caption('+17',mix(100,1333.142857,u),mix(600,334,u),u>.92?C.red:C.rose,36+8*u);
    });
  }
  if(p>29&&p<30){
    // Change the machine, not the input phase: the only shared object is the repeat interval.
    const u=gate(p,29.25,29.75),a=gate(p,29.03,29.24)*(1-gate(p,29.76,29.99));
    fade(a,()=>{
      const x=mix(415,1000,u),y=mix(351,261,u),r=196*(1-u);
      if(r>1)wheel(x,y,r,5/12,d.marked);
      if(u>.25)fade(gate(u,.25,.83),()=>{
        const h=u*200;
        arrow(x-h,y,x+h,y,C.gold,4);arrow(x+h,y,x-h,y,C.gold,4);
      });
    });
  }
  const carry=[
    [34,'−60 cm/s',440,78,43,432,342,60,C.mint],[34,'+180 cm/s',1160,78,43,1168,342,60,C.rose],
    [35,'−60 cm/s',432,342,60,94,240,28,C.mint],[35,'+180 cm/s',1168,342,60,94,532,28,C.rose],
    [39,'12 frames/s',800,486,66,800,82,47,C.gold],
    [40,'1/12 s',100,593,30,800,684,43,C.gold]
  ];
  for(const [n,s,x,y,r,X,Y,R,col] of carry)if(p>n&&p<n+1){
    const u=gate(p,n+.26,n+.74);
    const col2=n===39&&u>.85?C.ink:n===40&&u<.15?C.ink:col;
    caption(s,mix(x,X,u),mix(y,Y,u),col2,mix(r,R,u));
  }
  inMotion=false;
  for(const [n,y0,y1] of [[36,367,482],[37,482,328],[38,328,308]]){
    if(p>n&&p<n+1){
      const a=gate(p,n+.14,n+.33)*(1-gate(p,n+.65,n+.85)),u=gate(p,n+.32,n+.68),y=mix(y0,y1,u);
      fade(a,()=>{
        const r=mix(n===37?475:600,n===36?475:n===38?238:600,u);
        line(800-r,y,800+r,y,C.mint,4);dot(800-r,y,9,C.mint);dot(800+r,y,9,C.mint);
        line(800,y-19,800,y+19,C.gold,4);
        if(n===38)fade(gate(u,.3,.68),()=>caption('20 cm',800,y-76,C.ink,42));
      });
    }
  }
  if(p>41&&p<41.8){
    const a=gate(p,41.01,41.25)*(1-gate(p,41.4,41.62)),u=gate(p,41.27,41.66);
    fade(a,()=>wheel(800,401,171*(1-u),5/12,1,.72));
  }
  c.restore();return {math,audit,marks};
}
return {draw,clamp,gate,at,polar};
});
