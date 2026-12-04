(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const xMin = .72, xMax = 2.72, equilibrium = 1.5, displaced = 1.55;
  const runTime = 4.5;
  const potential = x => -.5 / x - 2 * x * x / 27;

  // Integrate dτ/dx = sqrt(27x/(4x+12))/(x−3/2) on the outgoing x>3/2 branch.
  function flightPrimitive(x) {
    const u = Math.sqrt(x / (x + 3)), v = Math.sqrt(3) * u;
    return 3 * Math.sqrt(3) * Math.atanh(u) + 1.5 * Math.log(Math.abs((v - 1) / (v + 1)));
  }
  const below=1.45, crunch=-flightPrimitive(below);
  function position(tau,initial=displaced) {
    if(tau===0)return initial;
    const outward=initial>equilibrium;
    if(!outward&&tau>=crunch)return 0;
    let left=outward?initial:0, right=outward?xMax:initial;
    const target=flightPrimitive(initial)+tau;
    for(let i=0;i<45;i++){
      const mid=(left+right)/2;
      if((flightPrimitive(mid)<target)===outward)left=mid;
      else right=mid;
    }
    return (left+right)/2;
  }
  const sample=(end,initial)=>Array.from({length:241},(_,i)=>{
    const time=end*i/240;return [time,position(time,initial)];
  });
  const history={duration:runTime,crunch,outward:sample(runTime,displaced),
    inward:sample(crunch,below),inwardSize:time=>position(time,below)};
  function el(parent, tag, attrs, value) {
    const n = document.createElementNS(NS, tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    if(value !== undefined) n.textContent = value;
    parent.appendChild(n);
    return n;
  }
  function polygon(group, pts, attrs) {
    return el(group,'polygon',{points:pts.map(pt=>pt.map(q=>q.toFixed(2)).join(',')).join(' '),...attrs});
  }
  function stroke(group, pts, color, weight, opacity = 1, dash = '') {
    return el(group,'polyline',{points:pts.map(pt=>pt.map(q=>q.toFixed(2)).join(',')).join(' '),
      fill:'none',stroke:color,'stroke-width':weight,'stroke-opacity':opacity,'stroke-dasharray':dash,'stroke-linecap':'round','stroke-linejoin':'round'});
  }
  function gradient(defs,id,kind,attrs,stops) {
    const g=el(defs,kind,{id,...attrs});
    for(const [offset,color,opacity=1] of stops) el(g,'stop',{ offset,'stop-color':color,'stop-opacity':opacity });
  }

  // Local x is the only physical coordinate. The sculpture's transverse depth is extruded for legibility.
  function makeStage(w,h) {
    const group=document.createElementNS(NS,'g'),defs=el(group,'defs',{});
    const narrow=w/h<1.12, H=Math.min(h,w*(narrow?1.03:.65)), yo=(h-H)/2;
    const font=Math.max(12,Math.min(23,w/46,H/22)), radius=Math.max(7,Math.min(w*.021,H*.04));
    const project=(x,z,v=potential(x))=>[
      w*(.108+.79*(x-xMin)/(xMax-xMin)+.087*z),
      yo+H*(.347+1.76*(-.5-v)-.19*z)
    ];
    const slice=(z)=>Array.from({length:101},(_,i)=>project(xMin+(xMax-xMin)*i/100,z));
    gradient(defs,'ridge-cast','radialGradient',{},[[0,'#000',.84],[.68,'#030909',.49],[1,'#111111',0]]);
    gradient(defs,'ridge-face','linearGradient',{x1:'0%',y1:'0%',x2:'5%',y2:'100%'},[[0,'#25433f'],[.43,'#172c2b'],[.83,'#102020'],[1,'#0b1516']]);
    gradient(defs,'ridge-glaze','linearGradient',{x1:'0%',y1:'0%',x2:'0%',y2:'100%'},[[0,'#d6fff4',.20],[.28,'#bdf3e8',.025],[.67,'#031c20',.06],[1,'#02181c',.35]]);
    gradient(defs,'ridge-ball','radialGradient',{cx:'28%',cy:'22%',r:'84%',fx:'29%',fy:'20%'},
      [[0,'#fff8de'],[.17,'#ffe7a7'],[.45,'#eab270'],[.72,'#a86537'],[.88,'#694424'],[1,'#ba8752']]);
    gradient(defs,'ridge-contact','radialGradient',{},[[0,'#071310',.94],[.44,'#0b1916',.62],[1,'#112b25',0]]);

    el(group,'ellipse',{cx:w*.51,cy:yo+H*.81,rx:w*.48,ry:H*.083,fill:'url(#ridge-cast)'});
    const front=slice(-.5), back=slice(.5);
    const floor=(x,z)=>[project(x,z)[0],yo+H*(.79-.19*z)];
    polygon(group,[...front,floor(xMax,-.5),floor(xMin,-.5)],{fill:'url(#ridge-face)'});
    polygon(group,[project(xMax,-.5),project(xMax,.5),floor(xMax,.5),floor(xMax,-.5)],{fill:'#152825'});
    stroke(group,[floor(xMin,-.5),floor(xMax,-.5),floor(xMax,.5)],'#56665c',1,.46);

    // Parallel strips encode directional diffuse lighting from the left. A second glaze
    // grades the transverse depth. Both leave the mathematically computed profile intact.
    for(let i=0;i<80;i++) {
      const a=xMin+(xMax-xMin)*i/80,b=xMin+(xMax-xMin)*(i+1)/80,m=(a+b)/2;
      const slope=1/(2*m*m)-4*m/27;
      const lambert=(.9*slope+.37)/Math.hypot(1,1.3*slope);
      const f=Math.min(1,Math.max(0,.18+lambert*.86));
      const color='rgb('+[32+91*f,78+87*f,75+76*f].map(Math.round).join(',')+')';
      polygon(group,[project(a,-.5),project(b,-.5),project(b,.5),project(a,.5)],{fill:color,stroke:color,'stroke-width':.65});
    }
    polygon(group,[...front,...back.slice().reverse()],{fill:'url(#ridge-glaze)'});
    for(let i=1;i<24;i++) {
      const x=xMin+(xMax-xMin)*i/24;
      stroke(group,[project(x,-.5),project(x,.5)],'#beddd0',i%4===0?1.1:.65,i%4===0?.24:.13);
    }
    for(const z of [-.25,.25]) stroke(group,slice(z),'#c3e0d3',.75,.14);
    stroke(group,back,'#b2d6c8',1.45,.58);
    stroke(group,front,'#b6dace',2,.76);
    stroke(group,front.map(([x,y])=>[x,y+3]),'#0c2525',1,.85);
    stroke(group,slice(0),'#b2caba',1,.25);
    // The face is cut at a constant height; dimensionless a increases to the right.
    const arrowY=floor(xMax,-.5)[1]-H*.029;
    const arrowStart=w*.63, arrowEnd=w*.805;
    {
      stroke(group,[[arrowStart,arrowY],[arrowEnd,arrowY],[arrowEnd-5,arrowY-3]],'#b3c1b3',1,.82);
      el(group,'text',{x:arrowStart-6,y:arrowY+font*.24,fill:'#bdc8bc','font-size':font*.84,'font-family':'system-ui,sans-serif','text-anchor':'end'},'Scale factor');
    }
    // The fixed crest mark appears on both a stationary model and its neighboring trajectory.
    const crest=project(equilibrium,0), lip=project(equilibrium,.5);
    stroke(group,[project(equilibrium,-.5),lip],'#efe0af',1.5,.8,'3 4');
    const leader=[lip[0]-w*.032,lip[1]-H*.073];
    stroke(group,[[lip[0],lip[1]-1],leader,[leader[0]-w*.028,leader[1]]],'#d6cdac',1,.82);
    el(group,'text',{x:leader[0]-w*.033,y:leader[1]+font*.27,fill:'#e8e2c9','font-size':font,'font-family':'system-ui,sans-serif','text-anchor':'end'},'Static radius');
    return {group,project,radius,crest};
  }

  let cached=null;
  function draw(svg,w,h,p,moving) {
    if(!cached||cached.w!==w||cached.h!==h)cached={w,h,...makeStage(w,h)};
    svg.appendChild(cached.group);
    const tau=moving?runTime*Math.max(0,Math.min(1,p)):0;
    const x=moving?position(tau):equilibrium;
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Mechanical analogy. '+(moving?'Outward perturbation, ':'Static equilibrium, ')+'scale factor in matter units '+x.toFixed(3)+'. The height is effective potential.');
    const [cx,cy]=cached.project(x,0),r=cached.radius;
    if(moving) {
      const trace=Array.from({length:49},(_,i)=>cached.project(displaced+(x-displaced)*i/48,0));
      stroke(svg,trace,'#ffdd98',Math.max(1.8,r*.13),.87);
      el(svg,'ellipse',{cx:cached.crest[0],cy:cached.crest[1],rx:r*.43,ry:r*.18,fill:'#fff0c4','fill-opacity':.86});
    }
    el(svg,'ellipse',{cx:cx+r*.35,cy:cy+r*.06,rx:r*1.63,ry:r*.35,fill:'url(#ridge-contact)'});
    el(svg,'circle',{cx,cy:cy-r*.90,r,fill:'url(#ridge-ball)',stroke:'#edcf9a','stroke-width':.55});
    el(svg,'ellipse',{cx:cx-r*.30,cy:cy-r*1.24,rx:r*.15,ry:r*.073,fill:'#fff9df','fill-opacity':.8});
  }

  function phase(p,from,to){
    const t=Math.max(0,Math.min(1,(p-from)/(to-from)));return t*t*(3-2*t);
  }
  function board(svg,w,h,p){
    const narrow=w<650, move=phase(p,1,1.65), zoom=1-(narrow?.36:.62)*move;
    const cx=w*(.5+(narrow?0:-.30)*move),cy=h*(.5+(narrow?-.36:-.14)*move);
    const ridge=el(svg,'g',{transform:'translate('+cx+' '+cy+') scale('+zoom+') translate('+(-w/2)+' '+(-h/2)+')'});
    const elapsed=runTime*phase(p,0,1);
    draw(ridge,w,h,elapsed/runTime,p>0);
    if(p>0){
      const H=Math.min(h,w*(w/h<1.12?1.03:.65));
      const ty=cy+H*.42*zoom+14;
      el(svg,'text',{x:cx,y:ty,fill:'#ffc77a','text-anchor':'middle','font-size':narrow?13:19},
        'Δt/cₘ = '+elapsed.toFixed(2)+'   ·   a/cₘ = '+position(elapsed).toFixed(2));
    }
    document.getElementById('rail').style.setProperty('--evidence-opacity',phase(p,3.08,4));
    const opacity=phase(p,1.65,1.99);if(!opacity)return;
    const gx=narrow?0:w*.4, gy=narrow?h*.35:0;
    const graph=el(svg,'g',{transform:'translate('+gx+' '+gy+')',opacity});
    window.drawStabilityHistory(graph,w-gx,h-gy-(narrow?55:0),history,phase(p,2,3));
  }

  window.interludeScenes=[
    {key:'balance-table',title:'Can the scale factor balance here?',full:true,track:'ridge',phase:0,
      notes:'The preceding potential maximum has become a tactile relief. Read horizontal distance as scale factor x = a/cₘ and the height as V(x) = −1/(2x) − 2x²/27. The width of the relief only gives a view of the profile. It has no cosmological meaning. The camera, zero point, and vertical exaggeration stay fixed. Wrase, Eq. (13), Figure 5.\n\nThe gold marker rests at x = 1.50, the exact static solution for K = +1 and Λcₘ² = 4/9. Its velocity and acceleration are both zero. Leave it here as long as desired. Ask what would happen in a universe prepared just to its right with the small outward speed allowed by the same energy.',
      draw:board},
    {key:'balance-departure',title:'A nearby universe moves away from the summit',full:true,track:'ridge',phase:1,duration:5000,
      notes:'A separate neighboring solution starts at x = 1.55 with positive dx/dτ and the same energy −1/2. The crest mark stays at 1.50. A five-second reveal spans Δτ = 4.5 in matter-length units τ = t/cₘ, with c = 1. The display eases playback near the endpoints. The gold trace holds each visited position. Look for increasing displacement from the crest and a drop in potential. Wrase, Eq. (13), Figure 5.\n\nThe marker follows the Friedmann energy constraint using the exact outgoing speed (x−3/2)√[(4x+12)/(27x)] and inversion of its analytic time integral. It represents a cosmic scale factor. No rolling inertia, friction, or motion along the width enters the calculation. The next time plot keeps the outward endpoint at precisely this time. Pause there before adding the inward neighbor.',
      draw:board},
    {key:'balance-history',title:'Locate the ridge endpoint in cosmic time',full:true,track:'ridge',phase:2,
      notes:'Follow the amber ball into the inset. On the graph find the matching amber point at Δt/cₘ = 4.50, a/cₘ = 2.36. The full curve uses exactly the same outward trajectory from 1.55 as the moving ball. The horizontal dashed level is the stationary solution at 1.50. Ask what the other side of the ridge predicts before advancing.',draw:board},
    {key:'static-instability',title:'Try a small inward displacement',full:true,track:'ridge',phase:3,duration:2100,
      notes:'Keep the gold outward orbit and its endpoint fixed. The dashed mint orbit starts at 1.45 with the inward velocity allowed by the same Friedmann energy. The same exact time integral gives the opposite branch. It ends at a = 0 at finite time, before the 4.50 endpoint of the outward solution. The model ends at that singularity. The exactly static solution stays at 1.50.',draw:board},
    {key:'static-instability-reading',title:'Why the static solution is unstable',full:true,track:'ridge',phase:4,
      tex:String.raw`\delta\ddot a=\Lambda\,\delta a\quad\text{(linear order)}`,
      notes:'The acceleration perturbation has the sign of the displacement near equilibrium. The linearized equation has a growing mode. The plotted curves solve the full nonlinear constraint, including well beyond the linear regime. Wrase, Equation 13 and Figure 5.',draw:board}
  ];
})();
