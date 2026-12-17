'use strict';
window.Optics=(()=>{
const INK='#f2f0e9',TEAL='#86d8ca',PINK='#f0a8c6',GOLD='#ffd54a',SOFT='#bdbbb5',BG='#111111',RULE='#505552',RED='#ff856f';
const D=Detector,I=D.pilot;
const box=(x0,y0,w,h)=>Array.from({length:w*h},(_,j)=>x0+j%w+11*(y0+Math.floor(j/w)));
const A=box(3,6,3,2),B=box(5,3,3,2),P=D.bitmap,U=[...A,...B],H=P.filter(j=>U.includes(j)),V=[...new Set([...P,...U])];
const masks={A,B,P,U,H,V};
const sum=(a,indices)=>indices.reduce((v,k)=>v+a[k],0);
const total=(name,data=I)=>{const ids=Array.isArray(name)?name:masks[name],F=sum(data.base,ids),L=sum(data.loss,ids);return {F,L,d:1000*L/F}};
const sort=a=>[...a].sort((u,v)=>u-v);
const qt=(a,f=.5)=>{const z=sort(a),p=(z.length-1)*f,i=Math.floor(p);return z[i]+(p-i)*((z[i+1]??z[i])-z[i])};
const fmt=(v,p=2)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:p,maximumFractionDigits:p}).replace('-','−');
const rate=(v,p=2)=>fmt(v,p)+' e⁻/s',ppt=(v,p=3)=>fmt(v,p)+' ppt';
const ksign=k=>k>0?'+'+k:fmt(k,0);
const xy=j=>[j%11,Math.floor(j/11)];
const pair=a=>'('+a.map(n=>fmt(n,2)).join(', ')+')';
const RGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(s,t,p)=>{const a=RGB(s),b=RGB(t);return '#'+a.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(b[i]-v)*p))).toString(16).padStart(2,'0')).join('')};
const stretch=v=>Math.min(1,Math.max(0,Math.asinh((v+2)/75)/Math.asinh(4402/75)));
function photo(v){const z=stretch(v);return z<.37?mix('#1a2022','#195861',z/.37):z<.7?mix('#195861','#58b4aa',(z-.37)/.33):mix('#58b4aa','#fff4d7',(z-.7)/.3)}
const drop=v=>mix('#171d20',v<0?'#ff85b2':'#a0f5de',Math.min(1,Math.abs(v)/22));
function centre(a,size){const ids=box((11-size)/2,(11-size)/2,size,size),w=ids.map(i=>Math.max(0,a[i]));return [0,1].map(j=>ids.reduce((v,i,n)=>v+xy(i)[j]*w[n],0)/w.reduce((a,b)=>a+b))}
let current;
function begin(alt){current={marks:new Map(),alt,vote:null,dial:null};return current}
function add(id,tag,attrs,words,z=2){if(current.marks.has(id))throw Error('Duplicate mark '+id);current.marks.set(id,{id,tag,attrs,words,z})}
function T(id,x,y,v,size=36,c=INK,anchor='start',weight=400){add(id,'text',{x,y,'font-size':size,fill:c,'text-anchor':anchor,'font-weight':weight,'dominant-baseline':'central'},String(v),6)}
function K(id,x,y,v,size=54,c=INK){add(id,'tex',{x,y,size,fill:c},v,7)}
function R(id,x,y,w,h,c,alpha=1,border='none',th=0,z=1){add(id,'rect',{x,y,width:w,height:h,fill:c,'fill-opacity':alpha,stroke:border,'stroke-width':th},null,z)}
function L(id,x1,y1,x2,y2,c=RULE,th=3,dash='',z=3){add(id,'line',{x1,x2,y1,y2,stroke:c,'stroke-width':th,'stroke-dasharray':dash||'none','stroke-linecap':'butt'},null,z)}
function O(id,x,y,r,c,border='none',th=0,z=4){add(id,'circle',{cx:x,cy:y,r,fill:c,stroke:border,'stroke-width':th},null,z)}
function SQ(id,x,y,size,c,stroke='none',sw=0){R(id,x-size*.5,y-size*.5,size,size,c,1,stroke,sw,4)}
function ballot(title,labels,spoken=labels){current.vote={title,labels,spoken}}
function dial(name,min,max,step,value,labels,aria){current.dial={name,min,max,step,value,labels,aria}}
function stamp(data,kind='base',X=117,Y=100,s=56,{ticks=true,zoom=11,focus=null,frame=false,prefix='det'}={}){
 const f=(11-zoom)/2,col=kind==='base'?photo:drop,vals=data[kind];
 const u=x=>X+(x-f+.5)*s,v=y=>Y+(zoom-1-y+f+.5)*s;
 for(const i of box(f,f,zoom,zoom)){
  const [x,y]=xy(i),g=Math.min(3,s*.025);
  R(prefix+i,u(x)-s/2+g/2,v(y)-s/2+g/2,s-g,s-g,col(vals[i]),focus&&!focus.includes(i)?.22:1,'none',0,0)
 }
 if(frame)R('rim',X,Y,s*zoom,s*zoom,'none',0,'#454b4c',2,2);
 if(ticks){
  for(let x=f;x<11-f;x++){
   const show=[f,5,10-f].includes(x)||(zoom<7);
   L('tx'+x,u(x),Y+s*zoom+3,u(x),Y+s*zoom+(show?15:8),show?SOFT:RULE,2);
   L('ty'+x,X-3,v(x),X-(show?15:8),v(x),show?SOFT:RULE,2);
   if(show){T('lx'+x,u(x),Y+s*zoom+40,x,32,SOFT,'middle');T('ly'+x,X-27,v(x),x,32,SOFT,'end')}
  }
  T('abx',X+s*zoom+16,Y+s*zoom+40,'x',35,INK);T('aby',X-33,Y-23,'y',35,INK,'end')
 }
 return {u,v,s,X,Y}
}
function outline(o,set,c,id,w=5,dash=''){
 const {u,v,s}=o,m=new Set(set);
 for(const i of set){
  const [x,y]=xy(i),l=u(x)-s/2,b=v(y)+s/2;
  const edges=[[-1,l,b,l,b-s],[1,l+s,b,l+s,b-s],[-11,l,b,l+s,b],[11,l,b-s,l+s,b-s]];
  for(const [d,x1,y1,x2,y2] of edges){
   if(m.has(i+d)&&!((x===0&&d===-1)||(x===10&&d===1)))continue;
   L(id+'bg-'+i+':'+d,x1,y1,x2,y2,BG,w+3,dash,2);L(id+'-'+i+':'+d,x1,y1,x2,y2,c,w,dash,3)
  }
 }
}
function pin(o,i,c,id='ring'){
 const [x,y]=xy(i),u=o.u(x),v=o.v(y),size=o.s*.36;
 O(id+'b',u,v,size,'none',BG,9);O(id,u,v,size,'none',c,5,5)
}
function tag(o,set,letter,c,left=true,id=letter){
 const pts=set.map(xy),u=left?Math.min(...pts.map(p=>o.u(p[0])))-o.s*.5:Math.max(...pts.map(p=>o.u(p[0])))+o.s*.5;
 const y=pts.reduce((a,p)=>a+o.v(p[1]),0)/pts.length,x=u+(left?-1:1)*o.s*.98;
 SQ('tagbg'+id,x,y,o.s*.87,BG);
 T('tag'+id,x,y,letter,Math.min(46,o.s*.72),c,'middle',600);
 L('tagline'+id,u,y,x+(left?1:-1)*o.s*.5,y,c,4)
}
function ab(o,tagged=true){
 outline(o,A,PINK,'rectA',5);outline(o,B,TEAL,'rectB',5);
 if(tagged){tag(o,A,'A',PINK);tag(o,B,'B',TEAL,false)}
}
function scale(mode,x=857,y=438,w=579){
 const signed=mode==='loss',n=125;
 for(let j=0;j<n;j++){
  const u=j/(n-1),col=signed?drop(44*u-22):photo(Math.sinh(u*Math.asinh(4402/75))*75-2);
  R('chip'+mode+j,x+j*w/n,y,w/n+1,39,col)
 }
 for(const v of signed?[-22,0,22]:[0,100,500,4400]){
  const at=x+w*(signed?(v+22)/44:stretch(v));
  L('tick'+mode+v,at,y+40,at,y+54,SOFT,2);
  T('sct'+mode+v,at,y+86,fmt(v,0),33,SOFT,'middle')
 }
 T('mode'+mode,x,y-52,signed?'Decrease (e⁻/s)':'Baseline (e⁻/s)',42,INK)
}
function minmax(a){return [Math.min(...a),Math.max(...a)]}
function trace(which,step,x=812,y=209,w=674,h=335){
 const a=I[which],t=I.t,Pmode=which==='P';
 const [low,high,ticks]=Pmode?[21670,21850,[21700,21800]]:which==='centre'?[4185,4295,[4200,4280]]:[881,941,[890,930]];
 const u=v=>x+(v+165)*w/330,v=z=>y+h-(z-low)*h/(high-low);
 const sample=(left,right)=>a.filter((_,i)=>t[i]>=left&&t[i]<=right);
 const mean=q=>q.reduce((a,b)=>a+b,0)/q.length;
 const m=[mean(sample(-165,-125)),mean(sample(-18,18)),mean(sample(125,165))];
 const F=(m[0]+m[2])/2;
 for(const tick of ticks){
  L('grid'+which+tick,x,v(tick),x+w,v(tick),RULE,1.8);
  T('row'+which+tick,x-16,v(tick),fmt(tick,0),30,SOFT,'end')
 }
 L('horizontal',x,y+h,x+w,y+h,SOFT,2);
 T('rate',x-16,y-14,'e⁻/s',31,SOFT,'end');
 for(const val of [-165,0,165]){const at=u(val);L('vt'+val,at,y+h,at,y+h+11,SOFT,2);T('xt'+val,at,y+h+38,fmt(val,0),31,SOFT,'middle')}
 T('unit',x+w/2,y+h+85,'Minutes from event',33,SOFT,'middle');
 const spans=[[-165,-125],[125,165],[-18,18]];
 if(step>=1){
  spans.slice(0,step===1?2:3).forEach(([left,right],i)=>{
   const c=i===2?PINK:TEAL,xx=u(left),width=u(right)-xx,yy=v(m[[0,2,1][i]]);
   R('interval'+i,xx,y,width,h,c,.12);
   L('mean'+which+i,xx,yy,xx+width,yy,c,6,'',5)
  })
 }
 a.forEach((z,i)=>O('p'+which+i,u(t[i]),v(z),3.9,step===0?'#c3d6d2':Math.abs(t[i])>=125?TEAL:step>1&&Math.abs(t[i])<=18?PINK:'#899291'));
 if(step===1){
  T('pre',x,y-61,fmt(m[0]),34,TEAL);
  T('post',x+w,y-61,fmt(m[2]),34,TEAL,'end');
  T('shoulder',x+w/2,y+h+151,'125–165 min',39,INK,'middle');
 }else if(step===2){
  L('baseline'+which,x,v(F),x+w,v(F),TEAL,3,'10 9');
  const xm=u(30),y1=v(F),y2=v(m[1]);
  L('stem'+which,xm,y1,xm,y2,GOLD,5,'',5);
  for(const [j,f] of [y1,y2].entries())L('cap'+which+j,xm-9,f,xm+9,f,GOLD,4,'',5);
  T('lbl1',x,y-111,'Baseline',31,SOFT);T('lbl2',x+w,y-111,'Middle',31,SOFT,'end');T('baseref'+which,x,y-65,fmt(F),37,TEAL);T('midref'+which,x+w,y-65,fmt(m[1]),37,PINK,'end');
  T('change'+which,x+w/2,y+h+160,'Decrease  '+rate(F-m[1]),43,INK,'middle',600);
 }
}
function bars(entries,x,y,w,maximum,spacing=134,prefix='bar',limit=true){
 const end=x+w,scale=s=>s*w/maximum;
 L(prefix+'r',x,y-43,x,y+spacing*(entries.length-1)+44,SOFT,2);
 if(limit)T(prefix+'q',x,y-82,'0',30,SOFT,'middle');
 for(const [i,[key,z,meas,c,legend=key]] of entries.entries()){
  const top=y+i*spacing;
  T(prefix+'l'+key,x-32,top,legend,41,c,'end',600);
  R(prefix+'b'+key,x,top-17,scale(z),34,c,.88);
  T(prefix+'m'+key,x+scale(z)+22,top,meas,39,INK);
 }
}
function events(all){
 const list=D.later.slice();
 if(all){const a=total('A',D.frame).d,b=total('B',D.frame).d;list.push({k:10,a,b,peak:xy(D.frame.loss.indexOf(Math.max(...D.frame.loss)))})}
 return list.sort((a,b)=>a.k-b.k).map(e=>({...e,g:e.b-e.a}));
}
return {INK,TEAL,PINK,GOLD,SOFT,BG,RULE,RED,D,I,A,B,P,U,H,V,box,sum,total,qt,fmt,rate,ppt,ksign,xy,pair,mix,centre,begin,add,T,K,R,L,O,SQ,ballot,dial,stamp,outline,pin,tag,ab,scale,trace,bars,events};
})();
