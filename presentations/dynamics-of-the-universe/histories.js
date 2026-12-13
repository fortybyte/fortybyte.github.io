(() => {
  'use strict';

  const ink = '#eeeae0', dim = '#b2b0a9', grid = '#393b39';
  const matter = '#ffc77a', radiation = '#a7baff', vacuum = '#74d7c5', curvature = '#d5d6d1';
  const models = [
    { label: 'Vacuum', color: vacuum, beta: Infinity },
    { label: 'Milne', color: curvature, beta: 1 },
    { label: 'Dust', color: matter, beta: 2 / 3 },
    { label: 'Radiation', color: radiation, beta: 1 / 2 }
  ];

  function node(svg, tag, attrs, value) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, v] of Object.entries(attrs)) element.setAttribute(name, v);
    if (value !== undefined) element.textContent = value;
    svg.appendChild(element);
    return element;
  }
  function word(svg, x, y, value, size, color = dim, anchor = 'start') {
    return node(svg, 'text', { x, y, fill: color, 'font-family': 'system-ui,sans-serif', 'font-size': size, 'text-anchor': anchor }, value);
  }
  function line(svg, x1, y1, x2, y2, color = grid, weight = 1, dash = '') {
    return node(svg, 'line', { x1, y1, x2, y2, stroke: color, 'stroke-width': weight, 'stroke-dasharray': dash });
  }
  function point(svg, x, y, color, radius = 4) {
    return node(svg, 'circle', { cx: x, cy: y, fill: color, r: radius });
  }
  function trajectory(svg, lo, hi, ordinate, X, Y, color, dash = '') {
    const d = Array.from({length: 181}, (_, i) => {
      const t = lo + (hi - lo) * i / 180;
      return (i ? 'L' : 'M') + X(t) + ' ' + Y(ordinate(t));
    }).join('');
    node(svg, 'path', { d, fill: 'none', stroke: color, 'stroke-width': 2.7, 'stroke-dasharray': dash });
  }
  function describe(svg, s) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', s);
  }

  // Every solution has A(0) = 1 and dA/dτ(0) = 1, with τ = H₀(t−t₀).
  // The lower domain endpoint of a power law is its own Big Bang time.
  function scale(beta, tau) {
    return Number.isFinite(beta) ? Math.max(0, 1 + tau / beta) ** beta : Math.exp(tau);
  }
  function histories(svg, w, h, progress, compare) {
    describe(svg, 'Scale factor against time in Hubble units relative to today. The expansion histories share their present scale factor and tangent.');
    const font = Math.max(12, Math.min(23, w / 36, h / 17)), left = font * 2.25;
    const right = w - font * 7.5, top = font * 2.2, bottom = h - font * 4.1;
    const xmin = -1.16, X = t => left + (right-left) * (t-xmin) / (1-xmin);
    const Y = a => bottom - (bottom-top) * a / 3;
    word(svg, left, font * 1.2, 'Scale factor  a/a₀', font, ink);
    for (const a of [0,1,2,3]) {
      line(svg,left,Y(a),right,Y(a));word(svg,left-7,Y(a)+font*.34,a,font,dim,'end');
    }
    for (const t of [-1,0,1]) {
      line(svg,X(t),top,X(t),bottom,t === 0 ? '#898984' : grid,1,t === 0 ? '4 5' : '');
      word(svg,X(t),bottom+font*1.35,t === 0 ? '0 · today' : (t>0?'+1':'−1'),font,dim,'middle');
    }
    word(svg,(left+right)/2,h-font*.6,'Time from today  H₀(t − t₀)',font,ink,'middle');
    const visible = compare ? models : [models[2]];
    const desired = visible.map(model => Y(scale(model.beta, 1)));
    for (let i=1; i<desired.length; i++) desired[i]=Math.max(desired[i],desired[i-1]+font*1.58);
    visible.forEach((model, i) => {
      const full = !compare || model.beta === 2/3, fraction = full ? 1 : progress;
      if (!full && fraction <= 0) return;
      const lo = Math.max(xmin, -model.beta) * fraction, hi = fraction;
      trajectory(svg,lo,hi,t=>scale(model.beta,t),X,Y,model.color,model.beta===1?'6 4':'');
      const v = scale(model.beta,hi);
      point(svg,X(hi),Y(v),model.color,3.2);
      if (!compare) {
        word(svg,X(.64),Y(scale(model.beta,.64))-font,'Dust',font,model.color,'middle');
      } else if (fraction >= .995) {
        line(svg,right+3,Y(v),right+font*.58,desired[i],model.color);
        word(svg,right+font*.73,desired[i]+font*.35,model.label+' '+v.toFixed(2),font,model.color);
      }
    });
    point(svg,X(0),Y(1),ink,4.5);
  }

  function densities(svg,w,h,progress) {
    describe(svg,'On logarithmic axes, radiation and dust densities both fall by a factor of four when the time since their own Big Bang doubles. Their amplitudes differ.');
    const font = Math.max(12,Math.min(23,w/38,h/17));
    const l=font*3.4,r=w-font*7.1,top=font*3,base=h-font*4.1;
    const X = u => l+(r-l)*Math.log2(u)/2, Y = d => top+(base-top)*(-Math.log2(d))/5;
    word(svg,l,font*1.35,'Fluid density  6πG T²ρ',font,ink);
    for(const k of [0,2,4]) {
      const v=2**(-k);
      line(svg,l,Y(v),r,Y(v));word(svg,l-7,Y(v)+font*.33,k?'1/'+2**k:'1',font,dim,'end');
    }
    for(const u of [1,2,4]) {
      line(svg,X(u),top,X(u),base);
      word(svg,X(u),base+font*1.35,u,font,dim,'middle');
    }
    word(svg,(l+r)/2,h-font*.65,'Time since Big Bang  t/T',font,ink,'middle');
    const end=2**(2*progress);
    for(const model of [{name:'Dust',c:matter,q:1},{name:'Radiation',c:radiation,q:9/16}]) {
      const value=u=>model.q/u**2;
      trajectory(svg,1,end,value,X,Y,model.c);
      point(svg,X(end),Y(value(end)),model.c);word(svg,X(end)+8,Y(value(end))+font*.32,model.name,font,model.c);
    }
  }

  function topology(svg,w,h,p,periodic) {
    describe(svg, periodic ? 'A light ray exits the right edge and re-enters at the left on a periodic flat slice. The observer can receive light from the same source in two directions.' : 'Straight light propagation from a galaxy to an observer in unbounded Euclidean space.');
    const font = Math.max(12,Math.min(24,w/38,h/17)), l=w*.075,r=w*.925;
    const X = u=>l+u*(r-l), y=h*.5, top=h*.24, bottom=h*.76;
    const obs=.22,source=.65;
    word(svg,l,font*1.5,periodic?'Flat space · one periodic direction':'Flat space · unbounded',font,ink);
    for(let i=0;i<=10;i++) line(svg,X(i/10),top,X(i/10),bottom,grid);
    for(let i=0;i<=4;i++) line(svg,l,top+(bottom-top)*i/4,r,top+(bottom-top)*i/4,grid);
    if(periodic){
      for(const x of [l,r])line(svg,x,top,x,bottom,curvature,2.3,'6 5');
      word(svg,l,bottom+font*1.45,'0',font,dim,'middle');
      word(svg,r,bottom+font*1.45,'L',font,dim,'middle');
      word(svg,(l+r)/2,bottom+font*1.45,'Identified edges',font,curvature,'middle');
    } else {
      for(const x of [l,r]){
        const away=x===l?-1:1;
        line(svg,x,y,x+away*font*.8,y,dim);
        line(svg,x+away*font*.8,y,x+away*font*.5,y-3,dim);
        line(svg,x+away*font*.8,y,x+away*font*.5,y+3,dim);
      }
    }
    const direct=periodic?1:p;
    line(svg,X(source),y,X(source+(obs-source)*direct),y,matter,3.2);
    if(periodic) {
      const distance=(1-source+obs)*p, outgoing=Math.min(1,source+distance);
      line(svg,X(source),y,X(outgoing),y,vacuum,3.2);
      if(source+distance>=1)line(svg,l,y,X(source+distance-1),y,vacuum,3.2);
      if(Math.abs(source+distance-1)<1e-8){point(svg,r,y,vacuum,5);point(svg,l,y,vacuum,5);}else point(svg,X((source+distance)%1),y,vacuum,5);
    } else point(svg,X(source+(obs-source)*direct),y,matter,5);
    for(const [u,name] of [[obs,'Observer'],[source,'Galaxy']]){
      node(svg,'circle',{cx:X(u),cy:y,r:font*.36,fill:'#111111',stroke:ink,'stroke-width':2});
      word(svg,X(u),y-font*.95,name,font,ink,'middle');
    }
    const chevron=(u,d,color)=>{const x=X(u);line(svg,x-d*5,y-4,x,y,color,2);line(svg,x-d*5,y+4,x,y,color,2)};
    if(direct>.7)chevron(.41,-1,matter);
    if(periodic && p>.5)chevron(.84,1,vacuum);
    if(periodic && p>.85)chevron(.12,1,vacuum);
  }

  window.historyScenes = [
    {
      key:'normalized-power-law',title:'One clock and one tangent for all the histories',
      tex:String.raw`\frac{a}{a_0}=\left(1+\frac{\tau}{\beta}\right)^\beta,\quad \beta=\frac{2}{3(1+w)}`,
      draw:(s,w,h,p)=>histories(s,w,h,p,false)
    },
    {
      key:'matched-expansion-histories',title:'Radiation, dust, coasting and vacuum at the same Hubble rate',
      tex:String.raw`w=-1:\qquad H=H_0,\qquad \frac{a}{a_0}=e^{\tau}`,
      draw:(s,w,h,p)=>histories(s,w,h,p,true)
    },
    {
      key:'density-cosmic-time',title:'Two different fluids share a time exponent',
      tex:String.raw`\rho(t)=\frac{1}{6\pi G(1+w)^2t^2}`,
      draw:densities
    }
  ];
  window.topologyScenes = [
    {
      key:'euclidean-light-path',title:'What does spatial flatness tell us about a light path?',
      tex:String.raw`K=0,\qquad \boldsymbol{x}\in\mathbb{R}^3`,
      draw:(s,w,h,p)=>topology(s,w,h,p,false)
    },
    {
      key:'periodic-boundary',title:'Where does the ray go next?',
      tex:String.raw`K=0,\qquad x\sim x+L`,
      duration:1500,draw:(s,w,h,p)=>topology(s,w,h,p*.35/.57,true)
    },
    {
      key:'periodic-light-path',title:'Two directions can lead to one galaxy',
      tex:String.raw`K=0,\qquad x\sim x+L`,
      duration:1250,draw:(s,w,h,p)=>topology(s,w,h,(.35+.22*p)/.57,true)
    }
  ];
})();
