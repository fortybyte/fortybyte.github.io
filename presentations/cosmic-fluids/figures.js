// Original illustrations and plots. All coordinates are computed locally.
const ink='#f4f1e9', cool='#8fd3cf', warm='#ffb06f', grid='#494b48';
function svg(w,h,alt,body){
  return '<svg role="img" aria-label="'+alt+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
}
function line(x1,y1,x2,y2,color=grid,width=1,extra=''){
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" ${extra}/>`;
}
function label(x,y,t,size=16,anchor='start',color='#babeb7'){
  return `<text class="axis" x="${x}" y="${y}" text-anchor="${anchor}" style="fill:${color};font-size:${size}px">${t}</text>`;
}
function dot(x,y,r,color){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;}
function spectrum(){
  const xx=v=>52+v*440/680, yy=v=>286-v*.55;
  let s=label(52,36,'CMB specific intensity (MJy/sr)',17);
  for(const v of [0,200,400])s+=line(52,yy(v),495,yy(v))+label(42,yy(v)+5,v,15,'end');
  for(const v of [0,200,400,600])s+=line(xx(v),286,xx(v),292)+label(xx(v),313,v,15,'middle');
  s+=label(495,340,'Frequency (GHz)',17,'end');
  for(const [wn,I] of firas)s+=dot(xx(wn*29.9792458),yy(I),3.6,cool);
  return svg(520,355,'COBE/FIRAS sky-average spectrum with a peak near 160 GHz.',s);
}
// One repeatable realization of a uniform field. Both samples have the same depth.
const tracers=(()=>{
  let seed=56;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  return Array.from({length:500},()=>[12+random()*496,24+random()*224]);
})();
// The sample windows, close-up and heated sample share this coordinate system.
const sampleCenters=[144,376], sampleY=135, fullSide=136;
const inWindow=([x,y],cx,side)=>Math.abs(x-cx)<side/2&&Math.abs(y-sampleY)<side/2;
const anchorId=tracers.findIndex(point=>inWindow(point,144,26));
const leftIds=tracers.map((point,id)=>inWindow(point,144,fullSide)?id:-1).filter(id=>id>=0);

// Choose well-separated representatives, including the ringed tracer. The paired
// velocity components are illustrative projected km/s at 300 K, with zero mean.
const vectorIds=[anchorId];
while(vectorIds.length<12){
  const candidates=leftIds.filter(id=>inWindow(tracers[id],144,110)&&!vectorIds.includes(id));
  const separation=id=>Math.min(...vectorIds.map(j=>Math.hypot(tracers[id][0]-tracers[j][0],tracers[id][1]-tracers[j][1])));
  vectorIds.push(candidates.reduce((best,id)=>separation(best)>separation(id)?best:id));
}
const thermalPairs=[[1.16,-.46],[.44,.72],[-.88,1.03],[.37,-1.19],[.70,.13],[-.43,-.61]];
function segment(v,start,end){return Math.min(1,Math.max(0,(v-start)/(end-start)));}
function smooth(t){return t*t*(3-2*t);}

function particlePlate(){
  const points=tracers.map(([x,y],id)=>`<circle data-particle="${id}" cx="${x}" cy="${y}"/>`);
  const inside=new Set(leftIds);
  const [ax,ay]=tracers[anchorId];
  const windows=sampleCenters.map((cx,i)=>`<g data-window="${i}"><rect fill="none" stroke="${cool}" stroke-width="2"/>${line(cx,0,cx,251,cool,1,'stroke-dasharray="2 5"')}${label(cx,278,'',21,'middle',ink)}</g>`).join('');
  const vectors=vectorIds.map((id,i)=>{
    const [vx,vy]=thermalPairs[Math.floor(i/2)], sign=i%2?-1:1;
    const [x,y]=tracers[id];
    return `<g data-velocity="${id}" transform="translate(${x} ${y})"><g class="velocity-length"><path d="M0 0L${vx*sign*10} ${vy*sign*10}" fill="none" stroke="${ink}" stroke-width="1.25" marker-end="url(#speed-tip)"/></g></g>`;
  }).join('');
  const gauges=label(301,59,'Temperature',16)+label(301,88,'',25,'start',cool)+label(301,128,'Absolute pressure',16)+label(301,157,'',24,'start',ink)+line(301,195,319.0,195,ink,2)+label(328,200,'1 km/s',15)+label(301,237,'1 mol He · 25 L',17,'start',ink);
  return svg(520,300,'Sampling windows and a magnified view of the left sample.',`<defs><marker id="speed-tip" viewBox="0 0 5 5" refX="4" refY="2.5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L5 2.5L0 5" fill="${ink}"/></marker></defs><g id="particle-camera"><g id="outside-cell">${points.filter((_,id)=>!inside.has(id)).join('')}</g><g id="inside-cell">${leftIds.map(id=>points[id]).join('')}</g><g id="velocity-vectors">${vectors}</g><circle data-anchor="sample" cx="${ax}" cy="${ay}" r="6.2" fill="none" stroke="${warm}" stroke-width="1.6"/>${windows}</g><g id="gas-readout">${gauges}</g>`);
}

function updateParticles(holder,phase){
  if(!holder.firstChild)holder.innerHTML=particlePlate();
  const side=26+110*Math.min(phase,1), counts=[0,0];
  if(holder.dataset.side!==String(side)){
    for(const node of holder.querySelectorAll('[data-particle]')){
      const point=tracers[Number(node.dataset.particle)];
      const i=sampleCenters.findIndex(cx=>inWindow(point,cx,side));
      if(i>=0)counts[i]++;
      node.setAttribute('fill',i>=0?cool:'#777c78');
      node.setAttribute('r',i>=0?2.65:1.9);
    }
    holder.querySelectorAll('[data-window]').forEach((g,i)=>{
      const rect=g.querySelector('rect');
      for(const [key,number] of Object.entries({x:sampleCenters[i]-side/2,y:sampleY-side/2,width:side,height:side}))rect.setAttribute(key,number);
      g.querySelector('line').setAttribute('y1',sampleY+side/2);
      g.querySelector('text').textContent=counts[i]+(counts[i]===1?' particle':' particles');
    });
    holder.dataset.side=side;
  }
  const camera=smooth(segment(phase,1.06,1.41)), scale=1+.8*camera;
  // Map the left box (76,67) to (25,23), at 1.8x. No particle is re-sampled.
  holder.querySelector('#particle-camera').setAttribute('transform',`translate(${(25-76*1.8)*camera} ${(23-67*1.8)*camera}) scale(${scale})`);
  const contextOpacity=1-camera;
  for(const node of holder.querySelectorAll('#outside-cell,[data-window="1"],[data-window="0"] line,[data-window="0"] text'))node.setAttribute('opacity',contextOpacity);
  const vectorOpacity=smooth(segment(phase,1.445,1.56));
  holder.querySelector('#velocity-vectors').setAttribute('opacity',vectorOpacity);
  const heating=segment(phase,2,3), speed=Math.sqrt(1+heating);
  if(holder.dataset.speed!==String(speed)){
    for(const node of holder.querySelectorAll('.velocity-length'))node.setAttribute('transform',`scale(${speed})`);
    holder.dataset.speed=speed;
  }
  const readout=holder.querySelector('#gas-readout');
  readout.setAttribute('opacity',smooth(segment(phase,1.82,2)));
  const labels=readout.querySelectorAll('text');
  const kelvin=300*(1+heating);
  labels[1].textContent=Math.round(kelvin)+' K';
  labels[3].textContent=Math.round(8.314462618*kelvin/.025/1000)+' kPa';
}
function crossings(){
  let s=line(255,15,255,225,'#c9c9bf',2,'stroke-dasharray="5 6"');
  s+=label(255,256,'Imaginary plane in the gas',19,'middle',ink);
  s+=arrow(161,76,150,0,cool)+dot(161,76,7,cool);
  s+=arrow(350,158,-150,0,warm)+dot(350,158,7,warm);
  s+=label(160,52,'Rightward momentum',17,'middle',cool);
  s+=label(350,192,'Leftward momentum',17,'middle',warm);
  return svg(510,280,'A right-moving particle crosses the plane toward the right. An equal left-moving particle crosses toward the left.',s);
}
// Keep OpenStax figure 2.9 in its native coordinates; the ring follows its printed arrows.
function collision(phase){
  const incoming=phase<=1;
  const [ax,ay,bx,by]=incoming?[257,343,175,212]:[175,212,253,179];
  const u=incoming?phase:phase-1;
  const x=ax+(bx-ax)*u, y=ay+(by-ay)*u;
  let body='<image href="wall-collision.jpg" x="0" y="0" width="311" height="501"/>';
  body+=`<circle data-anchor="atom" cx="${x}" cy="${y}" r="10.5" fill="#184b60" fill-opacity=".2" stroke="#153c52" stroke-width="3.8"/>`;
  return svg(311,501,'OpenStax elastic wall collision. The dark ring traces the incoming molecule, contact, and the outgoing molecule.',body);
}
function arrow(cx,cy,dx,dy,color){
  const len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,tx=cx+dx,ty=cy+dy;
  return line(cx,cy,tx,ty,color,3)+`<path d="M ${tx-11*ux-5*uy} ${ty-11*uy+5*ux} L ${tx} ${ty} L ${tx-11*ux+5*uy} ${ty-11*uy-5*ux}" fill="none" stroke="${color}" stroke-width="3"/>`;
}
function rays(beams=false){
  const cx=250,cy=157;
  let s='';
  if(beams){
    s+='<g fill="#8fd3cf" fill-opacity=".16" stroke="#8fd3cf" stroke-width="1.6"><path d="M332 123 l-18 22 v46 l18 -22 Z"/><path d="M133 95 h79 l-18 21 h-79 Z"/></g>';
    s+=label(168,79,'Parallel to beam',15,'middle',cool)+label(368,218,'Faces beam',15,'middle',cool);
  }
  const axes=[[135,0],[-48,76],[0,-105]];
  axes.forEach(([x,y],i)=>{
    if(!beams||i===0){for(const sign of [-1,1])s+=arrow(cx+sign*x*.12,cy+sign*y*.12,sign*x*.86,sign*y*.86,i===0&&beams?warm:cool);}
    else s+=line(cx-x,cy-y,cx+x,cy+y,grid,1.4,'stroke-dasharray="4 6"');
    s+=label(cx+x+(i===0?17:0),cy+y+(i===2?-12:20),['x','y','z'][i],18,'middle');
  });
  s+=dot(cx,cy,5,ink)+label(cx,301,beams?'Two equally intense photon beams':'Equal photon energy along three pairs of directions',17,'middle',ink);
  return svg(510,320,beams?'Two photon beams point in opposite x directions.':'Illustrative equal weights in the positive and negative x, y and z directions.',s);
}
function cube(r,mode='markers',phase=0){
  const dilution=mode==='dilution', blend=smooth(segment(phase,.05,.45));
  const wavelengthRatio=1+smooth(segment(phase,1.20,1.73));
  const proj=(x,y,z)=>[217+(x+.41*z)*91,249-(y+.32*z)*91];
  let s='';
  function frame(k,color,stroke,dash){
    let edges='';
    for(let d=0;d<3;d++)for(const a of [0,k])for(const b of [0,k]){
      let u=[0,0,0];u[(d+1)%3]=a;u[(d+2)%3]=b;let v=[...u];v[d]=k;
      edges+=line(...proj(...u),...proj(...v),color,stroke,dash);
    }return edges;
  }
  s+=frame(r,cool,2,'');
  if(r>1.01)s+=frame(1,'#a6a8a2',1.45,'stroke-dasharray="5 5"');
  // Fixed comoving coordinates. The origin and every point use one scale factor.
  const points=[[.24,.19,.23],[.65,.2,.57],[.22,.76,.42],[.57,.56,.18],[.74,.73,.67],[.08,.36,.76]];
  if(mode==='vacuum'||mode==='answer'||dilution){
    s+='<g opacity="'+(dilution?1-blend:1)+'">';
    for(const face of [[0,1,0],[0,0,1],[1,0,0]]){
      const d=face.indexOf(1), a=(d+1)%3,b=(d+2)%3;
      for(const k of [a,b]){
        const u=face.map(v=>v*r);u[k]=r/2;const v=[...u];v[k===a?b:a]=r;
        s+=line(...proj(...u),...proj(...v),cool,1.3);
      }
    }
    s+='</g>';
  }
  points.forEach(([x,y,z],i)=>{
    const [cx,cy]=proj(r*x,r*y,r*z);
    s+=`<circle data-tracer="${i}" cx="${cx}" cy="${cy}" r="${i===3?4.5:3.2}" fill="${i===3?warm:ink}"/>`;
  });
  if(dilution&&phase>0){
    // One crest-to-crest interval on the same physical length scale as the cube edge.
    const length=91*wavelengthRatio;
    const left=217, right=left+length, crestY=231;
    const wave=Array.from({length:81},(_,j)=>{
      const u=j/80;
      return (j?'L':'M')+(left+length*u).toFixed(2)+' '+(crestY+13*(1-Math.cos(2*Math.PI*u))).toFixed(2);
    }).join(' ');
    s+=`<g opacity="${blend}" data-wavelength="${wavelengthRatio}"><path d="${wave}" fill="none" stroke="${warm}" stroke-width="2.5"/>`;
    s+=`<path data-crest-span d="M${left} 222v-7H${right}v7" fill="none" stroke="${warm}" stroke-width="2.2"/>`;
    s+=`<circle data-crest="first" cx="${left}" cy="${crestY}" r="5.6" fill="#111" stroke="${warm}" stroke-width="2.8"/>`;
    s+=`<path data-crest="next" d="M${right} ${crestY-6.5}l6.5 6.5-6.5 6.5-6.5-6.5Z" fill="${warm}" stroke="#111" stroke-width="1.4"/>`;
    s+='</g>';
  }
  s+='<g data-anchor="corner">'+dot(...proj(0,0,0),5,warm)+'</g>';
  s+=label(217,273,'O',16,'middle',warm);
  s+='<g opacity="'+(dilution?1-blend:1)+'">'+label(107,43,'Comoving markers',16,'middle')+label(107,68,'6',21,'middle',ink)+'</g>';
  if(dilution&&phase>0)s+='<g opacity="'+blend+'">'+label(107,43,'Wavelength',16,'middle')+label(107,68,wavelengthRatio.toFixed(2)+' ×',21,'middle',warm)+'</g>';
  s+=label(117,108,'Side length',18,'middle')+label(117,142,r.toFixed(2)+' ×',30,'middle',ink);
  s+=label(117,205,'Volume',18,'middle')+label(117,240,(r**3).toFixed(2)+' ×',30,'middle',warm);
  const footer=label(336,295,(mode==='answer'||dilution)?'Vacuum energy   8 ×':mode==='vacuum'?'Vacuum energy   ?':'Lengths measured from O',17,'middle',(mode==='answer'||dilution)?warm:ink);
  s+='<g opacity="'+(dilution?1-blend:1)+'">'+footer+'</g>';
  if(dilution&&phase>0)s+='<g opacity="'+blend+'">'+label(337,295,'One photon wavelength',17,'middle',warm)+'</g>';
  return svg(510,306,'A comoving cube grows with the scale factor. The orange origin is fixed and six comoving markers follow the patch. Dashed lines show its initial size.',s);
}
function thermometer(observed){
  const xx=v=>65+(v-4.85)*860;
  let s=label(34,35,'CMB temperature at the absorber',19,'start',ink);
  for(let j=49;j<=53;j++){let v=j/10;s+=line(xx(v),211,xx(v),220)+label(xx(v),248,v.toFixed(1),17,'middle');}
  s+=line(xx(4.86),211,xx(5.32),211)+label(490,248,'K',17);
  const pred=2.725*(1+.88582);
  s+=line(xx(pred),85,xx(pred),212,cool,2,'stroke-dasharray="5 5"')+dot(xx(pred),85,6,cool)+label(xx(pred),70,'5.14 K predicted',19,'middle',cool);
  if(observed){
    s+=label(xx(5.08),186,'PKS 1830−211 · 68% interval',16,'middle',warm);
    s+=line(xx(4.98),157,xx(5.18),157,warm,4)+line(xx(4.98),148,xx(4.98),166,warm,2)+line(xx(5.18),148,xx(5.18),166,warm,2)+dot(xx(5.08),157,7,warm)+label(xx(5.08),136,'5.08 ± 0.10 K inferred',18,'middle',warm);
  }
  return svg(530,275,'Temperature ruler showing the predicted temperature'+(observed?' and the 68% uncertainty interval from molecular absorption.':'.'),s);
}
