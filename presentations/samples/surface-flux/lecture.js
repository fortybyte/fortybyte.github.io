/* Every navigation position is a stable camera checkpoint. All geometry is numerical:
   a tilt morph never interpolates a displayed number independently of its roof. */
(function(root){
'use strict';
const T=String.raw;
const S={
  graph:['Arthur Mattuck, MIT 18.02SC, Session 82\nSurface Integrals, V9.3, p. 1, formula (11a) and the cross-product construction','https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/b9ba75cb22dfa18f5976d78bb016ddc7_MIT18_02SC_MNotes_v9.3to4.pdf#page=1'],
  vector:['G. Strang and E. Herman, OpenStax, Calculus Volume 3\n§6.6, Surface Integrals of Vector Fields: orientation and the flux integral','https://openstax.org/books/calculus-volume-3/pages/6-6-surface-integrals'],
  div:['G. Strang and E. Herman, OpenStax, Calculus Volume 3\n§6.8, The Divergence Theorem: closed surfaces and the outward normal','https://openstax.org/books/calculus-volume-3/pages/6-8-the-divergence-theorem']
};
const Q=s=>'<div class="question">'+s+'</div>';
const H=s=>'<h1>'+s+'</h1>', P=s=>'<p>'+s+'</p>';
function M(tex,k=''){return '<div class="formula '+k+'" data-tex="'+tex+'"></div>'}
const read=(...items)=>'<div class="read">'+items.join('')+'</div>';
const live=(key,cls='readout')=>'<span class="'+cls+'" data-value="'+key+'"></span>';
const pair=(t,a,b)=>Q(t)+'<div class="left">'+a+'</div><div class="right">'+b+'</div>';
const aTitle='Rigid sheet', bTitle='Fixed footprint';
const labTilt=['tilt','Tilt',0,60,1,'°'],rigidTilt=['tilt','Tilt',0,90,1,'°'],slope=['m','Slope m',0,2,.05,''],wind=['u','Wind u',-4,2,.1,''],height=['z','Height z',0,1,.01,''],exp=['lambda','Expansion λ',0,2,.01,''];
// Parameters vary independently; display and counters use the same model as the drawing.
const base={roof:1,opening:0,ox:342,oy:620,scale:350,beta:.47,elev:.43,tilt:60,stretch:0,twin:0,projection:0,rain:1,paths:0,witness:0,patch:0,baseCue:0,normal:0,force:0,dim:0,lengths:0,edges:0,axes:0,sign:1,u:0,graph:0,side:0,probe:0,swirl:0,dome:0,dcx:430,dcy:525,radius:290,shell:0,paint:0,z:.54,lambda:1,cap:0,disk:0,volume:0,normalFlow:0,wheels:0,net:0,twoDome:0,point:0,density:0,highlight:0,through:0};
const double={...base,ox:353,oy:590,scale:220,elev:.39,beta:.49,twin:1,tilt:60};
const flat={...base,beta:0,elev:0,ox:221,oy:585,scale:413,side:1,dim:1,projection:1,paths:1};
const fixed={...base,stretch:1,ox:327,oy:662,scale:239,tilt:45,projection:1};
const windBase={...base,stretch:1,tilt:45,ox:232,oy:607,scale:355,beta:0,elev:0,side:1,normal:1,force:1,rain:0,through:1,axes:1};
const hemi={...base,roof:0,rain:0,dome:1,dcx:430,dcy:506,radius:294,swirl:1,point:1};
const grow={...hemi,swirl:0,shell:1,point:0,lambda:1.5};
const beats=[];
function beat(name,scene,html,controls=[],sources=[S.vector],motion=870){
  beats.push({n:beats.length+1,name,scene,html,controls,sources,motion});
}
beat('Surface flux', {...base,opening:1,tilt:25,ox:923,oy:640,scale:507,beta:.53,elev:.42}, '<div class="type">Surface<br>flux</div>', [], [S.vector], 1720);
beat('A rain test', {...double,tilt:32,rain:0}, pair('Which roof catches more rain?',aTitle,bTitle), [labTilt], [S.vector], 1840);
beat('The vertical paths', {...double,rain:0,paths:1,projection:1,witness:1}, pair('Which drops hit the roof?',aTitle,bTitle), [labTilt], undefined, undefined);
beat('Collection at 60°', {...double,rain:0,paths:1,projection:1}, pair('How much, at 2 m/s straight down?',aTitle+live('rainA','measure'),bTitle+live('rainB','measure')), [labTilt], undefined, undefined);
beat('One rigid square', {...base,tilt:35,projection:1,paths:1}, read(H('Keep one square metre of sheet.'),P('What changes on the ground?')), [rigidTilt], undefined, undefined);
beat('Projected width', {...flat}, read(H('Look along the hinge.'),M(T`w=(1\,\mathrm{m})\cos\theta`,'huge'),live('width')), [rigidTilt], undefined, undefined);
beat('A choice of side', {...flat,dim:0,force:1,normal:1,rain:0,paths:0}, read(H('Which way is positive?'),M(T`\mathbf F=(0,0,-2)`),M(T`\hat{\mathbf n}=(-\sin\theta,0,\cos\theta)`,'small')), [rigidTilt], undefined, undefined);
beat('The signed rate', {...flat,dim:0,force:1,normal:1,rain:0,paths:0}, read(M(T`\Phi=\iint_S\mathbf F\cdot\hat{\mathbf n}\,dS`),M(T`\mathbf F\cdot\hat{\mathbf n}=-2\cos\theta`,'small'),P('The field and normal are constant. The area is one.')), [rigidTilt], undefined, undefined);
beat('Edge-on limit', {...flat,tilt:90,dim:0,normal:1,force:1,rain:0,paths:0}, read(M(T`\Phi=-2\cos\theta`,'huge'),live('fluxA'),P('Signed flux, in m³/s')), [rigidTilt], undefined, undefined);
beat('The fixed footprint', {...fixed,paths:1}, read(H('Now keep the base fixed.'),M(T`z=mx,\quad 0\le x,y\le1`,'small'),P('The sheet can stretch.')), [slope], [S.graph,S.vector], 1370);
beat('Area of the ramp', {...fixed,tilt:Math.atan(2)*180/Math.PI,paths:0,lengths:1,edges:0,rain:0}, read(H('How much sheet?'),M(T`A=\sqrt{1+m^2}`,'huge'),live('area')), [slope], [S.graph], undefined);
beat('Two edge vectors', {...fixed,edges:1,axes:1,rain:0}, read(M(T`\mathbf r(x,y)=(x,y,mx)`,'small'),M(T`\color{#FFD54A}{\mathbf r_x}=(1,0,m)`),M(T`\color{#F5A4BF}{\mathbf r_y}=(0,1,0)`)), [slope], [S.graph], undefined);
beat('Oriented area', {...fixed,edges:1,normal:1,rain:0,patch:1}, read(M(T`\mathbf N=\mathbf r_x\times\mathbf r_y=(-m,0,1)`,'small'),M(T`\hat{\mathbf n}\,dS=(-m,0,1)\,dx\,dy`,'small'),P('Its direction gives the side. Its length carries the area.')), [slope], [S.graph], undefined);
beat('The vertical component', {...fixed,normal:1,force:1,rain:0,patch:1}, read(M(T`(0,0,-2)\cdot(-m,0,1)`),M(T`\Phi=\int_0^1\!\int_0^1 -2\,dx\,dy`),live('fluxB')), [slope], [S.graph,S.vector], undefined);
beat('Compare signed rates', {...double,projection:1,paths:1}, pair('Same tilt. Different constraints.',aTitle+live('phiA','measure'),bTitle+live('phiB','measure')), [labTilt], [S.vector,S.graph], 1370);
beat('A sideways current', {...windBase,u:1,projection:1,baseCue:1}, read(H('What if the flow comes from the side?'),M(T`\mathbf F=(u,0,-2)`),P('The slope is one.')), [wind], [S.graph,S.vector], 1380);
beat('Two contributions', {...windBase,u:-1}, read(M(T`\Phi=(u,0,-2)\cdot(-m,0,1)`,'small'),M(T`\Phi=-mu-2`,'huge'),live('windSplit','readout smaller')), [wind], [S.graph,S.vector], undefined);
beat('Tangency', {...windBase,u:-2}, read(H('Can the flow miss every crossing?'),M(T`m=1,\quad\Phi=-u-2`),live('windPhi')), [wind], [S.graph,S.vector], undefined);
beat('The opposite face', {...windBase,u:-3}, read(H('Which face does it enter?'),M(T`m=1,\quad\Phi=-u-2`),live('windPhi')), [wind], [S.graph,S.vector], undefined);
beat('Reverse the normal', {...windBase,u:-3,sign:-1}, read(H('Same flow. Other normal.'),M(T`\Phi_{\rm down}=-\Phi_{\rm up}`),live('windPhi'),P(live('face','smaller'))), [wind,'flip'], [S.vector], undefined);
beat('An abstract flow', {...hemi,swirl:0,point:1,z:.35}, read(H('Can flow stay tangent to a curved surface?'),M(T`x^2+y^2+z^2=1,\quad z\ge0`,'small'),P('Use the outward normal.')), [height], [S.vector], 1540);
beat('Swirl', {...hemi,z:.35}, read(H('Trace a latitude.'),M(T`\mathbf G=(-y,x,0)`),P('What direction does the field never take?')), [height], undefined, undefined);
beat('Probe the swirl', {...hemi,z:.73,probe:1}, read(M(T`\hat{\mathbf n}=(x,y,z)`),M(T`\mathbf G\cdot\hat{\mathbf n}=-xy+xy`),live('swirlPhi')), [height], undefined, undefined);
beat('No crossing anywhere', {...hemi,point:0,probe:0}, read(H('Zero at <strong>every point.</strong>'),M(T`\iint_S 0\,dS=0`,'huge'),P('Would knowing the total alone be enough?')), undefined, undefined, undefined);
beat('Expansion and downflow', {...grow}, read(H('Change the field, not the dome.'),M(T`\mathbf F=\lambda(x,y,z)-(0,0,2)`,'small'),P('Can we measure the net outward flow?')), [exp], [S.vector,S.div], 1220);
beat('Close the boundary', {...grow,cap:1,disk:1,dcy:475}, read(H('What is missing?'),M(T`\partial V=S\cup D`,'huge'),M(T`\hat{\mathbf n}_D=(0,0,-1)`)), [], [S.div], 1380);
beat('Expansion per volume', {...grow,cap:1,volume:1,dcy:475}, read(M(T`\mathbf F=(\lambda x,\lambda y,\lambda z-2)`,'small'),M(T`\nabla\cdot\mathbf F=\lambda+\lambda+\lambda`,'small'),M(T`=3\lambda`,'huge')), [], [S.div], undefined);
beat('The whole boundary', {...grow,cap:1,volume:1,dcy:475}, read(M(T`\Phi_{S}+\Phi_D=\iiint_V3\lambda\,dV`,'small'),M(T`=3\lambda\,\frac{2\pi}{3}`),M(T`=2\pi\lambda`,'huge')), [], [S.div], undefined);
beat('The downward disk', {...grow,cap:1,disk:1,dcy:475}, read(M(T`\mathbf F\big|_D=(\lambda x,\lambda y,-2)`,'small'),M(T`\mathbf F\cdot(0,0,-1)=+2`,'small'),M(T`\Phi_D=+2\pi`,'huge')), [], [S.div], undefined);
beat('Remove the disk', {...grow,paint:1,dcy:500}, read(M(T`\Phi_S=2\pi\lambda-2\pi`),M(T`=2\pi(\lambda-1)`,'huge'),P('Only the curved surface remains.')), [], [S.div], 1210);
beat('A moving boundary', {...grow,lambda:2,paint:1}, read(M(T`\Phi_S=2\pi(\lambda-1)`),live('shellPhi'),P('Where does the sign change?')), [exp], [S.div,S.vector], undefined);
beat('The zero test', {...grow,lambda:1,paint:0}, read(M(T`\lambda=1,\qquad\Phi_S=0`),H('Does anything cross?')), [], [S.div,S.vector], undefined);
beat('Test one height', {...grow,lambda:1,paint:1,point:1,probe:1,z:.25}, read(M(T`\mathbf F\cdot\hat{\mathbf n}=x^2+y^2+z^2-2z`,'small'),M(T`=1-2z`,'huge'),live('local'),P(live('direction','smaller'))), [height], [S.vector], undefined);
beat('Cancellation', {...grow,lambda:1,paint:1,density:1,point:0,z:.5,dcx:401,dcy:515,radius:270}, read(M(T`dS_{\rm band}=2\pi\,dz`),M(T`\Phi_S=\frac{\pi}{2}-\frac{\pi}{2}=0`,'huge'),P('The crossing changes direction at half height.')), [], [S.vector,S.div], 1010);
beat('Two different zeros', {...hemi,point:0,twoDome:1,dcx:422,dcy:520,radius:246,lambda:1}, pair('What does zero actually tell us?','Tangent everywhere','Opposite rates cancel'), [], [S.vector,S.div], 1240);
beat('One last roof', {...windBase,tilt:Math.atan(.5)/Flux.rad,u:-3,scale:369,oy:544}, read(H('Which shortcut is legal?'),M(T`m=\tfrac12,\quad u=-3`),P('Use the upward normal and a unit footprint.')), ['vote'], [S.graph,S.div], 1450);
beat('Choose the oriented area', {...windBase,tilt:Math.atan(.5)/Flux.rad,u:-3,scale:369,oy:544}, read(M(T`\Phi=(-3,0,-2)\cdot(-\tfrac12,0,1)`,'small'),M(T`=\tfrac32-2=-\tfrac12`,'huge'),P('The gentler slope gives a negative crossing. The wind is unchanged.')), [], [S.graph], undefined);
beat('References and credits', {...base,roof:0,rain:0}, '', [], [], undefined);
root.Lecture={beats,S,chapters:[1,5,10,16,21,25,32,36,38]};
})(window);
