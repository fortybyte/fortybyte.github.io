'use strict';
const I='#f2f0e9',C='#86d8ca',Y='#ffd54a',P='#f3abc9',R='#ff897b',M='#bdbbb5',G='#494946',B='#111111';
const TAU=Math.PI*2,H=Math.PI/6,{sin,cos,abs,round,exp}=Math,clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),smooth=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,p)=>a+(b-a)*p,ramp=(u,a,b)=>clamp((u-a)/(b-a)),on=(u,k)=>ramp(u,k-1,k),past=(u,k)=>ramp(u,k-.55,k),fade=(u,k)=>1-ramp(u,k,k+.43),step=(u,k)=>past(u,k)*fade(u,k),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),tex=String.raw;
const fmt=(n,d=2)=>(abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−');
let svg='',html='';
const cache=new Map();
function math(t,x=800,y=430,z=55,c=I,a=1){
 if(a<=0)return;
 if(!cache.has(t))cache.set(t,katex.renderToString(t,{throwOnError:true,displayMode:true,trust:false}));
 html+='<div class="eq" style="left:'+x+'px;top:'+y+'px;font-size:'+z+'px;color:'+c+';opacity:'+a+'">'+cache.get(t)+'</div>'
}
function label(x,y,v,z=36,c=I,a=1,anchor='middle',w=400,mono=false){
 if(a<=0)return;
 svg+='<text class="ch'+(mono?' mono':'')+'" x="'+x+'" y="'+y+'" dy=".34em" text-anchor="'+anchor+'" font-weight="'+w+'" font-size="'+z+'" fill="'+c+'" opacity="'+a+'">'+String(v).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
}
function num(x,y,v,z=37,c=I,a=1,anchor='middle'){label(x,y,v,z,c,a,anchor,400,true)}
function path(d,c=C,w=3,a=1,fill='none',dash=''){if(a>0)svg+='<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'}
function line(x,y,X,Z,c=G,w=2,a=1,dash=''){path('M'+x+' '+y+'L'+X+' '+Z,c,w,a,'none',dash)}
function rect(x,y,w,h,c,a=1,rx=0){if(a>0&&w>0&&h>0)svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'" rx="'+rx+'"/>'}
function dot(x,y,r,c=C,a=1,fill=c,w=3){if(a>0)svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+a+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
function arrow(x,y,X,Z,c=C,w=5,a=1,dash=''){
 const d=Math.atan2(Z-y,X-x),r=12+w*1.5;
 line(x,y,X-r*.76*cos(d),Z-r*.76*sin(d),c,w,a,dash);
 path('M'+X+' '+Z+'l'+(-r*cos(d-.44))+' '+(-r*sin(d-.44))+'L'+(X-r*cos(d+.44))+' '+(Z-r*sin(d+.44))+'Z',c,1,a,c)
}
function arc(x,y,r,start,end,c=C,w=5,a=1){if(abs(end-start)>.0001)path(seq(101,i=>{let t=mix(start,end,i/100);return (i?'L':'M')+(x+r*cos(t))+' '+(y-r*sin(t))}).join(''),c,w,a)}
function bracket(x,X,y,c=C,a=1){path('M'+x+' '+(y-12)+'v12H'+X+'v-12',c,3,a)}
function circle(x,y,r,a=1){
 dot(x,y,r,G,a,'none',2.5);
 line(x-r-20,y,x+r+20,y,G,1.7,a);line(x,y-r-20,x,y+r+20,G,1.7,a);
 for(let j=0;j<12;j++)line(x+(r-9)*cos(j*H),y-(r-9)*sin(j*H),x+(r+9)*cos(j*H),y-(r+9)*sin(j*H),M,2,a*.72)
}
function hand(x,y,r,t,c,a=1,dash=''){arrow(x,y,x+r*cos(t),y-r*sin(t),c,6,a,dash)}
function rail(x,X,y,n,start=0,dx=1,a=1){
 line(x,y,X,y,G,3,a);seq(n,i=>{let px=mix(x,X,i/(n-1));line(px,y-9,px,y+9,M,2,a);num(px,y+43,start+i*dx,29,M,a)})
}
const nouns=['dog','bites','man'];
const rates=d=>seq(d/2,i=>10000**(-2*i/d));
const encode=(p,d=8)=>rates(d).flatMap(w=>[sin(w*p),cos(w*p)]);
const similarity=g=>rates(8).reduce((sum,w)=>sum+cos(w*g),0);
function bank(u,dialValue){
 const a=ramp(u,.55,1),b=on(u,2),z=on(u,3),p=dialValue??6;
 const slide=ramp(u,0,.54);
 math(tex`\omega_i=10\,000^{-2i/D}`,407,mix(274,107,slide),53);
 math(tex`e_i(p)=({\color{#86d8ca}\sin(p\omega_i)},\,{\color{#f3abc9}\cos(p\omega_i)})`,1110,mix(274,107,slide),46);
 math('D=8',mix(800,158,slide),mix(450,224,slide),44,M);
 for(let j=0;j<8;j++)rect(376+j*108,556,92,73,C,fade(u,0)*.38,4);
 const shown=p*b,coords=encode(shown);
 rates(8).forEach((w,i)=>{
  const x=350+334*i,y=433,r=105;
  math('\\omega_'+i+'='+w,x,237,39,C,a);
  const phase=w*p*b;
  dot(x,y,r,G,a,'none',2.5);
  line(x-r-4,y,x+r+4,y,G,1.5,a);line(x,y-r-4,x,y+r+4,G,1.5,a);
  arc(x,y,r,0,phase,C,4,b);
  line(x,y,x+r*cos(phase),y-r*sin(phase),C,3,a);
  dot(x+r*cos(phase),y-r*sin(phase),8,I,a);
  num(x,572,fmt(w*shown,3)+' rad',29,M,past(u,2));
  for(let j=0;j<2;j++)num(x-68+j*136,669,fmt(coords[2*i+j],3),33,j?P:C,past(u,2));
  bracket(x-126,x+126,712,C,past(u,2))
 });
 math('p='+fmt(shown,Number.isInteger(shown)?0:1),140,421,40,Y,b);math('PE(p)',151,667,35,C,past(u,2));
 label(245,787,'Token position',30,M,z,'end');num(1458,787,p,39,Y,z)
}


function waves(u){
 const a=on(u,1),p=mix(0,6,a),X=j=>310+17*j;
 math(tex`PE_{p,2i}=\sin(p\omega_i)`,410,108,48,C);
 math(tex`PE_{p,2i+1}=\cos(p\omega_i)`,1167,108,48,P);
 for(let i=0;i<2;i++){
  const w=rates(8)[i],y=347+i*289;
  math('\\omega_'+i+'='+w,149,y,37,I);
  line(X(0),y,X(66),y,G,2);
  for(let v of [-1,1]){num(265,y-v*92,v,25,M);line(X(0),y-v*92,X(66),y-v*92,G,1,.65,'5 8')}
  line(X(p),y-115,X(p),y+115,Y,3,a);
  for(let k=0;k<2;k++){
   const V=j=>y-92*(k?cos(j*w):sin(j*w)),color=k?P:C;
   path(seq(1057,j=>(j?'L':'M')+X(j/16)+' '+V(j/16)).join(''),color,3.5,1,'none',k?'10 7':'');
   dot(X(p),V(p),8,color,a,B,4)
  }
 }
 num(X(p),192,fmt(p,Number.isInteger(p)?0:1),31,Y,a);
 for(let i=0;i<7;i++)num(X(10*i),773,i*10,28,M);
 label(859,820,'Token position p',31,I)
}

