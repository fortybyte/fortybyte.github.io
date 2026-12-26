'use strict';


const examModel=(()=>{
  const place=(hours,quiz)=>({hours,quiz,x:150+62*hours,y:758-62*quiz});
  const points=[
    [5,6,1],[2,5,0],[4,3,0],[7,7,1],[6,9,1],[8,6,1],[4,10,1],[8,8,1],
    [9,5,1],[7,10,1],[2,2,0],[0,6,0],[1,3,0],[3,2,0],[5,1,0],[1,2,0],[0,3,0]
  ].map(([h,p,pass],id)=>({id,...place(h,p),pass}));
  const bound=x=>Math.max(0,Math.min(10,Math.round(x*10)/10));
  const d=2; // Study hours and practice quiz points. Exam results are labels.
  function rankFrom(q,excludeId,records=points){

    return records.filter(p=>p.id!==excludeId).map(p=>({...p,d2:(Math.round(10*(q.hours-p.hours))**2+
      Math.round(10*(q.quiz-p.quiz))**2)/100})).sort((a,b)=>a.d2-b.d2||a.id-b.id);
  }
  function tally(rank,k){
    const passed=rank.slice(0,k).reduce((n,p)=>n+p.pass,0),failed=k-passed;
    return {k,passed,failed,prediction:passed>failed?'Pass':'Fail'};
  }
  function sample(hours=4,quiz=6,k=3,records=points){
    const q=place(bound(hours),bound(quiz));
    const rank=rankFrom(q,undefined,records);
    return {q,points:records,rank,...tally(rank,k)};
  }
  function memory(keep=1){

    const records=keep ? points : points.filter(p=>p.hours!==2||p.quiz!==5);
    return sample(4,6,3,records);
  }
  function study(){
    const query=sample();

    const folds=points.map(held=>({held,others:rankFrom(held,held.id)}));
    return [1,3,5,15].map(k=>{
      const errors=[];
      for(const {held,others} of folds){
        const vote=tally(others,k);
        if(Number(vote.passed>vote.failed)!==held.pass)errors.push(held.id);
      }
      return {...tally(query.rank,k),errors};
    });
  }
  return {sample,study,memory,d,fromStage:(x,y,k)=>sample((x-150)/62,(758-y)/62,k)};
})();
