'use strict';
const PixelBasis = (() => {
  const ink='#f2f0e9', teal='#86d8ca', gold='#ffd54a', muted='#bdbbb5';
  const examples=[0,1,63], centers=[722,1006,1406];
  const mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(t,a,b)=>{
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  function layer(g,a,fn) {
    if(a<=0)return;
    g.save();g.globalAlpha*=a;fn();g.restore();
  }
  function label(g,text,x,y,size=32,color=ink,weight=400) {
    g.font=weight+' '+size+'px "Fira Sans", sans-serif';
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y);
  }
  function square(g,x,y,s,color) {
    g.fillStyle=color;g.fillRect(x,y,s,s);
  }
  function outline(g,x,y,s,color,w=1.5) {
    g.strokeStyle=color;g.lineWidth=w;g.strokeRect(x,y,s,s);
  }
  const gray=v=>'rgb('+v+','+v+','+v+')';
  function grid(g,x,y,s) {
    outline(g,x,y,s,'#686865');
    g.beginPath();g.strokeStyle='#343634';g.lineWidth=1;
    for(let k=1;k<8;k++){
      const d=k*s/8;
      g.moveTo(x+d,y);g.lineTo(x+d,y+s);
      g.moveTo(x,y+d);g.lineTo(x+s,y+d);
    }
    g.stroke();
  }
  function html(values) {
    const {h}=TALK;
    const math=(id,x,y,tex,cls='')=>h.at(x,y,h.tex(tex,{cls}),
      {id:'basis'+id,style:'transform:translate(-50%,-50%);opacity:0;white-space:nowrap'});
    const parts=examples.map((i,k)=>{
      const e='e_{'+(i+1)+'}';
      return math('E'+k,centers[k],716,e)+
        math('Term'+k,centers[k],716,'\\textcolor{#ffd54a}{'+(values?.[i]??'x_{'+(i+1)+'}')+'}\\,'+e);
    });
    return parts.join('')+math('X',288,716,'x')+
      math('Dots',1206,716,'\\cdots')+
      math('Equals',556,716,'=')+math('Plus',864,716,'+')+
      math('Plus2',1146,716,'+')+math('Plus3',1266,716,'+')+
      math('Sum',800,786,'x=\\textstyle\\sum_{i=1}^{64}\\textcolor{#ffd54a}{x_i}\\,e_i');
  }
  function draw(g,t,values,q) {
    function show(id,a) {
      const el=q?.('#basis'+id);
      if(el){el.style.opacity=a;el.setAttribute('aria-hidden',a===0?'true':'false');}
    }
    const open=ramp(t,0,.68), read=ramp(t,.45,.94);
    const spread=ramp(t,2.02,2.58), atlas=ramp(t,2.30,2.96);
    const stack=ramp(t,3,4);
    const ninth=ramp(t,2.75,2.98)*(1-ramp(t,3.6,3.94));
    const row=read*(1-ramp(t,2,2.18)), sum=ramp(t,1.6,1.96)*row;
    const x=mix(560,72,open)+88*spread,y=mix(200,204,open)-44*spread;
    const side=mix(480,432,open)+88*spread, cell=side/8;
    show('X',row);show('Dots',row);
    for(const id of ['Equals','Plus','Plus2','Plus3'])show(id,sum);
    show('Sum',ramp(t,2.7,3));

    for(let i=0;i<64;i++) {
      const v=values[i], u=x+(i%8)*cell, w=y+(i>>3)*cell;
      const k=examples.indexOf(i);
      const highlight=(k<0?0:k===0?read:ramp(t,1.02+.27*k,1.25+.27*k))*(1-spread);
      square(g,u,w,cell,gray(Math.round(mix(v,17,spread))));
      layer(g,highlight,()=>outline(g,u+2,w+2,cell-4,gold,3));
      if(i===8)layer(g,ninth,()=>outline(g,u+3,w+3,cell-6,gold,3));
      layer(g,spread+highlight,()=>label(g,v,u+cell/2,w+cell/2+1,28,
        spread>.5?ink:v>118?'#111':'#fff',600));
    }
    layer(g,read*(1-ramp(t,2,2.2)),()=>{
      label(g,'Pixel values from 0 to 255',288,142,32);
    });
    layer(g,row*(1-ramp(t,1,1.2)),()=>{
      label(g,'64 pixel basis images',1064,142,37);
      label(g,'Every unmarked entry is 0',1064,597,28,muted);
    });
    layer(g,sum,()=>label(g,'64 weighted images',1064,142,37));

    const terms=[];
    for(let i=0;i<64;i++) {
      const k=examples.indexOf(i), col=i%8, r=i>>3;
      const weight=k<0?1:ramp(t,1.12+k*.27,1.39+k*.27);
      const age=k<0?ramp(t,2.52+.024*(col+r),2.66+.024*(col+r)):ramp(t,.49+.07*k,.80+.07*k);
      if(k>=0){
        show('E'+k,age*row*(1-ramp(weight,0,.4)));
        show('Term'+k,row*ramp(weight,.41,1));
      }
      if(age<=0)continue;
      const targetX=1180+(col-3.5)*80,targetY=420+(r-3.5)*80;
      const cx=k<0?targetX:mix(centers[k],targetX,spread);
      const cy=k<0?targetY:mix(420,targetY,spread);
      const size=k<0?72*age:mix(224,72,spread);
      const s=mix(size,520,stack);
      const left=mix(cx,1180,stack)-s/2,top=mix(cy,420,stack)-s/2;
      terms.push({i,k,weight,age,s,left,top});
      layer(g,age*(1-ramp(stack,0,.25)),()=>{
        square(g,left,top,s,'#000');
        if(k>=0)layer(g,1-spread,()=>grid(g,left,top,s));
        layer(g,k<0?1:spread,()=>outline(g,left,top,s,'#464643',1));
      });
    }

    for(const {i,k,age,weight,s,left,top} of terms) {
      const d=s/8,u=left+(i%8)*d,w=top+(i>>3)*d;
      layer(g,age,()=>{
        square(g,u,w,d,gray(values[i]));
        layer(g,1-weight,()=>{
          square(g,u,w,d,teal);
          label(g,'1',u+d/2,w+d/2+1,24,'#111',600);
        });
        const rim=weight*(1-ramp(stack,.28,.92))*(1-ninth*.78);
        layer(g,rim,()=>outline(g,u-1,w-1,d+2,gold,k<0?1.1:mix(2.5,1.1,spread)));
        if(i===8)layer(g,ninth,()=>{
          outline(g,u-2,w-2,d+4,gold,3);
          layer(g,1-ramp(stack,0,.1),()=>outline(g,left,top,s,gold,2.5));
        });
      });
    }
    layer(g,atlas,()=>label(g,'64 coefficients',420,65,36));
    layer(g,atlas*(1-ramp(t,3,3.3)),()=>label(g,'64 weighted images',1180,65,36));
    layer(g,ramp(t,3.74,4),()=>label(g,'64 pixels',1180,65,36));
  }
  const beats=[
    {t:1,dur:1760},
    {t:2,dur:2070},
    {t:3,dur:2020},
    {t:4,dur:1710}
  ];

  return {draw,beats,html};
})();
