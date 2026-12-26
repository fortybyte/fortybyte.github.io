// Adapted from Subrahmanyam Gorthi (IIT Tirupati), Bumps and Boundaries.
// MIT license and change notes in GORTHI-LICENSE.txt
// https://github.com/gorthi-iittp/teaching-demos/blob/main/svm2/index.html
const Rings = (() => {
const state={noise:.15, n:32};
var seed = 20260928;
function rnd(){ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function gauss(){ var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function sampleOne(t,s){
  let a,r,x,y;
  a = 2*Math.PI*rnd();
  r = (t > 0 ? 2.0 : 0.9) + 1.2*s*gauss();
  x = r*Math.cos(a); y = r*Math.sin(a);
  return {x,y,t};
}
function draw(n){
  var out = [], i;
  for(i = 0; i < n; i++){ out.push(sampleOne(1, state.noise)); out.push(sampleOne(-1, state.noise)); }
  return out;
}
function toU(x,y){return [x,y];}
function kfun(kind, g){
  if(kind === "linear") return function(a,b){ return a[0]*b[0] + a[1]*b[1]; };
  if(kind === "lift")   return function(a,b){ return a[0]*b[0] + a[1]*b[1] + (a[0]*a[0]+a[1]*a[1])*(b[0]*b[0]+b[1]*b[1]); };
  return function(a,b){ var dx = a[0]-b[0], dy = a[1]-b[1]; return Math.exp(-g*(dx*dx + dy*dy)); };
}
function Cval(lc){ return Math.pow(10, lc); }
function Gval(lg){ return Math.pow(10, lg); }

// SMO on a precomputed Gram matrix
function smo(K, y, N, C){
  var a = new Float64Array(N), G = new Float64Array(N), i, j, t;
  for(i = 0; i < N; i++) G[i] = -1;
  var eps = 1e-3, iter;
  for(iter = 0; iter < 40000; iter++){
    var Gmax = -Infinity, Gmin = Infinity, ii = -1, jj = -1;
    for(t = 0; t < N; t++){
      var v = -y[t]*G[t];
      if(((y[t] > 0 && a[t] < C) || (y[t] < 0 && a[t] > 0)) && v > Gmax){ Gmax = v; ii = t; }
      if(((y[t] > 0 && a[t] > 0) || (y[t] < 0 && a[t] < C)) && v < Gmin){ Gmin = v; jj = t; }
    }
    if(ii < 0 || jj < 0 || Gmax - Gmin < eps) break;
    i = ii; j = jj;
    var Kii = K[i*N+i], Kjj = K[j*N+j], Kij = K[i*N+j];
    var ai = a[i], aj = a[j], quad, delta;
    if(y[i] !== y[j]){
      quad = Kii + Kjj + 2*(y[i]*y[j]*Kij); if(quad <= 0) quad = 1e-12;
      delta = (-G[i] - G[j])/quad;
      var diff = a[i] - a[j];
      a[i] += delta; a[j] += delta;
      if(diff > 0){ if(a[j] < 0){ a[j] = 0; a[i] = diff; } }
      else        { if(a[i] < 0){ a[i] = 0; a[j] = -diff; } }
      if(diff > 0){ if(a[i] > C){ a[i] = C; a[j] = C - diff; } }
      else        { if(a[j] > C){ a[j] = C; a[i] = C + diff; } }
    }else{
      quad = Kii + Kjj - 2*Kij; if(quad <= 0) quad = 1e-12;
      delta = (G[i] - G[j])/quad;
      var sum = a[i] + a[j];
      a[i] -= delta; a[j] += delta;
      if(sum > C){ if(a[i] > C){ a[i] = C; a[j] = sum - C; } }
      else       { if(a[j] < 0){ a[j] = 0; a[i] = sum; } }
      if(sum > C){ if(a[j] > C){ a[j] = C; a[i] = sum - C; } }
      else       { if(a[i] < 0){ a[i] = 0; a[j] = sum; } }
    }
    var dai = a[i] - ai, daj = a[j] - aj;
    for(t = 0; t < N; t++) G[t] += y[t]*(y[i]*K[t*N+i]*dai + y[j]*K[t*N+j]*daj);
  }
  var tol = 1e-7*C, bs = 0, nf = 0, ub = Infinity, lb = -Infinity;
  for(t = 0; t < N; t++){
    var val = -y[t]*G[t];
    if(a[t] > tol && a[t] < C - tol){ bs += val; nf++; }
    if((y[t] > 0 && a[t] < C - tol) || (y[t] < 0 && a[t] > tol)) lb = Math.max(lb, val);
    if((y[t] > 0 && a[t] > tol) || (y[t] < 0 && a[t] < C - tol)) ub = Math.min(ub, val);
  }
  var b = nf > 0 ? bs/nf : ((isFinite(ub) && isFinite(lb)) ? (ub + lb)/2 : 0);
  return { a:a, b:b, iter:iter };
}

// Fit the classifier
function trainArrays(){
  var P = state.train, N = P.length, U = new Array(N), y = new Float64Array(N), i;
  for(i = 0; i < N; i++){ U[i] = toU(P[i].x, P[i].y); y[i] = P[i].t; }
  return { U:U, y:y, N:N };
}
function gram(U, N, k){
  var K = new Float64Array(N*N), i, j;
  for(i = 0; i < N; i++) for(j = i; j < N; j++){ var v = k(U[i], U[j]); K[i*N+j] = v; K[j*N+i] = v; }
  return K;
}
function fit(kind, lc, lg, T){
  T = T || trainArrays();
  var k = kfun(kind, Gval(lg)), C = Cval(lc);
  var K = gram(T.U, T.N, k), r = smo(K, T.y, T.N, C);
  var sv = [], i;
  for(i = 0; i < T.N; i++) if(r.a[i] > 1e-8*C) sv.push({ u:T.U[i], c:r.a[i]*T.y[i], a:r.a[i], i:i, bound: r.a[i] >= C*(1 - 1e-6) });
  var m = { kind:kind, C:C, g:Gval(lg), k:k, b:r.b, sv:sv, a:r.a };
  m.score = function(u){ var z = m.b, j; for(j = 0; j < sv.length; j++) z += sv[j].c*k(sv[j].u, u); return z; };
  return m;
}
state.train=draw(state.n);
state.test=draw(60);
const linear=fit('linear',0,0), lifted=fit('lift',0,0), gaussian=fit('rbf',0,0);
const m=lifted;
  // feature-space weights w = sum a_i y_i phi(u_i)
  var w = [0,0,0];
  m.sv.forEach(function(s){ var u = s.u; w[0] += s.c*u[0]; w[1] += s.c*u[1]; w[2] += s.c*(u[0]*u[0]+u[1]*u[1]); });
return {train:state.train,test:state.test,linear,lifted,gaussian,w};
})();
if(typeof module !== 'undefined') module.exports=Rings;
