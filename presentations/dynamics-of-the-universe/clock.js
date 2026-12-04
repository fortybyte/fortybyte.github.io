(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const palette = {ink:'#eeece6', muted:'#b4b8b8', grid:'#424548', dust:'#ffc77a', vacuum:'#74d7c5', rad:'#a7baff'};
  function el(svg, name, attrs, content) {
    const n=document.createElementNS(ns,name);
    for(const [key,val] of Object.entries(attrs))n.setAttribute(key,val);
    if(content!==undefined)n.textContent=content;
    svg.append(n);return n;
  }
  function label(svg,x,y,value,size=16,color=palette.ink,anchor='start') {
    return el(svg,'text',{x,y,fill:color,'font-size':size,'text-anchor':anchor},value);
  }
  function line(s,x1,y1,x2,y2,stroke,width=1,extra={}) {return el(s,'line',{x1,y1,x2,y2,stroke,'stroke-width':width,...extra});}
  function path(s,pts,stroke,width=3) {return el(s,'path',{d:pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});}
  function image(s,src,x,y,w,h,fit='xMidYMid meet'){return el(s,'image',{href:src,x,y,width:w,height:h,preserveAspectRatio:fit});}

  const h0=67.8, hubbleTime=3.085677581491367e19/(h0*31557600e9);
  const om=.30, ol=.70, dustAge=(2/3)*hubbleTime;
  const mixedAge=2*hubbleTime/(3*Math.sqrt(ol))*Math.asinh(Math.sqrt(ol/om));
  const R=String.raw;
  function opening(svg,w,h) {
    image(svg,'media/m4-zoom-start.jpg',0,0,w,h);
    const credit=label(svg,12,h-12,'Messier 4',w<520?14:18);
    credit.setAttribute('paint-order','stroke');credit.setAttribute('stroke','#111');credit.setAttribute('stroke-width','3');
  }
  function luminosity(svg,w,h,p) {
    // The film and its still share this 16:9 field. Move their DOM container
    // so the source pixels and all of its cyan circles keep their registration.
    const narrow=w<630, aspect=16/9;
    const originalWidth=Math.min(w,h*aspect);
    const fieldWidth=narrow?Math.min(w*.82,h*.29*aspect):Math.min(w*.45,h*.62*aspect);
    const fieldHeight=fieldWidth/aspect;
    const fieldX=narrow?w/2:w*.235, fieldY=narrow?h*.17:h*.45;
    const phase=(begin,end)=>{
      const t=Math.max(0,Math.min(1,(p-begin)/(end-begin)));
      return t*t*(3-2*t);
    };
    const focus=phase(.12,.63), scale=1+(fieldWidth/originalWidth-1)*focus;
    const stage=document.getElementById('film-stage');
    stage.style.transform='translate('+((fieldX-w/2)*focus)+'px,'+((fieldY-h/2)*focus)+'px) scale('+scale+')';
    document.getElementById('film-still').style.opacity=stage.dataset.skipped==='true'?phase(0,.12):1;
    document.getElementById('rail').style.setProperty('--age-opacity',phase(1.15,2));
    const marks=phase(.66,.99);
    if(!marks)return;
    const panel=el(svg,'g',{opacity:marks});
    const x=narrow?0:w*.49, top=narrow?fieldY+fieldHeight/2+9:0;
    const width=w-x, bottom=narrow?h-48:h;
    const plotHeight=bottom-top-28;
    image(panel,'media/m4-luminosity.png',x,top,width,plotHeight);
    const key=label(panel,x+width/2,bottom-7,'●  Stars per V bin    ─  Cooling models (Gyr)',narrow?13:17,palette.muted,'middle');
    key.setAttribute('aria-label','Dots show counts per V magnitude bin. Lines show cooling models labeled in billions of years.');
  }
  function localRate(svg,w,h,p,bending) {
    const small=w<550,l=small?39:68,r=w-(small?55:130),u=38,b=h-52;
    const x=t=>l+(t+.24)/.72*(r-l), y=a=>b-(a-.68)/1.04*(b-u);
    label(svg,l,u-15,'Relative scale',small?14:18);
    for(const v of [.75,1,1.25,1.5]){line(svg,l,y(v),r,y(v),palette.grid);label(svg,l-6,y(v)+4,String(v),small?11:15,palette.muted,'end');}
    line(svg,l,b,r,b,palette.muted);for(const v of [-.2,0,.2,.4])label(svg,x(v),b+18,String(v),small?11:14,palette.muted,'middle');
    label(svg,(l+r)/2,b+39,'Time from reference epoch (Hubble units)',small?12:17,palette.ink,'middle');
    const stop=bending?.42*p:.085;const from=bending?-.15*p:-.085;
    line(svg,x(from),y(1+from),x(stop),y(1+stop),palette.muted,2,{'stroke-dasharray':'4 5'});
    el(svg,'circle',{cx:x(0),cy:y(1),r:5,fill:palette.ink});
    if(!bending){label(svg,x(0)+10,y(1)-18,'Shared rate',small?14:19);return;}
    const models=[['Vacuum',t=>Math.exp(t),palette.vacuum,-9],['Dust',t=>(1+1.5*t)**(2/3),palette.dust,-2],['Radiation',t=>Math.sqrt(1+2*t),palette.rad,17]];
    for(const [name,fn,c,dy] of models){
      const pts=Array.from({length:75},(_,i)=>{const t=from+(stop-from)*i/74;return [x(t),y(fn(t))]});path(svg,pts,c);
      if(p>.96)label(svg,x(stop)+4,y(fn(stop))+dy,name,small?12:17,c);
    }
  }
  function clocks(svg,w,h,p,stage) {
    const small=w<570,l=small?39:65,r=w-(small?15:46),u=small?85:83,b=h-55;
    const x=t=>r-t/15*(r-l),y=a=>b-a/1.09*(b-u), fs=small?12:17;
    label(svg,l,22,'Scale relative to today',fs+2);
    if(stage>=1){
      const x0=x(13.4),x1=x(12.0);
      el(svg,'rect',{x:x0,y:u,width:x1-x0,height:b-u,fill:palette.rad,'fill-opacity':.13});
      line(svg,x(12.7),u,x(12.7),b,palette.rad,1.3,{'stroke-dasharray':'4 5'});
      label(svg,Math.max(l,x0-13),u-25,'M4  ·  12.7 ± 0.7 Gyr (2σ)',fs,palette.rad);
    }
    for(const a of [0,.25,.5,.75,1]){line(svg,l,y(a),r,y(a),palette.grid);label(svg,l-6,y(a)+4,String(a),fs-1,palette.muted,'end');}
    line(svg,l,b,r,b,palette.muted);for(const t of [15,12,9,6,3,0])label(svg,x(t),b+18,String(t),fs,palette.muted,'middle');
    label(svg,(l+r)/2,h-9,'Lookback time (Gyr)',fs+2,palette.ink,'middle');
    const histories=[{age:dustAge,curve:t=>Math.max(0,1-t/dustAge)**(2/3),color:palette.dust,name:'Dust'}];
    if(stage===2)histories.push({age:mixedAge,curve:t=>(Math.sqrt(om/ol)*Math.sinh(1.5*Math.sqrt(ol)*(mixedAge-t)/hubbleTime))**(2/3),color:palette.vacuum,name:'Matter + Λ'});
    for(const [i,m] of histories.entries()){
      const portion=stage===0||stage===2&&i===1?p:1;
      const pts=Array.from({length:151},(_,j)=>{const t=m.age*(j/150)*portion;return [x(t),y(m.curve(t))]});path(svg,pts,m.color);
      if(portion>.99){el(svg,'circle',{cx:x(m.age),cy:b,r:4,fill:m.color});const tx=x(m.age)+(small?18:46);
        label(svg,tx,b-(small?24:26),m.name,fs,m.color);
        label(svg,tx,b-6,m.age.toFixed(1)+' Gyr',fs,m.color);}
    }
    el(svg,'circle',{cx:r,cy:y(1),r:4,fill:palette.ink});label(svg,r-2,y(1)-11,'Today',fs,palette.ink,'end');
  }
  window.openingScenes=[
    {key:'m4-field',title:'A clock inside Messier 4',tex:'',notes:'Begin with the whole cluster. Ask where to look for its oldest surviving clocks. The next advance takes us into the observed Hubble field. In this cluster some remnants have been cooling for billions of years. How old would our model universe have to be to contain them? No individual point in this image yields an age by itself. This opening adds an observational test to Wrase’s section 2.2.',draw:opening},
    {key:'m4-film',title:'Find the faint white dwarfs',film:true,full:true,track:'m4',phase:0,notes:'Let the 16-second NASA zoom run into the off-center Hubble field. At the end, point to the cyan circles and pause. These mark examples of faint cooling white dwarfs. Press P to pause or replay. Ask how the brightnesses of a population could give it an age. Next the same marked field stays in view beside the published counts.',draw:luminosity},
    {key:'m4-counts',title:'Read the white-dwarf luminosity function',full:true,track:'m4',phase:1,notes:'Follow the same cyan circles as the film frame makes room for Hansen et al., Fig. 4. The connection is the M4 white-dwarf population. Each plotted dot counts a brightness bin, and the film identifies example members. There is no individual crossmatch. V magnitude increases toward the faint end on the right. Compare the measured counts and their uncertainties with the three cooling models labeled by age. The authors excluded the shaded final bin for incompleteness. Pause for the audience to compare the curves before revealing the fit.',draw:luminosity},
    {key:'m4-clock',title:'How an age is inferred',full:true,track:'m4',phase:2,tex:R`t_{\rm M4}=12.7\pm0.7\ {\rm Gyr}\quad(2\sigma_{\rm stat})`,notes:'Hansen and colleagues fit the luminosity function and report 12.7 ± 0.7 Gyr for M4, with two-sigma statistical errors conditional on their white-dwarf models. The field and published bins stay fixed while the fit appears. This historical estimate puts a lower bound on a viable cosmic age. Keep it in mind while we build one.',draw:luminosity}
  ];
  window.lawScenes=[
    {key:'expansion-rate',title:'What sets the shared tangent?',tex:R`H\equiv\frac{\dot a}{a},\qquad H^2+\frac{K}{a^2}=\frac{8\pi G}{3}\rho`,notes:'Use Wrase’s convention c = 1. The Friedmann constraint fixes the magnitude of H from the total density and curvature; choose the expanding branch. The marked point normalizes three separate spatially flat, pure-fluid models to the same scale, density and positive H at a reference epoch. A short tangent cannot tell them apart. Wrase equations 1 and 4.',draw:(s,w,h)=>localRate(s,w,h,1,false)},
    {key:'acceleration',title:'Pressure separates the histories',tex:R`\frac{\ddot a}{a}=-\frac{4\pi G}{3}(\rho+3p)`,notes:'Extend both sides of that same point on the fixed axes. Radiation bends farther downward than dust. Vacuum energy has negative pressure and bends upward. Each curve solves the flat single-component equations and shares the same instantaneous rate. Their histories differ because their pressures differ. Now follow one special case, dust, while allowing space to curve. Wrase equation 2.',draw:(s,w,h,p)=>localRate(s,w,h,p,true)}
  ];
  const rateInput=R`H_0=67.8\ {\rm km\,s^{-1}\,Mpc^{-1}}`;
  window.ageScenes=[
    {key:'dust-age',title:'Turn the dust solution into an age',tex:R`\begin{gathered}${rateInput}\\ t_0=\frac{2}{3H_0}\simeq9.6\ {\rm Gyr}\end{gathered}`,notes:'Set a to one today. In a flat, dust-only universe starting at a Big Bang, H equals two thirds divided by cosmic time. Adopt Wrase’s historical example h = 0.678, so H₀ is 67.8 km/s/Mpc; this is a chosen common input, not a current measurement. Its inverse is about 14.42 Gyr. Trace the amber line back to zero scale at 9.6 Gyr. Compare the age with the cluster we saw in the opening. Wrase section 2.2, equations 14–21.',draw:(s,w,h,p)=>clocks(s,w,h,p,0)},
    {key:'dust-clock',title:'Put the cluster on the same clock',tex:rateInput,notes:'The vertical band is the historical M4 age and its model-dependent two-sigma statistical interval. Lookback time increases to the left. Even its lower end precedes the beginning of this flat dust-only model. A cluster takes time to form, making the central mismatch more severe. The white-dwarf ages are independently inferred from stellar evolution; no points were fitted in this presentation.',draw:(s,w,h,p)=>clocks(s,w,h,p,1)},
    {key:'mixed-clock',title:'Change the contents while holding the rate fixed',tex:R`\begin{gathered}${rateInput}\\H(a)=H_0\sqrt{0.30\,a^{-3}+0.70}\end{gathered}`,notes:'This is an extension to Wrase’s historical dust calculation. Keep flatness and H₀ = 67.8 fixed. Give matter 0.30 and the cosmological constant 0.70 of today’s critical density, and neglect radiation for this age illustration. The age follows by integrating da/[aH(a)] from zero to one. Trace the mint curve back to its origin. Its age is about 13.9 Gyr, leaving about 1.2 Gyr before the cluster’s central formation time. The example passes this specific clock test; a single cluster cannot determine these density parameters. Time origins differ, but today and its slope coincide on both curves.',draw:(s,w,h,p)=>clocks(s,w,h,p,2)}
  ];
})();
