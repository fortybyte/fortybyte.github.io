'use strict';

const Photos=(()=>{
  const url='https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.';
  const specs={
    cat:['Chelsea','chelsea',40,0,300],
    coffee:['Coffee','coffee',100,0,400],
    rocket:['Launch pad','rocket',107,0,427],
    sky:['Hubble XDF','hubble_deep_field',64,0,872]
  };
  function canvas(w=512){
    const c=document.createElement('canvas');c.width=c.height=w;return c;
  }
  const library={};
  async function load(){
    await Promise.all(Object.entries(specs).map(async ([key,[name,slug,x,y,w]])=>{
      const im=new Image();im.src=PHOTO_SOURCES[key];await im.decode();
      const src=canvas(),g=src.getContext('2d');g.imageSmoothingQuality='high';
      g.drawImage(im,x,y,w,w,0,0,512,512);
      const rgba=g.getImageData(0,0,512,512).data;
      const Y=Float32Array.from({length:512*512},(_,i)=>.299*rgba[4*i]+.587*rgba[4*i+1]+.114*rgba[4*i+2]);
      const block=(row,col)=>Float64Array.from({length:64},(_,i)=>Y[(row+(i>>3))*512+col+(i&7)]);
      library[key]={name,src,rgba,Y,block};
    }));
  }
  function source(key){return [({cat:'Stefan van der Walt, Chelsea',coffee:'Rachel Michetti, Coffee',sky:'NASA and ESA, Hubble eXtreme Deep Field',rocket:'SpaceX, DSCOVR launch'})[key]+' (scikit-image)',url+specs[key][1]];}
  return {load,source,get cat(){return library.cat;},get rocket(){return library.rocket;},get sky(){return library.sky;},get coffee(){return library.coffee;}};
})();
