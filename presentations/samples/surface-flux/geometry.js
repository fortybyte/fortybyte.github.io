/* Reproducible vector artwork. All geometry is generated from model.js:
   one orthographic roof camera, its analytical ground footprint and a unit hemisphere.
   The only pseudo-random texture is the deterministic cover's rain and glints. */
(function(root){
'use strict';
const {pi,rad,plane,dome,balance,clamp,add,mul}=Flux;
const tau=2*pi, sin=Math.sin,cos=Math.cos;
const ground='#111111',ink='#f2f0e9',muted='#bdbbb5',teal='#86d8ca',gold='#ffd54a',pink='#f5a4bf',red='#ff806b';
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>'rgb('+[0,1,2].map(i=>Math.round(lerp(a[i],b[i],t))).join(',')+')';
const frac=x=>x-Math.floor(x), rnd=i=>frac(Math.sin(i*91.765+13.04)*17263.632),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const point=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const vec=(p,dx,dy)=>[p[0]+dx,p[1]+dy];
function painter(c){
  const begin=a=>{c.beginPath();a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))};
  const path=(a,color,w=2,dash=[])=>{if(!a.length)return;begin(a);c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.setLineDash([])};
  const line=(a,b,color,w,dash)=>path([a,b],color,w,dash);
  const poly=(a,color,edge,w=1.5)=>{begin(a);c.closePath();c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
  const disk=(p,r,color,edge,w=1.6)=>{c.beginPath();c.arc(...p,Math.max(.01,r),0,tau);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
  const alpha=(t,fn)=>{if(t<.002)return;c.save();c.globalAlpha*=clamp(t,0,1);fn();c.restore()};
  const clip=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()};
  const label=(p,str,col=ink,size=30,align='center')=>{c.save();c.font='600 '+size+'px "Fira Sans",sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=7;c.strokeStyle=ground;c.strokeText(str,...p);c.fillStyle=col;c.fillText(str,...p);c.restore()};
  // Draw hats and subscripts explicitly so labels never rely on platform fallback fonts.
  function vectorLabel(at,v,col,size,sub='',hat=false){
    label(at,v,col,size);
    if(hat){const [x,y]=at;path([[x-7,y-11],[x,y-16],[x+7,y-11]],col,2.7)}
    if(sub)label(vec(at,15,9),sub,col,size*.67);
  }
  function arrow(a,b,color,w=3,head=12){
    const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);
    if(n<1.7)return;
    const ux=dx/n,uy=dy/n,h=Math.min(head,n*.5),e=vec(b,-h*ux,-h*uy);
    line(a,point(e,b,.32),color,w);
    poly([b,vec(e,-.46*h*uy,.46*h*ux),vec(e,.46*h*uy,-.46*h*ux)],color)
  }
  const lin=(a,b,stops)=>{const g=c.createLinearGradient(...a,...b);stops.forEach(([v,col])=>g.addColorStop(v,col));return g};
  const aura=(p,r,color)=>{const g=c.createRadialGradient(...p,0,...p,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(17,17,17,0)');c.fillStyle=g;c.fillRect(p[0]-r,p[1]-r,r*2,r*2)};
  function camera(ox,oy,s,beta,elev){
    return (x,y,z)=>[ox+s*(cos(beta)*x-sin(beta)*y),oy-s*((sin(beta)*x+cos(beta)*y)*sin(elev)+cos(elev)*z)]
  }
  // The same raised seam appears in the cover, the rotation and the signed-flux construction.
  function panel(v,t,other=false){
    if(other)v={...v,opening:0,tilt:Math.min(v.tilt,60)};
    const x0=v.ox+(other?778:0),y0=v.oy,s=v.scale,phi=v.beta,el=v.elev;
    const p=camera(x0,y0,s,phi,el),g=plane(v.tilt,other?1:v.stretch,v.u,v.sign>=0?1:-1);
    const {d,h,span}=g;
    const e=other?pink:teal,edge=other?pink:gold;
    const A=p(0,0,0),B=p(d,0,h),C=p(d,1,h),D=p(0,1,0),corners=[A,B,C,D];
    const offset=-.275,shadow=[p(0,0,offset),p(d,0,offset),p(d,1,offset),p(0,1,offset)];
    const at=(x,y)=>p(d*x,y,h*x);
    const sign=v.sign<0?-1:1;
    const tested=plane(v.tilt);
    let witness=null,patch=null,baseProjection=null;
    alpha(v.opening,()=>{
      // Stainless rails, reflection and a bolted lower brace distinguish the physical canopy.
      const seam=point(A,B,.418);
      aura(vec(seam,-14,-156),552,'rgba(53,108,116,.31)');
      const bands=lin([0,590],[0,863],[[0,'rgba(28,47,51,0)'],[.46,'rgba(25,43,46,.67)'],[1,'rgba(17,17,17,0)']]);
      c.fillStyle=bands;c.fillRect(389,577,1240,334);
      c.fillStyle=lin([389,0],[776,0],[[0,ground],[1,'rgba(17,17,17,0)']]);c.fillRect(389,577,395,334);
      for(let i=0;i<95;i++){
        const x=626+rnd(i)*998,y=619+Math.pow(rnd(i+34),.5)*259;
        alpha(rnd(i+3)*.26,()=>line([x,y],[x+17+32*rnd(i+33),y-3],teal,.8));
      }
      // Distant streaks come from a fixed projectile field. They do not encode a rate.
      for(let i=0;i<224;i++){
        const x=580+rnd(i)*975,y=frac(rnd(i*3+11)+t*.45)*965-70,l=7+Math.pow(rnd(i+721),3)*54;
        const falloff=clamp((x-560)/420,0,1);
        alpha((.08+.42*rnd(i+620))*falloff,()=>{
          line([x,y],[x,y+l],i%5?'#70aaa6':'#d3f4e5',.55+1.8*rnd(i+332));
          if(i%9===0)disk([x,y+l+2],1.1+rnd(i+50)*1.8,'#9dd2c8');
        });
      }
      const feet=[[0,.05,0],[d,.05,h],[d,.95,h],[0,.95,0]];
      for(const [x,y,z] of feet.slice().reverse()){
        const start=p(x,y,z),end=p(x,y,-.39);
        line(start,end,'#080d11',19);line(start,end,'#4b6066',11);line(vec(start,-3,0),vec(end,-3,0),'#80a8af',1.6);
        line(vec(end,-14,2),vec(end,14,-3),'#689099',7);
        const signX=x===0?1:-1;
        line(p(x,y,z-.13),p(x+.10*signX,y,z+.10*signX*Math.tan(v.tilt*rad)),'#60888f',6);
        for(let j=0;j<8;j++){let tx=end[0]+rnd(j+5)*18-9;alpha(.22*(8-j)/8,()=>line([tx-8,end[1]+10+6*j],[tx+6,end[1]+10+6*j],teal,2))}
      }
    });
    alpha(v.projection*(1-v.side),()=>{
      // Outline and hatch the actual projection of this roof, not the area of the roof material.
      poly(shadow,other?'rgba(245,164,191,.16)':'rgba(134,216,202,.16)',e,2.8);
      for(let i=.05;i<1;i+=.08)line(p(d*i,0,offset),p(d*i,1,offset),other?'#915c70':'#49817c',1.1);
      corners.forEach((pt,i)=>line(pt,shadow[i],i===1?edge:'#8a8e8b',1.8,[5,6]));
      line(shadow[0],shadow[1],edge,4);
      alpha(v.witness,()=>{
        // One faint complete calibration square at the same scale in both camera views.
        // The right roof covers its whole base; the left shadow leaves an empty strip.
        const whole=[p(0,0,offset),p(1,0,offset),p(1,1,offset),p(0,1,offset)];
        if(other&&tested.d<.999){
          const extra=[p(tested.d,0,offset),whole[1],whole[2],p(tested.d,1,offset)];
          poly(extra,'rgba(255,213,74,.24)','rgba(255,213,74,.79)',2);
          for(let q=.10;q<.95;q+=.12)line(p(tested.d,q,offset),p(1,q,offset),'#bb9b58',1.5);
        }
        path(whole.concat([whole[0]]),muted,2.6,[7,7]);
      });
    });
    alpha(v.side,()=>{
      const y=A[1]+lerp(61,-offset*s,v.baseCue);
      line([A[0]-48,y],[A[0]+s+49,y],'#4b514f',2);
      line(A,[A[0],y+14],muted,2,[4,7]);
      line(B,[B[0],y+13],edge,2,[4,7]);
      line([A[0],y],[B[0],y],edge,5*(1-.56*v.baseCue));
      alpha(v.baseCue,()=>{
        baseProjection={start:[A[0],y],end:[B[0],y],width:d};
        line(baseProjection.start,baseProjection.end,teal,4,[10,7]);
        line(A,baseProjection.start,teal,2,[6,7]);line(B,baseProjection.end,teal,2,[6,7]);
      });
      for(let i=0;i<=10;i++){const x=A[0]+s*i/10;line([x,y+5],[x,y+(i%5?11:19)],'#9b9c95',1.3)}

    });
    alpha((1-v.side)*v.projection*.85,()=>{
      // Equal reference width on the ground; moving hatch spans only the true projected width.
      line(shadow[0],p(1,0,offset),'#858581',1.7,[4,7]);
      for(let j=0;j<=8;j++){
        const top=p(j/8,0,offset);
        line(top,vec(top,0,j%4?7:13),j/8<=d+1e-7?e:muted,j%4?1.4:2.7)
      }
    });
    const clipRain=(fn)=>{
      let bx=v.twin>.6?x0-268:x0-298,by=v.twin>.6?121:44;
      if(v.opening>0)by=lerp(by,-36,v.opening);
      clip(Math.max(34,bx),by,Math.min(1540-bx,Math.max(550,s*1.55)),Math.max(10,(v.twin>.6?648:744)-by),fn);
    };
    alpha(1-v.side,()=>{
      // Three translucent lips reveal panel thickness on the cover and retire for derivations.
      const dz=3+13*v.opening, bevel = pt=>vec(pt,0,dz);
      poly([A,B,bevel(B),bevel(A)],'#1e3637','#627a80');
      poly([A,bevel(A),bevel(D),D],'#1c2a31','#566868');
      const normalGlass=lin(A,C,[[0,other?'#3f2834':'#163c3f'],[.55,other?'#694051':'#215454'],[1,other?'#32232d':'#153032']]);
      poly(corners,normalGlass,e,2.4);
      alpha(v.opening,()=>{
        poly(corners,lin(D,B,[[0,'#193e47'],[.2,'#45828a'],[.48,'#1b5465'],[.64,'#2f6673'],[.8,'#123944'],[1,'#194b52']]));
        for(let x=.005;x<1;x+=.01){
          alpha(.04+.13*Math.pow(cos(x*2*pi*8),2),()=>line(at(x,0),at(x,1),'#dcfffb',2))
        }
        for(let i=0;i<435;i++){
          const u=rnd(i+300),w=rnd(728+i),where=at(u,w),v=.35+1.7*rnd(i+900);
          alpha(.11+.50*rnd(i+615),()=>{
            line(where,at(Math.max(0,u-.016*rnd(i+1)),w),'#d4f2ef',.4+rnd(9+i)*1.2);
            if(i%4===0){
              disk(vec(where,1.25,1.5),v+1,'rgba(0,13,18,.65)');
              disk(where,v,'#b3d5ca');
            }
          });
        }
      });
      for(let i=1;i<8;i++){
        const q=i/8;
        alpha(.34+.23*v.opening,()=>{line(at(q,0),at(q,1),e,1.3);line(at(0,q),at(1,q),e,1.2)});
        alpha(v.opening,()=>{line(at(0,q),at(1,q),'#092834',5);line(vec(at(0,q),0,-1.6),vec(at(1,q),0,-1.6),'#7db6bd',1.5);
        for(let j=1;j<4;j++)disk(at(j/4,q),3.3,'#51808a','#c0d6db',1)});
      }
      alpha(v.opening,()=>{
        for(let i=0;i<53;i++){
          let u=.025+.95*rnd(2*i+12),w=.025+.95*rnd(2*i+34),active=frac(t*.93+rnd(4*i+55));
          alpha((1-active)*.84,()=>{path(seq(31,j=>at(u+.021*active*cos(j*pi/15),w+.018*active*sin(j*pi/15))),'#e4ffff',1.2);
           if(active<.37)line(at(u,w),vec(at(u,w),0,-13*sin(active/.37*pi)),'#fff',1.6)});
        }
      });
      line(B,C,e,2.5);line(D,C,e,2.7);line(A,D,e,2.5)
    });
    alpha(v.paths*(1-v.through)*(1-.50*v.witness),()=>clipRain(()=>{
      for(let i=0;i<10;i++)alpha(i===7?1-v.witness:1,()=>{
        const x=(i+.5)/10,hit=x<=d+1e-7;
        const end=hit?p(x,0,x*h/Math.max(d,1e-8)):p(x,0,-.27);
        let topY=(v.twin>.6?160:88)+i%2*4;
        const col=hit?e:'#666c6b';
        if(topY+12<end[1]){path([[end[0],topY],end],col,1.7,hit?[]:[3,7]);arrow([end[0],topY+2],[end[0],Math.min(topY+35,end[1])],col,2.1,9)}
        if(hit)disk(end,4.4,ground,e,2.4)
      })
    }));
    alpha(v.rain*(1-.74*v.paths),()=>clipRain(()=>{
      const n=v.opening>.02?118:53;
      for(let i=0;i<n;i++){
        const xx=rnd(i*7+7), yy=v.side>.8?0:rnd(5*i+23),
              pos=xx<=d+1e-7?p(xx,yy,h*xx/Math.max(1e-8,d)):p(xx,yy,-.27),
              len=8+12*rnd(i*11+77), dist=frac(t*.7+rnd(i+212))*554;
        if(xx>d&&v.opening>.2)continue;
        const y=pos[1]-dist;
        const op=clamp((y-(v.twin>.5?115:20))/85,0,1);
        alpha((xx<=d?.76:.29)*op,()=>{line([pos[0],y],[pos[0],y-len],xx<=d?'#a6eee6':'#9ca7a8',1.7+v.opening*.8);
          if(dist<45&&xx<d)disk(pos,1.5+dist*.04,ink)});
      }
    }));
    alpha(v.witness,()=>{
      // Show the same test lane at the same x and y in both panels. Readers can
      // turn down the tilt: the very same drop then intersects both roof designs.
      const x=.75,y=0,hit=x<=d+1e-8;
      const contact=hit?h*x/Math.max(d,1e-8):offset;
      const end=p(x,y,contact),begin=[end[0],Math.min(145,end[1]-26)];
      line(begin,end,ground,8);
      line(begin,end,hit?gold:'#c0a46c',hit?4.4:3.7,hit?[]:[9,8]);
      arrow(begin,vec(begin,0,Math.min(44,end[1]-begin[1])),gold,3.6,15);
      disk(end,9.3,ground,gold,3.4);if(hit)disk(end,4.1,gold);
      witness={x,y,hit,contact,begin,end};
    });
    alpha(v.patch,()=>{
      // Four matching parameter corners; the lower rectangle represents dx dy,
      // while the upper parallelogram represents the tilted material patch dS.
      const box=[[.53,.17],[.77,.17],[.77,.42],[.53,.42]];
      const lower=box.map(([x,y])=>p(d*x,y,offset));
      const upper=box.map(([x,y])=>at(x,y));
      for(const j of [0,1,2])line(lower[j],upper[j],'#e7c766',1.6,[5,7]);
      poly(lower,'rgba(255,213,74,.41)',gold,3);
      poly(upper,'rgba(238,223,172,.16)','#f5db8f',2.1);
      const tip=point(lower[1],lower[2],.5),labelPt=vec(tip,83,30);
      line(tip,vec(labelPt,-32,0),gold,2);
      label(labelPt,'dA',gold,31);label(vec(labelPt,29,8),'xy',gold,19);
      patch={box,lower,upper,label:labelPt};
    });
    line(A,B,edge,4.7+2.8*v.opening);
    disk(A,5.5,edge);disk(B,5.5,edge);
    alpha(v.dim*v.side,()=>{
        const y=A[1]+61;
        label([(A[0]+B[0])/2,y+35],'w',edge,32);
        label(vec(point(A,B,.55),-30*sin(v.tilt*rad),-34*cos(v.tilt*rad)),'1 m',ink,31);
        if(v.tilt>12){
          const theta=v.tilt*rad;
          line(A,vec(A,131,0),'#737774',1.8,[3,5]);
          path(seq(44,j=>vec(A,86*cos(theta*j/43),-86*sin(theta*j/43))),muted,2.8);
          label(vec(A,118*cos(theta*.5),-118*sin(theta*.5)),'θ',ink,30);
        }
      });
    alpha(v.lengths,()=>{
      // Resolve the sloped seam into the physical one-metre run and m-metre rise.
      const E=p(d,0,0);
      line(A,E,ink,2.4,[6,6]);line(E,B,ink,2.4,[6,6]);
      if(h>.16)path([p(d-.08,0,0),p(d-.08,0,.08),p(d,0,.08)],ink,2.1);
      label(vec(point(A,E,.54),0,25),'1',ink,30);
      label(vec(point(A,D,.53),-24,17),'1',ink,30);
      label(vec(point(E,B,.5),32,0),'m',gold,30);
    });
    alpha(v.edges,()=>{
      arrow(A,B,gold,5,21);arrow(A,D,pink,5,21);
      vectorLabel(vec(point(A,B,.45),36,14),'r',gold,32,'x');
      vectorLabel(vec(point(A,D,.52),-31,20),'r',pink,32,'y')
    });
    alpha(v.axes*(1-v.side),()=>{
      const org=[119,669];
      arrow(org,vec(org,69,-11),muted,2,11);arrow(org,vec(org,-32,-28),muted,2,11);arrow(org,vec(org,0,-65),muted,2,11);
      label(vec(org,84,-11),'x',muted,23);label(vec(org,-45,-28),'y',muted,23);label(vec(org,0,-81),'z',muted,23)
    });
    // A true side view makes tangency testable, with an adjustable family of parallel trajectories.
    alpha(v.through,()=>{
      const norm=Math.hypot(v.u,2),dx=v.u/norm,dy=2/norm;
      const mid=point(A,B,.5);
      const midX=mid[0],midY=mid[1],sx=dy,sy=-dx;
      clip(84,66,660,639,()=>{
        for(let i=-6;i<=6;i++){
          if(!i)continue;
          const base=vec(mid,i*53*sx,i*53*sy),a=vec(base,-445*dx,-445*dy),b=vec(base,445*dx,445*dy);
          line(a,b,'#253d3d',1.6,[5,9]);
          for(let j=0;j<4;j++){
            const k=(frac(t*.30+j*.25+rnd(i))-.5)*905;
            const m=vec(base,k*dx,k*dy);
            alpha(.63,()=>arrow(m,vec(m,30*dx,30*dy),teal,2.4,10))
          }
        }
      });
      // The point where flow meets the plane is shared by both arrows.
      line(A,B,edge,5.5);
      const o=[112,682];arrow(o,vec(o,64,0),muted,2,11);arrow(o,vec(o,0,-62),muted,2,11);
      label(vec(o,82,0),'x',muted,24);label(vec(o,0,-79),'z',muted,24)
    });
    // Uniform F and n are defined at every location on the plane. In the wind study
    // two station markers keep both vectors visible even when they are parallel.
    const atNormal=.5+.155*v.through,atFlow=.5-.165*v.through;
    const normalAt=[d*atNormal,.5,h*atNormal],flowAt=[d*atFlow,.5,h*atFlow];
    const nStart=p(...normalAt),fStart=p(...flowAt);
    let nEnd=null,fEnd=null,nLabel=null,fLabel=null;
    alpha(v.normal,()=>{
      const vN=g.normal;
      let unit=v.side>.5?135:119;
      if(v.edges>.8)unit=91*g.span;
      const q=add(normalAt,mul(vN,unit/s*Math.abs(v.sign)));
      nEnd=p(...q);
      line(nStart,nEnd,'#102020',9);
      arrow(nStart,nEnd,pink,5,19);
      if(Math.abs(v.sign)>.32){
        nLabel=vec(nEnd,g.normal[0]<-.2?-18:22,sign>0?-20:15);
        vectorLabel(nLabel,v.edges>.5?'N':'n',pink,31,'',v.edges<=.5)
      }
    });
    alpha(v.force,()=>{
      // Scale the diagram's arrow, not the field. Keep the largest control
      // endpoint within the clear staging area as the display letterboxes.
      const len=lerp(62,54,v.through);
      const q=add(flowAt,mul(g.F,len/s));
      fEnd=p(...q);
      line(fStart,fEnd,'#102020',9);
      arrow(fStart,fEnd,teal,5,19);
      fLabel=vec(fEnd,v.u<-.4?-17:23,21);
      label(fLabel,'F',teal,31)
    });
    alpha(v.normal,()=>disk(nStart,6.2,ink,'#182322',2));
    alpha(v.force,()=>disk(fStart,6.2,ink,'#182322',2));
    // An engraved chevron registers the same seam across the physical cover,
    // the first prediction, and the rotation. It does not modify the ideal edge.
    let notch=null;
    if(!other){
      const k=v.opening*4,where=point(A,B,.418),length=Math.hypot(B[0]-A[0],B[1]-A[1]),
            dx=(B[0]-A[0])/length,dy=(B[1]-A[1])/length;
      const a=vec(where,-(9+k)*dx,-(9+k)*dy),b=vec(where,(9+k)*dx,(9+k)*dy),
            apex=vec(where,(9+k)*dy,-(9+k)*dx);
      line(a,b,'#182322',8+k*.4);path([a,apex,b],gold,3.5+k*.16);
      notch={centre:where,apex};
    }
    return {A,B,C,D,d,h,span,normal:g.normal,phi:g.phi,notch,witness,patch,baseProjection,
      arrows:{normal:{from:nStart,to:nEnd,label:nLabel},flow:{from:fStart,to:fEnd,label:fLabel}}};
  }
  function hemisphere(v,t,second=false){
    const cx=v.dcx+(second?754:0),cy=v.dcy,R=v.radius;
    const elevation=.307,beta=0;
    const p=camera(cx,cy,R,beta,elevation),on=(z,a)=>p(...dome(z,a,v.lambda).n);
    const swirl=second?0:v.swirl, painted=second?1:v.paint, flow=second?1:v.shell;
    const z0=balance(v.lambda).z0;
    const circle=(z,a=0,b=tau,n=88)=>seq(n+1,i=>on(z,lerp(a,b,i/n)));
    const rim=circle(0);
    function field(az,z,isSwirl,scale=1,w=2.3,col=teal){
      const q=dome(z,az,v.lambda,isSwirl);
      const start=p(...q.n),end=p(...add(q.n,mul(q.F,scale)));
      arrow(start,end,col,w,w*4.6);
      return [start,end]
    }
    // First draw the missing disk, then let the boundary settle exactly onto its rim.
    const distance=(1-v.cap)*.34;
    alpha(v.cap,()=>{
      const disc=seq(120,i=>p(cos(tau*i/120),sin(tau*i/120),-distance));
      poly(disc,'#45363a',pink,2.7);
      for(let i=-.8;i<=.801;i+=.2){
        const q=Math.sqrt(Math.max(0,1-i*i));
        line(p(i,-q,-distance),p(i,q,-distance),'#845c67',1.2)
      }
    });
    // A semi-transparent shell: latitude strips are parameterized by height, not polar angle.
    // Teal is outward and pink is inward when the signed field is exposed.
    const N=56;
    for(let i=0;i<N;i++){
      const za=i/N,zb=(i+1)/N,zz=(za+zb)/2;
      const q=v.lambda-2*zz, strength=Math.min(1,Math.abs(q));
      const shade=Math.floor(22+34*zz);
      const base=[shade*.69,shade*1.28,shade*1.35];
      const target=q>0?[37+25*strength,97+82*strength,94+73*strength]:[107+89*strength,62+28*strength,79+37*strength];
      const color=blend(base,target,painted);
      const band=circle(za,pi,2*pi,52).concat(circle(zb,2*pi,pi,52));
      alpha(.92-.46*v.volume-.47*v.disk,()=>poly(band,color,color,1));
      const rear=circle(za,0,pi,52).concat(circle(zb,pi,0,52));
      alpha(.20,()=>poly(rear,color,color,.8));
    }
    alpha(.84,()=>{
      path(circle(0,0,pi),v.cap>.5?pink:'#67908e',2,[6,8]);
      for(let j=1;j<=6;j++)path(circle(j/7,pi,tau),painted>.5?'#afd2ca':'#467676',1.2);
      for(let j=1;j<12;j++){
        const a=pi+j*pi/12;
        path(seq(40,i=>on(sin(i*pi/78),a)),painted>.5?'#92bebb':'#528b87',1.3)
      }
      const sphereEdge=seq(121,i=>{
        const p0=-.002+pi*i/120;
        return [cx+R*cos(p0),cy-R*sin(p0)]
      });
      path(sphereEdge,teal,2.7);path(circle(0,pi,tau),v.cap>.45?pink:teal,3.4)
    });
    // Illumination cue, no unrelated imagery.
    alpha(v.volume,()=>{
      for(let j=0;j<62;j++){
        const az=tau*rnd(381+j),r=Math.sqrt(rnd(503+j))*.92;
        const q=[r*cos(az),r*sin(az),Math.sqrt(1-r*r)*rnd(762+j)];
        disk(p(...q),1.5+rnd(521+j)*2,teal);
      }
      const p0=p(0,0,0),p1=p(.96,0,0);line(p0,p1,ink,2.6,[6,4]);label(vec(point(p0,p1,.5),0,-21),'1',ink,27)
    });
    alpha(swirl,()=>{
      // G=(-y,x,0) has closed circular trajectories and zero speed at the pole.
      for(let j=0;j<6;j++){
        const z=.09+j*.16;
        for(let k=0;k<5;k++){
          const a=frac(.11*t+k/5+.18*j)*tau;
          alpha(sin(a)<0?.95:.24,()=>{
            const tail=seq(11,l=>on(z,a-.27+.025*l));
            path(tail,teal,2.8);arrow(tail[8],on(z,a+.044),teal,3.2,12)
          })
        }
      }
    });
    alpha(flow*(1-v.probe*.75)*(1-v.disk*.82),()=>{
      for(const z of [.114,.408,.69,.909]){
        const count=z>.8?4:6;
        for(let j=0;j<count;j++){
          const a=pi+(j+.5)*pi/count;
          const q=dome(z,a,v.lambda);
          let color=painted>.5?(q.density<0?pink:teal):'#b6e2dc';
          const radius=.127;
          field(a,z,false,radius,2.75,color);
          disk(p(...q.n),3.1,color);
        }
      }
    });
    alpha(v.disk,()=>{
      const mid=p(0,0,-distance),end=p(0,0,-distance-.56);
      line(mid,end,'#171315',10);
      arrow(mid,end,pink,4.8,19);vectorLabel(vec(end,25,1),'n',pink,30,'D',true);
      for(const x of [-.60,-.32,.32,.60]){
        const q=p(x,0,-distance),end=p(x+v.lambda*x*.14,0,-distance-.28);
        arrow(q,end,teal,3.4,14)
      }
    });
    if(painted>.01&&z0>0&&z0<1)alpha(painted,()=>{
      path(circle(z0,0,pi),gold,2,[5,8]);path(circle(z0,pi,tau),gold,3.7)
    });
    alpha(second?0:v.point,()=>{
      const z=v.z;
      // Choose a visible silhouette point when possible. A radial probe then sits in
      // the camera plane, preserving projected right angles even at the equator.
      const az=Math.asin(clamp(z*Math.tan(elevation)/Math.sqrt(Math.max(1e-12,1-z*z)),0,1));
      const q=dome(z,az,v.lambda,swirl>.5),o=p(...q.n);
      const tracer=painted>.9&&Math.abs(z-z0)<.002?gold:ink;
      path(circle(z,0,pi),tracer,1.5,[4,8]);path(circle(z,pi,tau),tracer,3.2);
      const end=p(...mul(q.n,1.21));
      line(o,end,ground,8);
      arrow(o,end,gold,4.5,16);vectorLabel(vec(end,18,-11),'n',gold,29,'',true);
      if(swirl>.044||flow>.044)alpha(Math.max(swirl,flow),()=>{
        const fEnd=p(...add(q.n,mul(q.F,swirl>.5?.51:.225)));
        line(o,fEnd,ground,9);
        arrow(o,fEnd,teal,4.6,16);
        if(Math.hypot(o[0]-fEnd[0],o[1]-fEnd[1])>4)label(swirl>.5?vec(fEnd,-14,-17):vec(fEnd,19,7),swirl>.5?'G':'F',teal,29)
      });
      disk(o,7,ink,ground,2)
    });
    alpha(v.density,()=>{
      const x=cx+R+62,b=cy,top=b-R*cos(elevation);
      line([x,b],[x,top],muted,2);
      [[0,'0'],[.5,'½'],[1,'1']].forEach(([z,str])=>{
        const y=lerp(b,top,z);line([x-7,y],[x+7,y],ink,2);
        label([x+16,y],str,ink,27,'left')
      });
      label([x,top-28],'z',ink,25);
      const lo=on(.5,0);line(lo,[x-8,(b+top)/2],gold,2.3,[5,8]);
      label([cx-95,cy-133],'−',ink,40);label([cx-95,cy+8],'+',ink,40)
    });
  }
  function draw(v,t){
    c.save();
    c.fillStyle=ground;c.fillRect(0,0,1600,900);c.lineCap='round';c.lineJoin='round';
    let anchor;
    alpha(v.roof,()=>{
      anchor=panel(v,t,false);
      alpha(v.twin,()=>{const second=panel(v,t,true);if(anchor)anchor.comparison=second});
    });
    alpha(v.dome,()=>{
      hemisphere(v,t,false);alpha(v.twoDome,()=>hemisphere(v,t,true));
    });
    c.restore();
    return anchor
  }
  return draw
}
root.paintScene=painter;
})(window);
