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
function sample(){
  // Equal-energy markers in a projected two-dimensional sample.
  let s='';const inside=[];
  for(let i=0;i<270;i++){
    let x=22+((i*173+i*i*13)%479), y=22+((i*131+i*i*3)%277);
    const sel=x>=158&&x<=358&&y>=70&&y<=260;
    if(sel)inside.push(i);
    s+=dot(x,y,sel?3.7:2.5,sel?cool:'#666d6a');
  }
  s+=`<rect x="158" y="70" width="200" height="190" stroke="${cool}" fill="none" stroke-width="2"/>`;
  s+=label(258,289,inside.length+' equal-energy tracers in the cell',18,'middle',ink);
  return svg(520,324,'Projected toy sample. Only tracers inside the marked cell are counted.',s);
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
function cube(r){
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
  s+=label(117,108,'Side length',18,'middle')+label(117,142,r.toFixed(2)+' ×',30,'middle',ink);
  s+=label(117,205,'Volume',18,'middle')+label(117,240,(r**3).toFixed(2)+' ×',30,'middle',warm);
  s+=label(254,285,'Relative to the initial patch',18,'middle');
  return svg(510,306,'A comoving cube grows with the scale factor. Dashed lines show its initial size.',s);
}
function thermometer(observed){
  const xx=v=>65+(v-4.85)*860;
  let s=label(34,35,'CMB temperature at the absorber',19,'start',ink);
  for(let j=49;j<=53;j++){let v=j/10;s+=line(xx(v),211,xx(v),220)+label(xx(v),248,v.toFixed(1),17,'middle');}
  s+=line(xx(4.86),211,xx(5.32),211)+label(490,248,'K',17);
  const pred=2.725*(1+.88582);
  s+=line(xx(pred),85,xx(pred),212,cool,2,'stroke-dasharray="5 5"')+dot(xx(pred),85,6,cool)+label(xx(pred),70,'5.14 K predicted',19,'middle',cool);
  if(observed){
    s+=line(xx(4.98),157,xx(5.18),157,warm,4)+line(xx(4.98),148,xx(4.98),166,warm,2)+line(xx(5.18),148,xx(5.18),166,warm,2)+dot(xx(5.08),157,7,warm)+label(xx(5.08),136,'5.08 ± 0.10 K inferred',18,'middle',warm);
  }
  return svg(530,275,'Temperature ruler showing the predicted temperature'+(observed?' and the 68% uncertainty interval from molecular absorption.':'.'),s);
}
