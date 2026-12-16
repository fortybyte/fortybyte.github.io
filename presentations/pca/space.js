'use strict';
const ImageSpace=(()=>{
  const {h}=TALK;
  const portrait=PhotoTransfer.pairIntro();
  const {discover}=Observatory;
  const initial={...discover.base,open:1,sequence:1};
  const sky=Observatory.sources.slice(0,2);
  const example=['Images as vectors\nPixel measurements, distance and projected positions','map.js'];
  const mapSources=[...sky,Experiments.photo,['Photo gallery\n49 original photographs and individual credits','photographs.html'],example];
  const guide=['Shlens, A Tutorial on Principal Component Analysis\nA change of basis and coordinate choices','https://arxiv.org/abs/1404.1100'];
  const steps=(beats,offset=0)=>beats.map(({t,...beat})=>({...beat,path:t+offset}));
  TALK.add({...discover,title:'From one pixel to three coordinates',base:initial,sources:[...sky,example],
    descriptions:[
      'One gray square from the final exposure.',
      'One pixel with brightness 122 on a line from 0 to 255.',
      'The point moves left as the pixel darkens and right as it brightens.',
      'The pixel values 122 and 166 locate a single point on a plane.',
      'The second pixel darkens until both pixels read 122. The point is on the diagonal.',
      'Equal brightnesses move together on the diagonal. The point returns to 122, 166.',
      'A third pixel lifts the point out of the plane to 122, 166, 207.',
      'The camera turns around the same point in the cube.'
    ],
    beats:[{path:1,dur:2460},...steps(PixelAxes.beats)]});
  TALK.add({...discover,title:'One point in 64 dimensions',base:initial,beats:steps(PixelRibbon.beats),sources:[...sky,example],
    descriptions:['The first three pixels begin the top row of an eight by eight patch.',
      'Eight rows laid end to end make one point in 64 dimensions. The ninth coordinate starts the second row.',
      'The same 64 numbers folded back into the telescope patch.']});
  TALK.add({...discover,title:'Where do photographs live?',base:initial,sources:mapSources,
    descriptions:[
      'Two nearby dots label exposures 60 and 61. Their 64 pixels differ by 5.1 gray levels in root mean square.',
      'The 61 patches form a narrow cloud of points.',
      'The cloud shrinks between a dark bridge on the left and a bright desk on the right. Height shows top minus bottom intensity and depth shows right minus left intensity.',
      'A bright sky above dark mountains puts a photograph high in the view.',
      'The map now holds 61 telescope patches and 50 photographs. Thumbnails point to their positions.',
      'The camera turns. Some points that appeared close separate on screen.',
      'A dark bridge A and a portrait B appear as two grayscale grids at opposite ends of a line segment.',
      'The pixelwise average lies exactly halfway between A and B.'
    ],
    beats:[
      {path:12,dur:2310},
      {path:13,dur:2170},
      {path:14,dur:2910},
      {path:14.3,dur:1570},
      {path:15,dur:2870},
      {path:16,dur:2320},
      {path:17,dur:2150},
      {path:18,dur:1980}
    ]});
  TALK.add({...discover,title:'Every picture is a linear combination',base:initial,sources:[Experiments.photo,guide,example,['Pixel basis and exact reconstruction\nOne weighted grid for each coordinate','basis.js']],
    descriptions:['The eight by eight version of portrait B.',
      'Each of 64 basis images has a single one and 63 zeros.',
      'The first two basis images have weights 79 and 176. The last has weight 28.',
      'Pixel nine has value 57 and weights the ninth basis image.',
      'Adding all 64 weighted basis images reproduces B exactly.'],
    beats:[{path:19,dur:1550},...steps(PixelBasis.beats,19)]});
  TALK.module('Choosing a basis');
  TALK.add({...discover,title:'Which pixels can we predict?',sources:portrait.sources,
    carry:portrait.carry,carryArt:portrait.carryArt,base:{...initial,path:24},
    beats:[{path:24,dur:1870},...portrait.beats.slice(1)]});
  function html(){
    return '<div id="photoUI" style="opacity:0">'+portrait.html()+'</div>'+
      '<div id="basisUI" style="opacity:0">'+PixelBasis.html(PictureMap.astronaut().levels)+'</div>'+
      h.at(320,704,h.tex(String.raw`\tfrac12\,\textcolor{#86d8ca}{A}+\tfrac12\,\textcolor{#ef9fca}{B}`),{w:960,id:'halfway',style:'opacity:0'});
  }
  function enter(g,t,c){
    const {ramp,mix,paint}=TALK.shared.art;
    const k=684/101,x=99+33*k,y=98+46*k,w=k*5;
    const move=ramp(t,.29,.97),focus=ramp(t,0,.25)*(1-ramp(t,.70,.99));
    g.save();g.globalAlpha=1-ramp(t,.19,.72);Observatory.discover.drawSky(c);g.restore();
    const l=mix(x,640,move),u=mix(y,280,move),s=mix(w,320,move);
    paint(g,ramp(t,.12,.45),()=>{
      const level=PictureMap.patch[0];
      g.fillStyle='rgb('+level+','+level+','+level+')';g.fillRect(l,u,s,s);
    });
    paint(g,focus,()=>{
      g.lineWidth=6;g.strokeStyle='#111';g.strokeRect(l,u,s,s);
      g.lineWidth=3;g.strokeStyle='#ffd54a';g.strokeRect(l,u,s,s);
    });
  }
  function draw(c){
    const {q,g,p}=c,t=p.path;
    const {mix,ramp,paint}=TALK.shared.art;
    function show(id,alpha){
      const el=q(id);
      el.style.opacity=alpha;
      if(el.inert!==(alpha===0))el.inert=alpha===0;
    }
    q('#readingPair').toggleAttribute('data-carry',t===24);
    show('#photoUI',t===24?1:0);
    show('#basisUI',t>19?1-ramp(t,23,23.26):0);
    show('#halfway',ramp(t,17.65,18)*(1-ramp(t,18,18.25)));
    if(t===0){discover.drawSky(c);return}
    q('#skyTitle').style.opacity=0;
    g.save();
    if(t<1)enter(g,t,c);
    else if(t<=8)PixelAxes.draw(g,t,PictureMap.patch);
    else if(t<=11){
      paint(g,1-ramp(t,8,8.24),()=>PixelAxes.draw(g,8,PictureMap.patch));
      PixelRibbon.draw(g,t,PictureMap.patch);
    }else if(t<=19)PictureMap.draw(g,t);
    else if(t<=23)PixelBasis.draw(g,t-19,PictureMap.astronaut().levels,q);
    else if(t<24){
      const r=ramp(t,23,23.26),u=ramp(t,23.22,24),d=mix(520,790,u);
      paint(g,1-r,()=>PixelBasis.draw(g,4,PictureMap.astronaut().levels,q));
      const x=mix(1180,800,u),y=mix(420,450,u);
      PictureMap.raster(g,PictureMap.astronaut().levels,x,y,d);
      paint(g,ramp(t,23.43,23.99),()=>{
        g.imageSmoothingQuality='high';g.drawImage(IMG.src,x-d/2,y-d/2,d,d);
      });
    }else portrait.draw(c);
    paint(g,ramp(t,18.72,19)*(1-ramp(t,19,19.26)),()=>{
      TALK.shared.art.write(g,'B',800,129,46,'#ef9fca','center',600);
    });
    g.restore();
  }
  return {draw,html};
})();
