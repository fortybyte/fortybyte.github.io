'use strict';
(()=>{
  const {h}=TALK;
  TALK.module('References and credits');
  const refs=TalkSources.collect(TALK.slides),pages=Math.ceil(refs.length/12);

  function reading([label,url]){
    if(label.includes('\n'))return [label,url];
    if(!url.startsWith('http')){
      if(url==='experiments.js')return ['PCA fit and held-out reconstruction\n'+url,url];
      const [title,...items]=label.split(', ');
      return [(url==='storage.js'?title:label)+'\n'+url+(url==='storage.js'?'  '+items.join(', '):''),url];
    }
    if(url.includes('scikit-image.org')){
      const [by,name]=label.split(', ');
      return [name.replace(' (scikit-image)','')+'\n'+by+', scikit-image',url];
    }
    const phrases=label.replace(/^ITU T\.81/,'ITU-T T.81').split(', ');
    if(phrases.length<2)return [label,url];
    const split=/^(Ng|Shalizi|MDN|Stanford|Yang|Jiang)/.test(label)&&phrases.length>2?2:1;
    return [phrases.slice(0,split).join(', ')+'\n'+phrases.slice(split).join(', '),url];
  }
  const pageSize=Math.ceil(refs.length/pages);
  for(let offset=0;offset<refs.length;offset+=pageSize){
    const entries=refs.slice(offset,offset+pageSize);
    TALK.add({
      title:'References '+(offset+1)+'–'+(offset+entries.length),sources:[],
      beats:[{}],
      html:()=>h.at(68,65,'<div id="bibliography" role="region" aria-label="References"></div>',{w:1450}),
      enter({q}){
        const region=q('#bibliography');
        TalkSources.render(region,entries.map(reading),{columns:2,start:offset+1});
        for(let px=31;px>=23;px--){
          region.style.fontSize=px+'px';
          if(region.offsetHeight<=757)break;
        }
      }
    });
  }
  const photos=[
    ['cat','Chelsea','Stefan van der Walt, CC0'],
    ['astro','Eileen Collins','NASA, public domain'],
    ['rocket','DSCOVR launch','SpaceX, public domain'],
    ['coffee','Coffee','Rachel Michetti, CC0'],
    ['sky','Hubble eXtreme Deep Field','NASA and ESA, public domain']
  ];
  const panels=TALK.slides.flatMap(s=>s.credits||[]);
  function plate([label,terms,url]){
    const author=label.match(/^.+?Fig\. \d+\./)?.[0]||label;
    return '<div class="credit"><a href="'+h.esc(url)+'" target="_blank" rel="noopener noreferrer">'+
      h.esc(author)+'</a>'+h.esc(label.slice(author.length))+'<span>'+h.esc(terms)+'</span></div>';
  }
  TALK.add({
    title:'Image credits and methods',sources:[],canvas:true,
    beats:[{}],
    html:()=>h.at(80,55,'Photographs from scikit-image',{cls:'trace semi'})+
      photos.map(([key,name,by],i)=>h.at(196,142+i*112,'<a target="_blank" rel="noopener noreferrer" href="'+h.esc(key==='astro'?refs.find(([,u])=>u.includes('#skimage.data.astronaut'))[1]:Photos.source(key)[1])+'">'+name+'</a><div class="axis">'+by+'</div>',{w:570})).join('')+
      h.at(80,723,'Square crops at 512 × 512 pixels. The portrait uses the full frame.',{w:635,cls:'axis'})+
      h.at(800,55,'Research figures',{cls:'trace semi'})+
      h.at(800,133,panels.map(plate).join(''),{w:715,id:'plates'})+
      h.at(800,612,'<div>Chelsea comparison, 256 × 174 pixel crops</div><div>Browser JPEG and five PCA directions</div><div>RGB PSNR on the crop. Rate for the full image.</div><div>Fira Sans (SIL OFL) and KaTeX (MIT)</div>',{w:715,cls:'axis',style:'line-height:1.5'}),
    draw({g}){
      g.imageSmoothingQuality='high';
      photos.forEach(([key],i)=>g.drawImage(key==='astro'?IMG.src:Photos[key].src,80,128+i*112,92,92));
    }
  });
})();
