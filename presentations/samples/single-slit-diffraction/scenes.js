/* 1600 × 900 stage. Every drawing is made from geometry below, not imagery.
   s.t is a continuous position with a hold at each integer. Adjustable
   quantities are part of the same state, including during interruption. */
(function(root){
'use strict';
const O=root.Optics, {pi,TAU,clamp,deg,rad}=O;
const bg='#111111', ink='#f2f0e9', muted='#bdbbb5', rule='#555651', teal='#86d8ca',
      pink='#f7aaca',gold='#ffd54a',red='#ff9181',dark='#242925';
const lerp=(a,b,k)=>a+(b-a)*k;
function smooth(x){const f=clamp(x);return f*f*(3-2*f)}
const up=(x,a,b)=>smooth((x-a)/(b-a));
// Four inserted teaching positions use their own local storyboard. Keep
// the original continuous coordinates for the other scientific sequences.
const originalView=t=>t<=11?t:t>=16?t-4:11+(t-11)/5;
const viewOf=t=>t<=11?t:t+4;
const baseKnobs={
  6:  ['a','Opening',25,100,1,' µm',[100,25,50]],
  13: ['pair','Left strip position',0,50,1,'%',[0,50,25]],
  25: ['q','Phase turns',0,2.25,.01,'',[0,2.25,1.43]],
  30: ['L','Wall distance',1,3,.1,' m',[1,3,2]],
  31: ['a','Opening',40,120,1,' µm',[120,40,50]],
  32: ['w','Wavelength',400,700,5,' nm',[400,700,600]],
  39: ['rot','From north',0,90,1,'°',[0,90,45]]
};
const knobs=Object.fromEntries(Object.entries(baseKnobs).map(([n,k])=>[viewOf(+n),k]));
function format(n,v){const k=knobs[n];return k?v.toFixed(k[4]===.01?2:k[4]===.1?1:0)+k[5]:''}
function state(view){
 const n=originalView(view);
 return {t:view, a:[14,15].includes(view)||[5,6,20,21,22,27,28,29,31,41].includes(n)?50:100,w:n===32?600:500,
   L:n===34?.0025:2, pair:25,
   q:n===17?0:n===18?.5:n===23||n===24?.4:n===25?1.43:1,
   rot:n>=38?(n===39?45:90):0,cm:n>=40?42:21};
}
function mix(s1,s2,f){
 const r={};for(const [key,v] of Object.entries(s2)) r[key]=lerp(s1[key],v,f);
 const old=originalView(r.t),from=originalView(s1.t),to=originalView(s2.t);
 // Hide the sensor before changing the experimental opening, on either traversal.
 if(r.t>11&&r.t<16)r.a=100-50*up(r.t,13.36,13.96)*(1-up(r.t,15.47,15.91));
 // Pause between independent experiments. First restore the previous
 // variable, then vary the next; reversing the transition reverses the steps.
 if(Math.abs(s1.t-s2.t)<=1.001){
   const stages=[[22,'a','q'],[30,'L','a'],[31,'a','w'],[39,'rot','cm']];
   for(const [i,first,second] of stages){
     if(Math.min(from,to)<i||Math.max(from,to)>i+1)continue;
     const forward=s2.t>s1.t,key=forward?first:second,then=forward?second:first;
     r[key]=lerp(s1[key],s2[key],up(f,0,.47));
     r[then]=lerp(s1[then],s2[then],up(f,.53,1));
   }
 }
 // A near/far comparison spans 800×. Keep travel legible even near the aperture.
 if(s1.L>0&&s2.L>0&&(s1.L<.1||s2.L<.1))r.L=Math.exp(lerp(Math.log(s1.L),Math.log(s2.L),f));
 if(old>25&&old<26){
   if(from===25&&to===26)r.q=lerp(s1.q,1,up(f,.01,.75));
   if(to===25&&from===26)r.q=lerp(1,s2.q,up(f,.25,.99));
 }
 if(old>16&&old<17)r.q=0;
 if(old>=34&&old<35)r.L=.0025;
 if(old>=29&&old<30)r.a=lerp(50,100,up(old,29,29.485));
 return r;
}
function render(ctx,s,math=()=>{},audit=()=>{}){
 const {t:view,a,q,L,w,rot,cm}=s,t=originalView(view);
 const rise=(l,h= l+.7)=>up(t,l,h),fall=(l,h=l+.7)=>1-rise(l,h);
 const hold=(n,m=n)=>rise(n-.46,n)*fall(m,m+.40);
 const trace={};
 ctx.save();ctx.fillStyle=bg;ctx.fillRect(0,0,1600,900);ctx.lineCap='round';ctx.lineJoin='round';
 function layer(alpha,cb){if(alpha<=.0001)return;ctx.save();ctx.globalAlpha*=clamp(alpha);cb();ctx.restore()}
 function line(x1,y1,x2,y2,c=ink,weight=3,dash=[]){
  ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
 }
 function path(pts,c=ink,width=3,dash=[],fill=false){
  if(!pts.length)return;
  ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);
  if(fill){ctx.closePath();ctx.fillStyle=c;ctx.fill()}else{ctx.lineWidth=width;ctx.strokeStyle=c;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 }
 function tri(pts,c){path(pts,c,0,[],true)}
 function dot(x,y,r,c,stroke=0){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);
  if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
 function arc(x,y,r,from,to,c,weight=3){ctx.beginPath();ctx.arc(x,y,r,from,to);ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.stroke()}
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function grad(x,y,X,Y,stops){let g=ctx.createLinearGradient(x,y,X,Y);stops.forEach(([i,c])=>g.addColorStop(i,c));return g}
 function label(content,x,y,size=35,c=ink,align='center',weight=400,max=0){
  ctx.font=weight+' '+size+'px "Fira Sans",sans-serif';ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';
  if(max&&ctx.measureText(content).width>max)ctx.font=weight+' '+(size*max/ctx.measureText(content).width)+'px "Fira Sans",sans-serif';
  ctx.fillText(content,x,y);
  audit(ctx,content,x,y,size,align);
 }
 function eq(tex,x,y,sz=43,color=ink){if(ctx.globalAlpha>.0005)math({tex,x,y,sz,color,alpha:ctx.globalAlpha})}
 function head(x,y,theta,c,l=15){
  const h=theta+pi;tri([[x,y],[x+l*Math.cos(h+.43),y+l*Math.sin(h+.43)],[x+l*Math.cos(h-.43),y+l*Math.sin(h-.43)]],c);
 }
 function arrow(x,y,X,Y,c=ink,b=3,l=15,back=false){
  const ang=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y);if(len<2)return;l=Math.min(l,len/(back?2.7:1.35));
  line(x+back*l*.56*Math.cos(ang),y+back*l*.56*Math.sin(ang),X-l*.6*Math.cos(ang),Y-l*.6*Math.sin(ang),c,b);
  head(X,Y,ang,c,l);if(back)head(x,y,ang+pi,c,l);
 }
 function ring(x,y,r=14){dot(x,y,r+1,'#111111',7);dot(x,y,r,gold,4)}
 function bracket(x,X,y,c=ink){line(x,y-9,x,y+9,c,3);line(X,y-9,X,y+9,c,3);line(x,y,X,y,c,2.5)}
 function bolt(x,y,r,angle){
  dot(x,y,r+3,'#050808');dot(x,y,r,grad(x-r,y-r,x+r,y+r,[[0,'#a8aaa3'],[.42,'#484e4a'],[.81,'#212627'],[1,'#858780']]));
  const dx=r*.77*Math.cos(angle),dy=r*.77*Math.sin(angle);line(x-dx,y-dy,x+dx,y+dy,'#191d1b',r*.23)
 }
 // A line-scan strip. Fixed, monotone display mapping; numbers always use
 // unsaturated linear intensities. All rows display the same 1-D signal.
 function plate(x,y,scale,theta,height,jaw,detail,ringAlpha){
   ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.scale(scale,scale);
   const h=height/2,B=640,px=17.5,notch=O.x0*px;
   const shell=grad(0,-h-71,0,h+72,[[0,'#696d68'],[.012,'#b8c1b8'],[.018,'#565e5e'],[.06,'#323837'],[.14,'#1f2424'],[.85,'#181e1d'],[.96,'#383f3b'],[.98,'#65665d'],[1,'#181a19']]);
   layer(detail,()=>{
    rect(-702,-h-78,1404,2*h+175,'#090a09');rect(-698,-h-71,1396,2*h+142,shell);
    rect(-B-7,-h-9,2*B+14,2*h+18,'#080a09');
    for(const dx of [-668,668])for(const dy of [-h-40,h+40])bolt(dx,dy,11,.6+dx*.001+dy*.01);
    for(let j=-36;j<=36;j++){
      const m=j===0||j%10===0;
      line(j*px,h+16,j*px,h+(m?49:j%5===0?38:25),m?'#98a098':'#657067',m?2.3:1.5);
      if(j%5===0)line(j*px,-h-19,j*px,-h-(m?42:30),'#7d857c',2);
    }
    for(let i=0;i<20;i++)line(-626+i*62,-h-51,-600+i*62,-h-51,'#545b55',1);
   });
   rect(-B,-h,B*2,height,'#050a09');
   for(let i=-B;i<B;i++){
     const intensity=O.fixed(i/px,jaw),u=clamp(Math.pow(intensity,.36)),v=Math.round(242*u);
     rect(i,-h,1.05,height,'rgb('+Math.floor(4+v*(.33+.66*u))+','+(9+v)+','+Math.floor(8+v*(.86+.12*u))+')');
   }
   rect(-B,-h,B*2,height,grad(0,-h,0,h,[[0,'#050a09bd'],[.2,'#06110e35'],[.47,'#06110e00'],[.78,'#07100c26'],[1,'#051a17a9']]));
   layer(detail,()=>{
    for(let j=-h;j<=h;j+=4)line(-B,j,B,j,'#11111117',1);
    line(-B,-h-3,B,-h-3,'#070b0b',3);line(-B,h+3,B,h+3,'#525d55',2);
   });
   const marker=h+9;
   layer(ringAlpha,()=>{
     tri([[notch,marker],[notch-11,marker+22],[notch+11,marker+22]],gold);
     ring(notch,0,13);line(notch,18,notch,marker-4,gold,2,[4,6]);
   });
   trace.center=[x,y];trace.markerAlpha=ringAlpha;
   trace.notch=[x+scale*(notch*Math.cos(theta)-marker*Math.sin(theta)),y+scale*(notch*Math.sin(theta)+marker*Math.cos(theta))];
   trace.point=[x+scale*notch*Math.cos(theta),y+scale*notch*Math.sin(theta)];
   ctx.restore();
 }
 function jaws(left,right,y,lo,hi,h,gloss=0){
  rect(lo,y-h/2,left-lo,h,'#414845');rect(right,y-h/2,hi-right,h,'#414845');
  layer(gloss,()=>{
    const steel=grad(0,y-h/2,0,y+h/2,[[0,'#ced0c8'],[.04,'#888d88'],[.15,'#4d5350'],[.62,'#303635'],[.96,'#202524'],[1,'#686e6a']]);
    for(const [x,X] of [[lo,left],[right,hi]]){
     rect(x,y-h/2,X-x,h,steel);
     for(let i=0;i<Math.floor((X-x-32)/16);i++)line(x+15+i*16,y-h*.36,x+15+i*16,y+h*.36,'#ddeee30b',2);
     bolt((x+X)/2,y,Math.min(15,h*.19),x*.02);
    }
    for(const side of [left,right])rect(side-3,y-h/2,6,h,'#aab0aa');
  });
  if(right-left>=5){line(left,y-h/2,left,y+h/2,teal,4);line(right,y-h/2,right,y+h/2,pink,4);}
 }
 function opening(k,jaw,close=false,leave=0){
  const first=up(k,1,2),pin=up(k,2,3),prep=up(k,3,4),shadow=up(k,6,7),top=up(k,7,8);
  const x=lerp(1066,800,first);
  const y=508-95*first-104*pin-117*prep-20*shadow,scale=1.27-.27*first,theta=-.48*(1-first);
  const h=276-60*first-50*pin-50*prep-42*shadow;
  layer(1-up(k,1,1.72),()=>{
    const spill=ctx.createRadialGradient(x,y,12,x,y,545);
    spill.addColorStop(0,'#94ddcb34');spill.addColorStop(.55,'#30494723');spill.addColorStop(1,'#11111100');
    rect(225,31,1374,829,spill);
  });
  layer(1-leave,()=>plate(x,y,scale,theta,h,jaw,1-.65*prep-.35*shadow,pin));
  const X=800+O.x0*17.5, displayWidth=lerp(jaw*4.3,1.75+518.25*top,shadow), left=lerp(585,800-displayWidth/2,shadow), right=left+displayWidth;
  const H=82-57*shadow,Y=593+8*shadow;
  trace.witness=O.fixed(O.x0,jaw);trace.jaw=[left,right,Y];
  layer(1-up(k,1,1.35),()=>{
    label('Single-slit',89,136,111,ink,'left',600,662);
    label('diffraction',89,249,111,ink,'left',600,676);
  });
  layer(pin*(1-up(shadow,.03,.53)),()=>{
    const hy=y-h/2-52-34*(1-prep);bracket(800,X,hy,gold);label('10.0 mm',(X+800)/2,hy-33,30,gold);
    line(800,hy+9,800,y-h/2-3,muted,2,[4,5]);
    line(X,hy+9,X,y-h/2-3,gold,2,[4,5]);
    const v=trace.witness;
    label((v*100).toFixed(2)+'%',X,y+h/2+96+22*(1-prep),58,gold,'center',600);
    label('of the original peak',X,y+h/2+147+22*(1-prep),31,muted);
  });
  layer(up(k,3.3,4)*(1-leave),()=>{
    jaws(left,right,Y,215-105*shadow,1385+105*shadow,H,1-shadow);if(displayWidth<5)rect(left,Y-H/2,displayWidth,H,pink);
    if(k<7)layer(1-shadow,()=>{
       bracket(left,right, Y+H/2+19,ink);label(Math.round(jaw)+' µm',(left+right)/2,Y+H/2+63,38,ink,'center',600);
       if(!close&&k<4.5)layer(up(k,3.55,4)*(1-up(k,4,4.36)),()=>{
         label('Will covering half the slit light up this spot?',800,472,49,ink,'center',600);
         line(800,Y-H*.59,800,Y+H*.59,gold,3,[5,7]);arrow(992,Y,829,Y,gold,4,21);
       });
    });
  });
  layer(shadow*(1-leave),()=>{
    const p=up(k,6.55,7)*(1-top);
    layer(p,()=>{
      rect(799.125,y+h/2+18,1.75,Y-y-h/2-32,pink);
      line(802,390,857,390,pink,2);
      label('Straight rays',875,390,35,pink,'left',600);label('0.10 mm footprint',875,438,33,ink,'left');
      label('Gap and screen on the same horizontal scale',800,82,32,muted);
    });
    for(let j=0;j<4;j++){const Y2=Y+54+36*j;line(543,Y2,1057,Y2,teal,2.7)}
    arrow(800,795,800,625,teal,3,19);label('500 nm',1098,717,31,teal,'left');
    layer(top,()=>{
      line(800,Y,800,y,muted,2.5,[6,9]);line(800,Y,X,y+18,gold,4);
      line(800,y, X-20,y,ink,2,[6,5]);
      arc(800,Y,134,-pi/2,-pi/2+Math.atan2(X-800,Y-y),gold,3);
      label('θ',837,Y-173,40,gold);
      arrow(409,Y,409,y,ink,2.5,15,true);label('2 m',373,(Y+y)/2,38,ink,'right');
      bracket(800,X,93,gold);label('10.0 mm',(X+800)/2,55,32,gold);
      label('Angle magnified',1120,336,32,muted,'left');
      eq('x = L\\tan\\theta',1250,425,41);
    });
  });
  if(close)layer(1,()=>{
    label('Less power through the slit.',800,446,49,ink,'center',600);
    label('More light at this detector.',800,507,49,gold,'center',600);
  });
 }

 // The same two strips, seen looking down on the opening. The angle is
 // intentionally exaggerated. A-to-C is exactly the projection of A-to-B
 // onto the indicated direction in the diagram.
 function pairBench(drawSlit=true){
  const enter=rise(8,9),exit=rise(16,17),lean=rise(9,10),compute=rise(10.57,10.99),showHands=rise(11,12);
  const mark=rise(10.13,10.66);
  const cx=lerp(800,420,enter),y=lerp(601,588,enter),left=cx-260,right=cx+260,
        x1=left+s.pair*5.2,x2=x1+260,ang=rad(27)*lean,si=Math.sin(ang),co=Math.cos(ang);
  const ux=si,uy=-co,X=x1+260*si*si,Y=y-260*si*co;
  const all=rise(13,14)*fall(14,15);
  if(t<9)opening(8,100,false,up(t,8,8.38));
  layer(rise(8,8.30)*(1-exit),()=>{
    if(drawSlit)jaws(left,right,y,lerp(110,45,enter),lerp(1490,796,enter),25,0);
    layer((1-up(enter,.05,.36))*(1-exit),()=>{
      for(let i=0;i<3;i++)line(left+5,y+80+i*31,right-5,y+80+i*31,'#568078',2);
      arrow(cx,y+195,cx,y+51,teal,2.7,17);
    });
  });
  layer(rise(8.19,8.84)*(1-up(exit,.02,.62)),()=>{
   layer(1-up(all,.12,.47),()=>{
    for(const [x,col] of [[x1,teal],[x2,pink]]){
      const d=(y-132)/co;
      arrow(x,y,x+d*ux,y+d*uy,col,4,20);dot(x,y,10,col);
    }
    bracket(x1,x2,y+37,ink);

    rect(x1+90,y+54,80,37,bg);label('a/2',x1+130,y+73,34,ink,'center',600);
    layer(lean,()=>{
      line(x1,y-32,x1,139,muted,2,[6,7]);arc(x1,y,197,-pi/2,-pi/2+ang,gold,3);
      label('θ',x1+56,y-240,37,gold);line(X,Y,x2,y,ink,3,[7,6]);
      layer(mark,()=>{
        line(x1,y,lerp(x1,X,mark),lerp(y,Y,mark),gold,8);
        layer(rise(10.38,10.83),()=>label('Δℓ',x1-41,y-59,36,gold,'right',600));
      });
      const d=19;path([[X+d*si,Y-d*co],[X+d*si+d*co,Y-d*co+d*si],[X+d*co,Y+d*si]],ink,2.5);
      arc(x2,y,92,pi,pi+ang,gold,3);label('θ',x2-126,y-29,34,gold);
      label('Angle magnified',cx,66,30,muted);
      ring(x2+((y-132)/co)*ux,132,11);
    });
   });
   // Replace one highlighted pair by six representatives. Preserve the
   // half-width separation while each marker spreads along its own half.
   layer(up(all,.04,.32)*(1-up(all,.7,.98)),()=>{
     const u=up(all,.12,.84);
     for(let i=0;i<6;i++){
       const A=lerp(x1,left+(i+.5)*260/6,u),B=A+260,h=y-(y-475+57*i)*u;
       path([[A,y],[A,h],[B,h],[B,y]],muted,2.6,[7,5]);
       dot(A,y,9,teal);dot(B,y,9,pink);
     }
   });
   layer(up(all,.48,.94),()=>{
    for(let i=0;i<6;i++){
      let A=left+(i+.5)*260/6,B=A+260;
      let hy=475-57*i;
      path([[A,y],[A,hy],[B,hy],[B,y]],'#858883',2,[5,7]);
      dot(A,y,10,teal);dot(B,y,10,pink);
      dot((A+B)/2,hy,5,gold);
    }
    bracket(left,right,621);label('a',cx+26,644,32,ink);
   });
  });
  trace.pair={x1,x2,sep:x2-x1,goldLength:mark*Math.hypot(X-x1,Y-y),physicalDelay:lean*.5,mark};
  const rx=1190;
  layer(hold(9),()=>{
    label('Straight ahead',rx,186,44,ink,'center',600);
    arrow(1010,350,1350,350,teal,9,33);arrow(1010,452,1350,452,pink,9,33);
    label('Same phase',rx,579,37,muted);
  });
  layer(hold(10),()=>{
    label('Parallel guides point toward',rx,190,34,muted);
    label('the same distant detector.',rx,231,34,muted);
    const refX=(X+x2)/2,refY=(Y+y)/2;
    line(x1+205,y-136,refX+6,refY-10,muted,1.7);
    label('Same distance left',x1+213,y-156,28,ink);
    label('Which path',rx,337,63,ink,'center',600);
    label('is longer?',rx,412,63,ink,'center',600);
  });
  layer(compute*fall(13,13.40),()=>{
   const cy=410-showHands*194;
   eq('\\color{#ffd54a}{\\Delta\\ell}\\color{#f2f0e9}{=\\frac{a}{2}\\sin\\theta}',rx,cy,52);
   layer(showHands,()=>{
     eq('\\Delta\\ell = \\frac{\\lambda}{2}',rx,366,46,gold);
     const angle=TAU*(s.pair/100-.25);
     function phaseHand(x,phi,c){
       dot(x,564,98,rule,2.5);dot(x,564,5,c);
       arrow(x,564,x+85*Math.cos(phi),564-85*Math.sin(phi),c,7,24)
     }
     phaseHand(1047,angle,teal);phaseHand(1334,angle+pi,pink);
   });
  });
  layer(hold(14),()=>{
    for(let i=0;i<6;i++){
      const cy=166+94*i,phase=pi*((i+.5)/6-.5),dx=52*Math.cos(phase),dy=-52*Math.sin(phase);
      for(const [x,k,col] of [[1008,1,teal],[1172,-1,pink]]){
        dot(x,cy,3,col);arrow(x-k*dx/2,cy-k*dy/2,x+k*dx/2,cy+k*dy/2,col,5.8,19)
      }
      label('+',1090,cy,34,muted);label('=',1261,cy,34,muted);label('0',1356,cy,39,gold,'center',600)
    }
  });
  layer(hold(15),()=>{
    eq('\\frac{a}{2}\\sin\\theta_1=\\frac{\\lambda}{2}',rx,292,52);
    eq('a\\sin\\theta_1=\\lambda',rx,490,53,gold);
  });
  layer(hold(16),()=>{
    label('First dark direction',rx,163,44,ink,'center',600);
    eq('\\sin\\theta_1=\\frac{\\lambda}{a}',rx,317,51,gold);
    eq('\\frac{0.5\\,\\mu\\mathrm m}{100\\,\\mu\\mathrm m}=0.005',rx,480,41);
    eq('\\theta_1\\approx 0.286^\\circ',rx,628,43,teal);
  });
 }
 function endpointTest(v,gap){
   const x0=160,x1=x0+5.2*gap,y=588,rx=1170,sy=212,scale=.48;
   const readFull=up(v,12.15,12.82)*(1-up(v,13.03,13.33));
   const readHalf=up(v,14.15,14.82)*(1-up(v,15.34,15.53));
   const uncover=clamp(readFull+readHalf),dark=1-uncover;
   const value=O.fixed(O.x0,gap),fixed=rx+scale*17.5*O.x0;
   const firstQuestion=up(v,11.45,11.96)*(1-up(v,12.04,12.27));
   const secondQuestion=up(v,13.57,14)*(1-up(v,14.04,14.27));
   const question=firstQuestion+secondQuestion;
   const outgoing=up(v,15.42,15.97),arrive=up(v,11,12);
   const loX=lerp(290,x0,arrive),hiX=lerp(550,x1,arrive);
   label('Phase at just the two edges',420,116,37,ink,'center',600);
   label('Angle magnified',420,178,30,muted);
   const angle=rad(27),L=262,dx=L*Math.sin(angle),dy=L*Math.cos(angle);
   const left=lerp(loX,290,outgoing),right=lerp(hiX,550,outgoing),extend=TAU*(right-left)/520;
   for(const [x,col] of [[left,teal],[right,pink]]){
     arrow(x,y,x+dx,y-dy,col,4,20);dot(x,y,9.5,col);
     line(x,y+17,x,y+61,col,2.2,[4,6]);
   }
   bracket(left,right,y+84,ink);
   label(Math.round(gap)+' µm',(left+right)/2,y+141,42,ink,'center',600);
   const xray=right-left,xg=left+xray*Math.sin(angle)**2,yg=y-xray*Math.sin(angle)*Math.cos(angle);
   line(xg,yg,right,y,muted,2,[6,7]);
   const hint=1-up(v,15.24,15.61);
   layer(hint,()=>{
     label('Same wall detector',rx,62,37,ink,'center',600);
     bracket(rx,fixed,126,gold);label('10.0 mm',(rx+fixed)/2,100,31,gold);
     line(rx,137,rx,168,muted,1.5,[4,5]);
     line(fixed,137,fixed,166,gold,1.5,[4,5]);
     // The panel is masked on the vote, not showing a dark measurement.
     // Start with a neutral cover, then uncover the very same detector.
     rect(rx-330,sy-45,660,90,'#393f3d');
     rect(rx-308,sy-29,616,58,'#252b29');
     layer(dark,()=>{
       for(let i=-297;i<296;i+=15)line(rx+i,sy-24,rx+i+9,sy+24,'#35433d55',1.7);
       label('Covered',rx-256,sy,30,muted,'left');
     });
     layer(uncover,()=>plate(rx,sy,scale,0,116,gap,.18,0));
     ring(fixed,sy,11);
     line(fixed,sy+14,fixed,sy+40,gold,2,[4,4]);
   });
   for(const [x,theta,c] of [[1047,0,teal],[1334,extend,pink]]){
     const yy=564,rr=98;
     dot(x,yy,rr,rule,2.5);dot(x,yy,5,c);
     arrow(x,yy,x+(rr-13)*Math.cos(theta),yy-(rr-13)*Math.sin(theta),c,7,24);
   }
   label('Edge phase samples, not the sum',1190,715,35,muted);
   layer(firstQuestion,()=>{
     label('If only the edges contributed,',1190,318,40,ink,'center',600);
     label('dark or bright?',1190,374,47,ink,'center',600);
     label('Earlier: this spot was dark.',1190,430,36,muted);
   });
   layer(secondQuestion,()=>{
     label('If only the edges contributed,',1190,346,40,ink,'center',600);
     label('would the two contributions cancel?',1190,407,38,ink,'center',600);
   });
   layer(up(uncover,.58,1),()=>{
     label((value*100).toFixed(2)+'%',1190,345,68,gold,'center',600);
     label('of the original peak',1190,416,35,muted);
   });
   layer(up(v,12.70,13)*(1-up(v,13.14,13.51)),()=>label('The edge-only prediction fails.',800,809,45,gold,'center',600));
   layer(up(v,14.65,15)*(1-up(v,15.18,15.55)),()=>label('What did we leave out?',800,809,45,gold,'center',600));
   trace.endpoints={left,right,gap,angle:extend,agreement:Math.cos(extend),offset:O.x0,x:fixed,y:sy,reveal:uncover,value:value*uncover,question,phasesOnly:true};
 }
 // The phasor path integrates over the ORIGINAL width. Its bounds are
 // centered using the entire opening even while half the circle vanishes.
 function phasors(){
  const f=a/100, Q=t<17?0:q, sx=436,sy=363;
  const row=rise(16.22,17),settled=rise(16.50,17);
  const L=680;
  const points=Array.from({length:101},(_,i)=>O.z(Q,i/100));
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x0=sx-L*(Math.max(...xs)+Math.min(...xs))/2;
  const y0=sy+L*(Math.max(...ys)+Math.min(...ys))/2;
  function pos(v){const [x,y]=O.z(Q,v);return [x0+L*x,y0-L*y]}
  function locus(start,end,c,b,dash=[]){path(Array.from({length:161},(_,i)=>pos(lerp(start,end,i/160))),c,b,dash)}
  const start=pos(0),end=pos(f),P=O.power(Q,f);
  const sep=Math.hypot(end[0]-start[0],end[1]-start[1]);
  trace.arc={q:Q,f,start,end,arcLength:L*f,chord:sep,power:P};
  const switchGraph=rise(25,26);
  layer(rise(16.20,16.54)*(1-up(switchGraph,.01,.23)),()=>{
    if(f<.99999)locus(f,1,'#7e6b74',3,[5,7]);
    const n=24;
    for(let j=0;j<n;j++){
      const u=j/n,v=Math.min(f,(j+1)/n);
      if(u>=f)break;
      const u0=pos(u),v0=pos(v),c=j<n/2?teal:pink;
      const xs=lerp(160+520*u,u0[0],row),ys=lerp(589,u0[1],row);
      const xe=lerp(160+520*v,v0[0],row),ye=lerp(589,v0[1],row);
      arrow(xs,ys,xe,ye,c,3.7,11.5);
    }
    // Mark both endpoints; the net displacement is deliberately offset for
    // the collinear on-axis case so it doesn't cover the original arrows.
    const shift=54*(1-up(Q,0,.38));
    layer(settled,()=>{
    if(sep>2){
      if(shift>1){
       line(...start,start[0],start[1]+shift,muted,1.7,[4,5]);
       line(...end,end[0],end[1]+shift,muted,1.7,[4,5]);
      }
      arrow(start[0],start[1]+shift,end[0],end[1]+shift,gold,5,19);
    }
    dot(...start,6,gold);ring(...end,11);
    });
    layer(hold(23,24),()=>{
     const C=[x0,y0-L/(Q*TAU)];
     line(...C,...start,muted,2.3,[6,6]);line(...C,...end,muted,2.3,[6,6]);dot(...C,5,muted);
     label('r',C[0]-24,C[1]+74,31,muted);
     const beta=pi*Q;
     const mid=[(start[0]+end[0])/2,(start[1]+end[1])/2];
     line(...C,...mid,ink,2.4,[5,5]);
     if(Q<=.5){
       arc(...C,35,pi/2-beta,pi/2,gold,3);
       label('β',C[0]+74*Math.sin(beta/2),C[1]+74*Math.cos(beta/2),31,gold,'center',600);
     }
    });
  });
  layer(settled*(1-up(switchGraph,.01,.23)),()=>{
    const bar=lerp(520,410,rise(22,23)),xl=sx-bar/2;
    line(xl,638,xl+bar/2,638,teal,14);
    if(f>.5)line(xl+bar/2,638,xl+bar*f,638,pink,14);
    if(f<.9999)line(xl+bar*f,638,xl+bar,638,'#74656b',8,[7,8]);
    label(t<22.5?Math.round(a)+' µm':'Full slit',sx,696,31,muted);
  });
  const rx=1190;
  layer(hold(17),()=>{
    label('On axis',rx,202,45,ink,'center',600);
    label('Aligned field',rx,368,36,muted);
    label('1.00',rx,465,78,gold,'center',600);
  });
  layer(hold(18),()=>{
    label('Half a turn',rx,246,52,ink,'center',600);
    label('Across the full slit',rx,317,33,muted);
    eq('a\\sin\\theta=\\frac{\\lambda}{2}',rx,487,49);
  });
  layer(hold(19),()=>{
    label('One full turn',rx,220,50,ink,'center',600);
    eq('a\\sin\\theta_1=\\lambda',rx,371,48);
    label('Net field: 0',rx,536,49,gold,'center',600);
  });
  layer(hold(20),()=>{
    label('What is the length',rx,332,51,ink,'center',600);
    label('of the gold arrow?',rx,398,51,ink,'center',600);
    label('Original circumference: 1',rx,529,34,muted);
  });
  layer(hold(21),()=>{
    eq('2\\pi r=1',rx,267,55);
    eq('\\frac{|E|}{E_{\\rm ref}}=2r=\\frac1\\pi',rx,459,46,gold);
  });
  layer(hold(22),()=>{
    eq('\\frac{I}{I_{\\rm ref}}=\\left(\\frac{1}{\\pi}\\right)^2',rx,307,53);
    label('10.13%',rx,491,88,gold,'center',600);
    label('of the original peak',rx,577,34,muted);
  });
  layer(hold(23),()=>{
    eq('q=\\frac{a\\sin\\theta}{\\lambda},\\qquad \\beta=\\pi q',rx,193,39);
    eq('\\text{arc}=2r\\beta',rx,383,43);
    eq('\\text{chord}=2r\\,|\\sin\\beta|',rx,520,43,gold);
  });
  layer(hold(24),()=>{
    eq('\\beta=\\frac{\\pi a\\sin\\theta}{\\lambda}',rx,185,43);
    eq('\\frac{I(\\theta)}{I(0)}=\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2',rx,396,46,gold);
    label('At the center, the ratio is 1.',rx,585,32,muted);
  });
  layer(rise(24.43,25),()=>{
    // Unfold the positive half of q into a millimeter coordinate, revealing
    // its left-hand counterpart on the same intensity scale. The tracked
    // sample returns to q=1 as the whole wall comes into view.
    const k=up(switchGraph,.18,.84),labels=1-up(switchGraph,0,.17);
    const x=lerp(888,111,k),X=lerp(1500,1489,k),y=lerp(593,558,k),h=lerp(356,330,k);
    const limit=O.cycles(689/18.8,100,500,2),lo=-limit*k,hi=lerp(2.25,limit,k);
    const coord=u=>lerp(u,200*u/Math.sqrt(40000-u*u),k);
    const at=u=>lerp(x,X,(coord(u)-coord(lo))/(coord(hi)-coord(lo)));
    trace.scan={x:at(Q),y:y-h*P,lo,hi,power:P};
    layer(labels,()=>{
      for(const i of [0,1,2]){line(at(i),y-4,at(i),y+8,muted,2);label(''+i,at(i),y+37,28,muted)}
      label('1',x-18,y-h,28,muted,'right');label('0',x-18,y,28,muted,'right');
      label((P*100).toFixed(2)+'%',1195,121,61,gold,'center',600);
      label('of the on-axis intensity',1195,180,31,muted);
      label('Edge-to-edge turns',1195,687,30,muted);
    });
    line(x,y,X,y,muted,2);layer(1-k,()=>line(x,y,x,y-h,muted,2));
    path(Array.from({length:801},(_,i)=>{const turn=lerp(lo,hi,i/800);return [at(turn),y-h*O.sinc(turn)**2]}),teal,4+k);
    line(at(Q),y-h*P,at(Q),y,gold,2,[5,6]);ring(at(Q),y-h*P,10);
  });
 }

 function profiles(){
   // The same horizontal profile is never rescaled between the two gaps.
   const x=111,X=1489;yScale();
   function yScale(){
    const y=558,h=330;
    const at=mm=>800+mm*18.8;
    const gain=lerp(1,(a/100)**2,rise(27,28));
    const compare=rise(26,26.7),p=O.intensity(O.x0,a)*gain;
    trace.profile={gain,p,width:O.width(a,500,2)};
    layer(hold(26,27),()=>label('Each peak set to 1',800,88,44,ink,'center',600));
    layer(hold(28),()=>label('Both curves on the original scale',800,88,44,ink,'center',600));
    line(x,y,X,y,muted,2);
    for(const m of [-30,-20,-10,0,10,20,30]){
     const base=at(m);
     line(base,y,base,y+10,muted,2);
     label(m<0?'−'+(-m):String(m),base,y+40,28,muted);
    }
    for(const v of [0,.25,.5,.75,1]){
      const py=y-h*v;
      label(v===0?'0':v===1?'1':v.toFixed(2),x-16,py,27,muted,'right');
      if(v)line(x,py,X,py,'#3c3e3b',1.4,[4,7]);
    }
    const curve=(wide,k)=>Array.from({length:801},(_,i)=>{const xx=lerp(x,X,i/800);return[xx,y-h*k*O.intensity((xx-800)/18.8,wide)]});
    layer(compare,()=>{path(curve(100,1),pink,3.5,[10,8]);label('100 µm',231,164,33,pink,'left');line(133,164,209,164,pink,4,[10,8]);});
    path(curve(a,gain),teal,5);
    line(1220,164,1296,164,teal,4);label(Math.round(a)+' µm',1316,164,33,teal,'left');
    const xx=at(O.x0),yy=y-h*p;
    line(xx,yy,xx,y,gold,2.5,[6,6]);ring(xx,yy,10);
    layer(compare,()=>{
      line(xx+11,yy-13,xx+69,yy-60,gold,2);
      label((100*p).toFixed(2)+'%',xx+80,yy-67,39,gold,'left',600);
    });
    const delta=O.width(a,500,2)/2;
    for(const mm of [-delta,delta])line(at(mm),y+58,at(mm),663,teal,2.5,[5,5]);
    bracket(at(-delta),at(delta),663,teal);
    label((2*delta).toFixed(1)+' mm',800,713,43,teal,'center',600);
    label('Wall position (mm)',800,804,30,muted);
   }
 }
 function transmission(){
   
   label('Power through the slit',800,111,54,ink,'center',600);
   const rows=[[100,pink,301],[50,teal,578]];
   for(const [gap,c,cy] of rows){
     const x=294,wid=492*gap/100;
     label(gap+' µm',243,cy,37,c,'right',600);
     rect(x,cy-82,492,164,'#232422');
     rect(x,cy-82,wid,164,c);
     for(let j=0;j<gap/5;j++)for(let m=0;m<6;m++)dot(x+12.3+j*24.6,cy-62+m*24.6,3.5,'#1d3634');
     line(x+wid,cy-88,x+wid,cy+88,ink,3);
     arrow(853,cy,972,cy,muted,2.5,16);
     rect(1035,cy-23,360,46,'#343632');
     rect(1035,cy-23,360*gap/100,46,c);
     label(gap+'%',1035,cy-73,46,c,'left',600);
   }
   label('Same incident irradiance and slit height',800,761,34,muted);
   trace.transmitted=.5;
 }
 function wall(){
   const x=116,X=x+L*228,y=394,theta=O.angle(a,w),d=O.width(a,w,L),H=34*(X-x)*Math.tan(theta);
   trace.wall={x,X,H,L,w,a,theta,width:d};
   const rx=1194;
   layer(1,()=>{
    tri([[x,y],[X,y+H],[X,y-H]],'#86d8ca11');
    line(x,y,X,y,muted,2,[5,7]);
    for(const yy of [y-H,y+H])line(x,y,X,yy,teal,3.7);
    rect(x-6,y-89,12,65,'#bdbbb5');rect(x-6,y+24,12,65,'#bdbbb5');
    dot(x,y,6,ink);
    arc(x,y,132,-Math.atan2(H,X-x),0,gold,3);label('θ₁',x+164,y-H*173/(X-x)-24,32,gold);
    line(X,133,X,646,ink,3.5);
    for(const sign of [-1,1]){dot(X,y+sign*H,6,teal);line(X+5,y+sign*H,X+38,y+sign*H,teal,2)}
    arrow(X+32,y-H,X+32,y+H,teal,3,15,true);
    label('W',X+58,y,36,teal,'left',600);
    bracket(x,X,656,muted);label(L.toFixed(1)+' m',(x+X)/2,697,31,ink);
    label('Angle magnified',421,86,30,muted);
   });
   label(Math.round(a)+' µm opening',rx,101,34,ink);
   label(Math.round(w)+' nm light',rx,149,34,ink);
   eq('\\sin\\theta_1=\\frac{\\lambda}{a}',rx,277,44);
   label(deg(theta).toFixed(3)+'°',rx,384,54,gold,'center',600);
   eq('W=2L\\tan\\theta_1',rx,517,42);
   label(d.toFixed(2)+' mm',rx,625,57,teal,'center',600);
 }
 function curvature(L=s.L){
    const x=138,y=415,h=166,frac=clamp(Math.log(L/.0025)/Math.log(800)),X=344+455*frac;
    const r=X-x,R=Math.hypot(r,h),d=r/R;
    trace.sag={fresnel:O.fresnel(100,500,L),delay:O.sagCycles(100,500,L)};
    const {fresnel:F,delay:waves}=trace.sag;
    label('On axis',446,103,42,ink,'center',600);
    rect(x-9,y-h-62,18,62,muted);rect(x-9,y+h,18,62,muted);
    line(x,y-h,x,y+h,rule,2,[6,7]);
    line(X,y-83,X,y+83,ink,3);
    line(x,y,X,y,teal,4);line(x,y-h,X,y,pink,4);
    dot(X,y,9,ink);
    const cutX=X-r*d,cutY=y-h*d;
    line(x,y-h,cutX,cutY,gold,8);
    arc(X,y,r,pi,pi+Math.atan2(h,r),muted,2.5);
    line(x+119,y-h-72,x+12,y-h-8,gold,2);
    label('Extra path',x-6,y-h-94,31,gold,'left');
    bracket(x,X,628);label(L>=1?L.toFixed(1)+' m':(L*1000).toFixed(1)+' mm',(x+X)/2,677,33);
    label('Curvature exaggerated',437,772,29,muted);
    const rx=1198;
    eq('F=\\frac{(a/2)^2}{\\lambda L}',rx,175,45);
    label(F.toFixed(4).replace(/0+$/,'').replace(/\.$/,''),rx,288,60,ink,'center',600);
    label('Extra path at the edge',rx,412,33,muted);
    label((waves>=.99?'≈ 1 wavelength':waves.toPrecision(3)+' wavelengths'),rx,490,45,gold,'center',600);
    layer(hold(33),()=>label('Far field',rx,664,46,teal,'center',600));
    layer(hold(34),()=>label('Use a near-field model.',rx,664,42,red,'center',600));
 }
 function angleLab(){
   const x=163,y=407,X=714,r=X-x,d=r*Math.tan(pi/6),e=r*.5;
   trace.angleTest={exact:2*d/r,shortcut:2*e/r};
   const k=.74;
   line(x,y,x+k*r,y,muted,2,[6,7]);
   // Choose a smaller, correctly scaled triangle to leave room for its labels.
   ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y);
   line(X,y-d-39,X,y+d+39,ink,3.7);
   for(const sign of [-1,1]){
    line(x,y,X,y+sign*d,teal,5);
    line(x,y,X,y+sign*e,pink,3.5,[9,7]);
    line(X+5,y+sign*d,X+44,y+sign*d,teal,3);
    line(X+55,y+sign*e,X+94,y+sign*e,pink,3);
   }
   arrow(X+41,y-d,X+41,y+d,teal,3,18,true);
   arrow(X+88,y-e,X+88,y+e,pink,3,18,true);
   arc(x,y,132,-pi/6,0,gold,4);label('30°',x+196,y-50,41,gold);
   ctx.restore();
   label('Geometry check',407,99,41,ink,'center',600);
   bracket(x,x+k*r,706);label('1 m',x+k*r/2,754,35);
   const rx=1150;
   eq('2L\\tan 30^\\circ',rx,166,41,teal);
   label('1.155 m',rx,254,58,teal,'center',600);
   eq('2L\\sin 30^\\circ',rx,416,41,pink);
   label('1.000 m',rx,503,58,pink,'center',600);
   eq('W\\approx 2L\\lambda/a\\quad\\text{only for small }\\theta_1',rx,676,31);
 }
 function receiver(){
   const r=rad(rot),cx=387,cy=421,sz=17.35;
   const reveal=rise(36.1,37),gain=O.radio(O.direction,rot,cm);
   trace.radio={rotation:rot,cm,gain,qLong:24*O.direction*Math.sin(r)*100/cm,qShort:6*O.direction*Math.cos(r)*100/cm};
   label('24 m × 6 m',cx,80,43,ink,'center',600);
   label('Uniform radio aperture',cx,134,30,muted);
   line(112,cy,676,cy,rule,2,[7,7]);line(cx,193,cx,684,rule,2,[7,7]);
   arrow(594,cy,704,cy,muted,3,16);label('E',730,cy,32,ink);
   label('N',cx,180,26,muted);
   ctx.save();ctx.translate(cx,cy);ctx.rotate(r);
   const B=3*sz,H=12*sz;
   rect(-B,-H,2*B,2*H,'#1a3330');
   for(let j=-11.5;j<12;j+=1)for(let i=-2.5;i<3;i+=1){
     const xx=sz*i,yy=sz*j;
     const z=TAU*(i*Math.cos(r)-j*Math.sin(r))*O.direction/(cm/100);
     dot(xx,yy,3.7,teal);
     layer(reveal,()=>{const phi=z-r;line(xx,yy,xx+8*Math.cos(phi),yy+8*Math.sin(phi),gold,1.7)});
   }
   path([[-B,-H],[B,-H],[B,H],[-B,H],[-B,-H]],teal,3.5);
   line(-B+8,-H+6,B-8,-H+6,ink,4.5);
   ctx.restore();
   label(cm.toFixed(0)+' cm wavelength',cx,692,33,ink);
   layer(1-up(reveal,0,.45),()=>{
     label('Keep the boresight on the target.',1132,166,40,ink,'center',600);
     label('Orient the aperture to null',1132,234,45,ink,'center',600);
     label('the eastern source.',1132,286,45,gold,'center',600);
     line(828,447,1460,447,rule,3);
     dot(972,447,12,teal);ring(1305,447,13);
     label('Target',972,390,32,teal,'center',600);
     label('Other source',1305,390,32,gold,'center',600);
     label('On axis',972,505,30,muted);
     label('0.501° east',1305,505,30,muted);
     eq('\\sin\\theta_{\\rm east}=0.00875',1145,628,38);
   });
   layer(up(reveal,.53,1),()=>{
     const x=820,X=1500,y=596,H=326,at=u=>lerp(x,X,u/.04);
     const mark=at(O.direction),Y=y-H*gain;
     label((gain*100).toFixed(2)+'%',1160,94,67,gold,'center',600);
     label('Eastern source response',1160,162,36,ink);
     label('relative to the on-axis response',1160,210,32,muted);
     line(x,y,X,y,muted,2);line(x,y,x,y-H,muted,2);
     for(const f of [0,.5,1]){label(String(f),x-15,y-H*f,25,muted,'right');if(f)line(x+2,y-H*f,X,y-H*f,rule,1.4,[5,8])}
     for(const u of [0,.01,.02,.03,.04]){
       line(at(u),y,at(u),y+7,muted,2);label(u?u.toFixed(2):'0',at(u),y+35,25,muted)
     }
     const profile=(rotation,length)=>Array.from({length:641},(_,i)=>[at(i*.04/640),y-H*O.radio(i*.04/640,rotation,length)]);
     layer(rise(37,38)*fall(38,38.7),()=>path(profile(0,21),pink,3,[9,8]));
     layer(rise(39.3,40),()=>path(profile(90,21),pink,3,[9,8]));
     path(profile(rot,cm),teal,4.5);
     line(mark,222,mark,y,gold,2,[6,6]);ring(mark,Y,10);
     eq('\\sin\\theta_{\\rm east}',1160,690,28,muted);
   });
 }
 // The connectors below preserve a *physical* reference, not a claim
 // that power is a height on an intensity plot or the optical and radio
 // instruments have the same scale. Labels clear before different units enter.
 function bridge(n,left,right,focus){
   const k=rise(n,n+1);
   layer(1-up(k,.04,.48),left);
   layer(up(k,.52,.96),right);
   const span=up(k,.08,.38)*(1-up(k,.62,.92));
   trace.bridge={start:n,progress:k,anchorAlpha:span};
   layer(span,()=>focus(up(k,.23,.77)));
 }
 function centeredWall(x,y,X,h){
   line(x,y,X,y,teal,3.5);dot(x,y,6,ink);dot(X,y,8,ink);
   line(X,y-h,X,y+h,ink,3.5);
 }
 if(t<=8)opening(t,a);
 else if(view>11&&view<16){
    const enter=up(view,11.04,11.75),exit=up(view,15.59,15.99);
    const alpha=(view<12?1-up(view,11.02,11.52):exit);
    if(alpha>0)layer(alpha,()=>pairBench(false));
    jaws(160,160+5.2*a,588,45,796,25,0);
    layer(enter*(1-exit),()=>endpointTest(view,a));
    trace.jaw=[160,160+5.2*a,588];
 }
 else if(t<17){pairBench();if(t>16)phasors()}
 else if(t<=25)phasors();
 else if(t<26){
   const f=rise(25,26);
   layer(1-up(f,.88,1),phasors);
   layer(up(f,.84,.94),profiles);
 }
 else if(t<=28)profiles();
 else if(t<29)bridge(28,profiles,transmission,u=>{
    // The two side legends become two equal-height illuminated apertures;
    // their areas, rather than a peak on a graph, now carry the comparison.
    for(const [x,y,color,wid] of [[133,301,pink,492],[1220,578,teal,246]]){
      const j=lerp(x,294,u),cy=lerp(164,y,u),length=lerp(76,wid,u),h=lerp(4,164,u);
      rect(j,cy-h/2,length,h,color);
      if(u>.22)layer(up(u,.22,.8),()=>{
        const m=wid===492?20:10;
        for(let i=0;i<m;i++)for(let z=0;z<6;z++)dot(j+(i+.5)*length/m,cy+h*(z-2.5)/6,3,'#1d3634');
      });
    }
 });
 else if(t===29)transmission();
 else if(t<30)bridge(29,transmission,wall,u=>{
    // Follow the full-size gap as it turns edge-on. Begin with parallel
    // illumination; mark the two first zeros only when the wall is visible.
    const x=lerp(540,116,u),y=lerp(301,394,u),wid=lerp(492,6,u),h=lerp(164,48,u);
    rect(x-wid/2,y-h/2,wid,h,pink);
    layer(up(u,.34,1),()=>{
      const X=lerp(388,572,u),H=34*O.width(100,500,2)*.114;
      centeredWall(x,y,X,254*u);
      for(const sign of [-1,1])line(x,y,X,y+sign*H*u,teal,3.5);
    });
 });
 else if(t<=32)wall();
 else if(t<33)bridge(32,wall,curvature,u=>{
    const x=lerp(116,138,u),y=lerp(394,415,u),X=lerp(572,799,u);
    centeredWall(x,y,X,lerp(253,83,u));
    line(x,y-166*u,X,y,pink,3.5);line(x,y,x,y-166*u,muted,2,[5,6]);
 });
 else if(t<=34)curvature();
 else if(t<35)bridge(34,curvature,angleLab,u=>{
    // Keep a triangle while resetting the illustrative scales. No numerical
    // readout crosses from the near-field test to the trigonometry test.
    const x=lerp(138,163,u),y=lerp(415,407,u),X=lerp(344,571,u),h=lerp(83,265,u);
    centeredWall(x,y,X,h);
    line(x,y-166*(1-u),X,y-235*u,teal,4);
    line(x,y,X,y+235*u,teal,4);
 });
 else if(t===35)angleLab();
 else if(t<36)bridge(35,angleLab,receiver,u=>{
    // Read the wall face-on as a receiving plane. It is a new instrument,
    // so the old numerical overlay is off before its dimensions appear.
    const x=lerp(571,387,u),y=lerp(407,421,u),h=lerp(265,208,u),w=lerp(2,52,u);
    rect(x-w,y-h,w*2,2*h,'#1a3330');
    path([[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h],[x-w,y-h]],teal,3.5);
    for(let j=0;j<24;j++)for(let i=0;i<6;i++)dot(x+w*(i-2.5)/3,y+h*(j-11.5)/12,3.7*u,teal);
 });
 else if(t<=40)receiver();
 else if(t<41)bridge(40,receiver,()=>opening(5,50,true),u=>{
    // Return to the same optical mask; the gold mark carries the comparison.
    // Never put either denominator over the other instrument.
    const x=lerp(820+680*O.direction/.04,800+O.x0*17.5,u);
    const y=lerp(596-326*O.radio(O.direction,90,42),192,u),half=lerp(170,640,u);
    const x0=x-lerp(0,O.x0*17.5,u);
    line(x0-half,y,x0+half,y,teal,3+5*u);
    line(x,y-lerp(224,43,u),x,y+lerp(133,43,u),gold,2,[6,6]);
    ring(x,y,lerp(10,13,u));
    if(u>.34)layer(up(u,.34,.85),()=>plate(x-u*O.x0*17.5,y,u,0,116,50,0,1));
 });
 else if(t<42){
   layer(fall(41,41.23),()=>opening(5,50,true));
   const p=rise(41.12,41.46);
   layer(rise(41,41.18)*fall(41.52,41.98),()=>{
     plate(800,lerp(192,36,p),lerp(1,.88,p),0,lerp(116,20,p),50,0,1-p);
   });
 }
 ctx.restore();return trace;
}
root.Frames={knobs,format,state,mix,smooth,render,viewOf,originalView};
if(typeof module!=='undefined')module.exports=root.Frames;
})(globalThis);
