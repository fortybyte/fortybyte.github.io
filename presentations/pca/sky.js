'use strict';
const Observatory=(()=>{
  const sources=[
    ['ESO VLT/NACO, β Pictoris\n61 centred L′ images, VIP FITS cube','https://github.com/vortex-exoplanet/VIP_extras/blob/master/datasets/naco_betapic_cube_cen.fits'],
    ['VIP, field orientation\nDerotation angles for the same 61 images','https://github.com/vortex-exoplanet/VIP_extras/blob/master/datasets/naco_betapic_derot_angles.fits'],
    ['Absil et al. (2013), A&A 559, L12\nβ Pictoris b, Fig. 1 and Table 1','https://www.aanda.org/articles/aa/pdf/2013/11/aa22748-13.pdf#page=2'],
    ['VIP quick start, §1A\nDataset provenance and PCA reduction','https://vip.readthedocs.io/en/latest/tutorials/01A_quickstart.html']
  ];
  function floats(b64,n){
    const bytes=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0)),view=new DataView(bytes.buffer);
    if(!atob(b64.slice(0,1920)).includes('BITPIX  =                  -32'))throw Error('Expected single-precision FITS');
    return Float64Array.from({length:n},(_,i)=>view.getFloat32(2880+4*i,false));
  }
  const width=101,area=width*width,center=50;
  const angles=floats(NACO.rotation,61),pixels=floats(NACO.cube,area*angles.length);
  const frames=Array.from(angles,(_,i)=>pixels.subarray(area*i,area*(i+1)));
  const sky=[[13,13,23],[29,24,61],[63,44,101],[112,55,116],[189,75,99],[244,121,72],[255,179,88],[255,227,142],[255,254,226]];
  const cold=[[17,17,21],[27,44,72],[42,98,139],[94,178,204],[198,244,255]];
  const warm=[[17,17,21],[80,51,52],[188,88,54],[255,183,73],[255,255,206]];
  function plate(data,scale=0,mask=0){
    const cv=document.createElement('canvas');cv.width=cv.height=width;
    const g=cv.getContext('2d'),im=g.createImageData(width,width);
    for(let i=0;i<area;i++){
      const v=data[i],x=i%width,y=Math.floor(i/width);
      const a=scale?(v<0?cold:warm):sky;
      const level=scale?Math.abs(v)/scale:Math.asinh(Math.max(0,v)/30)/Math.asinh(2650/30);
      const s=(a.length-1)*Math.min(1,level),b=Math.min(a.length-2,s|0);
      const dst=((100-y)*width+x)*4,r=Math.hypot(x-center,y-center);
      for(let j=0;j<3;j++)im.data[dst+j]=mask&&r<mask?17:a[b][j]+(s-b)*(a[b+1][j]-a[b][j]);
      im.data[dst+3]=mask&&r>48?0:255;
    }
    g.putImageData(im,0,0);return cv;
  }
  const plates=[];
  const image=i=>plates[i]??=plate(frames[i]);
  function drawPlate(g,cv,x,y,d,angle=0){
    g.save();g.translate(x,y);g.rotate(-angle*Math.PI/180);
    g.imageSmoothingQuality='high';g.imageSmoothingEnabled=true;
    g.drawImage(cv,-d/2,-d/2,d,d);g.restore();
  }
  function align(frame,degrees){
    const out=new Float64Array(area);
    const c=Math.cos(degrees*Math.PI/180),s=Math.sin(degrees*Math.PI/180);
    for(let i=0;i<area;i++){
      const x=i%width-center,y=Math.floor(i/width)-center;
      if(x*x+y*y>48*48)continue;
      const sx=center+c*x+s*y,sy=center-s*x+c*y;
      const left=Math.floor(sx),low=Math.floor(sy),index=low*width+left,u=sx-left,v=sy-low;
      out[i]=(1-v)*((1-u)*frame[index]+u*frame[index+1])+v*((1-u)*frame[index+width]+u*frame[index+width+1]);
    }
    return out;
  }
  function median(rows,n){
    const values=new Float64Array(n),total=new Float64Array(area),mid=(n-1)/2;
    for(let j=0;j<area;j++){
      for(let i=0;i<n;i++)values[i]=rows[i][j];
      values.sort();total[j]=(values[Math.floor(mid)]+values[Math.ceil(mid)])/2;
    }
    return total;
  }
  let results;
  function fit(){
    if(results)return results;
    const model=PCA.fit(frames),k=5;
    const estimates=model.scores.map(s=>model.restore(s.slice(0,k)));
    const residuals=frames.map((row,i)=>row.map((v,j)=>v-estimates[i][j]));
    const aligned=residuals.map((row,i)=>align(row,angles[i]));
    const unaligned=median(residuals,61),final=median(aligned,61);
    let peak=-Infinity,index=0;
    for(let i=0;i<area;i++){
      const radius=Math.hypot(i%width-center,Math.floor(i/width)-center);
      if(radius>=6&&radius<=48&&final[i]>peak){index=i;peak=final[i]}
    }
    const share=model.values.slice(0,k).reduce((a,b)=>a+b)/model.values.reduce((a,b)=>a+b);
    const modes=model.modes.slice(0,k).map(v=>plate(v,Math.max(...v.map(Math.abs))*.66));
    const estimates0=plate(estimates[0]);
    const residualImages=residuals.map(v=>plate(v,19,6));
    const fixed=new Map();
    const detector=n=>{
      if(!fixed.has(n))fixed.set(n,plate(median(residuals,n),19,6));
      return fixed.get(n);
    };
    const partial=new Map([[61,plate(final,19,6)]]);
    const stack=n=>{
      if(!partial.has(n))partial.set(n,plate(median(aligned,n),19,6));
      return partial.get(n);
    };
    results={model,estimates,residuals,aligned,final,unaligned,estimate:estimates0,modes,residualImages,stack,detector,
      wrong:plate(unaligned,19,6),share,mean:plate(model.mean),peak,index,x:index%width,y:Math.floor(index/width)};
    return results;
  }
  const discover={
    canvas:true,continuous:'first-light',base:{open:0,sequence:0,path:0,frame:0,zoom:0,mono:0,numbers:0,show:0},sources,
    html:()=>TALK.h.at(97,217,'Principal<br>Component<br>Analysis',{id:'skyTitle'})+ImageSpace.html(),
    draw(c){ImageSpace.draw(c)},
    drawSky({g,p,q}){
      const {mix,ramp,paint,write,ink}=TALK.shared.art;
      const u=p.open,t=ramp(p.sequence,0,.11);
      const size=mix(1176,772,u)-88*t,x=mix(1137,800,u)-359*t,y=440;
      const i=Math.min(60,Math.floor(61*Math.max(0,p.sequence-.10)/.80));
      drawPlate(g,image(i),x,y,size);
      paint(g,1-u,()=>{
        const halo=g.createRadialGradient(x,y,size*.15,x,y,size*.50);
        halo.addColorStop(0,'#11111100');halo.addColorStop(.58,'#11111133');halo.addColorStop(1,'#111');
        g.fillStyle=halo;g.fillRect(x-size*.5-2,y-size*.5-2,size+4,size+4);
        const fade=g.createLinearGradient(595,0,908,0);
        fade.addColorStop(0,'#111');fade.addColorStop(1,'#11111100');
        g.fillStyle=fade;g.fillRect(0,0,911,900);
      });
      q('#skyTitle').style.opacity=1-ramp(u,0,.28);

      paint(g,ramp(t,.66,1),()=>{
        write(g,'61 images of β Pictoris',1184,167,39,ink);
        for(let j=0;j<i;j++){
          drawPlate(g,image(j),896+64*(j%10),272+64*(j/10|0),60);
        }
        paint(g,ramp(p.sequence,.90,.985),()=>{
          write(g,'Where is the exoplanet?',1184,719,51,ink,'center',600);
        });
      });
    }
  };
  TALK.module('A planet in the glare');
  TALK.add({...discover,title:TALK_TITLE,beats:[{}]});
  TALK.add({...discover,title:'How can we find the exoplanet?',base:{...discover.base,open:1},descriptions:['One infrared image of β Pictoris. The bright center is surrounded by specks of light.',
      'The 61 exposures of the same star play in sequence. The final image stays enlarged beside the previous 60. Where is the exoplanet?'],
    beats:[
      {dur:2020},
      {sequence:1,dur:5200}
    ]});
  TALK.module('The space of images');
  return {sources,angles,frames,width,plate,drawPlate,fit,image,discover};
})();
