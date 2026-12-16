'use strict';
(()=>{
  const {h}=TALK;
  const photos=Experiments.photo;
  TALK.module('References and credits');
  const refs=TalkSources.collect(TALK.slides);
  const size=Math.ceil(refs.length/Math.ceil(refs.length/12));
  function entry([label,url]){
    if(label.startsWith('Andrew Ng,'))return ['Ng, Stanford CS229\nK-means assignments and centroid updates, p. 1',url];
    if(url==='portrait.js')return ['Held-out face reconstruction\nTraining and test tiles in portrait.js',url];
    if(label.includes('\n'))return [label,url];
    if(!url.startsWith('http'))return [label+'\n'+url,url];
    if(label.startsWith('Hu et al.'))return [label.replace('LoRA, ','LoRA\n'),url];
    const terms=label.split(', '),i=terms.length>2&&/^(Ng|Shalizi)/.test(label)?2:1;
    return [terms.slice(0,i).join(', ')+'\n'+terms.slice(i).join(', '),url];
  }
  for(let first=0;first<refs.length;first+=size){
    const batch=refs.slice(first,first+size);
    TALK.add({
      title:'References '+(first+1)+'–'+(first+batch.length),sources:[],
      beats:[{}],
      html:()=>h.at(68,58,'<div id="bibliography" role="region" aria-label="References"></div>',{w:1450}),
      enter({q}){
        const region=q('#bibliography');
        TalkSources.render(region,batch.map(entry),{columns:2,start:first+1});
        for(let px=31;px>=22;px--){
          region.style.fontSize=px+'px';
          if(region.offsetHeight<=768)break;
        }
      }
    });
  }
  const credit=(title,text,u)=>'<div class="attribution"><a href="'+h.esc(u)+'" target="_blank" rel="noopener noreferrer">'+h.esc(title)+'</a><div>'+h.esc(text)+'</div></div>';
  TALK.add({
    title:'Data and methods',canvas:true,sources:[],
    beats:[{}],
    html:()=>h.at(80,56,'Images',{cls:'trace semi'})+
      h.at(248,159,credit('β Pictoris','ESO VLT/NACO, Absil et al. (2013). Centred L′ exposures and angles from VIP. Colour mapping, PCA and alignment computed here.',Observatory.sources[3][1]),{w:501})+
      h.at(248,466,credit('Eileen Collins','NASA portrait via scikit-image. Full 512 × 512 image, luma tiles, held-out crop and RGB groups.',photos[1]),{w:501})+
      h.at(248,668,credit('49 photographs and credits','','photographs.html'),{w:510})+
      h.at(830,56,'Measurements',{cls:'trace semi'})+
      h.at(830,159,credit('GPT-2 small','OpenAI weights. One head evaluated on the opening words of Lewis Carroll’s Alice’s Adventures in Wonderland.','cache.js')+
        credit('LoRA on WikiSQL','Hu et al. (2022), Table 6. Accuracy values replotted by rank and by the weights adapted.','lora.js')+
        credit('Arctic sea ice','Fetterer et al., Sea Ice Index v4. Daily Northern Hemisphere extent from NSIDC, 1989–2012.','ice.js'),{w:692})+
      h.at(80,773,'Fira Sans (SIL OFL) and KaTeX (MIT)',{cls:'axis'}),
    draw({g}){
      Observatory.drawPlate(g,Observatory.image(0),150,237,140);
      g.drawImage(IMG.src,80,478,140,140);
    }
  });
})();
