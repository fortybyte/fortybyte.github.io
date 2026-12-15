'use strict';

(() => {
const { h, fmt } = TALK;
const A = IMG.A;
const BY = A.block.y, BX = A.block.x;
const HID = 3 * 8 + 4, RIGHT = 3 * 8 + 5;
const yAt = (y, x) => IMG.Y[y * IMG.N + x];

StorageDemo.servers(false);
PhotoTransfer.pairIntro();
function runPair(){ const b=IMG.runBlock();return [b[HID],b[RIGHT]]; }
TALK.module('Principal component analysis');
const {photo,pca,standard}=Experiments;
const residuals=['Shalizi, CMU 36-350, projection and variance, §§1.1–1.3','https://www.stat.cmu.edu/~cshalizi/350/lectures/10/lecture-10.pdf#page=2'];
const ink='#f2f0e9',muted='#bdbbb5',gold='#ffd54a',teal='#86d8ca',red='#ff8f87',pink='#ef9fca';
const clamp=t=>Math.min(1,Math.max(0,t));
const ramp=(t,a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
function paint(g,a,f){if(a<=0)return;g.save();g.globalAlpha*=clamp(a);f();g.restore();}
function stroke(g,x,y,u,v,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();}
function frame(g,x,y,w,c,d=3){g.strokeStyle=c;g.lineWidth=d;g.strokeRect(x,y,w,w);}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
function write(g,v,x,y,size=27,c=ink,align='center',weight=400){
  g.font=weight+' '+size+'px "Fira Sans", sans-serif';g.fillStyle=c;
  g.textAlign=align;g.textBaseline='middle';g.fillText(v,x,y);
}
function gray(w,fn,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),im=g.createImageData(w,h);
  for(let i=0;i<w*h;i++){
    const v=fn(i);
    im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=v;im.data[4*i+3]=255;
  }
  g.putImageData(im,0,0);return c;
}
const art={clamp,ramp,mix,paint,stroke,frame,dot,write,gray,ink,muted,gold,teal,red,pink};
const X=x=>165+x*2.30,Y=y=>724-y*2.30;
function axes(g,pad=0){
  const ticks=[0,64,128,192,255];
  for(const v of ticks){
    stroke(g,X(v),Y(0),X(v),Y(255),'#252928',1);
    stroke(g,X(0),Y(v),X(255),Y(v),'#252928',1);
    write(g,v,X(v),Y(0)+32+pad,24,muted);
    write(g,v,X(0)-22-pad,Y(v),24,muted,'right');
  }
  write(g,'Left pixel',X(127.5),Y(0)+85+.82*pad,30);
  g.save();g.translate(X(0)-100-.69*pad,Y(127.5));g.rotate(-Math.PI/2);
  write(g,'Right pixel',0,0,30);g.restore();
}
let PD;
function pairData(){
  if(PD)return PD;
  let seed=12345;
  const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const pts=Array.from({length:9000},()=>{
    const row=Math.floor(rnd()*512),col=Math.floor(rnd()*511);
    return [yAt(row,col),yAt(row,col+1),col,row];
  });
  const mean=f=>pts.reduce((s,[x,y])=>s+f(x,y),0)/pts.length;
  const mx=mean(x=>x),my=mean((x,y)=>y);
  const a=mean(x=>(x-mx)**2),b=mean((x,y)=>(x-mx)*(y-my)),d=mean((x,y)=>(y-my)**2);
  const angle=Math.atan2(2*b,a-d)*90/Math.PI;
  const edges=pts.filter(([x,y])=>Math.abs(y-x)>32);
  const tile=IMG.runBlock(),neighbours=[];
  for(let i=0;i<64;i++)if((i&7)!==7&&i!==HID)neighbours.push([tile[i],tile[i+1],i]);
  const witness=pts.reduce((p,r)=>Math.hypot(r[0]-159,r[1]-221)<Math.hypot(p[0]-159,p[1]-221)?r:p);
  return PD={pts,edges,mx,my,a,b,d,angle,tile,neighbours,witness};
}

let cloud;
function scatter(g){
  if(!cloud){
    cloud=document.createElement('canvas');cloud.width=840;cloud.height=810;
    const c=cloud.getContext('2d');
    for(const [x,y] of pairData().pts)dot(c,X(x),Y(y),1.9,'rgba(134,216,202,.38)');
  }
  g.drawImage(cloud,0,0);
}
TALK.add({
  carry:'values',title:'Where do the outliers live?',canvas:true,
  base:{tile:0,population:0,edge:0},
  beats:[
    {},
    {tile:1,dur:2020},
    {population:1,dur:1500},
    {edge:1,dur:1250}
  ],
  sources:[photo,pca],
  html:()=>h.at(950,205,'<div class="axis" data-carry>Pixel and right neighbour</div><div class="metric acc">'+runPair().map(Math.round).join(', ')+'</div>',{e:2})+
     h.at(860,754,'<span class="trace">9,000 pairs</span>',{w:644,align:'center',b:2,e:3})+
     h.at(860,754,'<span class="trace"><span class="red">'+pairData().edges.length+'</span> differ by more than 32 levels</span>',{w:644,align:'center',b:3}),
  draw({g,p}){
    axes(g);
    const D=pairData(),[x,y]=runPair(),w=440,tx=950,ty=352,cw=w/8;
    const zoom=ramp(p.population,.35,.83),focus=ramp(p.tile,.75,1),toCloud=ramp(p.population,.38,1);
    paint(g,p.tile*(1-toCloud),()=>{
      g.setLineDash([9,8]);stroke(g,X(0),Y(0),X(255),Y(255),'#8d8c85',2);
      g.translate(X(201),Y(201)-25);g.rotate(-Math.PI/4);
      write(g,'Equal pixels',0,0,27,muted);
    });
    paint(g,1-p.tile,()=>{
      g.setLineDash([6,7]);stroke(g,X(x),Y(0),X(x),Y(y),gold);stroke(g,X(0),Y(y),X(x),Y(y),gold);
    });
    const sz=512*Math.pow(1/64,1-zoom),a=(512-sz)/504;
    const sx=mix(tx,872,zoom),sy=mix(ty,108,zoom),side=mix(w,620,zoom);
    g.save();g.imageSmoothingEnabled=false;g.globalAlpha=1-.68*p.edge;
    g.drawImage(IMG.src,BX*a,BY*a,sz,sz,sx,sy,side,side);g.restore();
    paint(g,1-zoom,()=>{
      const cell=side/sz,l=sx+BX*(1-a)*cell,u=sy+BY*(1-a)*cell;
      IMG.drawBlock(g,D.tile,l,u,cell);
      g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(l+4*cell,u+3*cell,2*cell,cell);
    });
    paint(g,1-ramp(p.population,0,.32),()=>{
      for(const [a,b,i] of D.neighbours){
        const t=ramp(p.tile,(i>>3)*.065,(i>>3)*.065+.38);
        const x0=tx+((i&7)+1)*cw,y0=ty+((i>>3)+.5)*cw,edge=Math.abs(a-b)>32;
        if(edge)paint(g,focus,()=>stroke(g,x0-cw*.40,y0,x0+cw*.40,y0,red,5));
        paint(g,Math.min(1,t*15),()=>dot(g,mix(x0,X(a),t),mix(y0,Y(b),t),4.4,teal));
        if(edge)paint(g,focus,()=>dot(g,X(a),Y(b),4.4,red));
      }
    });
    paint(g,toCloud,()=>scatter(g));
    paint(g,ramp(p.edge,0,.45),()=>{
      for(const [a,b] of D.edges)dot(g,X(a),Y(b),3,red);
    });
    const r=ramp(p.edge,.24,1);
    paint(g,r,()=>{for(const [,,u,v] of D.edges)dot(g,sx+(u+.5)*side/512,sy+(v+.5)*side/512,3.4,red);});
    paint(g,1-p.population,()=>{dot(g,X(x),Y(y),10,'#111');dot(g,X(x),Y(y),7,gold);});
  }
});

TALK.add({
  title:'Which line loses the least?',canvas:true,
  base:{angle:0,focus:0,drop:0,many:0,proof:0,solve:0},
  beats:[
    {},
    {focus:1,dur:940},
    {drop:1,dur:750},
    {many:1,dur:980},
    {demo:{key:'angle',seq:[0,90,45],dur:3750}},
    {proof:1,dur:1000},
    {},
    {},
    {solve:1,dur:950}
  ],
  controls:[{key:'angle',label:'Angle',x:898,y:784,min:0,max:90,step:1,b:4,e:5,fmt:n=>Math.round(n)+'°'}],
  sources:[photo,residuals,pca,['Pixel pairs, projections and rounded cells (seed 12345)','slides-1.js']],
  html:()=>h.at(855,146,h.tex(String.raw`\textcolor{#86d8ca}{z}=x-\bar x\qquad\|v\|=1`),{e:3,b:1})+
    h.at(855,300,h.tex(String.raw`\textcolor{#ffd54a}{\hat z}=\underbrace{(v^\top z)}_{\text{send}}\,v`),{e:3,b:1})+
    h.at(855,480,h.tex(String.raw`\textcolor{#86d8ca}{\|z\|^2}=\textcolor{#ffd54a}{\|\hat z\|^2}+\textcolor{#ff8f87}{\|z-\hat z\|^2}`),{b:2,e:3})+
    h.at(855,343,h.tex(String.raw`(v^\top z)^2=v^\top (zz^\top)v`),{b:5,e:6})+
    h.at(855,502,h.tex(String.raw`\mathbb E[(v^\top z)^2]=v^\top\underbrace{\mathbb E[zz^\top]}_{\Sigma}\,v`,{cls:'sm'}),{b:5,e:6})+
    h.at(855,703,h.tex(String.raw`\mathrm{Var}(v^\top z)=\textcolor{#ffd54a}{v^\top\Sigma v}`),{b:5,e:6})+
    h.at(855,303,h.tex(String.raw`\Sigma v_j=\lambda_j v_j,\quad \lambda_1\ge\lambda_j`,{cls:'sm'}),{b:6})+
    h.at(855,425,h.tex(String.raw`v=\sum_j a_j v_j,\quad\sum_j a_j^2=1`,{cls:'sm'}),{b:7})+
    h.at(855,587,h.tex(String.raw`v^\top\Sigma v=\sum_j \lambda_j a_j^2\leq\lambda_1`,{cls:'sm'}),{b:8})+
    h.at(855,742,'First principal direction '+h.itex(String.raw`\textcolor{#ffd54a}{v_1}`)+' at '+pairData().angle.toFixed(2)+'°',{b:8,cls:'trace'}),
  draw({g,p,qa}){
    axes(g);

    if(p.focus>0&&p.focus<1){
      for(const eq of qa('.eq').slice(0,2))eq.parentNode.style.opacity=ramp(p.focus,.32,1);
    }
    const D=pairData(),deg=mix(p.angle,D.angle,p.solve),t=deg*Math.PI/180,u=Math.cos(t),v=Math.sin(t);
    const ox=X(D.mx),oy=Y(D.my);
    paint(g,1-.81*p.focus*(1-p.many),()=>scatter(g));
    g.save();g.beginPath();g.rect(X(0)-4,Y(255)-4,595,595);g.clip();
    stroke(g,ox-500*u,oy+500*v,ox+500*u,oy-500*v,'#ffe48a',2.2);
    const triangle=([x,y],single)=>{
      const w=(x-D.mx)*u+(y-D.my)*v,fx=ox+2.30*w*u,fy=oy-2.30*w*v;
      if(single){
        stroke(g,ox,oy,X(x),Y(y),teal,5);
        dot(g,X(x),Y(y),7,teal);
        stroke(g,ox,oy,fx,fy,gold,6);
        const across=(y-D.my)*u-(x-D.mx)*v;
        const size=Math.min(22,Math.abs(w)*.90,Math.abs(across)*.90);
        const ax=-u*size,ay=v*size,bx=-Math.sign(across)*v*size,by=-Math.sign(across)*u*size;
        paint(g,ramp(p.drop,.78,1)*ramp(size,1,10),()=>{
          stroke(g,fx+ax,fy+ay,fx+ax+bx,fy+ay+by,ink,2.7);
          stroke(g,fx+ax+bx,fy+ay+by,fx+bx,fy+by,ink,2.7);
        });
      }
      stroke(g,X(x),Y(y),mix(X(x),fx,p.drop),mix(Y(y),fy,p.drop),single?red:'rgba(255,143,135,.68)',single?5:1.55);
      dot(g,fx,fy,single?6:3.4,gold);
    };
    paint(g,p.many,()=>{for(let i=0;i<D.pts.length;i+=175)triangle(D.pts[i],false);});
    paint(g,p.focus,()=>triangle(D.witness,true));
    g.restore();
    dot(g,ox,oy,9,'#111');dot(g,ox,oy,6,ink);
    paint(g,1-ramp(p.focus,0,.24),()=>{
      write(g,'One coordinate per pair',867,336,47,ink,'left',600);
      write(g,'Mean pair',867,441,30,muted,'left');
      write(g,'('+D.mx.toFixed(1)+', '+D.my.toFixed(1)+')',867,510,46,ink,'left');

    });
    paint(g,ramp(p.many,.8,1),()=>{
      const total=D.a+D.d,kept=D.a*u*u+2*D.b*u*v+D.d*v*v,share=kept/total;
      const x=855,w=632,y=97;
      write(g,'Variance kept',x,y,29,muted,'left');
      write(g,'Squared error share',x+w,y,29,muted,'right');
      write(g,(100*share).toFixed(1)+'%',x,y+67,56,gold,'left',600);
      write(g,(100*(1-share)).toFixed(1)+'%',x+w,y+67,56,red,'right',600);
      g.fillStyle=red;g.fillRect(x,y+123,w,22);g.fillStyle=gold;g.fillRect(x,y+123,w*share,22);
      paint(g,1-ramp(p.proof,0,.18),()=>{
        write(g,'Mean squared distance to the line',x,y+307,29,muted,'left');
        write(g,(total-kept).toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1}),x,y+386,73,red,'left',600);
      });
    });
  }
});

let planes;
function pairPlanes(){
  if(planes)return planes;
  const a=i=>IMG.Y[i&~1],b=i=>IMG.Y[i|1],m=i=>(a(i)+b(i))/2,d=i=>(b(i)-a(i))/2;
  return planes={original:gray(512,i=>IMG.Y[i]),mean:gray(512,m),diff:gray(512,i=>128+d(i)),error:gray(512,i=>Math.abs(d(i))*5)};
}
TALK.add({
  title:'The image hidden in the difference',canvas:true,
  base:{turn:0,loss:0,portrait:0,split:0,throwAway:0,error:0},
  beats:[
    {},
    {turn:1,dur:1160},
    {loss:1,dur:920},
    {portrait:1,dur:1220},
    {split:1,dur:1650},
    {throwAway:1,dur:1480},
    {error:1,dur:1240}
  ],
  sources:[photo,pca],
  html:()=>{
    const [x,y]=runPair().map(Math.round),mean=(x+y)/2,delta=(y-x)/2;
    return h.at(800,223,h.tex(String.raw`m=\frac{x+y}{2}=`+mean),{b:1,e:3,id:'pairMean'})+
       h.at(800,395,h.tex(String.raw`d=\frac{y-x}{2}=`+delta),{b:1,e:2,id:'pairDiff'})+
       h.at(800,587,h.tex(String.raw`(x,y)=m(1,1)+d(-1,1)`,{cls:'sm'}),{b:1,e:2,id:'pairBasis'})+
       h.at(800,395,h.tex(String.raw`\hat d=\textcolor{#ff8f87}{0}`),{b:2,e:3,id:'pairZero'})+
       h.at(800,587,h.tex(String.raw`(\hat x,\hat y)=(m-\hat d,m+\hat d)`,{cls:'sm'}),{b:2,e:3})+
       h.at(94,53,'Mean',{w:666,b:4,e:5,cls:'trace'})+
       h.at(840,53,'Half-difference',{w:666,b:4,e:5,cls:'trace'})+
       h.at(94,53,'Original',{w:666,b:5,e:6,cls:'trace'})+
       h.at(840,53,'Mean only',{w:666,b:5,cls:'trace'})+
       h.at(94,53,'Absolute error × 5',{w:666,b:6,cls:'trace red'});
  },
  draw({g,p,q}){
    const pair=runPair().map(Math.round),m=(pair[0]+pair[1])/2;
    const t=ramp(p.portrait,.02,.92),s=p.split,d=p.throwAway;
    if(p.turn>0&&p.turn<1){
      q('#pairMean').style.opacity=q('#pairDiff').style.opacity=ramp(p.turn,.4,.83);
      q('#pairBasis').style.opacity=ramp(p.turn,.73,1);
    }
    if(p.loss>0&&p.loss<1)q('#pairZero').style.opacity=ramp(p.loss,.91,1);
    paint(g,1-ramp(t,0,.4),()=>{
      for(let i=0;i<2;i++){
        const diff=Math.round(Math.abs(m-pair[i])*p.loss)*Math.sign(m-pair[i]);
        const value=pair[i]+diff,x=mix(549,172,ramp(p.turn,0,.38))+251*i;
        g.fillStyle='rgb('+Array(3).fill(value).join(',')+')';g.fillRect(x,315,250,250);
        write(g,Math.round(value),x+125,440,72,'#111','center',600);
        paint(g,1-ramp(p.loss,0,.16),()=>write(g,i?'y':'x',x+125,257,39,muted));
        paint(g,ramp(p.loss,.17,.35),()=>write(g,i?'ŷ':'x̂',x+125,257,39,muted));
        paint(g,ramp(p.loss,.17,.36),()=>write(g,fmt.minus((diff>0?'+':'')+diff),x+125,632,43,red));
      }
    });
    const P=pairPlanes(),size=mix(708,666,s),x=mix(446,94,s),y=mix(92,121,s);
    paint(g,ramp(t,.42,1),()=>{
      g.imageSmoothingEnabled=false;

      const x2=mix(446,840,s),blend=ramp(s,.35,1);
      for(const [xx,plane,left] of [[x,P.mean,true],[x2,P.diff,false]]){
        g.save();g.beginPath();g.rect(left?0:800,0,800,900);g.clip();
        g.drawImage(P.original,xx,y,size,size);
        paint(g,blend,()=>g.drawImage(plane,xx,y,size,size));
        if(d>0){

          g.beginPath();g.rect(xx,y,size*d,size);g.clip();
          g.drawImage(left?P.original:P.mean,xx,y,size,size);
        }
        g.restore();
      }
      if(p.error>0){
        g.save();g.beginPath();g.rect(x,y,size*p.error,size);g.clip();g.drawImage(P.error,x,y,size,size);g.restore();
      }
    });
  }
});

function lattice(degrees){
  const r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r),bins=new Map(),first=new Map(),second=new Map(),pts=pairData().pts;
  const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
  for(const [x,y] of pts){
    const a=Math.round((x*c+y*s)/24),b=Math.round((y*c-x*s)/24);
    inc(first,a);inc(second,b);inc(bins,64*a+b);
  }
  const H=m=>Array.from(m.values()).reduce((h,n)=>h-n/pts.length*Math.log2(n/pts.length),0);
  return {bins,second,separate:H(first)+H(second),joint:H(bins),count:pts.length};
}
let upright;
function cellDetail(g,k){
  const [x,y]=runPair().map(Math.round),a=24*Math.round(x/24),b=24*Math.round(y/24);
  const u=1180,v=410,w=336,unit=w/24;
  const xx=u+(x-a)*unit,yy=v-(y-b)*unit;
  frame(g,u-w/2,v-w/2,w,muted,2);
  write(g,"Step size of 24",u,v-w/2-42,31,muted);
  for(const sign of [-1,1]){
    write(g,a+12*sign,u+w/2*sign,v+w/2+32,24,muted);
    write(g,b+12*sign,u-w/2-26,v-w/2*sign,24,muted,"right");
  }
  stroke(g,u-12,v,u+12,v,ink);stroke(g,u,v-12,u,v+12,ink);
  dot(g,xx,yy,9,teal);write(g,"("+x+", "+y+")",xx,yy-48,32,teal);
  const t=ramp(k,0,.46);
  stroke(g,xx,yy,mix(xx,u,t),mix(yy,v,t),gold,3);
  paint(g,t,()=>dot(g,mix(xx,u,t),mix(yy,v,t),10,gold));
  paint(g,ramp(k,.18,.40),()=>write(g,"("+a+", "+b+")",u+40,v+50,32,gold));
}
TALK.add({
  title:'Why a frequent zero is cheap',canvas:true,
  base:{angle:0,snap:0,hist:0,price:0,joint:0},
  beats:[
    {},
    {snap:1,dur:2020},
    {hist:1,dur:970},
    {price:1,dur:870},
    {angle:45,dur:3020},
    {joint:1,dur:1050}
  ],
  sources:[photo,['Yang, Mandt & Theis, Neural Data Compression, §2.1, entropy','https://arxiv.org/pdf/2202.06533#page=10']],
  html:()=>h.at(884,55,'Share of pairs by row',{b:2,cls:'trace'})+
    h.at(884,480,'Ideal bits per pair',{b:3,cls:'axis'})+
    h.at(884,697,h.tex(String.raw`\text{Bits per symbol}=-\log_2 p`,{cls:'sm'}),{b:3,e:4,id:'idealCost'})+
    h.at(884,665,h.tex(String.raw`\frac{y-x}{\sqrt 2}=\sqrt 2\,d`,{cls:'sm'})+
      h.tex(String.raw`\text{Row 0}\quad\Longleftrightarrow\quad -12\le\sqrt2\,d<12`,{cls:'sm'}),{b:4,e:5,id:'zeroBand'}),
  draw({g,p,q}){
    axes(g,48);
    const bins=ramp(p.snap,.58,1),focus=1-ramp(p.snap,.47,.68);
    paint(g,1-.60*bins,()=>scatter(g));
    const baseline=upright ||= lattice(0);
    const angle=45*Math.min(1,p.angle/44.8);
    const D=angle?lattice(angle):baseline,t=angle*Math.PI/180;
    q('#zeroBand').style.opacity=ramp(p.angle,44.8,45)*(1-ramp(p.joint,0,.26));
    q('#idealCost').style.opacity=p.price*(1-ramp(p.angle,0,4));
    g.save();g.translate(X(0),Y(0));g.scale(2.30,-2.30);
    g.beginPath();g.rect(-19,-19,293,293);g.clip();
    g.rotate(t);
    paint(g,p.hist*.33,()=>{g.fillStyle=gold;g.fillRect(-390,-12,780,24);});
    for(let i=-16;i<=16;i++){
      const x=24*i+12;stroke(g,x,-390,x,390,'#656561',.56);stroke(g,-390,x,390,x,'#656561',.56);
    }
    g.restore();g.save();g.translate(X(0),Y(0));g.scale(2.30,-2.30);g.rotate(t);
    g.globalAlpha=bins;
    for(const [key,n] of D.bins){
      const a=Math.round(key/64),b=key-a*64;
      dot(g,a*24,b*24,21*Math.sqrt(n/D.count),b===0?gold:ink);
    }
    g.restore();
    paint(g,focus,()=>{
      const [a,b]=runPair().map(n=>24*Math.round(n/24));
      frame(g,X(a-12),Y(b+12),24*2.3,gold,4);
      g.save();g.setLineDash([6,9]);
      stroke(g,X(a+12),Y(b+12),922,266,'#948253',1.6);
      stroke(g,X(a+12),Y(b-12),922,548,'#948253',1.6);
      g.restore();cellDetail(g,p.snap);
    });
    paint(g,ramp(p.hist,.34,1),()=>{
      for(let i=-8;i<=11;i++){
        const x=900+30*(i+8),hh=225*(D.second.get(i)||0)/D.count*p.hist;
        g.fillStyle=i===0?gold:teal;g.fillRect(x-12,393-hh,24,hh);
        if(i===0||i===-8||i===11)write(g,fmt.minus(i),x,420,25,i===0?gold:muted);
      }
      stroke(g,885,395,1485,395,'#888',1);
      const share=D.second.get(0)/D.count;
      paint(g,ramp(p.angle,40,45),()=>write(g,(100*baseline.second.get(0)/baseline.count).toFixed(1)+'% →',1064,358-225*share,28,muted,'right'));
      paint(g,ramp(p.hist,.86,1),()=>write(g,(100*share).toFixed(1)+'%',1140,358-225*share,34,gold,'center',600));
    });
    for(const [i,key,name,colour] of [[0,'separate','Separate coordinates',teal],[1,'joint','Whole cells',pink]]){
      paint(g,i?ramp(p.joint,.35,1):p.price,()=>{
        const y=556+i*123;
        write(g,name,884,y,30,ink,'left');
        paint(g,p.angle/45,()=>write(g,baseline[key].toFixed(2)+' →',1372,y,31,muted,'right'));
        write(g,D[key].toFixed(2),1485,y,42,colour,'right',600);
        stroke(g,884,y+45,884+baseline[key]*85,y+45,'#424744',15);
        stroke(g,884,y+45,884+D[key]*85,y+45,colour,15);
        stroke(g,884+baseline[key]*85,y+30,884+baseline[key]*85,y+60,ink,3);
      });
    }
    paint(g,ramp(p.joint,.68,1),()=>{stroke(g,894,783,894,809,ink,3);write(g,'Before rotation',911,796,25,muted,'left');});
    paint(g,ramp(p.snap,.69,1)*(1-ramp(p.hist,0,.30)),()=>{
      const [x,y]=runPair().map(Math.round);
      write(g,'('+x+', '+y+')  →  ('+24*Math.round(x/24)+', '+24*Math.round(y/24)+')',937,222,39,gold,'left',600);
      write(g,'24 levels per side',937,316,43,ink,'left');
      const total=D.count;
      for(const [i,n] of [100,500,1000].entries()){
        const x=997+171*i;
        dot(g,x,441,2.3*21*Math.sqrt(n/total),ink);
        write(g,n.toLocaleString('en-US')+' pairs',x,506,25,muted);
      }
    });
  }
});

function pattern(g,values,x,y,size,sign=1){
  const peak=Math.max(...values.map(Math.abs))||1;
  IMG.drawBlock(g,values.map(v=>127.5+sign*127.5*v/peak),x,y,size/8);
}
function learned(g,i,x,y,n){
  const L=Experiments.fit();
  pattern(g,L.basis[i].v,x,y,n,L.variance.matches[i].sign);
}
TALK.add({
  title:'Principal components of an image tile',canvas:true,
  base:{separate:0,centre:0,covariance:0,patterns:0},
  beats:[
    {},
    {separate:1,dur:1480},
    {centre:1,dur:2220},
    {covariance:1,dur:1000},
    {patterns:1,dur:2020}
  ],
  sources:[photo,pca,residuals,['Fitting, variance and held-out reconstruction','experiments.js']],
  html:()=>h.at(890,288,'<span class="metric">3,520</span><div class="trace">training tiles</div>',{e:1})+
     h.at(890,497,'<span class="trace">576 held out</span>',{e:1})+
     h.at(85,66,'Tile averages',{b:1,e:2,cls:'trace'})+
     h.at(856,66,'Detail',{b:1,e:2,cls:'trace'})+
     h.at(85,84,h.tex(String.raw`r=x-\bar x\,\mathbf1`)+h.tex(String.raw`\bar x=\text{average of one tile}`,{cls:'sm'}),{b:2,e:3})+
     h.at(855,295,h.tex(String.raw`\sum_{i=1}^{64} r_i=0`),{b:2,e:3})+
     h.at(855,514,h.tex(String.raw`r_{64}=-\sum_{i=1}^{63}r_i`),{b:2,e:3})+
     h.at(85,84,h.tex(String.raw`z=r-\mu`),{b:3,e:4})+
     h.at(855,193,h.tex(String.raw`\mu=\mathbb E[r]`)+h.tex(String.raw`\text{Mean detail over 3{,}520 tiles}`,{cls:'sm'}),{b:3,e:4})+
     h.at(855,352,h.tex(String.raw`\Sigma=\mathbb E[zz^\top]`),{b:3,e:4})+
     h.at(855,500,h.tex(String.raw`\Sigma v_j=\lambda_j v_j`),{b:3,e:4})+
     h.at(855,648,h.tex(String.raw`\lambda_1\ge\lambda_2\ge\cdots`),{b:3,e:4})+
     h.at(332,65,'Principal component analysis (PCA)',{cls:'trace',w:936,align:'center',b:4}),
  draw({g,p,qa}){
    const L=Experiments.fit();
    if(!tilePlanes){
      const avg=new Float64Array(IMG.Y.length);
      for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
        const a=IMG.block(y,x).reduce((s,v)=>s+v,0)/64;
        for(let j=0;j<8;j++)avg.fill(a,(y+j)*512+x,(y+j)*512+x+8);
      }
      tilePlanes=[gray(512,i=>avg[i]),gray(512,i=>128+IMG.Y[i]-avg[i]),gray(512,i=>128+IMG.Y[i]-avg[i]-L.mu[8*((i>>9)&7)+(i&7)]),gray(512,i=>IMG.Y[i])];

      for(const cv of tilePlanes){
        const ctx=cv.getContext('2d');
        ctx.fillStyle='#101110';ctx.fillRect(128,32,192,192);
        frame(ctx,128,32,192,cv===tilePlanes[3]?gold:'#737776',2);
      }
    }
    const m=ramp(p.centre,.10,.76),t=ramp(p.separate,.28,1);
    g.imageSmoothingEnabled=false;
    for(const eq of qa('.eq')){
      const parent=eq.parentNode;
      parent.style.opacity=parent.dataset.b==='2'?
        ramp(p.centre,.74,1)*(1-ramp(p.covariance,0,.32)):
        ramp(p.covariance,.39,.98)*(1-ramp(p.patterns,0,.16));
    }
    paint(g,(1-ramp(p.centre,0,.15))*(1-ramp(p.patterns,0,.15)),()=>{
      g.drawImage(tilePlanes[3],85,135,650,650);
      paint(g,ramp(t,0,.55),()=>g.drawImage(tilePlanes[0],85,135,650,650));
    });
    paint(g,t*(1-ramp(p.patterns,0,.18)),()=>{
      const x=mix(856,85,m),y=135+105*m,w=650-90*m;
      const crop=512*Math.pow(1/64,m),r=(512-crop)/504;
      const show=src=>g.drawImage(src,368*r,344*r,crop,crop,x,y,w,w);
      show(tilePlanes[1]);
      paint(g,p.covariance,()=>show(tilePlanes[2]));
      paint(g,ramp(p.centre,.74,1)*(1-ramp(p.covariance,0,.32)),()=>{
        frame(g,x+7*w/8,y+7*w/8,w/8,gold,5);
      });
      const cell=w/crop;
      const tx=x+368*(1-r)*cell,ty=y+344*(1-r)*cell;
      frame(g,tx,ty,8*cell,'#111',6);
      frame(g,tx,ty,8*cell,gold,3);
      paint(g,1-ramp(m,0,.28),()=>{
        const a=tx+4*cell;
        stroke(g,a,ty-13,a,ty-60,'#111',7);
        stroke(g,a,ty-13,a,ty-60,gold,3);
      });
    });
    paint(g,ramp(p.patterns,.74,1),()=>{
      stroke(g,474,810,564,810,pink,6);
      write(g,'Variance relative to the first direction',580,810,29,muted,'left');
    });
    for(let i=0;i<15;i++){
      const f=ramp(p.patterns,.18+.039*i,.45+.039*i);
      const x=331+192*(i%5),y=170+203*Math.floor(i/5)+25*(1-f);
      paint(g,f,()=>{
        learned(g,i,x,y,168);
        stroke(g,x,y+179,x+168,y+179,'#303432',5);
        stroke(g,x,y+179,x+168*L.basis[i].value/L.basis[0].value,y+179,pink,5);
      });
    }
  }
});
let tilePlanes;
function energyChart(comparison=false){
  return {
    canvas:true,base:{k:comparison?5:0,trace:comparison?1:0,dc:0,swap:0},
    sources:[photo,pca,['Fitting, variance and held-out reconstruction','experiments.js'],...(comparison?[standard]:[])],
    draw({g,p}){
      const L=Experiments.fit(),k=Math.round(p.k),V=L.variance;
      const z=comparison?clamp((5-p.k)/2):0;
      const X=i=>135+734*i/(63-55*z),Y=v=>722-(v-40*z)*563/(100-55*z);
      write(g,'Training detail variance retained',135,83,35,ink,'left');
      for(const v of [0,25,40,50,60,70,75,80,100]){
        if(Y(v)<150||Y(v)>724)continue;
        paint(g,v===50?1:v%25===0?1-z:z,()=>{
          write(g,v+'%',109,Y(v),25,muted,'right');stroke(g,135,Y(v),869,Y(v),'#363937',1.5);
        });
      }
      for(const i of [0,5,10,20,30,40,50,63]){
        if(X(i)<870)paint(g,i<10?1:1-z,()=>write(g,i,X(i),758,24,muted));
      }
      paint(g,ramp(z,.68,1),()=>{for(const i of [1,2,3,4,6,7,8])write(g,i,X(i),758,24,muted);});
      write(g,'Detail coefficients per tile',502,819,29);
      paint(g,(1-p.dc)*(1-z),()=>{
        stroke(g,X(0),Y(0),X(63),Y(100),'#666',2);
        g.save();g.translate(X(32),Y(50)+25);g.rotate(-.654);write(g,'Equal shares',0,0,25,muted);g.restore();
      });
      const drawCurve=(data,t,col,dashed)=>{
        if(!t)return;
        const at=63*t,limit=Math.floor(at),i=Math.min(k,Math.round(at));
        g.save();
        g.beginPath();g.rect(128,150,750,581);g.clip();
        g.lineWidth=dashed?4:5;g.strokeStyle=col;if(dashed)g.setLineDash([10,6]);
        g.beginPath();for(let j=0;j<=limit;j++)g.lineTo(X(j),Y(data[j]));
        if(limit<63)g.lineTo(X(at),Y(mix(data[limit],data[limit+1],at-limit)));
        g.stroke();g.restore();
        dot(g,X(i),Y(data[i]),8,col);
      };
      const dc=p.swap<.5?V.dc:V.swap;
      drawCurve(V.pc,p.trace,pink,false);
      const visible=1-ramp(p.swap,0,.14)+ramp(p.swap,.86,1);
      const path=ramp(p.swap,.14,.86);
      paint(g,visible,()=>drawCurve(dc,p.dc,teal,true));
      if(!comparison){
        g.imageSmoothingEnabled=false;
        g.drawImage(L.portrait(k),939,137,557,557);
        frame(g,939+557*.25,137+557*.0625,557*.375,gold,2);
        write(g,'PCA',939,83,34,pink,'left',600);
        paint(g,ramp(p.trace,.04,.19),()=>write(g,k+' of 63',1208,83,29,muted));
        if(k>0){
          g.setLineDash([5,5]);stroke(g,X(k),Y(V.pc[k])+10,X(k),722,'#966882',2);g.setLineDash([]);
        }
        write(g,V.pc[k].toFixed(1)+'%',1496,83,49,pink,'right',600);
      }else{
        write(g,k+(k===1?' coefficient':' coefficients'),950,100,36,ink,'left');
        for(const [i,c,name,d] of [[0,pink,'PCA',V.pc],[1,teal,'DCT',dc]]){
          const y=208+i*280;
          paint(g,i?p.dc:1,()=>{
            paint(g,i?visible:1,()=>write(g,i&&p.swap>.5?'DCT, 3 and 5 swapped':name,951,y,31,c,'left',600));
            const j=i?Math.min(k,Math.round(p.dc*63)):k;
            paint(g,i?visible:1,()=>write(g,d[j].toFixed(1)+'%',1502,y,52,c,'right',600));
            for(let l=0;l<5;l++){
              const flip=i&&l===2?1:i&&l===4?-1:0;
              const x=952+(l+2*flip*ramp(path,.19,.81))*113;
              const py=y+53+123*flip*(ramp(path,0,.27)-ramp(path,.73,1));
              const kept=flip?mix(+(l<k),+(l+2*flip<k),path):+(l<k);
              paint(g,.23+.77*kept,()=>i?pattern(g,L.cos[l],x,py,96):learned(g,l,x,py,96));
              if(flip)paint(g,z*(1-ramp(p.swap,.72,1)),()=>frame(g,x-3,py-3,102,gold,3));
              if(kept)paint(g,kept,()=>stroke(g,x,py+107,x+96,py+107,c,5));
            }
          });
        }
      }
    }
  };
}
TALK.add({
  title:'How many patterns carry the detail?',...energyChart(),
  beats:[
    {},
    {trace:1,k:5,dur:1950},
    {demo:{key:'k',seq:[5,63,5],round:true,dur:4800}}
  ],
  controls:[{key:'k',label:'Detail terms',x:958,y:762,min:0,max:63,b:2}]});
StorageDemo.revisit();
TALK.shared={HID,RIGHT,runPair,energyChart,art,pattern,learned,pairData,lattice};
})();
