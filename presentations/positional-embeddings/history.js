'use strict';
// Each invention appears as evidence from its own paper, alone on its slide.
const papers={
 transformer:['transformer.png','Figure 1 of the 2017 Transformer paper, the full encoder and decoder. Positional encodings join the embeddings at the bottom.'],
 rope:['rope.png','Figure 1 of the RoFormer paper. Position multiplies a constant angle and rotates each pair of query and key channels.'],
 alibi:['alibi.png','ALiBi paper, extrapolation after training on 1,024 tokens. Sinusoidal and rotary perplexity rise steeply with input length. ALiBi stays flat.'],
 cells:['cells.jpg','HeLa cells under a microscope, from the U-Net paper.'],
 segmented:['cells-unet.jpg','The same cells with the U-Net result as colored masks and manual ground truth as yellow borders.'],
 ddpm:['ddpm.png','Progressive CIFAR-10 generation from the DDPM paper.'],
 flow:['flow.png','ImageNet 64 sample paths from the flow matching paper, from noise to image.'],
 neurips:['logos/neurips.png','NeurIPS logo.'],
 iclr:['logos/iclr.png','ICLR logo.'],
 miccai:['logos/miccai.png','MICCAI Society logo.'],
 elsevier:['logos/elsevier.png','Elsevier logo.'],
 google:['logos/google.png','Google logo.'],
 toronto:['logos/toronto.png','University of Toronto logo.'],
 zhuiyi:['logos/zhuiyi.png','Zhuiyi Technology logo.'],
 uw:['logos/uw.png','University of Washington logo.'],
 facebook:['logos/facebook.png','Facebook logo.'],
 ai2:['logos/ai2.png','Allen Institute for AI logo.'],
 freiburg:['logos/freiburg.png','University of Freiburg logo.'],
 berkeley:['logos/berkeley.png','UC Berkeley logo.'],
 meta:['logos/meta.png','Meta logo.'],
 weizmann:['logos/weizmann.png','Weizmann Institute of Science logo.']
};
const paperImages={};
function mountPapers(redraw){
 for(const id of Object.keys(papers)){
  const image=document.getElementById('paper-'+id);
  paperImages[id]=image;
  if(!image.complete)image.addEventListener('load',redraw,{once:true})
 }
 redraw()
}
function paperFrame(){
 const ctx=field.getContext('2d');
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,1600,900);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';return ctx
}
const paperBox={x:80,y:90,w:850,h:710};
function fitted(id){
 const im=paperImages[id],{x,y,w,h}=paperBox,k=Math.min(w/im.naturalWidth,h/im.naturalHeight);
 return [x+(w-k*im.naturalWidth)/2,y+(h-k*im.naturalHeight)/2,k*im.naturalWidth,k*im.naturalHeight]
}
const loaded=id=>paperImages[id]?.naturalWidth>0;
function paper(ctx,id,alpha){
 if(alpha<=0||!loaded(id))return;
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(paperImages[id],...fitted(id));ctx.restore()
}
// Marks keep their own colors on a white tile. The two reversed marks sit on their university's color.
// Long wordmarks get more width so their small lettering stays readable.
const markWidth={uw:330,weizmann:330,freiburg:300,berkeley:270};
const markScale=(id,h)=>Math.min((markWidth[id]||216)/paperImages[id].naturalWidth,(h-36)/paperImages[id].naturalHeight);
const tileColor={toronto:'#1e3765',uw:'#4b2e83'};
// Fade a finished picture under the stage color, so its layers never show through each other.
function veil(ctx,x,y,w,h,alpha){
 if(alpha>=1)return;
 ctx.save();ctx.globalAlpha=1-alpha;ctx.fillStyle=B;ctx.fillRect(x,y,w,h);ctx.restore()
}
function markTile(ctx,id,x,y,h,alpha){
 const im=paperImages[id];
 if(!loaded(id))return 0;
 const k=markScale(id,h),w=k*im.naturalWidth,t=k*im.naturalHeight;
 ctx.fillStyle=tileColor[id]||'#fff';
 ctx.beginPath();ctx.roundRect(x,y,w+40,h,8);ctx.fill();
 ctx.drawImage(im,x+20,y+(h-t)/2,w,t);veil(ctx,x-1,y-1,w+42,h+2,alpha);return w+40
}
// One invention per slide. The venue comes first, with the organizations below it.
function invention(ctx,{year,name,people,venue,published,orgs},alpha){
 if(alpha<=0)return;
 const x=990;
 num(x,196,year,46,Y,alpha,'start');
 label(x,264,name,70,I,alpha,'start',600);
 label(x,332,people,34,I,alpha*.86,'start');
 const w=markTile(ctx,venue,x,398,132,alpha);
 if(published)label(x+w+24,464,published,34,M,alpha,'start');
 let left=x,top=566;
 for(const id of orgs){
  if(!loaded(id))continue;
  const wide=paperImages[id].naturalWidth*markScale(id,104)+40;
  if(left>x&&left+wide>1530){left=x;top+=120}
  left+=markTile(ctx,id,left,top,104,alpha)+16
 }
}
const inventions={
 transformer:{year:'2017',name:'Transformer',people:'Vaswani et al.',venue:'neurips',orgs:['google','toronto']},
 rope:{year:'2021',name:'RoPE',people:'Su et al.',venue:'elsevier',published:'Neurocomputing 2024',orgs:['zhuiyi']},
 alibi:{year:'2021',name:'ALiBi',people:'Press et al.',venue:'iclr',published:'2022',orgs:['uw','facebook','ai2']},
 unet:{year:'2015',name:'U-Net',people:'Ronneberger et al.',venue:'miccai',orgs:['freiburg']},
 ddpm:{year:'2020',name:'DDPM',people:'Ho, Jain and Abbeel',venue:'neurips',orgs:['berkeley']},
 flow:{year:'2022',name:'Flow matching',people:'Lipman et al.',venue:'iclr',published:'2023',orgs:['meta','weizmann']}
};
let coveredPlot;
function origins(u){
 if(!coveredPlot){coveredPlot=document.createElement('canvas');coveredPlot.width=1400;coveredPlot.height=1095}
 const ctx=paperFrame(),zoom=smooth(on(u,1)),rope=on(u,2),alibi=on(u,3),sweep=smooth(on(u,4));
 // Move from the whole architecture to the one place where position enters.
 const first=1-ramp(rope,0,.3);
 if(first>0&&loaded('transformer')){
  const [x,y,w,h]=fitted('transformer'),b=paperBox,k=mix(1,3.6,zoom);
  const px=x+w*.215,py=y+h*.795,cx=mix(px,b.x+b.w/2,zoom),cy=mix(py,b.y+b.h/2,zoom);
  const left=mix(x,b.x,zoom),right=mix(x+w,b.x+b.w,zoom);
  ctx.save();ctx.beginPath();ctx.rect(left,b.y,right-left,b.h);ctx.clip();
  ctx.fillStyle='#fff';ctx.fillRect(left,b.y,right-left,b.h);
  ctx.drawImage(paperImages.transformer,cx-(px-x)*k,cy-(py-y)*k,w*k,h*k);ctx.restore();veil(ctx,left-1,b.y-1,right-left+2,b.h+2,first)
 }
 const second=ramp(rope,.46,.86)*(1-ramp(alibi,0,.3));
 paper(ctx,'rope',second);
 const plot=ramp(alibi,.46,.86);
 // Hold the curves back until the class has predicted them. Compose the covered
 // figure first so nothing shows through while it fades in.
 if(plot>0&&loaded('alibi')){
  const im=paperImages.alibi,c=coveredPlot.getContext('2d'),edge=mix(256,1341,sweep);
  c.globalCompositeOperation='source-over';c.drawImage(im,0,0);c.fillStyle='#fff';
  c.save();c.beginPath();c.rect(edge,166,1341-edge,740);c.rect(861,179,462,353);c.clip('evenodd');
  if(sweep<1)c.fillRect(edge,166,1341-edge,740);c.restore();
  ctx.save();ctx.globalAlpha=plot;ctx.drawImage(coveredPlot,...fitted('alibi'));ctx.restore()
 }
 invention(ctx,inventions.transformer,first);invention(ctx,inventions.rope,second);invention(ctx,inventions.alibi,plot)
}
function lineage(u){
 const ctx=paperFrame(),masks=on(u,1),ddpm=on(u,2),flow=on(u,3);
 const cells=1-ramp(ddpm,0,.13);
 if(cells>0){paper(ctx,'cells',cells);paper(ctx,'segmented',smooth(masks)*cells)}
 // Sixteen published samples denoise in place. Each frame is one column of the figure.
 const show=ramp(ddpm,.19,.32)*(1-ramp(flow,0,.15));
 if(show>0&&loaded('ddpm')){
  const at=19*ramp(ddpm,.36,.97),j=Math.min(18,Math.floor(at)),part=at-j,s=172,x0=155,y0=95;
  for(let n=0;n<16;n++){
   const x=x0+(n%4)*(s+7),y=y0+Math.floor(n/4)*(s+7);
   for(const [col,a] of [[j,1],[j+1,part]]){
    if(a<=0)continue;ctx.globalAlpha=show*a;ctx.drawImage(paperImages.ddpm,34*col,34*n,32,32,x,y,s,s)
   }
  }
  ctx.globalAlpha=1
 }
 const path=ramp(flow,.22,.36);
 if(path>0&&loaded('flow')){
  // Six published times per row. Reveal them in order and never blend across time.
  for(let n=0;n<3;n++)for(let c=0;c<6;c++){
   const a=path*ramp(flow,.38+.1*c,.47+.1*c);
   if(a<=0)continue;ctx.globalAlpha=a;ctx.drawImage(paperImages.flow,2+66*c,2+66*n,64,64,82+142*c,205+142*n,136,136)
  }
  ctx.globalAlpha=1;
  arrow(82,684,928,684,Y,4,path);math('t=0',116,734,42,Y,path);math('t=1',892,734,42,Y,path)
 }
 invention(ctx,inventions.unet,ramp(masks,.5,1)*cells);invention(ctx,inventions.ddpm,show);invention(ctx,inventions.flow,path)
}
// Three results from earlier slides, first as they failed and then with the change that fixed each.
function limits(u){
 const ctx=paperFrame(),k=on(u,1),[longer,wake,mixing]=[0,.34,.68].map(t=>ramp(k,t,t+.32));
 const swap=(x,was,now,t)=>{num(x,668,was,37,I,1-ramp(t,0,.35));num(x,668,now,37,Y,ramp(t,.45,.85))};
 if(loaded('alibi')){
  const w=480,s=w/1400,x=50,y=170;
  ctx.drawImage(paperImages.alibi,x,y,w,1095*s);
  svg+='<rect x="'+(x+238*s)+'" y="'+(y+822*s)+'" width="'+1116*s+'" height="'+66*s+'" rx="8" fill="none" stroke="#b38600" stroke-width="5" opacity="'+smooth(longer)+'"/>'
 }
 swap(290,'pe(p, D)','ALiBi',longer);
 // The clock at rate 0.001, after time has run from zero to one.
 const angle=.001*mix(1,1000,smooth(wake));
 math('\\omega=0.001',800,190,40,M);circle(800,400,142);arc(800,400,142,0,angle,C,6);hand(800,400,122,angle,I);
 swap(800,'pe(t, 32)','pe(1000 * t, 32)',wake);
 // Shrink only the negative entries. At the end this is ReLU.
 const kept=1-smooth(mixing);
 for(const [j,order] of [[0,1,2],[2,1,0]].entries()){
  const mean=order.map((w,i)=>wordValue[w]+sin(i)).reduce((sum,v)=>sum+(v<0?v*kept:v),0)/3,y=250+190*j;
  order.forEach((w,i)=>label(1190+120*i,y,nouns[w],40,I,1,'middle',600));
  num(1310,y+74,fmt(mean,4),50,!j&&mixing>.5?Y:C)
 }
 swap(1310,'h.mean(dim=1)','h.relu().mean(dim=1)',mixing)
}
