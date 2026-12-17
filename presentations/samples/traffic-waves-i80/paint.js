(() => {
'use strict';
const canvas=document.getElementById('plot'),g=canvas.getContext('2d',{alpha:false});
const math=document.getElementById('math');
const tau=2*Math.PI,lerp=(u,v,t)=>u+(v-u)*t,lim=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),mix=(c,d,t)=>{
 if(c===d)return c;
 const rgb=[1,3,5].map(j=>Math.round(lerp(parseInt(c.slice(j,j+2),16),parseInt(d.slice(j,j+2),16),t)));
 return 'rgb('+rgb.join(',')+')';
};
const sm=t=>lim(t)**2*(3-2*lim(t));
function fill(x,y,w,h,r,c){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
}
function shape(c,points) {
 g.fillStyle=c;g.beginPath();
 for(const [x,y] of points)g.lineTo(x,y);
 g.closePath();g.fill();
}
const texture=(()=>{
 const tile=document.createElement('canvas');tile.width=tile.height=303;
 const t=tile.getContext('2d'),im=t.createImageData(303,303);let state=748;
 for(let i=0;i<im.data.length;i+=4){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   const a=state%255;
   im.data[i]=im.data[i+1]=im.data[i+2]=a;im.data[i+3]=255;
 }
 t.putImageData(im,0,0);return g.createPattern(tile,'repeat');
})();
function dust(x,y,w,h,a){g.save();g.globalAlpha*=a;g.fillStyle=texture;g.fillRect(x,y,w,h);g.restore()}
function road(l,y,r,h,rich) {
 g.save();
 const a=y-h/2,b=y+h/2,w=r-l;
 g.beginPath();g.rect(l,a-44*rich,w,h+88*rich);g.clip();
 if(rich>0){
  g.save();g.globalAlpha*=rich;
  const tint=g.createLinearGradient(0,a-44,0,b+44);
  for(const [t,c] of [[0,'#111111'],[.14,'#242827'],[.86,'#242827'],[1,'#111111']])tint.addColorStop(t,c);
  g.fillStyle=tint;g.fillRect(l,a-44,w,h+88);g.restore();
 }
 const asphalt=g.createLinearGradient(0,a,0,b);
 for(const [t,c] of [[0,'#282b2c'],[.18,'#232628'],[.36,'#1e2222'],[.51,'#2b2e30'],[.63,'#1f2323'],[.82,'#252826'],[1,'#232423']])asphalt.addColorStop(t,c);
 g.fillStyle=asphalt;g.fillRect(l,a,w,h);
 for(const Y of [a+2,b-2]){
   g.fillStyle=rich>.1?'#a7aca4':'#77817d';
   const step=h*1.35;
   const x0=748-Math.ceil((748-l+step)/step)*step;
   for(let x=x0;x<r;x+=step)g.fillRect(x,Y-h*.017,h*.53,h*.034);
 }
 if(rich>0){
  g.save();g.globalAlpha*=rich;
  for(const y0 of [a+11,b-11])for(let x=-122;x<r+80;x+=293.5){
    fill(x,y0-2,8,4,1,'#b1ad9e');fill(x+1,y0,6,1.5,1,'#404448');
  }
  g.globalAlpha*=.28;g.strokeStyle='#121415';g.lineWidth=1.35;
  for(let j=0;j<6;j++){
   g.beginPath();const y0=a+(j<3?.29:.67)*h+(j%3-1)*3.6;g.moveTo(l,y0);
   g.bezierCurveTo(340,y0-10,1020,y0+10,r,y0+7);g.stroke();
  }
  g.restore();dust(l,a-15,w,h+30,rich*.084);
 }
 g.restore();
}
function car(x,y,s,c,striped){
 g.save();g.translate(x,y);g.scale(s/100,s/100);
 const near=s>=40;
 if(near){
  fill(-100,-22,103,50,12,'rgba(0,0,0,.40)');
  fill(-103,-23,106,46,12,'rgba(0,0,0,.46)');
  for(const u of [-83,-28])for(const v of [-24.5,18])fill(u,v,16,6.5,2,'#101313');
 }
 fill(-100,-23,100,46,10,c);
 if(near){
  const sheen=g.createLinearGradient(0,-23,0,23);
  for(const [t,a] of [[0,'rgba(255,255,255,.67)'],[.12,'rgba(255,255,255,.28)'],[.38,'rgba(255,255,255,0)'],[.8,'rgba(0,0,0,.12)'],[1,'rgba(0,0,0,.47)']])sheen.addColorStop(t,a);
  fill(-100,-23,100,46,10,sheen);
  for(const side of [-1,1]){
   shape('#202d2e',[[-79,side*19],[-61,side*11],[-43,side*11],[-26,side*19]]);
   fill(-52,side*18-2,2,4,0,c);fill(-33,side*23-2,6,4,1,c);
   fill(-9,side*15-2.5,7,5,1.5,'#fff7db');fill(-99,side*14-3,4,6,2,'#cf574f');
  }
  fill(-95,-12,7,24,2,'#00000019');fill(-16,-13,8,26,2,'#00000012');
 }
 if(striped)for(const h of [-9,2])fill(-99,h,98,7,1,'#f3fff8');
 shape('#162828',[[-27,-17],[-26,15],[-42,11],[-42,-11]]);
 shape('#223436',[[-80,-16],[-80,16],[-68,11],[-68,-11]]);
 if(near){
  shape('#364947',[[-27,-15],[-27,-5],[-41,4],[-41,-10]]);
  shape('#485c5b',[[-79,-14],[-79,-5],[-69,-9]]);
  fill(-3,-8,2,16,1,'#5b6963');
 }
 g.restore();
}
function primitive(o,alpha=1){
 if(alpha<=.002)return;
 const [x,y,a,b,w,v]=o.a;
 g.save();g.globalAlpha=alpha;g.lineJoin='round';g.lineCap='round';g.fillStyle=g.strokeStyle=o.c;
 switch(o.kind){
 case 'paper':{
  const shade=g.createRadialGradient(800,484,42,800,484,740);
  shade.addColorStop(0,'#1d2120');shade.addColorStop(1,'#111111');
  g.fillStyle=shade;g.fillRect(0,0,1600,900);dust(0,0,1600,900,.016);break;
 }
 case 'road':road(x,y,a,b,w);break;
 case 'car':car(x,y,a,o.c,o.d.special);break;
 case 'text':
  g.font=o.d.weight+' '+a+'px "Fira Sans",sans-serif';
  g.textAlign=o.d.align;g.textBaseline='middle';g.fillText(o.v,x,y);break;
 case 'box':fill(x,y,a,b,w,o.c);break;
 case 'dot':case 'ring':
  g.beginPath();g.arc(x,y,a,0,tau);
  if(o.kind==='dot')g.fill();else{g.lineWidth=b;g.stroke()}break;
 case 'line':case 'arrow':{
  g.lineWidth=w;g.setLineDash(o.d.dash||[]);
  const ang=Math.atan2(b-y,a-x),dx=Math.cos(ang),dy=Math.sin(ang),tip=v||0;
  g.beginPath();g.moveTo(x,y);g.lineTo(a-dx*tip*.75,b-dy*tip*.75);g.stroke();
  if(tip)shape(o.c,[[a,b],[a-dx*tip-dy*.6*tip,b-dy*tip+dx*.6*tip],[a-dx*tip+dy*.6*tip,b-dy*tip-dx*.6*tip]]);
  break;
 }
 case 'curve':
  g.lineWidth=o.d.w;g.setLineDash(o.d.dash);g.beginPath();
  for(const point of o.d.coords)g.lineTo(...point);g.stroke();break;
 }
 g.restore();
}
const same=(a,b)=>a&&b&&(
 a.kind===b.kind&&a.v===b.v&&(JSON.stringify(a.d)===JSON.stringify(b.d)||a.kind==='text'&&a.d.weight===b.d.weight)||
 a.kind==='curve'&&b.kind==='arrow'&&a.k.startsWith('trajectory')||
 a.kind==='ring'&&b.kind==='dot'&&a.k.startsWith('d')
);
function rule(a,b,t){
 if(t<=0)return a;
 if(t>=1)return b;
 const c=mix(a.c,b.c,t);
 if(a.kind==='curve'&&b.kind==='arrow'){
   const [x,y,X,Y,w]=b.a,u=a.d.coords,p0=u[0][0],dist=u.at(-1)[0]-p0;
   const coords=u.map(([xx,yy])=>[lerp(xx,lerp(x,X,(xx-p0)/dist),t),lerp(yy,y,t)]);
   return {...a,c,d:{...a.d,w:lerp(a.d.w,w,t),coords}};
 }
 if(a.kind==='ring'&&b.kind==='dot')b={...b,a:[b.a[0],b.a[1],b.a[2]*.5,b.a[2]]};
 const v=a.a.map((e,i)=>lerp(e,b.a[i],t));
 if(a.kind==='text'&&a.d.align!==b.d.align){
   const dx=o=>{
    g.font=o.d.weight+' '+o.a[2]+'px "Fira Sans",sans-serif';
    const width=g.measureText(o.v).width;
    return o.a[0]+(o.d.align==='center'?0:o.d.align==='left'?width/2:-width/2);
   };
   v[0]=lerp(dx(a),dx(b),t);
   return {...a,c,a:v,d:{...a.d,align:'center'}};
 }
 return {...a,a:v,c};
}
function bridge(before,after,p){
 const old=new Map(before.map(x=>[x.k,x])),next=new Map(after.map(x=>[x.k,x]));
 const t=sm((p-.12)/.73),leaving=1-sm(p/.44),entering=sm((p-.54)/.46);
 if(p<.5){
  for(const o of before){
   const v=next.get(o.k);
   if(same(o,v))primitive(rule(o,v,o.kind==='text'?sm((p-.36)/.28):t));else primitive(o,leaving);
  }
 }else{
  for(const v of after){
   const o=old.get(v.k);
   if(same(o,v))primitive(rule(o,v,o.kind==='text'?sm((p-.36)/.28):t));else primitive(v,entering);
  }
 }
}
let currentMath='';
function typeset(entries,fade){
 const key=JSON.stringify(entries);
 if(key!==currentMath){
  currentMath=key;math.replaceChildren();
  for(const {x,y,s,v}of entries){
   const div=document.createElement('div');
   Object.assign(div.style,{left:x+'px',top:y+'px',fontSize:s+'px'});
   katex.render(v,div,{displayMode:true,throwOnError:true,trust:false,strict:'error'});
   math.append(div);
  }
 }
 math.style.opacity=fade;
}
function view(a,b,p=0){
 g.fillStyle='#111111';g.fillRect(0,0,1600,900);
 if(b){
  bridge(a.items,b.items,p);
  if(JSON.stringify(a.math)===JSON.stringify(b.math))typeset(a.math,1);
  else typeset(p<.5?a.math:b.math,p<.5?1-sm(p/.41):sm((p-.58)/.42));
 }else{
  for(const o of a.items)primitive(o);
  typeset(a.math,1);
 }
}
window.Plate={view};
})();
