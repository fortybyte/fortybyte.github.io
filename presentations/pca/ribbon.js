'use strict';
const PixelRibbon = (() => {
  const gold = '#ffd54a', ink = '#f2f0e9', quiet = '#bdbbb5';
  const beats = [
    {t:9, dur:2450},
    {t:10, dur:3150},
    {t:11, dur:2050}
  ];

  const mix = (a,b,u) => a+(b-a)*u;
  function rise(t,a,b) {
    const u = Math.max(0, Math.min(1, (t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function text(g,s,x,y,size,color) {
    g.font = '600 '+size+'px "Fira Sans", sans-serif';
    g.fillStyle = color;
    g.fillText(s,x,y);
  }
  function draw(g,t,values) {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    const scale = g.getTransform().a;
    const snap = x => Math.round(x*scale)/scale;
    function pixel(i,x,y,w,h) {
      const v = values[i];
      g.fillStyle = 'rgb('+v+','+v+','+v+')';
      g.fillRect(snap(x),snap(y),snap(x+w)-snap(x),snap(y+h)-snap(y));
    }

    const phase = t <= 10 ? t-9 : 11-t;
    const spread = rise(phase,0,.67);
    const align = rise(phase,.62,.97);
    const zoom = rise(t,8.25,8.79);
    const side = t <= 10 ? mix(140,76,zoom) : 60;
    const w = mix(side,20,spread);
    const h = mix(side,78,spread);
    const pitchX = 172*spread;
    const pitchY = (h+6*Math.sin(Math.PI*spread))*(1-align);
    const x = t<9 ? mix(150,496,zoom) : 800-4*w-3.5*pitchX;
    const y = t<9 ? mix(345,146,zoom) : mix(t<=10 ? 450 : 440,397,align)-h/2-3.5*pitchY;
    for(let i=0; i<64; i++) {
      const r = i>>3, c = i&7;
      const start = r ? 8.49+.041*r+.008*c : 8.32+.036*(c-3);
      const u = i<3 ? 1 : rise(t,start,start+.16);
      if(u>0) pixel(i,x+r*pitchX+c*w,y+r*pitchY,r ? w : u*w,r ? u*h : h);
    }

    const alpha = g.globalAlpha;
    const labels = rise(t,8.62,8.92)*(1-rise(t,10.03,10.25));
    if(labels>0) {
      g.globalAlpha = alpha*labels;
      g.lineWidth = 2;
      for(let c=0;c<3;c++) {
        const cell = x+(c+.5)*w;
        const tag = x+1.5*w+44*spread+(c-1)*mix(76,90,spread);
        const top = y-48-14*spread-66*align;
        g.strokeStyle = gold;
        g.beginPath();
        g.moveTo(tag,top+24);
        const bend = .45*(y-top-36);
        g.bezierCurveTo(tag,top+24+bend,cell,y-12-bend,cell,y-12);
        g.stroke();
        text(g,values[c],tag,top,mix(32,39,spread),gold);
      }
      g.globalAlpha = alpha*labels*rise(phase,.75,.97);
      const end = x+7*pitchX+7.5*w, bottom = y+7*pitchY;
      g.strokeStyle = quiet;
      g.beginPath();
      g.moveTo(end,bottom-104);
      g.lineTo(end,bottom-12);
      g.stroke();
      text(g,values[63],end,bottom-128,39,ink);
    }

    const mark=rise(t,9.08,9.46)*(1-rise(t,10.05,10.26));
    if(mark>0){
      g.globalAlpha=alpha*mark;
      g.strokeStyle='#86d8ca';
      g.lineWidth=3;
      g.strokeRect(x+pitchX+1.5,y+pitchY+1.5,w-3,h-3);
      const u=x+pitchX+w/2;
      g.globalAlpha*=rise(align,.77,1);
      g.beginPath();g.moveTo(u,y-13);g.lineTo(u,y-92);g.lineTo(u+27,y-92);g.stroke();
      text(g,'9th pixel',u+101,y-92,31,'#86d8ca');
    }

    const group = rise(phase,.89,.996);
    if(group>0) {
      g.globalAlpha = alpha*group;
      g.strokeStyle = quiet;
      g.lineWidth = 2.5;
      const base = y+7*pitchY+h+46;
      g.beginPath();
      g.moveTo(x,base-24);
      g.quadraticCurveTo(x,base,x+24,base);
      g.lineTo(1600-x-24,base);
      g.quadraticCurveTo(1600-x,base,1600-x,base-24);
      g.moveTo(800,base);
      g.lineTo(800,base+49*group);
      g.stroke();
      g.fillStyle = gold;
      g.beginPath();
      g.arc(800,base+49*group,14*group,0,Math.PI*2);
      g.fill();
      text(g,'One point in 64 dimensions',800,base+120,49,ink);
    }
    g.restore();
  }
  return { draw, beats};
})();
