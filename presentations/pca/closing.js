'use strict';
(()=>{
  const {h,shared:{art}}=TALK;
  const {ink,pink,teal,gold,muted,stroke,paint,mix,ramp,write}=art;
  const {angles,image,drawPlate,fit}=Observatory;
  const study=['Soummer, Pueyo & Larkin (2012)\nProjecting stellar images onto a learned basis','https://arxiv.org/abs/1207.4197'];
  function label(g,text,x,alpha){
    paint(g,alpha,()=>write(g,text,x,88,34,ink));
  }
  function mask(g,x,y,size){
    g.strokeStyle='#cccac588';g.lineWidth=1.6;
    g.beginPath();g.arc(x,y,6*size/101,0,Math.PI*2);g.stroke();
  }
  function mark(g,x,y,r,a){
    g.save();g.strokeStyle=gold;g.lineWidth=3;
    for(let j=0;j<4;j++){
      const start=j*Math.PI/2+.123;
      g.beginPath();g.arc(x,y,r,start,start+1.32*a);g.stroke();
    }
    g.restore();
  }
  TALK.add({
    title:'The planet in the residual',canvas:true,
    base:{learn:0,combine:0,remove:0,roll:0,count:1,reveal:0},
    descriptions:[
      'The original, unmarked first exposure of β Pictoris returns.',
      'PCA learns the average image and five patterns from all 61 exposures.',
      'The observed image and the PCA estimate of the glare look almost identical.',
      'Subtracting the estimate leaves a faint residual. Orange is above the estimate and blue is below it.',
      'The right copy turns to put north up. The left copy stays in detector coordinates.',
      'The median of 61 residuals is shown before and after aligning the sky. One bright spot stands out on the right.',
      'A gold ring marks β Pictoris b in the aligned median, about sixteen pixels from the star.'
    ],
    beats:[
      {},
      {learn:1,dur:2060},
      {combine:1,dur:1780},
      {remove:1,dur:1960},
      {roll:1,dur:2050},
      {count:61,dur:5050},
      {reveal:1,dur:1980}
    ],
    sources:[...Observatory.sources,study,['ESO, NACO pupil tracking\nWhy the sky turns relative to the detector','https://www.eso.org/sci/facilities/paranal/decommissioned/naco/inst/pupil_tracking.html'],['Reduction of the 61 observed exposures\nPCA, bilinear alignment and pixel medians','sky.js']],
    html:()=>h.at(816,573,h.tex(String.raw`\widehat x_1=\mu+\sum_{j=1}^{5} a_{1j}v_j`,{cls:'sm'}),{id:'sumOfModes',w:710}),
    draw({g,p,q}){
      const {learn:l,combine:c,remove:r,roll:t,reveal:f}=p;
      const n=Math.round(p.count),d=fit(),entry=ramp(l,0,.64);
      const left=423,right=1177,y=445,w=618;
      const x=mix(800,left,entry),size=mix(772,w,entry);
      const unpack=ramp(c,.15,1),move=ramp(r,.06,.53),pull=ramp(r,.5,.98);
      const join=mix(left,right,move),split=mix(right,left,pull);
      const settle=ramp(f,0,.65);
      const X=mix(right,1100,settle),Y=mix(y,440,settle),W=mix(w,792,settle);
      const orient=angles[0]*t;
      const show=1-ramp(r,.02,.4);
      const a=ramp(l,.67,1)*(1-ramp(c,0,.27));
      const sample=image(0);
      q('#sumOfModes').style.opacity=a;
      if(move<1)paint(g,1-ramp(move,.72,1),()=>drawPlate(g,sample,join===left?x:join,mix(440,y,entry),size));
      label(g,'First exposure',left,ramp(l,.4,.69)*show);
      paint(g,a,()=>{
        write(g,'Mean + 5 principal components',right,105,35,ink);
        write(g,(100*d.share).toFixed(1)+'% of the variance',right,741,34,pink);
      });
      if(l>0&&c<1){
        const tiles=[d.mean,...d.modes];
        for(let i=5;i>=0;i--){
          const rise=ramp(l,.38+i*.061,.68+i*.058);
          const u=right+209*(i%3-1),v=259+209*(i/3|0);
          const alpha=rise*(1-ramp(unpack,.30,.83));
          paint(g,alpha,()=>{
            const sz=mix(181,265,unpack);
            drawPlate(g,tiles[i],mix(u,right,unpack),mix(v+56*(1-rise),y,unpack),sz);
          });
        }
      }
      if(c>0&&pull===0){
        paint(g,ramp(unpack,.29,1)*(1-ramp(move,.6,1)),()=>drawPlate(g,d.estimate,right,y,mix(200,w,unpack)));
        label(g,'PCA estimate of the glare',right,ramp(unpack,.39,1)*show);
        paint(g,ramp(unpack,.6,1)*show,()=>write(g,'−',800,y,65,gold));
      }
      if(r>0&&move<1){
        paint(g,Math.sin(Math.PI*move),()=>{
          g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(join-w/2,y-w/2,w,w);
        });
      }
      if(r>0){
        const matches=n>1||t===1;
        const one=d.residualImages[0];
        const alpha=ramp(move,.48,1);
        paint(g,alpha*(1-ramp(f,0,.3)),()=>{
          const source=matches?(n===61?d.wrong:d.detector(n)):one;
          drawPlate(g,source,split,y,w);
          mask(g,split,y,w);
        });
        if(pull>0&&pull<1)paint(g,ramp(pull,0,.38),()=>drawPlate(g,one,right,y,w));
        if(pull===1){
          const active=matches?d.stack(n):one;
          drawPlate(g,active,X,Y,W,matches?0:orient);
          mask(g,X,Y,W);
          if(t>0&&t<1){
            const z=-Math.PI*orient/180;
            paint(g,Math.sin(Math.PI*t),()=>{
              stroke(g,right,y,right+277*Math.sin(z),y-277*Math.cos(z),gold,4);
              g.strokeStyle=gold;g.lineWidth=2;g.beginPath();g.arc(right,y,282,-Math.PI/2,z-Math.PI/2);g.stroke();
            });
          }
        }
        const heading=ramp(pull,.64,1)*(1-ramp(f,0,.3));
        label(g,'As recorded',left,heading);
        label(g,'Same residual',right,heading*(1-ramp(t,0,.22)));
        label(g,'Sky aligned',right,heading*ramp(t,.68,1));
        paint(g,heading*(1-ramp(t,.54,.9)),()=>{
          write(g,'Below the fit',640,791,29,'#8bcffa','right');
          write(g,'Above the fit',960,791,29,'#ffb557','left');
          const grad=g.createLinearGradient(675,0,925,0);
          grad.addColorStop(0,'#8bcffa');grad.addColorStop(.5,'#111');grad.addColorStop(1,'#ffb557');
          g.fillStyle=grad;g.fillRect(675,781,250,17);
        });
        paint(g,heading*ramp(t,.93,1),()=>{
          write(g,n===1?'1 exposure':'Median of '+n+' exposures',800,803,33,ink);
          for(let j=0;j<61;j++){
            const a=526+j*9.1;
            stroke(g,a,765,a,773,j<n?gold:'#555',4);
          }
        });
      }
      if(f>0){
        const u=X+W*(d.x-50)/101,v=Y+W*(50-d.y)/101;
        const appear=ramp(f,.5,.83);
        mark(g,u,v,48,appear);
        paint(g,ramp(f,.7,1),()=>{
          write(g,'β Pictoris b',122,360,89,gold,'left',600);
          write(g,'61 exposures',128,495,34,ink,'left');
          write(g,'5 principal components',128,549,34,ink,'left');
          write(g,'Aligned residuals',128,603,34,teal,'left');
        });
      }
    }
  });
})();
