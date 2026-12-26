'use strict';
const sigmoid = z => 1 / (1 + Math.exp(-z));
const clip01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, f) => a + (b - a) * f;
const ramp = (s, start, end) => clip01((s - start) / (end - start));
const show = (s, k) => ramp(s, k - .86, k);
const mathCache = new Map();
function tex(latex) {
  if(!mathCache.has(latex)){
    if(mathCache.size>650) mathCache.clear();
    mathCache.set(latex,katex.renderToString(latex,{displayMode:true,throwOnError:true,trust:false}));
  }
  return mathCache.get(latex);
}
const T = String.raw;
const teal = '#86d8ca', yellow = '#ffd54a', ink = '#f2f0e9', muted = '#bdbbb5', red = '#ff8376', pink = '#efa5ce';
function mathSVG(x,y,latex,size,width,height) {
  return `<foreignObject x="${x-width/2}" y="${y-height/2}" width="${width}" height="${height}" overflow="visible"><div xmlns="http://www.w3.org/1999/xhtml" class="texbox" style="font-size:${size}px">${tex(latex)}</div></foreignObject>`;
}
function put(x,y,content,size=44,alpha=1,color=ink,style='') {
  if(alpha<=0) return '';
  const glow=color===yellow?'text-shadow:0 0 5px #111111,0 0 18px rgba(255,213,74,.35);':'';
  return `<div class="place" style="left:${x}px;top:${y}px;font-size:${size}px;opacity:${Math.min(1,alpha)};color:${color};${glow}${style}">${content}</div>`;
}
function eq(y,latex,size=55,alpha=1,color=ink,x=800) {
  return alpha<=0?'':put(x,y,tex(latex),size,alpha,color);
}
const note = (y,words,size=46,alpha=1,color=ink,x=800) => put(x,y,words,size,alpha,color);
const rule = (x,y,w,h=2,color='#494946',alpha=1) => alpha<=0?'':`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${color};opacity:${Math.min(1,alpha)}"></div>`;
const fmt = (x,d=3)=>x.toFixed(d).replace('-','−');
