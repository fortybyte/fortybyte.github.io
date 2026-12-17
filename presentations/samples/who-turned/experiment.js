// All examples generated analytically. No estimators, online dependencies, or checkpoints.
(function(api){if(typeof module==='object'&&module.exports)module.exports=api;else globalThis.RotationLab=api})((R=>{
'use strict';
const {add,sub,scale,mm,mv,norm,rms,turn2,zmul,conj,transform2,invert2,fit2,fit3,axisTurn,gyro,invert3,relativeAngle}=R;
const src=[[-1,0],[0,1],[1,0],[0,-1],[2,0],[3,1],[4,0],[3,-1]];
const beacons2=[[-2.65,-1.03],[.5,2.25],[4.62,-1.6],[4.4,2.13]];
function planar(t){
 const a=turn2(40*t),b=turn2(-30*t),c=turn2(18*t),d=[.6*t,.2*t];
 const xy=src.map((p,i)=>i<4?transform2(a,[.3*t,-.15*t],p):add(transform2(b,[.15*t,.4*t],sub(p,[3,0])),[3,0]));
 const obs=xy.map(p=>transform2(c,d,p));
 const beacons=beacons2.map(p=>transform2(c,d,p));
 const G=turn2(-70*t), alt=xy.map(p=>zmul(G,p)), c2=zmul(c,conj(G));
 return {a,b,c,d,xy,obs,beacons,G,alt,c2};
}
function planarFit(camera,bw){
 const s=planar(1), w=src.map((_,i)=>i<4?1:bw);
 const calibration=fit2(beacons2.slice(0,3),s.beacons.slice(0,3));
 const y=camera?s.obs.map(p=>invert2(calibration.q,calibration.t,p)):s.obs;
 const check=norm(sub(invert2(calibration.q,calibration.t,s.beacons[3]),beacons2[3]));
 return {s,y,w,fit:fit2(src,y,w),calibration,check};
}
const scaffold=[[-1,0,0],[0,.8,.3],[1,0,0],[0,-.75,.2],[.22,.13,-.91]];
function spatial(){
 const axis=[.39,.61,.69],theta=54,t=[.66,.26,-.17],Q=axisTurn(axis,theta);
 const y=scaffold.map(p=>gyro(Q,t,p)), w=[1,.55,1,.85,1];
 return {x:scaffold,y,Q,t,axis,theta,w,fit:fit3(scaffold,y,w)};
}
function rail(theta=60,r=0){
 const P=[[-1,0,0],[0,r,0],[1,0,0]], rigid=axisTurn([0,0,1],24), t=[.3,.45,.1];
 const twist=axisTurn([1,0,0],theta), Q=mm(rigid,twist);
 const Y0=P.map(p=>gyro(rigid,t,p)),Y1=P.map(p=>gyro(Q,t,p));
 const fit=fit3(P,Y1);
 const wing=[-.43,.64,.25],wing0=gyro(rigid,t,wing),wing1=gyro(Q,t,wing);
 const chord=2*r*Math.abs(Math.sin(theta*Math.PI/360));
 return {P,rigid,Y0,Y1,Q,fit,t,wing,wing0,wing1,chord,tolerance:.035};
}
function symmetric(){
 const x=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]];
 const ref=axisTurn([0,0,1],20),t=[.26,.3,.1],y=x.map(p=>gyro(ref,t,p)),wrong=y.map((_,i)=>y[(i+1)%y.length]);
 return {x,y,wrong,ref,t,good:fit3(x,y),bad:fit3(x,wrong),difference:relativeAngle(fit3(x,y).R,fit3(x,wrong).R)};
}
// Predeclared policies before inspection of held-out results. All length thresholds use synthetic units or explicit normalized ratios.
const LOCK=Object.freeze({relRMSE:.065,secondSpread:.04,hornGap:.035,effective:2.8,beaconError:.04,badAngle:5});
const DEV=Object.freeze([22,61,147,812]);
const HOLD=Object.freeze([3091,4103,5513,8093,13007,25183]);
const MODES=Object.freeze(['clear','noisy','mixed','rankOne','nearAxis','identity','noCamera','driftRack']);
const RACK=[[-2.8,-1.65,-.4],[2.8,-1.4,.45],[-2.2,1.74,.54],[2.42,1.7,-.37],[.1,2.21,.75],[-3.1,.38,.78]];
const shapes={
 dev:[[-1,-.45,0],[.97,-.37,.42],[.7,.66,-.52],[-.50,.82,.23],[.08,.17,.91],[-.35,-.11,-.72]],
 test:[[-1.24,-.34,.63],[.61,-.93,.36],[.82,.76,-.36],[-.80,.49,-.51],[.17,.08,.87],[-.19,.18,-.99]],
 ring:[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]]
};
function pseudo(seed){
 let x=seed|0;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)+.5)/2**32}
}
function specimen(mode,seed,test){
 const u=pseudo(seed+10007*(1+MODES.indexOf(mode)));
 const rg=()=>2*u()-1, jitter=(p,e)=>p.map(v=>v+e*rg());
 const rg3=()=>[rg(),rg(),rg()];
 let X=(test?shapes.test:shapes.dev).map(p=>jitter(p,.18));
 if(mode==='identity')X=shapes.ring.map(p=>p.slice());
 if(mode==='rankOne'||mode==='nearAxis'){
  const elbow=mode==='rankOne'?0:.012+.018*u();
  X=Array.from({length:5},(_,i)=>[i*.58-1.16,i%2?elbow:0,0]);
 }
 const angle=(u()<.5?-1:1)*(25+35*u()),ax=add([.45,.68,.86],scale(rg3(),.26));
 const Q=mode==='rankOne'||mode==='nearAxis'?mm(axisTurn([0,0,1],22+10*u()),axisTurn([1,0,0],52+18*u())):axisTurn(ax,angle);
 const t=add([.52,-.18,.24],scale(rg3(),.3));
 const pB=[2.4,1.15,-.16];
 const XB=shapes.dev.slice(0,4).map(p=>add(jitter(p,.19),pB));
 const QB=axisTurn([.24,.61,1],mode==='mixed'?-76:-25-12*u());
 const Y=X.map(p=>gyro(Q,t,p)), YB=XB.map(p=>gyro(QB,[-.16,.55,.25],sub(p,pB))).map(p=>add(p,pB));
 const C=axisTurn(add([.2,.41,1],scale(rg3(),.15)),19+21*u()),cT=add([.38,.29,-.42],scale(rg3(),.2));
 const e=mode==='noisy'?(.042+.081*u()):mode==='nearAxis'?.019:0;
 const linked=mode==='identity'?Y.map((_,i)=>Y[(i+1)%Y.length]):Y;
 const view=p=>gyro(C,cT,p);
 const O=linked.map(p=>jitter(view(p),e)),OB=YB.map(p=>jitter(view(p),.012));
 // Independent witnesses: reported marker IDs may pass while the "static" rack moves together.
 const rackMoved=mode==='driftRack', J=axisTurn([.18,.7,1],11+8*u()),d=[.19,.31,-.25];
 const OR=mode==='noCamera'?[]:RACK.map(p=>jitter(view(rackMoved?gyro(J,d,p):p),.003));
 const tagWitness=mode==='identity'?null:'matched';
 return {mode,seed,test,X,XB,Y,YB,O,OB,OR,Q,t,C,cT,e,tagWitness};
}
function analyze(trial){
 const {X,XB,O,OB,OR,Q,tagWitness}=trial;
 const cam=OR.length>=6?fit3(RACK.slice(0,4),OR.slice(0,4)):null;
 const evidence=cam?rms(OR.slice(4).map((p,j)=>sub(invert3(cam.R,cam.t,p),RACK[j+4]))):Infinity;
 const calibrate=p=>cam?invert3(cam.R,cam.t,p):p;
 const y=O.map(calibrate),yb=OB.map(calibrate);
 const fitA=fit3(X,y),un=fit3(X,O),mixed=fit3([...X,...XB],[...y,...yb]);
 const size=Math.sqrt(fitA.varX),gateR=fitA.err/Math.max(size,1e-10)<=LOCK.relRMSE;
 const gateG=fitA.spread>=LOCK.secondSpread&&fitA.gap>=LOCK.hornGap&&fitA.neff>=LOCK.effective;
 const gateC=!!cam&&cam.conditioned&&evidence<=LOCK.beaconError,gateId=tagWitness==='matched';
 const gated=gateR&&gateG&&gateC&&gateId;
 const define=(fit,issued)=>({issued,error:relativeAngle(fit.R,Q)});
 const policies={rawAll:define(fit3([...X,...XB],[...O,...OB]),true), worldAll:define(mixed,true), worldA:define(fitA,true), residual:define(fitA,gateR), geometry:define(fitA,gateR&&gateG), evidence:define(fitA,gated)};
 return {trial,cam,evidence,y,fitA,un,mixed,gateR,gateG,gateC,gateId,gated,policies};
}
function cohort(test=true){
 const results=(test?HOLD:DEV).flatMap(seed=>MODES.map(mode=>analyze(specimen(mode,seed,test))));
 const summary={};
 for(const k of Object.keys(results[0].policies)){
  const out=results.map(x=>x.policies[k]),yes=out.filter(x=>x.issued),bad=yes.filter(x=>x.error>LOCK.badAngle).length;
  summary[k]={issued:yes.length,total:results.length,bad,coverage:yes.length/results.length,risk:yes.length?bad/yes.length:null,mean:yes.length?yes.reduce((a,b)=>a+b.error,0)/yes.length:null};
 }
 return {results,summary};
}
return {src,beacons2,planar,planarFit,spatial,rail,symmetric,LOCK,DEV,HOLD,MODES,RACK,specimen,analyze,cohort};
})(typeof module==='object'&&module.exports?require('./rigid.js'):globalThis.Rigid));

