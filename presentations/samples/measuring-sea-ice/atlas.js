'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const canvas=$('loom'), ctx=canvas.getContext('2d',{alpha:false}), stage=$('stage');
 const screen={dock:$('dock'),ask:$('ask'),lab:$('lab'),input:$('sweep'),buttons:$('ballot'),equation:$('formula')};
 const {june,july,anchor,limits,games,range}=Ice;
 const ground='#111111',ink='#f2f0e9',soft='#c5c4bd',rule='#555954',teal='#86d8ca',pink='#f6afcd',gold='#ffd54a',red='#ff8175';
 const shade=['#86d8ca','#f6afcd'],dim=['#284641','#563746'],side=['North','South'];
 const tau=Math.PI*2,clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,f)=>a+(b-a)*f,smooth=f=>f<=0?0:f>=1?1:f*f*(3-2*f),rise=(x,a,b)=>smooth((x-a)/(b-a));
 const count=n=>Math.round(n).toLocaleString('en-US'),mill=(n,k=3)=>(n/1e6).toFixed(k),sign=(n,k=3)=>(n<0?'−':'+')+mill(Math.abs(n),k);
 const mm=(n,k=3)=>mill(n,k)+' million km²',pct=(v,d=1)=>v.toFixed(d)+'%',degrees=n=>n.toFixed(3)+'°';
 const choose=(n,x,y)=>n?y:x;
 let W,H,T,B,P,short,D,run=null,frame=null,target=1,paused=false,seq=0,clock=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const font=(size,bold=false)=>(bold?'600 ':'400 ')+size+'px "Fira Sans", sans-serif';
 function put(s,x,y,size=B,c=ink,limit=W*.95,align='center',bold=false){
   ctx.font=font(size,bold);
   const measured=ctx.measureText(s).width;
   if(measured>limit)ctx.font=font(size*limit/measured,bold);
   ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);
 }
 function line(x,y,u,v,c=rule,d=1,dash=[]){
   ctx.beginPath();ctx.lineWidth=d;ctx.strokeStyle=c;ctx.setLineDash(dash);ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.setLineDash([]);
 }
 function box(x,y,w,h,c){
   ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
 }
 function border(x,y,w,h,c=rule,d=1,dash=[]){
   ctx.lineWidth=d;ctx.strokeStyle=c;ctx.setLineDash(dash);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);
 }
 function circle(x,y,r,c,fill=true,d=1){
   ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,tau);if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=d;ctx.stroke()}
 }
 function arrow(x,y,u,v,c=soft,d=1.5){
   line(x,y,u,v,c,d);
   const a=Math.atan2(v-y,u-x),z=Math.min(B*.45,Math.hypot(v-y,u-x)*.21);
   for(const b of [a-.55,a+.55])line(u,v,u-z*Math.cos(b),v-z*Math.sin(b),c,d);
 }
 function triangle(x,y,d,c=ink){
   ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-d*.68,y-d);ctx.lineTo(x+d*.68,y-d);ctx.fill();
 }
 const C=document.createElement('canvas'),cx=C.getContext('2d');
 const obtain=(w,h)=>{
   if(C.width!==w||C.height!==h){C.width=w;C.height=h}
   const a=cx.createImageData(w,h);return [a,new Uint32Array(a.data.buffer)];
 };
 function palette(t){
   const q=clamp((t-15)/85);
   const color=(lo,mi,hi)=>Math.round(q<.74?mix(lo,mi,q/.74):mix(mi,hi,(q-.74)/.26));
   return (255<<24)|(color(131,186,228)<<16)|(color(110,203,252)<<8)|color(24,80,231);
 }
 const codes=range(101).map(palette),uniform=0xffcad886|0;
 const cum=[0];for(let i=0;i<180;i++)cum.push(cum[i]+Ice.W[i]);
 function sheet({h,x,y,w,z,turn=0,pack=0,mask=0,focus=0,area=0,clip=0,region=0,one=0,cross=0,tint=0}){
   const data=region?july[h]:june[h],n=data.w,m=region?120:180;
   if(turn>.001){
     const a=turn*Math.PI,R=w/(2*Math.sin(Math.min(a,Math.PI/2))),u=R-z;
     const full=R-(a<Math.PI/2?u:R)*Math.cos(a);
     const d=Math.min(1,1.95*Math.min(y,T-y)/full);
     const dx=w*d,dy=full*d,ratio=Math.min(D,1360/Math.max(dx,dy));
     const nx=Math.max(1,Math.round(dx*ratio)),ny=Math.max(1,Math.round(dy*ratio));
     const [img,px]=obtain(nx,ny);
     for(let row=0;row<ny;row++){
       const dy=R-(row+.5)/ny*full;
       for(let col=0;col<nx;col++){
         const dx=((col+.5)/nx-.5)*w;
         const r2=dx*dx+dy*dy;if(r2>R*R||r2<u*u)continue;
         const theta=Math.atan2(dx,dy);if(Math.abs(theta)>a)continue;
         const k=Math.min(m-1,Math.floor((Math.sqrt(r2)-u)/z*m));
         const i=Math.floor((n+theta*(n/2)/a)%n),j=data.rows[k].p[i];
         if(j!==255)px[row*nx+col]=codes[j];
       }
     }
     cx.putImageData(img,0,0);ctx.imageSmoothingEnabled=false;
     ctx.drawImage(C,x-dx/2,y-dy/2,dx,dy);return;
   }
   const levels=mask<.002?codes:mask>.998?Array(101).fill(uniform):codes.map(c=>{
     let p=255<<24;for(let shift=0;shift<24;shift+=8)p|=Math.round(mix(c>>>shift&255,uniform>>>shift&255,mask))<<shift;return p
   });
   const M=area>0?m*5:m;
   const [img,px]=obtain(n,M);
   for(let j=0;j<m;j++){
     const row=data.rows[j],from=Math.round(mix(j/m,cum[j]/cum[m],area)*M),to=Math.round(mix((j+1)/m,cum[j+1]/cum[m],area)*M);
     let seen=0;
     for(let i=0;i<n;i++){
       const v=row.p[region?i:(i+n/2)%n];if(v===255)continue;
       const x0=Math.round(mix(i,seen++,pack));
       const color=clip&&j<20&&clip>.5?0xff575371:levels[v];
       for(let k=from;k<to;k++)px[(h?M-k-1:k)*n+x0]=color;
     }
   }
   cx.putImageData(img,0,0);
   let sw=n*Math.pow(13/n,focus),sh=M*Math.pow(13/M,focus);
   if(one){sw=mix(sw,1,one);sh=mix(sh,1,one)}
   const sy=h?m-1-anchor[h].k:anchor[h].k;
   const X=(n-sw)/2+.5*focus,Y=mix((M-sh)/2,sy+.5-sh/2,focus);
   ctx.imageSmoothingEnabled=sw>w*D*1.2;
   ctx.imageSmoothingQuality='high';ctx.drawImage(C,X,Y,sw,sh,x-w/2,y-z/2,w,z);
   if(tint>0){
     ctx.save();ctx.globalAlpha*=tint;rectangle({x,y,w,z,c:shade[h]});ctx.restore();
   }
   if(cross){ctx.save();ctx.globalAlpha*=cross;guide({x,y,w,z,h,mark:1});ctx.restore()}
   if(focus>.9&&one<.998){
     ctx.save();ctx.globalAlpha*=rise(focus,.90,1)*(1-rise(one,.85,1));
     if(one<.0001)for(let j=0;j<=13;j++){
       line(x-w/2+j*w/13,y-z/2,x-w/2+j*w/13,y+z/2,'#10191995',.75);
       line(x-w/2,y-z/2+j*z/13,x+w/2,y-z/2+j*z/13,'#10191995',.75);
     }
     border(x-w/sw/2,y-z/sh/2,w/sw,z/sh,gold,2);ctx.restore();
   }
 }
 function bandGuides({x,y,w,z,h,region=0,mode=0}){
   const depth=region?30:45;
   for(const a of (region?[60,70,80,90]:[60,80])){
     const j=(90-a)*4, r=mix(j/(4*depth),cum[j]/cum[4*depth],mode);
     const Y=y+(h?.5-r:r-.5)*z;
     line(x-w/2,Y,x+w/2,Y,'#f2f0e965',.9,[3,4]);
     put(a+'°',x-w/2-B*.37,Y,B*.76,soft,W*.094,'right');
   }
 }
 function guide({x,y,w,z,h,mark}){
   const j=anchor[h].k+.5,X=x+w*.5/1440,Y=y+(h?.5-j/180:j/180-.5)*z;
   line(X,y-z/2,X,y+z/2,gold,1.5);if(mark)circle(X,Y,Math.min(11,B*.44),gold,false,2);
 }
 function legend({x,y,w}){
   for(let p=15;p<=100;p++){
     const a=codes[p];box(x+w*(p-15)/86,y-B*.23,w/86+1,B*.46,'rgb('+(a&255)+','+(a>>>8&255)+','+(a>>>16&255)+')');
   }
   put('15%',x-B*.45,y,B*.86,teal,W*.15,'right');put('100%',x+w+B*.45,y,B*.86,ink,W*.15,'left');
 }
 function miniatures({x,y,w,z}){
   for(let h=0;h<2;h++)sheet({h,x,y:y+(.247*h*2-.247)*z,w,z:z*.475});
 }
 function swapRow({x,y,w,z}){
   border(x,y,w,z,rule);for(let j=1;j<7;j++)line(x+w*j/7,y,x+w*j/7,y+z,rule);
 }
 function swapFlag({x,y,w,z}){
   box(x,y,w,z,teal);border(x,y,w,z,ink,1.5);
 }
 function occupancy({h,x,y,w,z,a,c,r}){
   box(x,y,w*a,z,dim[h]);box(x,y,w*r,z,c);line(x,y+z+2,x+w,y+z+2,rule,1);
 }
 function rectangle({x,y,w,z,c,filled=1,faint=0}){
   box(x-w/2,y-z/2,w,z,faint?'#292b2b':'#202121');box(x-w/2,y+z/2-z*filled,w,z*filled,c);
   border(x-w/2,y-z/2,w,z,ink,1.25);
   if(filled<1)line(x-w/2,y+z/2-z*filled,x+w/2,y+z/2-z*filled,ink,1.1);
 }
 function ruler({x,y,w,c}){
   line(x-w/2,y,x+w/2,y,c,1.8);
   for(const a of [-1,1])line(x+a*w/2,y-B*.25,x+a*w/2,y+B*.25,c,1.5);
 }
 function circleGeometry({x,y,r,phi,grid=1,strip=0,angle=0,axis=1}){
   const u=Ice.rad(phi),dx=r*Math.cos(u),dy=r*Math.sin(u);
   const X=x+dx,Y=y-dy;
   ctx.save();ctx.strokeStyle=rule;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r,Math.PI,tau);ctx.stroke();
   if(grid>0){
     ctx.save();ctx.globalAlpha*=grid*.8;
     for(let i=1;i<=5;i++){
       ctx.beginPath();ctx.ellipse(x,y,r*i/6,r,0,Math.PI,tau);ctx.lineWidth=1;ctx.strokeStyle='#383d3a';ctx.stroke();
     }
     for(const a of [15,30,45,60,75]){
       let t=Ice.rad(a);line(x-r*Math.cos(t),y-r*Math.sin(t),x+r*Math.cos(t),y-r*Math.sin(t),'#383d3a',1);
     }
     ctx.restore();
   }
   line(x-r,y,x+r,y,soft,1.6);
   line(x,y,x,y-r,rule,1.3,[3,4]);
   if(strip){
     const a1=Ice.rad(phi+strip/2),a2=Ice.rad(phi-strip/2);
     ctx.fillStyle='#86d8ca50';ctx.beginPath();ctx.arc(x,y,r,-a1,-a2);ctx.lineTo(x-r*Math.cos(a2),y-r*Math.sin(a2));ctx.arc(x,y,r,Math.PI+a2,Math.PI+a1);ctx.closePath();ctx.fill();
     line(x-r*Math.cos(a1),y-r*Math.sin(a1),x+r*Math.cos(a1),y-r*Math.sin(a1),teal,1.4);
     line(x-r*Math.cos(a2),y-r*Math.sin(a2),x+r*Math.cos(a2),y-r*Math.sin(a2),teal,1.4);
   }
   line(x-dx,Y,x+dx,Y,teal,2);line(x,y,X,Y,ink,2);
   line(x,Y,X,Y,gold,Math.max(2,B*.13));
   circle(X,Y,Math.max(2.2,B*.16),gold);
   if(angle>.1&&phi>8){
     ctx.save();ctx.globalAlpha*=angle;ctx.beginPath();ctx.arc(x,y,r*.27,-u,0);ctx.strokeStyle=soft;ctx.lineWidth=1.5;ctx.stroke();
     put(Math.round(phi)+'°',x+r*.51*Math.cos(u/2),y-r*.51*Math.sin(u/2),B*.83,ink,r*.36);
     ctx.restore();
   }
   if(axis){
     put('R',x+r*.5,y+B*.75,B*.9,ink,r*.65);
     if(dx>1.35*B)put('r',x+dx/2,Y-B*.68,B*.9,gold,r*.5);
   }
   ctx.restore();
 }
 function stripedBar({h,x,y,w,z,metric=0,fraction=0,sphere=0,showCon=0,retain=0}){
   const data=june[h];
   if(retain)box(x,y,w*data.A/17000000,z,dim[h]);
   let d=0;
   for(const r of data.rows){
     if(!r.n)continue;
     const length=mix(r.n/95000,mix(mix(r.A,r.S,sphere),r.I,fraction)/17000000,metric)*w;
     const b=clamp(r.k/155);let c;
     if(h)c='rgb('+Math.round(229+20*b)+','+Math.round(95+b*100)+','+Math.round(145+b*80)+')';
     else c='rgb('+Math.round(25+184*b)+','+Math.round(135+b*102)+','+Math.round(133+b*90)+')';
     if(showCon){
       const p=clamp(r.avg/100);c=h?'rgb(254,'+Math.round(205*p)+','+Math.round(224*p)+')':'rgb('+Math.round(156*p)+','+Math.round(232*p)+','+Math.round(232*p)+')';
     }
     box(x+d,y,length+.33,z,c);
     if(r.k%4===0&&length>.9)line(x+d,y,x+d,y+z,'#11111190',.85);
     d+=length;
   }
   line(x,y+z+3,x+w,y+z+3,rule,1);
   line(x,y-4,x,y+z+4,ink,1.4);
 }
 function distribution({h,x,y,w,z,cut,mean}){
   const data=june[h];
   for(const r of data.rows){
     const xpos=x+w*r.weight/500;
     if(r.n&&r.weight<=500){
       const top=y-z*r.n/1440,l=w*(Ice.W[r.k+1]-r.weight)/500;
       box(xpos-l*.5,top,Math.max(.8,l+.06),y-top,r.weight<=cut||mean?shade[h]:dim[h]);
     }
   }
   line(x,y,x+w,y,rule,1.5);
   for(let i=0;i<=5;i++)line(x+w*i/5,y,x+w*i/5,y+3,soft,1);
   const X=x+w*cut/500;
   line(X,y-z*1.09,X,y+1,gold,1.9);triangle(X,y-z*1.06,B*.4,gold);
 }
 function widthTest({x,y,w,z,ratio}){
   const lim=2.5;
   const cut=x+w/lim;
   line(x,y,x+w,y,rule,1.6);
   line(cut,y-z*.45,cut,y+z*.45,ink,1.6,[4,4]);
   box(x,y-z*.22,w*ratio/lim,z*.44,ratio>1?teal:pink);
 }
 function comb({x,y,w,z,start,stride,sector=0}){
   const scale=sector?480:1440;
   for(let k=0;k<8;k++){
     let a=(start+k*stride+720)%scale;
     let X=x+w*(a+.5)/scale;
     line(X,y,X,y+z,gold,Math.max(.8,w/1440));
     circle(X,y,Math.min(4,B*.15),gold);
   }
 }
 function columnCrop({x,y,w,z,start,stride,origin}) {
   const left=x-w/2,top=y-z/2;
   const [img,pixels]=obtain(8,366);
   for(let h=0;h<2;h++)for(let k=0;k<8;k++){
     const i=(start+k*stride)%1440;
     for(let j=0;j<180;j++){
       const p=june[h].rows[j].p[i];
       if(p!==255)pixels[(h?365-j:j)*8+k]=codes[p];
     }
   }
   cx.putImageData(img,0,0);ctx.imageSmoothingEnabled=false;
   ctx.drawImage(C,left,top,w,z);
   for(let j=1;j<8;j++)line(left+j*w/8,top,left+j*w/8,top+z,'#111111',1.6);
   line(origin,top-.50*B,left+w/16,top,gold,1.4);
   border(left,top,w,z,rule,1.0);border(left,top,w/8,z,gold,1.2);
 }
 function trace({x,y,w,z,h,fraction=1,live=0,start=0}){
   const game=games[h],a=x,b=x+w;
   const ordinate=g=>y+z*(35-g/1e6)/58;
   line(a,ordinate(0),b,ordinate(0),soft,1.4);
   line(a,ordinate(game.average),b,ordinate(game.average),gold,1.25,[5,5]);
   let prev;
   for(let i=0;i<=Math.floor(1439*fraction);i++){
     const v=game.trials[i%game.starts],X=x+w*i/1439,Y=ordinate(v.gap);
     if(prev)line(prev[0],prev[1],X,Y,v.gap<0?red:shade[h],Math.max(1.15,B*.057));
     if(v.gap<0)line(X,ordinate(0),X,Y,'#ef676230',Math.max(1,w/1440));
     prev=[X,Y];
   }
   if(live){
     const i=clamp(Math.round(start),0,1439),X=x+w*i/1439,Y=ordinate(game.trials[i%game.starts].gap);
     line(X,y,X,y+z,ink,1.3);circle(X,Y,B*.29,ground);circle(X,Y,B*.24,gold);
   }
 }
 function interval({h,x,y,w,lo,hi,max=7e6,min=0,show=0}){
   const xx=a=>x+(a-min)/(max-min)*w;
   line(x,y,x+w,y,rule,1);
   line(xx(lo),y,xx(hi),y,shade[h],B*.53);
   for(const j of [lo,hi])line(xx(j),y-B*.48,xx(j),y+B*.48,ink,1.8);
   if(show){
     const t=xx(july[h].A);triangle(t,y-B*.40,B*.56,gold);line(t,y-B*.5,t,y+B*.50,gold,2);
   }
 }
 function slots({x,y,w,z,n,depth,start,c,ticks=1}){
   const thick=z/depth;
   for(let j=0;j<depth;j++){
     const a=clamp(start-j*480,0,480),b=clamp(start+n-j*480,0,480);
     const y0=y+z-(j+1)*thick,H=Math.max(.55,thick-Math.min(.86,thick*.25));
     box(x,y0,w,H,'#272a29');
     if(b>a)box(x+w*a/480,y0,w*(b-a)/480,H,c);
   }
   if(ticks)for(let k=0;k<=depth;k+=Math.min(10,depth))line(x-3,y+z-z*k/depth,x+w+3,y+z-z*k/depth,'#f2f0e955',.9);
 }
 function displayText({s,x,y,sz,c,max,align,bold}){put(s,x,y,sz,c,max,align,bold)}

 const ballots={
   4:['Where are there more cells at or above 15%?','North','Tie','South'],
   8:['Which cell is wider at its center?','North','Equal','South'],
   15:['Which reports more ice in km²?','89% north','Equal','50% south'],
   20:['Which full-cell footprint is larger?','North','Equal','South'],
   23:['Weight each cell by its reported fraction. Which sum is larger?','North','Equal','South'],
   32:['Which layout gets the order wrong less often?','Adjacent','Tie','Spaced'],
   36:['Which footprint must be larger from counts alone?','North','Either can','South'],
   43:['With these band counts, which footprint must be larger?','North','Either can','South'],
   46:['Each mark can be 15% to 100%. Is the weighted order fixed?','Yes','No']
 };
 const choices={
   22:['WGS84','Sphere'],
   27:['Equal angles','Equal area'],
   30:['Adjacent','45° spacing'],
   37:['North poleward','South poleward'],
   39:['70.125° N','79.875° N'],
   42:['North max','South min'],
   47:['North at 15%','South at 15%']
 };
 const labs={
   10:{max:90,initial:60,name:'Latitude',ticks:['0°','45°','90°'],read:v=>v+'° N'},
   17:{max:500,initial:140,name:'Cell footprint at most',ticks:['0','250','500 km²'],read:v=>v+' km²'},
   25:{max:5,initial:1,name:'Reported concentration',ticks:Ice.labels,read:v=>Ice.labels[v]},
   34:{max:1439,initial:240,name:'First column',ticks:['0.125° E','180°','359.875° E'],read:v=>degrees(.125+v*.25)+' E'}
 };
 const values={10:60,17:140,22:0,25:1,27:0,30:0,34:240,37:0,39:1,42:0,47:0},votes={};
 const times={1:2100,2:1350,3:1050,4:1850,5:2200,6:1450,7:1050,8:1550,9:3550,10:1250,11:1350,12:1250,13:1350,14:1300,15:1500,16:3400,17:1350,18:1350,19:1100,20:2100,21:1200,22:1200,23:1900,24:3900,25:1400,26:1400,27:1400,28:1300,29:1500,30:1400,31:1450,32:2300,33:4100,34:1500,35:1300,36:1550,37:1400,38:1350,39:1550,40:1350,41:1450,42:1300,43:1800,44:1650,45:1250,46:1550,47:1600};
 function buttons(n){
   [...screen.buttons.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===(ballots[n]?votes[n]:values[n]))));
 }
 function configure(n){
   const {dock,ask,buttons:tray,lab,input}=screen;
   dock.hidden=!ballots[n]&&!labs[n]&&!choices[n];lab.hidden=!labs[n];
   ask.textContent=ballots[n]?.[0]||'';tray.replaceChildren();
   tray.setAttribute('aria-label',({22:'Reference surface',27:'Cylindrical projection',30:'Longitude spacing',37:'Constrain opposite poles',39:'Exchange placements',42:'Extremal assignment',47:'Possible percentages'})[n]||ask.textContent||'Comparison');
   if(choices[n])tray.removeAttribute('aria-labelledby');else tray.setAttribute('aria-labelledby','ask');
   if(ballots[n]||choices[n]){
     const list=choices[n]||ballots[n].slice(1);
     list.forEach((label,i)=>{
       const b=document.createElement('button');b.textContent=label;b.type='button';
       b.addEventListener('click',()=>{
         if(target!==n)return;
         if(ballots[n]){votes[n]=i;buttons(n);return}
         if(values[n]===i)return;
         values[n]=i;buttons(n);begin(n,760,false);
       });
       tray.append(b);
     });buttons(n)
   }
   if(labs[n]){
     input.min=0;input.max=labs[n].max;input.step=1;
     $('ticks').replaceChildren(...labs[n].ticks.map(s=>{const e=document.createElement('span');e.textContent=s;return e}));
     setRange(n,values[n]);
   }
 }
 function setRange(n,x){
   const lab=labs[n],v=clamp(Math.round(x),0,lab.max);values[n]=v;
   screen.input.value=v;screen.input.setAttribute('aria-valuetext',lab.read(v));
   $('labName').textContent=lab.name+': '+lab.read(v);
 }
 function dimensions(){
   const rect=stage.getBoundingClientRect();W=rect.width;H=rect.height;T=H-61;
   D=Math.min(2.75,devicePixelRatio||1);P=W/H<.98;short=H<460;
   canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
   B=Math.max(14,Math.min(44,P?W/20:Math.min(W/40,T/18.6)));
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 }
 function space(n){
   if(target===n&&!screen.dock.hidden)return T-screen.dock.offsetHeight-(short?5:12);
   return T-(labs[n]?B*2.1+51:ballots[n]?B*1.6+58:choices[n]?57:0);
 }
 function plan(n){
   const H=space(n),items=new Map(),gx=W*.5;
   const add=(id,fn,v,role='shape')=>items.set(id,{fn,v,role,alpha:1});
   const text=(id,s,x,y,size=1,c=ink,max=W*.928,align='center',bold=false)=>add(id,displayText,{s,x,y,sz:size*B,c,max,align,bold},'text');
   const math=(s,x,y,size=1.25,max=W*.92)=>add('math',null,{s,x,y,sz:size*B,max},'math');
   const head=(s,y=.09,size=1.17)=>text('head',s,gx,H*y,size,ink,W*.929,'center',true);
   const label=(h,x,y,max=W*.16,sz=1)=>text('side'+h,side[h],x,y,sz,shade[h],max,'left',true);
   const masks=(h,rect,opt={})=>add('sheet'+h,sheet,{h,turn:0,pack:0,mask:0,focus:0,area:0,clip:0,region:0,one:0,tint:0,...rect,...opt});
   const pattern=(h,rect,opt={})=>add('band'+h,bandGuides,{h,mode:0,region:0,...rect,...opt});
   if(n===1){
     const r=P?Math.min(.455*W,.34*H):Math.min(.29*W,.49*H);
     masks(1,{x:P?gx:W*.333,y:P?H*.405:H*.484,w:2*r,z:r},{turn:1});
     const x=P?gx:W*.615,y=P?H*.73:H*.57,s=P?Math.min(W*.096/B,2.36):Math.min(W*.057/B,2.42);
     const align=P?'center':'left',width=W*(P?.9:.335);
     text('title1','Measuring',x,y,s,ink,width,align,true);
     text('title2','Sea Ice on Maps',x,y+s*B*1.19,s,ink,width,align,true);
   }
   if(n>=2&&n<=5){
     if(n===3){
       head('30 June 2024',.058,1.02);
       text('field','Seven-day median of estimated ice concentration',gx,H*.13,.95);
       text('field2','Used for proxy sea temperatures, not ice monitoring',gx,H*.196,.84,soft);
       add('legend',legend,{x:W*.33,y:H*.855,w:W*.34});
       text('missing','Blank: no reported value',gx,H*.948,.86,soft);
     }
     if(n===5)head('Cells with reported concentration ≥15%',.082,1.13);
     for(let h=0;h<2;h++){
       const geo=n===3;
       const y=H*(n===2?.28+.46*h:geo?.385+.295*h:n===4?.26+.47*h:.335+.405*h);
       const w=W*(geo?.79:n===2?.92:.866),z=Math.min(H*(geo?.202:.305),w*(P?.342:.158));
       const rect={x:W*(geo?.56:.5),y,w,z};
       masks(h,rect,{mask:n>=4?1:0,pack:n===5?1:0});
       if(geo)pattern(h,rect);
       if(n>=3){
         const Y=y-z*.5-B*.79;
         text('side'+h,side[h],rect.x-w*.5,Y,1.02,ink,W*.25,'left',true);
         if(n===5)text('amount'+h,count(june[h].n)+' cells',rect.x+w*.5,Y,1.14,teal,W*.55,'right',true);
       }
     }
   }
   if(n>=6&&n<=9||n===15||n===16){
     const zoom=n===6,physical=n>=9,reported=n===16;
     if(zoom)head('0.125° E',.073,1.15);
     if(n===7||n===8)head('0.25° of latitude by 0.25° of longitude',.083,1.08);
     if(n===9)head('East–west span at cell center',.085,1.15);
     if(n===15)head('Whole cells on WGS84',.071,1.11);
     if(n===16)head('Reported share of each cell',.073,1.14);
     for(let h=0;h<2;h++){
       const q=anchor[h],x=W*(.265+.47*h),y=H*(zoom?.511:.488);
       const z=Math.min(H*(zoom?.496:physical?.44:.428),W*(P?.38:.338));
       const w=physical?z*(n===9?q.width/27.9:q.A/780):z;
       if(n<=9)masks(h,{x,y,w,z},{focus:1,one:n>=7?1:0,tint:n>=8?1:0});
       else add('rectangle'+h,rectangle,{x,y,w,z,c:shade[h],filled:reported?q.p/100:1});
       if(n===9)add('measure'+h,ruler,{x,y:y+z*.5+B*.44,w,c:gold});
       const info=degrees(q.lat)+(h?' S':' N');
       text('site'+h,info,x,Math.max(H*.19,y-z/2-B*.98),1.05,n<=7?ink:shade[h],W*.425,'center',true);
       const s=n===9?q.width.toFixed(2)+' km':n===15?q.A.toFixed(2)+' km²':n===16?(q.A*q.p/100).toFixed(2)+' km²':pct(q.p,0);
       text('meter'+h,s,x,zoom?Math.max(H*.85,y+z/2+B*.98):n===9?Math.max(y+z/2+B*1.84,H*.855):Math.max(H*.82,y+z/2+B*.76),1.15,n===9||n===16?gold:ink,W*.426,'center',true);
       if(n===15||n===16)text('pct'+h,pct(q.p,0),x,Math.min(H-.55*B,H*.937),.99,shade[h],W*.4);
     }
   }
   if(n>=10&&n<=14){
     const phi=n===10||n===11?values[10]:n===12?60:n===13?75:89.875;
     const wide=!P&&n>=11;
     const x=wide?W*.272:gx,r=Math.min(W*(wide?.206:.391),H*(wide?.525:n===10?.555:.355)),y=wide?H*.687:n===10?H*.68:H*.47;
     add('meridian',circleGeometry,{x,y,r,phi,grid:n<=11?1:.25,strip:n===12?10:n===13?30:0,angle:n<=12?1:0,axis:n<=13?1:0});
     const mx=wide?W*.728:gx,max=W*(wide?.475:.932);
     if(n===10){
       math('r=R\\cos\\varphi',gx,H*.892,1.09,.85*W);
       text('scope','Sphere',gx,H*.071,.94,soft);
     }else if(n===11){
       const span=Ice.R*Ice.step*Math.cos(Ice.rad(phi));
       text('ring','0.25° along the parallel',mx,H*(wide?.19:.60),1,ink,max);
       math('r\\,\\Delta\\lambda',mx,H*(wide?.34:.702),1.27,max);
       const u=mx-max*.39,Y=H*(wide?.547:.819),d=max*.78;
       add('ringruler',ruler,{x:mx,y:Y,w:d,c:rule});
       add('arc',ruler,{x:u+d*span/(2*Ice.R*Ice.step),y:Y,w:Math.max(.2,d*span/(Ice.R*Ice.step)),c:gold});
       text('km',span.toFixed(2)+' km',mx,H*(wide?.72:.915),1.33,gold,max,'center',true);
     }else if(n===12){
       math('\\underbrace{R\\,d\\varphi}_{\\text{north–south}}\\!\\times\\!\\underbrace{R\\cos\\varphi\\,d\\lambda}_{\\text{east–west}}',mx,H*(wide?.50:.767),wide?1.18:1.03,max);
     }else if(n===13){
       text('fedge','60° to 90° on a sphere',mx,H*(wide?.19:.581),1.06,ink,max);
       math('\\begin{gathered}R^2\\Delta\\lambda\\!\\int_{\\pi/3}^{\\pi/2}\\!\\cos\\varphi\\,d\\varphi\\\\[.6em] = R^2\\Delta\\lambda\\,(1-\\sin(\\pi/3))\\end{gathered}',mx,H*(wide?.52:.771),1.07,max);
       text('rad','Angles inside the integral in radians',mx,H*(wide?.84:.946),.79,soft,max);
     }else{
       text('polar','89.75° to 90°',x,H*(wide?.775:.548),.97,soft,W*.43);
       const y1=H*(wide?.22:.636),y2=H*(wide?.52:.823);
       text('surface','Sphere',mx,y1,.93,soft,max);
       text('sph',Ice.sphere(0).toFixed(3)+' km²',mx,y1+B*1.38,1.34,ink,max,'center',true);
       text('geod','WGS84 ellipsoid',mx,y2,.93,soft,max);
       text('geo',Ice.W[0].toFixed(3)+' km²',mx,y2+B*1.38,1.34,teal,max,'center',true);
       text('wedge','0.25° wide in longitude',mx,H*(wide?.84:.974),.80,soft,max);
     }
   }
   if(n===17||n===18){
     head(n===17?'How many selected cells fit?':'Mean footprint of a selected cell',.078,1.1);
     const x=W*(P?.158:.113),w=W*(P?.764:.8);
     for(let h=0;h<2;h++){
       const v=june[h],cut=n===17?values[17]:v.mean;
       const y=H*(.48+.391*h),z=H*.21;
       const m=v.rows.filter(r=>r.weight<=cut).reduce((s,r)=>s+r.n,0);
       add('spread'+h,distribution,{h,x,y,w,z,cut,mean:n===18?1:0});
       text('rowmax'+h,'1,440',x-B*.43,y-z,.74,soft,W*.116,'right');
       text('side'+h,side[h],x,y-z-B*1.12,1,shade[h],W*.21,'left',true);
       text('cut'+h,n===17?count(m)+' of '+count(v.n):v.mean.toFixed(3)+' km²',x+w,y-z-B*1.12,1,ink,W*.59,'right',true);
     }
     text('zero','0',x,H*.932,.82,soft,W*.14);
     text('mid','250',x+w*.5,H*.932,.82,soft,W*.2);
     text('cap','500 km²',x+w,H*.932,.82,soft,W*.27,'right');
   }
   if(n===19){
     const nx=june[0].n,sx=june[1].n,q=june[0].mean*nx/sx;
     text('question','What southern mean would tie the North?',gx,H*.135,1.21,ink,W*.91,'center',true);
     math('\\begin{gathered}53{,}798\\,\\overline A_S = 88{,}702\\,\\overline A_N\\\\[.7em] \\overline A_S \\approx '+(nx/sx).toFixed(3)+'\\times 121.960\\,\\mathrm{km}^2\\end{gathered}',gx,H*.449,1.19,W*.88);
     text('target','Tie: '+q.toFixed(1)+' km² per southern cell',gx,H*.797,1.19,gold,W*.88,'center',true);
   }
   if(n>=20&&n<=24){
     const x=W*.083,w=W*.832;
     const sphere=n===22&&values[22],weighted=n===24;
     head(({20:'Bar length: cell count, not footprint',21:'Full-cell footprint on WGS84',22:sphere?'Full-cell footprint on a sphere':'Full-cell footprint on WGS84',23:'Footprint × area-weighted ice fraction',24:'Reported ice within the selected cells'})[n],.087,1.14);
     for(let h=0;h<2;h++){
       const d=june[h],y=H*(n===21?.235+h*.26:weighted?.286+h*.369:.304+h*.398),z=H*(n===21?.092:.124);
       add('strips'+h,stripedBar,{h,x,y,w,z,metric:n===20?0:1,fraction:weighted?1:0,sphere:sphere?1:0,showCon:n===23?1:0,retain:weighted?1:0});
       label(h,x,y-B*1.14,W*.207);
       const s=n===20?count(d.n)+' × '+d.mean.toFixed(3)+' km²':n===23?mill(d.A)+' M km² × '+pct(100*d.I/d.A,2):mm(weighted?d.I:sphere?d.S:d.A);
       text('read'+h,s,x+w,y-B*1.14,1.11,ink,W*.61,'right',true);
     }
     if(n===21){
       const x=W*.117,Y=H*.789,w=W*.766,q=june[0].A/june[1].n;
       add('baseline',ruler,{x:gx,y:Y,w,c:rule});
       for(const [v,t,c,i] of [[june[0].mean,'North',teal,0],[q,'Tie',gold,1],[june[1].mean,'South',pink,2]]){
         const X=x+w*v/350;
         add('mark'+i,({X,Y,c})=>{line(X,Y-B*.37,X,Y+B*.37,c,2.5);triangle(X,Y-.48*B,.44*B,c)},{X,Y,c});
         text('comp'+i,t,X,Y-B*1.61,.875,c,W*.166);
         text('value'+i,v.toFixed(1),X,Y+B*1.06,.91,c,W*.162);
       }
       text('unit','km² per selected cell',gx,H*.956,.85,soft,W*.75);
     }
     if(n===24)math('\\sum_{i\\, :\\, P_i\\,\\geq\\,15} A_i\\,\\frac{P_i}{100}',gx,H*.898,.90,W*.68);
   }

   if(n===25||n===26){
     const alt=n===26,bins=alt?[Ice.extra]:Ice.tests[values[25]],lab=alt?'Exploratory cutoff: ≥99%':'North divided by South';
     head(lab,.077,1.18);
     if(alt)text('why99','30 June 2024',gx,H*.17,.98,soft);
     const units=['Cells','Full km²','Weighted km²'],dates=['23 Jun','30 Jun','7 Jul'];
     for(let k=0;k<3;k++){
       const X=W*(.325+k*.258),w=W*.208;
       text('metric'+k,units[k],X,H*(alt?.32:.225),.89,ink,W*.24,'center',true);
       for(let j=0;j<bins.length;j++){
         const measure=['n','A','I'][k],ratio=bins[j][0][measure]/bins[j][1][measure];
         const y=H*(alt?.47:.353+j*.211);
         add('ratio'+j+k,widthTest,{x:X-w/2,y,w,z:H*.115,ratio});
         text('rval'+j+k,ratio.toFixed(2),X,y+B*1.18,.93,ratio>1?teal:pink,W*.20,'center',true);
         if(k===0)text('date'+j,alt?'N / S':dates[j],W*.046,y+B*.6,.93,ink,W*.16,'left');
       }
     }
     if(!alt){
       const v=values[25];
       text('cross',v<2?'No reported code below 15%':v===2?'Integer codes above 15 start at 16':'1.00 means equal totals',gx,H*.958,.78,soft);
     }else{
       text('champ',count(Ice.extra[0].n)+' north     '+count(Ice.extra[1].n)+' south',gx,H*.739,1.20,ink,W*.87,'center',true);
       text('bound','The count advantage depends on the cutoff.',gx,H*.886,1.03,soft);
     }
   }
   if(n>=27&&n<=32){
     const proj=n===27||n===28,lot=n===29||n===30,compare=n===31||n===32;
     const Y=proj?.304:lot?.292:.318,dY=proj?.39:lot?.363:.337;
     const w=W*(proj?.761:.83), x=W*(proj?.563:.52), z=Math.min(H*(proj?.235:.204),w*(P?.255:.144)),mode=n===27?values[27]:0;
     if(n===27)head('30 June 2024, concentration ≥15%',.068,1);
     if(n===28)head('Outside the square Mercator frame',.07,1.1);
     if(n===29)head('8 adjacent columns out of 1,440',.08,1.1);
     if(n===30)head('Eight column sums × 180',.079,1.1);
     if(n===31)head('Each longitude appears in 8 of 1,440 starts',.087,1.08);
     if(n===32)head('Mean south minus north: '+sign(games[0].average)+' million km²',.083,1.1);
     for(let h=0;h<2;h++){
       const rect={x,y:H*(Y+dY*h),w,z};
       const name=compare?(h?'45° spacing':'Adjacent'):side[h];
       if(compare)add('layoutpair'+h,miniatures,rect);
       else masks(h,rect,{mask:proj?1:0,area:mode,clip:n===28?1:0});
       if(proj)pattern(h,rect,{mode});
       text('side'+h,name,x-w/2,rect.y-z/2-B*.75,.99,compare?shade[h]:ink,W*(compare?.39:.26),'left',true);
       if(n===27)text('projected'+h,mm(june[h].A),x+w/2,rect.y-z/2-B*.75,1.0,ink,W*.5,'right');
       if(n===28){
         text('clip'+h,count(Ice.clipped[h].n)+' centers hidden',x+w/2,rect.y-z/2-B*.75,.91,h?ink:red,W*.59,'right',true);
         if(!h)add('edge',({x,y,w,z})=>{line(x-w/2,y-z*.5+20*z/180,x+w/2,y-z*.5+20*z/180,red,2)},rect);
       }
       if(lot&&n===30){
         const g=games[values[30]],sample=g.trials[240%g.starts];
         text('sample'+h,mm(sample.z[h]),x+w/2,rect.y-z/2-B*.75,1.0,ink,W*.54,'right',true);
       }
       if(compare||lot){
         const stride=compare?h?180:1:n===30&&values[30]?180:1;
         add('comb'+h,comb,{x:x-w/2,y:rect.y-z*.5,w,z,start:240,stride,sector:0});
       }
     }
     if(lot){
       const stride=n===30&&values[30]?180:1;
       add('crop'+stride,columnCrop,{x:W*.746,y:H*.882,w:W*.246,z:H*.158,start:240,stride,origin:x+w*240.5/1440});
       text('first','First center: 60.125° E',W*.309,H*.88,.91,gold,W*.527);
     }
     if(n===28)text('cliprule','Cell centers beyond 85.051° still count.',gx,H*.935,.98,soft);
     if(n===31)math('\\frac{8}{1{,}440}\\times 180=1',gx,H*.906,1.12,W*.82);
   }
   if(n===33||n===34){
     head('South minus north, million km²',.061,1.07);
     const start=values[34],w=W*.817,x=W*.11;
     for(let h=0;h<2;h++){
       const g=games[h],y=H*(.206+.394*h),z=H*.262;
       text('layout'+h,h?'45° spacing':'Adjacent',x,y-B*.82,.95,shade[h],W*.33,'left',true);
       const status=n===33?count(g.wrong)+' / '+count(g.starts)+' wrong orders':sign(g.trials[start%g.starts].gap);
       text('wrong'+h,status,x+w,y-B*.82,.93,n===33&&h===0?red:ink,W*.51,'right',true);
       add('trace'+h,trace,{h,x,y,w,z,fraction:1,live:n===34?1:0,start});
       text('axis'+h,'0',x-B*.46,y+z*35/58,.81,soft,W*.084,'right');
       text('axisTop'+h,'+35',x-B*.46,y,.7,soft,W*.087,'right');
     }
     if(n===33)text('cyclic','First column: 0.125° E to 359.875° E',gx,H*.936,.92,soft);
     if(n===34)text('reference','Full grid: '+sign(june[1].A-june[0].A),gx,H*.94,.87,gold);
   }
   if(n===35){
     head('31 July 2024',.123,1.12);
     const x=gx,y=H*.444,r=Math.min(W*.244,H*.237);
     add('sector',({x,y,r})=>{
       ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,-Math.PI*5/6,-Math.PI/6);ctx.closePath();ctx.fillStyle=dim[0];ctx.fill();
       circle(x,y,r,rule,false,1.2);
       for(let i=0;i<36;i++){
         const a=i*tau/36;
         line(x+r*.946*Math.cos(a),y+r*.946*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),soft,1);
       }
       for(const a of [-Math.PI*5/6,-Math.PI/6])line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),teal,2);
       line(x,y,x,y-r,gold,1.5,[3,3]);
     },{x,y,r});
     text('meridian','180°',gx,y-r*.608,.94,gold,W*.25);
     text('east','120° E',x-r*.98,y-r*.51,1.0,ink,W*.21,'right');
     text('west','120° W',x+r*.98,y-r*.51,1.0,ink,W*.21,'left');
     math('120^\\circ / 0.25^\\circ = 480',gx,H*.808,1.13,W*.85);
     text('width','480 places in each latitude row',gx,H*.944,.96,soft);
   }
   if(n===36||n===37){
     const possible=n===37;
     head(possible?'Possible placements within 60°–90°':'31 July 2024 across the antimeridian',.081,1.04);
     text('region',possible?'480 places per row':'120° E to 120° W eastward, reports ≥15%',gx,H*.177,.94,soft);
     for(let h=0;h<2;h++){
       const v=july[h],x=W*(.263+.474*h),w=W*.37,z=H*.362,y=H*.448;
       text('side'+h,side[h],x,H*.293,1.18,shade[h],W*.35,'center',true);
       text('jcount'+h,count(v.n)+' cells',x,H*.383,1.04,ink,W*.418);
       if(possible){
         const pole=values[37]===h,start=pole?0:120*480-v.n;
         add('slots'+h,slots,{x:x-w/2,y,w,z,n:v.n,depth:120,start,c:shade[h],ticks:0});
         text('counter'+h,mm(Ice.pack(v.n,0,120,start)),x,H*.899,1.05,ink,W*.428,'center',true);
       }else{
         add('mask'+h,({x,y,w,z})=>{
           border(x,y,w,z,rule);
           for(let u=0;u<12;u++)line(x+u*w/12,y,x+u*w/12,y+z,'#343633',1);
           for(let k=0;k<12;k++)line(x,y+z*k/12,x+w,y+z*k/12,'#343633',1);
           put('?',x+w*.5,y+z*.5,2.1*B,soft,w*.75);
         },{x:x-w/2,y,w,z});
       }
     }
     text('pole','90°',gx,yFor(0),.76,soft,W*.092);
     text('near','60°',gx,yFor(1),.76,soft,W*.092);
     function yFor(t){return H*(.808-t*.360)}
   }
   if(n===38||n===42||n===43){
     const comp=n===43,draw=n===42,fields=limits[10];
     head(comp?'Largest North and smallest South, km²':draw?'480 slots per row, 40 rows per band':'All selected cells, by absolute latitude',.069,1.10);
     const centers=[W*.408,W*.784];
     for(let h=0;h<2;h++){
       const x=centers[h],w=W*.303;
       text('side'+h,comp?(h?'South min':'North max'):side[h],x,H*.199,1.10,shade[h],W*.34,'center',true);
       for(let i=0;i<3;i++){
         const b=fields[h].bands[2-i],k=60+10*i,Y=H*(.344+i*.236);
         if(!h)text('deg'+i,k+'–'+(k+10)+'°',W*.041,Y,.99,soft,W*.185,'left');
         if(comp){
           text('num'+h+i,count(h?b.lo:b.hi),x,Y,1.17,ink,W*.311,'center',true);
           text('n'+h+i,count(b.n)+' cells',x,Y+B*1.22,.77,soft,W*.309);
         }else if(draw){
           add('bandteam'+h+i,slots,{x:x-w*.5,y:Y-H*.067,w,z:H*.133,n:b.n,depth:40,start:h?0:19200-b.n,c:values[42]===h?shade[h]:dim[h],ticks:0});
           text('n'+h+i,count(b.n)+' cells',x,Y+H*.10,.81,ink,W*.31);
         }else{
           text('n'+h+i,count(b.n),x,Y-B*.17,1.15,ink,W*.33,'center',true);
           add('run'+h+i,({x,y,w,z,c,t})=>{box(x,y,w,z,rule);if(t)box(x,y,w*t,z,c)},{x:x-w*.5,y:Y+B*.66,w,z:B*.33,c:shade[h],t:b.n/19200});
         }
       }
     }
     if(n===38)text('capacity','Capacity per band: 40 × 480 = 19,200 cells',gx,H*.951,.91,soft);
     if(n===43)text('rounding','Band areas rounded to the nearest km²',gx,H*.959,.77,soft);
   }
   if(n===39){
     const state=values[39],x=W*.105,w=W*.40,z=H*.145,Y=H*.318;
     head('One occupied slot and one vacancy',.088,1.16);
     for(let i=0;i<2;i++){
       const k=i?40:79,y=Y+i*H*.35;
       text('lat'+i,degrees(Ice.lat(k))+' N',x,y-B*1.1,.93,ink,W*.4,'left');
       text('weight'+i,Ice.W[k].toFixed(2)+' km²',x+w+B*.84,y+z*.48,1.10,ink,W*.37,'left',true);
       add('row'+i,swapRow,{x,y,w,z});
     }
     add('flag',swapFlag,{x:x+w*3/7,y:Y+H*.35*state,w:w/7,z});
     if(!state)text('delta','+'+(Ice.W[79]-Ice.W[40]).toFixed(2)+' km²',gx,H*.926,1.06,gold);
   }
   if(n===40){
     head('12,667 cells between 70° and 80° N',.092,1.08);
     const x=W*.16,y=H*.215,w=W*.64,z=H*.49,start=19200-12667;
     add('block',slots,{x,y,w,z,n:12667,depth:40,start,c:teal,ticks:1});
     text('lo','70°',x-B*.53,y,.91,soft,W*.12,'right');
     text('hi','80°',x-B*.53,y+z,.91,soft,W*.12,'right');
     const Y=y+26.5*z/40;
     add('rest',({x,y,w,z})=>{border(x,y,w,z,gold,1.8);line(x+w,y+z*.5,W*.837,y+z*.5,gold,1.5)},{x:x+w*(480-187)/480,y:Y-z/80,w:w*187/480,z:z/40});
     text('remainder','187',W*.855,Y,1.01,gold,W*.13,'left');
     math('12{,}667=26\\times 480+187',gx,H*.843,1.17,W*.90);
   }
   if(n===41){
     head('What can 15° bands guarantee?',.073,1.13);
     text('fig','Allowed footprint in million km²',gx,H*.17,.90,soft);
     const x=W*.11,w=W*.78;
     for(let h=0;h<2;h++){
       const v=limits[15][h],Y=H*(.40+.341*h);
       label(h,x,Y-B*1.35);
       text('coarse'+h,v.bands.slice().reverse().map(b=>count(b.n)).join('  /  ')+' cells',x+w,Y-B*1.35,.87,soft,W*.57,'right');
       add('interval'+h,interval,{h,x,y:Y,w,lo:v.lo,hi:v.hi,min:3e6,max:7e6,show:0});
       for(const [q,s] of [[v.lo,'lo'],[v.hi,'hi']])text('end'+h+s,mill(q),x+w*(q-3e6)/4e6,Y+B*1.19,.9,ink,W*.18);
     }
     text('axisband','Counts: 60°–75° and 75°–90°',gx,H*.929,.83,soft);
   }
   if(n===44||n===45){
     const seen=n===45,x=W*.112,w=W*.76;
     head(seen?'31 July 2024, measured cell footprints':'With locations still hidden',.079,1.09);
     for(let h=0;h<2;h++){
       const v=limits[10][h],y=H*((seen?.388:.322)+(seen?.442:.385)*h),max=6.4e6,min=3.3e6;
       add('interval'+h,interval,{h,x,y,w,lo:v.lo,hi:v.hi,min,max,show:seen?1:0});
       const Y=seen?y-H*.214:y-B*1.55;
       label(h,x,Y);
       const s=seen?mm(july[h].A,5):(h?'≥ '+count(Math.floor(v.lo)):'≤ '+count(Math.ceil(v.hi)))+' km²';
       text('strong'+h,s,x+w,Y,1.10,ink,W*.57,'right',true);
       if(seen){
         const z=H*.108;
         masks(h,{x:gx,y:y-H*.113,w,z},{mask:1,region:1});
       }else{
         const edge=h?v.lo:v.hi;
         text('edge'+h,h?'Minimum':'Maximum',x+w*(edge-min)/(max-min),y+B*1.40,.89,shade[h],W*.3);
       }
     }
     if(!seen)text('meters','Bounds rounded outward after summing',gx,H*.91,.83,soft);
     else text('sites','120° E through 180° to 120° W',gx,H*.951,.86,soft);
   }
   if(n>=46&&n<=48){
     const obs=n===48,hyp=n===47;
     head(hyp?'Possible fractions on the same masks':'Marked cells only: area × reported fraction',.084,1.08);
     for(let h=0;h<2;h++){
       const v=july[h],y=H*(.324+h*.404),x=W*.105,w=W*.797,z=H*.16;
       masks(h,{x:gx,y,w,z},{mask:obs?0:1,region:1});
       label(h,x,y-z*.5-B*.96,W*.24);
       const part=values[47]===h?.15:1;
       const s=hyp?mill(v.A)+' M km² × '+pct(100*part,0):obs?mm(v.I,5):mm(v.A,5);
       text('report'+h,s,x+w,y-z*.5-B*.96,1.01,ink,W*.576,'right',true);
       if(n!==46){
         const portion=hyp?part*v.A:v.I;
         add('area'+h,occupancy,{h,x,y:y+z*.5+.024*H,w,z:B*.43,a:v.A/6e6,c:shade[h],r:portion/6e6});
         if(hyp)text('hyp'+h,mm(portion),x+w,y+z*.5+B*1.94,.93,shade[h],W*.58,'right');
       }
     }
     if(obs)text('closing','31 July 2024 sector, reported concentrations ≥15%',gx,H*.949,.90,soft);
   }
   return items;
 }

 const same=(a,b)=>a&&b&&a.role===b.role&&a.fn===b.fn&&a.v.s===b.v.s&&a.v.region===b.v.region&&a.v.h===b.v.h;
 function blend(a,b,p){
   const t=smooth(p),to=new Map();
   if(p>=1)return b;
   const all=new Set([...a.keys(),...b.keys()]);
   for(const key of all){
     const l=a.get(key),r=b.get(key);
     if(same(l,r)){
       const v={};
       for(const [field,x] of Object.entries(r.v))v[field]=typeof x==='number'&&typeof l.v[field]==='number'?mix(l.v[field],x,t):t<.5?l.v[field]:x;
       if(r.fn===trace)v.start=r.v.live?r.v.start:l.v.start;
       if(r.fn===sheet&&((l.v.pack&&r.v.focus)||(r.v.pack&&l.v.focus))){
         const s=r.v.focus?p:1-p;
         const zoom=rise(s,.38,1);
         const full=r.v.focus?l:r,detail=r.v.focus?r:l;
         v.pack=v.mask=1-rise(s,0,.32);v.focus=zoom;
         for(const k of ['x','y','w','z'])v[k]=mix(full.v[k],detail.v[k],zoom);
         if(s>.25&&s<.47)v.cross=rise(s,.25,.33)*(1-rise(s,.388,.47));
       }
       to.set(key,{fn:r.fn,role:r.role,v,alpha:mix(l.alpha,r.alpha,t)});
     }else{
       if(l){
         const z=l.alpha*(1-rise(p,.025,key==='legend'||key==='band0'||key==='band1'?.407:l.role==='shape'?.67:.455));
         if(z>.00001)to.set(r?'before:'+key:key,{...l,alpha:z});
       }
       if(r){
         const delayed=r.role!=='shape',start=delayed?.54:key==='sheet0'&&a.has('title1')?.657:.305;
         const z=r.alpha*rise(p,start,delayed?.94:.915);
         if(z>.00001)to.set(key,{...r,alpha:z});
       }
     }
   }
   return to;
 }
 function mathDisplay(v,a){
   const e=screen.equation;e.hidden=false;
   if(e.dataset.math!==v.s){
     katex.render(v.s,e,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
     e.dataset.math=v.s;
   }
   const st=e.style;
   st.left=v.x+'px';st.top=v.y+'px';st.fontSize=v.sz+'px';
   const natural=e.querySelector('.katex-html').getBoundingClientRect().width;
   if(natural>v.max)st.fontSize=(v.sz*v.max/natural*.99)+'px';
   st.opacity=a;
 }
 function draw(items){
   ctx.globalAlpha=1;box(0,0,W,H,ground);
   let math=false;
   for(const layer of ['shape','text','math'])for(const a of items.values()){
     if(a.role!==layer||a.alpha<=0)continue;
     if(layer==='math'){math=true;mathDisplay(a.v,a.alpha);continue}
     ctx.save();ctx.globalAlpha=a.alpha;a.fn(a.v);ctx.restore();
   }
   if(!math)screen.equation.hidden=true;
   frame=items;
 }
 function accessible(){
   const text=[];
   for(const item of frame.values())if(item.role==='text')text.push(item.v.s);
   const desc=target===1?'Southern polar ring of gridded ice concentrations.':target===2?'Unmarked polar regions, north above south, from 45 degrees toward each pole.':target>=49?'References and credits.':text.join('. ');
   canvas.setAttribute('aria-label',desc);
   $('description').textContent=desc;
 }
 function settle(){
   cancelAnimationFrame(seq);run=null;paused=false;
   screen.dock.style.opacity=1;screen.dock.style.pointerEvents='';
   draw(plan(target));accessible();document.body.dataset.playing='false';
 }
 function tick(now){
   if(!run||paused)return;
   const p=clamp((now-run.start)/run.ms);
   if(run.auto){
     const l=labs[target],v=p<.17?0:p<.52?rise(p,.17,.52)*l.max:p<.60?l.max:mix(l.max,l.initial,rise(p,.60,.90));
     setRange(target,v);
   }
   const visible=run.enter?rise(p,run.auto?.06:.46,run.auto?.22:.82):1;
   screen.dock.style.opacity=visible;screen.dock.style.pointerEvents=visible>.15?'':'none';
   const to=plan(target);
   const phase=run.auto?clamp(p/.25):p;
   if(target===31&&run.enter&&run.forward){
     for(let h=0;h<2;h++)to.get('comb'+h).v.start=240+Math.round(1440*rise(p,.24,.95));
   }
   if(target===33&&run.enter&&run.forward){
     for(let h=0;h<2;h++){
       to.get('trace'+h).v.fraction=rise(p,.29,.82);
       to.get('wrong'+h).alpha=rise(p,.82,.98);
     }
   }
   if(run.enter&&run.forward&&ballots[target-1]){
     for(const [key,v] of to)if(/^(amount|meter|read|counter|strong|hyp|comp|value)\d$/.test(key))v.alpha=rise(p,.815,.968);
   }
   const items=blend(run.from,to,phase);
   if(target===31&&run.enter&&run.forward){
     for(let h=0;h<2;h++){
       const c=items.get('comb'+h);if(c)c.v.start=to.get('comb'+h).v.start;
     }
   }
   if(target===40&&run.enter&&run.forward){
     const b=items.get('block');
     if(b){b.v.n=Math.round(12667*rise(p,.28,.826));b.v.start=19200-b.v.n;b.alpha=rise(p,.22,.446)}
     for(const k of ['rest','remainder','math'])if(items.has(k))items.get(k).alpha=rise(p,.825,.983);
   }
   if(target===33&&run.enter&&run.forward)for(let h=0;h<2;h++){
     const a=items.get('trace'+h);if(a)a.alpha=rise(p,.23,.46);
     for(const key of ['layoutpair','comb'])if(items.has(key+h))items.get(key+h).alpha=1-rise(p,0,.28);
   }
   draw(items);
   if(p>=1)settle();else seq=requestAnimationFrame(tick);
 }
 function begin(n,ms,enter=true,prev=n){
   cancelAnimationFrame(seq);paused=false;
   if(motion.matches||!frame||!ms||n>=49||prev>=49){settle();return}
   const auto=enter&&n>prev&&!!labs[n];
   let from=frame;
   if(enter&&prev>n&&(ballots[n]||n>=35&&n<=47)){
     const base=plan(n);
     from=new Map();
     for(const [key,obj] of base){
       const old=frame.get(key);
       if(old&&same(old,obj)&&obj.role!=='shape')from.set(key,old);
       else if(obj.role==='shape')from.set(key,{...obj,alpha:.86});
     }
   }
   run={from,ms,start:performance.now(),auto,enter,forward:n>prev};
   document.body.dataset.playing='true';tick(run.start);
 }
 const hashValue=()=>clamp(Number.parseInt(location.hash.slice(1),10)||1,1,atlasPages.pages.length);
 let direct=false;
 const navigation=ProjectionControls.mount({count:atlasPages.pages.length,replayAtEnd:true,goTo:i=>show(i+1,direct)});
 const seek=document.querySelector('.projection-seek input');
 seek.setAttribute('data-guilloche','off');
 seek.addEventListener('input',()=>{direct=true;queueMicrotask(()=>direct=false)},{capture:true});
 function show(n,jump=false,replay=false){
   n=clamp(n,1,atlasPages.pages.length);
   const old=target;
   const ms=times[Math.min(old,n)]||1250;
   if(n===1&&old===atlasPages.pages.length){
     for(const id in votes)delete votes[id];
     for(const id in labs)values[id]=labs[id].initial;
     Object.assign(values,{22:0,27:0,30:0,37:0,39:1,42:0,47:0});
   }
   canvas.removeAttribute('aria-label');$('description').textContent='';
   target=n;navigation.update(n-1);
   configure(n);atlasPages.show(n);
   if(location.hash!=='#'+n)history.replaceState(null,'','#'+n);
   if(replay&&n>1&&n<49){
     frame=plan(n-1);begin(n,times[n-1],true,n-1);
   }else if(jump||Math.abs(old-n)!==1||n===old)settle();
   else begin(n,ms,true,old);
   document.body.dataset.position=n;
 }
 function hold(){
   if(!run)return;
   if(paused){run.start+=performance.now()-clock;paused=false;seq=requestAnimationFrame(tick)}
   else{paused=true;clock=performance.now();cancelAnimationFrame(seq)}
   document.body.dataset.playing=paused?'paused':'true';
 }
 function takeControl(){
   if(!labs[target]||!run)return;
   const v=screen.input.valueAsNumber;
   setRange(target,v);settle();
 }
 screen.input.addEventListener('pointerdown',takeControl);
 screen.input.addEventListener('input',()=>{setRange(target,screen.input.valueAsNumber);settle()});
 screen.input.addEventListener('keydown',e=>{
   if(['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){e.stopPropagation();takeControl()}
 });
 document.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
   const key=e.key;
   if(key==='Escape'){document.activeElement?.blur();return}
   if((key===' '||key==='Enter')&&e.target.closest('button,input,a'))return;
   if(key==='p'||key==='P'){hold();return}
   if(key==='r'||key==='R'){e.preventDefault();show(target,false,true);return}
   let next=target;
   if(['ArrowRight','ArrowDown','PageDown',' '].includes(key))next=target+1;
   else if(['ArrowLeft','ArrowUp','PageUp'].includes(key))next=target-1;
   else if(key==='Home')next=1;
   else if(key==='End')next=atlasPages.pages.length;
   else return;
   e.preventDefault();show(next,key==='Home'||key==='End');
 });
 addEventListener('resize',()=>{dimensions();atlasPages.show(target);settle()});
 addEventListener('hashchange',()=>show(hashValue(),true));
 motion.addEventListener('change',settle);
 dimensions();show(hashValue(),true);
 Promise.all([document.fonts.load(font(24)),document.fonts.load(font(24,true)),document.fonts.ready]).then(()=>{
   if(!run)settle();document.body.dataset.ready='true'
 });
})();

