'use strict';
function compose(n,votes,controls){
 layout();
 const raw=String.raw;
 const rectRange=(a,b)=>slice(Full,a,b),left=(a,b)=>slice(L,a,b),right=(a,b)=>slice(R,a,b);
 const Q=(id,a,b,s,scale=1)=>question(id,rectRange(a,b),s,tall*scale);
 const msTx=k=>sign(ms(k),3)+' ms';
 const aSig=n>=4&&n<30?window.PILOT?.draws:null;
 if(n===1){
   const side=port?box(Full.x,Full.y+Full.h*.31,Full.w,Full.h*.59):box(W*.45,H0*.044,W*.509,H0*.908);
   ribbon(side);
   const t=port?box(W*.055,H0*.045,W*.89,H0*.25):box(W*.058,H0*.18,W*.395,H0*.63);
   words('title',t,port?'Gravitational-wave<br>time delays':'Gravitational-wave<br>time delays',Math.min(port?W/11.15:W/16.81,H0*.14));
 }
 if(n===2){
   ribbon(left(.012,.95));
   strips('raw',right(.047,.965),PILOT.draws.raw,{left:-250,right:250,mode:'raw',bound:1500});
 }
 if(n===3){
   strips('raw',rectRange(.075,.927),PILOT.draws.raw,{left:-250,right:250,mode:'raw',bound:1500});
 }
 if(n===4)chartPSD('noise',rectRange(.042,.936),PILOT.psd,'psd');
 if(n===5){
   chartPSD('noise',left(.01,.964),PILOT.psd,'psd');
   chartPSD('weight',right(.01,.964),PILOT.psd,'gain');
 }
 if(n===6){
   filterGraph('pass',rectRange(.035,.703));
   const [a,b]=split(rectRange(.748,.97));
   words('wideBand',a,'35–350 Hz',tall*.96,teal);
   words('narrowBand',b,'146–154 Hz',tall*.96,lavender);
 }
 if(n===7){
   strips('fixed-window',rectRange(.019,.81),PILOT.both,{left:-250,right:250,mode:'conditioned',bound:.1,window:[-125,125]});
   words('fixed-meta',rectRange(.843,.994),'1,024 samples at 4,096 Hz',sz*1.04,gray);
 }
 if(n===8||n===9){
   const k=n===8?0:controls.guess,data=matched(aSig,'wide',k,'raw');
   strips('slide',rectRange(.001,n===8?.758:.711),data,{bound:.1,reverse:true,title:'L1 fixed'});
   if(n===8){
     formula('dy',rectRange(.776,.896),raw`L[n]\quad\leftrightarrow\quad-H[n+k]`,sz*1.32);
     words('sign',rectRange(.900,.998),'Positive lag: Hanford later',sz,gray);
   }else{
     words('lag-read',rectRange(.739,.801),`k = ${sign(k,0)} samples, ${msTx(k)}`,sz*1.009,gold);
     rail('guess',rectRange(.818,.995),'Unscored placement of Hanford, lag samples',[-40,0,40],0,1,n=>sign(n,0));
   }
 }
 if(n===10){
   const d=matched(aSig,'wide',0,'raw'),w=matched(aSig,'wide',0,'center');
   strips2('center',rectRange(.044,.776),[d,w],[{bound:.1,reverse:true,title:'Before centering'},{bound:.1,reverse:true,title:'Mean removed'}]);
   formula('demean',rectRange(.82,.986),raw`x_i=L_i-\overline L,\qquad y_i=-H_i+\overline H`,sz*1.23);
 }
 if(n===11){
   const z=matched(aSig,'wide',0);
   strips('compare',rectRange(.026,.733),z,{reverse:true,mode:'rms',bound:4});
   formula('rms',rectRange(.773,.955),raw`u_i=\frac{x_i}{\operatorname{RMS}(x)},\qquad v_i=\frac{y_i}{\operatorname{RMS}(y)}`,sz*1.17);
 }
 if(n>=12&&n<=14){
   const k=n===14?controls.lag:0,z=matched(aSig,'wide',k);
   const [ar,br]=split(rectRange(0,n===14?.63:.76));
   strips('matched',ar,z,{mode:'rms',reverse:true,bound:4,squares:n!==12});
   blockPlot('product',br,z,n===12?'product':'blocks');
   if(n===12)Q('productQ',.786,.974,'Which times count against this match?',.82);
   if(n===13){
    formula('sum',rectRange(.776,.888),raw`\rho=\frac{1}{1024}\sum_{i=0}^{1023}u_i v_i`,sz*1.21);
    words('scoreZero',rectRange(.909,.994),`ρ(0) = ${FMT(z.rho,6)}`,sz*1.12,gold,{late:true});
   }
   if(n===14){
    const [a,b]=split(rectRange(.672,.774));
    words('lagChoice',a,`Lag ${msTx(k)}`,sz*1.08);
    words('lagScore',b,`ρ = ${FMT(z.rho,6)}`,sz*1.08,gold);
    rail('lag',rectRange(.803,1),'Lag for measured score, samples',[-40,0,40],0,1,n=>sign(n,0));
   }
 }
 if(n===15||n===16){
   const z=matched(aSig,'wide',0);
   curveLine('single',rectRange(.011,.82),n===16?APROFILE.wide:null,'wide',{point:[0,z.rho],sweep:n===16});
   if(n===15)words('extent',rectRange(.849,.993),'81 lags, 1 sample apart',sz*1.12,gray);
   if(n===16)Q('preQ',.838,.974,'How far away is the next good match?',.81);
 }
 if(n>=17&&n<=24){
   const fr=APROFILE,a=n>=18?ARESULT:{};
   if(n===21){
     const r=rectRange(.011,.771);
     statPair('pairs',r,[a.wide.peak[2],a.wide.rival[2],teal],[a.narrow.peak[2],a.narrow.rival[2],lavender]);
     Q('gapPush',.80,.985,'Higher peak, closer rival',.85);
   }else{
     const tol=n===24?controls.budgetA/1000:n===23?.02:undefined;
     const r=rectRange(.025,n===24?.674:n===17?.758:n===20?.718:.768);
     curves('lagA',fr,a,{peak:n>=18&&n!==22,exclude:n===19,rival:n===20,budget:tol},r);
     if(n===17){
       Q('Aquestion',.781,.881,'Better at telling lags apart?',.77);
       pair('voteA',rectRange(.889,.998),'Band that better distinguishes lags',['Wide','Narrow']);
     }
     if(n===18)peaksTable('peakRead',rectRange(.783,.996),a);
     if(n===19)Q('distQ',.784,.98,'Which rival is best at least 3 ms away?',.81);
     if(n===20)peaksTable('rivals',rectRange(.73,.995),a,{rival:true});
     if(n===22)Q('thresholdNotice',.783,.995,'Which band has more separate runs within 0.020 of its own peak?',.74);
     if(n===23)outcome('survive',rectRange(.771,.997),fr,.020);
     if(n===24){
       const [l,r]=split(rectRange(.685,.791));
       words('counts',l,`Wide: ${groupLags(fr.wide,tol).length}${port?'<br>':'&emsp;'}Narrow: ${groupLags(fr.narrow,tol).length}`,sz*1.06);
       words('delta',r,`Score deficit ≤ ${FMT(tol,3)}`,sz,gray);
       rail('budgetA',rectRange(.813,.999),'Maximum score deficit, thousandths',[0,20,40],20,1,x=>FMT(x/1000,3));
     }
   }
 }
 if(n===25){
   const k=ARESULT.narrow.peak[0],j=ARESULT.narrow.rival[0];
   curveLine('alias',rectRange(.012,.71),APROFILE.narrow,'narrow',{summary:ARESULT.narrow,peak:true,rival:true});
   formula('periodSplit',rectRange(.724,.864),raw`\Delta t=${k-j}\,\frac{1000}{4096}\,\mathrm{ms}=${FMT(ms(k-j),3)}\,\mathrm{ms}`,sz*1.12);
   formula('cycle',rectRange(.877,.989),raw`T_{150\,\mathrm{Hz}}=${FMT(1000/150,3)}\,\mathrm{ms}`,sz*1.12);
 }
 if(n===26)phaseChart('period',rectRange(.074,.916),[150],1000/150);
 if(n===27){
   const [l,r]=split(rectRange(.06,.939));
   phaseChart('bandsNear',l,[146,154],ms(28));
   phaseChart('bandsWide',r,[35,350],ms(28));
 }
 if(n===28){
   const a=ARESULT.narrow,ks=[a.rival[0],a.peak[0]];
   const match=ks.map(k=>matched(aSig,'narrow',k));
   strips2('aliasWave',rectRange(.024,.794),match,ks.map(k=>({mode:'rms',reverse:true,bound:3,title:'Lag '+msTx(k)})));
   const [r,u]=split(rectRange(.819,.984));
   words('alias-a',r,'ρ = '+FMT(a.rival[2],6),sz*1.16,lavender);
   words('alias-b',u,'ρ = '+FMT(a.peak[2],6),sz*1.16,gold);
 }
 if(n===29){
   impulse('memory',rectRange(.01,.792),KERNEL);
   words('impulse-law',rectRange(.812,.982),'Filter response to one impulse, scaled to unit height',sz*1.05,gray);
 }
 if(n===30){
   const t=TRANSFER.draws,ka=matched(t,'wide',0,'raw'),kb=matched(t,'narrow',0,'raw');
   strips2('newPair',rectRange(.047,.811),[ka,kb],[{bound:.1,title:'35–350 Hz',reverse:true},{bound:.012,title:'146–154 Hz',reverse:true}]);
   words('event',rectRange(.838,.981),'GW151226, 16.65 s after file start',sz*1.17,gray);
 }
 if(n>=31&&n<=35){
   const fr=BPROFILE,s=n>=32?BRESULT:{};
   const tol=n===35?controls.budgetB/1000:n===34?.02:undefined;
   const r=rectRange(.025,n===35?.674:n===33?.707:.75);
   curves('lagB',fr,s,{peak:n>=32,rival:n===33,budget:tol},r);
   if(n===31){
     Q('Bquestion',.76,.874,'Which band has more separate runs within 0.020 of its own peak?',.71);
     pair('voteB',rectRange(.891,.998),'Band with more separate runs within 0.020 of its own peak',['Wide','Narrow']);
   }
   if(n===32)peaksTable('Bpeak',rectRange(.775,.985),s);
   if(n===33)peaksTable('Brival',rectRange(.725,.995),s,{rival:true,gap:true});
   if(n===34)outcome('Bkeep',rectRange(.767,.996),fr,.020);
   if(n===35){
     const [l,r]=split(rectRange(.685,.791));
     words('counts',l,`Wide: ${groupLags(fr.wide,tol).length}${port?'<br>':'&emsp;'}Narrow: ${groupLags(fr.narrow,tol).length}`,sz*1.06);
     words('delta',r,`Score deficit ≤ ${FMT(tol,3)}`,sz,gray);
     rail('budgetB',rectRange(.813,.999),'Maximum score deficit for GW151226, thousandths',[0,20,40],20,1,x=>FMT(x/1000,3));
   }
 }
 if(n===36){
   const g=rectRange(.102,.673),{w,h}=g,fs=small(g,.98),l=.06*w,r=.94*w,y=.44*h;
   let a=line(l,y,r,y,rule,2.0);
   for(let i of [-4,0,4]){
    const x=gX([-6,6],l,r,i),c=i===0?teal:pink;
    a+=line(x,y-2.15*fs,x,y+.65*fs,c,1.5)+rect(x-fs*.15,y-.68*fs,fs*.3,1.36*fs,c)+tx(x,y+1.71*fs,sign(i,0)+' s',fs,c);
   }
   a+=tx(w*.5,h-.65*fs,'Offset from nominal time',fs,gray);
   art('control-window',g,a);
   Q('controlQuestion',.724,.989,'Could a high peak occur away from the nominal event?',.76);
 }
 if(n===37||n===38||n===39||n===40){
   const A=n<=38,caseKey=A?'A':'B',revealed=n===38||n===40;
   const info=revealed?BEFORERESULT[caseKey]:{},f=BEFOREPROFILE[caseKey];
   const g=rectRange(.08,revealed?.746:.736);
   words('control',rectRange(.001,.074),`${A?'GW150914':'GW151226'} at −4 s`,sz*1.05,gray);
   curves('off'+caseKey,f,info,{peak:revealed,rival:revealed,counts:n===40,budget:n===40?.020:undefined},g);
   if(revealed)peaksTable('offValues',rectRange(.769,.992),info,{rival:true,gap:true});
   else if(n===37){Q('offAq',.748,.875,'Does the narrow peak pass 0.600?',.76);pair('offA',rectRange(.891,.997),'Does the narrow peak pass 0.600?',['Yes','No'])}
   else {Q('offBq',.748,.875,'Which band has fewer separate runs within 0.020 of its own peak?',.74);pair('offB',rectRange(.891,.997),'Band with fewer separate runs within 0.020 of its own peak',['Wide','Narrow'])}
 }
 if(n===41){
   const [l,r]=split(rectRange(.085,.918));
   const gen=(x,b)=>[labels[b][1],b==='narrow'?'Narrow':'Wide',FMT(AFTERRESULT[x][b].peak[2],6),String(AFTERRESULT[x][b].groups.length)];
   words('controlAfter',rectRange(.003,.08),'+4 s',sz*1.3,gray);
   words('Aname',slice(l,.03,.263),'GW150914',sz*1.18);
   words('Bname',slice(r,.03,.263),'GW151226',sz*1.18);
   table('Aafter',slice(l,.305,.958),[gen('A','wide'),gen('A','narrow')],['','Peak','Groups']);
   table('Bafter',slice(r,.305,.958),[gen('B','wide'),gen('B','narrow')],['','Peak','Groups']);
 }
 if(n===42){
   const s=AFTERRESULT.B.wide;
   curveLine('edge',rectRange(.069,.788),AFTERPROFILE.B.wide,'wide',{summary:s,peak:true,rival:true,title:'35–350 Hz'});
   words('outside',rectRange(.815,.976),'Selected at the grid edge: −9.765625 ms',sz*1.12,gold);
 }
 if(n===43||n===44){
   const [l,r]=split(rectRange(.042,.78)),ea=ARESULT.narrow,eb=BRESULT.narrow;
   const f=n===43?0:.001;
   function move(id,area,q,e,shift){
     const {w,h}=area,fs=small(area,1.12),yb=h*.70,ya=h*.38,x=p=>gX([q.peak[2]-.013,q.peak[2]+.0045],w*.052,w*.956,p);
     const p=q.peak[2]-shift,z=q.rival[2]+shift,A=x(q.peak[2]),B=x(q.rival[2]);
     let a=tx(w*.5,.82*fs,e,fs,gray)+tx(.045*w,ya-.85*fs,'Winner',fs,gold,'start')+tx(.045*w,yb-.85*fs,'Rival',fs,lavender,'start');
     a+=line(w*.05,ya,w*.95,ya,rule,1.18)+line(w*.05,yb,w*.95,yb,rule,1.18);
     const glyph=(v,y,c)=>dot(x(v),y,Math.max(3,.25*fs),c);
     a+=glyph(p,ya,gold)+glyph(z,yb,lavender);
     if(shift)a+=dot(A,ya,fs*.18,gold,true)+dot(B,yb,fs*.18,lavender,true)+arrow(A,ya,x(p),ya,gold)+arrow(B,yb,x(z),yb,lavender);
     a+=tx(w*.5,h-.61*fs,'Winner − rival: '+FMT(p-z,6),fs,ink,'middle',600);
     art(id,area,a,'Illustrative independent score perturbation, not a fitted noise model.');
   }
   move('Aflip',l,ea,'GW150914',f);move('Bflip',r,eb,'GW151226',f);
   if(n===43)Q('flipQ',.794,.995,'If each score can move by 0.001, which pair could reverse?',.74);
   else formula('change',rectRange(.791,.989),raw`\Delta\rho_\mathrm{gap}=-0.001-0.001=-0.002`,sz*1.14);
 }
 if(n===45)Q('boundaries',.16,.838,'A preferred lag in one window is not a detection or a timing interval.',1.08);
 if(n===46){
   const r=rectRange(.108,.664);
   table('VL',r,[[teal,'GW150914','approx. +7 ms'],[lavender,'GW151226','+1.1 ms']],['','Published H1 − L1'],1.13);
   words('origins',rectRange(.734,.977),'Published estimates use different analyses.',sz*1.18,gray);
 }
 if(n===47){
   curves('close',APROFILE,ARESULT,{peak:true,budget:.02},rectRange(.019,.767));
   Q('exit-compare',.81,.988,'Which chart leaves fewer separated lag choices?',.71);
 }
 if(n===48){
   ribbon(port?rectRange(.037,.64):left(.03,.96));
   const r=port?rectRange(.689,.976):right(.184,.817);
   words('exit',r,'Which additional observation would settle the lag?',tall*.92);
 }
 if(n>=49){
  const page=n-49;
  const entries=TalkSources.collect(slides);
  const count=4;
  atom('refs'+n,rectRange(.019,.780),`<div id="links" role="region" aria-label="References and credits" style="font-size:${cap(sz*.83,14,29)}px"></div>`,{references:{entries:entries.slice(page*count,page*count+count),start:page*count+1}});
  words('credits'+n,rectRange(.804,.994),page===0?'GWOSC data from LIGO, Virgo and KAGRA under CC BY 4.0. This talk independently processes the public strain.':'GWOSC, a service of IGWN and LIGO Laboratory. LIGO funded by NSF. Fira Sans (OFL) and KaTeX (MIT).',sz*.86,gray);
 }
 return layers;
}

