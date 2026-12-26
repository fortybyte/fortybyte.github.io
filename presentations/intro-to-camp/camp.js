'use strict';
const ctx=$('story').getContext('2d');
const white='#f2f0e9',gray='#bfbece',teal='#86d8ca',gold='#ffd54a',ink='#111';
const clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,v){const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
const interval=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
function layer(a,fn){if(a<=.0001)return;ctx.save();ctx.globalAlpha*=a;fn();ctx.restore()}
function words(s,x,y,size,c=white,bold=600,align='center'){
  ctx.font=bold+' '+size+'px "Fira Sans", sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillStyle=c;ctx.fillText(s,x,y);
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function mark(id,x,y,w,h=0,invert=false){
  const im=$(id);if(!im?.naturalWidth)return;
  const r=media[id]?media[id].h/media[id].w:im.naturalHeight/im.naturalWidth;
  h=h||w*r;
  ctx.save();if(invert)ctx.filter='invert(1)';
  ctx.drawImage(im,x-w/2,y-h/2,w,h);ctx.restore();
}
function crop(id,x,y,w,h,fx=.5,fy=.5){
  const im=$(id);if(!im?.naturalWidth||w<1||h<1)return;
  const sw=Math.min(im.naturalWidth,im.naturalHeight*w/h),sh=sw*h/w;
  ctx.drawImage(im,(im.naturalWidth-sw)*fx,(im.naturalHeight-sh)*fy,sw,sh,x-w/2,y-h/2,w,h);
}
function eventLogo(k,x,y,w){
  const im=$(k?'iaio':'ioai');if(!im.naturalWidth)return;
  const r=k?[31,2,165,63]:[0,49,505,151],h=w*r[3]/r[2];
  ctx.drawImage(im,...r,x-w/2,y-h/2,w,h);
}
function opening(t){
  const move=smooth(0,.82,t);
  layer(1-smooth(1,1.44,t),()=>{
    mark('school',mix(800,430,move),426,mix(925,574,move));
    layer(smooth(.62,1,t),()=>words('$1,950',1135,436,196,gold));
  });
  const rise=smooth(2,2.67,t);
  layer(interval(t,1.45,2,3,3.4),()=>words('What are you training for?',800,mix(433,150,rise),mix(101,70,rise)));
}


const counts=[5000,200,30,8],stages=['Round 1','Round 2','USAAIO camp','Team USA'];
const pictures=['olympiad','press2','harvard1','team'];
const H=360,mid=561,start=90,finish=855,span=finish-start;
const branchY=[220,649],headerOffset=518;
function band(a,b,y,y2,h,color,n=1){
  if(h<=0)return;
  const x=mix(a,b,.29),u=mix(a,b,.71),pivot=(a+b)/2;
  function edge(d){ctx.moveTo(a,y+d);ctx.lineTo(x,y+d);ctx.bezierCurveTo(pivot,y+d,pivot,y2+d,u,y2+d);ctx.lineTo(b,y2+d)}
  ctx.beginPath();edge(-h/2);ctx.lineTo(b,y2+h/2);ctx.lineTo(u,y2+h/2);
  ctx.bezierCurveTo(pivot,y2+h/2,pivot,y+h/2,x,y+h/2);ctx.lineTo(a,y+h/2);ctx.closePath();ctx.fillStyle=color;ctx.fill();
  if(n>1&&h/n>6){
    ctx.save();
    if(n===4){ctx.beginPath();ctx.rect(0,0,1080,900);ctx.clip()}
    ctx.strokeStyle='#1118';ctx.lineWidth=2;ctx.beginPath();
    for(let j=1;j<n;j++)edge(-h/2+j*h/n);ctx.stroke();ctx.restore();
  }
}
function trace(i,h,p){
  const split=i===3,pass=split?4:counts[i+1],selected=h*pass/counts[i];
  const loss=ctx.createLinearGradient(400,0,1430,0);
  loss.addColorStop(0,'#55535f');loss.addColorStop(.55,'#393843');loss.addColorStop(1,'#111');
  const top=mid-h/2,a=top+selected/2,b=top+(selected+h)/2;
  ctx.save();ctx.beginPath();ctx.rect(start,0,655+span*p,890);ctx.clip();
  band(start,1510,b,split?branchY[1]:b+114,h-selected,split?'#faf7ef':loss,counts[i]-pass);
  band(start,1510,a,split?branchY[0]:a,selected,split?'#faf7ef':gold,pass);
  ctx.restore();
}
function stagePicture(i,x,p=1){
  layer(p,()=>{
    const w=i===0?282:370;
    const cx=x+(i===0?209:185),h=282;
    ctx.beginPath();ctx.rect(cx-w/2,53,w*p,h);ctx.clip();
    crop(pictures[i],cx,194,w,h,.5,[.5,.62,.745,.78][i]);
  });
}
function header(i,x,c){
  stagePicture(i,x);
  words(stages[i],x+headerOffset,153,42);
  words(counts[i].toLocaleString('en-US'),x+headerOffset,237,94,c);
}
function overview(t){
  const z=smooth(3,3.66,t),grow=smooth(2.3,2.95,t),expand=smooth(3.38,4,t);
  const xs=[173,465,780,1100].map((x,i)=>mix(x,start+headerOffset+i*span,z));
  const y=mix(478,mid,z);
  layer(smooth(2.23,2.48,t),()=>{
    ctx.save();ctx.beginPath();ctx.rect(60,230,1535*grow,540);ctx.clip();
    layer(1-smooth(3.41,3.7,t),()=>{
      rect(xs[0],y-5,xs[3]-xs[0],10,teal);
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(xs[3],y);ctx.bezierCurveTo(xs[3]+150,y,xs[3]+92,y+sign*134,xs[3]+235,y+sign*134);
        ctx.lineWidth=9;ctx.strokeStyle=teal;ctx.stroke();
        words(sign<0?'IOAI':'IAIO',xs[3]+338,y+sign*134,50);
      }
      xs.forEach(x=>{dot(x,y,20,teal);dot(x,y,10,ink)});
    });
    ctx.restore();
    if(expand>0)layer(smooth(0,.35,expand),()=>trace(0,H*expand,1));
    xs.forEach((x,i)=>{
      if(x>1810)return;
      layer(smooth(2.24+i*.126,2.48+i*.126,t),()=>{
        const titleY=mix(400,153,z);
        words(stages[i],x,titleY,42);
        if(i<2){
          const a=smooth(3.42+i*.14,3.83+i*.17,t);
          stagePicture(i,start+i*span,a);
          layer(a,()=>words(counts[i].toLocaleString('en-US'),x,titleY+84,94,i?gold:white));
        }
      });
    });
    layer(smooth(2.7,3,t)*(1-smooth(3,3.25,t)),()=>words('Team selection',xs[2],556,37,teal,400));
  });
}
function teams(){
  branchY.forEach((y,k)=>{words('4',1170,y,108,ink);eventLogo(k,1360,y,202)});
}
function fork(i){
  header(i,start,white);
  trace(i,H,1);
  if(i===3)teams();
  else header(i+1,finish,gold);
}
function selection(t){
  if(t<2.2||t>7.62)return;
  if(t<4){overview(t);return}
  if(t>=7){
    const z=smooth(7,7.59,t);
    layer(1-smooth(7.29,7.6,t),()=>{
      ctx.translate(mix(1360,800,z),mix(branchY[0],445,z));ctx.scale(1+2.25*z,1+2.25*z);ctx.translate(-1360,-branchY[0]);fork(3);
    });return;
  }
  const i=Math.floor(t)-4,q=t-i-4;
  if(q===0){fork(i);return}
  const v=smooth(0,.74,q),x=mix(finish,start,v);
  const prev=H*counts[i+1]/counts[i];
  layer(1-smooth(0,.41,q),()=>{
    ctx.translate(x-finish,0);
    header(i,start,white);trace(i,H,1);
  });
  const h=mix(prev,H,v),sw=smooth(.56,.81,q);
  header(i+1,x,'rgb('+[255-13*sw,213+27*sw,74+159*sw].join(',')+')');
  const reveal=smooth(.69,i===2 ? .89 : 1,q);
  if(reveal>0)trace(i+1,H,reveal);
  layer(1-smooth(.65,.8,q),()=>band(x,x+655,mid-H/2+h/2,mid-H/2+h/2,h,gold,counts[i+1]));
  if(i===2)layer(smooth(.875,1,q),teams);
  else layer(smooth(.67,1,q),()=>header(i+2,finish,gold));
}


const storyMarks=['basis','usaco','neurips','olympiad','ioai','schoolLight'];
const pathViews=[
  [[800,434,823]],
  [[388,307,563],[1121,578,793]],
  [[296,345,456],[782,634,682],[1166,193,680]],
  [[277,372,414],[634,617,565],[995,237,605],[1346,565,284]],
  [[234,395,363],[501,644,522],[763,275,550],[1038,579,229],[1339,207,375]],
  [[214,414,339],[448,659,476],[682,287,496],[912,607,218],[1147,194,300],[1377,447,354]]
];
function routeView(n){
  const view=pathViews[n],rise=[0,69,88,98,111,127][n];
  return view.map(([x,y,w],i)=>[x,y,w,435+rise*Math.cos(Math.PI*i/Math.max(1,n))]);
}
function pathState(p){
  const n=Math.min(Math.floor(p),pathViews.length-2),f=p-n;
  const before=routeView(n),after=routeView(n+1);
  const shift=smooth(0,.78,f);
  return after.map((to,i)=>{
    if(i<=n)return before[i].map((v,j)=>mix(v,to[j],shift));
    return to;
  });
}
function journeyMark(id,x,y,w){
  if(id==='neurips'){

    const conference=.60*w,platform=.345*w;
    mark('neurips',x-w/2+conference/2,y,conference);
    mark('codabench',x+w/2-platform/2,y,platform);
  }else if(id==='ioai')eventLogo(0,x,y,w);
  else mark(id,x,y,w);
}
function journey(progress,leave){
  const p=clamp(progress/(pathViews.length-1))*(pathViews.length-1);
  const nodes=pathState(p);
  const last=nodes.length-1;
  const fraction=p-last+1;
  const retire=1-smooth(.015,.32,leave);
  const color='#247f94';

  layer(retire*smooth(.42,.57,p),()=>{
    const extent=last-1+smooth(last===1 ? .44 : .2,.83,fraction);
    function point(t){
      const i=Math.min(last-1,Math.floor(t)),a=nodes[i],b=nodes[i+1],u=t-i;

      const m0=i?(b[3]-nodes[i-1][3])*.5:0;
      const bend=i===last-2?smooth(0,.78,fraction):1;
      const m1=i+1<last?(nodes[i+2][3]-a[3])*.5*bend:0;
      return [mix(a[0],b[0],u),mix(a[3],b[3],u*u*(3-2*u))+u*(1-u)*((1-u)*m0-u*m1)];
    }
    ctx.lineWidth=4;ctx.strokeStyle=color;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(...point(0));
    for(let j=1;j<extent*40;j++)ctx.lineTo(...point(j/40));
    ctx.lineTo(...point(extent));ctx.stroke();
    for(let i=0;i<=Math.floor(extent);i++){
      const [x,y]=point(i);dot(x,y,10,color);dot(x,y,6,'white');
    }
    const [x,y]=point(extent);dot(x,y,18,'#d8f1f6');dot(x,y,10,'#0788c1');
  });
  nodes.forEach(([x,y,w],i)=>{
    if(leave>0&&i===4)return;
    const arrival=i===last?smooth(.51,1,fraction):1;
    const push=(1-arrival)*(i%2?-30:30);
    layer(retire*arrival,()=>journeyMark(storyMarks[i],x,y+push,w*(.7+.3*arrival)));
  });
}
function introduction(step){
  const zoom=smooth(7.38,8,step),enter=smooth(8,9,step);
  layer(smooth(7.49,7.87,step)*(1-smooth(8.99,9,step)),()=>{
    const w=mix(675,1600,zoom);crop('team',800,450-900*enter,w,w*9/16,.5,.77);
  });
  if(step<=8)return;
  const leave=step-journeyEnd;
  layer(1-smooth(1,1.48,leave),()=>{
    ctx.translate(0,900*(1-enter));rect(0,-.5,1600,901,'white');
  });
  if(leave<.32)layer(1,()=>{
    ctx.translate(0,900*(1-enter));
    journey(step-journeyStart,leave);
  });
  if(leave<=0)return;


  const [x,y,w]=pathViews[5][4],inward=smooth(.27,.52,leave),out=smooth(.51,.97,leave);
  const cx=mix(mix(x,800,inward),717,out),cy=mix(mix(y,427,inward),421,out);
  const span=mix(mix(w,769,inward),448,out);
  layer(1-smooth(1,1.42,leave),()=>eventLogo(0,cx,cy,span));
  const marks=[
    ['imo',296,212,294],['ioi',1088,711,225],['ipho',929,153,184],
    ['ibo',351,647,445],['icho',1319,333,355]
  ];
  marks.forEach(([id,x,y,w],i)=>{
    const a=smooth(.70+i*.027,.89+i*.027,leave);
    const scale=span/448;
    layer(a*(1-smooth(1,1.38,leave)),()=>mark(id,cx+(x-717)*scale,cy+(y-421)*scale,w*scale));
  });
}
function college(t){
  const all=[
    ['stanford',740,369,432],
    ['mit',366,159,439,200/867.217],
    ['berkeley',311,552,403],
    ['harvard',1233,236,310],
    ['cmu',785,753,484,12.81/144.68],
    ['caltech',1281,584,339]
  ];
  all.forEach(([id,x,y,w,r],i)=>{
    const a=smooth(10.41+i*.046,10.76+i*.048,t);
    const drift=1+.18*(1-a);
    const size=w*(1+.075*(1-a));
    layer(a*(1-smooth(11,11.34,t)),()=>mark(id,740+(x-740)*drift,369+(y-369)*drift,size,r?size*r:0,!!r));
  });
}


const companies=[
  ['jane',238,181,307],['apple',605,120,83],['google',949,184,235],
  ['sigma',1340,143,300],['meta',213,478,233],['amazon',428,723,232],
  ['optiver',872,745,272],['nvidia',1323,644,278]
];
const labs=[
  ['anthropic',520,353,339],['openai',790,557,154],['deepmind',1086,394,371]
];
function industry(t){
  if(t<=11.32||t>=14)return;
  const focus=smooth(12,13,t),scale=1+.51*focus;
  const yOff=900*smooth(13,14,t);
  layer(smooth(11.32,11.65,t),()=>rect(0,-yOff,1600,900,'white'));
  function brand([id,x,y,width],i,opacity){
    const enter=smooth(11.47+.019*i,11.8+.019*i,t);
    const z=scale*(.94+.06*enter);
    layer(enter*opacity,()=>{
      mark(id,800+(x-800)*z,438+(y-438)*z-yOff,width*z,0,id==='deepmind');
    });
  }
  companies.forEach((item,i)=>brand(item,i,1-smooth(12,12.39,t)));
  labs.forEach((item,i)=>brand(item,8+i,1));
}
function frontier(t){


  const exit=smooth(14,14.48,t);
  if(t>13&&exit<1){
    const top=900*(1-smooth(13,14,t)-exit);
    ctx.save();ctx.translate(0,top);
    rect(0,-.5,1600,900.5,'white');
    words('Artificial Analysis Intelligence Index',800,141,59,ink);
    const bars=$('bars');
    if(bars.naturalWidth)ctx.drawImage(bars,0,241,2256,713,32,245,1536,713*1536/2256);
    ctx.restore();
  }
  layer(smooth(14,14.06,t)*(1-smooth(15.44,15.84,t)),()=>{
    ctx.translate(0,900*(1-exit));
    drawRSI(ctx,clamp((t-14.10)/.90),(x,y,w)=>mark('burst',x,y,w));
  });
  fields.forEach((id,i)=>{
    const a=smooth(15.38+i*.045,15.75+i*.045,t);
    const x=(i%3+.5)*534-1,y=(Math.floor(i/3)+.5)*452-2;
    layer(a*(1-smooth(16+i*.036,16.4+i*.036,t)),()=>{
      const w=530,h=448;
      ctx.beginPath();ctx.rect(x-w/2,y-h/2,w,h);ctx.clip();
      const k=id==='memory'?1:1+.17*(1-a);
      crop(id,x,y,w*k,h*k,media[id].x,media[id].y);
    });
  });
}


function growth(p){
  const progress=[smooth(-.5,-.21,p),smooth(-.27,0,p),smooth(.09,.86,p),smooth(1.09,1.86,p)];
  const focus=smooth(2.08,2.86,p),exit=1-smooth(3,3.274,p);
  const lift=-139+70*smooth(0,.88,p)+69*smooth(1,1.88,p);
  const stack=1-smooth(2,2.42,p);
  const faces=[
    ['#3c8393','#225064','#163442','#315e74','#5798a7','#92d2d5'],
    ['#58a6ac','#317988','#1e4756','#376e7d','#72bfc1','#a6e5e1'],
    ['#9fefdb','#54b6a4','#2f726e','#58a397','#a6efd9','#dcfff5'],
    ['#ffed99','#fac444','#c78521','#f1b734','#ffe89a','#fff3b1']
  ];
  function shape(points,fill,line,width){
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(const pt of points.slice(1))ctx.lineTo(...pt);
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
  }
  function wash(a,b,start,end){
    const g=ctx.createLinearGradient(...a,...b);
    g.addColorStop(0,start);g.addColorStop(1,end);
    return g;
  }
  function ring(cx,cy,r){
    return [[cx-r,cy-r*.046],[cx-r*.22,cy+r*.21],[cx+r,cy+r*.046],[cx+r*.22,cy-r*.21]];
  }
  function between(a,b,v){return [mix(a[0],b[0],v),mix(a[1],b[1],v)]}
  function section(i,q){
    const tip=i===3;
    const scale=tip?1-.24*focus:1;
    const cx=tip?mix(420,800,focus):420;
    let cy=708+lift-154*i+24*(1-q);
    if(tip)cy=mix(cy,281,focus);
    const r=(4-i)*88*scale;
    const low=ring(cx,cy,r),top=ring(cx,cy-q*(tip?145:128)*scale,r-88*q*scale);
    const [a,b,c,d,e,edge]=faces[i];
    ctx.lineJoin='round';ctx.lineCap='round';

    if(!tip||q<1){
      shape(top,wash(top[3],top[1],d,e));
      const divisions=(4-i)*4;
      layer(.19,()=>{
        for(let j=1;j<divisions;j++){
          const f=j/divisions;
          for(let k=0;k<2;k++)shape([between(top[k],top[k+1],f),between(top[(k+3)%4],top[(k+2)%4],f)],null,edge,1.2);
        }
      });
    }
    for(let side=0;side<2;side++){
      const panel=[low[side],low[side+1],top[side+1],top[side]];
      const shade=side?wash(top[1],low[2],d,c):wash(top[1],low[0],a,b);
      shape(panel,shade);

      if(!tip)layer(.19,()=>{
        for(let j=1;j<12;j++)shape([between(panel[0],panel[3],j/12),between(panel[1],panel[2],j/12)],null,edge,.95);
      });
    }
    layer(.7,()=>shape([top[0],top[1],top[2]],null,edge,1.6));
    layer(.48,()=>shape([top[1],low[1]],null,edge,1.4));
    if(tip)layer(.76,()=>shape([low[0],top[0],top[2],low[2]],null,edge,1.65));
  }
  layer(exit,()=>{
    for(let i=0;i<4;i++){
      const q=progress[i],tip=i===3;
      layer(smooth(0,.24,q)*(tip?1:stack),()=>section(i,q));
      const line=smooth(.17,.85,q),show=smooth(.38,1,q);
      const y=660+lift-154*i;
      const x=420+(4-i)*88-21;
      const tint=tip?gold:i===2?teal:'#bdcbd1';
      layer(stack*line,()=>{
        shape([[x,y],[mix(x,843,line),y]],null,tip?'#c49c43':'#597b7f',2);
        dot(x,y,4,tint);
      });
      layer(stack*show,()=>words(growthLabels[i],878+14*(1-show),y,tip?57:55,tint,i<2?400:600,'left'));
    }
    layer(smooth(2.48,3,p),()=>{
      words(reflection[0],800,427,70,white,400);
      words(reflection[1],800,539,87,white);
    });
  });
}



const orbit=(()=>{
  const W=1280,H=720,pi=Math.PI,tau=2*pi;
  let surface,brush,pixels,texture;
  function init(){
    surface=document.createElement('canvas');surface.width=W;surface.height=H;
    brush=surface.getContext('2d',{alpha:false});
    pixels=brush.createImageData(W,H);
    const flat=document.createElement('canvas');flat.width=flat.height=4096;
    const pen=flat.getContext('2d',{willReadFrequently:true});
    pen.drawImage(earthTexture,0,0,4096,4096);
    texture=pen.getImageData(0,0,4096,4096).data;
    flat.width=flat.height=1;
  }
  function draw(lon,lat,z,y){
    if(!earthTexture.naturalWidth)return;
    if(!texture)init();
    const out=pixels.data,s=Math.sin(lat),c=Math.cos(lat),world=320*2**z;
    const radius=world/(tau*c),north=y*.8,curve=1-smooth(3.74,4.74,z);
    const merY=Math.asinh(Math.tan(lat)),unit=tau/world;
    const left=4096*(.5+lon/tau),k=4096/tau;
    const edge=1/radius;


    for(let j=0;j<H;j++){
      const dy=north-j-.5,v=dy/radius,m=1-v*v,fy=merY+dy*unit;
      let x0=0,y0=0,l0=0;
      function project(i){
        const dx=i+.5-W*.5,u=dx/radius,q=m-u*u;
        if(q<=0){x0=y0=l0=0;return}
        const d=Math.sqrt(q),sinB=s*d+c*v;
        const lam=Math.atan2(u,c*d-s*v);
        const my=Math.atanh(Math.max(-.9962,Math.min(.9962,sinB)));
        x0=left+k*mix(dx*unit,lam,curve);
        y0=Math.max(64,Math.min(4032,2048-k*mix(fy,my,curve)));
        l0=d;
      }
      project(0);
      for(let i=0;i<W;){
        let a=x0,b=y0,d=l0;
        const n=Math.min(W-i,d>.28?8:d>.13?3:1);
        project(i+n);
        let stepX=x0-a;
        if(stepX>2048)stepX-=4096;
        if(stepX< -2048)stepX+=4096;
        const dx=stepX/n,dy=(y0-b)/n,dd=(l0-d)/n;
        for(let f=0;f<n;f++,i++,a+=dx,b+=dy,d+=dd){
          const pos=(j*W+i)*4;
          if(d<=0){
            const dist=(i+.5-W*.5)**2/(radius*radius)-m;
            const glow=Math.max(0,1-dist*7)**4;
            out[pos]=4+24*glow;out[pos+1]=8+61*glow;out[pos+2]=15+100*glow;
          }else{
            const index=(((b|0)&4095)*4096+((a|0)&4095))*4;
            const light=.69+.31*d-.11*(i-W/2)*edge+.07*v;
            const air=curve*(1-d)**3;
            out[pos]=texture[index]*light+49*air;
            out[pos+1]=texture[index+1]*light+118*air;
            out[pos+2]=texture[index+2]*light+175*air;
          }
          out[pos+3]=255;
        }
      }
    }
    brush.putImageData(pixels,0,0);ctx.drawImage(surface,0,0,1600,900);
  }
  return draw;
})();

const seasonView=(()=>{
  const rad=Math.PI/180;
  const center=s=>[s.lon/360,-Math.asinh(Math.tan(s.lat*rad))/(2*Math.PI)];
  const projected=stops.map(center);
  const months=Array.from({length:9},(_,i)=>Date.UTC(2026,11+i,1));
  const onScale=date=>93+1414*(date-months[0])/(months[8]-months[0]);
  const interpolate=(a,b,t)=>a.map((v,j)=>mix(v,b[j],t));
  function localView(s,z,x,y){


    if(s.surrounding!==undefined&&z<15.1){
      const [ax,ay]=center(s),[bx,by]=projected[s.surrounding],ppm=400*2**z;
      localView(stops[s.surrounding],z,x+(bx-ax)*ppm,y+(by-ay)*ppm);
      if(z<=14.72)return;
      return layer(smooth(14.72,15.1,z),()=>tiles(s,z,x,y));
    }
    tiles(s,z,x,y);
  }
  function tiles(s,z,x,y){
    const levels=s.levels;

    const padding=Math.max(Math.abs(x-800)/800,Math.abs(y-450)/450);
    const limit=z-Math.log2(1+padding);
    let i=0;
    while(i+1<levels.length&&levels[i+1]<limit)i++;
    function view(j){
      while(j>0&&!$(s.key+j).naturalWidth)j--;
      const w=1600*2**(z-levels[j]);
      mark(s.key+j,x,y,w,w*9/16);
    }
    const fade=i?smooth(0,.21,limit-levels[i]):1;
    if(fade<1)view(i-1);
    layer(fade,()=>view(i));
  }
  function region(i,u,x,y){
    const a=stops[i-1],b=stops[i],A=projected[i-1],B=projected[i];
    const [key,base,wide]=b.local;
    const pan=smooth(.345,.666,u);
    const z=wide+(a.z-wide)*(1-smooth(.02,.442,u))+(b.z-wide)*smooth(.55,.975,u);
    const sheet=interpolate(A,B,.5),cam=interpolate(A,B,pan);
    const bridge=interval(u,.255,.343,.67,.752);
    if(bridge<1)localView(u<.5?a:b,z,x,y);
    layer(bridge,()=>{
      const ppm=400*2**z,w=1600*2**(z-base);
      mark(key,x+(sheet[0]-cam[0])*ppm,y+(sheet[1]-cam[1])*ppm,w,w*9/16);
    });
  }
  function longFlight(i,u,x,y){
    const a=stops[i-1],b=stops[i],across=i===4;
    const pan=smooth(across?.305:.37,across?.704:.65,u);
    const lat=rad*(mix(a.lat,b.lat,pan)+(across?9:3)*Math.sin(Math.PI*pan));
    const lon=rad*mix(a.lon,b.lon,pan);


    const far=Math.log2(b.radius*Math.cos(lat)*2*Math.PI/400);
    const z=far+(a.z-far)*(1-smooth(.014,.418,u))+(b.z-far)*smooth(.576,.984,u);
    const curved=1-smooth(4.59,4.97,z);
    if(curved<1)localView(u<.5?a:b,z,x,y);
    layer(curved,()=>orbit(lon,lat,z,y));
  }
  function textAtStop(i,alpha,x,y){
    const s=stops[i];
    layer(alpha,()=>{
      const shade=ctx.createLinearGradient(0,0,842,0);
      shade.addColorStop(0,'#070c13ed');shade.addColorStop(.48,'#070c13bc');shade.addColorStop(1,'#070c1300');
      rect(0,0,842,900,shade);
      words(seasonDate(s),89,250,48,gold,600,'left');
      if(i===0)mark('school',301,368,424);
      else words(s.title,85,375,117,white,600,'left');
      words(s.place,90,501,60,white,400,'left');
      if(s.previous)words('Hosted here in 2026',92,569,38,'#d1dfdf',400,'left');
      if(i===2){
        const [cx,cy]=projected[i],scale=400*2**s.z;
        for(const [name,lon,lat] of [['Harvard',-71.11681,42.37665],['MIT',-71.093,42.3598]]){
          const [ax,ay]=center({lon,lat}),px=x+(ax-cx)*scale,py=y+(ay-cy)*scale;
          const shadow=ctx.createRadialGradient(px,py,15,px,py,130);
          shadow.addColorStop(0,'#02070cb8');shadow.addColorStop(1,'#02070c00');
          rect(px-130,py-130,260,260,shadow);
          ctx.shadowColor='#000';ctx.shadowBlur=8;
          words(name,px,py,42,'white');
        }
      }
    });
  }
  function calendarStrip(a,b,t,alpha){
    const spanA=(a.end??a.begin)-a.begin,spanB=(b.end??b.begin)-b.begin;
    const mid=mix(a.begin+spanA/2,b.begin+spanB/2,smooth(.06,.94,t));
    const windowSize=spanA*(1-smooth(0,.21,t))+spanB*smooth(.79,1,t);
    const lo=mid-windowSize/2,hi=mid+windowSize/2;
    const L=onScale(lo),R=onScale(hi+day);
    layer(alpha,()=>{
      const shade=ctx.createLinearGradient(0,619,0,904);
      shade.addColorStop(0,'#05091100');shade.addColorStop(.51,'#050911dd');shade.addColorStop(1,'#050911fa');
      rect(0,619,1600,282,shade);
      for(let m=0;m<8;m++){
        const d=months[m],end=months[m+1],active=d<=hi&&end>lo;
        const name=monthNames[new Date(d).getUTCMonth()].slice(0,3);
        words(name,(onScale(d)+onScale(end))/2,803,34,active?gold:'#e9edf0',active?600:400);
        for(let v=d;v<end;v+=day){
          const start=v===d,h=start?31:(v-d)%(day*7)===0?22:12;
          rect(onScale(v),764-h,start?3:1.7,h,v<lo?'#b1d5d7':'#849099');
        }
      }
      rect(onScale(months[8]),733,3,31,'#849099');
      const span=R-L;
      if(span>7){
        rect(L,727,span,37,'#ffd54a45');
        rect(L,726,span,4,gold);rect(R-3,726,3,38,gold);
      }
      rect(L,711,span>7?3:6,53,gold);
    });
  }
  return function travel(delta){
    const last=stops.length-1,at=Math.max(0,Math.min(delta,last));
    const i=Math.ceil(at),u=i?at-i+1:1;
    const opening=smooth(-.773,-.06,delta),closing=1-smooth(last,last+.46,delta);
    const pose=1-smooth(.015,.24,u)+smooth(.77,.987,u);
    const x=800+pose*199,y=388;
    layer(opening*closing,()=>{
      if(!i)localView(stops[0],mix(17.83,stops[0].z,smooth(-.72,0,delta)),x,y);
      else if(stops[i].local)region(i,u,x,y);
      else longFlight(i,u,x,y);
      const textAlpha=i===0?smooth(-.48,-.04,delta):1-smooth(0,.135,u)+smooth(.832,.985,u);
      textAtStop(i&&u<.5?i-1:i,textAlpha,x,y);
      calendarStrip(stops[Math.max(0,i-1)],stops[i],smooth(.055,.945,u),smooth(-.54,-.1,delta));
    });
  };
})();
function calendar(t){
  const sweep=smooth(19,19.69,t),reveal=smooth(19.69,20,t);
  const count=Math.round(sweep*remaining);
  layer(interval(t,18.41,19,19.66,19.93),()=>{
    const months=['December','January','February'];
    for(let m=0;m<3;m++){
      const x=292+m*508;
      const begin=new Date(Date.UTC(2026,11+m,1));
      const length=new Date(Date.UTC(2026,12+m,0)).getUTCDate();
      words(months[m],x,173,51,white);
      for(let j=0;j<7;j++)words('SMTWTFS'[j],x+(j-3)*61,262,25,gray,400);
      for(let d=1;d<=length;d++){
        const cell=begin.getUTCDay()+d-1,px=x+(cell%7-3)*61,py=331+64*Math.floor(cell/7);
        const delta=(begin.getTime()-first)/day+d-1;
        const isEnd=delta===remaining,active=delta>=0&&delta<count;
        if(active)dot(px,py,25,'#23544e');
        if(delta===0||isEnd){dot(px,py,29,isEnd?gold:teal)}
        words(String(d),px,py+1,30,isEnd||delta===0?ink:(delta<0||delta>remaining?'#77757c':white),active||delta===0||isEnd?600:400);
      }
    }
    mark('school',292,730,192);
    words('Round 1',1308,731,44,gold);
  });
  layer(interval(t,19,19.18,20,20.37),()=>{
    const n=mix(59,183,reveal);
    const y=mix(728,385,reveal);
    words(count+' days',800,y,n,gold);
    layer(reveal,()=>words('until Round 1',800,553,62,white,400));
  });
}
function syllabusView(t){
  layer(interval(t,20.41,21,23,23.44),()=>{
    const scroll=smooth(21,21.55,t),zoom=smooth(21.43,22,t);
    const area=machine[0],cx=area.x+area.width/2,cy=area.y+area.height/2;
    const scale=mix(.975,2.77,zoom);
    const x=mix(640,cx,zoom),y=mix(620,cy,scroll);
    ctx.beginPath();ctx.rect(800-640*scale,0,1280*scale,900);ctx.clip();
    rect(0,0,1600,900,'white');
    ctx.translate(800,450);ctx.scale(scale,scale);ctx.translate(-x,-y);
    const im=$('syllabusImage');
    if(im.naturalWidth)ctx.drawImage(im,0,0,1280,2220);
    const a=smooth(21.43,21.83,t);
    layer(a,()=>{
      ctx.beginPath();ctx.rect(0,0,1280,2220);
      ctx.roundRect(area.x,area.y,area.width,area.height,16);
      ctx.fillStyle='#111';ctx.fill('evenodd');
    });
    for(let j=1;j<machine.length;j++){
      const p=j<=3?smooth(22.04+.22*(j-1),22.56+.22*(j-1),t):0;
      if(!p)continue;
      ctx.globalCompositeOperation='multiply';
      const width=machine[j].reduce((a,r)=>a+r[2],0);
      let run=p*width;
      for(const [x,y,w,h] of machine[j]){
        if(run>0)rect(x-1,y-1,Math.min(w,run)+2,h+2,gold);
        run-=w;
      }
    }
  });
}
function friends(t){
  const shift=smooth(24.25,25,t);
  layer(interval(t,23.45,24,25,25.43),()=>{
    words('If GPT can teach you this,',800,mix(107,353,shift),mix(59,86,shift),white,400);
    words('why come to camp?',800,mix(191,482,shift),mix(76,108,shift));
  });
  layer(interval(t,23.62,24,24,24.39),()=>{
    const b=$('neighbors');
    if(b.naturalWidth){
      rect(144,282,1312,532,'white');
      ctx.drawImage(b,778,654,1460,566,176,306,1248,1248*566/1460);
    }
  });
  layer(interval(t,25.4,26,26,26.52),()=>{
    crop('dinner',399,450,794,900,.47,.55);crop('circle',1201,450,794,900);
  });
}

function connections(t){
  const split=smooth(.13,.76,t);
  const leaving=1-smooth(1,1.46,t);
  const count=campGroups.flat().length;
  const column=i=>800+(i-(campGroups.length-1)/2)*374-129;
  layer(leaving,()=>{
    const rise=smooth(0,.58,t);
    layer(smooth(-.55,-.22,t),()=>words(activityTitle,800,mix(154,110,rise),mix(96,76,rise)));
    layer(interval(t,-.33,-.03,0,.23),()=>{
      challenge.forEach((line,i)=>words(line,800,486+76*i,57,white,400));
    });
    layer(smooth(-.23,0,t),()=>words(winningRule,800,mix(727,768,rise),48,gold));
    const points=[];
    campGroups.forEach((group,i)=>{
      const x=column(i);
      group.forEach((name,j)=>{
        const u=points.length/(count-1);
        const y=345+84*j;
        points.push({i,x:mix(174+u*1252,x,split),y:mix(316-34*Math.sin(2*Math.PI*u),y,split)});
      });
    });
    const draw=mix(-1,count-1,smooth(-.46,-.04,t));
    points.forEach((p,k)=>{
      if(!k)return;
      const prev=points[k-1],bridge=p.i!==prev.i;
      const portion=clamp(draw-k+1);
      layer(bridge?1-smooth(0,.21,t):1,()=>{
        ctx.strokeStyle='#467d75';ctx.lineWidth=3;ctx.beginPath();
        ctx.moveTo(prev.x,prev.y);
        ctx.lineTo(mix(prev.x,p.x,portion),mix(prev.y,p.y,portion));
        ctx.stroke();
      });
    });
    points.forEach(({x,y},k)=>{
      const r=mix(11,8,split)*smooth(k-.85,k,draw);
      if(r>0)dot(x,y,r,teal);
    });
    campGroups.forEach((group,i)=>{
      const x=column(i),start=.69+i*.035;
      layer(smooth(.43,.68,t),()=>words('Group '+(i+1),x+32,237,50,teal,600,'left'));
      group.forEach((name,j)=>{
        const show=smooth(start+j*.025,start+.13+j*.025,t);
        layer(show,()=>words(name,x+32+16*(1-show),345+84*j,52,white,400,'left'));
      });
    });
  });
}
let sourcePage=-1;
function credits(t){
  const page=Math.round(t)-firstCredit;
  $('credits').hidden=page<0;
  if(page<0)return;
  if(page!==sourcePage){
    sourcePage=page;
    const block=slides[page+firstCredit].sources;
    TalkSources.render($('bibliography'),block,{columns:2,start:1+page*sourcesPerPage});
    const attributions=[];
    const has=url=>block.some(([,href])=>href===url);
    if(has(route[1]))attributions.push('Selection numbers are illustrative. The 2026 U.S. delegation photograph shows eight IOAI competitors and their accompanying adults.');
    if(has(earth[1]))attributions.push('Aerial imagery © Esri, Vantor, Earthstar Geographics and the GIS User Community. The route uses satellite views and a globe textured with Esri World Imagery.');
    if(has(aa[1]))attributions.push('The Artificial Analysis chart shows the default 30-model selection. Claude Code contributed the spiral drawing routine.');
    if(has(license[1])||has(media.fusion.url))attributions.push('The fusion photograph is cropped and shown under CC BY-SA 3.0. Credit to Philip Saltonstall, Lawrence Livermore National Security.');
    if(has(syllabus[1]))attributions.push('USAAIO syllabus screenshot with added highlights. Study diagrams are cropped from USAAIO Guide. The count starts on December 26, 2026.');
    if(!attributions.length)attributions.push('Original marks and images belong to the credited organizations. Photos are cropped to fit. Some marks use white lettering for projection.');
    $('creditline').textContent=attributions.join(' ');
  }
  $('credits').style.opacity=1-smooth(.04,.49,Math.abs(t-Math.round(t)));
}
function paint(step){

  const extra=(first,last)=>Math.max(0,Math.min(last,step)-first);
  const t=step-extra(journeyStart,journeyEnd)-extra(growthStart,growthEnd)-extra(seasonStart,seasonEnd);
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,1600,900);
  if(t<3.45)opening(t);
  selection(t);
  if(t>=7.46&&t<10.5)introduction(step);
  if(t>=10.35&&t<11.35)college(t);
  industry(t);
  if(t>=13&&t<16.64)frontier(t);
  if(step>growthStart-.5&&step<growthEnd+.28)growth(step-growthStart);
  if(step>seasonStart-.8&&step<seasonEnd+.46)seasonView(step-seasonStart);
  if(t>=18.4&&t<20.4)calendar(t);
  if(t>=20.4&&t<23.45)syllabusView(t);
  if(t>=23.4&&t<26.53)friends(t);
  if(step>activityStart-.55&&step<firstCredit-.54)connections(step-activityStart);
  credits(step);
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let position=0,index=0,frame=0,paused=false,job=null;
const nav=ProjectionControls.mount({count:slides.length,goTo:n=>go(n,document.activeElement===range),replayAtEnd:true,
  onBoardChange(open){paused=open;cancelAnimationFrame(frame);if(!open&&job){job.last=performance.now();frame=requestAnimationFrame(tick)}}});
const range=document.querySelector('.projection-seek input');
range.addEventListener('pointerup',()=>range.blur());
function tick(now){
  if(!job||paused)return;
  job.elapsed+=Math.max(0,now-job.last);job.last=now;
  const p=Math.min(1,job.elapsed/job.duration);
  position=mix(job.start,index,p);
  if(p>=1){job=null;position=index}
  paint(position);if(job)frame=requestAnimationFrame(tick);
}
function go(n,instant=false){
  if(nav.boardOpen)return;
  index=Math.max(0,Math.min(slides.length-1,n));nav.update(index);
  const description=slides[index].description||slides[index].name;
  $('status').textContent=description;$('story').setAttribute('aria-label',description);
  cancelAnimationFrame(frame);job=null;

  if(instant||reduced.matches||Math.abs(position-index)>1||index===position){position=index;paint(position)}
  else{
    const timing=slides[Math.ceil(Math.max(position,index))].duration;
    job={start:position,last:performance.now(),elapsed:0,duration:timing*Math.min(1,Math.abs(position-index))};
    frame=requestAnimationFrame(tick);
  }
}
function keys(e){
  if(nav.boardOpen||e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
  const k=e.key.toLowerCase();
  if((k===' '||k==='enter')&&e.target.closest?.('a,button'))return;
  if(['arrowright','arrowdown','pagedown',' '].includes(k))go(index+1);
  else if(['arrowleft','arrowup','pageup'].includes(k))go(index-1);
  else if(k==='home')go(0,true);
  else if(k==='end')go(slides.length-1,true);
  else if(k==='r'){position=Math.max(0,index-1);go(index)}
  else if(k==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  else return;
  e.preventDefault();
}
addEventListener('keydown',keys);
let touchStart;
$('stage').addEventListener('touchstart',e=>{touchStart=e.touches[0].clientX},{passive:true});
$('stage').addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>60)go(index-Math.sign(dx));
});
function fit(){document.documentElement.style.setProperty('--fit',Math.min(innerWidth/1600,innerHeight/900))}
fit();addEventListener('resize',fit);go(parseInt(location.hash.slice(1),10)-1||0,true);
window.ready=Promise.all([earthTexture,...document.querySelectorAll('img[src]')].map(im=>im.decode()).concat([400,600].map(w=>document.fonts.load(w+' 48px "Fira Sans"')))).then(()=>paint(position));


for(const image of document.querySelectorAll('img[data-map]')){
  image.onload=()=>{if(!job)paint(position)};
  image.src=image.dataset.map;
}
