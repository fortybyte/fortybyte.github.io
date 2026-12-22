'use strict';
function code(x,y,text,z=36,c=I,a=1){num(x,y,text,z,c,a,'start')}
function peFunction(u){
 const a=on(u,1),b=on(u,2),c=on(u,3);
 const lines=[
  ['def pe(p, d):',1],['    assert d > 0 and d % 2 == 0',1],
  ['    i = torch.arange(d // 2, device=p.device)',a],
  ['    w = 10000.0 ** (-2 * i / d)',a],
  ['    a = p.float()[..., None] * w',b],
  ['    return torch.stack((a.sin(), a.cos()), -1).flatten(-2)',c]
 ];
 lines.forEach(([s,op],i)=>code(126,116+i*64,s,38,i===0||i===5?C:I,op));
 line(130,508,1465,508,G);
}
function implementation(u){
 peFunction(u);
 code(130,583,'p = torch.tensor([0, 3, 6])',32,I);
 code(130,671,'d = 8',37,I);
 num(1040,615,'w = [1, 0.1, 0.01, 0.001]',38,C,step(u,1));
 math(tex`a=\begin{bmatrix}0&0&0&0\\3&0.3&0.03&0.003\\6&0.6&0.06&0.006\end{bmatrix}`,1000,649,40,C,step(u,2));
 math(tex`(3,4)\ \longrightarrow\ (3,4,2)\ \longrightarrow\ (3,8)`,992,632,48,Y,past(u,3));
}
// The finished function, then the three kinds of position it has encoded today.
function reuse(u){
 const k=on(u,1),rise=mix(176,0,smooth(ramp(k,0,.24)));
 const before=svg;svg='';peFunction(3);svg=before+'<g transform="translate(0 '+rise+')">'+svg+'</g>';
 const [words,noise,flow]=[.24,.48,.72].map(t=>ramp(k,t,t+.18)),ctx=campFrame();
 nouns.forEach((word,p)=>{label(150+140*p,620,word,46,I,words,'middle',600);num(150+140*p,712,p,34,Y,words)});
 num(290,790,'pe(p, 8)',38,C,words);
 ctx.save();ctx.globalAlpha=noise;ctx.imageSmoothingEnabled=false;
 for(const [j,t] of [199,20].entries()){ctx.drawImage(trainingMask(t),660+150*j,552,130,130);num(725+150*j,712,t,34,Y,noise)}
 ctx.restore();num(800,790,'pe(t, 128)',38,C,noise);
 if(flow>0&&loaded('flow')){
  ctx.save();ctx.globalAlpha=flow;
  for(let c=0;c<6;c++)ctx.drawImage(paperImages.flow,2+66*c,2,64,64,1084+76*c,581,72,72);
  ctx.restore();num(1120,712,0,34,Y,flow);num(1500,712,1,34,Y,flow)
 }
 num(1310,790,'pe(1000 * t, 32)',38,C,flow)
}
function headlines(u){
 const a=on(u,1),b=on(u,2);
 code(123,113,'B, L, D = x.shape',41);
 code(123,181,'p = torch.arange(L, device=x.device)',41,C,a);
 code(123,249,'h = x + pe(p, D).to(x.dtype)',41,I,b);
 num(1334,113,'[2, 3, 8]',37,M);
 num(1334,181,'[3]',37,C,a);
 num(1334,249,'[2, 3, 8]',37,Y,b);
 line(120,313,1470,313,G);
 const X=i=>385+415*i;
 for(let i=0;i<3;i++){
  num(X(i),414,'p = '+i,38,C,step(u,1));
  math('PE('+i+')',X(i),393,39,C,past(u,2));
  line(X(i)-136,462,X(i)+136,462,C,3,step(u,1));
  encode(i).forEach((value,k)=>{
   rect(X(i)-135+34*k,440,31,43,value<0?P:C,(.10+.9*abs(value))*past(u,2),2)
  })
 }
 for(let j=0;j<2;j++){
  const y=mix(486,568,a)+154*j;
  for(let i=0;i<3;i++){
   const w=nouns[j?2-i:i],x=X(i);
   label(x,y-8,w,52,w==='dog'?Y:I,1,'middle',600);
  }
 }
}
function methods(u){
 const table=fade(u,0),bias=step(u,1),rotary=step(u,2),sine=past(u,3);
 const rows=table+sine,chart=smooth(ramp(u,.23,.86)),returning=smooth(ramp(u,2.16,2.7));
 const turn=smooth(ramp(u,1.16,1.61)),spread=turn-returning;
 const rotate=ramp(u,1.5,1.95),clock=ramp(u,1.24,1.62)*(1-ramp(u,2.08,2.49));
 const col=j=>282+334*Math.floor(j/2)+136*(j%2);
 const row=p=>340+111*p;
 for(const [name,a] of [['Learned absolute PE',table],['ALiBi',bias],['RoPE',rotary],['Sinusoidal PE',sine]]){
  label(103,90,name,42,C,a,'start',600)
 }
 math(tex`W\in\mathbb{R}^{3\times 8},\qquad h_p=x_p+W_{p,:}`,1026,90,45,I,table);
 math(tex`s'_{2j}=s_{2j}-a(2-j),\qquad a>0`,1000,90,46,I,bias);
 math(tex`\omega=1,\qquad k_0=k_1=q_2=(1,0)`,1000,90,44,I,rotary);
 num(941,90,'h = x + pe(p, D)',43,I,sine);
 math('D=8',1380,90,44,Y,sine);

 // Keep the same position labels as the selected row becomes a zero-length bias.
 for(let p=0;p<3;p++){
  const y=mix(row(p),275+182*p,chart*(1-returning));
  const x=310+340*p,axis=310+490*p,c=p===2?Y:C;
  const cx=mix(mix(211,x,chart*(1-returning)),axis,spread),cy=mix(y,427,spread);
  const h=mix(90,54,chart*(1-returning));
  const width=mix(1280,990-x,chart)*(1-ramp(u,1,1.18))+1280*smooth(ramp(u,2.67,2.94));
  rect(cx,cy-h/2,width,h,c,mix(p===2?.17:.055,.65,chart*(1-returning)),3);
  dot(cx,cy,10,c,ramp(u,.45,.8)*(1-ramp(u,2.68,2.83))*(1-clock));
  // The farther labels travel horizontally, the later they rise past the other hands.
  num(mix(115,axis,spread),mix(y,186,spread**(p+1)),p,44,p===2?Y:M);
  const r=155*clock,angle=p*rotate,tint=p===1?M:c;
  if(clock>0){
   dot(cx,cy,r,G,clock,'none',3);
   line(cx-r-14,cy,cx+r+14,cy,G,2,clock);
   line(cx,cy-r-14,cx,cy+r+14,G,2,clock);
   if(p){
    hand(cx,cy,r,0,M,clock*.55,'9 10');
    arc(cx,cy,r*.73,0,angle,tint,5,clock)
   }
   hand(cx,cy,r,angle,tint,clock);
   dot(cx,cy,7,tint,clock)
  }
 }

 const entries=1-ramp(u,0,.23)+ramp(u,2.83,3);
 if(rows>0){
  math('p',115,235,41,M,entries);
  for(let j=0;j<8;j++){
   const x=col(j);
   num(x,235,j,36,M,entries*table);
   label(x,248,j%2?'cos':'sin',32,j%2?P:C,entries*sine)
  }
  rates(8).forEach((w,i)=>math('\\omega_'+i+'='+w,350+334*i,182,35,I,sine));
  path('M225 285H194V617H225 M1477 285H1508V617H1477',M,4,entries);
  for(let p=0;p<3;p++)encode(p,8).forEach((v,j)=>{
   const color=p===2?Y:M;
   math('W_{'+p+','+j+'}',col(j),row(p),43,color,entries*table);
   num(col(j),row(p),fmt(v,3),36,color,entries*sine)
  });
  arrow(851,616,851,693,Y,5,rows);
  math('x_2',569,741,56,I,rows);
  arrow(631,741,798,741,I,5,rows);
  dot(851,741,40,Y,rows,'none',4);
  line(833,741,869,741,Y,5,rows);
  line(851,723,851,759,Y,5,rows);
  arrow(903,741,1071,741,I,5,rows);
  math('h_2',1133,741,56,I,rows)
 }
 const logits=ramp(u,.78,1)*(1-ramp(u,1,1.16));
 if(logits>0){
  math('j',115,182,41,M,logits);
  label(650,182,'Logit bias',36,I,logits);
  label(1281,182,'Before softmax',36,I,logits);
  line(310,738,990,738,M,2,logits);
  for(let j=0;j<3;j++){
   const x=310+340*j;
   line(x,227,x,738,M,2,.45*logits,'5 10');
   math(['-2a','-a','0'][j],x,783,43,j===2?Y:C,logits);
   math(['s_{20}-2a','s_{21}-a','s_{22}+0'][j],1281,275+182*j,50,j===2?Y:I,logits)
  }
 }
 const pair=ramp(u,1.6,1.83)*(1-ramp(u,2,2.16));
 for(let p=0;p<3;p++)math('R('+p+')\\,'+(p===2?'q_2':'k_'+p),310+490*p,651,43,[C,M,Y][p],pair);
 math(tex`(R(2)\,q_2)^\top(R(0)\,k_0)=\cos(2)\approx-0.416`,800,780,49,I,ramp(u,1.85,2)*(1-ramp(u,2,2.16)))
}

// Illustrate two forward-process marginals from the same reference mask.
// Keep the noise draw fixed so only the scheduled signal level changes.
const maskViews=new Map();
function trainingMask(t){
 if(maskViews.has(t))return maskViews.get(t);
 const frame=document.createElement('canvas');
 frame.width=frame.height=64;
 const ctx=frame.getContext('2d'),pixels=ctx.createImageData(64,64);
 let abar=1,seed=195;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296;
 for(let j=0;j<=t;j++)abar*=1-(.0001+(.02-.0001)*j/199);
 for(let j=0;j<4096;j++){
  const v=fiveMask[j>>6][j%64]==='1'?1:-1;
  const noise=Math.sqrt(-2*Math.log(random()))*cos(TAU*random());
  const z=t===-1?noise:v*Math.sqrt(abar)+noise*Math.sqrt(1-abar);
  const a=4*j;
  pixels.data[a]=pixels.data[a+1]=pixels.data[a+2]=127.5*(1+z);
  pixels.data[a+3]=255
 }
 ctx.putImageData(pixels,0,0);maskViews.set(t,frame);return frame
}
function campTime(u){
 const ctx=campFrame(),a=on(u,1),b=on(u,2);
 ctx.imageSmoothingEnabled=false;
 code(115,86,'digit = torch.tensor([5, 5])',36,I);
 code(115,144,'t = torch.tensor([199, 20])',36,I);
 code(115,209,'z = pe(t, 128)',36,C);
 code(115,267,'z = torch.cat((z[:, 1::2], z[:, 0::2]), -1)',36,C,a);
 code(115,325,'e = time_mlp(z) + label_emb(digit)',36,Y,b);
 num(1445,209,'[2, 128]',34,C,1,'end');
 num(1445,267,'[2, 128]',34,C,a,'end');
 num(1445,325,'[2, 128]',34,Y,b,'end');
 line(115,385,1485,385,G);
 for(const [j,t] of [199,20].entries()){
  const y=515+210*j,shift=smooth(a);
  ctx.drawImage(trainingMask(t),130,y-84,168,168);
  num(420,y,'t = '+t,34,I);
  const dx=mix(6.9,4.1,smooth(ramp(b,0,.63))),start=560;
  for(let i=0;i<128;i++){
   const pair=Math.floor(i/2),cosine=!!(i%2),dest=pair+(cosine?0:64);
   const angle=t*10000**(-pair/64);
   const val=cosine?cos(angle):sin(angle);
   const x=start+mix(i+.5,dest+.5,shift)*dx+(cosine?0:22)*shift;
   const cy=y+(cosine?-1:1)*32*sin(Math.PI*shift);
   line(x,cy,x,cy-val*60,cosine?P:C,dx*.62);
  }
  line(start,y,start+dx*128+22*shift,y,M,1.3,.7);
  if(j===0){
   for(const [k,name,color] of [[0,'cos',P],[1,'sin',C]]){
    label(start+dx*(32+64*k)+22*k,427,name,29,color,past(u,1))
   }
  }
  arrow(1142,y,1205,y,Y,4,ramp(b,.58,.82));
  math('f(z_{'+j+'})+E(5)',1355,y,39,Y,ramp(b,.7,1))
 }
}

function condition(u){
 const a=on(u,1),b=on(u,2);
 code(118,77,'z = pe(1000 * t, 32)',36,C);
 code(118,139,'z = torch.cat((z[:, 0::2], z[:, 1::2]), -1)',36,C);
 code(118,201,'bias = proj(mlp(z))',36,I,a);
 code(118,263,'out = h + bias[:, :, None, None]',36,I,b);
 num(1290,77,'[2, 32]',34,C);num(1290,139,'[2, 32]',34,C);
 num(1290,201,'[2, 64]',34,M,a);num(1290,263,'[2, 64, 14, 14]',34,Y,b);
 line(115,317,1485,317,G);
 for(let j=0;j<2;j++){
  const x=435+730*j,c=j?P:C;
  num(x-161,415,'t = '+(j?'0.75':'0.25'),33,c);
  seq(32,i=>{const v=i<16?sin((j?750:250)*rates(32)[i]):cos((j?750:250)*rates(32)[i-16]);rect(x-40+10*i,393,8,47,v>0?c:I,.16+.82*abs(v))});
  math('b_{'+j+',\\,0}',x-161,613,48,c,a);
  arrow(x-84,614,x-6,614,c,4,b);
  for(let i=0;i<196;i++)rect(x+19+(i%14)*18,493+Math.floor(i/14)*18,16,16,c,b*.75);
 }
}
