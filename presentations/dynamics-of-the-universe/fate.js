(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const dust = '#ffc77a', vacuum = '#74d7c5', ink = '#eeeae0', gray = '#b2b0a9';
  const clamp = p => Math.max(0, Math.min(1, p));
  const pi = Math.PI;
  const curves = [
    { k: -1, name: 'Open', dash: '' },
    { k: 0, name: 'Flat', dash: '8 5' },
    { k: 1, name: 'Closed', dash: '2 4' }
  ];

  function add(parent, tag, attrs, value) {
    const node = document.createElementNS(NS, tag);
    for (const [name, val] of Object.entries(attrs)) node.setAttribute(name, val);
    if (value !== undefined) node.textContent = value;
    parent.appendChild(node);
    return node;
  }
  function label(svg, x, y, value, size, color = ink, anchor = 'start') {
    return add(svg, 'text', {x, y, fill:color, 'font-size':size,
      'font-family':'system-ui, sans-serif', 'text-anchor':anchor}, value);
  }
  function line(svg, x1, y1, x2, y2, color, dash = '') {
    return add(svg, 'line', {x1, y1, x2, y2, stroke:color, 'stroke-dasharray':dash});
  }
  function dot(svg, x, y, color, radius) {
    return add(svg, 'circle', {cx:x, cy:y, r:radius, fill:'#111111', stroke:color, 'stroke-width':2});
  }
  function chart(svg, w, h, options) {
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',options.access);
    const f = Math.max(12, Math.min(21, h/16, w/38));
    const left = Math.max(42, w*.08), right=w-Math.max(f*4.9,w*.115);
    const top = f*2.9, bottom = h-f*3.45;
    const {domain,range} = options;
    const X = x=>left+(x-domain[0])/(domain[1]-domain[0])*(right-left);
    const Y = y=>bottom-(y-range[0])/(range[1]-range[0])*(bottom-top);
    label(svg,left,f*1.3,options.ordinate,f);
    for (const [y,word] of options.yTicks) {
      line(svg,left,Y(y),right,Y(y),'#393a37','2 5');
      label(svg,left-f*.47,Y(y)+f*.28,word,f*.86,gray,'end');
    }
    line(svg,left,bottom,right,bottom,'#72746e');
    for (const [x,word] of options.xTicks) {
      line(svg,X(x),bottom,X(x),bottom+4,'#72746e');
      label(svg,X(x),bottom+f*1.34,word,f*.86,gray,'middle');
    }
    label(svg,(left+right)/2,h-f*.28,options.abscissa,f*.95,gray,'middle');
    return {svg,X,Y,left,right,top,bottom,f};
  }
  function plot(g, pairs, color, dash = '') {
    const d = pairs.map(([x,y],i)=>(i?'L':'M')+g.X(x).toFixed(2)+' '+g.Y(y).toFixed(2)).join(' ');
    return add(g.svg,'path',{d,fill:'none',stroke:color,'stroke-width':Math.max(2,g.f*.16),
      'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash});
  }
  function sample(lo,hi,fn) {
    return Array.from({length:201},(_,i)=>{const x=lo+(hi-lo)*i/200; return [x,fn(x)];});
  }

  // x=a/c_m and tau=t/c_m with c=1. Invert the exact conformal-time parametrizations.
  function dustSize(k, tau) {
    if (tau<=0 || (k===1 && tau>=pi)) return 0;
    if (k===0) return (1.5*tau)**(2/3);
    let lo=0, hi=k===1?2*pi:4;
    for (let i=0;i<36;i++) {
      const eta=(lo+hi)/2;
      const time=k===1?(eta-Math.sin(eta))/2:(Math.sinh(eta)-eta)/2;
      if(time<tau) lo=eta; else hi=eta;
    }
    const eta=(lo+hi)/2;
    return k===1?(1-Math.cos(eta))/2:(Math.cosh(eta)-1)/2;
  }
  const histories=curves.map(({k})=>sample(0,pi,t=>dustSize(k,t)));
  function dustHistory(svg,w,h,p,afterTurn) {
    const g=chart(svg,w,h,{
      access:'Dust universes with fixed matter constant and zero cosmological constant. Time and size in matter-length units. The closed model reaches maximum size one at time pi over two.',
      domain:[0,pi],range:[0,4.9],xTicks:[[0,'0'],[pi/2,'π/2'],[pi,'π']],yTicks:[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4']],
      ordinate:'Scale factor  a / cₘ',abscissa:'Cosmic time  t / cₘ   (c = 1)'
    });
    const tau=pi/2*(afterTurn?1+clamp(p):clamp(p));
    line(svg,g.X(pi/2),g.Y(0),g.X(pi/2),g.Y(1),'#969485','3 4');
    curves.forEach((model,j)=>{
      const size=dustSize(model.k,tau);
      const points=histories[j].filter(([t])=>t<tau);
      points.push([tau,size]);
      plot(g,points,dust,model.dash);
      if(tau>.3) {
        const offset=model.k===1&&size<.1?-g.f*.55:g.f*.28;
        dot(svg,g.X(tau),g.Y(size),dust,Math.max(2.5,g.f*.17));
        if (afterTurn || p>.85) label(svg,g.X(tau)+g.f*.45,g.Y(size)+offset,model.name,g.f*.88,ink);
      }
    });
    if(afterTurn || p>.98) dot(svg,g.X(pi/2),g.Y(1),dust,g.f*.32);
  }

  const potential=x=>-1/(2*x);
  const criticalPotential=x=>potential(x)-2*x*x/27;
  function dustPotential(svg,w,h,p) {
    const g=chart(svg,w,h,{
      access:'Dust potential versus scale factor. The closed energy level crosses the potential at one. Open and flat levels stay above it at all finite positive sizes.',
      domain:[.25,3],range:[-2.05,.7],xTicks:[[.5,'0.5'],[1,'1'],[2,'2'],[3,'3']],
      yTicks:[[-2,'−2'],[-1,'−1'],[-.5,'−0.5'],[0,'0'],[.5,'0.5']],
      ordinate:'Effective potential and energy  (c = 1)',abscissa:'Scale factor  a / cₘ'
    });
    curves.forEach(({k,name,dash})=>{
      const y=g.Y(-k/2);
      line(svg,g.left,y,g.right,y,'#afafa9',dash);
      label(svg,g.right+g.f*.4,y+g.f*.28,name,g.f*.88);
    });
    plot(g,sample(.25,3,potential),dust);
    label(svg,g.X(2.82),g.Y(potential(2.82))+g.f*1.08,'Dust',g.f*.86,dust,'end');
    // The marked state advances along the closed expanding branch up to its turnaround.
    const x=dustSize(1,.09+(pi/2-.09)*clamp(p));
    line(svg,g.X(x),g.Y(-.5),g.X(x),g.Y(potential(x)),dust,'3 3');
    dot(svg,g.X(x),g.Y(potential(x)),dust,g.f*.33);
    if(p>.92) label(svg,g.X(1)+g.f*.55,g.Y(-.5)+g.f*1.28,'Turnaround',g.f*.9,dust);
  }
  function staticPotential(svg,w,h,p) {
    const g=chart(svg,w,h,{
      access:'Positive vacuum energy adds a downward quadratic potential. At critical tuning the maximum touches the closed-universe energy at size 1.5.',
      domain:[.68,2.8],range:[-.8,-.43],xTicks:[[.75,'0.75'],[1,'1'],[1.5,'1.5'],[2,'2'],[2.75,'2.75']],
      yTicks:[[-.8,'−0.8'],[-.7,'−0.7'],[-.6,'−0.6'],[-.5,'−0.5']],
      ordinate:'Effective potential and energy  (c = 1)',abscissa:'Scale factor  a / cₘ'
    });
    line(svg,g.left,g.Y(-.5),g.right,g.Y(-.5),'#b2b0a9','2 4');
    label(svg,g.right+g.f*.4,g.Y(-.5)+g.f*.3,'Closed',g.f*.88);
    // A scan across scale factor reveals a single fixed potential.
    plot(g,sample(.68,.68+2.12*clamp(p),criticalPotential),vacuum);
    if (p>.4) {
      dot(svg,g.X(1.5),g.Y(-.5),vacuum,g.f*.36);
      label(svg,g.X(1.5),g.Y(-.5)-g.f*.8,'Static',g.f*.95,vacuum,'middle');
    }
  }

  // Constrained, outward-going branches at the critical parameters. The factored
  // square root avoids cancellation around the double root x=3/2.
  const velocity=x=>(x-1.5)*Math.sqrt((4*x+12)/(27*x));
  function perturbedHistory(initial) {
    let x=initial;
    const duration=3, steps=240, dt=duration/steps;
    const points=[[0,x]];
    for(let i=1;i<=steps;i++){
      const v1=velocity(x), v2=velocity(x+dt*v1/2);
      const v3=velocity(x+dt*v2/2), v4=velocity(x+dt*v3);
      x+=dt*(v1+2*v2+2*v3+v4)/6;
      points.push([i*dt,x]);
    }
    return points;
  }
  const neighbors=[perturbedHistory(1.55),perturbedHistory(1.45)];
  function instability(svg,w,h,p) {
    const g=chart(svg,w,h,{
      access:'Two closed critical-universe solutions, one initially five hundredths above equilibrium moving outward and another below moving inward. Their separation grows with time.',
      domain:[0,3],range:[1.03,1.93],xTicks:[[0,'0'],[1,'1'],[2,'2'],[3,'3']],
      yTicks:[[1.1,'1.1'],[1.3,'1.3'],[1.5,'1.5'],[1.7,'1.7'],[1.9,'1.9']],
      ordinate:'Scale factor  a / cₘ',abscissa:'Time since perturbation  Δt / cₘ   (c = 1)'
    });
    line(svg,g.left,g.Y(1.5),g.right,g.Y(1.5),gray,'3 4');
    label(svg,g.right+g.f*.4,g.Y(1.5)+g.f*.28,'Static',g.f*.88);
    neighbors.forEach((points,i)=>{
      const count=1+Math.floor((points.length-1)*clamp(p));
      const visible=points.slice(0,count), [t,x]=visible[count-1];
      plot(g,visible,vacuum,i?'6 4':'');
      dot(svg,g.X(t),g.Y(x),vacuum,g.f*.22);
      if(p>.89) label(svg,g.X(t)+g.f*.4,g.Y(x)+g.f*.28,i?'Shrinks':'Grows',g.f*.88,vacuum);
    });
  }

  window.fateScenes=[
    {key:'dust-curvature',title:'Give the same dust three curvatures',
      tex:String.raw`\dot a^{\,2}=\frac{c_m}{a}-K,\qquad \Lambda=0`,
      notes:'Wrase, pp. 3–4, Eqs. (6) and (9), Figure 3. Keep the same positive matter constant cₘ in all three dust solutions. Set c = 1 and measure both cosmic time and the scale factor in units of cₘ. A dot denotes a cosmic-time derivative. Each curve emerges from the big-bang limit. Matter decelerates all three. The common early behavior separates as curvature matters.\n\nFollow the dotted closed branch, K = +1. At time πcₘ/2 its tangent is horizontal and its scale factor equals cₘ. Ask whether its next motion is expansion, contraction, or permanent rest. The solid open curve has K = −1 and the dashed flat curve K = 0.',
      draw:(svg,w,h,p)=>dustHistory(svg,w,h,p,false)},
    {key:'dust-turnaround',title:'Follow the closed branch through maximum size',
      tex:String.raw`\ddot a=-\frac{c_m}{2a^2}<0`,
      notes:'Keep the axes and marked turning point fixed. Wrase, Eq. (2) with p = 0 and Eq. (9), gives negative acceleration through turnaround. The closed branch therefore contracts and reaches the crunch at t = πcₘ. The open model expands without bound. Its speed tends to a positive constant.\n\nThe flat model has a proportional to t to the two-thirds power. Its expansion speed tends to zero only at infinite time. Every finite point on the expanding flat history still has positive speed. Ask what single test predicts whether a turnaround occurs.',
      draw:(svg,w,h,p)=>dustHistory(svg,w,h,p,true)},
    {key:'dust-potential',title:'Read the same turnaround as an energy crossing',
      tex:String.raw`\tfrac12\dot a^2+V(a)=-\tfrac K2,\qquad V=-\frac{c_m}{2a}`,
      notes:'Wrase, Eq. (10), Figure 4. Change the horizontal axis from time to scale factor. Vertical position now measures effective potential or the constant mechanical-analogy energy. Their gap E − V is half the squared expansion speed. Follow the closed state along the potential until that gap vanishes at a/cₘ = 1. This is the marked turnaround from the preceding history. Sizes to its right would require negative squared speed.\n\nRead the flat energy line at zero. The dust potential approaches it from below and never reaches it at finite scale. The open line lies higher still. A universe permanently at rest would require both zero speed and zero acceleration. Where would the potential need to touch the energy line?',
      draw:dustPotential},
    {key:'einstein-static',title:'A static closed universe sits at the summit',
      tex:String.raw`V=-\frac{c_m}{2a}-\frac{\Lambda a^2}{6},\qquad a_E=\Lambda^{-1/2}`,
      notes:'Wrase, Eqs. (11)–(13), Figure 5. Introduce positive vacuum energy and zoom the axes to the closed level. Keep cₘ fixed and choose Λcₘ² = 4/9. The displayed potential then reaches −1/2 at its maximum, a_E/cₘ = 3/2. Here the constraint permits zero speed and the force, minus the slope, vanishes. The matter density equals twice the vacuum density. The closed universe can remain at that size.\n\nTrace a small displacement to either side and predict the direction of acceleration. The maximum allows a static solution while also making it sensitive to homogeneous perturbations.',
      draw:staticPotential},
    {key:'static-instability',title:'Nearby allowed histories separate',
      tex:String.raw`\delta\ddot a=\Lambda\,\delta a\quad\text{(linear order)}`,
      notes:'Return to cosmic time; the central horizontal line carries the static summit into this view. Wrase, Eq. (13) and Figure 5. Keep the same curvature, matter constant and cosmological constant. Start at a/cₘ = 1.55 and 1.45 with the allowed small velocities pointing away from equilibrium. These histories integrate the full Friedmann constraint. Their time origin is the chosen neighboring initial state. No curve departs spontaneously from the exactly static solution.\n\nThe acceleration has the same sign as the displacement: above the balance point vacuum drives further expansion, below it matter accelerates contraction. Linearization gives the displayed equation, which admits an exponentially growing mode. An arbitrarily close allowed initial state can therefore leave the neighborhood of the static solution.',
      draw:instability}
  ];
})();
