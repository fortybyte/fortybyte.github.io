'use strict';
const IMG = (() => {
  const N = 512;
  const A = {block:{x:176,y:112}};
  let src = null, rgba = null, Y = null;
  const img = new Image();

  function load(cb) {
    img.onload = () => {
      src = document.createElement('canvas'); src.width = src.height = N;
      const g = src.getContext('2d'); g.drawImage(img, 0, 0);
      rgba = g.getImageData(0, 0, N, N).data;
      Y = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) Y[i] = .299 * rgba[4 * i] + .587 * rgba[4 * i + 1] + .114 * rgba[4 * i + 2];
      cb();
    };
    img.src = window.ASTRO_SRC;
  }

  function block(y0, x0) { const b = new Float64Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) b[y * 8 + x] = Y[(y0 + y) * N + x0 + x]; return b; }
  const runBlock = () => block(A.block.y, A.block.x);

  function drawBlock(g, vals, x, y, s, o = {}) {
    for (let i = 0; i < 64; i++) {
      const v = Math.max(0, Math.min(255, Math.round(vals[i] + (o.offset || 0))));
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + (i % 8) * s, y + Math.floor(i / 8) * s, s + .5, s + .5);
    }
  }

  function drawNums(g, vals, x, y, s, o = {}) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${o.size || 22}px "Fira Sans", Arial, sans-serif`;
    for (let i = 0; i < 64; i++) {
      const cx = x + (i % 8) * s, cy = y + Math.floor(i / 8) * s, v = vals[i];
      const bg = o.fill ? o.fill(i, v) : null;
      if (bg) { g.fillStyle = bg; g.fillRect(cx + 1, cy + 1, s - 2, s - 2); }
      g.fillStyle = o.color ? o.color(i, v) : '#f2f0e9';
      const t = o.fmt ? o.fmt(v, i) : String(Math.round(v)).replace('-', '−');
      if (t !== '') g.fillText(t, cx + s / 2, cy + s / 2 + 1);
    }
    g.strokeStyle = o.grid || '#3a3f43'; g.lineWidth = 1;
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(x + k * s, y); g.lineTo(x + k * s, y + 8 * s); g.stroke(); g.beginPath(); g.moveTo(x, y + k * s); g.lineTo(x + 8 * s, y + k * s); g.stroke(); }
  }
  return {A,N,load,block,runBlock,drawBlock,drawNums,get src(){return src},get Y(){return Y}};
})();

const Experiments = (() => {
  const {h}=TALK;
  const photo=['NASA astronaut portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
  const pca=['Ng, CS229 XI, PCA and image pixels, pp. 3–5','https://cs229.stanford.edu/notes2020spring/cs229-notes10.pdf#page=3'];

  let result;
  function fit(){
    if(result)return result;
    const training=[],holdout=[];
    for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=8){
      const pixels=IMG.block(y,x),avg=pixels.reduce((a,b)=>a+b)/64;
      const tile={x,y,avg,z:pixels.map(v=>v-avg)};
      (x>=128&&x<320&&y>=32&&y<224?holdout:training).push(tile);
    }
    const model=PCA.fit(training.map(row=>row.z));
    const basis=model.modes.map((v,i)=>({v,value:model.values[i]}));
    const total=model.values.reduce((a,b)=>a+b),pc=[0];
    for(const v of model.values)pc.push(pc.at(-1)+100*v/total);
    const mu=model.mean;
    const display=progressive(training,basis,mu);
    const tests=holdout.map(({x,y,avg,z})=>({x:x-128,y:y-32,avg,z,weights:model.project(z)}));
    const frames=new Map();
    function reconstruct(k){
      if(frames.has(k))return frames.get(k);
      const image=document.createElement('canvas'),error=document.createElement('canvas');
      image.width=image.height=error.width=error.height=192;
      const fill=new ImageData(192,192),delta=new ImageData(192,192);
      let sum=0;
      for(const tile of tests){
        const z=model.restore(tile.weights.slice(0,k));
        for(let j=0;j<64;j++){
          const off=4*((tile.y+(j>>3))*192+tile.x+(j&7));
          const d=z[j]-tile.z[j];
          sum+=d*d;
          for(let c=0;c<3;c++){
            fill.data[off+c]=z[j]+tile.avg;
            delta.data[off+c]=Math.abs(d)*5;
          }
          fill.data[off+3]=delta.data[off+3]=255;
        }
      }
      image.getContext('2d').putImageData(fill,0,0);
      error.getContext('2d').putImageData(delta,0,0);
      const frame={image,error,rms:Math.sqrt(sum/(192*192))};
      frames.set(k,frame);return frame;
    }
    return result={model,basis,mu,variance:{pc},portrait:display,reconstruct,train:training.length,test:tests.length};
  }
  function progressive(train,basis,mu){
    const states=train.map(r=>({x:r.x,y:r.y,w:basis.slice(0,63).map(b=>PCA.dot(r.z,b.v)-PCA.dot(mu,b.v)),
      values:mu.map(v=>r.avg+v)}));
    const cv=document.createElement('canvas');
    cv.width=cv.height=512;
    const g=cv.getContext('2d'),im=g.createImageData(512,512);
    let last=0,ready=false;
    return k=>{
      if(last===k&&ready)return cv;
      for(const r of states){
        for(let j=Math.min(k,last);j<Math.max(k,last);j++){
          const w=r.w[j]*Math.sign(k-last),v=basis[j].v;
          for(let i=0;i<64;i++)r.values[i]+=w*v[i];
        }
        for(let i=0;i<64;i++){
          const offset=4*((r.y+(i>>3))*512+r.x+(i&7));
          im.data[offset]=im.data[offset+1]=im.data[offset+2]=r.values[i];
          im.data[offset+3]=255;
        }
      }
      last=k;ready=true;
      g.putImageData(im,0,0);
      return cv;
    };
  }
  return {photo,pca,fit};
})();
