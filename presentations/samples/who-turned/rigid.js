// Independent fixed-scale least squares. Row vectors are stored as arrays and treated as columns in matrix-vector multiplication.
(function(api){if(typeof module==='object'&&module.exports)module.exports=api;else globalThis.Rigid=api})((()=>{
'use strict';
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), scale=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((z,v,i)=>z+v*b[i],0), norm=a=>Math.hypot(...a);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const trans=a=>a[0].map((_,i)=>a.map(r=>r[i]));
const mv=(a,x)=>a.map(r=>dot(r,x));
const mm=(a,b)=>{const bt=trans(b);return a.map(r=>bt.map(c=>dot(r,c)))};
const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
const trace=a=>a.reduce((t,r,i)=>t+r[i],0);
const D=Math.PI/180;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const zmul=([a,b],[c,d])=>[a*c-b*d,b*c+a*d];
const conj=([a,b])=>[a,-b], turn2=theta=>[Math.cos(theta*D),Math.sin(theta*D)];
const angle2=v=>Math.atan2(v[1],v[0])/D;
const wrap=theta=>((theta+180)%360+360)%360-180;
const gyro=(R,t,p)=>add(mv(R,p),t);
const transform2=(q,t,p)=>add(zmul(q,p),t);
const invert2=(q,t,p)=>zmul(conj(q),sub(p,t));
const invert3=(R,t,p)=>mv(trans(R),sub(p,t));
const rms=list=>Math.sqrt(list.reduce((s,u)=>s+dot(u,u),0)/list.length);
function solveBase(x,y,w){
 if(!Array.isArray(x)||x.length===0||x.length!==y.length||x.length!==w.length)throw Error('Invalid weighted pairs');
 const n=x[0].length, total=w.reduce((s,u)=>s+u,0);
 if(!Number.isFinite(total)||!(total>0)||w.some(v=>!Number.isFinite(v)||v<0)||[...x,...y].some(z=>z.length!==n||z.some(v=>!Number.isFinite(v))))throw Error('Invalid support');
 const ws=w.map(u=>u/total), neff=1/ws.reduce((s,u)=>s+u*u,0);
 const cent=p=>p.reduce((c,v,i)=>add(c,scale(v,ws[i])),Array(n).fill(0));
 const mx=cent(x),my=cent(y), X=x.map(v=>sub(v,mx)),Y=y.map(v=>sub(v,my));
 const varX=X.reduce((s,v,i)=>s+ws[i]*dot(v,v),0),varY=Y.reduce((s,v,i)=>s+ws[i]*dot(v,v),0);
 const S=X.reduce((cov,v,i)=>cov.map((row,a)=>row.map((u,b)=>u+ws[i]*v[a]*Y[i][b])),eye(n).map(row=>row.map(()=>0)));
 const xx=X.reduce((cov,v,i)=>cov.map((row,a)=>row.map((u,b)=>u+ws[i]*v[a]*v[b])),eye(n).map(row=>row.map(()=>0)));
 const yy=Y.reduce((cov,v,i)=>cov.map((row,a)=>row.map((u,b)=>u+ws[i]*v[a]*v[b])),eye(n).map(row=>row.map(()=>0)));
 return {ws,mx,my,X,Y,varX,varY,n,neff,S,xx,yy};
}
function fit2(x,y,w=Array(x.length).fill(1)){
 const m=solveBase(x,y,w);
 if(m.n!==2)throw Error('fit2 requires 2D');
 const C=[m.S[0][0]+m.S[1][1],m.S[0][1]-m.S[1][0]];
 const mag=norm(C), unique=mag>Math.sqrt(m.varX*m.varY)*1e-12&&m.varX>1e-24&&m.varY>1e-24;
 const q=unique?scale(C,1/mag):[1,0],t=sub(m.my,zmul(q,m.mx));
 const residual=x.map((v,i)=>sub(y[i],transform2(q,t,v)));
 const err=Math.sqrt(residual.reduce((sum,v,i)=>sum+m.ws[i]*dot(v,v),0));
 return {...m,C,q,t,unique,angle:unique?angle2(q):null,err,residual}
}
function eigSym(input){
 const n=input.length,a=input.map(r=>r.slice()),basis=eye(n);
 const maxAbs=Math.max(...a.flat().map(Math.abs)),tol=Math.max(maxAbs*3e-15,1e-30);
 for(let iter=0;iter<100;iter++){
  let p=0,q=1,big=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>big){p=i;q=j;big=Math.abs(a[i][j])}
  if(big<=tol)break;
  const ap=a[p][p],aq=a[q][q],z=a[p][q],theta=.5*Math.atan2(2*z,aq-ap),c=Math.cos(theta),s=Math.sin(theta);
  for(let k=0;k<n;k++){
   if(k!==p&&k!==q){const u=a[k][p],v=a[k][q];a[k][p]=a[p][k]=c*u-s*v;a[k][q]=a[q][k]=s*u+c*v}
   const u=basis[k][p],v=basis[k][q];basis[k][p]=c*u-s*v;basis[k][q]=s*u+c*v;
  }
  a[p][p]=c*c*ap-2*c*s*z+s*s*aq;
  a[q][q]=s*s*ap+2*c*s*z+c*c*aq;
  a[p][q]=a[q][p]=0;
 }
 return trans(basis).map((vec,i)=>({value:a[i][i],vec})).sort((x,y)=>y.value-x.value)
}
function quat(q){
 let [w,x,y,z]=scale(q,1/norm(q));
 if(w<0){w=-w;x=-x;y=-y;z=-z}
 return [w,x,y,z]
}
function matrix(q){
 const [w,x,y,z]=quat(q);
 return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],
 [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],
 [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
}
function axisTurn(axis,theta){
 const a=scale(axis,1/norm(axis));
 return matrix([Math.cos(theta*D/2),...scale(a,Math.sin(theta*D/2))]);
}
function relativeAngle(a,b){
 const c=mm(a,trans(b));
 const sn=.5*Math.hypot(c[2][1]-c[1][2],c[0][2]-c[2][0],c[1][0]-c[0][1]);
 return Math.atan2(sn,.5*(trace(c)-1))/D;
}
function fit3(x,y,w=Array(x.length).fill(1)){
 const m=solveBase(x,y,w);
 if(m.n!==3)throw Error('fit3 requires 3D');
 const S=m.S,d=[S[1][2]-S[2][1],S[2][0]-S[0][2],S[0][1]-S[1][0]],tr=trace(S);
 const H=[[tr,...d],...S.map((row,i)=>[d[i],...row.map((s,j)=>s+S[j][i]-(i===j?tr:0))])];
 const eig=eigSym(H), e=eig.map(v=>v.value), q=quat(eig[0].vec),R=matrix(q),t=sub(m.my,mv(R,m.mx));
 const errors=x.map((p,i)=>sub(y[i],gyro(R,t,p)));
 const err=Math.sqrt(errors.reduce((sum,v,i)=>sum+m.ws[i]*dot(v,v),0));
 const rx=eigSym(m.xx).map(v=>Math.max(0,v.value)), ry=eigSym(m.yy).map(v=>Math.max(0,v.value));
 const ratio=s=>s[0]>1e-20?s[1]/s[0]:0, spread=Math.min(ratio(rx),ratio(ry));
 const gap=(e[0]-e[1])/Math.max(Math.abs(e[0]),Math.abs(e[3]),1e-30);
 const conditioned=gap>1e-10&&spread>1e-10&&m.neff>1;
 return {...m,H,e,q,R,t,err,errors,rx,ry,spread,gap,conditioned};
}
return {add,sub,scale,dot,norm,mix,trans,mv,mm,eye,trace,cross,zmul,conj,turn2,angle2,wrap,gyro,transform2,invert2,invert3,rms,eigSym,quat,matrix,axisTurn,relativeAngle,fit2,fit3};
})());

