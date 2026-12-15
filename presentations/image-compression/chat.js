'use strict';

const PhotoTransfer=(()=>{
  const {h}=TALK, source=Photos.source('cat');
  const astro=['NASA, Eileen Collins portrait (scikit-image)','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  const blocks=['ITU-T T.81, Annex A.1.3, DCT blocks and component layout','https://www.w3.org/Graphics/JPEG/itu-t81.pdf#page=28'];
  const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(a,b,t)=>{const z=clamp((t-a)/(b-a));return z*z*(3-2*z);};
  const bytes=n=>n.toLocaleString('en-US')+' bytes';

  let tiles;
  function getTiles(){
    if(tiles)return tiles;
    tiles=[];let seed=184;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const data=Photos.cat.rgba;
    for(let r=0;r<64;r++)for(let c=0;c<64;c++){
      const x=c*8,y=r*8;
      const f=ramp(38,53,c+2.2*Math.sin(r*.34)+rnd()*4);
      if(c<30)continue;
      const rgb=[0,0,0];
      for(let i=0;i<64;i++){
        const k=4*((y+(i>>3))*512+x+(i%8));
        for(let j=0;j<3;j++)rgb[j]+=data[k+j];
      }
      tiles.push({x,y,f,mean:'rgb('+rgb.map(n=>Math.round(n/64)).join(',')+')',
        dx:f*(6+rnd()*47),dy:f*(rnd()-.5)*85,side:1-f*(.32+.6*rnd()),
        alpha:1-ramp(41,55,c+5*rnd()-2*Math.cos(r*.6)),rot:f*(rnd()-.5)*1.7});
    }
    return tiles;
  }
  function assemble(g,t){
    const src=Photos.cat.src, w=mix(1490,704,t), left=mix(-284,72,t), top=mix(-108,98,t);
    g.save();g.translate(left,top);g.scale(w/512,w/512);
    const a=1-ramp(0,.74,t);
    if(a===0)g.drawImage(src,0,0);
    else {

      const line=240;
      g.drawImage(src,0,0,line,512,0,0,line,512);
      for(const tile of getTiles()){
        const {x,y,f,dx,dy,mean,side,alpha,rot}=tile;
        const opacity=mix(1,alpha,a);
        if(opacity<.001)continue;
        const d=4*mix(1,side,a)+.18*(1-f*a);
        g.save();g.translate(x+4+dx*a,y+4+dy*a);g.rotate(rot*a);
        g.globalAlpha=opacity;
        g.drawImage(src,x,y,8,8,-d,-d,2*d,2*d);
        if(f){g.fillStyle=mean;g.globalAlpha=opacity*f*a;g.fillRect(-d,-d,2*d,2*d);}
        g.restore();
      }
    }
    g.restore();
    if(a>0){
      const shade=g.createLinearGradient(590,0,900,0);
      for(let j=0;j<=20;j++)shade.addColorStop(j/20,'rgba(17,17,17,'+ramp(0,1,j/20)+')');
      g.fillStyle=shade;g.globalAlpha=a;g.fillRect(590,0,1010,900);g.globalAlpha=1;
    }
  }
  function draw({g,p,q,s}){
    const {setup,zoom,price,mark,grid,budget}=p;
    const entry=setup<1;
    const show=ramp(.81,1,setup);
    q('#coverTitle').style.opacity=1-ramp(0,.31,setup);
    g.imageSmoothingQuality='high';
    if(entry)assemble(g,Math.min(1,setup/.805));
    if(!show){
      q('#cropSize').style.opacity=0;
      q('#squares').style.opacity=0;
      q('#costs').style.opacity=0;
      return;
    }
    const e=IMG.jpegImg(p.quality,Photos.cat.src);
    const move=ramp(0,.76,price),w=mix(704,604,move),y=mix(98,54,move);
    const mag=zoom+ramp(.15,.82,grid)*(1-zoom);
    const side=512*Math.pow(.25,mag), u=(512-side)/384;
    const x0=160*u,y0=128*u;
    for(let i=0;i<2;i++){
      const x=(i?1176:424)-w/2;
      if(entry&&!i)continue;
      g.save();g.beginPath();g.rect(x,y,w*show,w);g.clip();
      drawCrop(g,i?e.img:Photos.cat.src,x0,y0,side,x,y,w,ramp(.32,.84,mag));
      if(mark>0){
        g.strokeStyle='#ffd54a';g.lineWidth=4;g.globalAlpha=mark;
        g.strokeRect(x+(160-x0)*w/side,y+(128-y0)*w/side,128*w/side,128*w/side);
      }
      if(!i&&price>0){
        const a=ramp(.18,.8,budget)*(1-ramp(0,.16,grid));
        const d=w*Math.sqrt(e.bytes/IMG.A.rawBytes);
        const l=x+224*w/512-d/2, top=y+192*w/512-d/2;
        g.globalAlpha=a*.16;g.fillStyle='#ef9fca';g.fillRect(l,top,d,d);
        g.globalAlpha=a;g.lineWidth=7;g.strokeStyle='#111';g.strokeRect(l,top,d,d);
        g.lineWidth=4;g.strokeStyle='#ef9fca';g.strokeRect(l,top,d,d);
      }
      if(grid>0&&i){
        g.globalAlpha=.68*ramp(.82,1,grid);g.lineWidth=1.3;g.strokeStyle='#ffd54a';
        g.beginPath();
        for(let j=1;j<16;j++){
          const a=j*w/16;
          g.moveTo(x+a,y);g.lineTo(x+a,y+w);
          g.moveTo(x,y+a);g.lineTo(x+w,y+a);
        }
        g.stroke();
      }
      g.restore();
    }
    const patch=Math.sqrt(e.bytes/3).toFixed(0);
    q('#area').textContent='JPEG ≈ '+patch+' × '+patch+' raw pixels';
    q('#area').style.opacity=ramp(.4,1,budget);
    q('#rawSize').style.opacity=1-ramp(0,.38,budget);
    q('#received').textContent=bytes(e.bytes);
    q('#costs').style.opacity=ramp(.74,1,price)*(1-ramp(.02,.24,grid));
    q('#cropSize').style.opacity=ramp(.78,1,grid);
    q('#squares').style.opacity=ramp(.82,1,grid);

  }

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
  const base={setup:0,zoom:0,mark:0,price:0,budget:0,grid:0,quality:50};
  const scene={canvas:true,continuous:'photo-transfer',draw,
    afterDraw({s,p}){
      const e=IMG.jpegImg(p.quality,Photos.cat.src),control=s.controls[0];
      if(control.out)control.out.textContent=e.q;
    },
    controls:[{key:'quality',label:'JPEG quality',min:1,max:100,x:874,y:773,b:5,e:6}],
    html:()=>h.at(914,211,'Linear Algebra<br>Behind<span class="subject">JPEGs</span>',{cls:'title',id:'coverTitle'})+
      '<div id="costs" style="opacity:0">'+
        h.at(122,676,'<small>Raw RGB</small>'+bytes(IMG.A.rawBytes),{cls:'byte teal'})+
        h.at(874,676,'<small>JPEG</small><span id="received"></span>',{cls:'byte pink'})+
        h.at(122,762,'512 × 512 pixels × 3 bytes',{id:'rawSize',cls:'trace'})+
        h.at(122,762,'',{id:'area',cls:'trace pink'})+'</div>'+
        h.at(122,740,'128 × 128 pixels',{id:'cropSize',cls:'trace',style:'opacity:0'})+
        h.at(874,740,'8 × 8 pixels per luma block',{id:'squares',cls:'trace',style:'opacity:0'})};
  TALK.module('The cost of a photograph');
  TALK.add({...scene,title:TALK_TITLE,base,sources:[source],
    beats:[{dur:2000}]});
  TALK.add({...scene,title:'What survived the trip?',base:{...base,setup:1},
    sources:[source,['MDN, HTMLCanvasElement.toDataURL, quality parameter','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL'],blocks],
    beats:[
      {dur:2000},
      {mark:1,dur:600},
      {mark:0,zoom:1,dur:1550},
      {zoom:0,price:1,dur:1780},
      {budget:1,dur:850},
      {demo:{key:'quality',seq:[50,100,100,5,5],dur:4650,round:true}},
      {grid:1,quality:5,dur:1820}
    ]});

  function pairIntro(){
    const {x:bx,y:by}=IMG.A.block;
    const index=28;
    TALK.add({
      title:'Can you predict a missing pixel?',canvas:true,carry:'values',
      base:{frame:0,zoom:0,mono:0,numbers:0,show:0},
      sources:[astro,blocks,['libjpeg-turbo, RGB to luma and chroma, jccolor.c','https://github.com/libjpeg-turbo/libjpeg-turbo/blob/main/src/jccolor.c']],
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
        h.at(920,472,'<div class="axis" data-carry>Pixel and right neighbour</div><div class="metric acc" id="pair"></div>',{b:5}),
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
    });
  }
  return {pairIntro};
})();
