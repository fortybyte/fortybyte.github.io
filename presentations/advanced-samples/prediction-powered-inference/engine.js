'use strict';
const PPI = (() => {
  const sum = a => a.reduce((x,y) => x+y, 0);
  const raw = cells => {
    const [tn,fp,fn,tp] = cells, M = sum(cells);
    const theta = (fn+tp)/M, q = (fp+tp)/M, r = (fn-fp)/M;
    const sy = theta*(1-theta)*M/(M-1);
    const sr = ((fn+fp)/M-r*r)*M/(M-1);
    return Object.freeze({tn,fp,fn,tp,M,theta,q,r,
      acc:(tn+tp)/M, fpr:fp/(fp+tn), tpr:tp/(tp+fn), sy,sr});
  };
  const mat = (r, alt, overlap) => {
    if (!(overlap>=0 && overlap<=1)) throw new RangeError('Invalid overlap');
    const probs = [], rows = [];
    for (const [y, mass, u, v] of [[0,1-r.theta,r.fpr,alt.fpr],[1,r.theta,r.tpr,alt.tpr]]) {
      const lo = Math.max(0,u+v-1), hi = Math.min(u,v), a = lo+(hi-lo)*overlap;
      [1-u-v+a,v-a,u-a,a].forEach((c,j) => {
        probs.push(Math.max(0,c)*mass);
        rows.push([y,j>>1,j&1]);
      });
    }
    const m = [0,1,2].map(i => sum(probs.map((p,j)=>p*rows[j][i])));
    const sigma = m.map((u,i) => m.map((v,k)=>sum(probs.map((p,j)=>p*rows[j][i]*rows[j][k]))-u*v));
    const error = take => sum(probs.filter((_,i)=>take(...rows[i])));
    return {m,sigma,probs,rows,bothWrong:error((y,f,g)=>f!==y&&g!==y),
      onlyF:error((y,f,g)=>f!==y&&g===y),onlyG:error((y,f,g)=>f===y&&g!==y)};
  };
  const fit = (sigma, ids) => {
    const a = sigma[ids[0]][ids[0]], c = sigma[0][ids[0]];
    if (ids.length===1) return {b:[c/a], signal:c*c/a};
    const d = sigma[ids[1]][ids[1]], z=sigma[ids[0]][ids[1]], e=sigma[0][ids[1]];
    const det = a*d-z*z;
    if (det<=0) throw new RangeError('This illustrative model requires nonsingular proxy covariance.');
    const b = [(d*c-z*e)/det,(a*e-z*c)/det];
    return {b,signal:c*b[0]+e*b[1]};
  };
  const plans = (r,p={}) => {
    const {B=4800,cY=32,cF=3,cG=1,overlap=0,g={fpr:.019,tpr:.76}}=p;
    const T=mat(r,g,overlap), V=T.sigma[0][0];
    const labels={code:'Y',n:Math.floor(B/cY),m:0,cost:cY*Math.floor(B/cY)};
    labels.var=V/labels.n;
    const out=[labels];
    for (const [code,z,c] of [['F',[1],cF],['G',[2],cG],['FG',[1,2],cF+cG]]) {
      const {b,signal}=fit(T.sigma,z), line=[];
      for (let n=2; (cY+c)*n+c<=B; ++n) {
        const m=Math.floor((B-(cY+c)*n)/c), weight=m/(n+m);
        const v = (V - weight*signal)/n;
        line.push({code,n,m,var:v,b:b.map(i=>i*weight),cost:(cY+c)*n+c*m});
      }
      let best=line[0];
      for(const pt of line) if(pt.var<best.var) best=pt;
      out.push({...best,line,signal});
    }
    const winner = out.reduce((b,p) => p.var < b.var ? p : b);
    const corr=T.sigma[1][2]/Math.sqrt(T.sigma[1][1]*T.sigma[2][2]);
    return {...T, corr,out,winner};
  };
  const sample = (g,b) => {
    const t=raw(g.reduce((a,k)=>(a[k]++,a),[0,0,0,0]));
    return {t,imp:b.q,classic:t.theta,ppi:b.q+t.r};
  };
  return Object.freeze({sum,raw,mat,fit,plans,sample});
})();
if (typeof window !== 'undefined') window.PPI=PPI;
if (typeof module !== 'undefined') module.exports=PPI;
