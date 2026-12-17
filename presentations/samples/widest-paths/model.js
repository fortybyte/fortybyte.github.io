'use strict';
/* All examples use invented, deterministic inputs. Distances are timetable minutes,
   not Euclidean distances. Edges are undirected; the vertices sit at 14 m. */
(function(scope){
  const V='SABCDET'.split('');
  const source=[['SA',11,4],['AB',4,4],['BT',10,4],['SC',5,3],['CT',5,3],
                ['SD',8,5],['DE',7,6],['ET',7,5],['AC',6,3],['CB',6,3],['DC',6,3],['CE',6,3]];
  const samples=[
   [3,4,3,1,2,3,4,1,2],
   [9,8,9,8,2,3,4,8,9],
   [2,5,3,6,8,8,9,8,4],
   [7,7,7,5,8,5,1,3,3],
   [2,3,6,6,7,7,7,7,8],
   [1,3,2,5,3,1,2,5,4]];
  function edges(change={}) {return source.map(([id,h,m])=>({id,a:id[0],b:id[1],h:change[id]??h,m}));}
  function edge(E,u,v){return E.find(e=>(u===e.a&&v===e.b)||(u===e.b&&v===e.a));}
  function incident(E,u){return E.filter(e=>e.a===u||e.b===u).map(e=>[e.a===u?e.b:e.a,e]);}
  function route(E,path) {
    const es=[];for(let i=1;i<path.length;i++){const e=edge(E,path[i-1],path[i]); if(!e)throw Error('No walkway '+path);es.push(e);}
    const floor=Math.min(...es.map(e=>e.h));
    return {path,es,floor,time:es.reduce((s,e)=>s+e.m,0),critical:es.filter(e=>e.h===floor).map(e=>e.id)};
  }
  // Threshold reachability supplies a constructive lower bound and a frontier cut.
  function search(E,k,s='S',t='T') {
    const reached=[s],pred={[s]:null},depth={[s]:0};
    for(let i=0;i<reached.length;i++){
      let u=reached[i];
      for(const [v,e] of incident(E,u)) if(e.h>=k && !(v in pred)){pred[v]=u;depth[v]=depth[u]+1;reached.push(v);}
    }
    let path='';if(t in pred){for(let u=t;u!=null;u=pred[u])path=u+path;}
    const cut=E.filter(e=>(e.a in pred)!==(e.b in pred));
    return {path,reached,depth,cut,k};
  }
  // Prefix of maximum Kruskal. A cycle edge can be skipped because a path
  // through already accepted edges has height at least as high as that edge.
  function sweep(E,k=0) {
    const order=[...E].sort((a,b)=>b.h-a.h),parent={},weight={},kept=[],skip=[];
    V.forEach(v=>{parent[v]=v;weight[v]=1;});
    function root(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;}
    let first=null;
    for(const e of order) {
      if(e.h<k)break;
      let a=root(e.a),b=root(e.b);
      if(a===b){skip.push(e); continue;}
      if(weight[a]<weight[b])[a,b]=[b,a];parent[b]=a;weight[a]+=weight[b];kept.push(e);
      if(first===null&&root('S')===root('T'))first=e.h;
    }
    const groups={}; for(const v of V)(groups[root(v)]??=[]).push(v);
    return {first,kept,skip,groups:Object.values(groups),path:search(kept,0).path};
  }
  // Among all eligible edges, and only after finding the floor, minimize time.
  function shortest(E,k=0) {
    const done=new Set(),dist=Object.fromEntries(V.map(v=>[v,Infinity])),prev={};
    dist.S=0;
    while(done.size<V.length){
      let u=V.filter(v=>!done.has(v)).sort((a,b)=>dist[a]-dist[b])[0];
      if(!Number.isFinite(dist[u]))break;done.add(u);
      for(const [v,e] of incident(E,u))if(e.h>=k&&dist[u]+e.m<dist[v]){prev[v]=u;dist[v]=dist[u]+e.m;}
    }
    if(!Number.isFinite(dist.T))return null;
    let path='T';while(path[0]!=='S')path=prev[path[0]]+path;
    return route(E,path);
  }
  function best(E){const floor=sweep(E).first;return floor===null?null:shortest(E,floor);}
  // Fixed equal-floor case: process D E and E T before A B at the tied height.
  // The forest only certifies connectivity, so it can omit this shortcut.
  function timingCase(all){
    const E=edges({AB:7}).filter(e=>e.h>=7),AB=E.find(e=>e.id==='AB');
    const forest=sweep([...E.filter(e=>e.id!=='AB'),AB],7);
    const route=shortest(all?E:forest.kept,7);
    return {E,forest,route};
  }
  function board(repair=-1){const g=samples.map(r=>r.slice());if(repair>=0)g[Math.floor(repair/9)][repair%9]=9;return g;}
  // Virtual source admits every qualifying left boundary pixel simultaneously.
  function flood(grid,k,diag=false){
    const R=grid.length,C=grid[0].length,q=[],pred={},dist={};
    const dxy=[[1,0],[0,1],[0,-1],[-1,0]];
    if(diag)dxy.push([1,-1],[1,1],[-1,1],[-1,-1]);
    for(let r=0;r<R;r++)if(grid[r][0]>=k){q.push(r*C);pred[r*C]=-1;dist[r*C]=0;}
    for(let i=0;i<q.length;i++){
      const id=q[i],x=id%C,y=Math.floor(id/C);
      for(const [dx,dy] of dxy){const nx=x+dx,ny=y+dy,v=ny*C+nx;
        if(nx<0||nx>=C||ny<0||ny>=R||v in pred||grid[ny][nx]<k)continue;
        pred[v]=id;dist[v]=dist[id]+1;q.push(v);
      }
    }
    const path=[];let goal=q.find(id=>id%C===C-1);while(goal!=null&&goal>=0){path.unshift(goal);goal=pred[goal];}
    return {k,path,reached:q,dist};
  }
  function gridBest(grid,diag=false){
    for(const k of [...new Set(grid.flat())].sort((a,b)=>b-a)){const f=flood(grid,k,diag);if(f.path.length)return f;}
    return null;
  }
  const defaults=()=>({water:4,first:-1,greedy:-1,user:'S',atEight:-1,limit:7,start7:-1,rank:5,grant:-1,upper:4,tie:-1,timing:0,
    stream:-1,inflow:9,cross:-1,level:-1,diagonal:-1,adj:0,shade:7,fix:-1,last:-1});
  const marks=['SCT','SABT','SDET'];
  function keyPath(path,v){
    if(!V.includes(v))return path;
    if(path.includes(v))return path.slice(0,path.indexOf(v)+1);
    if(path.endsWith('T'))return path;
    return edge(edges(),path.slice(-1),v)?path+v:path;
  }
  function profile(u){const a=2*u-Math.floor(2*u);return 5+9*Math.pow(Math.cos(Math.PI*a),2);}
  function divide(q){return [Math.min(7,q),Math.min(5,Math.max(0,q-7)),Math.max(0,q-12)];}
  const api={V,source,samples,edges,edge,incident,route,search,sweep,shortest,best,timingCase,board,flood,gridBest,defaults,marks,keyPath,profile,divide};
  scope.Ridge=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
