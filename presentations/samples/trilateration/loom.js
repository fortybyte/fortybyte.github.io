/* Original procedural drawing. Brass wheel, grooved iron, twisted threads and
   plate marks are vector paths, small fixed seeded scratches and gradients. */
window.Loom=(()=>{
  "use strict";
  const {mix,clamp,phase,point,near,add,mul,distance,dot,sites,rad,nice,trial,probe}=Jig;
  const ground='#111111',white='#f2f0e9',muted='#bdbbb5',gold='#ffd54a',cool='#86d8ca',rose='#efabc6',red='#ff927d',rule='#494946',navy='#151817';
  const PI=Math.PI, tau=PI*2, fonts='"Fira Sans", Arial, sans-serif';
  const colors={ground,white,muted,gold,cool,rose,red,rule};
  function paint(g,p,log=null) {
    const {index:n,holdAlpha:ha,t,time,originX:cx,originY:cy,k,sol,A,B,C,P,Q,E}=p;
    const xy=([x,y])=>[cx+x*k,cy-y*k],O=[cx,cy],a=xy(A),b=xy(B),c=xy(C),e=xy(E),u=P&&xy(P),v=Q&&xy(Q);
    function layer(alpha,fn){if(alpha<.001) return;g.save();g.globalAlpha*=clamp(alpha);fn();g.restore();}
    const path=()=>g.beginPath();
    const fill=c=>{g.fillStyle=c;g.fill();};
    function stroke(c,w=2,dash=[]){g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([]);}
    const seg=(a,b,c,w=2,d=[])=>{path();g.moveTo(...a);g.lineTo(...b);stroke(c,w,d);};
    function circ(a,r,c,w=0,dash=[],start=0,sweep=tau) {
      if(r<=0||Math.abs(sweep)<.001)return;
      path();g.arc(...a,r,start,start+sweep,sweep<0);
      if(w)stroke(c,w,dash);else fill(c);
    }
    function poly(pts,color,lineWidth=0,dash=[]) {
      path();g.moveTo(...pts[0]);for(const r of pts.slice(1))g.lineTo(...r);g.closePath();
      if(lineWidth) stroke(color,lineWidth,dash);else fill(color);
    }
    function grad(x,y,z,q,stops) {const l=g.createLinearGradient(x,y,z,q);stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));return l;}
    function radial(x,y,r,stops){const l=g.createRadialGradient(x,y,0,x,y,r);stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));return l;}
    function txt(s,x,y,size=32,color=white,weight=400,align='left',tile=false,limit=undefined) {
      if(s===undefined||s===null||s==='')return;
      s=String(s);g.save();g.font=weight+' '+size+'px '+fonts;
      let width=g.measureText(s).width;
      if(limit&&width>limit){size=size*limit/width;g.font=weight+' '+size+'px '+fonts;width=g.measureText(s).width;}
      const l=x-width*(align==='center'?.5:align==='right'?1:0);
      if(log&&g.globalAlpha>.1)log.push({s,l,r:l+width,y,size,w:width,alpha:g.globalAlpha});
      g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
      if(tile){g.strokeStyle=ground;g.lineWidth=9;g.lineJoin='round';g.strokeText(s,x,y);}
      g.fillText(s,x,y);g.restore();
    }
    const tag=(s,x,y,c=white,size=27)=>txt(s,x,y,size,c,600,'center',true);
    const rim=(a,r,colors,width=4)=>circ(a,r,grad(a[0]-r,a[1]-r,a[0]+r,a[1]+r,colors),width);
    const brass=['#664221','#fede8a','#a67937','#ffe7a9','#805629','#f7bf54','#5d4123'];
    const steel=['#373838','#ddd4b4','#595c56','#eee2cb','#776b57','#bcbfb6','#333532'];
    function peg(a,r,col,inner=false) {
      let [x,y]=a;circ([x+r*.13,y+r*.2],1.08*r,'#060707');
      circ(a,r,grad(x-r,y-r,x+r,y+r,steel));circ(a,r*.88,'#191916');
      circ(a,r*.8,grad(x-r,y-r,x+r,y+r,['#9a9481','#343d3a','#1d2723']));
      circ(a,r*.88,col,clamp(r*.14,2,7));
      if(r>22) {
        circ(a,.64*r,'#09100d',r*.04);circ(a,.57*r,grad(x-r,y-r,x+r,y+r,brass));
        circ(a,.46*r,'#70562e',1.6);
        const m=r*.36;
        seg([x-m,y-m*.44],[x+m,y+m*.44],'#feedb3',r*.117);
        seg([x-m,y-m*.44+2],[x+m,y+m*.44+2],'#302410',r*.099);
      } else {circ(a,.32*r,col);if(inner)circ(a,.7*r,ground,r*.21,[3,4]);}
    }
    function eye(a,r,metal=1,col=gold) {
      const [x,y]=a;
      circ([x+r*.09,y+r*.16],r*.79,'#080706',r*.5);
      circ(a,r*.76,col,r*.45);circ(a,r*.49,ground);
      if(metal>.009)layer(metal,()=>{
        rim(a,.755*r,brass,.5*r);rim(a,.952*r,brass,.054*r);
        rim(a,.55*r,[...brass].reverse(),.11*r);circ(a,r*.495,'#191711',.037*r);
        circ(a,r*.835,'#6b451d',.015*r);circ(a,r*.84,'#fff3ba',.01*r);
        if(r>24) for(let h=0;h<84;h++){let q=h*tau/84;seg([x+Math.cos(q)*r*.87,y+Math.sin(q)*r*.87],[x+Math.cos(q)*r*.91,y+Math.sin(q)*r*.91],h%3?'#6c5025':'#f7c058',1);}
        circ(a,.669*r,'#ffeaa0',r*.03,[],3.74,.82);
      });
      const hh=(w,z)=>[x+r*w,y+r*z];
      poly([hh(-.13,-1.05),hh(.13,-1.05),hh(0,-.68)],ground);
      poly([hh(-.08,-1),hh(.08,-1),hh(0,-.78)],col);
    }
    function cord(a,b,width,c,detail,trim=0) {
      const len=distance(a,b)-trim;if(len<=.01)return;
      g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      seg([0,0],[len,0],c,width);
      layer(detail,()=>{
        const w=width;seg([0,w*.43],[len,w*.43],'#0f1716',w*1.17);
        seg([0,0],[len,0],grad(0,-w*.5,0,w*.5,['#223c37','#e3fff8','#5eaaa0','#32635e','#183e36']),w);
        for(let x=3;x<len-2;x+=Math.max(4,w*.47)) {
          path();g.moveTo(x-w*.22,-w*.465);g.bezierCurveTo(x+w*.18,-w*.42,x+w*.46,w*.12,x+w*.29,w*.44);stroke('#1a433dc9',w*.135);
          path();g.moveTo(x-w*.19,-w*.41);g.quadraticCurveTo(x+w*.19,-w*.34,x+w*.23,w*.1);stroke('#9dd9ca',w*.078);
        }
        for(let i=0;i<5;i++)seg([len-w*(i*.26+1.2),-w*.52],[len-w*(i*.26+1.2),w*.52],i%2?'#d5ad58':'#614627',w*.22);
      });g.restore();
    }
    function plate(center,r,angle,metal,orbit=true) {
      const [x,y]=center;
      circ(center,r+4,radial(x-r*.25,y-r*.5,1.75*r,['#292e2c','#232625','#141615','#111']));
      rim(center,r,metal>.8?brass:steel,metal*4+1.6);
      circ(center,r-5,'#0d0f0e',2);circ(center,.89*r,'#4d514e',1.1);
      circ(center,.84*r,'#3c403e',1.2);
      if(metal>.01)layer(metal,()=>{
        let seed=1511;
        const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
        for(let i=0;i<420;i++){
          const rr=r*Math.sqrt(random()),q=tau*random();
          circ(center,rr,i%2?'#ffffff0b':'#0000002d',random()*1.3+.5,[],q,random()*.37);
        }
        for(const rr of [.21,.213,.36,.57,.58,.838,.885,.893,.971])circ(center,rr*r,'#c6b77848',1.6);
        for(let j=0;j<8;j++){
          const q=j*tau/8+PI/8,t=[x+r*.86*Math.cos(q),y+r*.86*Math.sin(q)];
          circ(t,r*.016,'#0b0c0c');circ(t,r*.011,grad(t[0]-4,t[1]-4,t[0]+4,t[1]+4,steel));
          seg([t[0]-r*.007,t[1]+r*.002],[t[0]+r*.007,t[1]-r*.002],'#111',1.3);
        }
      });
      for(let h=0;h<360;h+=metal>.1?1:3){
        const q=rad(h),at=(m)=>[x+m*r*Math.cos(q),y+m*r*Math.sin(q)];
        seg(at(h%15?h%5?.956:.93:.9),at(.975),h%15?'#757367':'#cfbc8c',h%15?1:2.15);
      }
      if(orbit) {
        const q=-rad(angle);
        circ(center,.932*r,gold,3,[],0,q);
        poly([[.865,0],[.911,.016],[.911,-.016]].map(([u,v])=>[x+r*(Math.cos(q)*u-Math.sin(q)*v),y+r*(Math.sin(q)*u+Math.cos(q)*v)]),gold);
      }
    }
    function annulus(a,r,h) {
      path();g.arc(...a,r+h,0,tau);g.moveTo(a[0]+r-h,a[1]);g.arc(...a,r-h,0,tau,true);
    }
    function ring(a,r,h,c,d,show,vis=1,start=0) {
      layer(vis,()=>{
        if(h>.15) {
          annulus(a,r,h);g.fillStyle=c+'36';g.fill('evenodd');
          circ(a,r-h,c,2.4,d);circ(a,r+h,c,2.4,d);
        } else circ(a,r,c,3.2,d,start,-tau*show);
      });
    }
    function diamond(a,col,r=10) {
      const [x,y]=a,polyPt=[[x-r,y],[x,y-r],[x+r,y],[x,y+r]];
      poly(polyPt,ground);poly(polyPt,col,3);
    }
    function slotMark(a,r,secondary=false) {
      const [x,y]=a, col=secondary?white:gold;
      if(secondary){diamond(a,col,r+2);circ(a,3,col);return;}
      circ(a,r+1,ground);circ(a,r,col,3);circ(a,3,col);
    }
    function bar(a,b,r,col) {
      const D=distance(a,b);if(D<1)return;
      g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      seg([-r,0],[D+r,0],'#0f110f',r*.65);
      seg([-r,0],[D+r,0],grad(0,-r*.29,0,r*.29,['#79766b','#393a37','#262626','#4c4944']),r*.54);
      seg([-r,0],[D+r,0],col,2.1,[8,7]);g.restore();
    }
    function lineInfinite(deg,len,col,dash,w=2){const [dx,dy]=point(deg,len);seg([cx-dx,cy+dy],[cx+dx,cy-dy],col,w,dash);}
    function dim(x1,x2,y,label,col=muted) {
      if(x2-x1<1) {tag(label,(x2+x1)*.5,y,col);return;}
      seg([x1,y],[x2,y],col,1.8);for(const x of [x1,x2])seg([x,y-8],[x,y+8],col,1.8);
      tag(label,(x1+x2)*.5,y,col,25);
    }
    function crossed(a,r=15){const [x,y]=a;seg([x-r,y-r],[x+r,y+r],red,5);seg([x-r,y+r],[x+r,y-r],red,5);}
    const labels=[];
    function labelAt(T,s,col,alt=0) {
      const dir=Math.atan2(T[1]-cy,T[0]-cx);
      const beside=(s==='D'||s==='E')&&v&&distance(T,v)<39;
      if(beside)alt=-1.55;
      const list=[0,-.48,.48,-1.04,1.04,-1.57,1.57,2,-2,PI];
      const block=[a,b,u,v,p.showC>.5&&c,p.showE>.5&&e,...(p.sockets>.1?[xy(sites.U),xy(sites.R),xy(sites.D)]:[])].filter(Boolean);
      let Z;
      for(const offset of list) {
        Z=[T[0]+Math.cos(dir+offset+alt)*36,T[1]+Math.sin(dir+offset+alt)*36];
        if(block.every(t=>distance(t,Z)>30)&&labels.every(t=>distance(t,Z)>37)&&Z[1]>31&&Z[1]<735)break;
      }
      labels.push(Z);if(beside)seg(T,Z,col,1.5);tag(s,...Z,col,27);
    }
    function cellFrame() {
      layer(p.face*(1-p.plate),()=>plate(a,511*p.focus+207,p.rho,p.focus,false));
      layer(p.plate,()=>plate(O,5.94*k,p.theta,p.face));
      layer(p.rail,()=>{
        lineInfinite(p.theta,Math.min(k*8.85,370)*(1-p.plate)+5.55*k*p.plate,'#747571',[7,8],2);
        bar(a,b,26+8*p.plate,'#bbb8af');
      });
      layer(p.axis,()=>{
        lineInfinite(90,244,'#888a84',[],2.3);
        for(let j=-5;j<=5;j++)if(j)seg([cx-7,cy-j*k],[cx+7,cy-j*k],'#aba8a0',2);
        poly([[cx-6,cy-242],[cx+6,cy-242],[cx,cy-255]],muted);
        poly([[cx+345,cy-6],[cx+345,cy+6],[cx+358,cy]],muted);
      });
      // Filled overlap means membership, never a density or estimated position.
      const gain=1-.69*phase(time,18,19)+.69*phase(time,24,25)-.64*phase(time,26,27)+.64*phase(time,31,32);
      const gB=gain*(1-phase(time,24,25)) + gain*phase(time,25,26);
      const rs=sol.count===Infinity;
      ring(a,p.r*k,p.rA*k,cool,[],p.circleA,(time<3?1:Math.min(1,p.circleA))*gain,-rad(34));
      ring(b,p.s*k,p.rB*k,rose,rs?[8,12]:[13,8],p.circleB,(time<6?1:Math.min(1,p.circleB))*gB,0);
      if(p.rA>.01&&p.rB>.01)layer(Math.min(p.rA,p.rB)*7,()=>{
        annulus(a,p.r*k,p.rA*k);g.clip('evenodd');annulus(b,p.s*k,p.rB*k);g.clip('evenodd');
        g.fillStyle=time<30?'#ffd54ab0':'#f8f2d554';g.fillRect(0,0,825,810);
        layer(p.cBand*phase(time,32.08,32.82),()=>{annulus(c,3*k,.5*k);g.fillStyle='#ffcf26db';g.fill('evenodd');});
      });
      layer(p.cBand,()=>ring(c,3*k,.5*k,gold,[3,6],1,.9));
      if(n===23)layer(ha*.56,()=>{
        g.beginPath();g.rect(15,30,790,700);g.clip();
        circ(c,k*[1,3,7][p.choice[23]],gold,2.1,[3,6]);
      });
      layer(p.triangle,()=>{
        const z=xy([0,p.flip*3]);
        poly([a,b,z],'#ffd54a2b');
        seg(a,z,cool,5);seg(b,z,rose,5,[11,6]);eye(z,15);
        if(time>7&&time<8) layer(p.folds,()=>{seg([cx,cy-3*k],[cx,cy+3*k],gold,2,[2,6]);});
      });
      layer(p.sweep,()=>{
        const r=17+p.focus*80, T=xy(p.end);
        cord(a,T,4+p.focus*24,cool,p.focus,r*.78);
        eye(T,r,1);
      });
      layer(p.sockets,()=>{
        for(const [key,w] of Object.entries(sites))if(key!=='E') {
          const pos=xy(w);circ(pos,12,ground);circ(pos,11,muted,2.5,[4,4]);circ(pos,2,white);
        }
      });
      if (P&&Q) {
        layer(p.Cthreads,()=>{seg(c,u,gold,3);seg(c,v,gold,3,[6,7]);});
        if(n===47&&p.choice[47])layer(ha,()=>{const z=p.choice[47]===1?c:e;seg(z,u,gold,3);seg(z,v,gold,3,[7,6]);});
        layer(p.Ethreads,()=>{seg(e,u,white,2.7);seg(e,v,white,2.7,[6,7]);});
        layer(p.radials,()=>{
          lineInfinite(p.theta+90,k*4.28,white,[8,5]);
          for(const L of [C,E]){
            const z=xy(mul(sol.n,dot(sol.n,L))),h=xy(L);
            seg(O,h,L===C?gold:white,2.6);seg(z,h,L===C?gold:white,2.3,[3,5]);circ(z,6,L===C?gold:white);
          }
        });
      }
      layer(p.witnesses,()=>{
        const pts=[xy([0,3.75]),xy([0,-2.25])];
        for(const T of pts){seg(a,T,cool,2.5);seg(b,T,rose,2.5,[8,6]);seg(c,T,gold,2.8);eye(T,12);}
      });
      layer(p.showProbe,()=>{
        const z=xy([0,p.probe]),o=probe(p.probe),q=o.ok?gold:red;
        lineInfinite(90,4.8*k,muted,[3,7]);
        seg(a,z,cool,3);seg(b,z,rose,3,[8,6]);seg(c,z,gold,3);
        if(!near(p.probe,.75))eye(z,13,0,q);
        else circ(z,18,red,3);
      });
      const smallPeg=p.d===0?1:clamp(k*p.d/34,.27,1);
      peg(a,(14+56*p.focus+6*p.plate)*smallPeg,cool);
      layer(p.seenB,()=>peg(b,(14+6*p.plate)*smallPeg,rose,true));
      if(near(p.d)&&time>=13&&time<19)circ(a,18,cool,3);
      const eyeGap=(T)=>v&&time>=35?distance(T,v):100;
      const nearSocket=Math.min(p.showC>.5?eyeGap(c):100,p.showE>.5?eyeGap(e):100);
      function socket(T,second) {
        const gap=eyeGap(T),r=second?11:10;
        if(gap<32){const R=clamp(gap*.29,2.5,r);circ(T,R+.6,ground);circ(T,R,second?white:gold,Math.min(2.7,R*.54));}
        else slotMark(T,r,second);
      }
      layer(p.showC,()=>socket(c,false));layer(p.showE,()=>socket(e,true));
      if(sol.count===1)layer(p.marker,()=>eye(xy(sol.points[0]),13));
      if(P&&Q) {
        layer(p.marker,()=>{
          const gap=distance(u,v),r=clamp(gap*.22,5,14);
          if(n===23||n===31) {
            for(const [i,T] of [u,v].entries()){
              if(Jig.fits(p.atC.lengths[i],n===31?3:[1,3,7][p.choice[23]],n===31?.5:0))eye(T,r,1);else {circ(T,r,ground);crossed(T,r);}
            }
          } else {
            eye(u,r,1);if(nearSocket<32)circ(v,clamp(nearSocket*.31,2.5,12),gold);else diamond(v,gold,r+1);
          }
        });
      }
      // With a one-sixth cm gap the distinct hardware would merge on a
      // projector. Expand a local copy around the midpoint, not the whole board.
      if(v&&time>=42&&nearSocket<19&&(n!==47||p.choice[47]!==0))layer((1-phase(nearSocket,12,19))*ha,()=>{
        const socketCloser=eyeGap(c)<eyeGap(e),T=socketCloser?c:e,
          Z=[723,socketCloser?114:659],mid=[(v[0]+T[0])/2,(v[1]+T[1])/2],
          enlarge=M=>M.map((x,i)=>Z[i]+5*(x-mid[i]));
        seg(mid,Z,'#929082',1.6,[3,6]);circ(mid,18,'#bdbbb5',1.5);
        circ(Z,62,'#161918');rim(Z,62,steel,2);
        const X=enlarge(T),Y=enlarge(v);
        seg(X,Y,muted,1.7);slotMark(X,8,!socketCloser);diamond(Y,gold,10);
        const nx=(Y[1]-X[1])/distance(X,Y),ny=(X[0]-Y[0])/distance(X,Y);
        tag(socketCloser?'D':'E',X[0]+nx*24,X[1]+ny*24,socketCloser?gold:white,22);
        tag('Q',Y[0]+nx*24,Y[1]+ny*24,gold,22);
        tag('5×',Z[0]+83,Z[1],muted,23);
      });
      // Labels are registered to the present positions, including after a live edit.
      layer((1-phase(p.focus,0,.42))*p.visual,()=>{
        if(p.d*k<58&&time>=13&&time<19)tag('A, B',cx,cy+40,white);
        else if(time>=34.5){labelAt(a,'A',cool);labelAt(b,'B',rose);}
        else {
          tag('A',a[0],a[1]+39,cool);
          layer(p.seenB*(1-phase(time,24,25)+phase(time,25,26)),()=>tag('B',b[0],b[1]+39,rose));
        }
        if(P&&Q)layer(p.labelled,()=>{
          if(time<34.5){tag('P',u[0]-31,u[1]-21,gold);tag('Q',v[0]-32,v[1]+20,gold);}
          else {labelAt(u,'P',gold);labelAt(v,'Q',gold);}
        });
        if(time<34.5)layer(p.showC,()=>tag('C',c[0]+(C[0]>2.15?-34:34),c[1],gold));
        else {
          if(p.sockets>.01)layer(p.sockets,()=>{for(const key of ['U','R','D'])if(p.showC<.5||p.site!==key)labelAt(xy(sites[key]),key,muted);});
          layer(p.showC*ha,()=>labelAt(c,p.site,gold));
          layer(p.showE,()=>labelAt(e,'E',white));
        }
      });
      layer(ha,()=>{
        if(n>=2&&n<=4){const y=xy(mul(p.end,.54));tag('5 cm',...y,cool,29);}
        if(n===5||n===6||n===13||n===14||n===16||n===19||n===25||n===26) {
          if(n!==25)dim(a[0],b[0],cy+(n===26?6.35:5.96)*k,nice(p.d)+' cm');
        }
        if(n===7||n===8){
          const z=n===7?u:v;
          for (const [j,T] of [a,b].entries())tag('5 cm',(T[0]+z[0])*.5,(T[1]+z[1])*.5,j?rose:cool,26);
          dim(a[0],b[0],cy+5.9*k,'8 cm');
        }
        if(n>=9&&n<=12) {
          tag('x',cx+370,cy,muted);tag('y',cx,cy-275,muted);
          tag('−4',a[0],cy-37,cool);tag('4',b[0],cy-37,rose);tag('0',cx+24,cy+27,muted);
          if(n===11||n===12) {
            seg(a,u,cool,4);seg(O,u,gold,3);
            seg([cx-16,cy],[cx-16,cy-16],white);seg([cx-16,cy-16],[cx,cy-16],white);
            tag('5',cx-96,cy-81,cool);tag('4',cx-80,cy+25,white);
            tag(n===12?'3':'?',cx+26,cy-60,gold);
            if(n===12)tag('−3',cx+36,cy+3*k,gold);
          }
        }
        if(n===33) {
          tag('1',cx+35,cy-3.75*k,gold);tag('2',cx+35,cy+2.25*k,gold);
        }
        if(n===44) {
          const L=xy(mul(sol.n,4.64));tag('n',...L,white);
          for(const [T,s,F] of [[C,'p',gold],[E,'q',white]]){const h=xy(mul(sol.n,dot(sol.n,T)));tag(s,h[0]-26,h[1]-8,F);}
        }
        
      });
    }
    g.save();g.lineJoin='round';g.lineCap='round';g.fillStyle=ground;g.fillRect(0,0,1440,810);
    layer(p.visual,cellFrame);
    layer(1-phase(time,1.04,1.53),()=>{
      const spill=g.createLinearGradient(722,0,1120,0);
      spill.addColorStop(0,'#11111100');spill.addColorStop(1,'#111111');
      g.fillStyle=spill;g.fillRect(722,0,718,810);
    });
    const extras={txt,tag,seg,circ,layer,dim,poly,grad,rim,diamond,colors};
    if(window.Side) window.Side.draw(g,p,extras);
    g.restore();
  }
  return {paint,colors};
})();
