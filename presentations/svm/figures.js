const Diagrams = (() => {
  const canvas = document.getElementById('scene'), g = canvas.getContext('2d');
  const TAU = 2*Math.PI, ink='#f2f0e9', gray='#bdbbc4', teal='#86d8ca', pink='#efaacb';
  const yellow='#ffd54a', dark='#111111';
  const {train,linear,lifted,gaussian} = Rings;
  const mix = (a,b,t)=> a+(b-a)*t;
  const clamp = v=>Math.max(0,Math.min(1,v));
  const color = y=>y>0?teal:pink;
  const defaults = {cover:0,query:0,line:0,cutoff:9,band:0,sv:0,links:0,others:1,
    levels:0,measure:0,predict:0,linear:0,field:0,kernel:0,bumps:0,lifted:0,twin:0,rise:0,cut:0,trace:0,side:0,top:0};
  function frame(view) { return {...defaults,...view}; }
  function between(a,b,t) {
    const v={...b};
    for(const key in b) if(typeof b[key]==='number'&&typeof a[key]==='number') v[key]=mix(a[key],b[key],t);
    if(a.kind==='ring'&&b.kind==='ring'&&(a.twin!==b.twin) && (a.kernel+a.bumps+b.kernel+b.bumps)>0){
      const pair=a.twin>b.twin?a:b;
      v.rise=pair.rise;v.cut=pair.cut;v.trace=pair.trace*clamp((v.twin-.48)/.52);
      v.side=pair.side;v.top=pair.top;
      const enter=clamp((.54-v.twin)/.54);
      v.kernel*=enter;v.bumps*=enter;
    }
    return v;
  }
  function alpha(opacity,fn) {
    if(opacity<=0)return;
    g.save(); g.globalAlpha*=clamp(opacity); fn(); g.restore();
  }
  function segment(x,y,u,v,c=ink,weight=3,dash=[]) {
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
    g.strokeStyle=c;g.lineWidth=weight;g.setLineDash(dash);g.stroke();g.setLineDash([]);
  }
  function circle(x,y,r,c,weight=0) {
    g.beginPath();g.arc(x,y,r,0,TAU);
    if(weight){g.lineWidth=weight;g.strokeStyle=c;g.stroke();}
    else {g.fillStyle=c;g.fill();}
  }
  function text(s,x,y,size=32,c=ink,align='center',weight=400) {
    g.font=`${weight} ${size}px "Fira Sans", sans-serif`;
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);
  }
  function dimension(x,y,u,v,c=yellow) {
    const angle=Math.atan2(v-y,u-x), dx=10*Math.sin(angle),dy=10*Math.cos(angle);
    segment(x,y,u,v,c,5);
    for(const [a,b] of [[x,y],[u,v]]) segment(a-dx,b+dy,a+dx,b-dy,c,3);
  }
  function point(x,y,label,r=11) {
    const c=color(label);
    g.save();g.translate(x,y);g.fillStyle=c;g.lineWidth=2;g.strokeStyle='#100f15';
    g.beginPath();
    if(label>0)g.arc(0,0,r,0,TAU);
    else {g.rotate(Math.PI/4);g.rect(-r*.88,-r*.88,1.76*r,1.76*r);}
    g.fill();g.stroke();
    g.restore();
  }
  function cross(x,y,c=ink,r=12) {
    for(const [stroke,w] of [[dark,10],[c,5]]) {
      segment(x-r,y-r,x+r,y+r,stroke,w);
      segment(x-r,y+r,x+r,y-r,stroke,w);
    }
  }
  function clip(x,y,r,fn){
    g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();fn();g.restore();
  }
  function cohort(v) {
    const k=mix(86.2/Math.SQRT2,66,v.cover),x=1114,y=429;
    const display=(h,p)=>[x+(h-5)*k,y-(p-5)*k];
    alpha(clamp((v.cover-.45)/.55),()=>drawCoverGraph(g,x,y,k*5,students));
    if(v.cover===1)return;
    alpha(clamp(1-v.cover/.43),()=>{
      for(let i=0;i<=10;i++){
        segment(...display(i,0),...display(i,10),i?'#323237':gray,i?1.45:2.5);
        segment(...display(0,i),...display(10,i),i?'#323237':gray,i?1.45:2.5);
        if(i%2===0){
          const [u,py]=display(i,0),[px,h]=display(0,i);
          text(i,u,py+36,27,gray);text(i,px-36,h,27,gray);
        }
      }
      text('Practice quiz points (p)',x,72,33,ink);
      text('Study hours (h)',x,814,33,ink);
    });
    const boundary=(sum,c,w,dash=[])=>{
      const lo=Math.max(0,sum-10),hi=Math.min(10,sum);
      segment(...display(lo,hi),...display(hi,lo),c,w,dash);
    };
    alpha(v.band,()=>{
      boundary(7,pink,2.6,[12,11]);boundary(11,teal,2.6,[12,11]);
    });
    alpha(v.line,()=>boundary(v.cutoff,ink,4));
    alpha(v.measure,()=>dimension(...display(4,5),...display(4+v.measure,5+v.measure)));
    const [qx,qy]=display(...studentQuery);
    alpha(v.links,()=>students.slice(0,3).forEach(([h,p])=>segment(qx,qy,...display(h,p),yellow,2.8,[6,7])));
    students.forEach(([h,p,l],i)=>{
      const [px,py]=display(h,p);
      alpha(clamp(1.65*(1-v.cover))*(i<3?1:v.others),()=>point(px,py,l===1?1:-1,12));
      if(i<3)alpha(v.sv,()=>circle(px,py,22,yellow,2.7));
    });
    alpha(v.levels,()=>{
      for(const [h,p,label,c] of [[1,6,'−1',pink],[2,7,'0',ink],[3,8,'+1',teal]]) {
        const [u,t]=display(h,p);
        g.fillStyle=dark;g.fillRect(u-24,t-20,48,40);
        text(label,u,t,32,c);
      }
    });
    alpha(clamp((v.query-.62)/.38),()=>cross(qx,qy,ink,11));
  }
  function compare(v) {
    for(const [x,offset] of [[390,.75],[1210,0]]) {
      const y=431,s=52,cut=9+2*offset;
      const X=u=>x+s*(u-5),Y=h=>y-s*(h-5);
      const start=Math.max(0,cut-10),end=Math.min(cut,10);
      for(let i=0;i<=10;i++){
        segment(X(0),Y(i),X(10),Y(i),i?'#333338':gray,i?1.5:2.5);
        segment(X(i),Y(0),X(i),Y(10),i?'#333338':gray,i?1.5:2.5);
      }
      for(const i of [0,4,6,10]){
        text(i,X(i),Y(0)+31,25,gray);
        text(i,X(0)-30,Y(i),25,gray);
      }
      text('h',X(10)+33,Y(0),32);text('p',X(0),Y(10)-30,32);
      segment(X(start),Y(end),X(end),Y(start),ink,3);
      students.forEach(([h,p,l])=>point(X(h),Y(p),l===1?1:-1,10));
      const px=X(studentQuery[0]),py=Y(studentQuery[1]);
      alpha(v.predict,()=>circle(px,py,17,offset?pink:teal,3));
      cross(px,py,ink,9);
    }
  }
  const half=2.65, x0=356, y0=435, r=278, scale=r/half;
  const flat = train.map(({x,y})=>({x:x0+x*scale,y:y0-y*scale}));
  let projected=[],azimuth=-.36,hot=-1;
  const angle = radians=>{azimuth=radians;};
  const highlight = i=>{hot=i;};
  function nearest(x,y){
    let best=18, found=-1;
    for(const points of [flat,projected])points.forEach((p,i)=>{
      const d=Math.hypot(x-p.x,y-p.y);
      if(d<best){found=i;best=d;}
    });
    return found;
  }
  const fields=new Map();
  function drawField(model,x,y,r) {
    if(!fields.has(model)) {
      const texture=document.createElement('canvas'),n=360;
      texture.width=texture.height=n;
      const ctx=texture.getContext('2d'),pixels=ctx.createImageData(n,n);
      const values=new Float64Array(n*n),edge=new Path2D();
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const k=j*n+i, z=model.score([2*half*((i+.5)/n-.5),2*half*(.5-(j+.5)/n)]);
        values[k]=z;
        const strength=Math.min(1,Math.abs(z))*0.23+0.057;
        const base=z>0?[128,191,255]:[245,188,96];
        for(let d=0;d<3;d++)pixels.data[k*4+d]=base[d];
        pixels.data[k*4+3]=Math.round(strength*255);
        if(!i||!j)continue;
        const a=values[k-n-1],b=values[k-n],c=values[k-1],pts=[];
        if(a*b<0)pts.push([i-.5+a/(a-b),j-.5]);
        if(b*z<0)pts.push([i+.5,j-.5+b/(b-z)]);
        if(c*z<0)pts.push([i-.5+c/(c-z),j+.5]);
        if(a*c<0)pts.push([i-.5,j-.5+a/(a-c)]);
        if(pts.length===2){edge.moveTo(...pts[0]);edge.lineTo(...pts[1]);}
      }
      ctx.putImageData(pixels,0,0);
      ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.stroke(edge);
      fields.set(model,texture);
    }
    g.drawImage(fields.get(model),x-r,y-r,2*r,2*r);
  }
  // Gorthi, Bumps and Boundaries, drawScatter. Radius is one Gaussian standard deviation.
  const supportSet=new Set(gaussian.sv.map(s=>s.i));
  function drawBumps() {
    g.save();
    g.beginPath();g.rect(x0-r,y0-r,2*r,2*r);g.clip();
    const radius=scale/Math.sqrt(2*gaussian.g);
    for(const {i,a,c} of gaussian.sv) {
      const {x,y}=flat[i],weight=a/gaussian.C;
      const tone=c>0?'#80bfff':'#f5bc60';
      alpha(.05+.12*weight,()=>circle(x,y,radius,tone));
      alpha(.25+.6*weight,()=>circle(x,y,radius,tone,1.75));
    }
    g.restore();
  }
  function drawRings(v) {
    const [a,b,c]=Rings.w, u=-a/(2*c), w=-b/(2*c);
    const radius=Math.sqrt(u*u+w*w-lifted.b/c);
    const chosen=23;
    const focus=flat[chosen];
    g.fillStyle='#15191e';g.fillRect(x0-r,y0-r,2*r,2*r);
    for(const [model,a,b,c] of [[linear,v.linear,v.lifted,v.field],[lifted,v.lifted,v.field,v.linear],[gaussian,v.field,v.linear,v.lifted]])
      alpha(clamp(a-b-c),()=>drawField(model,x0,y0,r));
    alpha(v.kernel,()=>{
      g.save();
      g.beginPath();g.rect(x0-r,y0-r,2*r,2*r);g.clip();
      const reach=scale/Math.sqrt(gaussian.g);
      const aura=g.createRadialGradient(focus.x,focus.y,0,focus.x,focus.y,reach*3);
      for(let i=0;i<=48;i++)aura.addColorStop(i/48,'rgba(245,188,96,'+.76*Math.exp(-((i/16)**2))+')');
      circle(focus.x,focus.y,reach*3,aura);
      for(const k of [.25,.5,.75])circle(focus.x,focus.y,reach*Math.sqrt(-Math.log(k)),'#ffda9ccc',2);
      g.restore();
    });
    alpha(v.bumps,drawBumps);
    g.lineWidth=1.7;g.strokeStyle='#424952';g.strokeRect(x0-r,y0-r,2*r,2*r);
    for(let n=-2;n<=2;n++){
      const px=x0+n*scale,py=y0-n*scale;
      const line=n?'#d3e3ff16':'#d3e3ff50';
      segment(px,y0-r,px,y0+r,line,n?1.2:1.8);
      segment(x0-r,py,x0+r,py,line,n?1.2:1.8);
      const t=n<0?'−'+(-n):n;
      text(t,px,y0+r+24,24,gray);text(t,x0-r-28,py,24,gray);
    }
    text('x',x0+r+26,y0,32,ink);
    text('y',x0,y0-r-23,32,ink);
    alpha(clamp(v.trace*2),()=>{
      g.strokeStyle=ink;g.lineWidth=4;
      g.beginPath();g.arc(x0+u*scale,y0-w*scale,radius*scale,0,-TAU*v.trace,true);g.stroke();
    });
    function mark({x,y},i){
      const outer=train[i].t>0;
      g.beginPath();
      if(outer)g.arc(x,y,9.3,0,TAU);else g.rect(x-8.6,y-8.6,17.2,17.2);
      g.fillStyle=outer?'#80bfff':'#f5bc60';g.fill();
      g.lineWidth=1.9;g.strokeStyle='#111317';g.stroke();
    }
    flat.forEach((p,i)=>{
      const fade=(i===chosen?0:v.kernel*.74)+(supportSet.has(i)?0:v.bumps*.78);
      alpha(1-fade,()=>mark(p,i));
    });
    alpha(v.kernel,()=>circle(focus.x,focus.y,17,ink,3));
    if(hot>=0&&v.twin){
      mark(flat[hot],hot);circle(flat[hot].x,flat[hot].y,17,ink,3);
      if(!v.trace) {
        const {x,y}=train[hot];
        const f=t=>t.toFixed(2).replace('-','−');
        text('('+f(x)+', '+f(y)+')',x0-96,807,33,ink);
        text('→',x0+39,807,36,gray);
        text('z ≈ '+f(x*x+y*y),x0+150,807,33,yellow);
      }
    }
    projected=[];
    alpha(clamp((v.twin-.39)/.21),()=>{
      const rise=clamp((v.rise-.48)/.52);
      projected=drawLift(g,Rings,{...v,rise,angle:azimuth,hot});
    });
  }
  const paint={cohort,pair:compare,ring:drawRings,plane:()=>{}};
  function draw(v,opacity=1) {
    g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,1600,900);
    g.lineCap='round';
    alpha(opacity,()=>paint[v.kind](v));
  }
  return {frame,between,draw,angle,highlight,nearest};
})();
