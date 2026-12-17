(() => {
'use strict';
const {slides} = DESI_CONTENT, D = DESI, [A,B,C] = 'ABC'.split('').map(k=>D.results[k]);
const stage = document.getElementById('stage'), deck = document.getElementById('deck');
const NS='http://www.w3.org/2000/svg', css={
  teal:'#86d8ca', gold:'#ffd54a', pink:'#e6a5c6', red:'#f98e87', ink:'#f2f0e9',
  dim:'#b9beb6', line:'#4a4d46', subtle:'#888e83', dark:'#151716'
};
const fmt=(x,n=2)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:false});
const sign=(x,n=2)=>(x<0?'−':'+')+fmt(Math.abs(x),n);
const bound=(x,min,max)=>Math.min(max,Math.max(min,x));
const mix=(a,b,p)=>a+(b-a)*p, reduce=matchMedia('(prefers-reduced-motion:reduce)');
const beatTitle=(group,step)=>slides.find(b=>b.group===group&&b.step===step)?.title;
const pathKey=(b)=>b.group+'-'+b.step;
let scene, svg, open, pos=0, seq=0, paused=false, anim, clipCount=0, slideToken=0;
function ns(tag, attrs={}, parent=svg) {
  const e=document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) if(v!==undefined) e.setAttribute(k,v);
  if(parent) parent.append(e); return e;
}
function htm(tag, cls, copy, parent=scene) {
  const e=document.createElement(tag); if(cls)e.className=cls;
  if(copy!==undefined)e.textContent=copy; parent.append(e); return e;
}
const ln=(x,y,x2,y2,stroke=css.line,w=1,dash='', parent=svg)=>ns('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash,class:'science-path'},parent);
const rect=(x,y,w,h,fill=css.dark, attrs={}, p=svg)=>ns('rect',{x,y,width:w,height:h,fill,...attrs},p);
const dot=(x,y,r,fill=css.teal, attrs={}, p=svg)=>ns('circle',{cx:x,cy:y,r,fill,...attrs},p);
function tx(s,x,y,attrs={},p=svg) {
  const {anchor='start',color=css.ink,cls='chart-label',...rest}=attrs;
  const a=ns('text',{x,y,'text-anchor':anchor,class:cls,fill:color,style:'fill:'+color,...rest},p);a.textContent=s;return a;
}
function heading(txt){return htm('h1','heading',txt)}
function sub(s,x,y,w=1100,klass='callout'){
  const p=htm('p',klass,s);Object.assign(p.style,{left:x+'px',top:y+'px',width:w+'px'});return p;
}
function math(latex,x,y,s=33) {
  const p=htm('div','equation'); Object.assign(p.style,{left:x+'px',top:y+'px',fontSize:s+'px'});
  katex.render(latex,p,{throwOnError:true,strict:'ignore',output:'htmlAndMathml'});return p;
}
function entries(a, color=css.teal, x=75, y=166, gap=42) {
  return a.map((s,i)=>tx(s,x,y+i*gap,{color}));
}
function mkScene(b) {
  scene=document.createElement('section');scene.className='scene';scene.dataset.figure=pathKey(b);
  scene.setAttribute('aria-label',b.title);
  svg=ns('svg',{viewBox:'0 0 1280 720',role:'img','aria-label':b.title},scene);
  clipCount=0;return scene;
}
function svgLine(coords,stroke,width=2.5,p=svg, extra={}) {
  let d='',active=false;
  for(const [x,y] of coords){
    if(!Number.isFinite(x)||!Number.isFinite(y)){active=false;continue;}
    d+=(active?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);active=true;
  }
  return ns('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',class:'science-path',...extra},p);
}
function space(p,xr,yr,{xt=[],yt=[],xlabel='',ylabel='',panel=true}={}) {
  const x=v=>p.x+p.w*(v-xr[0])/(xr[1]-xr[0]);
  const y=v=>p.y+p.h*(yr[1]-v)/(yr[1]-yr[0]);
  if(panel)rect(p.x,p.y,p.w,p.h,'#171917',{class:'plot-ground'});
  const id='cut-'+slideToken+'-'+(++clipCount);
  const clip=ns('clipPath',{id});rect(p.x,p.y,p.w,p.h,'white',{},clip);
  for(const t of yt){
    const [v,lab]=Array.isArray(t)?t:[t,String(t)];
    ln(p.x,y(v),p.x+p.w,y(v),v===0?'#62665f':css.line,v===0?1.5:1);
    if(lab!=='')tx(lab,p.x-11,y(v)+7,{cls:'chart-tick',color:css.dim,anchor:'end'});
  }
  for(const t of xt){
    const [v,lab]=Array.isArray(t)?t:[t,String(t)];
    ln(x(v),p.y+p.h,x(v),p.y+p.h+6,css.line,1.4);
    if(lab!=='')tx(lab,x(v),p.y+p.h+30,{cls:'chart-tick',color:css.dim,anchor:'middle'});
  }
  ln(p.x,p.y+p.h,p.x+p.w,p.y+p.h,'#62665f',1.4);
  if(xlabel)tx(xlabel,p.x+p.w/2,p.y+p.h+65,{cls:'chart-caption',anchor:'middle'});
  if(ylabel)tx(ylabel,p.x,p.y-16,{cls:'chart-caption'});
  return {x,y,p,xr,yr,g:ns('g',{'clip-path':'url(#'+id+')'})};
}
function curve(g,points,col=css.teal,width=2.8,dash='',opacity=1) {
  return svgLine(points.map(([x,y])=>[g.x(x),y===null?null:g.y(y)]),col,width,g.g,{'stroke-dasharray':dash,opacity});
}
function tracked(g,s,w=1.7,pr=false) {
  curve(g,s.x.map((x,i)=>[x,s.f[i]]),css.teal,w);
  for (let i=0;i<s.x.length;i++) {
    const {x}=s;
    if(s.w[i]>0) {
      const u=g.x(x[i]),v=g.y(s.f[i]),q=s.sigma[i];
      if(pr&&q){const y0=g.y(s.f[i]-q),y1=g.y(s.f[i]+q);ln(u,y0,u,y1,'#58948b',1.3,'',g.g);}
      dot(u,v,2.9,css.teal,{},g.g);
    } else rect(g.x(x[i]) - 5,g.p.y,10,g.p.h,css.red,{opacity:.19},g.g);
  }
}
function xlabel(id,n=0){return 'Observed wavelength (Å, vacuum)'}
function legend(label,x,y,col=css.teal,dash='') {
  ln(x,y-7,x+28,y-7,col,2.7,dash);tx(label,x+39,y,{color:css.dim,cls:'chart-caption'});
}
function mark(g,x,lab,col=css.gold,top=32, dash='6 7'){
  ln(g.x(x),g.p.y+top,g.x(x),g.p.y+g.p.h,col,1.45,dash,g.g);
  if(lab)tx(lab,g.x(x),g.p.y+top-9,{anchor:'middle',cls:'chart-tick',color:col});
}
function scalarPlot(p,xr,xt,rows,xlabelText){
  const g=space(p,xr,[0,rows.length],{xt,xlabel:xlabelText});
  for(let i=0;i<rows.length;i++){
    const {name,a,se,col}=rows[i], y=g.y(rows.length-i-.5);
    ln(g.x(a-se),y,g.x(a+se),y,col,3,'',g.g);
    for(const t of [-1,1])ln(g.x(a+t*se),y-7,g.x(a+t*se),y+7,col,2,'',g.g);
    dot(g.x(a),y,6,col,{},g.g);
    tx(name,p.x-14,y+8,{anchor:'end',cls:'chart-caption',color:col});
  }
  if(xr[0]<0 && xr[1]>0) ln(g.x(0),p.y,g.x(0),p.y+p.h,css.line,1.3,'4 6');
  return g;
}
function fluxUnit(x,y){return tx('Flux density  [10⁻¹⁷ erg s⁻¹ cm⁻² Å⁻¹]',x,y,{cls:'chart-caption',color:css.dim})}
function close(p,target,opts={}) {
  const t=target.local.Lya.trace,z=target.anchor;
  const g=space(p,[z-14,z+14],opts.range||[-.35,4.7],{xt:opts.xt||[z-10,z,z+10],yt:opts.yt||[0,1,2,3,4],xlabel:opts.xl===false?'':xlabel(),ylabel:''});
  tracked(g,t,opts.th||2.5,opts.err);
  return g;
}
function selectionTrace(g,t,field,col,dash='',op=1){const q=t.trace;return curve(g,q.x.map((w,i)=>[w,q[field][i]]),col,2.4,dash,op)}
function coverNode() {
  const root=mkScene(slides[0]);
  const graph=ns('g');
  const strip=ns('g');
  const dataTrace=ns('path',{class:'science-path',fill:'none','stroke-linejoin':'round','stroke-linecap':'round',id:'observed-opening-curve'});
  const focus=dot(0,0,6,css.gold,{id:'opening-tracked-mark',opacity:0});
  const introTitle=htm('h1',null,'Which set of lines',root);
  htm('br',null,undefined,introTitle);introTitle.append(document.createTextNode(' is lying to you?'));
  Object.assign(introTitle.style,{position:'absolute',left:'71px',top:'65px',fontSize:'81px',lineHeight:'0.98',letterSpacing:'-.047em',fontWeight:600});
  const introQuestion=htm('h1','heading','One emission peak');
  const q1=sub('Is it one line or a pair the camera blended?',75,598,1100);q1.style.opacity='0';
  const q2=sub('The blue side rises more steeply. The red side has a longer wing.',75,598,1100);q2.style.opacity='0';
  const de=ns('defs'),cp=ns('clipPath',{id:'open-clip'},de),area=rect(0,0,0,0,'white',{},cp);
  dataTrace.setAttribute('clip-path','url(#open-clip)');
  const rg=ns('g',{},graph);
  return {root,graph:rg,strip,area,dataTrace,focus,introTitle,introQuestion,q1,q2,level:0};
}
function drawOpening(k) {
  open.level=k;
  const w=bound(k,0,1), after=bound(k-1,0,1);
  const P={x:mix(74,137,w), y:mix(333,188,w), w:mix(1132,1066,w), h:mix(280,290,w)};
  const a=mix(3800,4955,w), b=mix(5480,4983,w), y0=mix(-.43,-.37,w), y1=mix(2.98,2.86,w);
  const px=v=>P.x+(v-a)/(b-a)*P.w,py=v=>P.y+(y1-v)/(y1-y0)*P.h;
  const el=open.area;for(const [key,v] of Object.entries({x:P.x,y:P.y,width:P.w,height:P.h}))el.setAttribute(key,v);
  open.graph.replaceChildren();open.strip.replaceChildren();
  const bg=rect(P.x,P.y,P.w,P.h,css.dark,{},open.graph);
  const pp=bg.parentNode;
  const axisOp=bound((w-.24)*2.1,0,1);
  const foot=ln(P.x,P.y+P.h,P.x+P.w,P.y+P.h,css.line,1.2,'',pp);
  foot.setAttribute('opacity',axisOp);
  for (const i of [0,1,2]) {
    const line=ln(P.x,py(i),P.x+P.w,py(i),'#343831',1,'',pp);
    line.setAttribute('opacity',.45+axisOp*.55);
    tx(String(i),P.x-11,py(i)+6,{cls:'chart-tick',color:css.dim,anchor:'end',opacity:axisOp},pp);
  }
  for(const i of [4958,4964,4969,4976,4982])if(i>=a&&i<=b){
    tx(String(i),px(i),P.y+P.h+27,{cls:'chart-tick',color:css.dim,anchor:'middle',opacity:axisOp},pp);
  }
  tx('Observed wavelength (Å, vacuum)',P.x+P.w/2,P.y+P.h+62,{cls:'chart-caption',color:css.dim,anchor:'middle',opacity:axisOp},pp);
  tx('Flux density  [10⁻¹⁷ erg s⁻¹ cm⁻² Å⁻¹]',P.x,P.y-18,{cls:'chart-caption',color:css.dim,opacity:axisOp},pp);
  const bracketOpacity=1-bound(w*1.9,0,1);
  if(bracketOpacity>0){
    const x0=px(4955),x1=px(4983),xmid=px(4968.8),by=P.y+18;
    svgLine([[x0,by+10],[x0,by],[x1,by],[x1,by+10]],css.gold,1.6,pp,{opacity:bracketOpacity,id:'opening-wavelength-bracket'});
    tx('4969 Å',xmid,by-8,{anchor:'middle',cls:'chart-caption',color:css.gold,opacity:bracketOpacity},pp);
  }
  const raw=A.native.filter(([x])=>x>=a-2&&x<=b+2);
  const items=raw.map(([x,y])=>[px(x),y===null?null:py(y)]);
  let d='', read=false;for (const [x,y] of items) {if(!Number.isFinite(y)){read=false;continue;}d+=(read?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);read=true;}
  open.dataTrace.setAttribute('d',d);open.dataTrace.setAttribute('stroke',css.teal);
  open.dataTrace.setAttribute('stroke-width',mix(1.25,3.4,w));
  const h=raw.find(([x])=>Math.abs(x-4968.8)<.01);
  if(h){open.focus.setAttribute('cx',px(h[0]));open.focus.setAttribute('cy',py(h[1]));}
  open.focus.setAttribute('opacity',after);
  open.root.dataset.anchorX=px(4968.8).toFixed(3);
  open.root.dataset.anchorY=py(2.4780452).toFixed(3);
  open.root.dataset.camera=k.toFixed(4);
  open.root.dataset.wavelo=a.toFixed(3);open.root.dataset.wavehi=b.toFixed(3);
  open.root.setAttribute('aria-label',slides[Math.round(k)].title);
  if(w<.96){
    const over=bound(1-w*1.26,0,1), by=P.y+P.h+8;
    for(let i=0;i<A.native.length;i+=4){
      const [l]=A.native[i];
      if(l<3800||l>5480)continue;
      const f=Math.max(0,...A.native.slice(i,i+4).map(r=>r[1]??0));
      const xp=74+(l-3800)/1680*1132;
      rect(xp,by,3,17,css.teal,{opacity:over*Math.min(.90,.1+f*.44)},open.strip);
    }
    tx('DESI B arm',75,by+40,{cls:'chart-tick',color:css.dim,opacity:over},open.strip);
  }
  open.introTitle.style.opacity=bound(1-w*2.7,0,1);
  open.introQuestion.style.opacity=bound((w-.48)*2.1,0,1);
  open.introTitle.inert=w>.45;
  open.introQuestion.inert=w<.45;
  open.q1.inert=!(w>.8&&after<.5);
  open.q2.inert=after<.5;
  open.q1.style.opacity=bound((w-.61)*3,0,1)*(1-bound(after*2.5,0,1));
  open.q2.style.opacity=bound((after-.40)*2.0,0,1);
}
const averageOII=(D.lines.OIIb+D.lines.OIIr)/2;
const RELAB={OII:'[O II] doublet',Lya:'Lyα',Hb:'Hβ',OIIIb:'[O III] 5008',Ha:'Hα'};
function ruler(k) {
  heading(beatTitle('ruler',k));
  const L=136,W=1060, m=4968.8, x=v=>L+(v-1000)/6100*W;
  const oo=averageOII, ly=D.lines.Lya;
  const fl=x(m), ys=[235,464];
  const lo=m/oo-1, hi=m/ly-1;
  for(const [i,y] of ys.entries()){
    ln(L,y,L+W,y,css.line,2);
    tx(i?'Observed spectrum':'Laboratory rest wavelengths',L,y-45,{color:css.dim,cls:'chart-caption'});
    for(const j of [1000,2000,3000,4000,5000,6000,7000]) {
      ln(x(j),y,x(j),y+9,css.line,2);
      tx(j+' Å',x(j),y+36,{cls:'chart-tick',color:css.dim,anchor:'middle'});
    }
  }
  for (const [lambda,name,col] of [[ly,'Lyα  1215.67 Å',css.pink],[oo,'[O II] midpoint  3728.48 Å',css.gold]]) {
    ln(x(lambda),ys[0]-22,x(lambda),ys[0]+21,col,3);
    tx(name,x(lambda)+14,ys[0]-12,{color:col,cls:'chart-caption'});
  }
  if(k>=1){
    ln(fl,ys[1]-40,fl,ys[1]+19,css.teal,4);
    tx('4968.8 Å',fl+12,ys[1]-16,{color:css.teal,cls:'chart-title'});
    if(k>=2){
      svgLine([[x(oo),ys[0]+43],[x(oo)+10,ys[0]+103],[fl,ys[1]-46]],css.gold,2.1,svg,{'stroke-dasharray':'5 6'});
      svgLine([[x(ly),ys[0]+43],[x(ly)+40,ys[0]+147],[fl,ys[1]-46]],css.pink,2.1,svg,{'stroke-dasharray':'5 6'});
      tx('z ≈ '+fmt(lo,3),x(oo)+96,ys[0]+100,{color:css.gold,cls:'chart-title'});
      tx('z ≈ '+fmt(hi,3),x(ly)+160,ys[0]+154,{color:css.pink,cls:'chart-title'});
    }
  }
  if(k<3) math(k?'\\lambda_{\\rm obs}=(1+z)\\,\\lambda_{\\rm rest}':'\\lambda_{\\rm rest}',74,557,39);
  if(k===3){
    const h=D.lines.Hb*(1+lo);
    ln(x(h),ys[1]-19,x(h),ys[1]+18,css.gold,2.6,'5 5');
    tx('Hβ  '+fmt(h,0)+' Å',x(h),ys[1]-29,{color:css.gold,cls:'chart-title',anchor:'middle'});
    math('4862.68\\,\\text{Å}\\,(1+0.333)\\ \approx\\ 6480\\,\\text{Å}',74,554,37);
  }
}
function profile(k) {
  heading(beatTitle('shape',k));
  const pa={x:134,y:206,w:473,h:296},pb={x:736,y:206,w:473,h:296};
  fluxUnit(pa.x,171);
  const qa=close(pa,A,{err:false,xt:[4960,4968,4976],range:[-.35,4.6]});
  tx('Target A',pa.x+5,pa.y+38,{cls:'chart-title'});
  if(k>=1){
    const qb=close(pb,B,{err:false,xt:[4965,4974,4983],range:[-.35,4.6]});
    tx('Target B',pb.x+5,pb.y+38,{cls:'chart-title'});
    if(k===1){
      mark(qb,D.lines.OIIb*(1+D.donorZ),'',css.gold,100);
      mark(qb,D.lines.OIIr*(1+D.donorZ),'',css.gold,100);
      tx('3.71 Å expected spacing',pb.x+52,613,{cls:'chart-caption',color:css.gold});
    }
    if(k>=2){
      selectionTrace(qa,A.local.OII,'pred',css.gold,'8 6');
      selectionTrace(qa,A.local.Lya,'pred',css.pink);
      selectionTrace(qb,B.local.OII,'pred',css.gold,'8 6');
      selectionTrace(qb,B.local.Lya,'pred',css.pink);
      legend('[O II] trial shape',153,614,css.gold,'8 6');
      legend('Red-wing Lyα trial shape',470,614,css.pink);
      legend('DESI samples',950,614,css.teal);
    }
  }
  if(k===0)sub('A 0.8 Å grid samples the line. The instrument spreads the light across several bins.',135,576,1030,'callout subtle');
}
function panelRule(x=757){ln(x,169,x,554,css.line,1);}
function fit(k) {
  heading(beatTitle('fit',k));
  const m=A.local.Lya, q=m.trace, select=m.xx[0], x1=4968.0, x2=4974.4;
  const i1=q.x.findIndex(x=>Math.abs(x-x1)<.02),i2=q.x.findIndex(x=>Math.abs(x-x2)<.02);
  const ps={x:134,y:191,w:579,h:313};
  if(k<4||k===6||k===7){
    fluxUnit(ps.x,157);
    const g=close(ps,A,{err:k!==7,range:[-.42,2.95],yt:[0,1,2],xt:[4958,4964,4970,4976,4982]});
    if(k===1){
      [i1,i2].forEach((u,i)=>dot(g.x(q.x[u]),g.y(q.f[u]),6,i?css.pink:css.gold,{stroke:'#1d201b','stroke-width':1},g.g));
    }
    if(k>=2&&k<=3){
      const [y0,y1]=m.continuum[0];
      curve(g,q.x.map(x=>[x,y0+y1*(x-A.anchor)/D.localHalf]),css.pink,2.1,'7 6');
    }
    if(k===6||k===7){
      selectionTrace(g,m,'pred',css.pink);
      mark(g,select.x,'',css.gold,20);
      dot(g.x(select.x),g.y(select.f),6,css.teal,{stroke:'#101010','stroke-width':2},g.g);
      if(k===7)legend('Fitted Lyα line + continuum',140,603,css.pink);
    }
  }
  panelRule();
  if(k===0){
    math('w_i=\\sigma_i^{-2}',808,207,37);
    math('\\chi^2=\\sum_i w_i(f_i-m_i)^2',805,294,30);
    sub('37 valid pixels in this window; no flagged pixels here.',806,399,363,'callout subtle');
    sub('A flag, invalid flux, or nonpositive inverse variance sets the weight to zero.',134,585,1010,'callout subtle');
  } else if(k===1){
    tx('Same trial residual: 0.20',805,236,{cls:'chart-title'});
    for(const [i,col,u] of [[0,css.gold,i1],[1,css.pink,i2]]) {
      const y=291+98*i, w=q.w[u];
      tx(fmt(q.x[u],1)+' Å',805,y,{color:col,cls:'chart-caption'});
      tx('w = '+fmt(w,1)+'   χ² cost = '+fmt(w*.04,2),805,y+40,{color:css.ink,cls:'chart-title'});
    }
    sub('The formal comparison uses tabulated inverse variance, not the height of the spike.',134,585,1020,'callout subtle');
  } else if(k===2){
    math('m_i=c_0+c_1 x_i+a\\,g_i',805,198,33);
    sub('The nearby baseline can rise or fall independently of the line.',806,321,350);
    legend('Continuum-only fit',135,604,css.pink,'7 6');
  } else if(k===3){
    math('\\tilde f=W^{1/2} f',805,192,36);
    math('\\tilde g=W^{1/2} g',805,280,36);
    sub('One unit of noise counts the same in both vectors.',805,404,358,'callout subtle');
    sub('Wavelength bins are unchanged. The scale of each residual changes.',135,583,1036,'callout subtle');
  } else if(k===4){
    const p0=ns('g');
    const o=[172,488], u=[631,322], v=[571,487];
    ln(o[0]-32,o[1],714,o[1],'#60645e',2,'',p0);
    ln(...o,...u,css.teal,3,'',p0); ln(...v,...u,css.pink,2.8,'6 5',p0);
    dot(...u,5,css.teal); dot(...v,4,css.pink);
    tx('continuum subspace',307,535,{cls:'chart-caption',color:css.dim});
    tx('whitened flux',422,360,{cls:'chart-caption',color:css.teal});
    tx('remaining flux',572,404,{cls:'chart-caption',color:css.pink});
    math('y=P\\tilde f,\\quad t=P\\tilde g',797,212,31);
    sub('P removes the fitted constant and slope from both whitened vectors.',800,317,370,'callout subtle');
    sub('The diagram shows one continuum direction; this fit removes two.',140,586,1044,'callout subtle');
  } else if(k===5){
    const dx=432, dy=dx*Math.sqrt(m.loss/(m.base-m.loss)),o=[145,496],v=[145+dx,496],y=[145+dx,496-dy];
    ln(o[0],o[1],714,o[1],css.line,2);ln(...o,...y,css.teal,3);ln(...o,...v,css.gold,3);ln(...v,...y,css.pink,2.3,'7 7');
    svgLine([[v[0]-15,v[1]],[v[0]-15,v[1]-15],[v[0],v[1]-15]],css.dim,1.5);
    dot(...y,6,css.teal); tx('y',y[0]+17,y[1]+12,{color:css.teal,cls:'chart-big'});
    tx('â t',400,477,{color:css.gold,cls:'chart-title'});tx('residual',595,445,{color:css.pink,cls:'chart-caption'});
    math('\\widehat a=\\max\\!\\left(0,\\;\\frac{t^T y}{t^T t}\\right)',798,208,30);
    math('\\chi^2=\\|y-\\widehat a t\\|^2',798,348,29);
    sub('The angle describes alignment; the projection sets the actual flux.',139,580,1010,'callout subtle');
  } else if(k===6){
    tx('At 4968.8 Å',805,221,{cls:'chart-title',color:css.gold});
    tx('tᵢ yᵢ = '+fmt(select.wy,2),805,278,{cls:'chart-title'});
    tx('tᵢ² = '+fmt(select.norm,2),805,325,{cls:'chart-title'});
    ln(805,358,1163,358,css.line,1);
    tx('Σ tᵢ yᵢ = '+fmt(m.c,2),805,412,{cls:'chart-title'});
    tx('Σ tᵢ² = '+fmt(m.n,3),805,458,{cls:'chart-title'});
    sub('All 37 bins contribute, including the pixels beside the peak.',805,504,355,'callout subtle');
  } else {
    math('\\widehat a=\\dfrac{91.31}{9.669}=9.44',797,196,27);
    tx('Flux units: 10⁻¹⁷ erg s⁻¹ cm⁻²',805,324,{cls:'chart-caption',color:css.dim});
    tx(fmt(m.base,1)+' → '+fmt(m.loss,1),805,399,{cls:'chart-big',color:css.gold});
    tx('χ² without → with line',805,449,{cls:'chart-caption',color:css.dim});
  }
}
function slider(label, min, max, step, start, update) {
  const box=htm('div','scicontrol'), lab=htm('label',null,label,box), input=htm('input',null,undefined,box), out=htm('output',null,'',box);
  input.type='range';input.id='fact-slider';lab.htmlFor=input.id;out.htmlFor=input.id;
  input.min=min;input.max=max;input.step=step;input.value=start;
  const refresh=()=>{const x=input.valueAsNumber;out.value=update(x);input.setAttribute('aria-valuetext',out.value)};
  input.addEventListener('input',refresh);refresh();
  return {input,refresh};
}
function shift(k) {
  heading(beatTitle('shift',k));
  const p={x:132,y:177,w:1072,h:285}, t=A.local.Lya.grid, q=A.local.OII.grid;
  const g=space(p,[t[0][0],t.at(-1)[0]],[0,1020],{xt:[4961,4965,4969,4973,4977],yt:[0,200,400,600,800,1000],xlabel:'Trial position of the profile (Å)',ylabel:'Profiled χ² on the same pixels'});
  curve(g,t,css.pink,3.1);curve(g,q,css.gold,3.1,'8 5');
  legend('Lyα trial',833,151,css.pink);legend('[O II] trial',1004,151,css.gold,'8 5');
  const line=ln(0,p.y,0,p.y+p.h,'#d7dcd4',1.2,'4 5',g.g);
  const o=dot(0,0,5.8,css.gold,{stroke:'#111','stroke-width':2},g.g),
        l=dot(0,0,5.8,css.pink,{stroke:'#111','stroke-width':2},g.g);
  const values=tx('',144,558,{cls:'chart-caption',color:css.ink});
  if(k===1) {
    dot(g.x(A.local.Lya.centerFit),g.y(A.local.Lya.loss),6.4,css.pink,{id:'local-lya-winner'},g.g);
    dot(g.x(A.local.OII.centerFit),g.y(A.local.OII.loss),6.4,css.gold,{},g.g);
    tx('Minima: '+fmt(A.local.Lya.loss,1)+' (Lyα), '+fmt(A.local.OII.loss,1)+' ([O II])',602,558,{color:css.ink,cls:'chart-caption'});
  }
  const pz=Math.round((A.local.Lya.centerFit-t[0][0])/.16);
  const {input,refresh}=slider('Profile wavelength',0,t.length-1,1,k?pz:50,i=>{
    const [u,j]=t[i], z1=u/averageOII-1,z2=u/D.lines.Lya-1;
    line.setAttribute('x1',g.x(u));line.setAttribute('x2',g.x(u));
    for(const [el,cy] of [[o,g.y(q[i][1])],[l,g.y(j)]]){
      el.setAttribute('cx',g.x(u));el.setAttribute('cy',cy);
    }
    values.textContent='z = '+fmt(z1,4)+' or '+fmt(z2,4);
    return fmt(u,2)+' Å';
  });
  return {input,refresh,sweep:k===0?[18,82,50]:null};
}
function rr(k) {
  heading(beatTitle('rr',k));
  const [o,l]=A.fits, offset=o.chi2;
  const rx=0.00105, lx=.0054;
  if(k===0){
    const g=space({x:128,y:200,w:1078,h:342},[0,4.78],[0,650],{
      xt:[0,1,2,3,4],yt:[0,100,200,300,400,500,600],xlabel:'Trial redshift z',ylabel:'Released coarse fit loss − best refined loss'});
    curve(g,A.scan.GALAXY,css.gold,2.5,'8 4');curve(g,A.scan.QSO_HIZ,css.pink,2.5);
    legend('Galaxy templates',710,157,css.gold,'8 4');legend('High-z quasar templates',945,157,css.pink);
    [o,l].forEach((q,i)=>mark(g,q.z,'',i===0?css.gold:css.pink,0,'4 8'));
    return;
  }
  for(const [j,t,c,span] of [[0,o,css.gold,rx],[1,l,css.pink,lx]]){
    const p={x:j?737:134,y:207,w:471,h:289};
    const xlo=t.z-span,xhi=t.z+span;
    const tick=[xlo,t.z,xhi].map(v=>[v,fmt(v,4)]);
    const g=space(p,[xlo,xhi],[0,205],{xt:tick,yt:[0,50,100,150,200],xlabel:'Trial redshift z'});
    tx(j?'High-z quasar template':'Galaxy template',p.x,168,{cls:'chart-title',color:c});
    const pts=t.refine.filter(([x])=>x>=xlo&&x<=xhi);
    curve(g,pts,c,3,j?'':'7 5');
    for(const [x,y] of pts)dot(g.x(x),g.y(y),3.2,c,{},g.g);
    if(k>=2){
      const y=t.chi2-offset;
      dot(g.x(t.z),g.y(y),7,c,{stroke:'#151512','stroke-width':1.7,id:j?'refined-high':'refined-low'},g.g);
      tx('χ² = '+fmt(t.chi2,3),p.x+12,p.y+34,{cls:'chart-caption',color:c});
    }
    if(k>=3) {
      const y=g.y(t.chi2-offset+9);
      ln(g.x(t.z-t.zerr),y,g.x(t.z+t.zerr),y,c,3,'',g.g);
      for(const s of [-1,1])ln(g.x(t.z+s*t.zerr),y-6,g.x(t.z+s*t.zerr),y+6,c,2,'',g.g);
      tx('Local σz = '+fmt(t.zerr,6),p.x+15,p.y+74,{cls:'chart-caption',color:c});
    }
  }
  if(k===1)sub('Both panels use the same vertical origin and scale: χ² minus the best refined χ².',134,581,1050,'callout subtle');
  if(k===2)sub('Δχ² = 53.986    ZWARN = 0',134,580,1060,'callout gold');
  if(k===3)sub('Small local uncertainty does not exclude a distant alternative minimum.',134,580,1030,'callout subtle');
  if(k===4)sub('The pipeline ranks template families. Which photons support their line identifications?',134,580,1030,'callout subtle');
}
function hold(k){
  heading(beatTitle('hold',k));
  const hb=A.holds.Hb, ox=A.holds.OIIIb, t=k===5?ox:hb, base=D.donorTests.Hb;
  if(k===0){
    const P={x:128,y:191,w:1080,h:318}, g=space(P,[3865,9410],[-.7,1.65],{xt:[4000,5000,6000,7000,8000,9000],yt:[-.5,0,.5,1,1.5],xlabel:xlabel(),ylabel:'Flux density (6.4 Å display bins)'});
    const forbidden=[hb.center,ox.center,A.holds.Ha.center];
    curve(g,A.broad.map(([x,f])=>[x,forbidden.some(v=>Math.abs(x-v)<16)?null:f]),css.teal,1.5);
    rect(g.x(A.anchor-20),P.y,40*P.w/5545,P.h,css.teal,{opacity:.20},g.g);
    [hb,ox].forEach((v,i)=>{
      rect(g.x(v.center-15),P.y,30*P.w/5545,P.h,css.gold,{opacity:.19},g.g);
      mark(g,v.center,i?'[O III]':'Hβ',css.gold,45+i*37);
    });
    mark(g,A.anchor,'fit window',css.teal,78);
    sub('The Hβ and [O III] windows were not used to fit the line at 4969 Å.',128,590,1050,'callout subtle');
    return;
  }
  if(k===1){
    const ldata=B.local.OII.trace;
    const p1={x:132,y:202,w:497,h:275},p2={x:732,y:202,w:470,h:275};
    const ga=close(p1,B,{range:[-.35,4.7],xt:[4965,4974,4983],xl:false});
    selectionTrace(ga,D.donorAnchor,'pred',css.gold,'6 5');
    const gb=space(p2,[base.center-12,base.center+12],[-.45,3.05],{xt:[6480,6486,6492,6498],yt:[0,1,2,3]});
    tracked(gb,base.trace,2.15,true);selectionTrace(gb,base,'pred',css.gold,'6 5');
    tx('[O II] in target B',138,171,{cls:'chart-title'});
    tx('Hβ in target B: '+fmt(base.center,1)+' Å',738,171,{cls:'chart-title'});
    tx('Flux: '+fmt(D.donorAnchor.a,2),p1.x+17,p1.y+33,{color:css.gold,cls:'chart-caption'});
    tx('Flux: '+fmt(D.donorAnchor.a*D.donorRatios.Hb,2),p2.x+16,p2.y+33,{color:css.gold,cls:'chart-caption'});
    math('F_{\\rm H\\beta}/F_{[\\rm O\\ II]}=0.440\\quad\\text{in this donor}',132,547,30);
    return;
  }
  if(k===4){
    const g=scalarPlot({x:365,y:235,w:827,h:242},[-.6,4.15],[-.5,0,1,2,3,4],[
      {name:'Donor prediction',a:hb.aPred,se:hb.sePred,col:css.gold},
      {name:'Measured in A',a:hb.a,se:hb.se,col:css.teal},
    ],'Integrated flux  (10⁻¹⁷ erg s⁻¹ cm⁻²)');
    tx(fmt(hb.aPred,2)+' ± '+fmt(hb.sePred,2),g.x(hb.aPred)-12,g.y(1.5)-26,{anchor:'end',cls:'chart-title',color:css.gold});
    tx(sign(hb.a,2)+' ± '+fmt(hb.se,2),g.x(hb.a)+17,g.y(.5)-26,{cls:'chart-title',color:css.teal});
    sub('The fixed donor-like ratio fails. Hβ is not required to be this strong in every oxygen emitter.',133,574,1060,'callout subtle');
    return;
  }
  if(k===6){
    const p={x:139,y:208,w:1057,h:292}, max=.50;
    const g=space(p,[0,max],[-3,27],{xt:[0,.10,.20,.30,.40,.50].map(x=>[x,fmt(x,2)]),yt:[0,5,10,15,20,25],xlabel:'Trial Hβ / [O II] integrated flux ratio',ylabel:'Predicted Hβ flux / measured noise'});
    const slope=A.local.OII.a/hb.se, threshold=3/slope;
    rect(g.x(threshold),p.y,g.x(max)-g.x(threshold),p.h,css.red,{opacity:.08},g.g);
    ln(g.x(0),g.y(3),g.x(max),g.y(3),css.dim,1.55,'6 5',g.g);
    tx('3σ reference',p.x+17,g.y(3)-10,{cls:'chart-caption',color:css.dim});
    curve(g,[[0,0],[max,slope*max]],css.gold,3.2);
    const d=dot(0,0,7,css.gold,{stroke:'#111','stroke-width':2},g.g);
    const bar=ln(0,p.y,0,p.y+p.h,css.gold,1.4,'4 7',g.g);
    const rx=tx('',889,171,{cls:'chart-title',color:css.gold});
    return slider('Trial line ratio',0,max,.01,.44,v=>{
      const x=g.x(v), sn=slope*v;d.setAttribute('cx',x);d.setAttribute('cy',g.y(sn));
      bar.setAttribute('x1',x);bar.setAttribute('x2',x);rx.textContent=fmt(sn,2)+'σ expected';
      return fmt(v,2)
    });
  }
  const b={x:132,y:188,w:1070,h:320}, ymax=k===5?4.5:1.31;
  const g=space(b,[t.center-12,t.center+12],[-.42,ymax],
    {xt:[-10,-5,0,5,10].map(r=>[t.center+r,fmt(t.center+r,1)]),yt:k===5?[0,1,2,3,4]:[0,.25,.5,.75,1],xlabel:xlabel(),ylabel:'Flux density  [10⁻¹⁷ erg s⁻¹ cm⁻² Å⁻¹]'});
  if(k>=3)tracked(g,t.trace,2.1,true);
  const pred=(k===2?t.trace.g.map(v=>v*t.aPred):t.prediction);
  curve(g,t.trace.x.map((x,i)=>[x,pred[i]]),css.gold,2.7,'8 7');
  mark(g,t.center,k===5?'[O III]':'Hβ',css.gold,37);
  if(k===2){
    math('\\underbrace{0.440}_{\\text{B line ratio}}\\;\\times\\;\\underbrace{8.30}_{\\text{A anchor flux}}\\;\\approx\\;3.65',132,596,27);
    tx('Integrated flux  [10⁻¹⁷ erg s⁻¹ cm⁻²]',640,629,{cls:'chart-caption',color:css.dim});
  } else {
    const s=k===3 ? t.pixelCount+'/'+t.considered+' valid pixels, 0 flagged.  Expected line: '+fmt(t.detectability,1)+'σ.' 
                   : 'Predicted '+fmt(t.detectability,1)+'σ; measured '+sign(t.sn,2)+'σ.  Same valid pixels.';
    sub(s,132,578,1058,'callout subtle');
    if(k===5)tx('At the exact Redrock low z: measured '+sign(t.atOfficialZ.sn,2)+'σ.',132,633,{color:css.dim,cls:'chart-caption'});
  }
}
function limits(k){
  heading(k?'All three test the donor, not every oxygen galaxy.':'The donor predicts more than one line.');
  const fields=['Hb','OIIIb','Ha'], names=['Hβ','[O III]','Hα'];
  const xr=[0,108], x=z=>426+(z-xr[0])*7.21;
  for(const [j,q] of fields.entries()){
    const y=251+j*122, a=A.holds[q], a1=a.detectability, z1=a.sn;
    tx(names[j],129,y+10,{cls:'chart-title',color:css.gold});
    tx(fmt(a.center,1)+' Å',222,y+10,{cls:'chart-caption',color:css.dim});
    ln(x(0),y,x(105),y,css.line,6);
    ln(x(0),y,x(a1),y,css.gold,7);
    dot(x(a1),y,6,css.gold);
    tx(fmt(a1,1)+'σ expected',x(a1),y-19,{cls:'chart-caption',color:css.gold,anchor:'end'});
    if(k){
      dot(x(z1),y,10,css.teal,{stroke:'#151716','stroke-width':2});
      tx(sign(z1,2)+'σ fit',x(0)+6,y+37,{cls:'chart-caption',color:css.teal});
    }
  }
  ln(x(3),211,x(3),521,css.dim,1.5,'4 7');tx('3σ guide',x(3)+15,188,{cls:'chart-caption',color:css.dim});
  if(k)sub('No comparable excess in these windows. This does not constrain all possible line ratios.',128,610,1073,'callout subtle');
  else sub('Scale B’s companion ratios by the same [O II] anchor in A. Which window would you check?',128,610,1073,'callout subtle');
}
function cont(){
  heading(beatTitle('continuum',0));
  const [l,r]=A.cont.points,p={x:160,y:200,w:1028,h:283};
  const g=space(p,[l.lo-10,r.hi+10],[-.04,.07],{xt:[4850,4900,4950,5000,5050,5100],yt:[-.04,-.02,0,.02,.04,.06],xlabel:xlabel(),ylabel:'Weighted mean flux density'});
  for(const [i,v] of A.cont.points.entries()){
    const col=i?css.pink:css.teal;
    rect(g.x(v.lo),p.y,g.x(v.hi)-g.x(v.lo),p.h,col,{opacity:.082},g.g);
    ln(g.x(v.lo),g.y(v.a),g.x(v.hi),g.y(v.a),col,2.4,'',g.g);
    const x=g.x(v.center); ln(x,g.y(v.a-v.se),x,g.y(v.a+v.se),col,3,'',g.g);
    dot(x,g.y(v.a),6,col,{},g.g);
    tx(fmt(v.a,3)+' ± '+fmt(v.se,3),x,p.y+32,{color:col,anchor:'middle',cls:'chart-caption'});
  }
  mark(g,A.anchor,'emission peak',css.gold,34);
  sub('Red minus blue: '+sign(A.cont.z,2)+'σ.  No significant continuum step in these bins.',159,568,1010,'callout subtle');
}
function compareIndependent(target,p,label,k=0) {
  const peak=target.anchor, g=space(p,[peak-14,peak+14],[-.46,label==='B'?4.65:3.15],
      {xt:[peak-10,peak,peak+10],yt:label==='B'?[0,1,2,3,4]:[0,1,2,3],xlabel:xlabel(),ylabel:'Flux density  [10⁻¹⁷ erg s⁻¹ cm⁻² Å⁻¹]'});
  tracked(g,target.local.Lya.trace,2.6,false);
  if(k>=0){
    const h=target.independent;
    curve(g,h.map(([x,y])=>[x,y]),css.pink,2.7,'6 5');
    for(const [x,y,se] of h){
      const u=g.x(x),v=g.y(y);ln(u,g.y(y-se),u,g.y(y+se),css.pink,1.15,'',g.g);
      ns('path',{d:'M'+u+' '+(v-4)+' l4 4 -4 4 -4 -4 z',fill:css.pink},g.g);
    }
  }
  return g;
}
function repeat(k){
  heading(beatTitle('repeat',k));
  const T=k===3?B:A;
  const gg=compareIndependent(T,{x:129,y:202,w:1075,h:240},k===3?'B':'A',0);
  legend('DESI coadd',750,168,css.teal);
  legend('HETDEX spectrum',922,168,css.pink,'6 5');
  if(k===0)sub('The fluxes are plotted in calibrated units; the cameras and apertures differ.',128,553,1055,'callout subtle');
  if(k===1)sub('Independent photons confirm the emission feature. The peak alone does not give a rest wavelength.',128,550,1055,'callout subtle');
  if(k===2){
    tx('DESI visual label: Lyα  z = '+fmt(A.vi.VI_Z,4)+'  (quality 4/4)',132,554,{color:css.teal,cls:'chart-title'});
    tx('HETDEX classification:  z = '+fmt(A.vi.Z_BEST_0PT5,4)+'  (line S/N '+fmt(A.vi.SN_HETDEX,2)+')',132,600,{color:css.pink,cls:'chart-title'});
  }
  if(k===3){
    const red=1+B.vi.VI_Z;
    [D.lines.OIIb,D.lines.OIIr].forEach((l)=>mark(gg,l*red,'',css.gold,48));
    tx('Resolved [O II] pair  z = '+fmt(B.vi.VI_Z,4)+' (visual quality 4/4)',132,554,{color:css.teal,cls:'chart-title'});
    tx('Hβ and [O III] are present at the low-redshift wavelengths.',132,600,{color:css.dim,cls:'chart-caption'});
  }
}
function ranks(target, p, max, count=4) {
  const q=target.fits.slice(0,count), g=space(p,[0,max],[0,q.length],
    {xt:[0,10,20,30,40].filter(x=>x<=max),xlabel:'χ² above the best refined fit'});
  const first=q[0].chi2;
  q.forEach((v,i)=>{
    const y=g.y(q.length-i-.5), d=v.chi2-first, col=v.spectype==='GALAXY'?css.gold:css.pink;
    tx((v.spectype==='GALAXY'?'Galaxy':'Quasar')+'  z='+fmt(v.z,4),p.x-23,y+7,{anchor:'end',cls:'chart-caption',color:col});
    ln(g.x(0),y,g.x(d),y,col,3,'',g.g);dot(g.x(d),y,6,col,{},g.g);
    tx(fmt(d,2),g.x(d)+13,y+7,{color:col,cls:'chart-tick'});
  });
  return g;
}
function transfer(k){
  heading(beatTitle('transfer',k));
  const h=C.holds.Hb, weak=.04*C.local.OII.a/h.se;
  if(k===0){
    fluxUnit(137,156);
    close({x:137,y:191,w:1066,h:315},C,{xt:[4430,4435,4440,4445,4450],yt:[0,.5,1,1.5,2],range:[-.5,2.3],err:true});
    sub('The peak is real. Its rest wavelength is still undecided.',137,585,1050,'callout subtle');
  }
  if(k===1){
    ranks(C,{x:358,y:203,w:844,h:305},43,5);
    sub('Best-to-next gap = '+fmt(C.rr.DELTACHI2,2)+'; ZWARN bit 2 is set (small Δχ²).',130,592,1077,'callout subtle');
  }
  if(k===2){
    const g=scalarPlot({x:381,y:206,w:804,h:268},[-2.2,10],[-2,0,2,4,6,8,10],[
      {name:'Donor-like Hβ',a:h.detectability,se:h.sePred/h.se,col:css.gold},
      {name:'Weak Hβ example',a:weak,se:0,col:css.pink},
      {name:'Measured Hβ',a:h.sn,se:1,col:css.teal}
    ],'Line flux / measured uncertainty');
    ln(g.x(3),g.p.y,g.x(3),g.p.y+g.p.h,css.dim,1.4,'5 5',g.g);
    tx('3σ',g.x(3),g.p.y-17,{anchor:'middle',cls:'chart-tick',color:css.dim});
    sub('A 0.04 flux ratio would put the same companion below one noise unit.',134,561,1068,'callout subtle');
  }
  if(k===3||k===4){
    const grid=[
      {x:93,label:'[O II] placement',mode:'Best DR1 fit',row:C.fits[0],color:css.gold},
      {x:493,label:'Quasar template',mode:'Actual DR1 runner-up',row:C.fits[1],color:css.pink},
      {x:893,label:'Lyα placement',mode:'Nearby DR1 mode, rank 5',row:C.fits[4],color:css.teal},
    ];
    grid.forEach(({x,label,mode,row,color})=>{
      ln(x,199,x+298,199,color,2.3);
      tx(label,x,248,{color:css.ink,cls:'chart-title'});
      tx('z = '+fmt(row.z,4),x,307,{color,cls:'chart-big'});
      tx(mode,x,351,{color:css.dim,cls:'chart-caption'});
      tx('Δχ² = '+fmt(row.chi2-C.fits[0].chi2,2),x,391,{color:css.dim,cls:'chart-caption'});
    });
    tx('The Hβ check probes the [O II] placement, not either quasar template.',94,466,{color:css.dim,cls:'chart-caption'});
    if(k===3){
      const row=htm('div','select-row');
      const out=htm('div','gate-status','',scene);out.setAttribute('role','status');
      for(const s of ['Report 0.1913','Report 1.8687','Report 2.6511','Defer identification']){
        const b=htm('button',null,s,row);b.type='button';b.setAttribute('aria-pressed','false');
        b.addEventListener('click',()=>{
          for(const c of row.children)c.setAttribute('aria-pressed',String(c===b));
          out.textContent='Provisional choice: '+s;
        });
      }
    } else {
      sub('Defer a secure identification from the exposed DESI tests.',136,524,1080,'callout gold');
      sub('No template probability or sample-quality guarantee follows from either local score.',136,574,1080,'callout subtle');
    }
  }
  if(k===5){
    compareIndependent(C,{x:133,y:201,w:1066,h:240},'C',0);
    legend('DESI',881,167,css.teal);legend('HETDEX',1017,167,css.pink,'6 5');
    tx('DESI visual label: Lyα z = '+fmt(C.vi.VI_Z,4)+'   (quality 4/4)',136,552,{color:css.teal,cls:'chart-title'});
    tx('HETDEX classification: z = '+fmt(C.vi.Z_BEST_0PT5,4),136,600,{color:css.pink,cls:'chart-title'});
  }
}
function recent(k){
  heading(beatTitle('recent',k));
  if(k===0){
    math('\\chi^2_F(z)=\\min_c\\left\\|W^{1/2}\\big[f-R\\,T_F(z)c\\big]\\right\\|_2^2',130,185,38);
    const x=[136,494,851], t1=['Stretch and resample','Apply the resolution','Solve the coefficients'];
    const t2=['To the observed grid','Same data; modified model','Separate solve at each z'];
    x.forEach((v,i)=>{
      ln(v,352,v+297,352,i===1?css.teal:css.pink,2.3);
      tx(t1[i],v,405,{cls:'chart-title'});
      tx(t2[i],v,452,{cls:'chart-caption',color:css.dim});
    });
    sub('The DR1 galaxy search does not extend to z ≈ 3. At that redshift the competing family here was quasar.',135,536,1062,'callout subtle');
  }
  if(k===1||k===2){
    const g=space({x:335,y:210,w:841,h:297},[86,100],[0,4],{xt:[86,88,90,92,94,96,98,100].map(x=>[x,x+'%']),xlabel:'Redshift recovery in the reported DR2 validation'});
    const vals=[98.2,97.9,95.9,92.6], labels=['Bright galaxies','Luminous red galaxies','Emission-line galaxies','Quasars'];
    vals.forEach((v,i)=>{
      const y=g.y(3.5-i);
      tx(labels[i],318,y+8,{anchor:'end',cls:'chart-caption',color:css.dim});
      ln(g.x(86),y,g.x(v),y,css.line,2,'',g.g);
      dot(g.x(v),y,7,css.teal,{},g.g);
      tx(fmt(v,1)+'%',g.x(v)+13,y+8,{cls:'chart-caption',color:css.teal});
      if(k===2 && i===3){
        dot(g.x(86.3),y,7,css.pink,{},g.g);
        tx('86.3% completeness',g.x(86.3)+15,y+26,{cls:'chart-caption',color:css.pink});
      }
    });
    sub(k===1?'Nov 2026 preprint: nominal-depth DR2 fits vs deep visual labels; ZWARN 0 or 4.'
             :'Redshift recovery checks z. Sample completeness additionally requires the right spectrum type.',137,591,1073,'callout subtle');
  }
  if(k===3){
    const rows=[['Input','Blue-arm spectrum in noise units'],['Outputs','Lyα presence and line location'],['Reported sample','19,685 selected Lyα emitters in DR1']];
    rows.forEach(([a,b],i)=>{
      const y=215+i*103;
      ln(136,y-45,1173,y-45,css.line);
      tx(a,136,y,{cls:'chart-caption',color:css.dim});
      tx(b,413,y,{cls:'chart-title',color:i===2?css.teal:css.ink});
    });
    sub('A targeted detector changes the model class. The count is not a redshift-recovery rate.',137,564,1055,'callout subtle');
  }
}
function recap(){
  heading(beatTitle('recap',0));
  const p={x:132,y:177,w:1063,h:260};
  fluxUnit(p.x,150);
  const g=close(p,A,{xt:[4958,4964,4970,4976,4982],yt:[0,1,2],range:[-.35,2.98]});
  mark(g,4968.8,'',css.gold,8);
  tx('Redrock: galaxy z = 0.332784',134,537,{cls:'chart-title',color:css.red});
  tx('Visual label: Lyα z = 3.0860',714,537,{cls:'chart-title',color:css.teal});
  sub('The same photons can favor an alias. Independent spectral evidence can overturn it.',134,589,1060,'callout subtle');
}
function references(k){
  heading('References and credits');
  const host=htm('div',null);host.id='refs';host.setAttribute('aria-label','References and credits');
  const entries=TalkSources.collect(slides);
  const cut=Math.ceil(entries.length/2);
  TalkSources.render(host,k===0?entries.slice(0,cut):entries.slice(cut),{columns:1,start:k===0?1:cut+1});
  const cr=htm('div','credit');
  const a=htm('a',null,'Data provenance, required DESI acknowledgments, and processing',cr);a.href='desi-credits.html';a.target='_blank';a.rel='noopener';
  cr.append(document.createElement('br'), document.createTextNode('All figures are redrawn from the released arrays or the explicit numerical models.'));
}
const renderers={ruler,shape:profile,fit,shift,rr,hold,limits,continuum:cont,repeat,transfer,recent,recap,refs:references};
function build(i){
  ++slideToken;
  const b=slides[i], root=mkScene(b);
  const result=renderers[b.group](b.step);
  return {root, result};
}
function mountOpening(k) {
  ++slideToken;open=coverNode();deck.replaceChildren(open.root);drawOpening(k);
}
function staticLeaves(root) {
  const e=[];
  for(const node of root.children) {
    if(node.localName!=='svg'){e.push(node);continue;}
    const leaves=node.querySelectorAll('text,path,line,rect,circle,polygon,polyline,ellipse');
    for(const l of leaves)if(!l.closest('defs,clipPath'))e.push(l);
  }
  return e;
}
function keyFor(e){
  return e.outerHTML.replace(/cut-\d+-\d+/g,'cut-?').replace(/ id="(?:fact-slider|open-clip)"/g,'');
}
function unmatched(a,b){
  const count=new Map();
  for(const n of b){const k=keyFor(n);count.set(k,(count.get(k)||0)+1);}
  return a.filter(n=>{const k=keyFor(n),v=count.get(k)||0;if(v)count.set(k,v-1);return v===0;});
}
function fadeItems(els,x) {
  for(const e of els){
    if(e.dataset.localOpacity===undefined)e.dataset.localOpacity=e.style.opacity||'';
    const a=e.dataset.localOpacity;
    e.style.opacity=String((a===''?+(e.getAttribute('opacity')||1):+a)*x);
  }
}
function unfade(root) {
  if(root) for(const e of root.querySelectorAll('[data-local-opacity]')){
    e.style.opacity=e.dataset.localOpacity;delete e.dataset.localOpacity;
  }
}
function resize() {
  const s=Math.min(innerWidth/1280,innerHeight/720);
  Object.assign(stage.style,{left:(innerWidth-1280*s)/2+'px',top:(innerHeight-720*s)/2+'px',transform:'scale('+s+')'});
}
function tickAnimation(ms, draw, done){
  let elapsed=0,last=0;
  const id=++seq;
  const loop=t=>{
    if(id!==seq)return;
    if(last&&!paused)elapsed+=Math.max(0,t-last);
    last=t;
    const p=bound(elapsed/ms,0,1);
    draw(p);
    if(p<1){anim=requestAnimationFrame(loop)}else{anim=0;done?.();}
  };
  anim=requestAnimationFrame(loop);
}
function halt() {
  ++seq;if(anim)cancelAnimationFrame(anim);anim=0;
  unfade(deck.firstElementChild);
}
let auto=0;
function stopSweep(){if(auto)cancelAnimationFrame(auto);auto=0}
function previewControl(data){
  if(!data?.sweep||reduce.matches)return;
  const {input,refresh,sweep}=data;
  ['pointerdown','input','focus','keydown'].forEach(e=>input.addEventListener(e,stopSweep,{once:true}));
  const t0=performance.now();
  const sweepStart=input.valueAsNumber;let last=t0, dt=0;
  function go(t){
    if(!paused)dt+=t-last;last=t;
    if(!input.isConnected)return;
    const dur=550,s=dt/dur;
    const legs=[sweepStart,...sweep];
    if(s>=sweep.length){input.value=String(legs.at(-1));refresh();return;}
    const i=Math.floor(s),u=s-i;
    input.value=String(Math.round(mix(legs[i],legs[i+1],u*u*(3-2*u))));
    refresh();auto=requestAnimationFrame(go);
  }
  auto=requestAnimationFrame(go);
}
const nav=ProjectionControls.mount({count:slides.length,replayAtEnd:true,goTo:i=>show(i,{seek:Boolean(document.activeElement?.closest('.projection-seek'))})});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function meta(){
  nav.update(pos);
  stage.dataset.pos=String(pos+1);
  stage.dataset.group=slides[pos].group;
  document.getElementById('announce').textContent=slides[pos].title;
  const n='#'+String(pos+1).padStart(2,'0');
  if(location.hash!==n)history.replaceState(null,'',n);
  window.dispatchEvent(new CustomEvent('desi:beat',{detail:{pos,slide:slides[pos]}}));
}
function show(n,{seek=false,replay=false,initial=false}={}){
  const i=bound(n,0,slides.length-1);if(!Number.isInteger(i))return;
  const old=pos;
  if(i===old&&!replay&&!initial) return;
  halt();stopSweep();
  pos=i;meta();
  const short=seek||initial||reduce.matches||Math.abs(old-i)>1;
  const sm=t=>t*t*(3-2*t);
  if(i<3) {
    const existing=open?.root?.isConnected;
    if(short||!existing){mountOpening(slides[i].step);return;}
    const k=open.level, goal=slides[i].step;
    const from=replay? Math.max(0,goal-1):k;
    tickAnimation(Math.abs(goal-from)>0.6?1250:800,t=>drawOpening(mix(from,goal,sm(t))),()=>drawOpening(goal));
    return;
  }
  const {root,result}=build(i);
  let exiting=deck.firstElementChild;
  if(replay&&!short) {
    if(i>3 && slides[i-1].group===slides[i].group) {
      exiting=build(i-1).root;
      deck.replaceChildren(exiting);
    } else {
      deck.replaceChildren(root);
      const leaves=staticLeaves(root);
      fadeItems(leaves,0);
      tickAnimation(560,t=>fadeItems(leaves,sm(t)),()=>unfade(root));
      return;
    }
  }
  if(short||!exiting) { deck.replaceChildren(root); return; }
  const same=slides[i].group===slides[old].group;
  const out=staticLeaves(exiting), ins=staticLeaves(root);
  const outgoing=same?unmatched(out,ins):out;
  const incoming=same?unmatched(ins,out):ins;
  let swapped=false;
  tickAnimation(same?450:760,t=>{
    if(t<.43){
      fadeItems(outgoing,1-sm(t/.43));
    }else{
      if(!swapped){swapped=true;fadeItems(incoming,0);deck.replaceChildren(root)}
      fadeItems(incoming,sm((t-.43)/.57));
    }
  },()=>{unfade(root);if(i>old)previewControl(result);});
}
function jumpHash(){const m=location.hash.match(/^#([0-9]+)$/);return m?bound(Number(m[1])-1,0,slides.length-1):0}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const editable=e.target instanceof Element && e.target.closest('input,select,button,a,textarea,[contenteditable]');
  if(e.key.toLowerCase()==='p'&&!editable){paused=!paused;stage.dataset.paused=String(paused);return;}
  if(e.key.toLowerCase()==='r'&&!editable){show(pos,{replay:true});return;}
  if(editable)return;
  const move={ArrowRight:pos+1,ArrowDown:pos+1,PageDown:pos+1,ArrowLeft:pos-1,ArrowUp:pos-1,PageUp:pos-1,
     ' ':e.shiftKey?pos-1:pos+1,Home:0,End:slides.length-1}[e.key];
  if(move!==undefined){e.preventDefault();show(move,{seek:e.key==='Home'||e.key==='End'});}
});
window.addEventListener('hashchange',()=>show(jumpHash(),{seek:true}));
window.addEventListener('resize',resize);resize();
window.DESI_TALK={get position(){return pos},get slides(){return slides},show,resize};
show(jumpHash(),{initial:true});
})();
