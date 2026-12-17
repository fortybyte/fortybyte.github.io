'use strict';
const D=window.SPECTRA, V=document.getElementById('visual'), F=document.getElementById('formula'), W=document.getElementById('widget'), P=document.getElementById('paper'), Q=document.getElementById('sources');
const C={base:'#111a22',night:'#0b1420',ink:'#f1ece0',teal:'#75dcca',yellow:'#ffdb56',pink:'#ff9abc',red:'#ff7d86',grey:'#9fb2c1',grid:'#344d61',low:'#335c70',ice:'#a5c6df'};
const SRC={
 data:['DAWN JWST Archive: CAL‑1125 extracted spectra\nWavecal fixed slit S200A1','https://dawn-cph.github.io/dja/spectroscopy/nirspec-wavecal/'],
 archive:['JWST Calibration Program 1125','https://www.stsci.edu/jwst/phase2-public/1125.pdf'],
 shajib:['Shajib et al., NIRSpec spectral resolution\n§3.1 and Fig. 1','https://arxiv.org/html/2507.03746v1#S3.SS1'],
 lines:['Shajib et al., fitted line lists\nAppendix A, Tables 2–4','https://arxiv.org/html/2507.03746v1#A1'],
 zhou:['Zhou et al., empirical NIRSpec PRISM calibration\n§3 and Fig. 1','https://arxiv.org/html/2610.13492v1#S3'],
 sampling:['Zhou et al., wavelength resampling\nAppendix B','https://arxiv.org/html/2610.13492v1#A2'],
 slit:['STScI NIRSpec Fixed Slits, Table 1: nominal resolution and grating coverage','https://jwst-docs.stsci.edu/jwst-near-infrared-spectrograph/nirspec-observing-modes/nirspec-fixed-slits-spectroscopy'],
 technique:['STScI: NIRSpec dispersers and filters','https://jwst-docs.stsci.edu/jwst-near-infrared-spectrograph/nirspec-instrumentation/nirspec-dispersers-and-filters']
};
const originalLabels=['Title','Track a spectrum','The neighboring feature','Same source, medium grating','The prism samples','Two-line model','A single curve with the same width','Centroid','Variance decomposition','Vary separation','Calibration anchor','Smoothing and sampling','Choose the blur','Freeze the transformation','Two measured templates','What the core excludes','Keep some bins hidden','Prediction comparison','Where the fit misses','Held normalized error','Plain flux error','Transfer the procedure','Second calibration','Test a different blend','Second result','A coarse control','Near-tie on PRISM','Independent source width','Published galaxy PRISM','A new prediction','A bound','Evidence across settings','The opening trace','References and credits'];
const newLabel={34:'Two nominal resolution scales',35:'One bin is not a point',36:'Follow one held residual',37:'Predict at coarser sampling'};
const order=[0,1,2,34,3,4,5,6,7,8,9,10,11,35,12,13,14,15,16,17,36,18,19,20,21,22,23,24,25,37,26,27,28,29,30,31,32,33];
const labels=order.map(i=>originalLabels[i]??newLabel[i]);
const citations=order.map((i,j)=>({label:labels[j],sources:i===34?[SRC.slit,SRC.technique]:i>=35?[SRC.data,SRC.shajib]:i<=4?[SRC.data,SRC.archive,SRC.technique]:i<10?[]:i<21?[SRC.data,SRC.shajib,SRC.lines]:i<27?[SRC.data,SRC.technique]:i===27?[SRC.shajib]:i===28?[SRC.zhou,SRC.sampling]:i===32?[SRC.data]:[]}));
const ann=document.getElementById('status'), stage=document.getElementById('stage');
const esc=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), L=(a,b,u)=>a+(b-a)*u, sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}, r1=x=>(+x).toFixed(1);
const tx=(x,y,s,size=27,fill=C.ink,anchor='start',weight=400)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+esc(s)+'</text>';
const line=(x,y,u,v,color=C.grid,width=1,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const rect=(x,y,w,h,color,opacity=1,stroke='',rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+color+'" fill-opacity="'+opacity+'"'+(stroke?' stroke="'+stroke+'"':'')+'/>';
const dot=(x,y,r,color,stroke='',o=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" opacity="'+o+'"'+(stroke?' stroke="'+stroke+'"':'')+'/>';
const group=(s,o=1)=>'<g opacity="'+o+'">'+s+'</g>';
const fmt=(x,d)=>Number(x).toFixed(d);
const math=(s)=>F.innerHTML=window.katex?window.katex.renderToString(s,{throwOnError:true,displayMode:true}):esc(s);
const heading=(s)=>tx(92,87,s,46,C.ink,'start',600);
const axes=(b,dom,top,labels,ticks,lo=0)=>{
 let [x,y,w,h]=b,k='<g>';
 for(let i=0;i<=4;i++){const f=i/4, yy=y+h-h*f;k+=line(x,yy,x+w,yy,i===0?C.grey:C.grid,i===0?1.5:1);if(labels[1])k+=tx(x-14,yy+8,fmt(L(lo,top,f),top<=2?1:0),22,C.ice,'end')}
 for(const v of ticks){const xx=x+(v-dom[0])/(dom[1]-dom[0])*w;k+=line(xx,y+h,xx,y+h+9,C.grey)+tx(xx,y+h+37,String(v),22,C.ice,'middle')}
 if(labels[0])k+=tx(x+w,y+h+37,labels[0],22,C.ice,'end');
 if(labels[1])k+='<text transform="translate('+(x-73)+' '+(y+h/2)+') rotate(-90)" fill="'+C.ice+'" font-size="23" text-anchor="middle">'+esc(labels[1])+'</text>';
 return k+'</g>';
};
const scale=(b,dom,ym,lo=0)=>[(v)=>b[0]+(v-dom[0])/(dom[1]-dom[0])*b[2],(v)=>b[1]+b[3]-(v-lo)/(ym-lo)*b[3]];
const clip=(id,b,s)=>'<defs><clipPath id="'+id+'">'+rect(...b,'white')+'</clipPath></defs><g clip-path="url(#'+id+')">'+s+'</g>';
const trace=(xx,yy,X,Y,color,width=3,dash='',opacity=1)=>{
 let k='';for(let j=0;j<xx.length;j++)k+=(j?'L':'M')+X(xx[j]).toFixed(3)+','+Y(yy[j]).toFixed(3)+' ';
 return '<path d="'+k+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" opacity="'+opacity+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
};
const points=(xx,yy,X,Y,color,rr=4,which=()=>true)=>xx.map((x,j)=>which(j)?dot(X(x),Y(yy[j]),rr,color,'',.95):'').join('');
const nm=x=>x.map(v=>1000*v);
const max=a=>Math.max(...a), norm=a=>a.map(x=>x/max(a));
const legend=(x,y,name,c,dash='')=>line(x,y-8,x+33,y-8,c,4,dash)+tx(x+45,y,name,22,c);
const refB=[145,135,1019,388], lowB=[145,159,1019,342];
let currentForm='', currentWidget='';
function setFormula(s){if(s===currentForm)return;currentForm=s;if(s)math(s);else F.innerHTML='';}
const val={delta:3,delta2:3,blur:.345,cut:1};
function widget(key,def){
 if(key===currentWidget){if(key)updateOutput(key,def);return}
 currentWidget=key;W.replaceChildren();if(!key)return;
 const box=document.createElement('div');box.className='control';
 const lab=document.createElement('label');lab.textContent=def.label;lab.htmlFor='experiment';
 const input=document.createElement('input');input.type='range';input.id='experiment';input.min=def.min;input.max=def.max;input.step=def.step;input.value=val[key];input.setAttribute('aria-label',def.label);
 const out=document.createElement('output');out.htmlFor='experiment';
 box.append(lab,input,out);W.append(box);
 input.addEventListener('input',()=>{val[key]=+input.value;hold();render()});
 updateOutput(key,def);
}
function updateOutput(key,d){const input=W.querySelector('input'),v=val[key];if(!input)return;if(Math.abs(+input.value-v)>1e-7)input.value=v;const o=W.querySelector('output');o.textContent=fmt(v,d.prec)+' '+d.unit;input.setAttribute('aria-valuetext',o.textContent);}
const WDEF={delta:{label:'Line separation',min:0,max:6,step:.1,prec:1,unit:'nm'},delta2:{label:'Line separation',min:0,max:6,step:.1,prec:1,unit:'nm'},blur:{label:'Added blur (σ)',min:.14,max:.67,step:.001,prec:3,unit:'nm'},cut:{label:'Template reach',min:0,max:1,step:.01,prec:2,unit:''}};
function paint(s,f='',wk='',fo=1){
 V.innerHTML=s;setFormula(f);widget(wk,wk?WDEF[wk]:null);
 F.style.opacity=fo;W.style.opacity=fo;
}
function rangeBox(x,y,w,h,text,col=C.ice){return rect(x,y,w,h,'#0d1923',1,C.grid,8)+tx(x+23,y+43,text,26,col);}
function axesTitle(){
 return rect(0,0,1280,720,C.base)+rect(0,0,1280,720,'#16293a',.18)+line(552,117,552,597,'#476577',1)+tx(88,280,'Spectral Line',77,C.ink,'start',600)+tx(88,404,'Blending',77,C.ink,'start',600);
}
function opening(u,zoom=0){
 const t=sm(u), z=sm(zoom), titleB=[568,125,632,460], big=[119,141,1040,385], b=titleB.map((v,i)=>L(v,big[i],t));
 const dom=[L(1245,1272,z),L(1297,1295,z)], high=D.opening, yy=norm(high[1]), [X,Y]=scale(b,dom,1.06);
 let s=rect(0,0,1280,720,C.base);
 if(t<1)s+=group(axesTitle(),1-sm(t/.66));
 if(t>0)s+=group(axes(b,dom,1.06,['λ (nm)','relative flux'],z>.6?[1275,1280,1285,1290]:[1252,1265,1278,1290]),sm((t-.62)/.38));
 const xx=nm(high[0]);
 const ribbon=trace(xx,yy,X,Y,C.teal,18,'',.028)+trace(xx,yy,X,Y,C.teal,9,'',.09)+trace(xx,yy,X,Y,C.teal,3.8)+points(xx,yy,X,Y,C.teal,2.1,(j)=>j%2===0);
 s+=clip('opening-clip',b,ribbon);
 if(z>.5){const a=sm((z-.5)/.5);s+=group(line(X(1283.387),Y(.99),X(1283.387),116,C.yellow,1.6)+tx(X(1283.387),110,'Paβ',26,C.yellow,'middle')+line(X(1280),Y(.077),X(1280)-35,Y(.25),C.pink,1.6)+tx(X(1280)-41,Y(.27),'blue-side feature',23,C.pink,'end'),a)}
 return s;
}
function measuredCompare(mode){
 const d=D.primary,B=refB,dom=mode?[1245,1327]:[1272,1295],[X,Y]=scale(B,dom,1.06);
 let val=d.m;
 if(mode===1)val=D.primaryPrism;
 let s=heading(mode?'Same target through PRISM':'Same target at two resolutions')+axes(B,dom,1.06,['λ (nm)','relative flux'],mode?[1255,1275,1295,1315]:[1275,1280,1285,1290]);
 s+=clip('compare',B,trace(nm(d.h[0]),norm(d.h[1]),X,Y,C.teal,4)+trace(nm(val[0]),norm(val[1]),X,Y,C.pink,2.8,'8 6')+points(nm(val[0]),norm(val[1]),X,Y,C.pink,6.6));
 s+=legend(150,620,'G140H',C.teal)+legend(350,620,mode?'PRISM':'G140M',C.pink,'8 6')+tx(1158,620,'Each trace scaled to its own peak',22,C.grey,'end');
 return s;
}
function gaussian(x,m,s){return Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI))}
function toy(mode,d){
 const p0=.2,sigma=.75,v=p0*(1-p0)*d*d, sig=Math.sqrt(sigma*sigma+v),cx=p0*d;
 const B=[145,165,1000,315], dom=[-4,8], top=.66,[X,Y]=scale(B,dom,top);
 const xs=Array.from({length:221},(_,j)=>-4+j*12/220);
 const b0=xs.map(x=>(1-p0)*gaussian(x,0,sigma)),b1=xs.map(x=>p0*gaussian(x,d,sigma)),both=b0.map((x,i)=>x+b1[i]),same=xs.map(x=>gaussian(x,cx,sig));
 let s=heading(mode===0?'Two lines, one adjustable separation':'Different profiles can have the same width')+axes(B,dom,top,['offset (nm)','unit-area profile'],[-4,-2,0,2,4,6]);
 s+=clip('toy',B,trace(xs,b0,X,Y,C.teal,2.2,'8 6')+trace(xs,b1,X,Y,C.teal,2.2,'8 6')+trace(xs,both,X,Y,C.teal,4.3)+(mode?trace(xs,same,X,Y,C.pink,4,'11 8'):''));
 s+=legend(145,552,'Two narrow components',C.teal)+(mode?legend(535,552,'Single line, equal mean and variance',C.pink,'11 8'):'');
 return s;
}
function deriv(mode){
 if(mode===0){
  const start=240, end=1038, Y=329;
  return heading('A weighted center')+line(start,Y,end,Y,C.grey,3)+dot(start,Y,13,C.teal)+dot(end,Y,10,C.teal)+dot(start+.2*(end-start),Y,9,C.yellow)
   +tx(start,Y-43,'80% of the light',33,C.teal,'middle')+tx(end,Y-43,'20% of the light',33,C.teal,'middle')
   +tx(start,Y+61,'0',35,C.ice,'middle')+tx(end,Y+61,'Δ',35,C.ice,'middle')+tx(start+.2*(end-start),Y+109,'center',32,C.yellow,'middle');
 }
 const Y=295;
 return heading('Spread within a line and between lines')
  +line(225,Y,1055,Y,C.grey,3)+dot(225,Y,13,C.teal)+dot(1055,Y,10,C.teal)+dot(391,Y,7,C.yellow)
  +line(225,Y+54,391,Y+54,C.pink,5)+line(391,Y+54,1055,Y+54,C.pink,5)
  +tx(308,Y+102,'pΔ',32,C.pink,'middle')+tx(722,Y+102,'(1−p)Δ',32,C.pink,'middle')
  +tx(225,Y-38,'σ²',30,C.teal,'middle')+tx(1055,Y-38,'σ²',30,C.teal,'middle');
}
function variance(d){
 const v=.16*d*d, B=96, K=108,v0=.5625, H=101;
 return heading('Move the lines without changing their widths')
  +rect(B,211,K*v0,H,C.teal,1,'',4)+rect(B+K*v0,211,K*v,H,C.pink,1)
  +tx(B,184,'within',23,C.teal)+tx(B+K*v0+14,184,'between',23,C.pink)
  +line(B,352,B+K*7,352,C.grey)+[0,1,2,3,4,5,6,7].map(j=>line(B+K*j,350,B+K*j,362,C.ice)+tx(B+K*j,389,String(j),27,C.ice,'middle')).join('')
  +tx(B+K*7+50,389,'nm²',24,C.ice)+tx(1135,261,fmt(v0+v,4)+' nm²',50,C.yellow,'end',600);
}
function calScene(d, kind, blur=.345, progress=1){
 const high=d.cal.h, mid=d.cal.m, dom=nm(d.conf.fitWindow), B=lowB,[X,Y]=scale(B,dom,1.06), k=kind===2;
 let s=heading(k?'Choose the added blur on the anchor':kind?'Smooth, then sample into the wider bins':'Calibrate on '+d.conf.calibrationLabel);
 s+=axes(B,dom,1.06,['λ (nm)','relative flux'],[0,1,2].map(j=>Math.round(L(dom[0],dom[1],(j+1)/4))));
 let curves=trace(nm(high[0]),norm(high[1]),X,Y,C.teal,4)+points(nm(mid[0]),norm(mid[1]),X,Y,C.pink,5.5);
 if(kind){
  const xx=nm(high[0]), a=norm(high[1]);let v= d===D.primary?blur:d.blurSigmaNm;
  const fine=Array.from({length:161},(_,i)=>L(dom[0],dom[1],i/160));
  const g=fine.map(z=>a.reduce((sum,m,i)=>sum+m*Math.exp(-.5*((z-xx[i]-d.offsetNm)/Math.max(v,.005))**2),0));
  curves+=group(trace(fine,norm(g),X,Y,C.yellow,3.4,'8 5'),progress);
 }
 s+=clip('anchor',B,curves);
 s+=legend(149,576,d.conf.high.toUpperCase(),C.teal)+legend(357,576,d.conf.low.toUpperCase()+' samples',C.pink);
 if(kind===1){
  const mx=nm(mid[0]), mp=norm(d.cal.curve), edges=[mx[0]-(mx[1]-mx[0])/2,...mx.slice(0,-1).map((a,j)=>(a+mx[j+1])/2),mx.at(-1)+(mx.at(-1)-mx.at(-2))/2];
  const boxes=mx.map((a,j)=>rect(X(edges[j]),B[1]+B[3]-8,X(edges[j+1])-X(edges[j]),8,C.yellow,.40,C.base)).join('');
  s+=group(clip('integration',B,boxes+points(mx,mp,X,Y,C.yellow,4.2))+legend(647,576,'Modeled bin averages',C.yellow,'8 5'),progress);
 }
 if(kind===2){
  const t=d.cal.sigmas.indexOf(blur);let i=t>=0?t:Math.round((blur-d.cal.sigmas[0])/(d.cal.sigmas[1]-d.cal.sigmas[0]));i=clamp(i,0,d.cal.errors.length-1);
  s+=tx(1152,575,'Anchor error ≈ '+fmt(d.cal.errors[i],1),25,C.yellow,'end');
 }
 return s;
}
function process(){
 const b=[100,495,893], s=['High-resolution record','Frozen blur and bins','Target prediction'];
 let k=heading('Freeze the transformation');
 for(let i=0;i<3;i++) {
  k+=rect(b[i],275,287,115,'#132533',1,C.grid,8)+tx(b[i]+143.5,345,s[i],26,i===1?C.yellow:C.teal,'middle',600);
  if(i<2)k+=line(b[i]+288,332,b[i+1]-12,332,C.ice,2)+tx(b[i+1]-15,340,'›',30,C.ice,'end');
 }
 return k+tx(640,489,'Only brightness and local background are fit in each target split.',30,C.ink,'middle');
}
function templates(d,f=0){
 const b=refB,dom=nm(d.conf.displayWindow), hi=d.h,[X,Y]=scale(b,dom,1.06);
 const test=d===D.transfer?'Brβ through G235H':d===D.control?'Near 4.30 µm through G395H':'Paβ through G140H';
 let s=heading(test)+axes(b,dom,1.06,['λ (nm)','relative flux'],[0,1,2].map(j=>Math.round(L(dom[0],dom[1],(j+1)/4))))+legend(150,618,'Measured high-resolution profile',C.teal);
 const xx=nm(hi[0]), yh=norm(hi[1]), min=d.conf.one[0]*1000,max=d.conf.one[1]*1000;
 let k=trace(xx,yh,X,Y,C.teal,3.8)+points(xx,yh,X,Y,C.teal,2.1);
 if(f>0){
  const domA=d.conf.multi[0]*1000,domB=d.conf.multi[1]*1000,u=sm(f);
  const lims=[L(min,domA,u),L(max,domB,u)];
  k=rect(X(domA),b[1],X(domB)-X(domA),b[3],C.teal,.07)+rect(X(lims[0]),b[1],X(lims[1])-X(lims[0]),b[3],C.yellow,.115)
   +k+line(X(min),b[1],X(min),b[1]+b[3],C.pink,2.2,'8 6')+line(X(max),b[1],X(max),b[1]+b[3],C.pink,2.2,'8 6');
  s+=group(legend(635,618,'Core gate',C.pink,'8 6')+legend(827,618,'Wider high template',C.yellow),sm(f*3));
 }
 return s+clip('templates',b,k);
}
function lowchart(d,mode,pr=1){
 const b=refB,dom=nm(d.conf.displayWindow), mid=d.m,y=mid[1], x=nm(mid[0]),mx=Math.ceil(max(y)*1.13/1000)*1000;
 const [X,Y]=scale(b,dom,mx);
 let s=heading(mode===0?'Predict the unfilled bins':d.conf.targetLabel+' at '+d.conf.low.toUpperCase())+axes(b,dom,mx,['λ (nm)','flux (µJy)'],[0,1,2].map(j=>Math.round(L(dom[0],dom[1],(j+1)/4))));
 let t=points(x,y,X,Y,C.teal,5.8,j=>j%2===0);
 const rev=mode?sm((pr-.24)/.50):0;
 const wavelengthTicks=x.map((k,j)=>j%2===1?line(X(k),b[1]+b[3]-16,X(k),b[1]+b[3]-2,C.grey,3):'').join('');
 t+=group(points(x,y,X,Y,C.teal,5.8,j=>j%2===1),rev)+group(wavelengthTicks,1-rev);
 if(mode){
  const pred=trace(x,d.core.exact,X,Y,C.pink,4,'8 6')+trace(x,d.full.exact,X,Y,C.yellow,4)+points(x,d.core.exact,X,Y,C.pink,3.1)+points(x,d.full.exact,X,Y,C.yellow,3.1);
  t+=clip('sweep',[b[0],b[1],b[2]*sm(pr),b[3]],pred);
 }
 s+=clip('lowchart',b,t);
 if(mode){s+=legend(151,620,'Observed',C.teal)+legend(365,620,'Dominant line only',C.pink,'8 6')+legend(686,620,'Wider high template',C.yellow);}
 else s+=legend(151,620,'G140M visible',C.teal)+legend(478,620,'Withheld λ only',C.grey)+tx(1164,620,'Then swap the splits',23,C.ice,'end');
 return s;
}
function residual(){
 const d=D.primary,x=nm(d.m[0]),b=refB,dom=nm(d.conf.displayWindow),lo=-175,hi=175,[X,Y]=scale(b,dom,hi,lo);
 let s=heading('Look for a structured miss')+axes(b,dom,hi,['λ (nm)','residual / supplied error'],[1275,1280,1285,1290],lo)+line(b[0],Y(0),b[0]+b[2],Y(0),C.ice,2);
 return s+clip('residual',b,trace(x,d.core.standardizedResidual,X,Y,C.pink,3,'8 6')+points(x,d.core.standardizedResidual,X,Y,C.pink,5)+trace(x,d.full.standardizedResidual,X,Y,C.yellow,3)+points(x,d.full.standardizedResidual,X,Y,C.yellow,5))
 +legend(150,620,'Dominant line only',C.pink,'8 6')+legend(500,620,'Wider high template',C.yellow);
}
function result(d,metric,progress=1){
 const normed=metric==='scaledRms', cap=normed?(d===D.control?5:65):425;
 let s=heading(normed?'Held error, scaled by supplied errors':'Held error, in flux units');
 const x=412,w=706,y=225,len=v=>w*v/cap;
 const vals=[d.core[metric],d.full[metric]],col=[C.pink,C.yellow],title=['Dominant line only','Wider high template'];
 for(let i=0;i<2;i++){
  const pos=y+i*109;
  s+=tx(x-23,pos+42,title[i],30,C.ink,'end')+rect(x,pos,w,62,'#1c3344',1,'',4)+rect(x,pos,len(vals[i])*sm(progress),62,col[i],1,'',4)
   +group(tx(1178,pos+42,fmt(vals[i],d===D.control?3:normed?2:1),33,col[i],'end',600),sm((progress-.8)/.2));
 }
 s+=line(x,477,x+w,477,C.ice)+[0,.25,.5,.75,1].map(f=>line(x+w*f,475,x+w*f,488,C.ice)+tx(x+w*f,514,fmt(f*cap,cap===5?2:0),22,C.ice,'middle')).join('')
  +tx(x,571,d.m[0].length+' target bins',23,C.grey)+tx(x+w,571,normed?'RMS of residual/error':'RMS (µJy)',23,C.grey,'end')+(d===D.control?tx(1118,198,'Scale shown: 0–5',22,C.ice,'end'):'');
 return s;
}
function carryPlan(){
 return heading('Transfer the recipe, not the number')
 +rangeBox(100,200,1070,75,'G140: fit Paδ, then predict Paβ',C.teal)
 +rangeBox(100,340,1070,75,'G235: fit Paα, then predict Brβ',C.yellow)
 +line(128,275,128,341,C.ice,2)+tx(128,460,'Same nebula. Other line and grating.',28,C.ice);
}
function scope(){
 return heading('Separate source width from instrument width')
 +tx(148,237,'Same extracted spectrum',33,C.teal)+tx(148,306,'Observed width',50,C.ink,'start',600)
 +line(148,353,1131,353,C.grid,2)
 +tx(148,416,'Independent calibration',33,C.yellow)+tx(148,486,'Another instrument or a known reference',38,C.ink,'start',600);
}
function challenge(reveal){
 const Y=294;
 return heading(reveal?'The pair cannot account for that width':'Could this pair explain the width?')
 +line(244,Y,1013,Y,C.grey,3)+dot(410,Y,12,C.teal)+dot(819,Y,12,C.teal)
 +tx(410,Y-39,'σ = 1 nm',27,C.teal,'middle')+tx(819,Y-39,'σ = 1 nm',27,C.teal,'middle')
 +line(410,Y+55,819,Y+55,C.pink,4)+tx(615,Y+96,'2 nm apart',35,C.pink,'middle')
 +tx(640,Y+158,'Measured variance: 2.44 nm²',35,C.ink,'middle',600);
}
function takeaway(){
 return heading('What another spectrum can test')+tx(125,238,'The extra structure improved two predictions.',40,C.teal)
 +line(125,286,1140,286,C.grid)+tx(125,380,'At coarse sampling, it barely changed one.',38,C.ink)
 +line(125,428,1140,428,C.grid)+tx(125,515,'None is a direct measurement of intrinsic width.',33,C.yellow);
}
function widthScale(){
 const l=1283.387,b=[154,198,980,306],dom=[1278,1288],[X,Y]=scale(b,dom,1.08);
 const h=D.primary.h;
 let s=heading('How wide is one resolution element here?')+
   axes(b,dom,1.08,['λ (nm)','relative flux'],[1278,1280,1282,1284,1286])+
   clip('widthScale',b,trace(nm(h[0]),norm(h[1]),X,Y,C.teal,4));
 for(const [j,[name,r,c]] of [['G140H',2700,C.teal],['G140M',1000,C.pink]].entries()){
   const x=795,y=178+j*52,w=b[2]*(l/r)/(dom[1]-dom[0]);
   s+=line(x,y,x+w,y,c,7)+line(x,y-10,x,y+10,c,2)+line(x+w,y-10,x+w,y+10,c,2)+
      tx(x+w+24,y+9,name+' ≈ '+fmt(l/r,2)+' nm',23,c);
 }
 return s+tx(148,610,'Nominal λ/R scale, not a measured line width or a pixel width.',27,C.ice);
}
function oneBin(){
 const a=D.primary.cal, d=D.primary, xx=nm(a.h[0]), lower=nm(a.m[0]);
 const j=a.m[1].indexOf(max(a.m[1])), mid=lower[j], left=(lower[j-1]+mid)/2,right=(mid+lower[j+1])/2;
 const b=[149,178,995,317],dom=[left-1.38,right+1.38],[X,Y]=scale(b,dom,1.08);
 const raw=norm(a.h[1]), samples=Array.from({length:160},(_,k)=>L(dom[0],dom[1],k/159));
 const w=samples.map(z=>raw.reduce((v,y,k)=>v+y*Math.exp(-.5*((z-xx[k]-d.offsetNm)/d.blurSigmaNm)**2),0));
 const y0=norm(w);
 let s=heading('What goes into one detector bin?')+
   axes(b,dom,1.08,['λ (nm)','relative flux'],[left,mid,right].map(x=>+x.toFixed(2)))+
   rect(X(left),b[1],X(right)-X(left),b[3],C.yellow,.12,C.yellow)+
   clip('one-bin',b,trace(samples,y0,X,Y,C.teal,4))+
   line(X(mid),b[1],X(mid),b[1]+b[3],C.grey,2,'6 7');
 return s+tx(149,598,'Average across the shaded width, not at the tick in its middle.',30,C.ink)+
   tx(149,643,'One modeled Paδ anchor bin on the measured wavelength grid.',23,C.ice);
}
function oneResidual(){
 const d=D.primary, z=d.m[1], x=nm(d.m[0]), good=x.map((t,k)=>[Math.abs(d.core.exact[k]-z[k])-Math.abs(d.full.exact[k]-z[k]),k]).sort((a,b)=>b[0]-a[0])[0][1];
 const lo=Math.min(z[good],d.core.exact[good],d.full.exact[good]), hi=Math.max(z[good],d.core.exact[good],d.full.exact[good]);
 const g=t=>199+866*(t-lo+20)/(hi-lo+40);
 let s=heading('How far did each prediction miss this bin?')+
   tx(151,152,'A selected '+fmt(x[good],2)+' nm bin with a large difference between the two fits.',24,C.ice)+
   line(198,342,1065,342,C.grey,3);
 for(const [j,[v,name,c]] of [[z[good],'Measure',C.teal],[d.core.exact[good],'Core only',C.pink],[d.full.exact[good],'Wider template',C.yellow]].entries()){
   const xp=g(v), xLab=j===0?640:j===1?195:1060, yy=j===0?246:470;
   s+=dot(xp,342,7,c)+line(xp,342,xLab,yy+(j===0?26:-32),c,2)+tx(xLab,yy,name+': '+fmt(v,1)+' µJy',29,c,j===0?'middle':j===1?'start':'end');
 }
 return s+tx(640,602,'The next plot checks whether one miss is part of a pattern.',27,C.ink,'middle');
}
function coarseHold(){
 const d=D.control,b=[145,183,1003,324],dom=nm(d.conf.displayWindow),h=d.h,[X,Y]=scale(b,dom,1.05);
 return heading('Does this detector resolve the structure?')+
   axes(b,dom,1.05,['λ (nm)','relative flux'],[4260,4280,4300,4320,4340])+
   clip('coarse-hold',b,trace(nm(h[0]),norm(h[1]),X,Y,C.teal,4)+nm(d.m[0]).map(v=>line(X(v),b[1]+b[3],X(v),b[1]+b[3]-24,C.yellow,3)).join(''))+
   legend(151,591,'Measured G395H',C.teal)+legend(454,591,'PRISM wavelength samples only',C.yellow)+
   tx(152,652,'Commit before revealing the held PRISM scores.',24,C.ice);
}
const exact=[
 ()=>opening(0),()=>opening(1),()=>opening(1,1),()=>measuredCompare(0),()=>measuredCompare(1),
 ()=>toy(0,val.delta),()=>toy(1,val.delta),()=>deriv(0),()=>deriv(1),()=>variance(val.delta2),()=>calScene(D.primary,0),
 ()=>calScene(D.primary,1),()=>calScene(D.primary,2,val.blur),()=>process(),()=>templates(D.primary),()=>templates(D.primary,val.cut),
 ()=>lowchart(D.primary,0),()=>lowchart(D.primary,1),()=>residual(),()=>result(D.primary,'scaledRms'),()=>result(D.primary,'rmsMicroJy'),
 ()=>carryPlan(),()=>calScene(D.transfer,0),()=>templates(D.transfer,1),()=>result(D.transfer,'scaledRms'),
 ()=>templates(D.control,1),()=>result(D.control,'scaledRms'),()=>scope(),()=>heading('A different PRISM experiment')+tx(640,659,'Galaxy Hβ and [O III] through a microshutter',29,C.ink,'middle'),
 ()=>challenge(false),()=>challenge(true),()=>takeaway(),()=>opening(1),()=>'',()=>widthScale(),()=>oneBin(),()=>oneResidual(),()=>coarseHold()
];
const FORM={
 7:String.raw`\mu = (1-p)\,0 + p\,\Delta = p\,\Delta`,
 8:String.raw`\operatorname{Var}(X) = \underbrace{\sigma^2}_{\text{within}} + \underbrace{p(1-p)\Delta^2}_{\text{between}}`,
 9:String.raw`\operatorname{Var}(X)=\sigma^2+0.16\,\Delta^2`,
 13:String.raw`v_i = g\,\frac{1}{|I_i|}\int_{I_i}(h*K)(\lambda)\,d\lambda + a+b\lambda`,
 30:String.raw`1+4p(1-p) \le 1+4\times\frac14 = 2\ \mathrm{nm}^2`
};
const WIDGET={5:'delta',6:'delta',9:'delta2',12:'blur',15:'cut'};
let pos=0,target=0,anim=0,paused=false,T=0,started=0,base=0,lastCommit=-1;
let prefers=matchMedia('(prefers-reduced-motion: reduce)');
const bar=ProjectionControls.mount({count:labels.length,goTo:i=>go(i,true),replayAtEnd:true});document.querySelector('.projection-seek input').dataset.guilloche='off';
const paintSources=()=>{const div=document.createElement('div');TalkSources.render(div,TalkSources.collect(citations),{columns:2});Q.innerHTML='<h2>References and credits</h2>';Q.append(div);const note=document.createElement('aside');note.textContent='DJA msaexp reductions of NASA/ESA/CSA JWST CAL‑1125 spectra. Generated plots use scoped wavelengths and sample values. Zhou et al. Fig. 1 shown unchanged under CC BY 4.0.';Q.append(note);};paintSources();
function layout(){stage.style.setProperty('--scale',Math.min(innerWidth/1280,(innerHeight-16)/720))}
addEventListener('resize',layout);layout();
function render(){
 const i=Math.round(pos), a=Math.floor(pos), f=pos-a,nearest=order[i],left=order[a],right=order[Math.min(a+1,order.length-1)];
 let svg='', display=nearest, opacity=1;
 P.hidden=nearest!==28;Q.hidden=nearest!==33;
 if(f>1e-6 && f<1-1e-6){
  if(left===0&&right===1){svg=opening(f);display=0;}
  else if(left===1&&right===2){svg=opening(1,f);display=1;}
  else if(left===10&&right===11){svg=calScene(D.primary,1,.345,sm(f));display=f>.64?11:10;}
  else if(left===14&&right===15){svg=templates(D.primary,sm(f)*val.cut);display=f>.70?15:14;}
  else if(left===16&&right===17){svg=lowchart(D.primary,1,sm(f));display=f>.56?17:16;}
  else if((left===18||left===23||left===25)&&right===left+1){
   const d=left===18?D.primary:left===23?D.transfer:D.control;
   if(f<.40){svg=group(exact[left](),1-sm(f/.40));display=left;}
   else{svg=result(d,'scaledRms',sm((f-.40)/.60));display=left+1;}
  }
  else {
   if(f<=.46){svg=group(exact[left](),1-sm(f/.46));display=left;opacity=1-sm(f/.46);}
   else if(f>=.54){svg=group(exact[right](),sm((f-.54)/.46));display=right;opacity=sm((f-.54)/.46);}
   else {svg='';display=-1;opacity=0;}
  }
 } else svg=exact[nearest]();
 if(nearest===28&&f>1e-6&&f<1-1e-6)P.style.opacity=display===28?opacity:0;else P.style.opacity=1;
 if(nearest===33&&f>1e-6&&f<1-1e-6)Q.style.opacity=display===33?opacity:0;else Q.style.opacity=1;
 paint(svg,FORM[display]||'',WIDGET[display]||'',opacity);
}
function frame(now){const d=started===0?(started=now,0):now-started, f=T<=0?1:clamp(d/T,0,1);
 pos=L(base,target,f);render();if(f<1)anim=requestAnimationFrame(frame);else {anim=0;pos=target;render();commit();}
}
function commit(){bar.update(clamp(target,0,labels.length-1));if(lastCommit===target)return;lastCommit=target;ann.textContent=labels[target];dispatchEvent(new CustomEvent('talk:snap',{detail:target}));}
function go(i,seek=false){target=clamp(i,0,labels.length-1);cancelAnimationFrame(anim);anim=0;paused=false;bar.update(target);if(seek||prefers.matches||Math.abs(pos-target)<1e-6){pos=target;render();commit();return;}base=pos;started=0;const distance=Math.abs(target-base),k=Math.min(Math.floor(target),Math.floor(base));T=distance*(k===0?1450:k===1?1150:k===10||k===14||k===16?1150:650);anim=requestAnimationFrame(frame);}
function hold(){if(anim){cancelAnimationFrame(anim);anim=0;paused=true;return true;}return false;}
function pause(){if(hold())return;if(paused)go(target);}
function replay(){if(target===0&&pos===0)return;pos=Math.max(0,target-1);render();go(target);}
addEventListener('keydown',e=>{if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
 const a=document.activeElement;if(a&&/^(INPUT|BUTTON|A|TEXTAREA|SELECT)$/.test(a.tagName)&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))return;
 const op={
  ArrowRight:()=>go(target===labels.length-1?0:target+1),ArrowLeft:()=>go(target-1),PageDown:()=>go(target+1),PageUp:()=>go(target-1),
  Home:()=>go(0,true),End:()=>go(labels.length-1,true),' ':pause,r:replay,R:replay
 }[e.key];if(op){e.preventDefault();op();}
});
let touch=null;
addEventListener('touchstart',e=>{if(e.target.closest('nav,#widget,#sources'))return;touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))go(target+(dx<0?1:-1));},{passive:true});
window.SpectralTalk={go,labels,citations,index:()=>target,position:()=>pos,paused:()=>paused};
go(0,true);
