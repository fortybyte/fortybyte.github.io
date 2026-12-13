'use strict';
// One continuous canvas for the cover, transfer and registered inspection.
const PhotoTransfer = (() => {
  const unit=t=>Math.min(1,Math.max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const source=['scikit-image astronaut test image (NASA, public domain)','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  function rect(g,x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function label(g,text,x,y,color){
    g.font='600 32px "Fira Sans"';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,x,y);
  }
  function monitor(g,x,accent){
    g.save();g.translate(x,0);
    const metal=g.createLinearGradient(0,620,0,740);
    metal.addColorStop(0,'#35393c');metal.addColorStop(1,'#93989b');
    g.fillStyle=metal;
    g.beginPath();g.moveTo(-55,616);g.lineTo(-68,726);g.lineTo(68,726);g.lineTo(55,616);g.fill();
    rect(g,-138,721,276,12,6,'#a2a7a8');
    rect(g,-306,164,612,490,24,'#878d91');
    rect(g,-303,167,606,484,21,'#25282b');
    rect(g,-286,184,572,424,7,'#080909');
    rect(g,-26,627,52,5,3,accent);
    g.restore();
  }
  function photo(g,img,cx,cy,w,zoom){
    const side=512*Math.pow(.25,zoom),f=(512-side)/384;
    g.drawImage(img,160*f,64*f,side,side,cx-w/2,cy-w/2,w,w);
  }
  function draw({g,p,q}){
    const {setup,sent,zoom}=p;
    const frame=unit((setup-.32)/.68)*(1-unit(zoom*2.5));
    const title=q('#coverTitle');
    title.style.opacity=unit(1-setup*2.7);
    title.style.visibility=setup>=.38?'hidden':'visible';
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.globalAlpha=frame;
    monitor(g,368,'#86d8ca');monitor(g,1232,'#ef9fca');
    g.strokeStyle='#ffd54a';g.lineWidth=4;g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(707,396);g.lineTo(891,396);g.lineTo(873,379);
    g.moveTo(891,396);g.lineTo(873,413);g.stroke();
    const w=mix(mix(744,424,setup),680,zoom),y=mix(mix(450,396,setup),458,zoom);
    const left=mix(mix(446,368,setup),416,zoom),right=mix(1232,1184,zoom);
    g.globalAlpha=1;
    photo(g,IMG.src,left,y,w,zoom);
    if(sent>0){
      const copy=IMG.jpegImg(5).img;
      const travel=sent;
      const size=mix(w,124,1-Math.pow(2*sent-1,4));
      g.globalAlpha=unit(sent*9);
      photo(g,copy,mix(left,right,travel),y,size,zoom);
    }
    // Keep the same patch framed as both screen bezels recede.
    const focus=unit((sent-.91)/.09)*(1-unit(zoom*1.4));
    if(focus>0){
      const side=512*Math.pow(.25,zoom),f=(512-side)/384;
      g.globalAlpha=focus;g.lineWidth=2.5;g.strokeStyle='#ffd54a';
      g.strokeRect(right-w/2+160*(1-f)*w/side,y-w/2+64*(1-f)*w/side,128*w/side,128*w/side);
    }
    g.globalAlpha=unit((zoom-.42)/.58);
    label(g,'Original',left,72,'#86d8ca');
    label(g,'Received',right,72,'#ef9fca');
  }
  // The renderer and DOM stay mounted across the two navigation entries.
  const scene={
    canvas:true,continuous:'photo-transfer',draw,sources:[source],
    html:()=>TALK.h.at(892,290,'Applications of <br><span class="acc">PCA</span> in <br>Compression',{cls:'title',id:'coverTitle',w:680})
  };
  TALK.module('A photo is numbers');
  TALK.add({...scene,title:TALK_TITLE,minutes:0,
    base:{setup:0,sent:0,zoom:0},
    beats:[{dur:1350}]});
  TALK.add({...scene,title:'From one computer to another',minutes:1,
    base:{setup:1,sent:0,zoom:0},
    beats:[
      {dur:1350},
      {sent:1,dur:1360},
      {zoom:1,dur:1500}
    ]});
})();
