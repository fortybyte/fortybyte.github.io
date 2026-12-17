(()=>{'use strict';
const ink='#f4efe3',dim='#b8c4be',line='#53675e',teal='#8ed7c9',pink='#edaacb',gold='#ffd54a',red='#efa28b', bg='#101612';
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const s=(x,y,t,z=30,c=ink,a='start')=>'<text x="'+x+'" y="'+y+'" style="font-size:'+z+'px;fill:'+c+'" text-anchor="'+a+'">'+esc(t)+'</text>';
const l=(x,y,X,Y,c=line,w=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const d=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const q=(x,y,w,h,c,fill='transparent')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+fill+'" stroke="'+c+'" stroke-width="2"/>';
const pt=(xs,c=teal,w=4)=>'<polyline points="'+xs.map(a=>a.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
const arrow=(a,b,x,y,c=gold,w=3)=>{const r=Math.atan2(y-b,x-a),m=14;return l(a,b,x,y,c,w)+l(x,y,x-m*Math.cos(r-.5),y-m*Math.sin(r-.5),c,w)+l(x,y,x-m*Math.cos(r+.5),y-m*Math.sin(r+.5),c,w)};
const n=(v,d=2)=>Number(v).toFixed(d).replace('-','−');
const h=(t)=>s(85,108,t,50,ink);
const band=(x,y,w,parts)=>parts.map(([p,c],i)=>{const sum=parts.slice(0,i).reduce((u,v)=>u+v[0],0);return '<rect x="'+(x+w*sum)+'" y="'+y+'" width="'+w*p+'" height="43" fill="'+c+'"/>';}).join('');
const toRow=(rows,{x=160,y=225,w=940,dy=90}={})=>rows.map(([a,b,c],i)=>s(x,y+i*dy,a,28)+s(w,y+i*dy,b,36,c||teal,'end')+l(x,y+i*dy+28,w,y+i*dy+28)).join('');
function make(k,i,data={}){
 let s0='',title='';
 if(k==='spec'){
  title=i?'Keep what overlaps. Replace only the deficit.':'Which token received too many proposals?';
  const map=[teal,gold,pink], rows=i?[['Target',[.5,.3,.2]],['Accepted',[.5,.1,.1]],['Restored',[0,.2,.1]]]:[['Target',[.5,.3,.2]],['Draft',[.8,.1,.1]]];
  const y0=231;
  rows.forEach(([lab,vals],r)=>{const y=y0+r*111;s0+=s(238,y+29,lab,30,ink,'end')+q(291,y,760,43,line)+band(291,y,760,vals.map((x,j)=>[x,map[j]]));for(let a=0;a<vals.length;a++){if(vals[a]>0){s0+=s(291+760*(vals.slice(0,a).reduce((u,v)=>u+v,0)+vals[a]/2),y+30,['A','B','C'][a]+' '+Math.round(vals[a]*100)+'%',24,bg,'middle');}}});
  ['A','B','C'].forEach((v,j)=>{s0+=d(484+j*145,611,7,map[j])+s(502+j*145,620,'Token '+v,25,dim);});
  if(i)s0+=s(641,568,'30% of all attempts are rejected: 20% for B, 10% for C.',28,ink,'middle');
 }else if(k==='metric'){
  title=i?'The same pixel error costs more at depth':'Add one pixel of disparity';
  const x0=250,W=810,ybase=432,f=data.f,b=data.b;
  const rows=data.points.map(([d0,z])=>[d0,z,f*b/(d0+1)]),lo=0,hi=13,X=z=>x0+W*(z-lo)/(hi-lo);
  for(let z=0;z<=12;z+=2)s0+=l(X(z),ybase,X(z),ybase+10)+s(X(z),ybase+44,z,21,dim,'middle');
  s0+=l(x0,ybase,x0+W,ybase,dim,2)+s(634,530,'Depth along camera axis (m)',26,dim,'middle');
  rows.forEach(([d0,z,m],j)=>{const y=225+104*j,c=j?pink:teal;s0+=s(114,y+8,n(d0,2)+' px',27,c)+l(X(z),y,X(z),ybase,c,1)+d(X(z),y,9,c)+s(X(z),y-19,n(z,2)+' m',29,c,'middle'); if(i)s0+=arrow(X(z)-12,y,X(m),y,gold,4)+s(X(m)-8,y+50,n(m,2)+' m',29,gold,'middle')+s(115,y+43,'+1 px',23,gold);});
  s0+=s(642,610,'ETH3D delivery-area pair; left image and '+n(b*100,2)+' cm baseline held fixed',24,dim,'middle');
 }else if(k==='memory'){
  title=i===2?'Change the edit direction, not its target':i?'Check both reads after a single write':'New key, same row memory';
  const O=[380,483],X=a=>O[0]+171*a,Y=b=>O[1]-171*b,kx=.5,ky=Math.sqrt(3)/2;
  s0+=l(268,Y(0),678,Y(0))+l(X(0),595,X(0),161)+arrow(...O,X(1),Y(0),pink,5)+arrow(...O,X(kx),Y(ky),teal,5);
  s0+=s(X(1)+13,Y(0)+9,'Old key',25,pink)+s(X(kx)+16,Y(ky)-9,'New key',25,teal)+s(274,578,'Angle: 60°',27,dim);
  if(i<2){s0+=l(...O,X(1.3*kx),Y(1.3*ky),gold,2);if(!i)s0+=s(147,203,'Edit follows the new key',25,gold);}else{s0+=arrow(...O,X(0),Y(1.3/ky),gold,5);s0+=s(354,173,'Edit',25,gold,'end');}
  s0+=toRow([['Current new read','0.50',teal],['Requested new read','1.80',gold],['Old read',i===2?'1.00 stays 1.00':i?'1.00 → 1.65':'1.00',pink]],{x:733,y:233,w:1130,dy:108});
  if(i===2)s0+=s(645,636,'The edit is longer: 1.30 ÷ sin 60° = 1.50.',29,ink,'middle');else if(i)s0+=s(645,636,'The read along the old key changes by (1.80 − 0.50) × 0.50.',25,ink,'middle');
 }else if(k==='zne'){
  title=i?'A negative weight cancels drift and adds noise':'Use the line without trusting the line';
  const X=v=>250+375*v,Y=v=>489-(v-.6)*702;
  s0+=l(X(0),Y(.6),X(2.3),Y(.6))+l(X(0),Y(.6),X(0),Y(1.06));
  [0,1,2].forEach(v=>s0+=s(X(v),Y(.6)+36,v,24,dim,'middle'));
  [.6,.8,1].forEach(v=>s0+=l(X(0),Y(v),X(2.3),Y(v))+s(X(0)-16,Y(v)+7,n(v,1),24,dim,'end'));
  s0+=s(657,566,'Relative noise strength',27,dim,'middle')+s(248,151,'Synthetic expectation',25,dim);
  [[1,.8],[2,.65]].forEach(([x,y])=>s0+=l(X(x),Y(y-.02),X(x),Y(y+.02),teal,4)+d(X(x),Y(y),8,teal)+s(X(x)+14,Y(y)-22,n(y,2),27,teal));
  if(i)s0+=pt([[X(0),Y(.95)],[X(1),Y(.8)],[X(2),Y(.65)]],gold)+d(X(0),Y(.95),8,gold)+s(292,Y(.95)-13,'0.95 ± 0.045',37,gold);
  s0+=s(642,625,i?'2 × 0.80 − 0.65. Independent errors combine with squared weights.':'Each point has independent SE 0.02. What is the intercept’s uncertainty?',24,dim,'middle');
 }else if(k==='flow'){
  title=i===1?'Equal branches meet at their midpoint':i?'The conditional mean changes when the mix changes':'Same place, different targets';
  const X=v=>543+147*v,y=330;
  s0+=l(X(-1.6),y,X(3.7),y);
  [-1,0,1,2,3].forEach(v=>s0+=l(X(v),y-9,X(v),y+9)+s(X(v),y+53,v,23,dim,'middle'));
  s0+=arrow(X(0),y-80,X(-1),y-80,pink,5)+arrow(X(0),y-116,X(3),y-116,teal,5);
  s0+=s(X(-1),y-96,'−1',30,pink,'middle')+s(X(3),y-133,'+3',30,teal,'middle');
  s0+=s(658,456,'Possible velocities at one fixed x, t',27,dim,'middle');
  const v=i===1?1:2.2;
  if(i){s0+=d(X(v),y,12,gold)+s(X(v),y-20,n(v,1)+' mean',28,gold,'middle');
  s0+=s(650,572,i===1?'Half of the examples give each label.':'80% of the examples give +3. The midpoint is now biased.',28,ink,'middle');}
  else s0+=s(650,572,'If both labels are equally likely, what single number minimizes squared error?',27,ink,'middle');
 }else if(k==='quant'){
  title=i?'Subtract cumulative mass, not signal height':'One code covers a whole interval';
  // Synthetic monotone cumulative curve with a known mass at each marked boundary.
  const A=[225,479],X=v=>A[0]+823*v,Y=v=>A[1]-297*v;
  const control=[[0,0],[.12,.015],[.25,.05],[.36,.10],[.46,.17],[.57,.25],[.67,.48],[.73,.70],[.81,.88],[.90,.98],[1,1]];
  s0+=pt(control.map(([x,y])=>[X(x),Y(y)]),teal)+l(X(0),Y(0),X(1),Y(0))+l(X(0),Y(0),X(0),Y(1));
  s0+=s(226,165,'Cumulative probability (illustration)',27,dim);
  for(const [v,yy,t] of [[.25,.05,'lower edge'],[.57,.25,'upper edge']]){s0+=l(X(v),Y(yy),X(v),Y(0),gold)+d(X(v),Y(yy),7,gold)+s(X(v),Y(0)+54,t,24,dim,'middle')+s(X(v)+13,Y(yy)-16,n(yy,2),27,gold);}
  s0+=s(841,538,'Analog signal (normalized units)',24,dim,'middle');if(i)s0+=l(1002,Y(.05),1002,Y(.25),gold,3)+l(990,Y(.05),1014,Y(.05),gold,3)+l(990,Y(.25),1014,Y(.25),gold,3)+s(592,609,'Mass of this code = 0.25 − 0.05 = 0.20',32,ink,'middle');
  else s0+=s(592,609,'Which readings become this stored code?',29,ink,'middle');
 }else if(k==='silver'){
  title=i?'The measured reset hid the difference':'Keep the output error and feed it back';
  const gains=[.8,1.1],X=j=>216+j*119,Y=e=>488-e*589;
  s0+=l(X(0),Y(0),X(7.1),Y(0))+l(X(0),Y(0),X(0),Y(.42));
  for(let v=0;v<=7;v++)s0+=s(X(v),524,v,23,dim,'middle');
  s0+=s(626,566,'Forecast step',24,dim,'middle')+s(212,180,'Output error in an illustrative local model',24,dim);
  for(const [j,g] of gains.entries()){const vals=[0];for(let v=0;v<7;v++)vals.push(g*vals.at(-1)+.04);const c=j?pink:teal;const fn=i?vals:vals.slice(0,2);if(i||!j){s0+=pt(fn.map((e,x)=>[X(x),Y(e)]),i?c:gold)+fn.map((e,x)=>d(X(x),Y(e),5,i?c:gold)).join('');}s0+=s(779,214+j*44,'Feedback gain '+n(g,1),27,c);if(i)s0+=s(X(7)+20,Y(vals[7])+7,n(vals[7],3),26,c);}
  if(!i)s0+=s(X(1)+13,Y(.04)-20,'Same 0.04',27,gold)+s(639,622,'New error = gain × old error + 0.04',29,ink,'middle');
 }else if(k==='fp4'){
  title=i?'The next layer can reverse the ranking':'Which error survives the next layer?';
  const rows=[['Error only in channel 1',.5,0,teal],['Error only in channel 2',0,.2,pink]],X=v=>525+610*v;
  for(const [j,[lab,a,b,c]] of rows.entries()){
   const y=233+j*137,v=i?Math.abs(a+4*b):Math.hypot(a,b);
   s0+=s(93,y+29,lab,27,ink)+q(525,y,488,40,line)+band(525,y,610,[[v,c]])+s(X(v)+24,y+29,n(v,2),30,c);if(i)s0+=arrow(394,y+20,510,y+20,c,3)+s(451,y-10,j?'× 4':'× 1',24,c,'middle');
  }
  s0+=s(645,555,i?'The next layer multiplies channel 2 by 4.':'Apply the same next-layer weights: [1, 4].',27,dim,'middle');
 }
 return {title,inner:h(title)+s0};
}
function full(k,i,v){const a=make(k,i,v);return '<svg data-learning-bridge="'+k+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" role="img" aria-label="'+esc(a.title)+'" width="100%" height="100%" style="position:absolute;inset:0;overflow:visible">'+a.inner+'</svg>';}
window.RevisionBridge={full,make};
})();
