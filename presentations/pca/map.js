'use strict';
const PictureMap=(()=>{
  const photos=[];
  const scale=v=>255*Math.min(1,Math.asinh(Math.max(0,v)/30)/Math.asinh(2650/30));
  function measured(frame){
    const samples=Observatory.frames[frame],a=new Float64Array(64);
    for(let y=0;y<40;y++)for(let x=0;x<40;x++)
      a[(y/5|0)*8+(x/5|0)]+=scale(samples[(54-y)*101+33+x])/25;
    return Array.from(a,Math.round);
  }
  const patch=measured(60);
  function downsample(lum,w,h){
    const sum=new Float64Array(64),n=new Int32Array(64);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const k=(8*y/h|0)*8+(8*x/w|0);
      n[k]++;sum[k]+=lum[y*w+x];
    }
    return Array.from(sum,(x,j)=>Math.round(x/n[j]));
  }
  function view(v){
    const p=[0,0,0];
    v.forEach((x,i)=>{p[0]+=x;p[1]+=i<32?x:-x;p[2]+=(i&7)<4?-x:x});
    return p.map(x=>x/64);
  }
  function entry(levels,thumb,tag){
    return {levels,thumb,tag,pos:view(levels)};
  }
  async function load(){
    await Promise.all(GALLERY.map(async(asset,i)=>{
      const im=new Image();im.src=asset.src;await im.decode();

      photos[i]=entry(asset.levels,im,asset.by);
    }));
  }
  const exposures=Array.from({length:61},(_,i)=>entry(measured(i),null,'Exposure '+(i+1)));
  const last=exposures[60],near=exposures[59];
  let person;
  function astronaut(){
    return person ||= entry(downsample(IMG.Y,512,512),IMG.src,'Eileen Collins');
  }
  function distance(a,b){return Math.sqrt(a.levels.reduce((s,x,i)=>s+(x-b.levels[i])**2,0)/64)}
  function raster(g,v,cx,cy,size){
    const scale=g.getTransform().a,snap=x=>Math.round(scale*x)/scale;
    const x=cx-size/2,y=cy-size/2;
    for(let j=0;j<64;j++){
      const i=j%8,k=j>>3,r=v[j];
      const l=snap(x+size*i/8),t=snap(y+size*k/8);
      g.fillStyle='rgb('+r+','+r+','+r+')';
      g.fillRect(l,t,snap(x+size*(i+1)/8)-l,snap(y+size*(k+1)/8)-t);
    }
  }
  function camera(center,scale,yaw,pitch,offsetY=0){
    const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    return function project(v){
      const [x,y,z]=v.map((n,i)=>n-center[i]);
      const depth=z*co-x*si;
      return [800+(x*co+z*si)*scale,470-(y*cp-depth*sp)*scale+offsetY,depth*cp+y*sp];
    }
  }
  function draw(g,t){
    const {mix,ramp,paint,write,dot,stroke,ink,gold,teal,pink,muted}=TALK.shared.art;
    const r=(a,b)=>ramp(t,a,b);
    const lift=r(11,12),local=r(12.06,12.85),wide=r(13.21,13.94),orbit=r(15.09,15.91),isolate=r(16.24,17),mid=r(17,18);
    const person=astronaut(),dark=photos[20],bright=photos[40];
    const mix3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
    const pairCenter=mix3(last.pos,near.pos,.5);
    const c1=mix3(pairCenter,[115,36,-5],local);
    const center=mix3(mix3(c1,[126,14,0],wide),mix3(person.pos,dark.pos,.5),isolate);
    const yaw=.25-.48*local+.56*wide-.93*orbit+.6*isolate;
    const pitch=.25+.13*local-.09*wide+.10*Math.sin(orbit*Math.PI)-.29*isolate;
    const scale=Math.exp(mix(mix(mix(Math.log(111),Math.log(38),local),Math.log(5.65),wide),Math.log(15.3),isolate));
    const project=camera(center,scale,yaw,pitch,57*isolate);
    const uv=o=>project(o.pos);
    const phase=1-r(16,16.48);
    const liftOpacity=lift*phase;
    paint(g,liftOpacity,()=>{
      g.beginPath();g.rect(68,96,1464,680);g.clip();
      const axis=(a,b,col,w=1)=>{let u=project(a),v=project(b);stroke(g,u[0],u[1],v[0],v[1],col,w)};
      for(const [stride,alpha] of [[1,1-local],[5,local*(1-wide)],[20,wide]])paint(g,alpha,()=>{
        const lo=center[0]-1100/scale,hi=center[0]+1100/scale;
        const bottom=center[1]-630/scale,top=center[1]+630/scale;
        for(let j=Math.floor(lo/stride);j*stride<=hi;j++)axis([j*stride,bottom,0],[j*stride,top,0],'#292931');
        for(let j=Math.floor(bottom/stride);j*stride<=top;j++)axis([lo,j*stride,0],[hi,j*stride,0],'#292931');
      });
      paint(g,wide,()=>{
        for(let d=-45;d<=45;d+=15)axis([20,0,d],[232,0,d],d===0?'#676973':'#30323d',d===0?2:1);
        for(let x=30;x<=230;x+=20)axis([x,0,-45],[x,0,45],'#333745');
      });
    });
    const endpoints=[near,last],target=(o,alpha,color=teal,rad=6)=>{
      const [x,y]=uv(o);
      if(x<50||x>1550||y<67||y>803)return;
      paint(g,alpha,()=>{dot(g,x,y,rad+2,'#111');dot(g,x,y,rad,color)});
    };
    function photo(o,x,y,w,h,alpha,level=0){
      paint(g,alpha,()=>{
        g.shadowColor='#0009';g.shadowBlur=13;g.shadowOffsetY=5;
        g.fillStyle='#101012';g.fillRect(x-w/2-2,y-h/2-2,w+4,h+4);
        g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;
        if(o.thumb&&level<1)g.drawImage(o.thumb,x-w/2,y-h/2,w,h);
        if(!o.thumb||level>0)paint(g,o.thumb?level:1,()=>raster(g,o.levels,x,y,w));
        g.strokeStyle=o===last||o===person?'#ffd54a':'#e4e3ee88';g.lineWidth=o===last||o===person?2.8:1.4;
        g.strokeRect(x-w/2,y-h/2,w,h);
      });
    }
    function leader(o,x,y,w,h,alpha,c=muted){
      const [px,py]=uv(o),dx=px-x,dy=py-y;
      const z=Math.min((w/2+2)/Math.abs(dx),(h/2+2)/Math.abs(dy));
      if(z<1)paint(g,alpha,()=>stroke(g,px,py,x+dx*z,y+dy*z,c,1.55));
    }
    const [a,b]=endpoints.map(uv);
    paint(g,lift*(1-r(12.08,12.48)),()=>{
      stroke(g,a[0],a[1],b[0],b[1],gold,2.5);
      write(g,'RMS difference across 64 pixels',800,740,27,muted);
      write(g,distance(last,near).toFixed(1)+' gray levels',800,800,41,gold,'center',600);
    });
    const additional=Math.round(59*r(12.13,12.88));
    paint(g,r(11.67,12)*(1-r(13,13.32)),()=>{
      write(g,'Same patch, '+(additional===0?'two':additional+2)+' exposures',800,65,36,ink,'center',600);
    });
    if(t>12&&t<16.5)for(let j=0;j<59;j++){
      if(59-j>additional)continue;
      const o=exposures[j],amt=phase;
      const [x,y,z]=uv(o);
      const rad=(5-wide*1.8)*Math.max(.74,Math.min(1.22,1+z*.03));
      paint(g,amt,()=>{dot(g,x,y,rad+4,'#86d8ca16');dot(g,x,y,rad,teal);});
    }
    if(t<16.5){
      const tags=[];
      for(const [o,dx,dy] of [[near,-82+43*local,-136-56*local],[last,60,-158-53*local],[exposures[25],32,89],[exposures[36],-108,150],[exposures[5],19,-150]]){
        const [x,y]=uv(o),main=o===last,second=o===near;
        const alpha=main?1-r(14.38,14.58):second?r(11.45,11.91)*(1-r(13.02,13.21)):r(o===exposures[5]?12.76:12.56,12.99)*(1-r(13,13.21));
        if(alpha<=0)continue;
        const w=mix(mix(176,104,local),94,wide);
        const xx=x+mix(dx,main?-19:0,wide),yy=y+mix(dy,main?-102:0,wide);
        tags.push({o,x:xx,y:yy,w,alpha,main,second});
      }
      for(const z of tags)leader(z.o,z.x,z.y,z.w,z.w,z.alpha*lift,z.main?gold:muted);
      target(last,lift*phase,gold,9-3*wide);target(near,r(11.4,11.8)*phase,teal,8-3*local-1.8*wide);
      for(const {o,x,y,w,alpha,main,second} of tags){
        if(main&&t<12) {
          const move=r(11,11.91);
          const X=mix(800,x,move),Y=mix(440,y,move),d=mix(480,w,move);
          raster(g,o.levels,X,Y,d);
          paint(g,lift,()=>{g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(X-d/2,Y-d/2,d,d)});
        }else photo(o,x,y,w,w,alpha);
        if(main||second)paint(g,alpha*r(11.82,12)*(1-r(12.02,12.35)),()=>write(g,o.tag,x,y-w/2-29,29,main?gold:ink));
      }
    }
    paint(g,r(12.75,13)*(1-r(13.02,13.37)),()=>{
      write(g,'Each dot represents one image',800,809,31,ink);
    });
    paint(g,r(13.56,14)*(1-r(16,16.45)),()=>{
      write(g,'Three directions in 64 dimensions',76,57,32,ink,'left',600);
      write(g,'Darker',84,802,31,muted,'left');
      const grad=g.createLinearGradient(208,0,1385,0);grad.addColorStop(0,'#383740');grad.addColorStop(1,'#efefe9');
      stroke(g,215,800,1360,800,grad,5);
      write(g,'Brighter',1515,802,31,ink,'right');
      write(g,'Height',800,58,27,teal,'right',600);
      write(g,'top − bottom',815,58,27,ink,'left');
      write(g,'Nearer',1264,58,27,'#6bc9ff','right',600);
      write(g,'right − left',1279,58,27,ink,'left');
    });
    if(t>=13.3) {

      const gallery=[dark,bright,photos[29],person,...photos.filter(o=>o!==dark&&o!==bright&&o!==photos[29])];
      if(!layout)layout=solveLayout(gallery);
      const pins=[],marks=[];
      for(let j=0;j<gallery.length;j++){
        const o=gallery[j],primary=o===dark||o===person;
        const start=j<2?13.45+j*.15:j===2?14.03:14.52+.34*(j-3)/46;
        const amount=r(start,start+.13);
        const alpha=amount*(primary?1-r(18,18.19):1-r(16.02,16.25));
        if(!alpha)continue;
        const [x,y,z]=uv(o);
        marks.push([o,alpha,primary]);
        const first=j<4||j%3===1,second=j<4||j%3===2;
        const visible=j<4?1:(first?1-r(15,15.24):0)+(second?r(15.76,16):0);
        const reveal=amount*visible;
        if(!reveal)continue;
        const [x1,y1,x2,y2]=layout[j];
        const spread=r(14.33,14.6);
        const sx=j===0?235:j===1?1360:1146,sy=j===0?342:j===1?570:179;
        const u=j<3?spread:1,focus=primary?isolate:0;
        const W=mix(178,j===3?108:j<3?108:96,u);
        const w=mix(W*(.28+.72*reveal),225,focus);
        const h=mix(w*o.thumb.height/o.thumb.width,225,focus);
        const anchor=j>=3?1:reveal;
        const X=mix(x,mix(sx,mix(x1,x2,orbit),u),anchor*(1-focus));
        const Y=mix(mix(y,mix(sy,mix(y1,y2,orbit),u),anchor),264,focus);
        pins.push({o,z,X,Y,w,h,alpha:alpha*visible,primary});
      }
      for(const p of pins)leader(p.o,p.X,p.Y,p.w,p.h,p.alpha,p.primary?gold:'#adaebe');
      for(const [o,alpha,primary] of marks)target(o,alpha,primary?gold:'#d8dde4',primary?7:4.7);
      for(const p of pins.sort((a,b)=>a.z-b.z)){
        photo(p.o,p.X,p.Y,p.w,p.h,p.alpha,p.primary?r(16.48,16.91):0);
      }
    }
    if(t>=16){
      const [ax,ay]=uv(dark),[bx,by]=uv(person);
      const ready=r(16.60,16.98);
      paint(g,ready*(1-r(18,18.39)),()=>{
        stroke(g,ax,ay,bx,by,'#77777d',2.5);
        dot(g,ax,ay,8,teal);dot(g,bx,by,8,pink);
        write(g,'A',ax,103,37,teal,'center',600);write(g,'B',bx,103,37,pink,'center',600);
      });
      const X=mix(ax,bx,mid*.5),Y=mix(ay,by,mid*.5);
      paint(g,r(17,17.30)*(1-r(18,18.28)),()=>{
        stroke(g,ax,ay,X,Y,gold,3.5);
        dot(g,X,Y,10,gold);
        const v=mix3(dark.levels,person.levels,mid*.5);
        const size=216*r(17.44,17.95);
        if(size>0){
          raster(g,v,X,264,size);
          stroke(g,X,264+size*.5+4,X,Y,gold,1.5);
          g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(X-size/2,264-size/2,size,size);
        }
      });
      if(t>=18) {
        const u=r(18.16,18.93);
        raster(g,person.levels,mix(bx,800,u),mix(264,440,u),mix(225,480,u));
      }
    }
  }
  let layout;
  function solveLayout(list){
    function solve(yaw){
      const project=camera([126,14,0],5.65,yaw,.29);
      const coords=list.map(o=>project(o.pos));
      const points=coords.concat(exposures.map(o=>project(o.pos)));
      const placed=[],anchors=[];
      for(let j=0;j<list.length;j++){
        const [x,y]=coords[j];
        if(j>=4&&j%3!==(yaw>0?1:2)){anchors.push(null);continue}
        const w=j<4?108:96,h=w*list[j].thumb.height/list[j].thumb.width;
        let low=Infinity,best;
        for(let ring=0;ring<36;ring++){
          const length=48+ring*14;
          for(let step=0;step<36;step++){
            const th=step*Math.PI/18;
            const x1=x+length*Math.cos(th),y1=y+length*Math.sin(th);
            if(x1<80+w/2||x1>1520-w/2||y1<105+h/2||y1>758-h/2)continue;
            if(placed.some(([cx,cy,cw,ch])=>Math.abs(cx-x1)<(w+cw)*.5+9&&Math.abs(cy-y1)<(h+ch)*.5+9))continue;
            const hidden=points.reduce((n,[u,v],i)=>n+(Math.abs(x1-u)<w/2+8&&Math.abs(y1-v)<h/2+8?(i===j?1e5:1):0),0);
            const cost=length+600*hidden+Math.abs(Math.cos(th))*12;
            if(cost<low){low=cost;best=[x1,y1,w,h]}
          }
          if(low<length+14)break;
        }
        placed.push(best||[x,y,w,h]);anchors.push(placed.at(-1));
      }
      return anchors;
    }
    const a=solve(.33),b=solve(-.60);
    return a.map((v,i)=>[...(v||b[i]||[0,0]).slice(0,2),...(b[i]||v||[0,0]).slice(0,2)]);
  }
  return {load,patch,astronaut,exposures,photos,view,distance,raster,draw};
})();
