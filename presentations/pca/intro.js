'use strict';
const PhotoTransfer=(()=>{
  const {h}=TALK,astro=Experiments.photo;
  const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(a,b,t)=>{const z=clamp((t-a)/(b-a));return z*z*(3-2*z);};
  function drawCrop(g,src,sx,sy,side,x,y,w,pixel){
    g.save();
    if(pixel<1){
      g.imageSmoothingEnabled=true;
      g.drawImage(src,sx,sy,side,side,x,y,w,w);
    }
    if(pixel>0){
      g.imageSmoothingEnabled=false;g.globalAlpha=pixel;
      g.drawImage(src,sx,sy,side,side,x,y,w,w);
    }
    g.restore();
  }
  function pairIntro(){
    const {x:bx,y:by}=IMG.A.block;
    const index=28;
    return {
      title:'Can you predict a missing pixel?',canvas:true,carry:'values',
      base:{frame:0,zoom:0,mono:0,numbers:0,show:0},
      sources:[astro,['libjpeg-turbo, RGB to luma and chroma, jccolor.c','https://github.com/libjpeg-turbo/libjpeg-turbo/blob/main/src/jccolor.c']],
      beats:[
        {},
        {frame:1,dur:825},
        {zoom:1,dur:1740},
        {mono:1,dur:850},
        {numbers:1,dur:770},
        {show:1,dur:870}
      ],
      carryArt(g,u,shrink){
        const x=mix(90,950,u),y=mix(86,352,shrink),cell=mix(91,55,shrink);
        IMG.drawBlock(g,IMG.runBlock(),x,y,cell);
        g.strokeStyle='#ffd54a';g.lineWidth=4;
        g.strokeRect(x+4*cell,y+3*cell,2*cell,cell);
      },
      html:()=>h.at(920,345,'8 × 8 pixels',{cls:'huge',id:'blockSize'})+
        h.at(920,228,'<div class="trace">Luma</div><div class="scale"></div><div class="ends"><span>0</span><span>255</span></div>',{w:470,id:'lumaKey'})+
        h.at(920,383,'Rounded to the nearest level',{cls:'axis',b:4,e:5})+
        h.at(920,472,'<div class="axis" id="readingPair">Pixel and right neighbour</div><div class="metric acc" id="pair"></div>',{b:5}),
      draw({g,q,p}){
        const w=mix(790,728,p.frame),x=mix(405,90,p.frame),y=(900-w)/2;
        const side=512*Math.pow(1/64,p.zoom),u=(512-side)/504;
        const v=IMG.runBlock();
        q('#blockSize').style.opacity=ramp(.81,1,p.frame)*(1-ramp(0,.24,p.mono));
        q('#lumaKey').style.opacity=ramp(.29,.95,p.mono);
        g.imageSmoothingQuality='high';
        drawCrop(g,IMG.src,bx*u,by*u,side,x,y,w,ramp(.21,.55,p.zoom));
        if(p.mono>0){g.globalAlpha=p.mono;IMG.drawBlock(g,v,x,y,w/8);}
        if(p.frame>0){
          const length=w*8/side,fx=x+bx*(1-u)*w/side,fy=y+by*(1-u)*w/side;
          g.globalAlpha=p.frame*(1-p.mono);
          g.strokeStyle='#111';g.lineWidth=7;g.strokeRect(fx,fy,length,length);
          g.strokeStyle='#ffd54a';g.lineWidth=3;g.strokeRect(fx,fy,length,length);
          if(p.zoom===0||side>32){
            const a=ramp(32,110,side),r=26*a;
            g.globalAlpha*=a;g.beginPath();g.moveTo(fx+length/2,fy-8);g.lineTo(fx+length/2,fy-8-r);g.moveTo(fx+length/2,fy+length+8);g.lineTo(fx+length/2,fy+length+8+r);g.stroke();
          }
        }
        if(p.numbers>0){
          const cell=w/8,xx=x+4*cell,yy=y+3*cell;
          g.globalAlpha=p.numbers;
          IMG.drawNums(g,v,x,y,cell,{size:32,grid:'#27272755',fill:i=>i===index?'rgba(17,17,17,'+(1-ramp(.26,.64,p.show))+')':null,
            fmt:(n,i)=>i===index?'':String(Math.round(n)),color:(i,n)=>n>118?'#111':'#fff'});
          g.strokeStyle='#ffd54a';g.lineWidth=4;g.strokeRect(xx,yy,cell*(1+p.show),cell);
          g.fillStyle='#ffd54a';g.font='600 36px "Fira Sans"';
          g.globalAlpha=p.numbers*(1-ramp(0,.38,p.show));g.fillText('?',xx+cell/2,yy+cell/2);
          g.globalAlpha=p.numbers*ramp(.52,.84,p.show);g.fillStyle='#111';
          g.font='600 32px "Fira Sans"';g.fillText(Math.round(v[index]),xx+cell/2,yy+cell/2+1);
        }
        q('#pair').textContent=[v[index],v[index+1]].map(Math.round).join(', ');
      }
    };
  }
  return {pairIntro};
})();
