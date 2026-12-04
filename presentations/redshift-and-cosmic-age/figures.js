'use strict';
const hubbleTime = 3.085677581491367e19 / 67.36 / (31557600 * 1e9);
const matter = .3153;
const quasarZ = .158;
function cosmicAge(a, m = matter) {
  if (m === 1) return 2 * hubbleTime * a ** 1.5 / 3;
  const vacuum = 1 - m;
  return 2 * hubbleTime * Math.asinh(Math.sqrt(vacuum / m) * a ** 1.5) / (3 * Math.sqrt(vacuum));
}
const amber='#ffb16b', blue='#82c6df', grid='#393939';
const line=(x1,y1,x2,y2,color=grid,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" ${extra}/>`;
const label=(x,y,t,anchor='start',cls='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${t}</text>`;
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path=(d,color,width=3,extra='')=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="${width}" ${extra}/>`;
const chartWidth=()=>window.innerWidth<=650 ? 410 : 910;
const svg=(w,h,desc,body)=>`<svg class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}">${body}</svg>`;
function spectrum(reveal) {
  const w=chartWidth(),left=30, right=w-34;
  const x=v=>left+(v-410)/(590-410)*(right-left);
  let marks='';
  for(const v of [420,460,500,540,580]){
    marks+=line(x(v),194,x(v),202)+label(x(v),223,v,'middle');
  }
  marks+=line(left,194,right,194)+label(right,251,'Wavelength (nm)','end');
  [[434,486.1],[503.2,563.2]].forEach((row,i)=>{
    const y=64+83*i,color=i?amber:blue;
    marks+=label(left,y-32,i?'3C 273 · observed':'Hydrogen · laboratory','start',i?'hot':'cold')+line(left,y,right,y);
    row.forEach((v,j)=>{
      if(!reveal && i===1 && j===0)return;
      if(reveal&&i) marks+=line(x([434,486.1][j]),69,x(v),y-8,'#8d8175','stroke-dasharray="4 4"');
      marks+=line(x(v),y-11,x(v),y+6,color,'stroke-width="4"')+label(x(v),y+26,v.toFixed(1),'middle','light');
    });
  });
  const observed=reveal?'503.2 and 563.2 nm':'563.2 nm; the other line is withheld';
  return svg(w,260,'Laboratory line positions 434.0 and 486.1 nm. Quasar lines: '+observed,marks);
}
function sampledPath(fn,n=150){
  return Array.from({length:n+1},(_,i)=>{const [x,y]=fn(i/n);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ');
}
function rateChart(reveal){
  const w=chartWidth(),l=54,r=w-22,top=44,bottom=246;
  const x=a=>l+a*(r-l), y=gyr=>bottom-gyr/19*(bottom-top);
  let marks=label(l,22,'Billion years per unit of scale factor');
  for(const t of [0,5,10,15]) marks+=line(l,y(t),r,y(t))+label(l-10,y(t)+5,t,'end');
  for(const a of [0,.25,.5,.75,1]) marks+=label(x(a),bottom+24,String(a),'middle');
  marks+=label(r,bottom+53,'Scale factor  a','end');
  const timePerGrowth=(a,m)=>hubbleTime*Math.sqrt(a)/Math.sqrt(m+(1-m)*a**3);
  function curve(m){return sampledPath(a=>[x(a),y(timePerGrowth(a,m))]);}
  if(!reveal){
    const a=.5, width=x(.525)-x(.475);
    for(const [m,color] of [[matter,amber],[1,blue]]){
      const height=y(timePerGrowth(a,m));
      marks+=`<rect x="${x(.475)}" y="${height}" width="${width}" height="${bottom-height}" fill="${color}" opacity=".42"/>`;
    }
  }
  const dusty=curve(1), mixed=curve(matter);
  if(reveal){
    marks+=`<path d="${mixed} L${r} ${bottom} L${l} ${bottom} Z" fill="${amber}" opacity=".13"/>`;
    marks+=`<path d="${dusty} L${r} ${bottom} L${l} ${bottom} Z" fill="${blue}" opacity=".13"/>`;
  }
  marks+=path(mixed,amber)+path(dusty,blue,3,'stroke-dasharray="8 4"')+dot(r,y(hubbleTime),5,'#fff');
  marks+=label(x(.39),y(17.9),'Matter + Λ','middle','hot')+label(x(.57),y(7.3),'Matter only','middle','cold');
  return svg(w,310,'Time per unit of scale factor for two flat models with the same present expansion rate. The matter and vacuum curve lies higher for the entire past.',marks);
}
// Dimensionless luminosity distance H0 D_L / c in a flat model. Midpoint quadrature.
function scaledDistance(z,m) {
  let sum=0;
  for(let i=0;i<100;i++)sum+=1/Math.sqrt(m*(1+(i+.5)*z/100)**3+1-m);
  return (1+z)*z*sum/100;
}
function supernovaChart() {
  const w=chartWidth(), l=52,r=w-24,t=51,b=252;
  const x=z=>l+z/.86*(r-l), y=mag=>b-(mag+1.25)/2.8*(b-t);
  const ref=z=>5*Math.log10(scaledDistance(z,1));
  let sum=0,weights=0;
  for(const [,z,,mag,err] of supernovae.filter(s=>s[1]<.1)){
    const weight=1/err**2;sum+=weight*(mag-ref(z));weights+=weight;
  }
  let marks=label(l,20,'Magnitude above matter-only prediction');
  for(const v of [-1,-.5,0,.5,1])marks+=line(l,y(v),r,y(v))+label(l-9,y(v)+5,v,'end');
  for(const z of [0,.2,.4,.6,.8])marks+=label(x(z),b+22,z,'middle');
  marks+=label(r,b+49,'Redshift  z','end');
  for(const [,z,,mag,err] of supernovae){
    const res=mag-sum/weights-ref(z);
    marks+=line(x(z),y(res-err),x(z),y(res+err),'#878787')+dot(x(z),y(res),2.8,'#efede7');
  }
  marks+=line(l,y(0),r,y(0),blue,'stroke-width="2" stroke-dasharray="7 4"');
  marks+=path(sampledPath(f=>{const z=.0001+f*.855;return [x(z),y(5*Math.log10(scaledDistance(z,matter)/scaledDistance(z,1)))]}),amber);
  return svg(w,310,'Sixty Type Ia supernova magnitudes relative to a flat matter-only curve, with magnitude errors and two model overlays.',marks);
}

function expandingMatterPatch() {
  // Same eight tracers in a comoving cube, shown in a fixed oblique projection.
  function cube(left, side, caption) {
    const point=(x,y,z)=>[left+side*(x+.30*z),158-side*(y+.30*z)];
    let drawing='';
    for(let axis=0;axis<3;axis++){
      for(const u of [0,1])for(const v of [0,1]){
        const start=[0,0,0];start[(axis+1)%3]=u;start[(axis+2)%3]=v;
        const end=[...start];end[axis]=1;
        drawing+=line(...point(...start),...point(...end),'#747979');
      }
    }
    for(const x of [.25,.75])for(const y of [.25,.75])for(const z of [.25,.75]){
      drawing+=dot(...point(x,y,z),3.2,blue);
    }
    return drawing+label(left+.65*side,195,caption,'middle','light');
  }
  return svg(450,218,'The same eight matter tracers occupy a cube of twice the side length and eight times the volume.',
    cube(37,48,'Volume V')+cube(235,96,'Volume 8V')+label(167,126,'→','middle'));
}

function densityFractions() {
  // An illustrative flat three-fluid model treats radiation as relativistic at all times.
  const om=.315, rad=.000092, vacuum=1-om-rad;
  const w=chartWidth(), l=52, r=w-28, t=56, b=252;
  const x=a=>l+(Math.log10(a)+5)/5*(r-l), y=f=>b-(b-t)*f;
  const aAt=f=>10**(-5+5*f);
  function shares(a){
    const terms=[rad,om*a,vacuum*a**4];
    const sum=terms.reduce((a,b)=>a+b,0);
    return terms.map(v=>v/sum);
  }
  let marks=label(l,20,'Share of total energy density');
  for(const f of [0,.5,1])marks+=line(l,y(f),r,y(f))+label(l-7,y(f)+5,100*f+'%','end');
  const colors=['#8cd8ae',blue,amber];
  for(let i=0;i<3;i++){
    marks+=path(sampledPath(f=>{const a=aAt(f);return [x(a),y(shares(a)[i])]}),colors[i],3);
  }
  for(const [a,name] of [[.00001,'10⁻⁵'],[.0001,'10⁻⁴'],[.001,'10⁻³'],[.01,'0.01'],[.1,'0.1'],[1,'1']]){
    marks+=label(x(a),b+23,name,'middle');
  }
  marks+=label(r,b+50,'Scale factor  a   (today = 1)','end');
  return svg(w,310,'Radiation has the largest fraction early, then matter, then the cosmological constant near today. Logarithmic scale-factor axis.',marks);
}
