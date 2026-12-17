window.RotationScene=(()=>{
'use strict';
const R=Rigid,L=RotationLab,{add,sub,scale,mix,zmul,turn2,gyro,mv}=R;
const C={ink:'#f2f0e9',mute:'#b5c4bb',gold:'#ffd54a',teal:'#86d8ca',pink:'#efaad9',red:'#ff8c79',grid:'#343e37'};
const S=L.spatial(),A=L.symmetric(),U=L.analyze(L.specimen('nearAxis',L.HOLD[0],true));
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const map=(x,y,w)=>p=>[x+p[0]*w,y-p[1]*w];
function txt(c,s,x,y,z=29,color=C.mute,align='left',weight=400){
 c.font=weight+' '+z+'px "Fira Sans",Arial';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function line(c,a,b,col,w=2,d=[]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.setLineDash(d);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])}
function poly(c,p){c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.closePath()}
function mark(c,p,k,color,r=8){
 c.beginPath();
 if(k==='diamond'){poly(c,[[p[0],p[1]-1.35*r],[p[0]+r,p[1]],[p[0],p[1]+1.35*r],[p[0]-r,p[1]]])}
 else if(k==='square'){c.rect(p[0]-r,p[1]-r,r*2,r*2)}
 else c.arc(...p,r,0,Math.PI*2);
 c.fillStyle=c.strokeStyle=color;c.lineWidth=2;
 if(k==='ring')c.stroke();else{c.fill();c.strokeStyle='#111';c.stroke()}
}
function arrow(c,a,b,col,w=3){
 const d=Math.atan2(b[1]-a[1],b[0]-a[0]);
 line(c,a,b,col,w);
 if(R.norm(sub(a,b))<10)return;
 poly(c,[b,[b[0]-14*Math.cos(d-.45),b[1]-14*Math.sin(d-.45)],[b[0]-14*Math.cos(d+.45),b[1]-14*Math.sin(d+.45)]]);
 c.fillStyle=col;c.fill()
}
function box(c,x,y,w,h,p){
 c.fillStyle='#151d18';c.fillRect(x,y,w,h);
 c.strokeStyle='#53635a';c.lineWidth=1.4;c.strokeRect(x+.5,y+.5,w-1,h-1);
 if(!p)return;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let j=-7;j<=8;j++){line(c,p([j,-7]),p([j,7]),j===0?'#769083':C.grid,j===0?2:1);line(c,p([-7,j]),p([8,j]),j===0?'#769083':C.grid,j===0?2:1)}
 c.restore()
}
const BODIES=[
 [[-1.10,-.62],[-.69,-1.13],[.58,-1.17],[.93,-.85],[1.16,-.22],[1.10,.59],[.68,.99],[.20,1.20],[-.08,1.12],[-.22,.83],[-.43,.92],[-.50,1.13],[-.88,.93],[-1.22,.31]],
 [[-1.07,-.62],[-.42,-1.13],[.5,-1.13],[1.13,-.4],[1.11,.37],[.60,.92],[.23,.97],[.22,1.18],[-.26,1.18],[-.58,.89],[-1.13,.47]]
];
function plate(c,p,q,t,k=0,op=1,rich=false,metal=0){
 const m=v=>p(add(zmul(q,v),t)),cc=m([0,0]),rad=R.norm(sub(m([1,0]),cc));
 c.save();c.globalAlpha*=op;
 poly(c,BODIES[k].map(m));const g=c.createRadialGradient(cc[0]-.2*rad,cc[1]-.5*rad,1,cc[0]+.3*rad,cc[1]+.32*rad,rad*1.75);
 for(const [a,v] of [[0,k?'#90688a':'#889973'],[.5,k?'#46334a':'#2b5449'],[1,k?'#18171f':'#1a2e29']])g.addColorStop(a,v);
 c.fillStyle=g;c.fill();c.strokeStyle=k?C.pink:C.teal;c.lineWidth=rich?4:2.5;c.stroke();
 c.save();c.clip();
 if(metal>.001){
  c.save();c.globalAlpha*=metal;
  const sheen=c.createLinearGradient(cc[0]-rad,cc[1]-.75*rad,cc[0]+rad,cc[1]+.8*rad);
  sheen.addColorStop(0,'#131a1800');sheen.addColorStop(.48,'#d7e6c733');sheen.addColorStop(.55,'#d7e6c70e');sheen.addColorStop(1,'#0e171686');
  c.fillStyle=sheen;c.fillRect(cc[0]-1.35*rad,cc[1]-1.35*rad,2.7*rad,2.7*rad);
  for(let j=4;j<103;j++){
   const yy=cc[1]-rad*1.35+j*rad*.026;
   line(c,[cc[0]-1.3*rad,yy+rad*.38],[cc[0]+1.3*rad,yy-rad*.38],j%4?'#17232324':'#d5e6d02a',j%4?1.2:2);
  }
  c.restore();
 }
 if(rich){
  for(let j=-20;j<=20;j++)line(c,m([-1.4,j*.069-.6]),m([1.4,j*.069+.6]),k?'#a574ab38':'#c3edc845',1.1);
  for(let j=0;j<44;j++){const a=j*Math.PI/22,v=[Math.cos(a),Math.sin(a)];line(c,m(scale(v,.74)),m(scale(v,j%5?.8:.87)),j%5?'#d8e9cb69':'#ffde9a87',2)}
 }
 poly(c,BODIES[k].map(p=>m(scale(p,.86))));c.strokeStyle=k?'#b790b1':'#91b2a1';c.lineWidth=1.7;c.stroke();
 for(const [i,v] of [[0,[-1,0]],[1,[0,1]],[2,[1,0]],[3,[0,-1]]]){
  const gold=i===2&&!k,z=rich?Math.max(8,rad*.052):8;
  mark(c,m(v),gold?'diamond':k?'square':'disc',gold?C.gold:k?C.pink:C.teal,z);
  if(gold)mark(c,m(v),'ring',C.gold,z*1.7)
 }
 mark(c,cc,'ring',k?C.pink:C.teal,Math.max(3,rad*.027));c.restore();c.restore()
}
function turnBody(c,p,points,q,k,rich=false,op=1,metal=0){
 const i=k===0?0:4;
 plate(c,p,q,add(points[i],zmul(q,[1,0])),k,op,rich,metal)
}
function optical(c,n,a,flow){
 const t=n===1?0:n===21?1:a.run,k=n===1?0:n===21?0:smooth(flow??1);
 const entry=n===1||n===2;
 const p=entry?map(595-33*k,494-45*k,357-208*k):map(816-254*k,449,235-86*k);
 const w=L.planar(t),q=zmul(w.a,w.c),qb=zmul(w.b,w.c);
 const gx=entry?625+290*k:915,gy=entry?518-75*k:443;
 const g=c.createRadialGradient(gx,gy,46,gx,gy,823);g.addColorStop(0,'#243b2c');g.addColorStop(.53,'#17221c');g.addColorStop(1,'#111');
 c.fillStyle=g;c.fillRect(0,0,1600,900);
 let seed=5931;
 for(let j=0;j<550;j++){const f=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/2**32};c.fillStyle='#f4ffdf1d';c.fillRect(f()*1600,f()*900,1.6,1.4)}
 if(k>.02){
  c.save();c.globalAlpha=k;for(const [x,y,sx,sy] of [[170,172,1,1],[1428,172,-1,1],[170,708,1,-1],[1428,708,-1,-1]]){
   line(c,[x,y],[x+sx*33,y],'#8aa995',2);line(c,[x,y],[x,y+sy*33],'#8aa995',2)
  }txt(c,'Sensor',195,675,29);c.restore()
 }
 if(n===2&&t>.06)plate(c,p,[1,0],[0,0],0,.31);
 turnBody(c,p,w.obs,q,0,true,1,entry?1-k:0);
 const companion=entry?.91*smooth((k-.22)/.78):.91;
 if(companion>.001)turnBody(c,p,w.obs,qb,1,true,companion);
 if(n===2&&t>.02){
  let prev=p(L.planar(0).obs[2]);
  for(let i=1;i<=26;i++){const v=p(L.planar(t*i/26).obs[2]);if(i%3)line(c,prev,v,'#ffc45d',2.5);prev=v}
  mark(c,p(w.obs[2]),'diamond',C.gold,9)
 }
}
function stories(c,s){
 const a=L.planar(s.run),p0=map(388,310,83);
 box(c,102,162,1393,292,p0);turnBody(c,p0,a.obs,zmul(a.c,a.a),0);
 arrow(c,p0(L.src[2]),p0(a.obs[2]),C.gold);txt(c,'One sensor track',1235,229,42,C.ink,'center',600);txt(c,'the same pixels in both stories',1235,287,28,C.mute,'center');
 for(const [k,l,pnts] of [[0,102,a.xy],[1,815,a.alt]]){
  const p=map(l+258,642,103);box(c,l,491,680,312,p);
  const q=k?zmul(a.G,a.a):a.a;turnBody(c,p,pnts,q,0);
  arrow(c,p(L.src[2]),p(pnts[2]),C.gold);
  txt(c,k?'World B':'World A',l+25,521,32,C.ink);
  txt(c,(k?'−':'+')+Math.round(s.run*(k?30:40))+'°',l+526,651,59,k?C.pink:C.teal,'center',600);
 }
}
function stabilize(c,s){
 const p=map(390,433,100),a=s.run,w=L.planar(1),moves=w.obs.map((v,i)=>mix(v,w.xy[i],a));
 box(c,75,172,820,565,p);
 turnBody(c,p,moves,turn2(40+18*(1-a)),0);turnBody(c,p,moves,turn2(-30+18*(1-a)),1);
 L.beacons2.forEach((r,i)=>{
  line(c,p(w.beacons[i]),p(r),'#b2ad7d',2,[4,5]);mark(c,p(r),'ring',C.gold,10);
  mark(c,p(mix(w.beacons[i],r,a)),'diamond',C.gold,8);
 });
 txt(c,'Stationary beacons',102,695,34,C.gold)
}
function indexed(c,n,s){
 const t=s.clock===2?1:.53,w=L.planar(t);
 for(const [k,l,pts] of [[0,76,L.src],[1,846,w.xy]]){
  const p=map(l+196,414,99);box(c,l,179,675,468,p);txt(c,k?'Time '+s.clock:'Reference',l+31,217,33,C.ink);
  pts.forEach((q,i)=>{const chosen=(k===0||n===6)&&i===2;mark(c,p(q),chosen?'diamond':'disc',chosen?C.gold:C.teal,chosen?10:7)});
  if(k===0||n===6)mark(c,p(pts[2]),'ring',C.gold,19);
  if(n===6&&k){
   let prev=p(L.src[2]);for(let j=1;j<=25;j++){const v=p(L.planar(t*j/25).xy[2]);line(c,prev,v,C.gold,2.1);prev=v}
   txt(c,'same material mark',l+35,612,32,C.gold)
  }
 }
}
function fit(c,n,s){
 const a=L.planarFit(n===7||s.camera,n===7?1:s.weight),p=map(381,439,103);
 box(c,75,171,808,562,p);
 for(let k=0;k<2;k++){plate(c,p,[1,0],[k?3:0,0],k,.43);turnBody(c,p,a.y,turn2((k?-30:40)+(n===8&&!s.camera?18:0)),k)}
 for(let i=0;i<L.src.length;i++){
  const dst=p(a.y[i]),src=p(L.src[i]),guess=p(add(zmul(a.fit.q,L.src[i]),a.fit.t));
  if(n===7)line(c,src,dst,i<4?C.teal:C.pink,2,[4,5]);
  else{c.save();c.globalAlpha=i<4?1:Math.max(.17,s.weight);line(c,guess,dst,C.red,3);mark(c,guess,'ring',C.red,10);c.restore()}
  mark(c,dst,i<4?'disc':'square',i<4?C.teal:C.pink)
 }
 txt(c,n===7?'Eight assigned correspondences':'Fitted locations → observed marks',100,690,30)
}
function moment(c){
 const f=L.planarFit(true,.3).fit,p=map(483,415,245);
 box(c,76,171,681,550,p);
 const u=scale(f.X[1],.72),v=scale(f.Y[1],.72);
 arrow(c,p([0,0]),p(u),C.teal,4);arrow(c,p([0,0]),p(v),C.pink,4);mark(c,p([0,0]),'ring',C.gold,10);
 txt(c,'source',p(u)[0]+16,p(u)[1]-21,33,C.teal);
 txt(c,'target',p(v)[0]-13,p(v)[1]+22,33,C.pink,'right');
 txt(c,'Aligned centroids',105,680,33)
}
function iso(x,y,z){return p=>[x+z*(p[0]+.52*p[1]),y-z*(.24*p[0]-.33*p[1]+.82*p[2])]}
function floor(c,p,r=2){
 poly(c,[[-r,-r,-.95],[r,-r,-.95],[r,r,-.95],[-r,r,-.95]].map(p));c.fillStyle='#18281e';c.fill();
 for(let i=-2;i<=2;i++){line(c,p([i,-r,-.95]),p([i,r,-.95]),C.grid,2);line(c,p([-r,i,-.95]),p([r,i,-.95]),C.grid,2)}
 for(const q of [[r,0,-.95],[0,r,-.95],[0,0,1.8]])line(c,p([0,0,-.95]),p(q),'#6a8676',2)
}
function spatial(c,n,s){
 const p=iso(439,435,176),h=n===10?0:s.run,Q=R.axisTurn(S.axis,54*h),t=scale(S.t,h);
 box(c,74,176,709,551);c.save();c.beginPath();c.rect(74,176,709,551);c.clip();floor(c,p);c.restore();
 const pts=S.x.map(v=>gyro(Q,t,v));
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]]){
  if(n===11)line(c,p(S.x[i]),p(S.x[j]),'#708d7f',2,[4,4]);
  line(c,p(pts[i]),p(pts[j]),C.teal,3)
 }
 for(const [i,v] of pts.entries()){
  if(n===11)line(c,p(S.x[i]),p(S.y[i]),'#9eb2a1ac',2,[5,5]);
  mark(c,p(v),i===2?'diamond':'disc',i===2?C.gold:C.teal,11)
 }
 for(const [axis,col] of [[[.5,0,0],C.gold],[[0,.5,0],C.teal],[[0,0,.5],C.pink]])arrow(c,p(t),p(add(t,mv(Q,axis))),col)
 txt(c,n===10?'Weighted anchors in space':'Landmarks after the proper rotation',101,693,32)
}
function rail(c,n,s){
 const f=L.rail(n===12?0:s.twist,n===12?0:s.offset),p=iso(472,392,211);
 box(c,74,173,795,597);c.save();c.beginPath();c.rect(74,173,795,597);c.clip();floor(c,p,1.8);c.restore();
 const a=p(gyro(f.rigid,f.t,[-1.47,0,0])),b=p(gyro(f.rigid,f.t,[1.47,0,0]));
 line(c,a,b,'#8ba699',4);
 if(n===12){
  c.save();c.globalAlpha=.72;const v=p(f.t);
  for(const pts of [[[84,185],[850,184],[850,247],[v[0],v[1]-39],[83,417]],[[84,548],[v[0],v[1]+36],[850,361],[850,685],[83,686]]]){
   poly(c,pts);c.fillStyle='#111713';c.fill();c.strokeStyle='#5e7469';c.lineWidth=2;c.stroke()
  }c.restore()
 }else{
  const a=p(f.Y0[0]),v=p(f.wing0),w=p(f.wing1);
  line(c,a,v,C.pink,4,[7,6]);line(c,a,w,C.teal,4);mark(c,v,'ring',C.pink,10);mark(c,w,'square',C.teal,10);
  box(c,110,498,358,244);const x=269,y=612,k=273,r=s.offset,theta=s.twist*Math.PI/180;
  line(c,[x-102,y],[x+112,y],'#687c71');line(c,[x,y-93],[x,y+88],'#687c71');
  const first=[x+k*r,y],other=[x+k*r*Math.cos(theta),y-k*r*Math.sin(theta)];
  for(const [i,z] of [first,other].entries()){
   c.beginPath();c.arc(...z,f.tolerance*k,0,Math.PI*2);c.fillStyle=i?'#76c9ab74':'#ec8fd072';c.fill();c.strokeStyle=i?C.teal:C.pink;c.lineWidth=1.5;c.stroke()
  }line(c,first,other,C.gold,2.6);mark(c,first,'ring',C.pink,4);mark(c,other,'disc',C.teal,4);txt(c,'Looking along the rail',129,710,29);
 }
 f.Y1.forEach((v,i)=>mark(c,p(v),'disc',i===1?C.gold:C.teal,10));
 if(n===12)txt(c,'Three visible marks',105,708,31)
}
function square(c,n){
 const left=map(403,424,166),right=map(1190,425,166);
 for(const [j,l,p,P] of [[0,76,left,A.x],[1,844,right,A.y]]){
  box(c,l,175,676,535,p);poly(c,P.map(p));c.fillStyle='#5d7c655a';c.fill();c.strokeStyle='#9db2a1';c.lineWidth=3;c.stroke();
  P.forEach((v,i)=>mark(c,p(v),n===15&&i===0?'diamond':'disc',n===15&&i===0?C.gold:C.teal,11));
  txt(c,j?'After occlusion':'Before occlusion',l+30,209,34)
 }
 if(n===15){
  arrow(c,left(A.x[0]),right(A.y[0]),C.gold);arrow(c,left(A.x[0]),right(A.wrong[0]),C.pink);
  txt(c,'20° with true labels',879,677,31,C.gold);txt(c,'110° with cyclic swap',1192,677,31,C.pink)
 }
}
function unseen(c){
 const p=iso(406,421,205),g=U;
 box(c,75,172,784,551);c.save();c.beginPath();c.rect(75,172,784,551);c.clip();floor(c,p,1.8);c.restore();
 line(c,p(g.y[0]),p(g.y[g.y.length-1]),'#87a69a',4);
 g.y.forEach((v,i)=>{
  const h=gyro(g.fitA.R,g.fitA.t,g.trial.X[i]);
  line(c,p(h),p(v),C.red,3);mark(c,p(v),i===2?'diamond':'disc',i===2?C.gold:C.teal,10)
 });
 txt(c,'Visible landmarks',105,684,34)
}
function real(c,n,s){
 const r=s.real?.record;
 if(!r)return;
 const assets=s.real?.images||[];
 for(const [i,x] of [[0,76],[1,843]]){
  const img=assets[i],w=680,y=175,h=421.7;
  if(img)c.drawImage(img,x,y,w,h);
  if(n===24&&r.projected){
   const obs=r.observations.filter(o=>o.role==='heldout').slice(0,16);
   for(const [j,o] of obs.entries()){const v=i?o.v:o.u,p=[x+w*v[0]/r.imageSize[0],y+h*v[1]/r.imageSize[1]];mark(c,p,j===3?'diamond':'ring',j===3?C.gold:C.teal,j===3?12:5);}
  }
  txt(c,'Frame '+r.frame[i],x+15,y+h+33,31,C.ink);
 }
}
function draw(c,n,s,flow){
 c.clearRect(0,0,1600,900);
 if(n===23||n===24){real(c,n,s);return}
 c.fillStyle='#111';c.fillRect(0,0,1600,900);
 if([1,2,21].includes(n))optical(c,n,s,flow);
 else if(n===3)stories(c,s);
 else if(n===4)stabilize(c,s);
 else if(n===5||n===6)indexed(c,n,s);
 else if(n===7||n===8)fit(c,n,s);
 else if(n===9)moment(c);
 else if(n===10||n===11)spatial(c,n,s);
 else if(n===12||n===13)rail(c,n,s);
 else if(n===14||n===15)square(c,n);
 else if(n===19)unseen(c);

}
return {draw,S,A,U,C};
})();

