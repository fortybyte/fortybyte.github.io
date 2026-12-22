'use strict';
// Scenes whose pictures carry an object across advances, plus their two controls.
// Nothing here touches the DOM until a mount function runs, so build.cjs can load it.

/* ---- Title: seven words, first without their positions ---- */
const titleWords=['Quick','Guide','to','Positional','Encoding','in','USAAIO'];
const titleScramble=[[4,2,6],[5,1,3,0]],titleHome=[[0,1,2],[3,4,5,6]];
const titleWeight=i=>i<3?400:600,titleSize=i=>i<3?71:91;
const titlePlaces=new Map();
function titlePlace(lines){
 if(titlePlaces.has(lines))return titlePlaces.get(lines);
 const ctx=field.getContext('2d'),at=[];
 lines.forEach((ids,row)=>{
  const widths=ids.map(i=>{ctx.font=titleWeight(i)+' '+titleSize(i)+'px "Fira Sans"';return ctx.measureText(titleWords[i]).width});
  let x=800-(widths.reduce((a,b)=>a+b)+26*(ids.length-1))/2;
  ids.forEach((i,j)=>{at[i]=[x+widths[j]/2,row?655:500];x+=widths[j]+26})
 });
 titlePlaces.set(lines,at);return at
}
function titleDrawing(k,alpha){
 const from=titlePlace(titleScramble),to=titlePlace(titleHome);
 titleWords.forEach((word,i)=>{
  // Only the numbers travel. Each crosses in its own lane, so 0 to 6 line up on the way.
  const rise=smooth(ramp(k,.26,.4)),cross=smooth(ramp(k,.4,.62)),land=smooth(ramp(k,.62,.76)),lane=480+42*i;
  label(...from[i],word,titleSize(i),I,alpha*(1-ramp(k,.12,.26)),'middle',titleWeight(i));
  label(...to[i],word,titleSize(i),I,alpha*ramp(k,.76,.94),'middle',titleWeight(i));
  const y=mix(mix(from[i][1]+76,lane,rise),to[i][1]+76,land);
  num(mix(from[i][0],to[i][0],cross),y,i,32,Y,ramp(k,0,.12)*alpha)
 })
}
/* ---- The same title as GPT-2 tokens. Trading two phrases makes a different talk ---- */
const titleTokens=[['Quick',21063,0],['Guide',10005,1],['to',284,2],['Pos',18574,3],['itional',1859,3],['Enc',14711,4],['oding',7656,4],['in',287,5],['US',1294,6],['AA',3838,6],['IO',9399,6]];
const tokenRows=[[0,1,2],[3,4,5,6,7,8,9,10]],tokenSwap=[[0,1,2],[8,9,10,7,3,4,5,6]];
const tokenPlaces=new Map();
// Centers and widths for one order, either as whole words or cut into tiles.
function tokenPlace(rows,cut){
 const key=rows.join('|')+cut;
 if(tokenPlaces.has(key))return tokenPlaces.get(key);
 const ctx=field.getContext('2d'),at=[];
 rows.forEach((ids,row)=>{
  const size=cut?(row?80:71):(row?91:71);
  const wide=i=>{ctx.font=titleWeight(titleTokens[i][2])+' '+size+'px "Fira Sans"';return ctx.measureText(titleTokens[i][0]).width+(cut?28:0)};
  const gap=(i,j)=>titleTokens[i][2]===titleTokens[j][2]?(cut?6:0):(cut?34:26);
  let x=0;
  const spots=ids.map((i,j)=>{if(j)x+=gap(ids[j-1],i);const w=wide(i);x+=w;return [x-w/2,w]});
  ids.forEach((i,j)=>{at[i]={x:spots[j][0]+800-x/2,w:spots[j][1],size,row}})
 });
 tokenPlaces.set(key,at);return at
}
function tokenDrawing(t,r,alpha){
 const whole=tokenPlace(tokenRows,false),cut=tokenPlace(tokenRows,true),swapped=tokenPlace(tokenSwap,true);
 const rise=smooth(ramp(t,.4,.64)),open=smooth(ramp(t,.64,.8)),ids=ramp(t,.8,.92),places=ramp(t,.86,1);
 const slide=smooth(ramp(r,.56,.8)),drop=smooth(ramp(r,.82,.97)),rowY=[225,610],lane=448;
 titleWords.forEach((_,i)=>{const p=titlePlace(titleHome)[i];num(p[0],p[1]+76,i,32,Y,alpha*(1-ramp(t,0,.14)))});
 // Yellow places stay in order while the tokens trade them.
 [...tokenRows.flat()].forEach((i,place)=>{
  const a=cut[i],b=swapped[tokenSwap.flat()[place]],x=mix(a.x,b.x,slide),w=mix(a.w,b.w,slide),y=rowY[a.row]+116;
  line(x-w/2+5,y,x+w/2-5,y,Y,3,places*alpha);num(x,y+32,place,34,Y,places*alpha)
 });
 titleTokens.forEach(([text,id,word],i)=>{
  const a=whole[i],b=cut[i],c=swapped[i];
  // USAAIO crosses above the line. Then “in” steps up and lets the other phrase through.
  const up=word===6?smooth(ramp(r,.03,.17)):word===5?smooth(ramp(r,.46,.57)):0;
  const across=word===6?smooth(ramp(r,.17,.47)):slide;
  const x=mix(mix(a.x,b.x,rise*open),c.x,across),size=mix(a.size,b.size,rise);
  const y=mix(mix(a.row?655:500,rowY[a.row],rise),lane,up*(1-drop)),close=mix(b.w,c.w,across);
  rect(x-close/2,y-51,close,102,G,.5*open*alpha,10);
  label(x,y,text,size,I,alpha,'middle',titleWeight(word));
  num(x,y+82,id,31,C,ids*alpha)
 })
}
function emblems(size,apart,top,opacity){
 for(const [n,id] of ['usa','ioai'].entries())
  $(id).style.cssText='width:'+size+'px;left:'+(800-size/2+(n?1:-1)*apart)+'px;top:'+top+'px;opacity:'+opacity
}
// The opening scramble again. Each word now carries its encoding in place of its number.
function closing(u){
 const sort=on(u,1),home=on(u,2),from=titlePlace(titleScramble),to=titlePlace(titleHome);
 emblems(253,146,122,1);
 const stack=smooth(ramp(sort,.2,.74)),spread=smooth(ramp(home,.2,.74));
 const focus=ramp(sort,.84,1)*(1-ramp(home,0,.16));
 titleWords.forEach((word,i)=>{
  const row=454+58*i,at=(a,b,c)=>mix(mix(a,b,stack),c,spread);
  const x=at(from[i][0],890,to[i][0]),y=at(from[i][1]+74,row,to[i][1]+74),w=at(16,40,16);
  encode(i).forEach((v,j)=>rect(x+(j-4)*w+1,y-21,w-2,42,v<0?P:C,(.1+.9*abs(v))*(j===2?1:1-.76*focus),2));
  num(1128,row,fmt(encode(i)[2]),38,Y,focus);
  label(...from[i],word,titleSize(i),I,1-ramp(sort,0,.18),'middle',titleWeight(i));
  label(686,row,word,44,I,ramp(sort,.78,.96)*(1-ramp(home,0,.18)),'end',titleWeight(i));
  label(...to[i],word,titleSize(i),I,ramp(home,.78,.96),'middle',titleWeight(i))
 });
 // Channel two is the sine of the slower clock. It rises at every one of these positions.
 svg+='<rect x="806" y="425" width="48" height="406" rx="7" fill="none" stroke="'+Y+'" stroke-width="4" opacity="'+focus+'"/>'
}
function intro(u){
 const sorted=on(u,1),t=on(u,2),g=on(u,4),k=on(u,5),size=mix(253,208,t);
 emblems(size,mix(146,107,t),mix(122,164,t),fade(u,1));
 if(u<=1)titleDrawing(sorted,1);
 else tokenDrawing(t,on(u,3),fade(u,3));
 encodingGrid(ramp(g,.43,1),k);
}

/* ---- Two clocks on one donut, then its beads on the score chart ---- */
const lastGap=70,chartX=g=>150+18.6*g,chartY=v=>700-v*113;
const gapScores=seq(lastGap+1,similarity);
// The tenfold slower clock turns around the ring. The fast one turns around the tube.
function onDonut(fast,slow){
 const R=322,r=136,q=slow+Math.PI/2,d=R+r*cos(fast);
 const X=d*cos(q),Y3=d*sin(q),Z=r*sin(fast);
 return [860+X,418+Y3*.55-Z*.835,cos(fast)*sin(q)*.835+sin(fast)*.55]
}
let donutMesh;
function mesh(){
 if(donutMesh)return donutMesh;
 const lines=[...seq(40,i=>seq(49,j=>onDonut(j*TAU/48,i*TAU/40))),...seq(16,i=>seq(121,j=>onDonut(i*TAU/16,j*TAU/120)))];
 donutMesh=['',''];
 for(const pts of lines)for(let i=1;i<pts.length;i++){
  const [p,q]=[pts[i-1],pts[i]];
  donutMesh[p[2]+q[2]>0?1:0]+='M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'L'+q[0].toFixed(1)+' '+q[1].toFixed(1)
 }
 return donutMesh
}
// One sine-first pair accounts for one term in the dot product.
// The two hands advance together before the other frequencies join them.
function pairScore(v){
 const enter=ramp(v,-.62,-.16),out=1-ramp(v,3.02,3.36);
 const expand=smooth(ramp(v,0,.46)),reduce=smooth(ramp(v,1.24,1.65));
 const spread=smooth(ramp(v,2.30,2.78)),one=enter*(1-ramp(v,2.02,2.30));
 const all=ramp(v,2.73,2.96)*out;
 const gap=63,origin=100*smooth(ramp(v,1.1,1.88))*(1-smooth(ramp(v,2.03,2.57)));
 const freq=rates(8),X=i=>266+356*i;
 for(const [i,w] of freq.entries()){
  const focus=i===2,a=focus?enter*out:all;
  if(a<=0)continue;
  const x=focus?mix(304,X(i),spread):X(i),y=430;
  const r=focus?mix(179,110,spread):110,first=origin*w,second=(origin+gap)*w;
  const tip=(t,d=r)=>[x+d*cos(t),y-d*sin(t)];
  math('\\omega_'+i+'='+w,x,focus?mix(117,250,spread):250,39,M,a);
  circle(x,y,r,a);
  line(x,y,...tip(first),I,5,a);
  line(x,y,...tip(second),Y,4,a);
  dot(...tip(first),10,I,a,B,3);
  dot(...tip(second),7,Y,a);
  dot(x,y,4,I,a);
  if(focus){
   arc(x,y,r*.7,first,second,Y,4,one*ramp(v,.58,.96));
   num(...tip(first,r+52),round(origin),36,I,one);
   num(...tip(second,r+52),round(origin)+gap,36,Y,one);
   math(tex`\Delta=63`,x,720,44,Y,one)
  }
  num(x,611,fmt(cos(gap*w),4),39,C,all);
  if(i<3)math('+',x+178,611,42,I,all)
 }

 const cx=1035;
 math(tex`\alpha=p\,\omega_i`,794,117,45,I,one);
 math(tex`\beta=(p+\Delta)\,\omega_i`,1232,117,45,Y,one);
 math(tex`e_i(p)^\top e_i(p+\Delta)`,cx,mix(317,251,expand),50,I,one);
 const pair=tex`=\begin{bmatrix}\color{#86d8ca}\sin\alpha & \color{#f3abc9}\cos\alpha\end{bmatrix}
 \begin{bmatrix}\color{#86d8ca}\sin\beta\\\color{#f3abc9}\cos\beta\end{bmatrix}`;
 math(pair,cx,mix(514,391,expand),46,I,one*(1-ramp(v,1,1.23)));
 math(tex`={\color{#86d8ca}\sin\alpha\sin\beta}+{\color{#f3abc9}\cos\alpha\cos\beta}`,
      cx,558,46,I,one*ramp(v,.34,.64)*(1-ramp(v,1,1.23)));
 math(tex`=\cos(\beta-\alpha)`,cx,mix(697,383,reduce),48,I,one*ramp(v,.71,.99));
 const cancel=ramp(v,1.71,1.83);
 const terms=tex`=\cos\!\left(p\omega_i+{\color{#ffd54a}\Delta\omega_i}-p\omega_i\right)`;
 const crossed=tex`=\cos\!\left(\cancel{p\omega_i}+{\color{#ffd54a}\Delta\omega_i}-\cancel{p\omega_i}\right)`;
 math(cancel<.5?terms:crossed,cx,521,45,I,one*ramp(v,1.57,1.71));
 math(tex`=\cos({\color{#ffd54a}\Delta\,\omega_i})`,cx,667,53,I,one*ramp(v,1.83,2));

 math(tex`PE(p)^\top PE(p+\Delta)=\sum_{i=0}^{3} e_i(p)^\top e_i(p+\Delta)=\sum_{i=0}^{3}\cos(\Delta\,\omega_i)`,
      800,109,44,I,ramp(v,2.50,2.85)*out);
 math(tex`PE(0)^\top PE({\color{#ffd54a}63})\approx `+fmt(gapScores[gap],4),800,751,46,I,ramp(v,2.91,3)*out)
}

function distance(u){
 if(u>=2.36&&u<=6.36){pairScore(u-3);return}
 const grow=on(u,1),meet=on(u,2),open=on(u,7),marks=on(u,8);
 const head=u<=1?mix(6,62,grow):62+meet,near=smooth(ramp(meet,.25,1))*(1-smooth(ramp(open,0,.38)));
 const home=onDonut(0,0),scale=1+1.5*near;
 const view=([x,y,z])=>[mix(x,800+(x-home[0])*scale,near),mix(y,500+(y-home[1])*scale,near),z];
 const leave=1-ramp(u,2,2.36),fly=smooth(ramp(open,.40,.92));
 if(leave>0){
  const [back,front]=mesh(),tx=near*(800-home[0]*scale)+(1-near)*0,k=mix(1,scale,near);
  svg+='<g transform="translate('+tx+' '+near*(500-home[1]*scale)+') scale('+k+')">';
  path(back,C,.8/k,.13*leave);path(front,C,1/k,.36*leave);svg+='</g>';
  let shown=['',''];
  for(let i=1;i<=Math.round(head*12);i++){
   const p=view(onDonut((i-1)/12,(i-1)/120)),q=view(onDonut(i/12,i/120));
   shown[q[2]>0?1:0]+='M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'L'+q[0].toFixed(1)+' '+q[1].toFixed(1)
  }
  path(shown[0],I,2,.27*leave);path(shown[1],I,3.4,.9*leave);
 }
 // Carry the six from the two-token shift onto the torus.
 for(const [i,rate] of [1,.1].entries()){
  const y=214+286*i,t=head*rate,side=(1-near)*leave;
  dot(152,y,76,G,side,'none',2.5);line(152,y,152+76*cos(t),y-76*sin(t),C,4,side);
  dot(152+76*cos(t),y-76*sin(t),8,I,side);math('\\omega_'+i+'='+rate,152,y+121,37,C,side)
 }
 num(152,718,'p = '+round(head),38,Y,(1-near)*leave);
 // Chart
 const axis=ramp(open,.42,.8);
 math(tex`PE(p)^\top PE(p+\Delta)=\sum_{i=0}^{3}\cos(\Delta\,\omega_i)`,800,108,46,I,ramp(open,.7,1));
 for(let v=0;v<=4;v++){line(chartX(0),chartY(v),chartX(lastGap),chartY(v),G,2,axis);num(102,chartY(v),v,30,M,axis)}
 for(let g=0;g<=lastGap;g+=10)num(chartX(g),748,g,29,M,axis);
 label(800,806,'Token gap Δ',32,I,axis);
 const atSix=1-smooth(ramp(grow,0,.20));
 gapScores.forEach((score,p)=>{
  const key=p===3||p===6||p===63,[x,y,z]=view(onDonut(p,p/10)),X=chartX(p),Z=chartY(score);
  const seen=p>63?ramp(open,.8,1):clamp(head-p+.02,0,.02)*50,lift=key?marks:0;
  line(X,chartY(0),X,mix(chartY(0),Z,ramp(open,.86,1)),lift?Y:C,lift?4:3,ramp(open,.86,1)*(lift||.6));
  const special=(p===0||p===63)&&leave>0;
  const px=p>63?X:mix(x,X,fly),py=p>63?Z:mix(y,Z,fly);
  const alpha=seen*mix(z>0?1:.35,1,fly)*(leave+ramp(open,.36,.55));
  dot(px,py,mix(special?11:6.5,6,fly),special&&fly<.5?Y:C,alpha);
  if(p===6&&atSix)dot(px,py,10,Y,atSix);
  if(p===0&&atSix)dot(px,py,11,C,atSix);
  if(lift)dot(X,Z,9,Y,lift);
  if(leave>0&&fly===0){
   if(p===0)num(x+mix(0,-52,near),y+mix(38,10,near),0,34,atSix>.5?M:Y,leave);
   if(p===6)num(x+34,y+4,6,34,Y,atSix);
   if(p===63)num(x+56,y-26,63,38,Y,seen*leave);
   if(p===1)num(x+30,y-26,1,32,I,near*leave)
  }
 });
 for(const [g,x] of [[3,330],[6,760],[63,1230]])num(x,203,'Δ = '+g+'   →   '+fmt(gapScores[g],3),34,Y,marks)
}

/* ---- The slow clock comes back when time is rescaled ---- */
function timescale(u,dialValue){
 const zoom=on(u,1),a=on(u,2),b=on(u,3),s=dialValue??round(mix(1,1000,a));
 const row=1-ramp(zoom,0,.3),grown=smooth(ramp(zoom,.2,.85)),info=ramp(zoom,.82,1);
 rates(8).forEach((w,i)=>{
  const last=i===3,x=last?mix(1352,420,grown):350+334*i,y=last?mix(433,600,grown):433,r=last?mix(105,398,grown):105;
  const alpha=last?1:row*.42;
  if(!last||grown<1){
   dot(x,y,r,G,alpha*(last?1-grown:1),'none',2.5);
   line(x-r-4,y,x+r+4,y,G,1.5,alpha*(last?1-grown:1));line(x,y-r-4,x,y+r+4,G,1.5,alpha*(last?1-grown:1))
  }
  math('\\omega_'+i+'='+w,350+334*i,280,36,last?Y:C,last?row:alpha);
  if(!last){line(x,y,x+r*cos(w),y-r*sin(w),C,3,alpha);dot(x+r*cos(w),y-r*sin(w),8,I,alpha)}
  else if(grown<1){line(x,y,x+r*cos(w),y-r*sin(w),C,mix(3,5,grown),1-info);dot(x+r*cos(w),y-r*sin(w),8,I,1-info)}
 });
 num(800,640,'t = 1',52,I,row);
 const x=420,y=600,r=398,back=grown;
 arc(x,y,r,0,Math.PI/2,G,3,ramp(back,.8,1));line(x,y,x+r+24,y,G,3,ramp(back,.8,1));line(x,y,x,y-r-20,G,3,ramp(back,.8,1));
 math(tex`D=32,\quad i=12,\quad \omega_{12}=0.001`,800,106,46,I,info);
 for(let i=0;i<2;i++){
  const t=i?.75:.25,c=i?P:C,phi=s*t*.001;
  line(x,y,x+r*cos(phi),y-r*sin(phi),c,5,info,i?'10 7':'');
  dot(x+r*cos(phi),y-r*sin(phi),8,c,info);
  num(1025,358+102*i,fmt(t,2),44,c,info);
  num(1320,358+102*i,fmt(phi,5),43,c,info)
 }
 label(1025,252,'Time t',32,M,info);label(1320,252,'Angle in radians',32,M,info);
 num(1235,594,'Δθ = '+fmt(.0005*s,5)+' rad',39,Y,info);
 math(s===1?'p=t':'p='+s+'t',553,677,43,I,info);
 label(241,776,'Scale',34,M,b,'end');num(1428,776,round(s),38,Y,b)
}

/* ---- A sealed mean, opened once the class has chosen an order ---- */
function envelope(x,y,w,{alpha=1,flap=1,card=0,seal=1,value=''}){
 if(alpha<=0)return;
 const h=.6*w,l=x-w/2,t=y-h/2,fill='#29261b',tip=t+mix(-.46,.64,flap)*h;
 const triangle='M'+l+' '+t+'L'+x+' '+tip+'L'+(l+w)+' '+t+'Z';
 svg+='<g opacity="'+alpha+'">';
 rect(l,t,w,h,'#1c1a14',1);
 if(flap<.5)path(triangle,Y,3,1,fill);
 const top=t+.09*h-card*.66*h;
 rect(l+.08*w,top,.84*w,t+.91*h-top,I,1,5);
 if(value)num(x,top+.31*h,value,.19*w,B);
 path('M'+l+' '+t+'L'+x+' '+(t+.52*h)+'L'+(l+w)+' '+t+'V'+(t+h)+'H'+l+'Z',Y,3,1,fill);
 if(flap>=.5)path(triangle,Y,3,1,fill);
 dot(x,t+.62*h,.075*w,Y,seal,Y);
 svg+='</g>'
}
// The headline exercise clears as one picture before the prediction is sealed.
function sequence(u){
 const k=on(u,3),clear=fade(u,2);
 if(clear>0){
  const [marks,maths]=[svg,html];svg='';html='';headlines(Math.min(u,2));
  if(clear<1){svg='<g opacity="'+clear+'">'+svg+'</g>';html='<div style="opacity:'+clear+'">'+html+'</div>'}
  svg=marks+svg;html=maths+html
 }
 envelope(800,470,560,{alpha:ramp(k,.43,.56),card:1-smooth(ramp(k,.56,.76)),flap:smooth(ramp(k,.76,.92)),seal:ramp(k,.92,1)})
}
const wordValue=[-.5,0,.5],slotX=i=>390+270*i;
const choice={order:[0,1,2],from:[0,1,2],t:1};
const wordX=w=>mix(slotX(choice.from.indexOf(w)),slotX(choice.order.indexOf(w)),smooth(choice.t));
function challenge(u){
 const a=on(u,1),b=on(u,2),clear=fade(u,2),late=past(u,3);
 num(800,98,'h = x + pe(p, D)',45,C);
 num(800,176,'h.mean(dim=1)',43,I,clear);
 num(800,176,'h.relu().mean(dim=1)',43,Y,late);
 // Columns add up to one value per slot. Rows add up to one total per source.
 const wordY=436,posY=528,sumY=640,down=ramp(a,0,.3)*(1-ramp(b,0,.35))*clear,across=ramp(b,.4,.75)*clear;
 const hop=sin(Math.PI*smooth(choice.t));
 for(let w=0;w<3;w++){
  const x=wordX(w),lift=(choice.from.indexOf(w)-choice.order.indexOf(w))*22*hop;
  label(x,326+lift,nouns[w],60,I,clear,'middle',600);
  num(x,wordY+lift*.6,fmt(wordValue[w],4),38,Y,clear)
 }
 label(210,wordY,'Word',33,Y,clear,'end');label(210,posY,'Position',33,C,clear,'end');
 for(let i=0;i<3;i++){
  const x=slotX(i),v=wordValue[choice.order[i]]+sin(i),settled=choice.t<1?0:1;
  num(x,posY,fmt(sin(i),4),38,C,clear);
  svg+='<rect x="'+(x-108)+'" y="'+(wordY-46)+'" width="216" height="184" rx="14" fill="none" stroke="'+I+'" stroke-width="3" opacity="'+down*.75+'"/>';
  num(x,sumY,fmt(v,4),40,I,down*settled)
 }
 label(210,sumY,'Sum',33,M,down,'end');
 num(660,752,'mean = '+fmt((sin(1)+sin(2))/3,4),52,I,ramp(a,.3,.5)*(1-ramp(b,0,.35))*clear);
 envelope(1310,560,310,{alpha:(1-ramp(b,0,.35))*clear,flap:1-smooth(ramp(a,.56,.74)),card:smooth(ramp(a,.7,1)),seal:1-ramp(a,.5,.58),value:a>.5?'0.5836':''});
 for(const [y,color] of [[wordY,Y],[posY,C]])
  svg+='<rect x="'+(slotX(0)-122)+'" y="'+(y-39)+'" width="784" height="78" rx="14" fill="none" stroke="'+color+'" stroke-width="3" opacity="'+across+'"/>';
 label(1290,326,'Total',33,M,across);
 num(1290,wordY,'0.0000',42,Y,across);num(1290,posY,fmt(sin(1)+sin(2),4),42,C,across);
 num(800,658,'(0.0000 + 1.7508) / 3 = 0.5836',44,I,across);
 math(tex`\operatorname{mean}(x+PE)=\operatorname{mean}(x)+\operatorname{mean}(PE)`,800,777,46,I,across);
 // ReLU changes only the row with a negative entry.
 for(let j=0;j<2;j++){
  const y=337+208*j,vals=seq(3,i=>Math.max(0,.5*(j?1-i:i-1)+sin(i)));
  for(let i=0;i<3;i++){
   label(405+309*i,y,nouns[j?2-i:i],51,I,late,'middle',600);
   num(405+309*i,y+78,fmt(vals[i],4),36,vals[i]?M:Y,late)
  }
  arrow(1165,y+78,1245,y+78,M,3,late);
  num(1366,y+78,fmt(vals.reduce((v,w)=>v+w)/3,4),46,j?C:Y,late);
 }
 math(tex`\Delta=\frac{0.5}{3}=\frac16`,800,771,49,Y,late)
}
// Pick two words to exchange them.
function mountOrder(stage,redraw,still){
 let picked=null,frame=0,start=0;
 function tick(now){
  choice.t=still()?1:clamp((now-start)/620);redraw();
  if(choice.t<1)frame=requestAnimationFrame(tick)
 }
 const box=document.createElement('div');box.id='order';box.hidden=true;
 const buttons=seq(3,i=>{
  const b=document.createElement('button');b.type='button';b.style.left=slotX(i)-112+'px';
  b.onclick=e=>{choose(i);if(e.detail)b.blur()};box.append(b);return b
 });
 stage.append(box);
 function name(){buttons.forEach((b,i)=>{
  b.setAttribute('aria-label','Position '+i+', '+nouns[choice.order[i]]+'. Choose two words to swap them.');
  b.setAttribute('aria-pressed',picked===i)
 })}
 function choose(i){
  if(picked===null){picked=i;name();return}
  if(picked!==i){
   cancelAnimationFrame(frame);
   choice.from=[...choice.order];const o=[...choice.order];[o[i],o[picked]]=[o[picked],o[i]];choice.order=o;
   start=performance.now();tick(start)
  }
  picked=null;name()
 }
 name();
 return {
  suspend(paused){
   if(choice.t>=1)return;
   if(paused)cancelAnimationFrame(frame);
   else{start=performance.now()-620*choice.t;frame=requestAnimationFrame(tick)}
  },
  show(visible){box.hidden=!visible;if(!visible&&picked!==null){picked=null;name()}},
  reset(){cancelAnimationFrame(frame);picked=null;choice.order=[0,1,2];choice.from=[0,1,2];choice.t=1;name()}
 }
}
