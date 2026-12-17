"use strict";
window.OsloDraw=(()=>{
const P={ground:"#111111",ink:"#f2f0e9",muted:"#bdbbb5",line:"#494946",minor:"#2c3231",teal:"#87d9ca",rose:"#e8a4c7",gold:"#ffd54a",red:"#ff7c73",artefact:"#202827",grid:"#1e2221"};
const Us=window.OsloBins;
const fmt=v=>v>0?'+'+v:v<0?'−'+(-v):'0';
const clock=b=>String(Math.floor(b/4)).padStart(2,'0')+':'+String((b%4)*15).padStart(2,'0');
const label=d=>['Jun 5','Jun 19','Jul 19','Jul 25'][d];
const color=d=>d%2===0?P.teal:P.rose;
const date=d=>Us[d].date;
const bins=d=>Us[d].bins;
const sum=(x,i)=>x.reduce((n,b)=>n+b[i],0);
const low=d=>Math.min(...bins(d).map(b=>b[3]));
const high=d=>Math.max(...bins(d).map(b=>b[4]));
const caseData=Us.map((d,i)=>({i,low:low(i),high:high(i),net:d.bins.at(-1)[2],depart:sum(d.bins,0),ret:sum(d.bins,1),occupied:d.bins.map((b,j)=>b[0]+b[1]?j:-1).filter(j=>j>=0)}));
const fixed=(days,g=0)=>Math.max(...days.map(high))-Math.min(...days.map(low))+2*g;
const flexible=(days,g=0)=>Math.max(...days.map(d=>high(d)-low(d)))+2*g;
const bounds=(d,c,g=0)=>[g-low(d),c-g-high(d)];
const span=(d,value)=>{if(value===0)return -1;const q=value>0?4:3;return bins(d).findIndex(b=>b[q]===value)};
const failed=(d,c,s)=>bins(d).findIndex(b=>s+b[3]<0||s+b[4]>c);
const tiny=v=>Math.round(v*1000)/1000;
const pt=(x,y)=>tiny(x)+' '+tiny(y);
function builder(){
 const m=new Map();
 function put(k,e,a,t=null){m.set(k,{e,a,t});}
 let seq=0;
 return {m,
  line(k,x1,y1,x2,y2,stroke=P.line,w=1.6,a={}){put(k,'line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-linecap':'round',...a});},
  curve(k,d,stroke=P.line,w=1.6,a={}){put(k,'path',{d,stroke,'stroke-width':w,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',...a});},
  area(k,d,fill,a={}){put(k,'path',{d,fill,...a});},
  box(k,x,y,w,h,fill=P.ground,stroke='none',r=0,a={}){put(k,'rect',{x,y,width:w,height:h,fill,stroke,rx:r,...a});},
  dot(k,cx,cy,r,fill=P.ink,stroke='none',w=0,a={}){put(k,'circle',{cx,cy,r,fill,stroke,'stroke-width':w,...a});},
  txt(k,s,x,y,z=32,fill=P.ink,anc='start',weight=400,a={}){if(s===null||s==='')return;put(k,'text',{x,y,fill,'font-size':z,'font-weight':weight,'text-anchor':anc,...a},String(s));},
  arrow(k,x,y,u,v,stroke=P.gold,w=3,h=10){this.line(k+'a',x,y,u,v,stroke,w);const t=Math.atan2(v-y,u-x);this.curve(k+'b','M'+pt(u-h*Math.cos(t-.54),v-h*Math.sin(t-.54))+'L'+pt(u,v)+'L'+pt(u-h*Math.cos(t+.54),v-h*Math.sin(t+.54)),stroke,w);},
  bracket(k,x1,x2,y,ink=P.gold,at=8){this.line(k,x1,y,x2,y,ink,3);this.line(k+'l',x1,y-at,x1,y+at,ink,2.5);this.line(k+'r',x2,y-at,x2,y+at,ink,2.5);}
 };
}
const X=(t,x=193,w=956)=>x+w*t/96;
const Y=(v,y0,y1,l,h)=>y1-(v-l)/(h-l)*(y1-y0);
function timebar(s,key,x0,x1,y,text=true){
 for(let j=0;j<=96;j+=4){
  const x=X(j,x0,x1-x0),maj=j%24===0;
  s.line(key+'tick'+j,x,y,x,y+(maj?12:5),maj?P.line:P.minor,maj?2:1.4);
  if(maj&&text)s.txt(key+'time'+j,clock(j),x,y+43,24,P.muted,'middle');
 }
 s.line(key+'axis',x0,y,x1,y,P.line,2);
}
function ring(s){
 const cx=927,cy=355,R=276;
 function xy(j,r){const a=j*Math.PI/48-Math.PI/2;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]}
 let crescent='';
 for(let r=285;r>=78;r-=6){
  const k=Math.round(r/6);
  s.dot('machined'+k,cx,cy,r,'none',k%4===0?'#45453b':k%3===0?'#333637':'#252726',k%4===0?2.6:1.1);
 }
 s.dot('rim',cx,cy,286,'none','#747665',3.5);
 s.dot('hub-shadow',cx+7,cy+7,60,'#0a0b0b','#252a29',3);
 s.dot('hub',cx,cy,60,'#212729','#596365',3.6);
 s.dot('hub-inner',cx-2,cy-3,42,'#121818','#747b73',1.6);
 s.dot('hub-axle',cx-2,cy-3,16,'#080a0a','#797e76',2.8);
 for(let k=0;k<12;k++){
  const j=k*8;
  const [a,b]=xy(j,63),[c,d]=xy(j,180);
  s.line('spoke'+k,a,b,c,d,'#383b38',k%3===0?3:1.9);
  const [x,y]=xy(j,47);s.dot('bolt'+k,x,y,2,'#a4a697');
 }
 for(let j=0;j<96;j++){
  const [x,y]=xy(j,283),[a,b]=xy(j,j%24===0?262:j%4===0?267:274);
  s.line('dial'+j,x,y,a,b,j%24===0?'#bfb59b':j%4===0?'#646c63':'#353b37',j%24===0?2.5:1.5);
 }
 for(const d of [0,1]){
  const r=d===0?249:196;
  s.dot('arc'+d,cx,cy,r,'none',d===0?'#3a7670':'#734e65',5.2);
  for(const k of caseData[d].occupied){
   const b=bins(d)[k],a=(k+.5)*Math.PI/48-Math.PI/2;
   const [x,y]=xy(k+.5,r), base=(b[0]+b[1]);
   s.dot('pulse'+d+':'+k,x,y,k===1&&d===0?7:3.8+base*.8,k===1&&d===0?P.gold:color(d),'none');
   for(const [q,sign] of [[0,-1],[1,1]]){
    if(b[q]){const [u,v]=xy(k+.5,r+sign*(5+6*b[q]));s.line('pulse-streak'+d+':'+k+':'+q,x,y,u,v,k===1&&d===0?P.gold:color(d),4,{opacity:.73});}
   }
  }
 }
 s.dot('selected-ring',...xy(1.5,249),12,'none',P.gold,2.2);
}
function ribbon(s,days,{signs=false,select=false,footer=true,summary=true}={}){
 const x0=188,x1=1160,y0=237,h=174;
 if(summary)s.txt('identifier',Us[days[0]].most_common_name+' #'+Us[days[0]].id,78,93,34,P.ink,'start',600);
 for(const [j,d] of days.entries()){
  const y=y0+j*h;
  s.txt('date'+d,label(d),75,y+10,31,color(d),'start',600);
  s.line('rail'+d,x0,y,x1,y,P.line,2);
  for(let k=0;k<=96;k+=4){
   const x=X(k,x0,x1-x0);
   s.line('railmark'+d+':'+k,x,y-6,x,y+6,P.minor,1.8);
  }
  for(const k of caseData[d].occupied){
   const b=bins(d)[k],x=X(k+.5,x0,x1-x0),len=b[0]+b[1],hot=select&&d===0&&k===1;
   s.dot('pulse'+d+':'+k,x,y,hot?7:4.4,hot?P.gold:color(d),'none');
   for(const [q,sign] of [[0,1],[1,-1]])if(b[q]){
    const height=8+10*b[q];
    s.line('pulse-streak'+d+':'+k+':'+q,x,y,x,y+sign*height,hot?P.gold:color(d),signs?4:2.8,{opacity:signs?.95:.62,'stroke-dasharray':q===0?(signs?'3 3':'none'):'none'});
   }
  }
 }
 if(footer){
  timebar(s,'ribbon',x0,x1,529);
  s.txt('time-label','Local time in Oslo',670,650,27,P.muted,'middle');
 }
 if(signs){
  s.txt('sign-plus','Return +1',515,145,28,P.ink,'middle');
  s.txt('sign-minus','Departure −1',815,145,28,P.ink,'middle');
  s.line('return-marker',423,122,423,140,P.ink,3);
  s.line('departure-marker',700,122,700,140,P.ink,3,{'stroke-dasharray':'3 3'});
 }
 if(select){
  const x=X(1.5,x0,x1-x0);
  s.dot('selected-ring',x,y0,12,'none',P.gold,2.2);
  s.line('selected-pointer',x,y0-16,x+29,y0-43,P.gold,2);
  s.txt('selected-time',clock(1)+'–'+clock(2),x+39,y0-45,26,P.gold);
 }
}
function receipts(s,days,paired=0){
 s.txt('ret-title','Returns',430,196,30,P.ink,'middle',600);
 s.txt('dep-title','Departures',863,196,30,P.ink,'middle',600);
 const low=140,high=1140;
 for(const [r,d] of days.entries()){
  const dy=264+156*r,p=caseData[d];
  const max=Math.max(p.ret,p.depart);
  s.txt('date'+d,label(d),75,dy+16,30,color(d),'start',600);
  s.line('receipt-rule'+d,low,dy+51,high,dy+51,P.minor,2);
  for(const [n,sgn,tx] of [[p.ret,1,272],[p.depart,-1,705]]){
   for(let k=0;k<n;k++){
    const dx=tx+25*k,on=k>=paired;
    s.dot('token'+d+':'+sgn+':'+k,dx,dy,7.6,on?color(d):P.minor);
    s.line('token-h'+d+':'+sgn+':'+k,dx-4,dy,dx+4,dy,P.ground,1.7,{opacity:on?.95:.4});
    if(sgn>0)s.line('token-v'+d+':'+k,dx,dy-4,dx,dy+4,P.ground,1.7,{opacity:on?.95:.4});
   }
   s.txt('tokens-count'+d+':'+sgn,n,tx+25*max+30,dy+12,32,color(d),'middle',600);
  }
  if(paired===max)s.txt('zero'+d,fmt(p.net),1093,dy+12,44,P.gold,'middle',600);
 }
}
function axis(s,key,{x0=191,x1=1180,y0=139,y1=525,l=-8,h=5,ticks=[-6,-3,0,3],axisLabel='Change from opening (bikes)',time=true,quiet=false}={}){
 const x=t=>X(t,x0,x1-x0),y=v=>Y(v,y0,y1,l,h);
 for(const v of ticks){
  const cy=y(v);
  s.line(key+'grid'+v,x0,cy,x1,cy,v===0?P.line:P.minor,v===0?2:1.35,{'stroke-dasharray':v===0?'6 7':'none'});
  s.txt(key+'number'+v,quiet?v:fmt(v),x0-22,cy+9,24,P.muted,'end');
 }
 if(time)timebar(s,key+'time',x0,x1,y1);
 if(axisLabel)s.txt(key+'axisLabel',axisLabel,x0,y0-35,29,P.ink,'start',600);
 return {x0,x1,y0,y1,l,h,x,y};
}
function dig(s,d,ax,opt={}){
 const {shift=0,end=96,fade=1,glyphs=true,hold=true}=opt, p=bins(d);
 let fill='',dots='',floor='';
 const prefixAtBefore=j=>j>0?p[j-1][2]:0;
 for(let j=0;j<end;j++){
  const b=p[j],xa=ax.x(j),xb=ax.x(j+1),pad=.6;
  const lo=ax.y(b[3]+shift),hi=ax.y(b[4]+shift),cy=ax.y(b[2]+shift);
  if(b[0]+b[1]&&b[4]>b[3])fill+='M'+pt(xa+pad,hi)+'H'+tiny(xb-pad)+'V'+tiny(lo)+'H'+tiny(xa+pad)+'Z';
  if(hold&&b[0]+b[1]===0)floor+='M'+pt(xa,cy)+'H'+tiny(xb);
  if(glyphs)dots+='M'+pt(xb,cy)+'h.02';
 }
 const c=color(d);
 if(fill)s.area('d'+d+':band',fill,c,{opacity:.34*fade});
 if(floor)s.curve('d'+d+':quiet',floor,c,2.7,{opacity:.69*fade});
 if(dots)s.curve('d'+d+':closing',dots,c,4.2,{opacity:fade});
 if(end>=0)s.dot('d'+d+':zero',ax.x(0),ax.y(shift),4.4,c,'none',0,{opacity:fade});
 return [ax.x(end),ax.y(prefixAtBefore(end)+shift)];
}
function zone(s,k,ax,safeLow,safeHigh){
 const y0=ax.y(safeHigh),y1=ax.y(safeLow);
 s.box(k+'inside',ax.x0,y0,ax.x1-ax.x0,y1-y0,'#1a2724');
 s.line(k+'high',ax.x0,y0,ax.x1,y0,P.muted,2.2);
 s.line(k+'low',ax.x0,y1,ax.x1,y1,P.muted,2.2);
}
function datekeys(s,days,x=810,y=100){
 for(const [j,d] of days.entries()){
  s.dot('keydot'+d,x+j*172,y,5.1,color(d));
  s.txt('keytxt'+d,label(d),x+15+j*172,y+9,25,color(d),'start',600);
 }
}
function mark(s,d,ax,j,v,{shift=0,dy=-26,dx=0,c=P.gold,text=null,type='extreme',textSize=31,on=true}={}){
 const x=j<0?ax.x(0):ax.x(j+.5),u=ax.y(v+shift),key='mark'+d+':'+type;
 if(j>=0)s.bracket(key+'band',ax.x(j)+.3,ax.x(j+1)-.3,u,c,5);
 else s.dot(key+'zero',x,u,6,P.ground,c,3);
 if(dx||Math.abs(dy)>36)s.line(key+'lead',x,u+Math.sign(dy)*6,x+dx*.8,u+dy*.67,c,1.7);
 if(on)s.txt(key+'value',text===null?fmt(v+shift):text,x+dx,u+dy,textSize,c,'middle',600);
 return [x,u];
}
function bike(s,key,x,y,r,ink){
 s.dot(key+'front',x+r,y+r*.45,r*.49,'none',ink,2.2);
 s.dot(key+'back',x-r,y+r*.45,r*.49,'none',ink,2.2);
 s.curve(key+'frame','M'+pt(x-r,y+r*.45)+'L'+pt(x-.42*r,y-.36*r)+'L'+pt(x-.1*r,y+r*.42)+'L'+pt(x+.55*r,y-.48*r)+'L'+pt(x-.4*r,y-.41*r)+'M'+pt(x+.45*r,y-.71*r)+'L'+pt(x+r,y+r*.45)+'M'+pt(x+.4*r,y-.7*r)+'h'+tiny(r*.39)+'M'+pt(x-.7*r,y-.55*r)+'h'+tiny(r*.46),ink,2);
}
function rack(s,k,{x=526,y=112,w=683,c=8,n=4,guard=0,d=0,ghost=false,showN=false}={}){
 const z=Math.min(53,(w-8)/c), left=x+(w-z*c)/2;
 for(let i=0;i<c;i++){
  const a=left+i*z;
  const band=i<guard||i>=c-guard,ink=band?P.gold:P.line;
  s.box(k+'slot'+i,a+2,y,z-5,38,band?'#383019':'#1d2322',ink,4,{opacity:ghost?.45:1,'stroke-width':band?1.8:1.3});
  if(i<n&&!ghost)bike(s,k+'bike'+i,a+z/2,y+16,Math.max(9,Math.min(12,z*.23)),color(d));
 }
 if(showN)s.txt(k+'amount',String(n)+' bikes',x-22,y+31,30,color(d),'end',600);
}
function numberline(s,key,{x0=188,x1=1159,y=485,cap=11,max=13,lab='Opening bikes',ticks=true}={}){
 const x=b=>x0+(x1-x0)*b/max;
 s.line(key+'axis',x0,y,x(max),y,P.minor,2);
 s.line(key+'cap',x0,y,x(cap),y,P.line,3);
 for(let b=0;b<=max;b++){
  if(b>cap)continue;
  s.line(key+'tick'+b,x(b),y-9,x(b),y+9,P.muted,1.5);
  if(ticks)s.txt(key+'tickVal'+b,b,x(b),y+45,26,P.ink,'middle',600);
 }
 if(lab)s.txt(key+'lab',lab,(x0+x(cap))/2,y+114,30,P.muted,'middle');
 return {x,y,cap};
}
function stripe(s,key,p,ext,y,c,text=null,showDots=true){
 const [a,b]=ext;
 if(text)s.txt(key+'label',text,71,y+12,31,c,'start',600);
 s.line(key+'guide',p.x(0),y,p.x(p.cap),y,P.minor,3);
 if(b<a)return;
 s.line(key+'bar',p.x(a),y,p.x(b),y,c,9);
 if(showDots)for(let d=a;d<=b;d++)s.dot(key+'i'+d,p.x(d),y,7,c,P.ground,1.3);
 if(a===b)s.dot(key+'singleton',p.x(a),y,9,c);
}
function pool(s,days,{cap=8,shared=false,witness=false,only=null,adjacent=0,question=null,max=13,guard=0,boundsText=false}={}){
 if(question)s.txt('ask',question,640,85,48,P.ink,'middle',600);
 else s.txt('cap-name',cap+' virtual docks',92,90,37,P.ink,'start',600);
 const base=numberline(s,'start',{cap,max,y:450});
 for(const [j,d] of days.entries()){
  if(only!==null&&only!==d)continue;
  const ext=bounds(d,cap,guard);
  stripe(s,'strip'+d,base,ext,224+j*111,color(d),label(d));
  if(boundsText){
   s.txt('lower-b'+d,String(ext[0]),base.x(ext[0]),194+j*111,34,color(d),'middle',600);
   if(ext[0]!==ext[1])s.txt('upper-b'+d,String(ext[1]),base.x(ext[1]),194+j*111,34,color(d),'middle',600);
  }
 }
 if(shared||witness){
  const L=Math.max(...days.map(d=>bounds(d,cap,guard)[0])),U=Math.min(...days.map(d=>bounds(d,cap,guard)[1]));
  if(L<=U&&shared){
   s.box('overlap-halo',base.x(L)-15,181,base.x(U)-base.x(L)+30,271,'#ffd54a','none',8,{opacity:.12});
   stripe(s,'common',base,[L,U],397,P.gold,null);
   s.txt('common-start',L===U?'Only '+L+' bikes':'Shared opening',base.x((L+U)/2),154,36,P.gold,'middle',600);
  } else if(L>U&&witness){
   s.line('gapL',base.x(L),337,base.x(L),395,P.red,2.5);
   s.line('gapU',base.x(U),226,base.x(U),395,P.red,2.5);
   s.bracket('strip-gap',base.x(U),base.x(L),395,P.red,7);
   s.txt('strip-gap-text',L-U===1?'1 bike apart':'No shared count',base.x((L+U)/2),382,30,P.red,'middle',600);
  }
 }
 return base;
}
return {P,Us,bins,caseData,date,clock,label,color,fmt,low,high,fixed,flexible,bounds,span,failed,builder,ring,ribbon,receipts,axis,zone,dig,datekeys,mark,rack,numberline,stripe,pool};
})();
