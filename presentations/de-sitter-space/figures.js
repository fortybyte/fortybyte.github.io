'use strict';
const C={ink:'#111111',white:'#eeeae3',soft:'#b6b3ac',grid:'#414640',teal:'#8ed8c3',fire:'#ffad69'};
const narrow=()=>matchMedia('(max-width:680px)').matches;
const dimension=()=>narrow()?480:1000;
const line=(x,y,a,b,stroke=C.grid,w=2,extra='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const dot=(x,y,r,fill=C.teal)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label=(x,y,s,size=22,fill=C.soft,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const path=(d,color,w=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fig=(w,h,desc,inner)=>`<svg class="visual" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const curve=(points,color,w=3,extra='')=>path(points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),color,w,extra);
const samples=(f,lo,hi,n=100)=>Array.from({length:n+1},(_,i)=>f(lo+(hi-lo)*i/n));
const dashed='stroke-dasharray="6 7"';
function radio(x,y,color=C.white){
 return dot(x,y,6,color)+path(`M${x-15} ${y+30} L${x} ${y+3} L${x+15} ${y+30} M${x-8} ${y+19} h16`,color,2.3)+path(`M${x-10} ${y-10} q-8 10 0 20 M${x+10} ${y-10} q8 10 0 20`,color,2);
}
function launch(){
 const W=dimension(),s=(W-88)/1.35,x=q=>36+q*s,y=116;
 let v=line(x(0),y+39,x(1.31),y+39);
 for(let q=0;q<=1.3;q+=.125)v+=line(x(q),y+36,x(q),y+45,C.grid,1.7);
 v+=radio(x(0),y,C.white)+label(x(0),y+83,'Mira',20);
 [ [.5,'A','½'],[1,'B','1'],[1.25,'C','1¼'] ].forEach(([q,id,val])=>{
   v+=dot(x(q),y,6,C.fire)+label(x(q),y-30,id,24,C.white,'middle')+label(x(q),y+80,val,22,C.fire,'middle')+path(`M${x(q)-8} ${y} h-23 m7 -5 l-7 5 7 5`,C.fire,2);
 });
 return fig(W,225,'Three simultaneous inward pulses from half, one and one and a quarter reference lengths away.',v);
}
function ruler(u){
 const W=dimension(),L=39,R=W-32,w=(R-L)/2.25,y=111;
 let v=label(L,30,narrow()?'Equal-time separation':'Separation on a cosmic-time slice',21,C.white)+line(L,y+38,R,y+38);
 for(let k=0;k<10;k++) v+=line(L+k*w/4,y+34,L+k*w/4,y+45,C.grid,1.5);
 const reach=L+w*2**u; 
 for(let j=0;j<=4;j++)v+=dot(L+(reach-L)*j/4,y, j===0||j===4?7:4,j===0||j===4?C.teal:C.soft);
 v+=line(L,y,reach,y,C.teal,2)+label(L,y+79,'0',18)+label(L+w,y+79,'1',18,C.soft,'middle')+label(L+w*2,y+79,'2',18,C.soft,'middle');
 v+=label(L,y-31,'receiver',19)+label(reach,y-31,'marker',19,C.teal,'middle')+label(R,27,'a = '+(2**u).toFixed(2),23,C.teal,'end');
 return fig(W,222,'Expanding equal-time ruler, normalized to the initial separation.',v);
}
function budget(k){
 const W=dimension(),x=q=>38+(W-75)*q,y=100;
 let v=label(x(0),26,'Comoving distance crossed per doubling',narrow()?20:25,C.white)+line(x(0),y,x(1),y,C.grid,3);
 for(let i=0;i<Math.min(k,3);i++){
  let a=1-2**(-i),b=1-2**(-i-1),mid=x((a+b)/2);
  v+=line(x(a)+2,y,x(b)-2,y,i%2===0?C.teal:C.white,12)+label(mid,y-23,['½','¼','⅛'][i],25,i%2===0?C.teal:C.white,'middle');
 }
 if(k>=4)v+=line(x(.875)+2,y,x(1),y,C.fire,5,dashed);
 [0,.5,.75,.875,1].forEach(q=>v+=line(x(q),y+12,x(q),y+20,C.soft,1.5));
 v+=label(x(0),y+56,'0',20)+label(x(1),y+56,'1',20,C.soft,'end');
 return fig(W,184,'Distance on a fixed comoving ruler in successive scale-factor doublings. Each segment is half the preceding length.',v);
}
function rayplot(t){
 const W=dimension(),L=59,R=W-60,T=55,B=291,x=q=>L+q*(R-L)/1.5,y=d=>B-d*(B-T)/2.25;
 let v=label(L,23,'Distance to receiver / ℓ',21,C.white)+line(L,T,L,B)+line(L,B,R,B);
 [0,.5,1,1.5,2].forEach(q=>v+=line(L-4,y(q),R,y(q),q===1?C.soft:C.grid,q===1?1.6:1,q===1?dashed:'')+label(L-12,y(q)+6,String(q),16,C.soft,'end'));
 [0,.5,1,1.5].forEach(q=>v+=line(x(q),B,x(q),B+6,C.soft,1)+label(x(q),B+27,String(q),16,C.soft,'middle'));
 v+=label(R,B+54,'Elapsed time × H',18,C.soft,'end');
 for(const [q,name,col] of [[.5,'A',C.teal],[1,'B',C.white],[1.25,'C',C.fire]]){
  const until=Math.min(t,q<1?-Math.log1p(-q):Infinity),f=u=>[x(u),y(1+(q-1)*Math.exp(u))],end=f(until);
  v+=curve(samples(f,0,until),col,4)+dot(...end,6,col)+label(end[0]+9,end[1]-7,name,18,col);
 }
 return fig(W,353,'Worldlines of the three inward photons on equal-time proper-distance slices.',v);
}
function paperGeometry(planar=false){
 const name=planar?'planar':'global';
 const alt=planar?'The expanding chart fills the red triangle of the conformal diagram. The sloping sides correspond to the boundary cutting the embedded hyperboloid.':'A yellow rectangle shows the full two-dimensional de Sitter spacetime in conformal coordinates. Beside it, the same spacetime forms a hyperboloid with a circular waist.';
 return `<picture class="paper-geometry"><source media="(max-width:680px)" srcset="asplund-${name}-stack.png" width="1104" height="1164"><img src="asplund-${name}.png" width="1692" height="582" alt="${alt}"></picture>`;
}
function causal(which){
 const W=dimension(),H=300,x=q=>40+q*(W-80)/3.3,y=142,center=which?1.96:1.08;
 let v='';
 for(let j=0;j<=20;j++)v+=line(x(j*3.3/20),y-7,x(j*3.3/20),y+7,C.grid,2);
 v+=line(x(0),y,x(3.3),y,C.grid,2)+line(x(center-1),y,x(center+1),y,C.teal,5);
 [center-1,center+1].forEach(q=>v+=line(x(q),y-29,x(q),y+30,C.fire,2,dashed));
 [[1.08,'Mira'],[1.96,'Sol']].forEach(([q,n])=>{v+=radio(x(q),y-43,q===center?C.teal:C.soft)+label(x(q),y-86,n,23,q===center?C.teal:C.soft,'middle')});
 v+=label(x(center),y+68,'One horizon radius each way',20,C.teal,'middle');
 return fig(W,H,'One common spatial slice. The observer’s event horizon is one reference length away in each direction.',v);
}
function clocks(showDrift){
 const center=188, y=163, radius=138, source=center+radius/2;
 let v='';
 for(const k of [.25,.5,.75,1])v+=`<circle cx="${center}" cy="${y}" r="${radius*k}" stroke="${k===1?C.fire:C.grid}" fill="none" stroke-width="${k===1?2:1}" ${k===1?dashed:''}/>`;
 v+=line(source,y,center,y,C.teal,3)+path(`M${center+35} ${y-6} l-10 6 10 6`,C.teal,3);
 v+=dot(center,y,6,C.white)+dot(source,y,7,C.teal);
 v+=label(center-8,y+27,'Mira',21,C.white,'end')+label(source+4,y-18,'held clock',20,C.teal);
 v+=label(center+3,y+54,'inward light',19,C.teal,'middle')+label(center,329,'horizon',20,C.fire,'middle');
 if(showDrift){
  v+=path(`M${source+8} ${y} h68 m-9 -6 9 6 -9 6`,C.white,3);
  v+=label(source+23,y+29,'comoving clock',19,C.white);
 }
 return fig(470,342,'From the emission event halfway to the horizon, light travels inward to Mira. The held clock stays at that radius.'+(showDrift?' A freely comoving clock passes the same event moving radially outward.':''),v);
}
function response(){
 const W=dimension(),L=55,R=W-38,B=192,T=32,x=q=>L+(R-L)*q/4,y=q=>B-(B-T)*q;
 let v=label(L,20,'Excitation / de-excitation rate',19,C.white)+line(L,T,L,B)+line(L,B,R,B);
 [0,1,2,3,4].forEach(q=>v+=label(x(q),B+23,String(q),16,C.soft,'middle'));
 [0,.5,1].forEach(q=>v+=label(L-11,y(q)+5,String(q),16,C.soft,'end'));
 v+=curve(samples(q=>[x(q),y(Math.exp(-q))],0,4),C.teal,4)+dot(x(1),y(Math.exp(-1)),6,C.fire)+label(x(1)+13,y(Math.exp(-1))-10,'0.37',19,C.fire)+label(R,B+50,'Energy gap / thermal energy',18,C.soft,'end');
 return fig(W,248,'Ideal equilibrium detector response. The ratio of upward to downward transitions is exp(−energy gap / thermal energy).',v);
}
function future(reveal){
 const W=dimension(),L=55,R=W-29,T=49,B=258,x=u=>L+(R-L)*u/3.2,y=q=>B-(B-T)*q/1.8;
 let v=label(L,21,'Comoving distance crossed / ℓ',20,C.white)+line(L,T,L,B)+line(L,B,R,B);
 [0,.5,1,1.25,1.5].forEach(q=>v+=line(L,y(q),R,y(q),q===1.25?C.fire:C.grid,1.2,q===1.25?dashed:'')+label(L-7,y(q)+6,String(q),15,q===1.25?C.fire:C.soft,'end'));
 [0,1,2,3].forEach(u=>v+=label(x(u),B+24,String(u),16,C.soft,'middle'));
 v+=label(R,B+48,'Elapsed time × initial H',17,C.soft,'end');
 const de=u=>1-Math.exp(-u),dust=u=>2*((1+1.5*u)**(1/3)-1),end=reveal?3.2:.46;
 v+=curve(samples(u=>[x(u),y(de(u))],0,end),C.teal,4)+curve(samples(u=>[x(u),y(dust(u))],0,end),C.white,3,'stroke-dasharray="8 5"');
 if(reveal){let hit=((1+.625)**3-1)/1.5;v+=dot(x(hit),y(1.25),7,C.fire)+label(x(3.08),y(de(3.08))+25,'de Sitter',18,C.teal,'end')+label(x(3.1),y(dust(3.1))-11,'matter',18,C.white,'end')}
 return fig(W,317,'Integrated reach of light in two model futures with identical initial scale factor and expansion rate.',v);
}
function photo(){
 const ids=[[9,'CTIO · February'],[432,'CTIO · March'],[854,'Hubble · April/May']];
 return '<div class="photo">'+ids.map(([a,s])=>`<figure><figcaption>${s}</figcaption><div class="cutout"><img src="sn1997ap.jpg" style="left:-${100*a/380}%" alt="${s}, 1997 observation of the supernova field"></div></figure>`).join('')+'</div><p class="credit"><a href="https://esahubble.org/images/opo9802h/" target="_blank" rel="noopener">S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA</a></p>';
}
function echoDiagram(showReply){
 const W=dimension(),L=narrow()?60:128,R=W-(narrow()?53:118),B=282,T=64,mid=(T+B)/2;
 const tickY=n=>T+(B-T)*2**(-n);
 let v=label(L,23,'Conformal time ↑',20,C.white)+label(R+20,22,'Ticks count doublings',17,C.soft,'end');
 v+=line(L,B,L,T,C.grid,2)+line(R,B,R,T,C.grid,2)+line(L-8,T,R+8,T,C.soft,1.5,dashed);
 v+=label(R,T-9,'future infinity',18,C.soft,'end')+label(L-12,T+5,'∞',18,C.soft,'end');
 for(const n of [0,1,2,3]){
  const y=tickY(n);
  v+=line(L-7,y,L,y,C.soft,1.5)+label(L-12,y+5,String(n),17,C.soft,'end');
 }
 v+=label(L,B+28,'Mira',21,C.white,'middle')+label(R,B+28,'mirror A',21,C.white,'middle');
 v+=label((L+R)/2,B+60,'Comoving separation  ½ ℓ',20,C.soft,'middle');
 function leg(x1,y1,x2,y2,color,style=''){
  const dx=x2-x1,dy=y2-y1,angle=Math.atan2(dy,dx)*180/Math.PI;
  const head=`<g transform="translate(${x1+.57*dx} ${y1+.57*dy}) rotate(${angle})">${path('M-10 -6 L0 0 L-10 6',color,3)}</g>`;
  return line(x1,y1,x2,y2,color,3.5,style)+head;
 }
 v+=leg(L,B,R,mid,C.teal)+dot(L,B,6,C.teal)+dot(R,mid,7,C.teal)+label(R-5,mid+29,'reflected',19,C.teal,'end');
 if(showReply){
  v+=leg(R,mid,L,T,C.fire,dashed)+`<circle cx="${L}" cy="${T}" r="6" fill="${C.ink}" stroke="${C.fire}" stroke-width="2.5"/>`;
  v+=label((L+R)/2,(T+mid)/2-15,'return light',19,C.fire,'middle');
 }
 return fig(W,355,'Conformal time increases upward. Equal intervals of cosmic proper time, one doubling each, occupy successively half the height. Mira and mirror A have fixed comoving separation of half a horizon unit.'+(showReply?' The inward ray points toward an open endpoint at future infinity.':''),v);
}
