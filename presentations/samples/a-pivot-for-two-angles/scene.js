'use strict';
const D=NASA, E=D.archived, A='#86d8ca',P='#efa3c8',Y='#ffd54a',R='#ff957f',I='#f2f0e9',M='#bdbbb5',G='#494946',B='#111111',F='#203931',C=['#efa3c8','#86d8ca','#ff957f'];
const title='A Pivot for Two Angles';
const portal={
 4:{options:['Paired taps','Interpolate'],label:'How do we get the pressure gap at one chord position?'},
 10:{options:['Positive','Zero','Negative'],label:'Normal moment after moving the pivot to 0.35 chord'},
 12:{min:0,max:.60,step:.001,val:.250,label:'Pivot p',fmt:x=>x.toFixed(3)+' chord'},
 13:{options:['Ahead','At .25','Behind'],label:'Zero-moment pivot relative to one-quarter chord'},
 16:{options:['Near 0°','Near 10°','Same'],label:'Larger change in the zero when the same first moment is added'},
 20:{options:['At zero','Above zero','Never'],label:'Do these curves agree, and where relative to zero?'},
 23:{options:['One zero','Pair match','Same'],label:'Bigger response to equal numerator perturbations'},
 26:{options:['Higher','Equal','Lower'],label:'Third moment at the fixed two-angle pivot'},
 29:{min:.225,max:.300,step:.0001,val:.2616,label:'Pivot p',fmt:x=>x.toFixed(4)+' chord'},
 38:{options:['Elsewhere','At the fit','No'],label:'Can three modeled moments agree within 0.004 in spread?'}
};
const protect=new Set([2,3,4,6,7,8,9,10,13,15,16,18,19,20,22,23,25,26,29,30,31,34,35,36,37,38,41]);
const n=(x,k=5)=>Number(x).toFixed(k),signed=(x,k=5)=>(x<0?'−':'+')+n(Math.abs(x),k);
const moment=(i,p)=>p*D.N[i]-D.Q[i];
const spread=p=>Math.max(...E.map((_,i)=>moment(i,p)))-Math.min(...E.map((_,i)=>moment(i,p)));
const q=p=>E[1].cells.find(c=>c[0]<=p&&p<=c[1]);
const gap=p=>{let [a,b,u,v]=q(p);return u+(v-u)*(p-a)/(b-a)};
let W=1280,H=720,portrait=false,scale=1,paper;
const met=document.createElement('canvas').getContext('2d');
function add(id,type,v,style={}){
 if(paper.has(id))throw Error('duplicate graphic '+id);
 const o={id,type,v,opacity:1,fill:'none',stroke:'none',sw:0,...style};
 paper.set(id,o);return o
}
function T(id,s,x,y,size=34,col=I,anchor='middle',width=93,bold=false){
 const text=String(s),weight=bold?600:400;size=portrait?size*.94:size;
 met.font=weight+' 100px "Fira Sans",sans-serif';
 const max=W*width/100, length=met.measureText(text).width;
 size=Math.min(size,100*max/Math.max(1,length));
 return add(id,'text',[x*W/100,y*H/100,size],{text,anchor,fill:col,weight})
}
function K(id,tex,x,y,size=45,width=93,color=I){
 return add(id,'math',[x*W/100,y*H/100,size*(portrait?.90:1),W*width/100],{tex,fill:color})
}
function line(id,x1,y1,x2,y2,color=G,sw=3,dash=''){
 return add(id,'line',[W*x1/100,H*y1/100,W*x2/100,H*y2/100],{stroke:color,sw,dash})
}
function path(id,pts,color=A,sw=3,fill='none',closed=false,opacity=1,dash=''){
 return add(id,'path',pts.flatMap(([x,y])=>[x*W/100,y*H/100]),{stroke:color,sw,fill,closed,opacity,dash})
}
function rect(id,x,y,w,h,c=D,r=0,border='none',sw=0,opacity=1){
 return add(id,'rect',[x*W/100,y*H/100,w*W/100,h*H/100,r],{fill:c,stroke:border,sw,opacity})
}
function point(id,x,y,c=A,r=7,open=false){
 return add(id,'circle',[x*W/100,y*H/100,r],{fill:open?B:c,stroke:c,sw:open?2.5:0})
}
function diamond(id,x,y,c=R,r=8){
 const w=100*r/W,h=100*r/H;
 return path(id,[[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c,1,c,true)
}
function ruler(k,vals,X,y,sz=28,style=String){
 line(k+'axis',X(vals[0]),y,X(vals.at(-1)),y,G,2.2);
 for(const u of vals){const x=X(u);line(k+'t'+u,x,y,x,y+1.1,M,1.5);T(k+'n'+u,style(u),x,y+4.8,sz,M,'middle',10)}
}
function ticksOn(prefix,values,X,y,fmt=String,size=28){
 ruler(prefix,values,X,y,size,fmt)
}
function rtick(i,v,x,y,ink=M){T(i,v,x,y,29,ink,'end',8,true)}
function chord(i){
 const z=E[i===25?2:1];
 const x=p=>9+83*p,y=c=>i===25?34-c*7.8:31-c*11.5;
 const prim=z.upper.find(x=>x[0]===.0135);
 if(i===1){
   const lo=portrait?12:43, wide=portrait?75:49, center=portrait?58:51;
   const X=u=>lo+wide*u;
   const thick=u=>5*.12*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1036*u*u*u*u);
   const Y0=(u,s)=>center+(u-.35)*(portrait?12:12)+s*thick(u)*wide*2.55;
   const sweep=Array.from({length:91},(_,k)=>(k/90)**1.7);
   const upper=sweep.map(u=>[X(u),Y0(u,-1)]),lower=sweep.map(u=>[X(u),Y0(u,1)]);
   path('aero-shadow',upper.map(([u,v])=>[u+1,v+5]).concat(lower.slice().reverse().map(([u,v])=>[u+1,v+5])),'none',0,'#253b36',true,.75);
   path('aero-profile',upper.concat(lower.slice().reverse()),'#859b93',3.2,'#243635',true);
   path('chord-model',sweep.map(u=>[X(u),Y0(u,0)]),'#7f8880',1.6,'none',false,.65,'6 6');
   for(const [key,rows,c,side]of [['up',z.upper,A,-1],['lo',z.lower,P,1]]){
     rows.forEach(([u],k)=>point(key+'tap'+k,X(u),Y0(u,side),c,4.8));
   }
   point('pin',X(prim[0]),Y0(prim[0],-1),Y,9);
   if(portrait){T('t1','A Pivot for',8,13,63,I,'start',87,true);T('t2','Two Angles',8,25,63,I,'start',87,true)}
   else{T('t1','A Pivot for',7,40,72,I,'start',33,true);T('t2','Two Angles',7,53,73,I,'start',34,true)}
   return
 }
 T('cp','Pressure coefficient',8,8,36,M,'start',68);
 const pts=[['up',z.upper,A],['lo',z.lower,P]];
 for(const [s,rows,c] of pts){
  const v=rows.map(([u,k])=>[x(u),y(k)]);
  if(i!==2&&i!==25)path(s+'curve',v,c,3.5);
  rows.forEach(([u,k],i)=>point(s+'tap'+i,x(u),y(k),c,4.8));
 }
 if(i===2)point('pin',x(prim[0]),y(prim[1]),Y,9)
 line('ref',9,y(0),92,y(0),G,2,'8 7');
 for(const u of (i===25?[-6,-4,-2,0,1]:[-4,-2,0,1]))rtick('value'+u,u,7.2,y(u));
 ruler('station',[0,.25,.5,.75,1],x,83,27,v=>v===0||v===1?v:n(v,2));
 T('which','x/c',50,95,31,M);
 T('upper','Upper taps',36,19,35,A);T('lower','Lower taps',70,19,35,P);
 if(i===25){
   T('case','15.0299°',91,69,39,Y,'end',31,true)
 }
}
function local(i){
 const x=u=>8+u/.05*83,y=c=>72-(c+4.3)*8.3, D0=E[1];
 T('here','x/c = 0.02',50,8,43,M);
 const colors=[A,P];
 for(let j=0;j<2;j++){
    const set=j===0?D0.upper:D0.lower;
    const all=set.slice(0,3);const c=colors[j];
    if(i===5)path('edge'+j,all.map(d=>[x(d[0]),y(d[1])]),c,4.5);
    for(let k=0;k<2;k++){
      const [a,b]=all[k],X=x(a),V=y(b);
      point('known'+j+'-'+k,X,V,c,7.6);
      T('coord'+j+'-'+k,n(a,4),X,V+(j===0?5.6:-5.4),31,c,'middle',27,true);
    }
 }
 const s=D.sample[0];const pos=x(s[0]),l=E[1].lower[0],r=E[1].lower[1];
 const Cpl=l[1]+(s[0]-l[0])*(r[1]-l[1])/(r[0]-l[0]);
 line('xcut',pos,14,pos,71,Y,3,'8 6');
 if(i===5){
    const top=y(Cpl),bottom=y(Cpl-s[2]);
    line('measure',pos,top,pos,bottom,Y,5);
    point('q1',pos,top,Y,8);point('q2',pos,bottom,Y,8);
    T('gap','Gap: '+n(s[2],3),pos+4,(top+bottom)/2,47,Y,'start',38,true)
 }
 ticksOn('x',[0,.02,.04],x,75,v=>v===0?v:n(v,2));
 if(i===4)T('ask','How would you compare at this x/c?',50,94,41,I);
 if(i===3)T('foot','Four measurements at staggered positions',50,92,36,M);
 if(i===5)T('cp','Interpolate each surface first.',50,93,42,I);
}
function deltas(i){
 const x=p=>9+82*p,V=w=>74-w*11.2;
 const d=E[1].cells, ar=[[x(d[0][0]),V(0)],...d.map(q=>[x(q[0]),V(q[2])]),[x(d.at(-1)[1]),V(d.at(-1)[3])],[x(d.at(-1)[1]),V(0)]];
 T('gap','Lower minus upper  Cₚ',9,9,39,M,'start',76);
 path('area',ar,'none',0,'#1b463b',true,.82);
 path('wiggle',ar.slice(1,-1),A,4.5);
 line('zero',9,V(0),91,V(0),G,2.6);
 for(const p of [.02,.90]){
  const X=x(p);line('cut'+p,X,20,X,77,Y,2.5,'8 5');T('edge'+p,n(p,2),X+(p<.03?1:-1),81,31,Y,p<.03?'start':'end',15,true)
 }
 if(i===6){
    T('none','Measured support only',50,94,37,I);
    return
 }
 const start=.0251,end=.1,
  picked=d.filter(([u,v])=>u>=start&&v<=end);
 if(i===7){
   for(const [j,q]of picked.entries())line('element'+j,x(q[0]),V(q[2]),x(q[0]),V(0),A,2.1).opacity=.5;
   K('integral','N=\\int_{.02}^{.90}\\!w(x)\\,dx',39,94,47,62,A);
   T('total',n(D.N[1],6),92,94,37,I,'end',28,true);
 }else if(i===8){
   const pivot=x(.25);
   line('pivot',pivot,27,pivot,74,P,4,'8 6');
   for(const [k,p]of [.085,.20,.51,.76].entries()){
     const xp=x(p),hh=V(gap(p));
     line('up'+k,xp,74,xp,hh,A,3);
     point('tip'+k,xp,hh,A,7);
     line('lever'+k,xp,78+3*k,pivot,78+3*k,p>.25?R:P,2)
   }
   K('M','M_N(p)=\\int (p-x)w(x)\\,dx',50,96,40,94,I);
 }else{
   T('pivot','p = .25 chord',8,90,35,P,'start',43);
   T('m','Mₙ = '+signed(moment(1,.25)),92,90,42,Y,'end',45,true);
   line('shaft',x(.25),31,x(.25),74,P,4,'7 7')
 }
}

function cutPlot(i){
 const xx=p=>10+80*p;
 const M0=moment(1,.25);
 if(i===10||i===13){
   T('valueN','N = '+n(D.N[1],6),12,19,40,A,'start',64,true);
   T('valueM','Mₙ(.25) = '+signed(M0),12,33,41,I,'start',81);
   const y=60;
   line('chord',xx(0),y,xx(1),y,G,5);
   for(const [k,p,l,c] of (i===10?[['old',.25,'.25',P],['new',.35,'.35',Y]]:[['old',.25,'.25',P]])){
     diamond(k,xx(p),y,c,10);
     T('pos'+k,l,xx(p),y+7,30,c,'middle',16,true)
   }
   T('question',i===10?'What sign at .35 chord?':'Where does the normal moment vanish?',50,87,42,I);
   return
 }
 if(i===11){
   const x=xx(.25),t=xx(.35),y=45;
   line('chord',xx(0),y,xx(1),y,G,5);diamond('old',x,y,P,10);diamond('new',t,y,Y,10);
   line('shift',x,y-5,t,y-5,Y,3);T('step','+.10',.5*(x+t),y-10,38,Y,'middle',17,true);
   K('hold','M_N(.35) = M_N(.25) + .10N',50,18,56,91,I);
   T('res',signed(M0)+' + '+n(.10*D.N[1])+' = '+signed(moment(1,.35)),50,78,48,Y,'middle',93,true);return
 }
 K('zero','p=\\frac{Q}{N}',50,22,65,90);
 K('exact','p\\approx 0.26096',50,43,56,91,Y);
 const yy=69,X=x=>14+72*(x-.2)/.12;
 line('s',X(.20),yy,X(.32),yy,G,4);
 point('mark',X(.25),yy,P,7);diamond('x0',X(E[1].pzero),yy,Y,10);
 T('ps1','.25',X(.25),yy+9,36,P);
 T('ps2','.26096',X(E[1].pzero)+2,yy-9,39,Y,'start',32,true);
}
function slopeView(i,p){
 const x=u=>10+80*u/.6,y=m=>76-(m+.24)/.54*58;
 const mm=moment(1,p);
 T('force','N = '+n(D.N[1],6),10,10,38,A,'start',54,true);
 line('zero',10,y(0),90,y(0),G,2.7,'8 6');
 for(const tick of [-.2,0,.2])rtick('m'+tick,tick===0?'0':signed(tick,1),8.2,y(tick),M);
 path('M',[[x(0),y(moment(1,0))],[x(.6),y(moment(1,.6))]],A,5.5);
 line('p',x(p),y(mm),x(p),77,P,2.6,'7 6');
 diamond('cross',x(p),y(mm),Y,10);
 T('m','Mₙ = '+signed(mm),91,11,40,Y,'end',42,true);
 ticksOn('p',[0,.15,.30,.45,.60],x,79,u=>n(u,2));
 T('scope','p = '+n(p,3)+' chord',50,93,36,I)
}
function sym(i){
 if(i===15){
   const x=p=>9+82*p,V=w=>48-w*250;
   const a=E[0].cells,d=V(0);T('gap','Near zero incidence: 0.0169°',50,9,39,M);
   line('axis',x(.02),d,x(.90),d,G,2,'6 5');
   for(const [j,[u,v,r,s]]of a.entries()){
    path('r'+j,[[x(u),d],[x(u),V(r)],[x(v),V(s)],[x(v),d]],'none',0,(r+s)/2>=0?'#215142':'#512d24',true,.81);
    line('w'+j,x(u),V(r),x(v),V(s),(r+s)/2>=0?A:R,4);
   }
   T('value','N = '+signed(D.N[0],6),50,91,46,I,'middle',90,true);return
 }
 if(i===16||i===17){
   const pair=[[0,'0.0169°',P],[1,'10.0254°',A]];
   T('trial','Increase Q by .001, keep N fixed.',50,10,42,I,'middle',92,true);
   for(let j=0;j<2;j++){
    const [k,a,c]=pair[j],y=31+27*j;
    T('alpha'+k,a,8,y,38,c,'start',34,true);
    T('N'+k,'N = '+signed(D.N[k],6),92,y,36,I,'end',54);
    if(i===17){
      const g=D.qoffset[k],sc=60*Math.min(1,Math.abs(g)/.07);
      const ends=g<0?[81-sc,81]:[21,21+sc];
      line('move'+k,ends[0],y+8,ends[1],y+8,c,6);
      diamond('arrow'+k,g<0?ends[0]:ends[1],y+8,Y,7);
      T('motion'+k,signed(g,5),92,y+13,36,c,'end',43,true)
    }
   }
   if(i===16)T('ask','Which zero moves farther?',50,91,47,I);
   else T('units','Movement of zero along chord',50,93,37,M)
   return
 }
 if(i===18){
   const X=v=>9+(v-.25)*82/.1;
   T('test','Omit one interior tap',50,11,44,I);
   for(let j=0;j<2;j++){
    const a=E[j],c=j?A:P,y=37+j*25;
    T('case'+j,n(a.meta.alpha,4)+'°',9,y-9,36,c,'start',43,true);
    const r=a.zero_remove.map(x=>x[2]);
    for(let k=0;k<r.length;k++)point('sample'+j+'-'+k,X(r[k]),y+Math.sin(k*4.3)*3.2,c,4.2);
    const lo=Math.min(...r),hi=Math.max(...r);
    line('range'+j,X(lo),y,X(hi),y,Y,2);
    T('w'+j,n(lo,3)+' to '+n(hi,3),92,y+8,34,c,'end',48,true)
   }
   ticksOn('x',[.25,.275,.30,.325,.35],X,81,u=>n(u,3),26);
   T('units','Inferred zero p (chord)',50,96,34,M);return
 }
 const x=p=>11+78*p/.55;
 T('label','Illustration: shift the whole pressure gap',50,10,39,M);
 K('uniform','w(x)\\mapsto w(x)+'+n(D.uniform_zero,5),50,29,52,93,I);
 line('origin',11,51,89,51,G,2,'8 6');T('n0','0',9.2,51,29,M,'end',8);
 line('flat',11,66,89,66,Y,5);T('value','Mₙ = '+signed(D.moment_flat),50,59,36,Y,'middle',82,true);
 ticksOn('p',[0,.25,.50],x,76,u=>n(u,2),27);
 T('earned','Flat does not mean zero.',50,95,41,I)
}
function momentGraph(id,ii,{left=.225,right=.30,high=.055,low=-.050,at=null,box=null,zero=true,labels=true,mask=false}={}){
 const x=p=>10+80*(p-left)/(right-left),y=m=>74-(m-low)*57/(high-low);
 if(zero)line(id+'zero',10,y(0),90,y(0),G,2,'7 6');
 for(const j of ii){
  const c=C[j];
  path(id+'g'+j,[[x(left),y(moment(j,left))],[x(right),y(moment(j,right))]],c,5);
 }
 if(at!==null){
  const s=x(at);line(id+'p',s,16,s,78,Y,2.2,'7 5');
  if(!mask)for(const j of ii)point(id+'m'+j,s,y(moment(j,at)),C[j],j===2?8:7,true);
  if(box!==null){
   const vals=ii.map(j=>moment(j,at)),lo=Math.min(...vals),hi=Math.max(...vals);
   line(id+'range',s+1.5,y(lo),s+1.5,y(hi),Y,3);
   for(const [k,z]of [lo,hi].entries())line(id+'n'+k,s+.6,y(z),s+2.4,y(z),Y,2.3)
  }
 }
 const mm=high-low;const mt=[mm<.009?-.001:mm<.045?-.01:-.04,0,mm<.009?.001:mm<.045?.01:.04];
 for(const [k,m]of mt.entries())
   if(low<=m&&m<=high)rtick(id+'range'+k,m===0?'0':signed(m,mm<.009?3:2),8.7,y(m),M);
 const marks=right-left<.02?[left,(left+right)/2,right]:right-left<.05?[left,(left+right)/2,right]:[.23,.25,.27,.29].filter(p=>left<=p&&p<=right);
 ticksOn(id+'a',marks,x,81,p=>n(p,right-left<.05?4:2),29);
 if(labels){
   for(const [k,j]of ii.entries()){
    const c=C[j],X=10+k*29;
    T(id+'case'+j,n(E[j].meta.alpha,4)+'°',X,8,33,c,'start',25,true)
   }
 }
 return [x,y]
}
function twoMatch(i){
 const p=D.pairs[0],matching=D.M01;
 if(i===20){
   const [x,y]=momentGraph('cross',[0,1],{left:.254,right:.269,low:-.0075,high:.0075});
   T('hook','Equal at zero, above zero, or never?',50,94,39,I);
    return
 }
 if(i===21){
    const [x,y]=momentGraph('cross',[0,1],{left:.2600,right:.263,low:-.001,high:.002,at:p});
    const z=x(p),h=y(matching);
    line('m0',10,h,z,h,Y,2.8,'7 6');diamond('tie',z,h,Y,10);
    T('pivot','p = '+n(p,6),z+3,59,31,Y,'start',41,true);
    T('height','Equal at '+signed(matching,6),50,93,43,Y,'middle',92,true);
    return
 }
 T('p','First two traces only',50,10,39,M);
 K('root','p_*=\\frac{Q_{10}-Q_0}{N_{10}-N_0}',50,35,69,92,I);
 K('co','\\Delta N='+n(D.N[1]-D.N[0],6),50,66,62,91,A);
 T('foot','Chord position: '+n(p,6),50,90,41,Y,'middle',93,true);
}
function conditioning(i){
 T('premise','Both numerators increase by .001.',50,10,41,M);
 K('left','\\frac{Q_0}{N_0}',26,31,57,42,P);
 K('right','\\frac{\\Delta Q}{\\Delta N}',74,31,57,42,A);
 T('N0','N₀ = '+signed(D.N[0],6),26,45,34,P,'middle',46,true);
 T('DN','ΔN = '+n(D.N[1]-D.N[0],6),74,45,34,A,'middle',46,true);
 if(i===23){T('ask','Which inferred pivot moves farther?',50,83,45,I);return}
 const first=D.qoffset[0],later=D.qoffset[2];
 line('in0',18,63,50,63,G,2.1);line('in1',50,63,81,63,G,2.1);
 line('pivot',50,58,50,69,F,3.3);
 const x=s=>50+s/.075*35;
 line('shift0',x(first),63,50,63,P,5);diamond('point0',x(first),63,P,8);
 line('shift1',50,63,x(later),63,A,6);diamond('point1',x(later),63,A,8);
 T('q0',signed(first,6),26,78,42,P,'middle',46,true);
 T('qn',signed(later,6),74,78,42,A,'middle',46,true);
 T('small','Change in p (chord)',50,94,36,M);
}
function hold(i,p){
 const fit=D.pairs[0],y0=D.M01,held=D.held;
 if(i===26){
    T('p','Frozen p = '+n(fit,6),50,10,46,Y,'middle',92,true);
    T('match','First pair: Mₙ = '+signed(y0,6),50,27,39,A);
    const s=E[2];
    K('rhs','M_{15}(p)=pN_{15}-Q_{15}',50,46,52,95,R);
    T('N15','N = '+n(s.N,6),26,62,39,I,'middle',48);
    T('Q15','Q = '+n(s.Q,6),74,62,39,I,'middle',48);
    T('question','Where does the third trace land?',50,86,43,I);
    return
 }
 if(i===27){
    const [x,y]=momentGraph('cross',[0,1,2],{left:.256,right:.267,low:-.006,high:.012,at:fit,box:1});
    const a=x(fit);
    diamond('match',a,y(y0),Y,8);
    T('gap','Held gap: '+signed(held-y0,6),50,94,43,Y,'middle',93,true);
    return
 }
 if(i===28){
    const [x,y]=momentGraph('cross',[0,1,2],{left:.228,right:.279,high:.030,low:-.033});
    for(const [g,a,b]of [[0,0,1],[2,1,2]]){
      const x0=D.pairs[g],h=moment(a,x0);
      line('pair'+g,x(x0),y(h),x(x0),77,g===0?Y:R,2,'6 5');diamond('pt'+g,x(x0),y(h),g===0?Y:R,8);
    }
    T('first','First pair: '+n(fit,6),25,94,36,Y,'middle',46,true);
    T('second','Last pair: '+n(D.pairs[2],6),75,94,36,R,'middle',46,true);
    return
 }
 momentGraph('cross',[0,1,2],{left:.225,right:.300,high:.060,low:-.046,at:p,box:1});
 for(let j=0;j<3;j++)T('moving'+j,signed(moment(j,p),6),19+31*j,93,36,C[j],'middle',29,true);
}
function robust(i){
 const data=D.comparison.integration_windows;
 if(i===30){
    const x=v=>10+80*v;
    T('scope','Keep the comparison fixed only within a window.',50,9,40,I);
    for(let j=0;j<data.length;j++){
      const [[a,b],p,d]=data[j],col=j===0?Y:M,y=22+j*11;
      line('bar'+j,x(a),y,x(b),y,col,j===0?5:3.5);
      point('l'+j,x(a),y,col,5);point('r'+j,x(b),y,col,5);
      T('a'+j,n(a,a===.0251||a===.0135?4:3),x(a)+2,y-3,29,col,'start',29);
      T('b'+j,n(b,b===.8993||b===.9483?4:3),x(b)-2,y-3,29,col,'end',29);
    }
    T('ask','Could the third trace fall below the fitted pair?',50,90,42,I);
    return
 }
 if(i>=31&&i<=33){
   const left=i===33?.0025:0,right=.0072,x=g=>11+79*(g-left)/(right-left);
   T('held','Third minus fitted pair',50,10,45,I);
   const data2=i===31?data.map((a,j)=>[j===0?'Fixed .02 to .90':n(a[0][0],a[0][0]===.0251||a[0][0]===.0135?4:3)+' to '+n(a[0][1],a[0][1]===.8993||a[0][1]===.9483?4:3),a[2]]) : D.comparison.nearest.map(a=>[a[0]==='linear'?'Linear interpolation':'Nearest tap',a[2]]);
   if(i===33){
     const raw=D.comparison.leave_one_tap;
       raw.forEach(([k,_,__,p,d],j)=>point('r'+j,x(d),39+k*11+3.5*Math.sin(j*4.5),C[k],4.8));
     let lo=Math.min(...raw.map(row=>row[4])),hi=Math.max(...raw.map(row=>row[4]));
     T('label','Remove one interior tap in one setting',50,24,39,M);
     const y=77;line('gap',x(lo),y,x(hi),y,Y,2.7);diamond('lo',x(lo),y,Y,7);diamond('hi',x(hi),y,Y,7);
     T('l',signed(lo,6),x(lo),y+8,34,Y);T('r',signed(hi,6),x(hi),y+8,34,Y);
     T('caveat','117 perturbations, not confidence bounds',50,96,34,M);
   }else{
     data2.forEach(([s,u],j)=>{
       const v=31+j*(i===31?11:20),c=j===0?Y:A;
       T('r'+j,s,11,v-4,31,c,'start',54,true);
       line('l'+j,x(0),v,x(u),v,c,j===0?4:3);
       point('m'+j,x(u),v,c,7);
       T('n'+j,signed(u,6),x(u)+3,v,31,c,'start',30);
     });
     ticksOn('axis',[0,.002,.004,.006],x,86,p=>n(p,3),29);
   }
   return
 }
 if(i===34){
   const y=29;
   T('scope','NASA tunnel Test 119, Run 43',50,9,42,I);
   for(const [j,lab,x,cl]of [[0,'Incidence',16,M],[1,'Mach',47,M],[2,'Re in millions',76,M]])T('lab'+j,lab,x,y,34,cl,'middle',28);
   for(let j=0;j<3;j++){
      const a=E[j].meta,v=y+12+13*j,c=C[j];
      T('a'+j,n(a.alpha,4)+'°',16,v,36,c,'middle',29,true);
      T('b'+j,n(a.mach,4),47,v,34,I,'middle',26);
      T('c'+j,n(a.re_m,4),76,v,34,I,'middle',30);
   }
   T('credit','Actual data: Table II, points 4, 11 and 16',50,92,39,M);
   return
 }
 if(i===35){
    T('scope','What this strip calculation leaves out',50,9,42,I);
    const x=u=>9+82*u, top=[],bot=[];
    for(let j=0;j<=25;j++){
      const f=j/25,d=13*Math.sin(f*Math.PI)**.66*(1-.38*f);
      top.push([x(f),45-d]);bot.push([x(f),45+d]);
    }
    path('foil',top.concat(bot.reverse()),M,2.4,'#26302e',true);
    rect('nose',x(0),30,x(.02)-x(0),29,R,0,'none',0,.5);
    rect('tail',x(.90),30,x(1)-x(.90),29,R,0,'none',0,.5);
    line('win',x(.02),65,x(.90),65,Y,4);
    const z=x(.30);line('v',z,52,z,20,A,4);diamond('normal',z,20,A,6);
    line('v2',z,40,z-16,40,R,3);diamond('axial',z-16,40,R,6);
    T('N','Normal',z+3,20,34,A,'start',28);
    T('A','Axial',z-5,29,31,R);
    T('wintext','Measured window: .02 to .90 chord',50,80,36,Y,'middle',92,true);
    T('not','Not whole-airfoil moment',50,93,39,M);
    return
 }
 T('weak','A second near-level trace',50,11,42,I);
 const low=D.zero9.N, d=low-D.N[0];
 T('free','Free transition, ≈6 million',8,33,36,P,'start',53);
 T('n0',signed(D.N[0],6),92,33,40,P,'end',34,true);
 T('fixed','Fixed transition, ≈9 million',8,57,36,R,'start',53);
 T('n1',signed(low,6),92,57,40,R,'end',34,true);
 K('derivative','1/|\\Delta N|\\approx '+n(1/Math.abs(d),2),50,83,54,91,Y);
 T('label','Different tunnel conditions',50,96,33,M);
}
function decisive(i){
 if(i===37){
   const p=D.pairs[0],vals=E.map((_,j)=>moment(j,p));
   T('def','Width of the three moments',50,10,47,I);
   const x=m=>12+76*(m+.0008)/.0077;
   line('r',12,49,88,49,G,3.4);
   for(let j=0;j<3;j++){
     const u=x(vals[j]);line('l'+j,u,49,u,39-j*3,C[j],3);point('m'+j,u,49,C[j],j===2?8:7,true);
   }
   const a=x(Math.min(...vals)),b=x(Math.max(...vals));
   line('span',a,56,b,56,Y,3);line('L',a,53,a,59,Y,2);line('R',b,53,b,59,Y,2);
   K('rule','G(p)=\\max_i M_i(p)-\\min_i M_i(p)',50,79,53,92,Y);
   return
 }
 if(i===38||i===39){
    const p=i===38?D.pairs[0]:D.pairs[1];
    const [x,y]=momentGraph('decide',[0,1,2],{left:.249,right:.266,low:-.011,high:.012,at:p,box:1});
    const value=i===38?D.spread[0]:D.spread_at_best;
    const yy=94;
    T('value',i===38?'Width at fit: '+n(value,6):'Smallest width: '+n(value,6),50,yy,42,Y,'middle',93,true);
    line('len',93,y(.006),93,y(.010),M,3);line('top',92,y(.010),94,y(.010),M,2);line('bottom',92,y(.006),94,y(.006),M,2);
    T('axis','0.004',93,(y(.006)+y(.010))/2-8,30,M,'middle',14);
    return
 }
 if(i===40){
   const lo=.249,hi=.266,u=D.pairs[1];
   const x=p=>10+80*(p-lo)/(hi-lo), y=m=>73-(m+.002)*58/.017;
   const L=p=>moment(0,p)-moment(1,p),R1=p=>moment(2,p)-moment(1,p);
   T('L','M₀ − M₁₀',11,9,39,P,'start',43,true);
   T('R','M₁₅ − M₁₀',89,9,39,R,'end',43,true);
   line('zero',10,y(0),90,y(0),G,2,'8 6');
   path('left',[[x(lo),y(L(lo))],[x(hi),y(L(hi))]],P,4);
   path('right',[[x(lo),y(R1(lo))],[x(hi),y(R1(hi))]],R,4);
   path('envelope',[[x(lo),y(L(lo))],[x(u),y(L(u))],[x(hi),y(R1(hi))]],Y,5);
   diamond('touch',x(u),y(L(u)),Y,9);
   line('gate',10,y(.004),90,y(.004),M,1.6,'6 9');
   T('limit','0.004',92,y(.004)-4,31,M,'end',28);
   T('p','p = '+n(u,6),x(u),85,38,Y,'middle',54,true);
   T('bound','The spread meets this lower bound here.',50,95,37,M);
   return
 }
 const p0=D.pairs[0],p1=D.pairs[1];
 const x=u=>12+76*(u+.004)/.015;
 T('same','Exact match for two',50,10,43,I);
 T('approx','Smallest width for three',50,54,43,I);
 for(const [k,p,y]of [[0,p0,32],[1,p1,76]]){
   line('m'+k,12,y,88,y,G,2.2);
   const v=E.map((_,j)=>moment(j,p)),a=x(Math.min(...v)),b=x(Math.max(...v));
   line('range'+k,a,y,b,y,Y,4);
   for(let j=0;j<3;j++){const X=x(v[j]);line('tick'+k+j,X,y,X,y-5.2-j*3.4,C[j],3);point('p'+k+j,X,y-5.2-j*3.4,C[j],6)}
   T('p'+k,n(p,6)+' chord',90,y+7,35,Y,'end',54,true)
 }
}
function draw(i,v){
 paper=new Map();
 if(i===1||i===2||i===25)chord(i);
 else if(i>=3&&i<=5)local(i);
 else if(i>=6&&i<=9)deltas(i);
 else if(i===12)slopeView(i,v??portal[12].val);
 else if(i<=14)cutPlot(i);
 else if(i<=19)sym(i);
 else if(i<=22)twoMatch(i);
 else if(i<=24)conditioning(i);
 else if(i<=29)hold(i,v??portal[29]?.val);
 else if(i<=36)robust(i);
 else if(i<=41)decisive(i);
 return paper;
}

