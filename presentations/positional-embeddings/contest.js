'use strict';

// Across the grid are 24 positions. Down it are 16 interleaved sin/cos channels.
const questionPixels=[
 '0011111100','0111111110','1110000111','1100000011',
 '0000000111','0000011110','0001111100','0001110000',
 '0001110000','0000000000','0001110000','0001110000'
];
function encodingGrid(amount,question){
 if(amount<=0)return;
 const top=mix(206,258,smooth(question));
 for(let p=0;p<24;p++){
  const alpha=ramp(amount,.45*p/23,.55+.45*p/23);
  if(!alpha)continue;
  const turn=smooth(ramp(question,.26*p/23,.7+.26*p/23));
  encode(p,16).forEach((value,j)=>{
   const x=513+24*p,y=top+24*j+1;
   const marked=questionPixels[j-2]?.[p-7]==='1';
   const shade=.09+.91*abs(value);
   rect(x,y,22,22,value<0?P:C,alpha*shade*(1-.82*turn),2);
   if(marked&&turn)rect(x,y,22,22,Y,alpha*turn,2)
  })
 }
 label(800,654,'Sinusoidal PE',43,I,ramp(amount,.55,1)*(1-ramp(question,0,.34)),'middle',600)
}
// The saved notebook contains the three isolated channels of the same validation
// image and a separate generation. The views below use the original figure axes.
function campFrame(){
 const ctx=field.getContext('2d');
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,1600,900);
 ctx.imageSmoothingEnabled=true;
 return ctx
}
function samplePanel(ctx,x,y,w,generated,mask,alpha=1){
 if(alpha<=0)return;
 const ids=generated?['generatedFive']:mask?['greenFive']:['redFive','greenFive','blueFive'];
 if(ids.some(id=>!$(id).naturalWidth))return;
 ctx.save();
 ctx.globalAlpha=alpha;
 for(const [j,id] of ids.entries()){
  if(j)ctx.globalCompositeOperation='lighter';
  ctx.drawImage($(id),mask?303:10,32,258,257,x,y,w,w);
 }
 ctx.restore()
}
// Use the actual PDF excerpt until the presenter cues the matching image.
function statement(ctx,id,u){
 const frame=$(id),opacity=1-ramp(u,.07,.62);
 if(opacity>0 && frame.naturalWidth){
  const w=1304,h=w*frame.naturalHeight/frame.naturalWidth;
  ctx.save();ctx.globalAlpha=opacity;
  ctx.drawImage(frame,800-w/2,450-h/2,w,h);ctx.restore()
 }
 return ramp(u,.37,.96)
}
function vision(u){
 const ctx=campFrame(),image=statement(ctx,'taskOne',u);
 const a=on(u,2),b=on(u,3);
 const move=smooth(ramp(a,0,.64)),w=mix(628,462,move),y=445-w/2;
 const x=mix(800,366,move)-w/2,left=mix(1234,1000,b)-w/2,op=ramp(a,.55,1);
 samplePanel(ctx,x,y,w,false,false,image);
 samplePanel(ctx,left,y,w,false,true,op);
 path('M'+left+' '+y+'h'+w+'v'+w+'h-'+w+'Z',G,2,op);
 arrow(x+w+46,445,left-46,445,M,4,op);
 label(1268,445,'+',58,M,past(u,3));
 label(1392,445,'5',182,I,past(u,3),'middle',600)
}
function diffusion(u){
 const ctx=campFrame(),image=statement(ctx,'taskTwo',u),a=on(u,2);
 const move=smooth(ramp(a,0,.67)),show=ramp(a,.55,1);
 const cy=440,w=mix(391,324,move);
 for(const [cx,generated,alpha] of [[mix(800,421,move),false,image],[1179,true,show]]){
  if(alpha<=0)continue;
  for(const mask of [false,true]){
   const x=cx+(mask?9:-w-9),y=cy-w/2;
   samplePanel(ctx,x,y,w,generated,mask,alpha);
   if(mask)path('M'+x+' '+y+'h'+w+'v'+w+'h-'+w+'Z',G,2,alpha)
  }
  label(cx,cy+w/2+72,generated?'Final sample':'Target style',39,generated?P:C,alpha,'middle',600)
 }
 num(800,139,'digit = 5',49,Y,image)
}

// Each pair records an improvement at a zero-based attempt index.
// Keep each plateau at its original length in attempts.
const baselineCycle=20;
const scoreScenarios=[
 {setup:60,speed:1,color:I,attempts:15,records:[[0,38.929429],[1,47.177429],[2,47.419714],[3,54.168286]]},
 {setup:45,speed:2,color:'#a8b4ff',attempts:15,records:[[0,55.263561],[4,72.015247],[5,72.796394],[6,73.90378],[7,74.70262]]},
 {setup:35,speed:4,color:P,offset:14,attempts:11,records:[[0,57.804583],[1,73.3345],[2,73.730201],[3,73.928753],[4,79.767814],[5,81.062786],[6,89.55292],[7,90.670843],[8,91.876853],[9,93.440094],[10,94.619143]]},
 {setup:28,speed:10,color:C,attempts:75,records:[[0,31.779143],[1,37.364857],[4,46.497143],[5,68.466286],[7,69.276],[10,71.919714],[11,72.849714],[16,74.058857],[22,74.749429],[23,75.596],[29,76.276],[32,76.929714],[35,78.284],[37,79.391714],[39,80.150857],[40,86.085714]]},
 {setup:10,speed:20,color:Y,offset:-14,attempts:62,records:[[0,72.684286],[1,75.39],[7,89.529143],[27,91.280857],[32,92.269714],[38,92.820286],[41,93.199143],[44,97.070857],[48,97.4],[54,97.858],[58,98.169143],[59,98.196286],[60,98.556]]}
];
function strategy(u){
 const x=m=>191+7.65*m,y=s=>684-8*(s-30);
 const others=ramp(u,.02,.93);
 svg+='<g role="img" aria-label="Projected best score out of 100 over time. Open circles mark the first working versions. Dashed horizontal lines carry forward a score after the last run. Speeds compare the number of runs per unit time with the baseline.">';
 for(let s=30;s<=100;s+=10){
  if(s>30)line(x(0),y(s),x(120),y(s),G,1.6,.73,'5 9');
  num(x(0)-30,y(s),s,31,M,1,'end')
 }
 for(let m=0;m<=120;m+=20){
  if(m)line(x(m),y(30),x(m),y(100),G,1.5,.6,'5 9');
  line(x(m),y(30),x(m),y(30)+10,M,2);
  num(x(m),y(30)+42,m,32,I)
 }
 arrow(x(0),y(30),x(0),y(100)-46,M,2.7);
 arrow(x(0),y(30),x(120)+74,y(30),M,2.7);
 svg+='<g transform="translate(61 393) rotate(-90)">';
 label(0,0,'Projected score',39,I,1,'middle',600);svg+='</g>';
 label(x(60),798,'Minutes since contest start',36,I);
 const guide=1-ramp(u,0,.08);
 if(guide>0){
  const early=scoreScenarios[1].setup,late=scoreScenarios[0].setup;
  path('M'+x(early)+' 443v-15H'+x(late)+'v15',Y,3,guide);
  label(x((early+late)/2),389,(late-early)+' min',34,Y,guide);
  for(const r of scoreScenarios.slice(0,2))line(x(r.setup),447,x(r.setup),y(r.records[0][1])-14,M,1.7,guide*.78,'4 8')
 }
 if(others>0&&others<1){
  const t=x(120*others);
  line(t,y(30),t,y(100),M,2,.6*ramp(others,0,.09)*(1-ramp(others,.94,1)),'6 7')
 }
 const drawn=[];
 for(const {setup,speed,color,records,attempts,offset=0} of scoreScenarios){
  const minute=speed<=2?120:120*others;
  if(minute<setup)continue;
  const stop=setup+(attempts-1)*baselineCycle/speed;
  const m=Math.min(minute,stop);
  let best=records[0][1],d='M'+x(setup)+' '+y(best);
  const spans=[];
  let left=setup;
  for(const [n,score] of records){
   const time=setup+n*baselineCycle/speed;
   if(time>m)break;
   if(n){
    spans.push([left,time,y(best)]);
    d+='H'+x(time)+'V'+y(score);
    left=time
   }
   best=score
  }
  const end=y(best),start=y(records[0][1]);
  svg+='<g data-speed="'+speed+'" data-setup="'+setup+'">';
  line(x(setup),y(30),x(setup),start,color,2,.6,'4 8');
  path(d+'H'+x(m),color,4.8);
  // Preserve both traces when two scores project onto the same pixels.
  spans.push([left,m,end]);
  for(const [a,b,cy] of spans){
   for(const [l,r,py,ink] of drawn){
    const from=x(Math.max(a,l)),to=x(Math.min(b,r));
    if(abs(cy-py)<4.8&&to-from>12)line(from+2,py,to-2,py,ink,4.8,1,'6 14')
   }
   drawn.push([a,b,cy,color])
  }
  dot(x(setup),start,8,color,1,B,4);
  if(minute>stop)line(x(stop),end,x(minute),end,color,2.5,.85,'6 8');
  const done=minute>=120;
  dot(x(m),end,done||minute>=stop?7:5,color);
  if(done){
   const show=speed<=2?1:ramp(u,.93,1);
   line(x(120)+(stop<120?0:14),end,1162,end+offset,color,2.4,show);
   num(1182,end+offset,round(best),42,color,show,'start');
   label(1273,end+offset,speed===1?'Baseline':speed+'× faster',32,I,show,'start')
  }
  svg+='</g>'
 }
 svg+='</g>'
}
// Both scenes draw the movable graph. The second moves one point after the class has working code.
function comparison(){}
function finish(u){graph.shift(on(u,1))}
