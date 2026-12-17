/* Synthetic records only. Keys describe a mast coordinate and a burst stamp. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CoveModel = api;
})(globalThis, function () {
'use strict';
const names = 'ABCDEFGH', dominant = [1,1,-1,-1,1,1,-1,-1];
const range = n => Array.from({length:n}, (_,i)=>i);
const stations = range(8), mast = i => 29+6*i, label = s => s===1?'Right':'Left';
const records = [];
for (const site of stations) for (let visit=0; visit<2; visit++) {
  const odd=(site+2*visit+2)%3;
  for(let take=0; take<3; take++) for(let frame=0; frame<4; frame++) {
    const id=records.length;
    const row = { id, site, visit, take, frame, x:mast(site), stamp:3*visit+take+1,
      y:dominant[site]*(take===odd?-1:1) };
    records.push(Object.freeze(row));
  }
}
Object.freeze(records);
const query = records.find(r=>r.site===2 && r.stamp===1 && r.frame===2);
function features(r) {return {x:r.x, stamp:r.stamp};}
function fit(rows) {
  const clips = new Map(), cameras = new Map();
  for(const r of rows) {
    const {x,stamp}=features(r), code=x+':'+stamp;
    if(clips.has(code)&&clips.get(code)!==r.y) throw Error('Unstable clip labels');
    clips.set(code,r.y);
    cameras.set(x,(cameras.get(x)||0)+r.y);
  }
  const known=Array.from(cameras.keys()).sort((a,b)=>a-b);
  if(!known.length||known.some(x=>!cameras.get(x))) throw Error('No unique training majority');
  return Object.freeze({predict({x,stamp}) {
    const code=x+':'+stamp;
    if(clips.has(code)) return {prediction:clips.get(code), source:x, route:'burst'};
    const source=known.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
    return {prediction: Math.sign(cameras.get(source)),source, route: x===source?'camera':'nearest'};
  }});
}
function partition(mode,r,sites='ABCD') {
  if(mode==='frame') return Number(r.frame>=2);
  if(mode==='visit') return r.visit;
  if(mode==='cove') return +sites.includes(names[r.site]);
  throw Error('Unknown split');
}
function fold(mode, sites, hold, rows=records) {
  const train=rows.filter(r=>partition(mode,r,sites)!==hold);
  const test=rows.filter(r=>partition(mode,r,sites)===hold);
  const rule=fit(train);
  const scored=test.map(row=>{const result=rule.predict(features(row));return {row, ...result,correct:result.prediction===row.y};});
  const hits=scored.filter(p=>p.correct).length;
  return {train,test,scored,hits};
}
function evaluate(mode, sites='ABCD', rows=records) {
  const folds=[fold(mode,sites,1,rows),fold(mode,sites,0,rows)];
  const scored=folds.flatMap(f=>f.scored).sort((a,b)=>a.row.id-b.row.id);
  const bySite=stations.map(site=>{
    const group=scored.filter(p=>p.row.site===site),first=group[0];
    return {site,source:stations.find(s=>mast(s)===first.source),prediction:first.prediction,
      hits:group.filter(q=>q.correct).length,n:group.length};
  });
  const hits=folds[0].hits+folds[1].hits;
  return {mode,sites,folds,scored,bySite,hits,n:scored.length,accuracy:hits/scored.length};
}
const cases=[];
for(let mask=1; mask<256; mask+=2) {
  const choice=stations.filter(i=>(1<<i)&mask);
  if(choice.length!==4||choice.reduce((v,i)=>v+dominant[i],0)!==0)continue;
  cases.push(choice.map(i=>names[i]).join(''));
}
cases.sort();
const protocols = ['frame','visit','cove'].map(mode=>evaluate(mode));
const sweeps=cases.map(s=>evaluate('cove',s));
const low=cases.indexOf('ABGH'),high=cases.indexOf('ADEH');
function loom(machine,day,design){
  const unfamiliar=machine===2, future=day===3;
  if(design===0)return unfamiliar?'score':'train';
  if(design===1)return future?'score':'train';
  if(design===2)return (unfamiliar&&future)?'score':(!unfamiliar&&!future)?'train':'unused';
  return 'pending';
}
// A mask is a change to the observation, not to the grading label. Both
// training and test records go through feature extraction in the two reruns.
function coverTest() {
  const run=hidden=>evaluate('frame','ABCD',records.map(r=>({...r,cloth:hidden?null:r.y})));
  const visible=run(false),covered=run(true);
  const changed=covered.scored.filter((r,i)=>r.prediction!==visible.scored[i].prediction).length;
  return {visible,covered,changed};
}
const cover=coverTest();
function alteredQuery(flipped) {
  const original=protocols[0].folds[0],record={...query,cloth:flipped?-query.y:query.y};
  const pred=fit(original.train).predict(features(record));
  return {truth:record.cloth,guess:pred.prediction,correct:record.cloth===pred.prediction};
}
const copyNames=['Original rows','Every cove ×10','Only A ×10','Only C ×10'];
function weightScores(mode=0){
  const report=protocols[2], focus=[-1,-1,0,2][mode];
  const groups=report.bySite.map(({site,hits,n})=>({
    site, hits, n, copies:mode===1||site===focus?10:1
  }));
  const hits=groups.reduce((sum,g)=>sum+g.copies*g.hits,0);
  const rows=groups.reduce((sum,g)=>sum+g.copies*g.n,0);
  return {groups,hits,rows,pooledRate:hits/rows,
    equalRate:groups.reduce((sum,g)=>sum+g.hits/g.n,0)/groups.length};
}
function scoreCanShow(state){return state.copies<2||state.copyReveal;}
const initials=()=>({maskVote:-1,flipped:0,visitVote:-1,coveVote:-1,inspect:2,copies:1,copyReveal:false,
  pairing:-1,set:high,loom1:-1,loom2:-1,loom3:-1,finalVote:-1});
function control(n,s){
  const choose=(key,labels)=>({key,labels,selected:s[key]});
  switch(n){
    case 10:return choose('maskVote',['None','Some','Every guess']);
    case 14:return choose('flipped',['Original','Turn the sock']);
    case 17:return choose('visitVote',['0 of 3','1 of 3','2 of 3','3 of 3']);
    case 21:return choose('coveVote',['Same burst','Same camera','Neither']);
    case 28:return choose('inspect',['Frame','Visit','Cove']);
    case 30:return {key:'copies',labels:[...copyNames,'Reveal rates'],selected:s.copies,actions:[4]};
    case 33:return choose('pairing',['Top split','Bottom split','Tie']);
    case 34:return {key:'set',labels:['Previous','ABCD','ABGH','ADEH','Next'],selected:[null,0,low,high,null].indexOf(s.set),actions:[0,4]};
    case 38:case 40:case 42:return choose('loom'+(1+(n-38)/2),['By loom','By week','By both']);
    case 44:return choose('finalVote',['Frame','Visit','Cove']);
    default:return null;
  }
}
function command(s,n,k) {
  const ctl=control(n,s);
  if(!ctl||k<0||k>=ctl.labels.length||!Number.isInteger(k)) return s;
  const next=Object.assign({},s);
  if(ctl.key==='set') next.set=[(s.set+17)%18,0,low,high,(s.set+1)%18][k];
  else if(ctl.key==='copies'){
    if(k===4)next.copyReveal=true;
    else {next.copies=k;next.copyReveal=false;}
  }else next[ctl.key]=k;
  return next;
}
const qAt=(i)=>protocols[i].scored[query.id];
const pct=x=>(x*100).toFixed(1).replace(/\.0$/,'')+'%';
return { names,dominant,stations,mast,label,records,query,features,fit,partition,fold,evaluate,cases,protocols,sweeps,low,high,loom,weightScores,scoreCanShow,cover,alteredQuery,initials,control,command,qAt,pct };
});
