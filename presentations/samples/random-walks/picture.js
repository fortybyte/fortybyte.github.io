/* All artwork is rendered here and in the local equation layer. Coordinates
   are in a 1440 by 810 projection. A single reversible position drives all
   motion; the scalar names keep the camera and the measurements separate. */
(function(root){
'use strict';
const M=root.Walk, A=M.witness;
const C={bg:'#111111',line:'#494946',ink:'#f2f0e9',soft:'#bdbbb5',teal:'#86d8ca',gold:'#ffd54a',red:'#ff846f',pink:'#f4a9cc',wash:'#244540',dull:'#548880',sky:'#c5efeb'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(x,y,t)=>x+(y-x)*t;
const span=(x,a,b)=>clamp((x-a)/(b-a)),ease=x=>x*x*(3-2*x);
const sign=x=>x===0?'0':x>0?'+'+x:'−'+Math.abs(x),pct=x=>(100*x).toFixed(2)+'%';
const fmt=(x,d=2)=>x.toFixed(d).replace('-','−');
const rootLabel=x=>Number.isInteger(x)?String(x):fmt(x);
const pitchLabel=half=>((2*half)/120).toFixed(3)+' mm per pixel';
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const PI=Math.PI;
let c,p,s,eq,labels,anchors,ink;
function u(i,a=0,b=1){return ease(span(p,i+a,i+b))}
function within(start,end=start){return u(start-1,.56,.94)*(1-u(end,.06,.43))}
function layer(a,fn){if(a<=.0001)return;c.save();c.globalAlpha*=a;fn();c.restore()}
function at(i,fn,j=i){layer(within(i,j),fn)}
function line(x1,y1,x2,y2,col=C.line,lw=2,dash=[]){c.beginPath();c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash);c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])}
function poly(points,col,lw=2,fill=false,dash=[]){if(!points.length)return;c.beginPath();c.setLineDash(dash);points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=col;c.fill()}else{c.lineWidth=lw;c.strokeStyle=col;c.stroke()}c.setLineDash([])}
function box(x,y,w,h,col,stroke=0){if(!w||!h)return;if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.strokeRect(x,y,w,h)}else{c.fillStyle=col;c.fillRect(x,y,w,h)}}
function dot(x,y,r,col,border,w=2){if(r<.01)return;c.beginPath();c.arc(x,y,r,0,2*PI);if(col){c.fillStyle=col;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}}
function gem(x,y,r,col=C.gold){poly([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],col,0,true);anchors.push({x,y,r,alpha:c.globalAlpha})}
function reticle(x,y,w,h,col,lw=4){
  const arm=Math.min(w*.38,h*.6,27);
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const a=x+w*sx,b=y+h*sy;poly([[a-arm*sx,b],[a,b],[a,b-arm*sy]],col,lw);
  }
}
function txt(str,x,y,size=32,col=C.ink,align='center',bold=0){
  if(ink*c.globalAlpha<.001)return;
  c.save();c.globalAlpha*=ink;
  str=String(str);
  c.font=(bold?'600 ':'400 ')+size+'px "Fira Sans", sans-serif';
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
  const w=c.measureText(str).width;
  labels.push({str,x:x-(align==='center'?w/2:align==='right'?w:0),y:y-size*.51,w,h:size*1.02,alpha:c.globalAlpha,size});
  c.fillText(str,x,y); c.restore();
}
function question(str,y=88){txt(str,720,y,45,C.ink)}
function bracket(x,x2,y,label,col=C.gold,size=35){
  line(x,y,x2,y,col,3);line(x,y-11,x,y+11,col,3);line(x2,y-11,x2,y+11,col,3);
  if(label)txt(label,(x+x2)/2,y+41,size,col,'center',1);
}
function mark(x,y,r,k){if(k===13){gem(x,y,r*1.17);return}dot(x,y,r,C.teal)}
function axis({left,right,y,xf,ticks,unit='mm',signed=true,mute=false}){
  line(left,y,right,y,'#777972',2);
  for(const v of ticks){let x=xf(v);line(x,y-5,x,y+9,'#999b95',2);txt(signed?sign(v):v,x,y+35,27,mute?C.soft:C.ink)}
  if(unit)txt(unit,right+26,y+33,26,C.soft,'left');
}
function math(key,y=612,size=41,x=720){
  if(ink*c.globalAlpha>.001)eq.push({key,x,y,size,alpha:c.globalAlpha*ink});
}
function samplePath(path,n,project) {
  const pts=range(Math.floor(n)+1,j=>project(path[j],j));
  const i=Math.floor(n);
  if(n>i&&i<path.length-1) pts.push(project(mix(path[i],path[i+1],n-i),n));
  return pts;
}
// The geometry overlaps briefly for orienting the eye. The outgoing
// measurements fully retire before the next register can write any text.
function registers(lo,hi,fn){
  if(p<=lo-1||p>=hi+1)return;
  const saved=ink;
  ink*=u(lo-1,.48,.75)*(1-u(hi,.16,.45));
  layer(u(lo-1,.46,.83)*(1-u(hi,.14,.47)),fn);
  ink=saved;
}
function lightfield(){
  const intro=u(1,.06,.965), pitch=u(4,.32,.95), end=16-12*u(4,.02,.69);
  const origin=mix(670,720,pitch),d=mix(57,116,pitch);
  const pp=(x,t,z=0)=>{
    const q=.59+.028*t;
    const tx=964+(t-8)*9+q*(x*45+z*220),ty=105+t*30+z*(90+t*5)+x*10;
    return [mix(tx,origin+d*x,intro),mix(ty,154+mix(26,77,pitch)*t,intro)];
  };
  layer(1-u(1,.13,.86),()=>{
    const g=c.createRadialGradient(1033,401,30,1033,401,660);g.addColorStop(0,'#153b38');g.addColorStop(.62,'#11201e');g.addColorStop(1,C.bg);box(197,0,1260,810,g);
    for(let j=0;j<M.cloud.length;j++){
      const z=(j/195-.5)*1.88, path=M.cloud[j],points=samplePath(path,16,(x,t)=>pp(x,t,z));
      const alpha=.1+.36*(1-Math.abs(z));
      layer(alpha,()=>{poly(points,j%9===0?'#dee9d7':j%4===0?'#4e9f9d':'#75d5c5',.85+(j%7)*.24);const [ex,ey]=points[16];dot(ex,ey,1.1+j%6*.37,'#c4edea')});
    }
    const fade=c.createLinearGradient(240,0,805,0);fade.addColorStop(0,C.bg);fade.addColorStop(.37,'rgba(17,17,17,.96)');fade.addColorStop(1,'rgba(17,17,17,0)');box(0,0,805,810,fade)
  });
  layer(1-u(1,0,.46),()=>{txt('Random',98,309,139,C.ink,'left',1);txt('Walks',98,453,139,C.ink,'left',1)});
  const prev=samplePath(A,end,(x,t)=>pp(x,t)),[px,py]=prev[prev.length-1];
  layer(u(1,.7,1)*(1-u(4,.07,.34)),()=>{
    for(let k=0;k<=16;k+=4){
      const y=pp(0,k)[1];line(245,y,1160,y,C.line,1); txt(k+' s',205,y+1,26,C.soft,'right');
    }
    for(let k=-6;k<=8;k+=2){
       const x=pp(k,0)[0];line(x,154,x,570,k===0?'#959a90':'#353836',k===0?2:1,k===0?[5,6]:[]);
       txt(sign(k),x,614,27,C.ink)
    }
    txt('mm',1220,614,26,C.soft,'left');
  });
  layer(1-intro,()=>{c.shadowBlur=32;c.shadowColor=C.gold;poly(prev,'#f4a851',8);dot(px,py,17,C.gold)});
  poly(prev,C.bg,10);poly(prev,C.gold,5);
  layer(intro,()=>{for(let k=0;k<prev.length-1;k++){let [x,y]=prev[k];dot(x,y,4.8,C.bg,C.gold,2)}});
  at(2,()=>question('How far did the light go?',77));
  at(2,()=>txt('A fresh fair coin sends it 1 mm left or right each second.',720,687,32,C.soft));
  const n=16*u(2,.45,.97);
  layer(u(2,.43,.53)*(1-u(3,.1,.45)),()=>{
    const drawn=samplePath(A,n,(x,t)=>pp(x,t));
    poly(prev,'#545d58',6);poly(drawn,C.teal,6);let [x,y]=drawn[drawn.length-1];
    dot(x,y,8.5,C.ink,C.bg,3);
    for(let k=0;k<16;k++){
      box(290+k*54,677,46,20,C.line);
      box(290+k*54,677,46*clamp(n-k),20,C.teal);
    }
    txt('Travel',675,75,40,C.ink,'right');
    txt(Math.floor(n)+' mm',716,75,45,C.teal,'left',1)
  });
  at(4,()=>{txt('Where did it finish?',720,76,45);bracket(origin,px,661,'+6 mm',C.gold,34)});
  layer(u(4,.65,.99),()=>{
    line(720,154,720,511,'#888e82',2,[5,7]);
    for(let i=0;i<=4;i++){let y=154+i*77;line(230,y,1205,y,C.line,1);txt(i+' s',193,y,24,C.soft,'right')}
    axis({left:205,right:1236,y:513,xf:x=>720+116*x,ticks:[-4,-3,-2,-1,0,1,2,3,4]});
  });
  gem(px,py,mix(15,11,intro));
}
function shuffle(){
  const expand=u(5,.07,.95),stack=u(6,.04,.94),rescale=u(8,.73,.995),sq=u(10,.1,.94);
  const xf=x=>720+116*x, ax=513;
  const clockY=k=>154+k*mix(77,53.5,expand);
  const arrivals=u(5,.19,.86)*(1-u(6,.07,.75));
  layer(arrivals,()=>{
    box(205,385,1031,117,'#17201e');
    line(205,385,1236,385,'#536761',2);
    for(let x of [-4,-2,0,2,4])line(xf(x),clockY(4),xf(x),ax,'#4d6560',2,[5,6]);
    at(6,()=>txt('Arrivals',190,441,25,C.soft,'right'));
  });
  layer(1-stack,()=>{
    line(720,154,720,clockY(4),'#888e82',2,[5,7]);
    for(let i=0;i<=4;i++){let y=clockY(i);line(230,y,1205,y,C.line,1);txt(i+' s',193,y,24,C.soft,'right')}
  });
  layer(1-u(8,.04,.38),()=>{axis({left:205,right:1236,y:ax,xf,ticks:[-4,-3,-2,-1,0,1,2,3,4]})});
  for(const body of M.four.filter(t=>t.i!==13).concat(M.four[13])){
    const {i,path,x,rank}=body;
    // True integer locations at all sampled ticks. Overlapping histories
    // share connectors; a separate endpoint band keeps them countable.
    const sp=samplePath(path,4,(a,j)=>[xf(a),clockY(j)]);
    const alpha=i===13?1:u(5,.08,.66);
    layer((1-u(6,.04,.62))*alpha,()=>{
      if(i===13)poly(sp,C.bg,9);
      poly(sp,i===13?C.gold:C.dull,i===13?5:2.2);
      if(i===13)for(let j=0;j<4;j++)dot(...sp[j],4.8,C.bg,C.gold,2);
    });
    const fold=x===-2?u(8,.06,.56):x===-4?u(8,.22,.76):0;
    const signed=xf(x);
    const anchored=mix(signed,xf(Math.abs(x)),fold);
    const dx=mix(anchored,mix(277+Math.abs(x)*218,277+x*x*54.5,sq),rescale);
    const targetRank=x<0?rank+(x===-2?4:1):rank;
    const collect=mix(462,493-rank*17,u(5,.21,.95));
    let dy=mix(collect,ax-25-rank*37,stack)-fold*(targetRank-rank)*37;
    if(x<0)dy-=(x===-2?183:335)*Math.sin(PI*fold)**.65;
    const r=mix(11,mix(6.7,14,stack),expand);
    layer(alpha,()=>{if(i===13)gem(dx,dy,r*1.24);else dot(dx,dy,r,x<0?C.bg:C.teal,C.teal,2.4+stack*.6)});
  }
  layer(u(8,.90,.992)*(1-u(10,.05,.33)),()=>axis({left:215,right:1233,y:ax,xf:t=>277+218*t,ticks:[0,1,2,3,4],signed:false}));
  layer(u(10,.64,.98),()=>axis({left:215,right:1233,y:ax,xf:t=>277+54.5*t,ticks:[0,4,8,12,16],unit:'mm²',signed:false}));
  at(5,()=>{question('Where could four steps end?',71);txt('How many routes reach each position?',720,657,35,C.soft)});
  at(6,()=>{question('Which endpoint gets the most routes?',75);txt('16 equally likely routes',720,652,35,C.soft)});
  at(7,()=>{question('Every dot is one route');for(const x of M.exact(4).rows)txt(x.ways.toString(),xf(x.x),ax-38-Number(x.ways)*37,36,C.ink,'center',1);txt('How often does it return to zero?',720,656,35,C.soft)});
  at(8,()=>{
    question('Mean signed position');
    for(const v of [2,4]){let h=v===2?230:176;line(xf(-v),h,xf(v),h,C.pink,2);dot(xf(-v),h,5,C.bg,C.pink,2);dot(xf(v),h,5,C.pink)}
    line(720,143,720,253,C.pink,3);poly([[710,242],[720,253],[730,242]],C.pink,3);math('signed',656,43);
  });
  at(9,()=>{question('How far from zero?');txt('Each hollow dot came from the left.',720,650,34,C.soft)});
  at(10,()=>{question('Mean absolute displacement');math('absolute',654,40)});
  at(11,()=>{question('Mean squared displacement');math('squared',654,40)});
  at(12,()=>{question('Root-mean-square displacement');math('fourRms',654,47)});
}
function measures(){
  const x=v=>584+165*v;
  question('The same sixteen routes',94);
  const rows=[['Mean signed position',0,C.ink],['Mean absolute displacement',1.5,C.ink],['RMS displacement',2,C.gold],['Travel on every route',4,C.teal]];
  for(let [i,[name,val,col]] of rows.entries()){
    const y=241+i*118;
    txt(name,540,y,32,C.ink,'right');line(x(0),y,x(4),y,C.line,1.5);
    const end=x(val*u(12,.35+i*.07,.95));
    if(val!==0)line(x(0),y,end,y,col,8);
    if(i===2)gem(end,y,10);else dot(end,y,8,col);
    layer(u(12,.82,.99),()=>txt(val+' mm',end+25,y,30,col,'left',1));
  }
  line(x(0),196,x(0),640,C.soft,1);
  txt('0',x(0),681,26,C.soft)
}
function comic(){
  const x=v=>720+139*v, y=498;
  at(14,()=>question('Three steps. Will a photo at zero see the light?'));
  at(15,()=>question('The mean is zero. Nothing lands there.'));
  layer(1-u(14,.08,.43),()=>{txt('Three independent coin flips',720,232,31,C.soft);txt('Mean position: 0 mm',720,657,34,C.ink)});
  axis({left:210,right:1228,y,xf:x,ticks:[-3,-2,-1,0,1,2,3]});
  const reveal=u(14,.08,.92);
  reticle(x(0),421,48,52,reveal>.7?C.red:C.gold,5);
  layer(reveal,()=>{
    for(let b of M.three){
      let ex=x(b.x),ey=y-39-b.rank*53;
      dot(mix(x(0),ex,reveal),mix(198,ey,reveal),18,C.teal);
    }
  });
  at(15,()=>txt('0 of 8 routes',720,659,44,C.red,'center',1));
}
function finite(){
  const n=p<16.04?8:p<17?Math.round(mix(8,M.live('size',s),u(16,.16,.9))):M.live('size',s);
  const res=M.batch(s.batch,n),xf=x=>720+x*32,y=509, wt=u(16,.08,.95);
  const bars=()=>axis({left:175,right:1265,y,xf,ticks:[-16,-12,-8,-4,0,4,8,12,16]});
  bars();line(720,160,720,508,'#676a61',2,[4,7]);
  layer(1-u(16,.06,.6),()=>{
    let z=Array(17).fill(0);
    for(const path of res.rows.slice(0,8)){
      const i=(path[16]+16)/2,r=z[i]++;
      const xs=xf(path[16]),endY=470-28*r;
      poly(path.map((a,j)=>[xf(a),171+j*(endY-171)/16]),C.dull,2.2);
      dot(xs,endY,10,C.teal,C.bg,2)
    }
  });
  layer(wt,()=>{
    for(const [i,count] of res.counts.entries()){if(!count)continue;box(xf((i-8)*2)-20,y,40,-count*611/n,C.teal)}
    for(let r of [0,25,50]){let h=y-r*6.11;txt(r+'%',144,h,23,C.soft,'right');line(166,h,1260,h,'#45514a',1,[5,6])}
  });
  at(16,()=>{question('Eight simulated trips of 16 steps');txt('Mean position',679,615,33,C.soft,'right');txt(fmt(res.mean)+' mm',712,615,40,C.gold,'left',1)});
  at(17,()=>{question('How stable is the RMS estimate?');txt('RMS for '+n+' trips',676,616,33,C.soft,'right');txt(fmt(res.rms)+' mm',711,616,40,C.gold,'left',1)});
}
function numericFork(){
  const x=M.live('x',s),start=p<20?3:Math.round(mix(3,x,u(20,.04,.98)));
  const f=M.fork(start),cols=[346,720,1094],vals=[f.left,start,f.right];
  const ar=u(18,.08,.95);
  const unit=38,base=480,old=Math.abs(start),inkDelta=u(18,.49,.93);
  const cube=(x0,z,col,compare)=>{
    const side=Math.abs(z), len=side*unit, left=x0-old*unit/2;
    box(left,base-len,len,len,col+'28');
    for(let j=1;j<side;j++){
      line(left,base-j*unit,left+len,base-j*unit,col+'88',1.5);
      line(left+j*unit,base-len,left+j*unit,base,col+'88',1.5);
    }
    if(len)box(left,base-len,len,len,col,3);
    else dot(left,base,6,col);
    if(!compare)return;
    const bigger=Math.max(side,old),smaller=Math.min(side,old);
    const change=side>old?C.gold:C.red;
    layer(inkDelta,()=>{
      for(let y=0;y<bigger;y++)for(let x=0;x<bigger;x++){
        if(x<smaller&&y<smaller)continue;
        const cx=left+x*unit,cy=base-(y+1)*unit;
        box(cx+1,cy+1,unit-2,unit-2,change+'29');
        box(cx+1,cy+1,unit-2,unit-2,change,1.8);
        if(side<old){
          line(cx+5,cy+19,cx+19,cy+5,change,1.5);
          line(cx+5,cy+34,cx+34,cy+5,change,1.5);
          line(cx+19,cy+34,cx+34,cy+19,change,1.5);
        }else{
          line(cx+13,cy+19,cx+25,cy+19,change,2);
          line(cx+19,cy+13,cx+19,cy+25,change,2);
        }
      }
    });
  };
  at(18,()=>{question('What is the expected square after one step?');txt('A fresh fair coin chooses the next step.',720,644,35,C.soft)});
  at(19,()=>question('Which square changes more?'));
  at(20,()=>question('Two equally likely outcomes'));
  at(21,()=>question('Does the increase depend on where we start?'));
  const y=187;
  for(let j=0;j<3;j++){
    const col=j===1?C.pink:C.teal, v=vals[j],cx=cols[j];
    if(j!==1){const d=1-j;line(720-d*94,y,cx+d*95,y,C.soft,2);txt((d===1?'−':'+')+'1 mm',(720+cx)/2,y-26,25,C.soft)}
    txt((Math.abs(v-Math.round(v))<.001?sign(Math.round(v)):v.toFixed(1))+' mm',cx,y,35,col,'center',1);
    layer(j===1?1:ar,()=>{
      cube(cx,v,col,j!==1);
      const q=v*v;txt(q+' mm²',cx,530,31,col);
      if(j!==1)layer(u(19,.27,.89),()=>{
        const delta=q-f.old;
        txt(sign(delta)+' mm²',cx,576,30,delta>0?C.gold:C.red,'center',1);
      });
    })
  }
  at(20,()=>math('ten',661,40));
  at(21,()=>{txt('Next mean square: '+f.ms+' mm²',653,611,32,C.ink,'right');txt('Gain: 1 mm²',784,611,33,C.gold,'left',1)});
}
function symbolic(){

  const y=181;
  for(let j=0;j<3;j++){
    const dx=374*(j-1),xx=720+dx,col=j===1?C.pink:C.teal;
    if(j!==1){let d=1-j;line(720-d*86,y,xx+d*91,y,C.soft,2);txt(j===0?'−a':'+a',(720+xx)/2,y-30,31,C.soft)}
    dot(xx,y,8,col); math(['left','origin','right'][j],y+58,42,xx);
  }
  at(22,()=>{question('Keep the current position fixed',70);math('sumSquares',476,51);txt('The next step is equally likely to go either way.',720,661,31,C.soft)});
  at(23,()=>{question('Which terms cancel?',70);math('expand',464,50)});
  at(24,()=>{question('Averaging removes both cross terms',70);math('cancel',445,53);math('leftOver',617,54)});
}
function average(){
  at(25,()=>{question('The same increase at every position',78);math('increase',629,45)});
  at(26,()=>{question('Start at zero and count the steps',78);math('law',631,49)});
  at(27,()=>{question('How far after a time interval?',80);math('rmsLaw',342,58);math('clock',540,48);txt('One step every Δt seconds, read at whole ticks',720,680,31,C.soft)});
  const phase=u(25,.39,.93);
  layer(1-u(26,.1,.59),()=>{
    const positions=[-3,-1,1,3];
    for(let i=0;i<4;i++){
      const x=positions[i],cx=270+i*300;
      const h0=x*x*22,h=22;
      const top=482-h0;
      layer(1-u(25,.05,.39),()=>{
        txt(sign(x)+' mm',cx,527,29,C.soft);
        box(cx-57,top,114,h0,C.pink+'cf');box(cx-57,top-h,114,h,C.gold);
        txt('+1 mm²',cx,top-h-31,28,C.gold,'center',1)
      })
    }
    layer(phase,()=>{
      for(let j=0;j<6;j++){
        let x=278+156*j;
        line(x-12,486,x+129,486,C.line,2);
        for(let i=0;i<j;i++)box(x,480-(i+1)*55,116,50,i===j-1?C.gold:C.teal);
        txt(j+'',x+58,523,28,C.ink);
      }
      txt('Steps',1275,522,27,C.soft);
      math('oneSquare',178,39,480)
    })
  });
}
function growth(){
  const n=M.live('time',s);
  const hide=u(28,.06,.92),zoom=u(29,.08,.88);
  const base=524,xf=t=>232+15.1*t;
  const yf=y=>base-y*mix(28,16,zoom);
  const max=16+48*hide;
  line(xf(0),base,xf(64)+60,base,'#7e827d',2);line(xf(0),155,xf(0),base,'#7e827d',2);
  for(let i of [0,16,32,48,64]){
    line(xf(i),base,xf(i),base+8,C.ink,2);
    txt(i+' s',xf(i),base+37,26,C.ink)
  }
  for(let y of [0,4,8,12,16,20]){
    layer(y<=12?1:u(29,y===16?.4:.72,y===16?.56:.88),()=>{
      line(xf(0),yf(y),xf(64)+2,yf(y),C.line,1,[3,8]);
      txt(y+' mm',200,yf(y),25,C.soft,'right')
    });
  }
  poly(samplePath(range(65,i=>Math.sqrt(i)),max,(y,t)=>[xf(t),yf(y)]),C.teal,5,false,p>29?[11,10]:[]);
  dot(xf(16),yf(4),8,C.teal);
  layer(1-u(29,.05,.35),()=>{
    txt('4 mm',xf(16)+2,yf(4)-43,30,C.teal,'center',1);
    line(xf(16),yf(4)+12,xf(16),base,C.teal,2,[3,5]);
    if(hide>0)dot(xf(max),yf(Math.sqrt(max)),9,C.teal);
    line(xf(64),164,xf(64),base,C.soft,1.5,[5,8]);
  });
  at(28,()=>{question('After 64 seconds, what is the RMS?');txt('Fresh fair coin every second, 1 mm per step',720,658,32,C.soft)});
  at(29,()=>{question('Four times the wait doubles the RMS');txt('8 mm',xf(64)-77,yf(8)-42,33,C.gold,'center',1);line(xf(64),yf(8),xf(64),base,C.gold,2,[5,8]);gem(xf(64),yf(8),10);txt('Total travel rises from 16 mm to 64 mm.',720,658,32,C.soft)});
  layer(u(29,.25,.99),()=>{
    const k=Math.min(n,Math.max(0,n*u(29,.28,.94)));
    const path=samplePath(A.map(Math.abs),k,(d,t)=>[xf(t),yf(d)]);
    const [a,b]=path[path.length-1];
    poly(path,C.gold,3.6);gem(a,b,10);
    dot(a,yf(Math.sqrt(k)),7,C.teal);
  });
  at(30,()=>{txt('Selected trip: '+Math.abs(A[n])+' mm',650,85,37,C.gold,'right',1);txt('RMS: '+Math.sqrt(n)+' mm',797,85,37,C.teal,'left',1);txt('Distance from zero',720,617,29,C.soft)});
}
function memory(){
  const freshX=416,copyX=1024;
  at(31,()=>question('What if each coin decides two moves?',77));
  at(32,()=>question('The copied coin removes both return trips',77));
  at(33,()=>question('Which independent jumps are left?',77));
  const collapse=u(32,.05,.93);
  for(const [j,x] of [freshX,copyX].entries()){
    const co=j?C.pink:C.teal;
    txt(j?'Copy the first flip':'Flip again',x,163,33,co,'center',1);
    const to=(i,t)=>[x+99*i,242+113*t];
    dot(x,242,9,C.ink);
    for(const d of [-1,1]){
      line(x,242,...to(d,1),co,4);dot(...to(d,1),7,co);
      layer(j?u(31,.03,.93):1,()=>{
        line(...to(d,1),...to(2*d,2),co,4);dot(...to(2*d,2),10,co);
        if(j===0){line(...to(d,1),...to(0,2),co,3);dot(x+16*d,468,9,co)}
      });
      if(j)at(31,()=>txt('?',x+99*d,459,50,C.ink));
    }
    for(let k of [-2,0,2])txt(sign(k),x+99*k,516,26,C.soft);
    txt('mm',x+249,516,23,C.soft);
    if(j===1)layer(collapse,()=>{for(let d of [-1,1]){
      const a=to(d,1);dot(...a,9,C.gold);line(x,242,...to(d*2,2),C.gold,5);
    }});
    at(32,()=>math(j?'pair':'fresh',628,40,x))
  }
  at(31,()=>txt('Each step is still 1 mm. Both directions are equally likely.',720,644,32,C.soft));
  at(33,()=>{math('pairN',623,40);txt('16 seconds, 8 fresh flips',720,712,29,C.soft)});
}
function memoryLab(){
  const b=M.live('pair',s),dist=M.exact(16,b);
  question('How long does one coin control the light?',76);
  const x=v=>720+32*v,y=489;
  for(let i=0;i<16;i++){
    const start=240+i*60;
    const col=Math.floor(i/b)%2?C.teal:C.pink;
    box(start,155,53,8,col);
    if(i%b===0)line(start,144,start,174,col,3);
    if(i%b===b-1)line(start+53,144,start+53,174,col,3);
  }
  txt((16/b)+' independent '+(b===16?'flip':'flips'),720,208,27,C.soft);
  for(let row of dist.rows){
    const ex=x(row.x);box(ex-19,y,38,-row.p*435,C.teal)
  }
  axis({left:175,right:1265,y,xf:x,ticks:[-16,-12,-8,-4,0,4,8,12,16]});
  for(const f of [.25,.50]){txt(f*100+'%',147,y-435*f,22,C.soft,'right');line(176,y-435*f,1260,y-435*f,C.line,1,[5,8])}
  txt('After 16 s',535,606,31,C.ink,'right');
  txt('RMS: '+rootLabel(dist.rms)+' mm',812,606,37,C.gold,'center',1)
}
function probabilityAxis(y,scale,high=20,right=1256){
  for(let k of [high/2,high]){
    const z=y-scale*k/100;
    txt(k+'%',145,z,25,C.soft,'right');
    line(166,z,right,z,'#45514a',1,[4,7])
  }
}
function counts(){
  const morph=u(35,.43,.64),xf=x=>720+x*mix(116,31,morph),y=473;
  at(35,()=>question('How many right moves put the light here?'));
  at(36,()=>question('What is the chance of landing at +6 mm?'));
  layer(1-u(35,.02,.42),()=>{
    for(const b of M.four)mark(xf(b.x),y-26-b.rank*36,14,b.i);
    for(let r=0;r<=4;r++)txt(r,xf(2*r-4),174,32,r===3?C.gold:C.ink,'center',1);
    txt('Right moves',131,174,26,C.soft);
    axis({left:205,right:1236,y,xf,ticks:[-4,-2,0,2,4]});
  });
  const hi=mix(xf(2),xf(6),morph);
  line(hi,208,hi,446,C.gold,2,[4,8]);
  at(35,()=>math('position',623,46));
  layer(u(35,.64,.97),()=>{
    probabilityAxis(y,1290,20,865);
    const d=M.exact(16);for(let r of d.rows){
      const a=xf(r.x),h=r.p*1290;
      box(a-21,y,42,-h,r.x===6?C.gold:C.teal);
    }
    axis({left:187,right:1258,y,xf,ticks:[-16,-12,-8,-4,0,4,6,8,12,16]});
    txt('11 right moves',hi+41,205,29,C.gold,'left');
    txt('4,368 routes',hi+41,249,28,C.soft,'left');
    line(hi,228,hi+27,228,C.gold,2)
  });
  at(36,()=>math('binom',630,41));
}
function histogram(n,w,options={}){
  const d=M.exact(n),f=n===16?31:19,xf=x=>720+f*x,y=478;
  const scale=n===16?1360:2650, max=n===16?16:24;
  const ticks=n===16?[-16,-12,-8,-4,0,4,8,12,16]:[-24,-16,-8,0,8,16,24];
  let tails=[0,0];
  if(w!=null){
    const x1=xf(-w),x2=xf(w);
    box(x1,165,x2-x1,y-165,'#23271f');
    for(let a of [x1,x2])line(a,173,a,y+6,C.gold,2,[7,6]);
    reticle(720,323,w*f,157,C.gold,4);
  }
  probabilityAxis(y,scale,n===16?20:10);
  for(let r of d.rows){
    if(Math.abs(r.x)>max){tails[+(r.x>0)]+=r.p;continue}
    const selected=w==null||Math.abs(r.x)<=w;
    const bx=xf(r.x),height=r.p*scale;
    box(bx-f*.52,y,f*1.04,-height,selected?C.teal:'#85737e');
    if(!selected&&height>12)line(bx-5,y-height+5,bx+5,y-height+5,C.pink,3)
  }
  if(n===64){
    for(let j of [0,1]){
      let x=720+(2*j-1)*550;
      box(x-13,y,26,-tails[j]*scale,'#85737e');
      txt(j?'above +24':'below −24',x+(2*j-1)*13,y+37,20,C.soft);
      line(x+(1-2*j)*48,y-10,x+(1-2*j)*42,y+7,C.soft,2)
    }
  }
  axis({left:n===16?184:228,right:n===16?1256:1212,y,xf,ticks,unit:n===16?'mm':''});
  if(n===64)txt('Position in mm',720,555,23,C.soft);
  if(w!=null)txt('±'+w+' mm',720,134,30,C.gold,'center',1);

}
function coverageTable(){
  question('Which passing window keeps the most detail?');
  const start=330,spanPx=759,threshold=start+.90*spanPx;
  const vote=s.earlier;
  for(let [i,w] of [4,6,8].entries()){
    let y=266+129*i,d=M.coverage(16,w),t=u(37,.28,.9);
    txt('±'+w+' mm',282,y,35,i===vote?C.gold:C.ink,'right',1);
    line(start,y,start+spanPx,y,C.line,31);
    box(start,y-15,spanPx*d.frac*t,30,d.pass?C.teal:C.red);
    if(i===vote)gem(122,y,11);
    at(38,()=>txt(pct(d.frac),1141,y,38,d.pass?C.ink:C.red,'left',1))
  }
  line(threshold,201,threshold,586,C.gold,3,[5,7]);txt('90%',threshold,164,32,C.gold,'center',1);
  at(38,()=>math('originalHits',662,36));
}
function coverageLesson(){
  if(p<37.95||p>38.05){
    layer((1-u(37,.03,.44))+u(38,.55,.95),()=>{
      const choose=s.earlier==null?null:M.live('earlier',s);
      const w=mix(choose==null?6:choose,M.live('window',s),u(38,.12,.92));
      histogram(16,p<38?choose:Math.round(w));
    })
  }
  registers(38,38,coverageTable);
  at(37,()=>{question('What is the smallest window that catches at least 90%?',67);txt('A single photo at 16 s. Both edges count.',720,602,32,C.soft)});
  at(39,()=>{question('When does another millimetre help?',64);
    let w=M.live('window',s),d=M.coverage(16,w);
    txt(Number(d.hits).toLocaleString('en-US')+' of 65,536 routes',542,606,29,C.soft,'right');
    txt(pct(d.frac)+' inside',726,606,35,d.pass?C.teal:C.red,'center',1);txt(pitchLabel(w),930,606,29,C.soft,'left')
  })
}
function upgrade(){
  question('Should the camera width double too?',83);
  const centre=839,x=v=>centre+v*30;
  for(let i=0;i<2;i++){
    let n=i?64:16,w=i?12:6,y=262+i*257;
    txt(n+' s',155,y-5,49,C.ink,'left',1);
    txt(Math.sqrt(n)+' mm RMS',155,y+54,29,C.teal,'left');
    line(x(-16),y,x(16),y,C.line,2);for(let j=-16;j<=16;j+=2)line(x(j),y-7,x(j),y+7,C.soft,2);
    const r=Math.sqrt(n);line(x(-r),y,x(r),y,C.teal,8);for(let j of [-r,r])dot(x(j),y,8,C.teal);
    reticle(centre,y,w*30,58,C.gold,4);txt('±'+w+' mm',centre,y-82,35,C.gold,'center',1);
    line(centre,y-17,centre,y+17,C.ink,3);txt('0',centre,y+41,25,C.soft)
  }
  txt('One photo at the end. At least 90% inside.',720,692,32,C.ink);
}
function transfer(){
  let w=p<=42?12:p<43?Math.round(mix(12,M.live('repair',s),u(42,.06,.93))):M.live('repair',s);
  const test=M.coverage(64,w);
  histogram(64,w);
  at(41,()=>{question('At 64 s, will this window still catch 90%?',64);
    txt('Count both edges, just as before.',720,611,31,C.soft)});
  at(42,()=>{
    question('89.66% falls short of 90%',64);
    math('newHits',651,36);
  });
  at(43,()=>{question('Find the smallest passing half-width',64);
    txt('Photo at 64 s',498,614,30,C.soft,'right');
    txt(pct(test.frac)+' inside',702,614,38,test.pass?C.teal:C.red,'center',1);
    txt(pitchLabel(w),922,614,30,C.soft,'left');
  })
}
function witnessReturn(){
  const yf=t=>157+6.62*t,xf=v=>720+21.5*v;
  const t=u(44,.22,.98);
  const w=14, target=xf(A[64]),base=yf(64);
  at(44,()=>question('Does the last photo tell us whether it stayed in view?',76));
  at(45,()=>question('It left the frame and came back',76));
  box(xf(-w),base-40,w*43,80,'#2b2a1a');
  reticle(720,base,w*21.5,41,C.gold,4);
  const edge=base-41-(base-41-157)*u(44,.01,.27);
  for(let side of [-1,1]){let x=xf(side*w);line(x,base-41,x,edge,C.gold,2,[5,7]);txt(sign(side*w)+' mm',x,659,28,C.gold)}
  line(xf(-23),base,xf(23),base,C.line,1.5);line(720,142,720,base,C.line,2,[4,7]);
  for(let k of [0,16,32,48,64])txt(k+' s',168,yf(k),28,C.soft,'right');
  const lim=mix(16,64,t);
  const pts=samplePath(A,lim,(v,k)=>[xf(v),yf(k)]);
  poly(pts,C.gold,4);
  for(let i=1;i<pts.length;i++){
    if(Math.abs(A[i-1])>=w&&Math.abs(A[i])>=w)line(...pts[i-1],...pts[i],C.red,4);
  }
  gem(target,base,12);
  if(lim<64)dot(...pts[pts.length-1],7,C.gold);
  at(44,()=>txt('One photo at 64 s, half-width 14 mm',720,717,30,C.ink));
  at(45,()=>{const x=xf(21),y=yf(51);dot(x,y,7,C.red);line(x+5,y-5,x+42,y-59,C.red,2);txt('+21 mm',x+55,y-72,30,C.red,'center',1);txt('51 s',x+58,y-32,26,C.soft);txt('The last photo still shows +14 mm.',720,717,30,C.soft)});
}
function track(){
  const w=p<=46?14:Math.round(mix(14,M.live('track',s),u(46,.12,.9))),surv=M.survival(64,w);
  const xs=k=>177+14.22*k, ys=q=>193+(1-q)*1350;
  const t=64*u(45,.22,.98);
  at(46,()=>question('What if the camera checks every second?',79));
  at(47,()=>question('Can 1 mm help without changing the last photo?',79));
  const ticks=[.75,.8,.85,.9,.95,1];
  for(let q of ticks){const y=ys(q);txt(Math.round(q*100)+'%',152,y,24,q===.9?C.gold:C.soft,'right');line(xs(0),y,xs(64)+14,y,q===.9?C.gold:C.line,q===.9?2:1,q===.9?[6,7]:[])}
  for(let z of [0,16,32,48,64])txt(z+' s',xs(z),569,25,C.soft);
  txt('±'+w+' mm',627,144,31,C.gold,'center',1);
  const values=range(65,k=>M.coverage(k,w).frac);
  const lines=[[values,C.teal,[]],[surv.history,C.pink,[9,7]]];
  for(const [i,[vv,col,ds]] of lines.entries()){
    const points=samplePath(vv,t,(q,k)=>[xs(k),ys(q)]);
    poly(points,col,i===0?4.6:3.5,false,ds);
    dot(...points[points.length-1],6,col);
    layer(u(45,.91,.995),()=>{
      const y=ys(vv[64]),ty=i===0?Math.min(y,265):Math.max(y,359);
      poly([[xs(64),y],[1128,ty],[1150,ty]],col,2);
      txt(i===0?'Last photo':'Every tick',1164,ty-24,25,col,'left');
      txt(pct(vv[64]),1164,ty+17,34,col,'left',1)
    })
  }
  at(46,()=>txt('After the first miss, that route no longer counts as tracked.',720,661,32,C.ink));
  at(47,()=>{txt('120 pixels across',676,622,29,C.soft,'right');txt(pitchLabel(w),737,622,31,C.ink,'left')});
}
// Coordinate handoffs carry an origin, a unit square, one decision, or the
// actual lens setting through a change of chart. Never tween a simulated
// point into a probability. The same interpolation runs in reverse.
function handoff(){
  const i=Math.floor(p),v=p-i;
  const a=u(i,.14,.47)*(1-u(i,.5,.83));
  if(!a)return;
  const t=u(i,.27,.72),m=(x,y)=>mix(x,y,t);
  function rail(y1,y2,v1,v2){
    const y=m(y1,y2),step=m(v1,v2);
    line(196,y,1244,y,'#777972',2);
    for(let k=-32;k<=32;k++){
      const x=720+step*k;
      if(Math.abs(x-720)>520)continue;
      layer(clamp((530-Math.abs(x-720))/56),()=>line(x,y-7,x,y+10,k===0?C.gold:C.soft,k===0?3:1.5));
    }
  }
  function aperture(from,to){
    const q=from.map((n,k)=>m(n,to[k]));reticle(...q,C.gold,4)
  }
  layer(a,()=>{
    switch(i){
      case 12: {
        // Bring the computed length, not the selected trajectory, onto a ruler.
        const y=m(641,477),x=m(720,584);
        line(x,y,1244,y,C.line,2);line(x,y,x+330*t,y,C.gold,6);gem(x+330*t,y,10);
        break;
      }
      case 13: {
        const x=m(584,720),y=m(241,421);reticle(x,y,m(15,48),m(15,52),C.gold,4);
        line(x,m(196,370),x,m(640,498),C.soft,1);break;
      }
      case 15:rail(498,509,139,32);break;
      case 17:{
        // A new numeric case, not a choice among the simulated even endpoints.
        const h=114*u(17,.29,.63);box(720-h/2,480-h,h,h,C.pink+'30');box(720-h/2,480-h,h,h,C.pink,3);break;
      }
      case 21:
        for(let k of [-1,0,1]){
          if(k)line(720+k*88,m(187,181),720+k*282,m(187,181),C.soft,2);
          dot(720+k*374,m(187,181),8,k?C.teal:C.pink)
        }
        break;
      case 24: {
        for(let k=0;k<4;k++){
          const x=m(823,270+k*300),y=m(578,[262,438,438,262][k]);
          box(x-m(13,57),y,m(26,114),m(26,22),C.gold);
        }
        break;
      }
      case 27: {
        const x=232+15.1*16,y=412;
        line(x,y,x,m(y+20,524),C.teal,2,[3,5]);dot(x,y,8,C.teal);break;
      }
      case 30: {
        // A single independent positive first move is shared by both cases.
        const x=m(232,416),y=m(524,242);
        line(x,y,m(247.1,515),m(508,355),C.teal,4);
        dot(x,y,8,C.ink);dot(m(247.1,515),m(508,355),8,C.teal);break;
      }
      case 33: {
        const x=m(826,240),y=m(468,159),xx=m(1024,353),yy=m(242,159);
        line(x,y,xx,yy,C.pink,6);dot(x,y,6,C.pink);dot(xx,yy,6,C.pink);break;
      }
      case 34:rail(489,473,32,116);break;
      case 36: {
        const y=m(473,478);
        line(187,y,1258,y,C.line,2);
        for(let r of M.exact(16).rows){
          const x=720+31*r.x;
          box(x-21+5*t,y,42-10*t,-r.p*m(1290,1360),C.teal);
          if(r.x===6)layer(1-t,()=>box(x-21+5*t,y,42-10*t,-r.p*m(1290,1360),C.gold));
        }
        break;
      }
      case 39:aperture([720,323,31*M.live('window',s),157],[839,262,180,58]);break;
      case 40:aperture([839,519,360,58],[720,323,228,157]);break;
      case 43:aperture([720,323,19*M.live('repair',s),157],[720,580.68,301,41]);break;
      case 45: {
        const w=m(301,120),y=m(580.68,144);
        reticle(m(720,627),y,w,m(41,20),C.gold,3);break;
      }
    }
  });
}
const tex={
  signed:String.raw`\mathbb E[X_4]=\color{#ffd54a}{0\ \mathrm{mm}}`,
  absolute:String.raw`\mathbb E[|X_4|]=\frac{6(0)+8(2)+2(4)}{16}\ \mathrm{mm}=\color{#ffd54a}{1.5\ \mathrm{mm}}`,
  squared:String.raw`\mathbb E[X_4^2]=\frac{6(0)+8(4)+2(16)}{16}\ \mathrm{mm}^2=\color{#ffd54a}{4\ \mathrm{mm}^2}`,
  fourRms:String.raw`\sqrt{\mathbb E[X_4^2]}=\sqrt{4\ \mathrm{mm}^2}=\color{#ffd54a}{2\ \mathrm{mm}}`,
  ten:String.raw`\frac{4+16}{2}\ \mathrm{mm}^2=10\ \mathrm{mm}^2=9\ \mathrm{mm}^2+\color{#ffd54a}{1\ \mathrm{mm}^2}`,
  left:String.raw`\color{#86d8ca}{x-a}`,origin:String.raw`\color{#f4a9cc}{x}`,right:String.raw`\color{#86d8ca}{x+a}`,
  sumSquares:String.raw`\frac{(x-a)^2+(x+a)^2}{2}`,
  expand:String.raw`\begin{aligned}(x-a)^2&=x^2\mathbin{\color{#ffd54a}{-2xa}}+a^2\\[.48em](x+a)^2&=x^2\mathbin{\color{#ffd54a}{+2xa}}+a^2\end{aligned}`,
  cancel:String.raw`\frac{2x^2+2a^2}{2}`,
  leftOver:String.raw`={\color{#f4a9cc}{x^2}}+{\color{#ffd54a}{a^2}}`,
  increase:String.raw`\mathbb E[X_{n+1}^2]=\mathbb E[X_n^2]+{\color{#ffd54a}{a^2}}`,
  oneSquare:String.raw`\text{One tile} = a^2`,
  law:String.raw`\mathbb E[X_n^2]=na^2`,
  rmsLaw:String.raw`X_{\mathrm{rms}}(n)=\sqrt{na^2}={\color{#ffd54a}{a\sqrt{n}}}`,
  clock:String.raw`n=\frac{t}{\Delta t}\qquad X_{\mathrm{rms}}(t)=a\sqrt{\frac{t}{\Delta t}}`,
  fresh:String.raw`\frac{4+0+0+4}{4}=2\ \mathrm{mm}^2`,
  pair:String.raw`\frac{4+4}{2}=4\ \mathrm{mm}^2`,
  pairN:String.raw`X_{\mathrm{rms}}=(2\ \mathrm{mm})\sqrt{8}\approx 5.66\ \mathrm{mm}`,
  position:String.raw`X_n=\big(r-(n-r)\big)\ \mathrm{mm}=(2r-n)\ \mathrm{mm}`,
  binom:String.raw`P(X_{16}=6\ \mathrm{mm})=\frac{\binom{16}{11}}{2^{16}}=\frac{4368}{65\,536}`,
  originalHits:String.raw`P(|X_{16}|\leq 6\ \mathrm{mm})=\frac{60\,502}{65\,536}\approx 92.32\%`,
  newHits:String.raw`P(|X_{64}|\leq12\ \mathrm{mm})=\frac{1}{2^{64}}\sum_{r=26}^{38}\binom{64}{r}\approx 89.66\%`
};
const zones=[[1,5,lightfield],[5,12,shuffle],[13,13,measures],[14,15,comic],[16,17,finite],[18,21,numericFork],[22,24,symbolic],[25,27,average],[28,30,growth],[31,33,memory],[34,34,memoryLab],[35,36,counts],[37,39,coverageLesson],[40,40,upgrade],[41,43,transfer],[44,45,witnessReturn],[46,47,track]];
function frame(ctx,position,settings){
  c=ctx;p=clamp(position,1,48);s=settings;ink=1;eq=[];labels=[];anchors=[];
  c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=1;box(0,0,1440,810,C.bg);
  for(let i=0;i<zones.length;i++){
    const [lo,hi,fn]=zones[i];
    if(i===0){if(p<5)lightfield();continue}
    if(i===1){if(p>=5){ink=1-u(12,.12,.42);layer(1-u(12,.04,.47),shuffle);ink=1}continue}
    registers(lo,hi,fn);
  }
  handoff();
  c.restore();
  return {position:p,eq,labels,anchors};
}
const api={frame,tex,C};root.Picture=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
