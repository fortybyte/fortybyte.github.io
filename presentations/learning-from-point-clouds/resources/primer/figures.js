// All coordinates are in meters. Generate the same chair for every demonstration.
const turquoise = '#79ddd2', gold = '#ffc377', blue = '#a7b9ff', pale = '#f2f1eb', gray = '#a3b0ac';
let seed = 1783;
function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; }
const cloud = [];
function box(origin, size, count, part) {
  const weights = [size[1]*size[2], size[0]*size[2], size[0]*size[1]];
  const sum = weights.reduce((a,b) => a+b);
  for (let i=0;i<count;i++) {
    let face = random()*sum;
    const axis = face < weights[0] ? 0 : face < weights[0]+weights[1] ? 1 : 2;
    const p = size.map((s,d) => origin[d]+s*(d===axis ? Math.round(random()) : random()));
    cloud.push({p,part});
  }
}
box([0,0,.39],[.48,.48,.045],1200,'Seat');
box([0,.445,.43],[.48,.035,.42],1050,'Back');
for(const x of [.015,.43]) for(const y of [.015,.43]) box([x,y,0],[.035,.035,.39],210,'Legs');
for(let i=cloud.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [cloud[i],cloud[j]]=[cloud[j],cloud[i]]; }
const anchor=cloud.reduce((best,q)=>dist(q.p,[.45,.04,.395]) < dist(best.p,[.45,.04,.395]) ? q : best);
function dist(a,b){ return Math.hypot(...a.map((v,i)=>v-b[i])); }
const featureRows=[['A',.2,.8],['B',.9,.1],['C',.4,.6]];
const palette={Seat:gold,Back:turquoise,Legs:blue};
const ctx=document.querySelector('canvas').getContext('2d');
let yaw=.68, shuffled=false;
function project([x,y,z]) {
  x-=.24; y-=.24;
  const u=x*Math.cos(yaw)+y*Math.sin(yaw), depth=-x*Math.sin(yaw)+y*Math.cos(yaw);
  return [320+u*434,382-z*386-depth*139,depth];
}
function line(x,y,X,Y,c,w=1) {ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function label(t,x,y,size=22,c=pale,align='left',weight=400){ctx.font=weight+' '+size+'px Fira, sans-serif';ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(t,x,y);}
function poly(ps,color){ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#152825';ctx.lineWidth=.6;ctx.stroke();}
function voxels(width){const cells=new Map(); for(const {p} of cloud){const v=p.map(n=>Math.floor(n/width));cells.set(v.join(','),v);}return [...cells.values()];}
function drawChair(mode,value) {
  const points=mode==='sample'?cloud.slice(0,value):cloud;
  if(mode==='voxel') {
    const s=value/100, cells=voxels(s);
    cells.sort((a,b)=>{const depth=v=>-v[0]*Math.sin(yaw)+v[1]*Math.cos(yaw)-v[2]*.36;return depth(b)-depth(a);});
    for(const v of cells){
      const at=(x,y,z)=>project(v.map((n,i)=>(n+[x,y,z][i])*s));
      const faces=[
        [[at(1,0,0),at(1,1,0),at(1,1,1),at(1,0,1)],'#427f7e'],
        [[at(0,0,0),at(1,0,0),at(1,0,1),at(0,0,1)],'#66b5ae'],
        [[at(0,0,1),at(1,0,1),at(1,1,1),at(0,1,1)],'#a3e4d9']];
      faces.forEach(([p,c])=>poly(p,c));
    }
    label(cells.length+' occupied cells',320,458,20,gray,'center');return;
  }
  const ordered=points.map(q=>({q,xy:project(q.p)})).sort((a,b)=>b.xy[2]-a.xy[2]);
  let k=0;
  for(const {q,xy} of ordered) {
    const near=dist(q.p,anchor.p)<=value/100;
    const col=mode==='parts'?palette[q.part]:mode==='neighbors'?(near?gold:'#557975'):q.p[2]>.435?'#9bebe0':turquoise;
    if(near) k++;
    dot(xy[0],xy[1],mode==='sample'&&value<240?3.3:mode==='neighbors'&&near?2.4:1.55,col);
  }
  if(mode==='neighbors'){const [x,y]=project(anchor.p);ctx.strokeStyle='#fff9e9';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.stroke();label(k+' points within '+value+' cm',320,458,20,gold,'center');}
  if(mode==='parts'){[['Back',turquoise],['Seat',gold],['Legs',blue]].forEach(([t,c],i)=>{dot(168+i*115,453,5,c);label(t,180+i*115,460,18,pale);});}
  if(mode==='cover') label('Synthetic chair    /    3,090 surface samples',320,458,17,gray,'center');
  if(mode==='sample')label(value.toLocaleString()+' of 3,090 samples',320,458,20,gray,'center');
  if(mode==='rows'){const [x,y]=project(cloud[0].p);ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.stroke();line(x+8,y,540,y,gold);label('A',548,y+7,20,gold);}
}
function matrix(showAnswer){
  const rows=shuffled?[featureRows[2],featureRows[0],featureRows[1]]:featureRows;
  ['Point','Channel 1','Channel 2'].forEach((t,i)=>label(t,99+i*195,96,21,gray,'center'));
  line(35,116,605,116,'#4c5755');
  rows.forEach(([name,a,b],r)=>{const y=174+62*r;label(name,99,y,31,pale,'center');label(a.toFixed(1),294,y,34,showAnswer&&a===.9?gold:pale,'center');label(b.toFixed(1),489,y,34,showAnswer&&b===.8?gold:pale,'center');});
  line(35,331,605,331,'#4c5755');
  label('Maximum',99,388,21,gray,'center');[0,1].forEach(i=>label(showAnswer?Math.max(...rows.map(r=>r[i+1])).toFixed(1):'?',294+i*195,390,40,gold,'center'));
}
function drawFigure(mode,value){
  ctx.clearRect(0,0,640,480);
  if(['cover','rows','sample','voxel','neighbors','parts'].includes(mode)) return drawChair(mode,value);
  if(mode==='poolBefore'||mode==='poolAfter')return matrix(mode==='poolAfter');
  if(mode==='grid'){
    label('Top view of layer 4     0.40 ≤ z < 0.50 m',320,27,19,turquoise,'center');
    const X=95,Y=357,S=98;
    ctx.fillStyle='#284e48';ctx.fillRect(X+S,Y-S,S,S);
    for(let i=0;i<5;i++){line(X+i*S,Y,X+i*S,Y-3*S,'#60716b');if(i<4)line(X,Y-i*S,X+4*S,Y-i*S,'#60716b');label((i*.1).toFixed(1),X+i*S,Y+27,16,gray,'center');}
    for(let i=0;i<4;i++)label((i*.1).toFixed(1),X-13,Y-i*S+5,16,gray,'right');
    [[.12,.07,'A'],[.19,.02,'B']].forEach(([x,y,t])=>{let u=X+x*S*10,v=Y-y*S*10;dot(u,v,5,gold);label(t,u+9,v-7,19,gold);});
    label('x (m)',X+4*S+14,Y+6,16,gray);label('y (m)',X-29,Y-3*S-17,16,gray);
    label('Both samples occupy cell (1, 0, 4)',320,444,23,turquoise,'center');return;
  }
  if(mode==='mlp'){
    const xs=[100,320,540],ys=[[130,228,326],[96,184,272,360],[174,282]];
    for(let i=0;i<2;i++)for(const y of ys[i])for(const yy of ys[i+1])line(xs[i],y,xs[i+1],yy,'#516461',1.4);
    ys.forEach((col,i)=>col.forEach((y,j)=>{dot(xs[i],y,24,i===0?'#234b46':i===1?'#24322f':'#654b2c');label(i===0?'xyz'[j]:i===1?'σ':'h'+(j+1),xs[i],y+8,22,i===2?gold:pale,'center');}));
    ['Coordinates','Hidden units','Features'].forEach((t,i)=>label(t,xs[i],422,20,gray,'center'));return;
  }
  if(mode==='residual'){
    label('Input',65,102,21,gray);label('[0.4, 0.7]',65,145,30,turquoise);
    line(142,169,142,315,turquoise,2);line(142,315,406,315,turquoise,2);
    line(215,136,321,136,'#909c97',2);label('MLP update',341,100,20,gray);label('[+0.1, −0.2]',341,145,30,gold);
    line(430,175,430,292,gold,2);dot(430,315,24,'#3b403a');label('+',430,324,30,pale,'center');
    line(430,340,430,368,'#909c97',2);label('[0.5, 0.5]',430,412,35,pale,'center');label('Identity path',181,300,20,turquoise);return;
  }
  if(mode==='stage'){
    const data=[['k neighbor features','one row per neighbor'],['Residual MLP','transform each row'],['Max over neighbors','one vector per anchor'],['Residual MLP','refine that vector']];
    data.forEach(([name,desc],i)=>{let y=76+94*i;dot(46,y,6,i===2?gold:turquoise);if(i<3)line(46,y+8,46,y+85,'#48605a',2);label(name,75,y+7,26,i===2?gold:pale);label(desc,76,y+38,20,gray);});return;
  }
  if(mode==='metric'){
    const groups=[['Correct leg predictions',8,turquoise],['Other points called legs',2,gold],['Missed leg points',1,blue]];
    groups.forEach(([t,n,c],i)=>{let y=82+i*99;label(t,42,y,22,pale);for(let j=0;j<n;j++)dot(55+j*35,y+32,9,c);label(String(n),515,y+32,29,c);});
    line(42,345,563,345,'#53605a');label('Leg IoU',43,410,25,pale);label('8 / 11 ≈ 0.73',550,410,38,turquoise,'right');return;
  }
  if(mode==='recap'){
    const rows=[['Voxel grid','Points in the same grid cell'],['PointNet','All points in the cloud'],['PointNet++','Points within a local radius'],['PointMLP','The k nearest neighbors']];
    rows.forEach(([t,d],i)=>{let y=74+i*99;label(t,37,y,27,i===3?gold:turquoise);label(d,37,y+32,22,pale);if(i<3)line(37,y+53,595,y+53,'#394744');});return;
  }
}
