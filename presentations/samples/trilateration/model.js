/* All positions in cm, in a fictional planar sewing jig. The origin is the
   middle of the rail. Positive y points up. Angles are controls, not readings. */
window.Jig = (() => {
  "use strict";
  const rad = deg => deg * Math.PI / 180, clamp = (x,a=0,b=1) => Math.min(b, Math.max(a,x));
  const mix = (x,y,t) => x+(y-x)*t, ease = t => (t=clamp(t),t*t*(3-2*t));
  const phase = (x,a,b) => ease((x-a)/(b-a)), near = (a,b=0) => Math.abs(a-b)<1e-9;
  const dot = (p,q) => p[0]*q[0]+p[1]*q[1], add=(p,q) => [p[0]+q[0],p[1]+q[1]], mul=(p,x) => [p[0]*x,p[1]*x];
  const distance = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
  const point = (t,r) => [Math.cos(rad(t))*r,Math.sin(rad(t))*r];
  const O=[0,0], sites={U:[0,5],R:[5,0],D:[2,2],E:[2,-2]};
  const joint = (r,s,d,deg=0) => {
    if (!(r>0 && s>0 && d>=0)) throw new RangeError("Positive threads, nonnegative spacing only.");
    const u=point(deg,1), n=[-u[1],u[0]], A=mul(u,-d/2), B=mul(u,d/2);
    const solve = (count,why,points=[],h=0,foot=O)=>({A,B,u,n,count,why,points,h,foot});
    if (d===0) return r===s ? solve(Infinity,"coincident") : solve(0,"concentric");
    if (d<Math.abs(r-s)) return solve(0,"inside");
    if (d>r+s) return solve(0,"outside");
    const x=(r*r-s*s)/(2*d), foot=mul(u,x);
    if (near(d,r+s)||near(d,Math.abs(r-s))) return solve(1,near(d,r+s)?"external":"internal",[foot],0,foot);
    const h=Math.sqrt(Math.max(0,r*r-(x+d/2)**2));
    return solve(2,"pair",[add(foot,mul(n,h)),add(foot,mul(n,-h))],h,foot);
  };
  const fits = (d,r,e) => Math.abs(d-r)<=e+1e-10;
  function trial(cand,C,e=0) {
    if(cand.length!==2) throw new RangeError("Two discrete alternatives required.");
    const lengths=cand.map(p=>distance(p,C)), ranges=lengths.map(x=>[Math.max(0,x-e),x+e]);
    const gap=Math.abs(lengths[0]-lengths[1]), margin=gap-2*e;
    const lo=Math.max(ranges[0][0],ranges[1][0]), hi=Math.min(ranges[0][1],ranges[1][1]);
    return {lengths,ranges,gap,margin,distinguishes:margin>1e-10,overlap:margin>1e-10?null:[lo,hi]};
  }
  function probe(y) {
    const lengths = [Math.hypot(4,y),Math.hypot(4,y),Math.abs(.75-y)], reports = [5,5,3];
    const errors = lengths.map((v,i)=>Math.abs(v-reports[i]));
    return {lengths,errors,ok:errors.every(x=>x<=.5+1e-10)};
  }
  const controls={
    4:['Direction',0,360,1,38,'°'],
    15:['Peg spacing',0,12,.25,11,' cm'],
    17:['Peg spacing',0,8,.25,4,' cm'],
    20:['C along the rail',-3,3,.25,2,' cm'],
    23:['Reading at C',0,2,1,0,' cm',[1,3,7]],
    26:['Error limit',0,1,.1,.5,' cm'],
    29:['Height of C',0,2.5,.25,.75,' cm'],
    34:['Height of probe',-4.5,4.5,.25,2.75,' cm'],
    36:['Rail angle',0,90,90,90,'°'],
    37:['Socket',0,2,1,2,'',['U','R','D']],
    38:['Error limit',.5,2.25,.005,1.5,' cm'],
    41:['Rail angle',0,90,1,25,'°'],
    42:['Rail angle',0,180,1,125,'°'],
    46:['Rail angle',0,180,1,33,'°'],
    47:['Inspect socket',0,2,1,0,'',['?', 'D', 'E']]
  };
  const fresh = ()=>Object.fromEntries(Object.entries(controls).map(([n,c])=>[n,c[4]]));
  function nice(x,d=2) {
    if (Math.abs(x)<.5*10**(-d)) x=0;
    return Number(x.toFixed(d)).toString().replace('-','−');
  }
  function value(n,x) {
    const c=controls[n]; if(!c) return '';
    return (c[6]?c[6][Math.round(x)]:nice(x,3))+c[5];
  }
  function stop(n,v) {
    const early=n<=4, swivel=n>=35, h=n===1?44:n===2?34:n<=3?394:n===4?360+v[4]:360+v[4];
    const spacing=n===14?10:n===15?v[15]:n===16?2:n===17?v[17]:n===18?5:8;
    const C=n<=20?[n===20?v[20]:0,0]:n<=24?[0,4]:n<=28?[0,.5]:n===29?[0,v[29]]:[0,.75];
    const rot=n===36?v[36]:n===40?45:n===41?v[41]:n===42?v[42]:n===43?45:n===44?8:n===45?0:n===46?v[46]:n>=47?135:0;
    const e=n===26?v[26]:n===38?v[38]:n>=35?1.5:n>=25?.5:0;
    const pos= n===37?['U','R','D'][Math.round(v[37])]:n===36?'U':'D';
    const site=swivel?sites[pos]:C;
    return {
      d:spacing, r:5, s:n>=16&&n<=18?2:5, theta:rot, rho:h,
      originX:n===1?215:early?414:411,originY:n===1?671:387,
      k:n===1?137:early?57:n<=12?40:n<=15?33:n<=18?39:n<=26?40:n<35?38:n<47?52:59,
      focus:n===1?1:0,face:n===1||n===47?1:0,
      aShift:early?4:0,
      circleA:n>=3&&n<=34?1:0, circleB:n>=6&&n<=34?1:0,
      seenB:n>=5&&n!==25?1:0, sweep:n<=4?1:0, rail:n>=5&&n!==25?1:0,
      axis:n>=9&&n<=12?1:0, triangle:n===7||n===8?1:0,flip:n===7?1:-1,
      labelled:n>=7&&n<=12||n>=19&&n<=24||n>=27&&n<=31||swivel?1:0,
      rA:(n===25||n===26||n>=32&&n<=34)?e:0, rB:(n===26||n>=32&&n<=34)?e:0,
      showC:(n>=19&&n<=24||n>=27&&n<=34||swivel&&n!==35)?1:0,
      cx:site[0],cy:site[1], e, site:pos,
      showE:n>=43?1:0, sockets:n===35||n===37?1:0, plate:swivel?1:0,
      cBand:n>=31&&n<=34?1:0, probe:n===34?v[34]:3.75, showProbe:n===34?1:0,
      read:n===23?[1,3,7][v[23]]:n===31?3:0,
      witnesses:n===33?1:0, ruler:n>=9&&n<=12?1:0,
      Cthreads:n>=19&&n<=24||n>=27&&n<=31||swivel&&n!==35&&n!==47?1:0,
      Ethreads:n>=43&&n<=46?1:0,
      visual:n<48?1:0,
      folds:n===8?1:0,
      marker:n>=6&&n<=24||n>=27&&n<=31||swivel?1:0,
      radials:n>=44&&n<=45?1:0,
      film:n===47?v[47]:0
    };
  }
  /* The entire drawing, labels, controls and equations share this single clock. */
  function pose(time,v) {
    time=clamp(time,1,48);
    const i=Math.floor(time), j=Math.ceil(time), t=time-i, a=stop(i,v), b=stop(j,v), p={};
    for (const k of Object.keys(a)) p[k]=typeof a[k]==='number'?mix(a[k],b[k],ease(t)):t<.5?a[k]:b[k];
    const on=(q,x,y)=>mix(a[q],b[q],phase(t,x,y));
    if(time>=26&&time<=27&&v[26]===0)p.marker=1;
    p.i=i;p.j=j;p.time=time;p.t=t;p.index=t<.5?i:j;p.choice=v;
    if(i===1&&j===2) {p.face=on('face',.25,.92);p.focus=on('focus',.06,.91);}
    if(i===2&&j===3) {p.rho=on('rho',.02,.93);p.circleA=(p.rho-34)/360;}
    if(i===4&&j===5) {p.sweep=on('sweep',0,.38);p.seenB=on('seenB',.42,.97);}
    if(i===5&&j===6) {p.circleB=on('circleB',0,.88);p.marker=on('marker',.48,.99);}
    if(i===7&&j===8) {p.flip=Math.cos(Math.PI*ease(t));p.folds=Math.sin(Math.PI*ease(t));}
    if(i===15&&j===16||i===18&&j===19||i===26&&j===27&&v[26]!==0) p.marker=on('marker',.67,1);
    if(i===34&&j===35) {p.showC=on('showC',0,.24);p.showProbe=on('showProbe',0,.24);p.circleA=on('circleA',0,.35);p.circleB=on('circleB',0,.35);p.cBand=on('cBand',0,.35);p.plate=on('plate',.28,1);p.sockets=on('sockets',.45,1);p.marker=on('marker',.55,1);}
    if(i===47&&j===48) p.visual=on('visual',0,.52);
    p.sol=joint(p.r,p.s,p.d,p.theta);
    p.A=add(p.sol.A,[p.aShift,0]);p.B=p.sol.B;p.C=[p.cx,p.cy];p.E=sites.E;
    p.end=add(p.A,point(p.rho,p.r));
    if (p.sol.count===2) {p.P=p.sol.points[0];p.Q=p.sol.points[1];p.atC=trial(p.sol.points,p.C,p.e);p.atE=trial(p.sol.points,p.E,p.e);}
    p.holdAlpha=i===j?1:t<.5?1-phase(t,.04,.43):phase(t,.57,.96);
    return p;
  }
  return {clamp,mix,ease,phase,near,dot,add,mul,distance,point,sites,O,joint,fits,trial,probe,nice,controls,fresh,value,stop,pose,rad};
})();
