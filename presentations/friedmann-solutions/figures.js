// Computed illustrations. All model curves use the functions in models.js.
const ink='#f4f0e8', gold='#e9b679', teal='#79c8bc', grid='#39413e';
function svg(w,h,label,inside){return '<svg class="plate" role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'">'+inside+'</svg>'}
function line(x,y,X,Y,stroke=grid,width=1,extra=''){return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extra+'/>'}
function txt(x,y,s,cls='',anchor='start'){return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+s+'</text>'}
function dot(x,y,r,color){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'}
function galaxy(x,y,name){
  let rings='';
  for(const r of [7,13,21]) rings+='<ellipse rx="'+r+'" ry="'+r*.35+'" stroke="'+teal+'" stroke-opacity="'+(1-r/32)+'" fill="none"/>';
  return '<g transform="translate('+x+' '+y+') rotate(-27)">'+rings+dot(0,0,3,ink)+'</g>'+txt(x,y-28,name,'bright','middle');
}
function ruler(a,limit=1,showToday=false) {
  const start=46, span=425, end=start+span*a/limit;
  let s=line(start,99,start+span,99);
  for(let k=0;k<=10;k++) s+=line(start+span*k/10,95,start+span*k/10,k%5?103:110);
  s+=txt(start,131,'0','','middle')+txt(start+span/2,131,showToday?'10 Mpc today':(5*limit)+'',showToday?'bright':'','middle')+txt(start+span,131,(10*limit)+' Mpc','','middle');
  if(showToday){
    const today=start+span/limit;
    s+=line(today,55,today,109,ink,1.6,'class="ruler-today" stroke-dasharray="5 5"');
  }
  s+=line(start,74,end,74,teal,2)+line(end,70,end,108,teal,1,'stroke-dasharray="3 4"')+galaxy(start,74,end-start<40?'A, B':'A')+galaxy(end,74,end-start<40?'':'B');
  return s;
}
function gauge(a,tau,limit=1,showToday=false) {
  const value=Math.abs(tau)<.00001?'Today':(tau<0?'−':'+')+(Math.abs(tau)*hubbleGyr).toFixed(2)+' Gyr';
  return svg(526,245,'Galaxies A and B, distance '+(10*a).toFixed(1)+' megaparsecs. Clock '+value,
    ruler(a,limit,showToday)+line(25,157,495,157)+txt(35,190,'Separation','tiny')+txt(35,225,(10*a).toFixed(1)+' Mpc','metric')+txt(302,190,'Time from today','tiny')+txt(302,225,value,'metric'));
}
function cell(a,partition=false,sweep=null){
  const x=62,y=246,unit=84,e=unit*a;
  const point=(i,j,k)=>[x+e*(i+.42*k), y-e*(j+.32*k)];
  const edge=(p,q,color=teal,weight=1.7,extra='')=>line(...p,...q,color,weight,extra);
  let s='';
  // Initial cube stays registered to A, the front lower-left corner.
  if(a>1.015) {
    const ghost=(i,j,k)=>[x+unit*(i+.42*k),y-unit*(j+.32*k)];
    for(const i of [0,1])for(const j of [0,1])
      s+=edge(ghost(0,i,j),ghost(1,i,j),'#69736c',1,'stroke-dasharray="3 4"')+
         edge(ghost(i,0,j),ghost(i,1,j),'#69736c',1,'stroke-dasharray="3 4"')+
         edge(ghost(i,j,0),ghost(i,j,1),'#69736c',1,'stroke-dasharray="3 4"');
  }
  const farFace=[[1,0,0],[1,1,0],[1,1,1],[1,0,1]].map(q=>point(...q).join(',')).join(' ');
  s+='<polygon points="'+farFace+'" fill="'+gold+'" fill-opacity=".13"/>';
  for(const i of [0,1])for(const j of [0,1]){
    s+=edge(point(0,i,j),point(1,i,j))+
       edge(point(i,0,j),point(i,1,j),i?gold:teal)+
       edge(point(i,j,0),point(i,j,1),i?gold:teal);
  }
  if(partition&&a>=2){
    // Keep the 20 Mpc partition fixed when the faces move past it.
    const fixed=(i,j,k)=>[x+2*unit*(i+.42*k),y-2*unit*(j+.32*k)];
    for(const z of [0,1])s+=edge(fixed(.5,0,z),fixed(.5,1,z),'#82998e',1)+edge(fixed(0,.5,z),fixed(1,.5,z),'#82998e',1);
    for(const i of [0,1])s+=edge(fixed(i,0,.5),fixed(i,1,.5),'#82998e',1)+edge(fixed(0,i,.5),fixed(1,i,.5),'#82998e',1)+edge(fixed(i,.5,0),fixed(i,.5,1),'#82998e',1)+edge(fixed(.5,i,0),fixed(.5,i,1),'#82998e',1);
    if(sweep){
      // Show the three first-order prisms. Their areas are evaluated at L=20.
      // Edge and corner terms belong to the exact finite change in the volume.
      const extension=Math.max(0,(a-2)/2);
      const surface=(corners,shade,opacity)=>'<polygon points="'+corners.map(c=>fixed(...c).join(',')).join(' ')+'" fill="'+shade+'" fill-opacity="'+opacity+'" stroke="'+shade+'" stroke-width=".8"/>';
      function sweptFace(axis,color){
        const corners=[[0,0],[1,0],[1,1],[0,1]].map(pair=>{
          const q=pair.slice();q.splice(axis,0,1);return q;
        });
        const outer=corners.map(q=>q.map((v,k)=>v+(k===axis?extension:0)));
        let slab=surface(corners,color,.05)+surface(outer,color,.18);
        for(let i=0;i<4;i++){const j=(i+1)%4;slab+=surface([corners[i],corners[j],outer[j],outer[i]],color,.62)}
        return '<g data-slab-axis="'+axis+'">'+slab+'</g>';
      }
      if(sweep==='three'){
        s+=sweptFace(2,'#acadd7')+sweptFace(1,teal);
        s+=edge(fixed(0,1,1),fixed(1,1,1),'#252731',1.6,'class="slab-seam"');
      }
      s+=sweptFace(0,gold);
      // Normal to B's face, in the same +x direction as its displacement.
      const [fx,fy]=fixed(1+extension,.52,.34);
      s+='<g class="face-force">'+line(fx,fy,fx+65,fy,ink,2.2)+
        '<path d="M'+(fx+58)+' '+(fy-4)+' l7 4 -7 4" fill="none" stroke="'+ink+'" stroke-width="2.2"/>'+
        txt(fx+48,fy-11,'gas force','force-caption','middle')+'</g>';
    }
  }
  s+=edge(point(0,0,0),point(1,0,0),gold,3)+galaxy(x,y,'')+galaxy(x+e,y,'');
  s+=txt(x,y+28,'A','','middle')+txt(x+e,y+28,'B','','middle')+txt(x+e/2,y+55,(10*a).toFixed(Number.isInteger(10*a)?0:1)+' Mpc','bright','middle');
  return svg(345,310,'Comoving cube. A stays fixed, B marks the moving face. Edge '+(10*a).toFixed(1)+' megaparsecs.',s);
}
function graph(keys,opts={}){
  const xmin=opts.xmin??-1.12,xmax=opts.xmax??.85,ymax=opts.ymax??2.1;
  const X=t=>55+(t-xmin)/(xmax-xmin)*432,Y=a=>252-208*a/ymax;
  let s=txt(55,24,opts.showToday?'Separation / today’s 10 Mpc':'Separation / today’s separation','bright');
  for(const a of [0,.5,1,1.5,2])if(a<=ymax)s+=line(X(xmin),Y(a),X(xmax),Y(a))+txt(44,Y(a)+5,a,'tiny','end');
  const ticks=opts.ticks||[-1,-.5,0,.5];
  for(const t of ticks)if(t>=xmin&&t<=xmax)s+=line(X(t),46,X(t),252,grid,1,'stroke-dasharray="3 5"')+txt(X(t),275,t===0?'today':String(t).replace('-','−'),'tiny','middle');
  s+=txt(270,306,'Time from today  ·  Hubble times','','middle');
  function trace(points,color,dashes=''){
    const d=points.map(([t,a],i)=>(i?'L':'M')+X(t).toFixed(2)+' '+Y(a).toFixed(2)).join(' ');
    return '<path clip-path="url(#plotClip)" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="3" '+dashes+'/>';
  }
  s+='<defs><clipPath id="plotClip"><rect x="54" y="42" width="434" height="212"/></clipPath></defs>';
  if(opts.showToday)s+=line(X(xmin),Y(1),X(xmax),Y(1),ink,1.5,'class="plot-today" stroke-dasharray="5 5"');
  if(opts.tangent)s+=trace([[-.25,.75],[.25,1.25]],'#b5b7b0','stroke-dasharray="6 5"');
  for(const id of keys){
    const pts=[];
    if(id==='closed'||id==='open'){
      let max=id==='closed'?2*Math.PI:3.3;
      if(opts.end!==undefined)max=opts.end;
      for(let j=0;j<=300;j++){const p=curved(id,max*j/300);pts.push([p.tau,p.a])}
    }else{
      for(let j=0;j<=320;j++){const a=ymax*(j/320)**1.25;if(!a&&id==='vacuum')continue;pts.push([model[id].tau(a),a])}
    }
    s+=trace(pts,model[id]?.color||teal);
  }
  s+=dot(X(0),Y(1),5.2,ink);
  if(opts.mark){const {tau,a}=opts.mark;s+=line(X(tau),Y(a),X(tau),252,gold,1.3,'stroke-dasharray="4 4"')+dot(X(tau),Y(a),5.2,gold)}
  return svg(520,318,'Scale factor against cosmic time relative to today',s)+(keys.length>1?'<div class="graph-key">'+keys.map(k=>'<span style="--trace:'+model[k].color+'">'+model[k].name+'</span>').join('')+'</div>':'');
}
function budget(reveal){
  const {r,m,v}=fractions, left=48, top=55, width=422, height=170;
  const vals=Array.from({length:221},(_,i)=>{const a=10**(-5+6*i/220),R=r/a**4,M=m/a**3,V=v,total=R+M+V;return [left+width*i/220,R/total,(R+M)/total]});
  let s=txt(left,26,'Share of the squared expansion rate','bright');
  for(const [idx,color] of [[2,model.vacuum.color],[1,model.matter.color],[0,model.radiation.color]]){
    const upper=vals.map(p=>p[0]+','+(top+height*(1-(idx===2?1:p[idx+1])))).join(' ');
    s+='<polygon points="'+left+','+(top+height)+' '+upper+' '+(left+width)+','+(top+height)+'" fill="'+color+'"/>';
  }
  for(let i=0;i<7;i++){const x=left+i*width/6;s+=line(x,top+height,x,top+height+6)+txt(x,top+height+27,['10⁻⁵','10⁻⁴','10⁻³','10⁻²','0.1','1','10'][i],'tiny','middle')}
  s+=txt(250,289,'Scale factor  ·  today = 1','','middle')+txt(39,top+5,'1','tiny','end')+txt(39,top+height,'0','tiny','end');
  if(reveal)for(const a of [r/m,(m/v)**(1/3)]){const x=left+width*(Math.log10(a)+5)/6;s+=line(x,top,x,top+height,ink,2,'stroke-dasharray="4 4"')}
  return svg(520,304,'Radiation dominates at small scale factors, matter in the middle, vacuum late',s)+'<div class="graph-key">'+['radiation','matter','vacuum'].map(k=>'<span style="--trace:'+model[k].color+'">'+model[k].name+'</span>').join('')+'</div>';
}
