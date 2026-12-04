'use strict';
const universe = {
  H0:70, c:299792.458, hubbleGyr:3.085677581491367e19/(70*31557600e9),
  E(z,m){return Math.sqrt(m*(1+z)**3+1-m);},
  age(m){return this.hubbleGyr*(m===1?2/3:2*Math.asinh(Math.sqrt((1-m)/m))/(3*Math.sqrt(1-m)));},
  distance(z,m){
    const n=100, step=z/n;
    let sum=1+1/this.E(z,m);
    for(let i=1;i<n;i++) sum+=(i%2?4:2)/this.E(i*step,m);
    return this.c/this.H0*(1+z)*step*sum/3;
  },
  // Nearest sample calibrates a single intercept against the dust reference.
  // The same intercept is retained for every overlay.
  intercept(){
    let sum=0, weight=0;
    for(const [,z,,mag,err] of supernovae.filter(row=>row[1]<.11)){
      sum+=(mag-5*Math.log10(this.distance(z,1)))/err**2;
      weight+=1/err**2;
    }
    return sum/weight;
  }
};
const fittedIntercept=universe.intercept();
const art = {
  ink:'#f1eee7',grid:'#414344',muted:'#c0c1b9',gold:'#ffc67a',blue:'#99b6ff',green:'#8ddaca'
};
function svgNode(s,tag,attrs,content){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
 Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));
 if(content!==undefined)n.textContent=content;s.append(n);return n;
}
function line(s,x1,y1,x2,y2,color=art.grid,width=1,dash=''){
 return svgNode(s,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash});
}
function label(s,x,y,text,size=14,color=art.ink,anchor='start'){
 return svgNode(s,'text',{x,y,fill:color,'font-size':size,'text-anchor':anchor},text);
}
function path(s,points,color,width=2.7,dash=''){
 return svgNode(s,'polyline',{points:points.map(a=>a.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':width,'stroke-dasharray':dash,'stroke-linejoin':'round'});
}
function dot(s,x,y,r,color){return svgNode(s,'circle',{cx:x,cy:y,r,fill:color});}
function axes(s,w,h,{xmax,ymin=0,ymax,xt,yt,xname,yname,grid=true}){
 const small=w<490, f=small?12:16,l=small?39:57,r=w-(small?12:24),top=44,b=h-55;
 const X=v=>l+v/xmax*(r-l),Y=v=>b-(v-ymin)/(ymax-ymin)*(b-top);
 for(const y of yt){line(s,l,Y(y),grid?r:l+5,Y(y));label(s,l-7,Y(y)+4,y,f,art.muted,'end');}
 for(const x of xt){line(s,X(x),b,X(x),b+4,art.muted);label(s,X(x),b+18,x,f,art.muted,'middle');}
 label(s,l,top-16,yname,f+2);label(s,(l+r)/2,b+45,xname,f+2,art.muted,'middle');
 return {X,Y,l,r,top,b,f};
}
function blackbody(nuGHz){
 if(!nuGHz)return 0;
 const nu=nuGHz*1e9;
 return 2*6.62607015e-34*nu**3/(299792458**2*Math.expm1(6.62607015e-34*nu/(1.380649e-23*2.725)))*1e20;
}
// The archive tabulates the small residual separately from its rounded intensity.
const highChannel=firas[firas.length-1];
function channelInset(s,plot,anchor,progress){
 const {r,top,b,f,X}=plot;
 const [x,y]=anchor;
 const left=Math.max(X(327),r-270),right=r;
 const header=top+Math.min(38,(b-top)*.13);
 const zero=header+f+6, span=Math.max(1,Math.min(122,(b-zero)*.61));
 const ordinate=residual=>zero-residual/750*span;
 const [,,delta,sigma]=highChannel;
 const whiskerY=ordinate(delta);
 const layer=svgNode(s,'g',{opacity:Math.min(1,progress/.24)});
 line(layer,x,y-9,x,ordinate(-750)+7,art.blue,1.3,'3 4');
 const panel=svgNode(layer,'g',{});
 svgNode(panel,'rect',{x:left,y:header-f-5,width:right-left,height:ordinate(-750)-header+f+12,fill:'#171a20'});
 label(panel,left+8,header,'Residual ± 1σ (kJy/sr)',f,art.ink);
 line(panel,left+7,zero,right-7,zero,art.gold,1.3,'4 3');
 label(panel,right-8,zero-3,'0',f,art.gold,'end');
 const marks=svgNode(panel,'g',{opacity:Math.max(0,Math.min(1,(progress-.27)/.38))});
 line(marks,x,ordinate(delta-sigma),x,ordinate(delta+sigma),art.blue,2.5);
 for(const value of [delta-sigma,delta+sigma])line(marks,x-5,ordinate(value),x+5,ordinate(value),art.blue,2.5);
 dot(marks,x,whiskerY,4,art.blue);
 label(marks,x-12,whiskerY+f*.33,`−${Math.abs(delta)} ± ${sigma}`,f,art.ink,'end');
}
function spectrum(s,w,h,step,residual=false){
 const plot=axes(s,w,h,{xmax:660,ymin:residual?-750:0,ymax:residual?200:420,xt:[0,150,300,450,600],yt:residual?[-600,-400,-200,0,200]:[0,100,200,300,400],xname:'Frequency (GHz)',yname:residual?'Residual intensity (kJy/sr)':'Intensity (MJy/sr)'});
 const {X,Y,r,top,f}=plot;
 if(residual)line(s,X(0),Y(0),r,Y(0),art.gold,2);
 if(!residual&&step>0){
   const extent=660*Math.min(1,step);
   path(s,Array.from({length:141},(_,i)=>[X(i*extent/140),Y(blackbody(i*extent/140))]),art.gold,3.4);
   label(s,r,top-16,'2.725 K blackbody',f,art.gold,'end');
 }
 for(const [k,intensity,delta,sigma] of firas){
   const x=X(k*29.9792458);
   if(residual){line(s,x,Y(delta-sigma),x,Y(delta+sigma),art.blue,1.3);dot(s,x,Y(delta),2.6,art.ink);}
   else dot(s,x,Y(intensity),w<450?2.1:3.2,art.ink);
 }
 const [k,intensity,delta]=highChannel;
 const GHz=k*29.9792458,x=X(GHz),y=Y(residual?delta:intensity);
 if(!residual&&step>1)channelInset(s,plot,[x,y],step-1);
 svgNode(s,'circle',{cx:x,cy:y,r:7.5,fill:'none',stroke:art.blue,'stroke-width':2});
 label(s,x-11,y-(residual?13:28),Math.round(GHz)+' GHz',f,art.blue,'end');
}
function chamber(s,w,h,p){
 const l=w*.12,start=w*.54,end=w*.85,wall=start+(end-start)*p,top=h*.28,base=h*.72;
 svgNode(s,'rect',{x:l,y:top,width:wall-l,height:base-top,fill:'#21322e'});
 line(s,l,top,end+10,top,art.muted,2);line(s,l,base,end+10,base,art.muted,2);line(s,l,top,l,base,art.muted,2);
 line(s,start,top-9,start,base+9,art.blue,1.5,'4 5');line(s,wall,top-6,wall,base+6,art.gold,5);
 label(s,l,top-26,'Physical volume of a comoving region',w<450?15:23);
 if(p>.02){
   const y=base+13;
   line(s,start,y,wall,y,art.gold);
   for(const x of [start,wall])line(s,x,y-4,x,y+4,art.gold);
   if(p>.75)label(s,wall,base+35,'Added volume',w<450?13:17,art.gold,'end');
 }
 label(s,(l+wall)/2,(base+top)/2+8,'Vacuum',w<450?19:28,art.green,'middle');
}
function eras(s,w,h,p){
 const l=55,r=w-18,top=55,b=h-58,X=x=>l+(r-l)*(x+5)/5,Y=y=>b-(y+2)/18*(b-top);
 label(s,l,22,'Density / present critical density',w<440?14:19);
 for(const [v,t] of [[-2,'0.01'],[0,'1'],[4,'10⁴'],[8,'10⁸'],[12,'10¹²'],[16,'10¹⁶']]){line(s,l,Y(v),r,Y(v));label(s,l-7,Y(v)+4,t,13,art.muted,'end');}
 for(const [v,t] of [[-5,'10⁻⁵'],[-3,'10⁻³'],[-1,'0.1'],[0,'1']])label(s,X(v),b+21,t,13,art.muted,'middle');
 label(s,(l+r)/2,b+46,'Scale factor relative to today',14,art.muted,'middle');
 for(const [v,n,c] of [[9e-5,4,art.blue],[.3,3,art.gold],[.69991,0,art.green]]){
   const pts=[];for(let i=0;i<=150;i++){const x=-5+i/150*(4.999*p),y=Math.log10(v)-n*x;if(y>=-2&&y<=16)pts.push([X(x),Y(y)]);}path(s,pts,c);
 }
 [['Radiation',art.blue],['Matter',art.gold],['Vacuum',art.green]].forEach(([v,c],i)=>label(s,l+(r-l)*i/3,top-9,v,13,c));
}
function expansionRates(s,w,h,extent){
 const {X,Y,f}=axes(s,w,h,{xmax:.9,ymin:.8,ymax:2.7,xt:[0,.2,.4,.6,.83],yt:[1,1.5,2,2.5],xname:'Supernova redshift',yname:'Predicted expansion rate / rate today',grid:false});
 const end=.026+(.83-.026)*extent;
 for(const [matter,color,name] of [[1,art.gold,'Matter only'],[.3,art.green,'30% matter']]){
   const points=Array.from({length:81},(_,i)=>{const z=end*i/80;return [X(z),Y(universe.E(z,matter))];});
   path(s,points,color,3);
   const value=universe.E(end,matter);
   dot(s,X(end),Y(value),4,color);
   if(extent===1)label(s,X(end)-6,Y(value)-12,name+' · '+value.toFixed(2),f,color,'end');
 }
 if(extent===0||extent===1){
   const z=extent===0?.026:.83;
   const x=X(z),axisY=Y(.8);
   line(s,x,axisY-18,x,axisY,art.muted,1,'2 2');
   label(s,x+(extent===0?5:-5),axisY-11,extent===0?'SN 1992P':'SN 1997ap',f,art.muted,extent===0?'start':'end');
 }
}
function inverseRates(s,w,h){
 const {X,Y,f}=axes(s,w,h,{xmax:.9,ymax:1.16,xt:[0,.2,.4,.6,.83],yt:[0,.25,.5,.75,1],xname:'Supernova redshift',yname:'Reciprocal expansion rate · 1/E(z)',grid:false});
 const limit=.83;
 const curve=matter=>Array.from({length:101},(_,i)=>{
   const z=limit*i/100;
   return [X(z),Y(1/universe.E(z,matter))];
 });
 const dust=curve(1),mixed=curve(.3),base=Y(0),end=X(limit);
 function area(points,color){
   svgNode(s,'polygon',{points:points.map(p=>p.join(',')).join(' '),fill:color,'fill-opacity':.18});
 }
 area([[X(0),base],...dust,[end,base]],art.gold);
 area([...mixed,...dust.slice().reverse()],art.green);
 line(s,end,base,end,Y(1/universe.E(limit,.3)),art.muted,1.3,'4 4');
 path(s,dust,art.gold,2.7);path(s,mixed,art.green,2.7);
 const labels=[[.3,'30% matter',art.green],[1,'Matter only',art.gold]];
 for(const [matter,name,color] of labels){
   const y=Y(1/universe.E(limit,matter));
   dot(s,end,y,4,color);
   const text=label(s,end-7,y+f+7,name,f,color,'end');
   if(matter===.3){
     const leftEdge=end-7-text.getComputedTextLength();
     const z=limit*(leftEdge-X(0))/(end-X(0));
     text.setAttribute('y',Y(1/universe.E(z,matter))-8);
   }
 }
 label(s,X(.805),Y(0)-8,'SN 1997ap',f,art.muted,'end');
}
function pulse(s,w,h,count){
 const left=w<490?16:w*.055, span=w-2*left, unit=Math.min(78,h*.15);
 const size=w<450?14:20;
 const rows=[[h*.34,unit,.13,'Emitted',art.gold,'1 s'],[h*.72,unit/2,.26,'Received',art.blue,'2 s']];
 for(const [base,height,spacing,name,color,interval] of rows){
   label(s,left,base-height-17,name+' · '+(name==='Emitted'?'2 eV':'1 eV'),size,color);
   line(s,left,base,left+span,base);
   const first=left+span*.05, next=first+span*spacing;
   for(let i=0;i<count;i++)line(s,first+span*i*spacing,base-height,first+span*i*spacing,base,color,4);
   if(count>1){
     const y=base+12;
     line(s,first,y,next,y,color);
     for(const x of [first,next])line(s,x,y-4,x,y+4,color);
     label(s,(first+next)/2,y+size+2,interval,size,color,'middle');
   }
 }

}
function snResidual(s,w,h,model,p){
 const {X,Y,f,r,l,top}=axes(s,w,h,{xmax:.9,ymin:-1.55,ymax:1.8,xt:[0,.2,.4,.6,.8],yt:[-1,0,1],xname:'Redshift',yname:'Effective B residual (mag) · positive is fainter'});
 line(s,l,Y(0),r,Y(0),art.gold,2,'5 5');
 if(model){
   const curve=[];
   for(let i=1;i<=101;i++){
     const z=.9*i/101*p;
     if(z>0)curve.push([X(z),Y(5*Math.log10(universe.distance(z,.3)/universe.distance(z,1)))]);
   }
   path(s,curve,art.green);
 }
 let target;
 for(const [name,z,,mag,err] of supernovae){
   const y=mag-fittedIntercept-5*Math.log10(universe.distance(z,1));
   const c=z<.11?art.muted:art.blue;
   line(s,X(z),Y(y-err),X(z),Y(y+err),c,1);dot(s,X(z),Y(y),2.7,c);
   if(name==='1997ap')target={x:X(z),y:Y(y),residual:y,err};
 }
 const {x,y,residual,err}=target;
 svgNode(s,'circle',{cx:x,cy:y,r:6,fill:'none',stroke:art.ink,'stroke-width':2});
 const elbow=X(.70),calloutY=Y(1.17);
 path(s,[[x-5,y-5],[elbow,calloutY],[elbow-8,calloutY]],art.ink,1.25);
 label(s,elbow-11,calloutY-3,'SN 1997ap',f,art.ink,'end');
 label(s,elbow-11,calloutY+f+1,'+'+residual.toFixed(2)+' ± '+err.toFixed(2)+' mag',f,art.ink,'end');
 dot(s,l+3,top+3,3,art.muted);label(s,l+12,top+7,'Nearby calibration',f,art.muted);
 const next=l+(w<490?123:180);
 dot(s,next,top+3,3,art.blue);label(s,next+9,top+7,'Distant sample',f,art.blue);
 // Keep model keys below the cloud of measurements.
 line(s,l+6,Y(-1.18),l+25,Y(-1.18),art.gold,2,'5 5');
 label(s,l+30,Y(-1.18)+4,'Flat matter only',f,art.gold);
 if(model){
   line(s,next,Y(-1.18),next+19,Y(-1.18),art.green,2.7);
   label(s,next+24,Y(-1.18)+4,'30% matter',f,art.green);
 }
}
function wavefront(s,w,h,p){
 const l=w*.11,r=w*.91,fs=w<420?13:17;
 const models=[['Closed',Math.sin,art.gold],['Flat',x=>x,art.muted],['Open',Math.sinh,art.green]];
 label(s,l,22,'Equal emission angle · equal radial distance',fs);
 models.forEach(([name,transverse,c],i)=>{
   const row=(h-55)/3,y=38+(i+.5)*row,scale=row*.28;
   line(s,l,y,r,y,art.grid,1,'3 5');dot(s,l,y,3,c);
   for(const sign of [-1,1]){const points=Array.from({length:61},(_,j)=>{const x=j/60*p;return [l+(r-l)*x,y+sign*scale*transverse(x)];});path(s,points,c,2);}
   const end=l+(r-l)*p,spread=scale*transverse(p);line(s,end,y-spread,end,y+spread,c,2);
   label(s,l,y-row*.33,name,fs,c);
   if(p>.99)label(s,r,y-row*.33,transverse(1).toFixed(2)+' R',fs,c,'end');
 });
}
