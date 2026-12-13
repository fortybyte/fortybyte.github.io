'use strict';
// Offline demonstration. Both chat windows show the same conversation.
// The receiver decodes the browser JPEG. The sender keeps the source pixels.
const PhotoChat = (() => {
  const clamp = t => Math.max(0,Math.min(1,t));
  const between = (a,b,t) => a+(b-a)*t;
  function rect(g,x,y,w,h,r,fill){
    g.beginPath(); g.roundRect(x,y,w,h,r); g.fillStyle=fill; g.fill();
  }
  function label(g,str,x,y,size,color,weight=400){
    g.fillStyle=color;g.font=weight+' '+size+'px "Fira Sans"';
    g.textBaseline='middle';g.textAlign='left';g.fillText(str,x,y);
  }
  function windowFrame(g,x,receiver){
    const tint=receiver?'#ef9fca':'#86d8ca';
    rect(g,x,56,592,780,34,'#1b1e20');
    rect(g,x+30,83,58,58,29,tint);
    label(g,receiver?'J':'M',x+48,113,29,'#111',600);
    label(g,receiver?'Jules':'Maya',x+106,101,30,'#f2f0e9',600);
    label(g,receiver?'Receiver':'Sender',x+106,132,22,tint);
    rect(g,x+26,164,540,1,0,'#383d3f');
    const edge=x+(receiver?127:28);
    rect(g,edge,189,437,58,receiver?[24,24,5,24]:[24,24,24,5],receiver?'#463244':'#303438');
    label(g,'Can you send the astronaut photo?',edge+19,219,24,'#f2f0e9');
    if(receiver){
      rect(g,x+28,753,536,56,28,'#292d30');
      label(g,'Message Maya',x+52,783,23,'#a6adae');
    }
  }
  function photo(g,img,x,y,w,zoom,radius){
    // A registered 128-pixel square around the hairline, eyes and cheeks.
    const side=512*Math.pow(.25,zoom), f=(512-side)/384;
    g.save();g.beginPath();g.roundRect(x,y,w,w,radius);g.clip();
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(img,160*f,64*f,side,side,x,y,w,w);
    g.restore();
  }
  function draw(g,p,received){
    const {sent,zoom}=p;
    const chrome=clamp(1-zoom*3);

    g.save();
    if(chrome>0){
      g.globalAlpha=chrome;
      windowFrame(g,85,false);windowFrame(g,923,true);
      label(g,'Chat demo',737,803,22,'#bdbbb5');
      if(sent>0){
        g.globalAlpha=chrome*clamp((sent-.92)/.08);
        label(g,'Delivered  ✓✓',485,780,24,'#86d8ca');
      }
    }
    const x=between(209,88,zoom),y=between(268,128,zoom),w=between(440,656,zoom);
    const r=22*(1-zoom);
    g.globalAlpha=1;
    photo(g,IMG.src,x,y,w,zoom,r);
    if(sent>0){
      const travel=Math.sin(Math.PI*sent), scale=1-.52*travel;
      const right=between(951,856,zoom);
      const rx=between(x,right,sent)+w*(1-scale)/2;
      const ry=y+w*(1-scale)/2-56*travel;
      g.globalAlpha=clamp(sent*6);
      photo(g,received,rx,ry,w*scale,zoom,r);
    }
    const show=clamp((zoom-.56)/.44);
    if(show>0){
      g.globalAlpha=show;
      label(g,'Maya  ·  Original',88,78,32,'#86d8ca',600);
      label(g,'Jules  ·  Received',856,78,32,'#ef9fca',600);
      label(g,'Same crop  ·  128 × 128 pixels',88,828,24,'#bdbbb5');
      rect(g,856,801,604,62,[25,25,25,5],'#463244');
      label(g,'Why are there little squares on her cheek?',877,833,27,'#f2f0e9');
    }
    g.restore();
  }
  return {draw};
})();
