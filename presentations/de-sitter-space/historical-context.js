'use strict';

// Compare equal initial separations and equal H₀. u is H₀ times time since today.
const comparisonModels={
 vacuum:{name:'de Sitter',a:u=>Math.exp(u)},
 radiation:{name:'Radiation only',a:u=>Math.sqrt(1+2*u)},
 matter:{name:'Matter only',a:u=>(1+1.5*u)**(2/3)},
 coasting:{name:'Empty Milne',a:u=>1+u},
 accelerating:{name:'Fluid with w = −⅔',a:u=>(1+u/2)**2}
};
function lateUniverseScale(u){
 const m=.315,v=1-m;
 return (Math.sqrt(m/v)*Math.sinh(Math.asinh(Math.sqrt(v/m))+1.5*Math.sqrt(v)*u))**(2/3);
}
function separationComparison(key){
 const model=comparisonModels[key],W=900,L=60,R=645,T=45,B=266;
 const x=u=>L+u*(R-L),y=a=>B-(a-1)*(B-T)/1.85;
 let s=label(L,25,'Separation / separation today',20,C.white);
 for(const a of [1,1.5,2,2.5]){
  s+=line(L,y(a),R,y(a),C.grid,1)+label(L-10,y(a)+5,a,17,C.soft,'end');
 }
 for(const u of [0,.5,1])s+=line(x(u),B,x(u),B+6,C.soft,1)+label(x(u),B+25,u===0?'Today':String(u),17,C.soft,'middle');
 s+=label((L+R)/2,B+49,'Time after today × H₀',18,C.soft,'middle');
 for(const [f,name,color,offset] of [[lateUniverseScale,'ΛCDM projection',C.white,0],[model.a,model.name,C.teal,0]]){
  const final=f(1),at=y(final)+offset;
  s+=curve(samples(u=>[x(u),y(f(u))],0,1),color,3.5)+dot(R,y(final),5,color);
  s+=label(R+15,at+6,name+'  '+final.toFixed(2)+'×',19,color);
 }
 return fig(W,329,'Two freely drifting markers start with the same separation and expansion rate today. After one initial Hubble time the separation is '+lateUniverseScale(1).toFixed(2)+' times as large in flat matter plus Lambda and '+model.a(1).toFixed(2)+' times as large in '+model.name+'.',s);
}
function inventoryChart(){
 const W=900,L=200,R=830,bar=R-L,rows=[[70,'Our universe',.315],[154,'Pure de Sitter',0]];
 let s=label(L,24,'Energy density today · Planck 2018 flat ΛCDM fit',21,C.white);
 for(const [y,name,m] of rows){
  s+=label(L-16,y+7,name,22,C.white,'end');
  if(m)s+=`<rect x="${L}" y="${y-17}" width="${bar*m}" height="40" fill="${C.fire}"/>`+label(L+bar*m/2,y+10,'31.5% matter',20,C.ink,'middle');
  s+=`<rect x="${L+bar*m}" y="${y-17}" width="${bar*(1-m)}" height="40" fill="${C.teal}"/>`+label(L+bar*(m+(1-m)/2),y+10,m?'68.5% Λ':'100% Λ',20,C.ink,'middle');
 }
 return fig(W,204,'Today’s rounded Planck flat ΛCDM fit has 31.5 percent matter and 68.5 percent cosmological constant. Pure de Sitter has only a cosmological constant.',s);
}

function addHistoricalOpening(){
 beat('einstein','Einstein and the bending of starlight',()=>'<div class="einstein-opening"><img src="einstein-1921.jpg" width="2523" height="3313" alt="Albert Einstein lecturing in Vienna in 1921"><img src="sobral-1919.jpg" width="490" height="533" alt="Sobral, 29 May 1919. Marks on the eclipse photograph identify stars whose positions were compared with reference photographs to test gravitational light deflection."></div>'+eq(tx`G_{\mu\nu}=R_{\mu\nu}-\tfrac12 R\,g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}`));
 beat('einstein','Einstein’s cosmological constant',()=>reference('1917 · Einstein introduces Λ')+eq(tx`G_{\mu\nu}+{\color{#8ed8c3}\Lambda g_{\mu\nu}}=\frac{8\pi G}{c^4}T_{\mu\nu}`)+
  '<div class="history-choices"><div>'+reference('Einstein · matter and positive Λ')+take('Static radius')+'</div><div>'+take('“the biggest blunder he had made in his entire life”')+reference('George Gamow recalling Einstein, 1956')+'</div></div>');
 beat('today-inventory','How close is our universe to de Sitter?',()=>inventoryChart());
 beat('marker-comparison','Why isolate the de Sitter limit?',()=>separationComparison('vacuum'));
}
function vacuumFamily(){
 const W=900,L=48,R=600,y=d=>235-(d-.45)*144,x=u=>L+(R-L)*u;
 let s=label(L,24,'Small separation / initial separation',20,C.white);
 for(const d of [.5,1,1.5])s+=line(L,y(d),R,y(d),C.grid,1)+label(L-8,y(d)+5,d,16,C.soft,'end');
 for(const [f,name,col] of [[Math.cosh,'Positive Λ · de Sitter',C.teal],[()=>1,'Zero Λ · Minkowski',C.white],[Math.cos,'Negative Λ · anti-de Sitter',C.fire]]){
  const yp=y(f(1));s+=curve(samples(u=>[x(u),y(f(u))],0,1),col,3)+dot(R,yp,5,col)+label(R+12,yp+5,name,18,col);
 }
 s+=label(L,270,'Release at rest',17,C.soft)+label(R,270,'One curvature time',17,C.soft,'end');
 return fig(W,290,'Initially parallel nearby timelike geodesics spread in de Sitter, stay parallel in Minkowski, and converge in anti-de Sitter.',s);
}
function addHistoricalReturn(){
 beat('model-return','1932 · The matter-only universe',()=>separationComparison('matter'));
 beat('model-return','The hot early universe · the radiation limit',()=>separationComparison('radiation'));
 beat('model-return','1932 · Milne’s coasting comparison',()=>separationComparison('coasting'));
 beat('model-return','An accelerating fluid · compare its signal reach',()=>separationComparison('accelerating'));
 beat('vacuum-family','Return to Einstein’s equation · change only Λ',()=>vacuumFamily());
}
