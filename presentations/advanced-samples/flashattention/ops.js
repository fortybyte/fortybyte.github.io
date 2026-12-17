((G)=>{
const blank=()=>({m:-Infinity,l:0,z:0});
function summary(s,v,keep=s.map(()=>true),base=Math.E){
 const m=Math.max(...s.map((x,i)=>keep[i]?x:-Infinity));if(m===-Infinity)return blank();
 let l=0,z=0; s.forEach((x,i)=>{if(keep[i]){const p=base**(x-m);l+=p;z+=p*v[i];}});return {m,l,z};
}
function dense(s,v,keep=s.map(()=>true),base=Math.E){
 const {m,l}=summary(s,v,keep,base),p=s.map((x,i)=>l&&keep[i]?base**(x-m)/l:0);
 return {y:p.reduce((t,w,i)=>t+w*v[i],0),p,logZ:l?m+Math.log(l)/Math.log(base):-Infinity};
}
function merge(a,b,base=Math.E){
 if(!a.l)return {...b};if(!b.l)return {...a};
 const m=Math.max(a.m,b.m),u=base**(a.m-m),v=base**(b.m-m);
 return {m,l:u*a.l+v*b.l,z:u*a.z+v*b.z};
}
function scan(s,v,size,reverse=false,keep=s.map(()=>true)){
 const blocks=[];for(let i=0;i<s.length;i+=size)blocks.push(summary(s.slice(i,i+size),v.slice(i,i+size),keep.slice(i,i+size)));
 const order=reverse?[...blocks].reverse():blocks,states=[blank()];
 for(const b of order)states.push(merge(states[states.length-1],b));
 const last=states.at(-1),valid=blocks.filter(x=>x.l);
 return {blocks,order,states,last,y:last.l?last.z/last.l:0,avg:valid.length?valid.reduce((a,b)=>a+b.z/b.l,0)/valid.length:0};
}
function rebase2(s,v,tau){
 let r=-Infinity,l=0,z=0;
 return s.map((x,i)=>{const n=!l||x-r>tau?x:r, w=2**(x-n),scale=l?2**(r-n):0;
 l=l*scale+w;z=z*scale+w*v[i];r=n;return {r,l,z,y:z/l};});
}
const fp32=v=>v.reduce((a,b)=>Math.fround(a+Math.fround(b)),0);
G.FlashOps={blank,summary,dense,merge,scan,rebase2,fp32};
})(globalThis);

