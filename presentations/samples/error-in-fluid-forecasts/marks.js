'use strict';
const ink='#f2f0e9', muted='#bdbbb5',rule='#494946', gold='#ffd54a', cool='#86d8ca', rose='#efafd0', bad='#ff817b',ground='#111111';
const min=Math.min,max=Math.max,abs=Math.abs,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,p)=>a+(b-a)*clamp(p),soft=p=>clamp(p)**2*(3-2*clamp(p));
const ramp=(p,a,b)=>soft((p-a)/(b-a)),fadeIn=(p,t)=>ramp(p,t-.44,t),fadeOut=(p,t)=>1-ramp(p,t,t+.44);
const vis=(p,a,b=a)=>min(fadeIn(p,a),fadeOut(p,b));
const pct=(x,d=2)=>(100*x).toFixed(d)+'%',fmt=(x,d=2)=>x.toFixed(d).replace('-','−');
const tex=String.raw;
const painters={},stage={};
function witnessTag(g,x,y,size=31,a=1) {
 const s=.31*size;
 g.rect(x-s,y-s,2*s,2*s,gold,3,a);
 g.mark('1.875°N, 120.875°W',x+size*.76,y,size,ink,'left',a);
}
const references=TalkSources.collect(HOLDS);
const color=(palette,t)=>{
  t=clamp(t)*(palette.length-1);const lo=min(Math.floor(t),palette.length-2);
  return palette[lo].map((x,j)=>Math.round(mix(x,palette[lo+1][j],t-lo)));
};
const oceanTone=[[17,29,56],[28,59,99],[39,98,140],[58,151,175],[106,196,188],[211,224,165],[248,185,95],[232,97,74],[135,37,70]];
const driftTone=[[16,29,57],[25,61,98],[30,109,144],[72,158,173],[142,211,187],[240,230,170],[249,177,87],[226,89,66],[148,30,72]];
const signTone=[[251,129,118],[191,83,99],[110,52,78],[56,36,52],[24,25,29],[27,57,62],[37,106,115],[66,171,166],[147,234,215]];
const rgb=(s,t)=>'rgb('+color(s,t).join(',')+')';
function bitmap(w,h,pixel){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d'),im=ctx.createImageData(w,h);
  for(let k=0;k<w*h;k++){
    const v=pixel(k%w,Math.floor(k/w));
    im.data[4*k]=v[0];im.data[4*k+1]=v[1];im.data[4*k+2]=v[2];im.data[4*k+3]=255;
  }
  ctx.putImageData(im,0,0);return cv;
}
function layer(node){
 const sheet=document.getElementById(node),canvas=sheet.querySelector('canvas');
 const ctx=canvas.getContext('2d'),labels=sheet.querySelector('.labels'),refs=sheet.querySelector('.sources');
 let n=0,washAlpha=1;const marks=[];
 function wash(a,fn){
    const prior=washAlpha,baseline=ctx.globalAlpha;
    try{washAlpha*=a;ctx.globalAlpha*=a;fn()}finally{washAlpha=prior;ctx.globalAlpha=baseline}
 }
 const reset=()=>{n=0;refs.hidden=true;ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,1600,900);ctx.globalAlpha=1;ctx.lineCap='round'};
 function mark(str,x,y,h=40,c=ink,align='center',alpha=1,shape='text',weight=400){
   alpha*=washAlpha;if(alpha<=.001)return;
   let m=marks[n++];
   if(!m){m=document.createElement('span');marks.push(m);labels.append(m)}
   const key=shape+':'+str;
   if(m.key!==key){
     m.key=key;m.className='mark '+shape;
     if(shape==='math')katex.render(str,m,{displayMode:true,output:'htmlAndMathml',trust:false,throwOnError:true});
     else m.textContent=str;
   }
   m.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+h+'px;color:'+c+';text-align:'+align+';font-weight:'+weight+';opacity:'+alpha+';transform:translate('+(align==='left'?0:align==='right'?-100:-50)+'%,-50%)';
 }
 const eq=(t,x,y,h=48,c=ink,a=1,align='center')=>mark(t,x,y,h,c,align,a,'math');
 const heavy=(t,x,y,h=48,c=ink,a=1,align='center')=>mark(t,x,y,h,c,align,a,'text',600);
 const finish=()=>{for(let i=n;i<marks.length;i++)marks[i].style.display='none'};
 function draw(a,fn){if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);fn(ctx);ctx.restore()}
 function line(points,c=rule,w=3,a=1,dash=[]){
   draw(a,g=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke()});
 }
 const bar=(x,y,w,h,c=ink,a=1)=>draw(a,g=>{g.fillStyle=c;g.fillRect(x,y,w,h)});
 const rect=(x,y,w,h,c=ink,s=3,a=1)=>draw(a,g=>{g.strokeStyle=c;g.lineWidth=s;g.strokeRect(x,y,w,h)});
 const point=(x,y,r=8,c=ink,a=1,form='circle')=>draw(a,g=>{g.fillStyle=c;g.beginPath();
   if(form==='square')g.rect(x-r,y-r,2*r,2*r);else if(form==='diamond'){g.moveTo(x,y-1.32*r);g.lineTo(x+r,y);g.lineTo(x,y+1.32*r);g.lineTo(x-r,y);g.closePath()}else g.arc(x,y,r,0,2*Math.PI);g.fill()});
 function scale(x,y,width,palette,lo,hi,a=1,mid=''){
   draw(a,g=>{const grad=g.createLinearGradient(x,y,x+width,y);palette.forEach((c,i)=>grad.addColorStop(i/(palette.length-1),'rgb('+c.join(',')+')'));g.fillStyle=grad;g.fillRect(x,y-9,width,18)});
   mark(lo,x-20,y,29,ink,'right',a);mark(hi,x+width+20,y,29,ink,'left',a);
   if(mid)mark(mid,x+width/2,y+39,27,muted,'center',a);
 }
 function segment(points,fraction,c,w=5,a=1,dash=[]){
    const t=(points.length-1)*clamp(fraction),k=Math.floor(t),ids=points.slice(0,k+1);
    if(k<points.length-1){const p=points[k],q=points[k+1];ids.push([mix(p[0],q[0],t-k),mix(p[1],q[1],t-k)])}
    line(ids,c,w,a,dash);
    return ids[ids.length-1];
 }
 function arrow(x1,y1,x2,y2,c=ink,w=4,a=1){
   const t=Math.atan2(y2-y1,x2-x1),s=14;
   line([[x1,y1],[x2,y2]],c,w,a);line([[x2-s*Math.cos(t-.55),y2-s*Math.sin(t-.55)],[x2,y2],[x2-s*Math.cos(t+.55),y2-s*Math.sin(t+.55)]],c,w,a)
 }
 const drawImage=(img,x,y,w,h,a=1,smooth=false)=>draw(a,g=>{g.imageSmoothingEnabled=smooth;g.drawImage(img,x,y,w,h)});
 const api={sheet,ctx,labels,refs,reset,wash,mark,eq,heavy,finish,draw,line,bar,rect,point,scale,segment,arrow,drawImage};
 return api;
}
const display=[layer('first'),layer('second')];
painters.refs=(g,p)=>{
 const page=Math.round(p)-54;
 g.heavy('References and credits',92,73,52,ink,1,'left');
 g.mark((page+1)+' / 2',1490,73,31,muted,'right');
 if(g.refs.dataset.page!==String(page)){
  TalkSources.render(g.refs,references.slice(page*8,(page+1)*8),{columns:2,start:page*8+1});
  g.refs.dataset.page=page;
 }
 g.refs.hidden=false;
 g.line([[92,655],[1507,655]],rule,2);
 const notes=page===0?
 ['NOAA NCEI, final OISST v2.1, Huang et al. (2021). Retrospective teaching analysis.','Crops, colors and forecasts are ours. No NOAA warranty or endorsement.']:
 ['Ohana et al., The Well (CC BY 4.0). We selected frames, projected rows and changed color scales.','Fira Sans and KaTeX fonts (OFL); KaTeX (MIT). The license texts are in the local bundle.'];
 notes.forEach((s,i)=>g.mark(s,95,699+i*41,25,muted,'left'));
};
