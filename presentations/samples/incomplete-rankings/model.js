(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Reel = api;
})(typeof window === 'undefined' ? globalThis : window, () => {
  'use strict';
  const films = {M:'Moon', R:'Reef', P:'Peaks', K:'Kites', X:'Exhausted', '-':'Stop'};
  const draw = 'RKPM', other = 'MKPR', keys = 'MRPK';
  const repeat = (n,v) => Array(n).fill(v);
  const first = [...repeat(6,'M'),...repeat(5,'R'),'PM','PKR','PK','KP'];
  const second = [...repeat(6,'M'),...repeat(5,'RP'),...repeat(4,'PM'),'K','K','K'];
  const third = [...repeat(6,'M'),...repeat(4,'R'),...repeat(3,'P'),...repeat(2,'KM')];
  const cut = s => [...s].filter(c => c !== '-').join('');
  const lab1 = (pair='--') => {
    if(!/^[-MR]{2}$/.test(pair)) throw Error('Use two suffixes from Stop, Moon, Reef');
    const lines = first.slice();
    lines[13] += cut(pair[0]); lines[14] += cut(pair[1]);
    return lines;
  };
  const lab2 = (trio='---') => {
    if(!/^[-MRP]{3}$/.test(trio)) throw Error('Use three suffixes from Stop, Moon, Reef, Peaks');
    const lines = second.slice();
    [...trio].forEach((end,i)=> { lines[15+i]+=cut(end); });
    return lines;
  };
  const valid = x => typeof x==='string' && /^[MRPK]+$/.test(x) && new Set(x).size===x.length;
  function count(ballots,priority=draw) {
    if (!Array.isArray(ballots) || !ballots.length || !ballots.every(valid)) throw Error('Nonempty strict lists required');
    if (!valid(priority) || priority.length!==4) throw Error('Give one draw position to every film');
    let live = keys;
    const rounds=[];
    while(live) {
      const groups = {M:[],R:[],P:[],K:[],X:[]};
      const owners = ballots.map((list,i) => {
        const chosen = [...list].find(x=>live.includes(x)) || 'X';
        groups[chosen].push(i+1);
        return chosen;
      });
      const tally = Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,g.length]));
      const active = ballots.length - tally.X;
      const target = Math.floor(active/2)+1;
      const winner = [...live].find(x=>tally[x]>=target) || (live.length===1?live[0]:null);
      const low = Math.min(...[...live].map(x=>tally[x]));
      const lowest = [...priority].filter(x=>live.includes(x)&&tally[x]===low).join('');
      const out = winner ? null : lowest[0];
      rounds.push({no:rounds.length+1,live,groups,owners,tally,active,target,winner,out,lowest,tie: !winner && lowest.length>1});
      if(winner) break;
      live=live.replace(out,'');
    }
    return {ballots:ballots.slice(),priority,rounds,final:rounds.at(-1),winner:rounds.at(-1).winner};
  }
  const words = (alphabet,n) => n===0?['']:words(alphabet,n-1).flatMap(s=>[...alphabet].map(c=>s+c));
  const cases = (mode=1,priority=draw) => words(mode===1?'-MR':'-MRP',mode===1?2:3).map(key=>({key,...count((mode===1?lab1:lab2)(key),priority)}));
  const probabilities = q => {
    if (!Number.isInteger(q) || q<0 || q>10) throw Error('Whole chips from 0 to 10');
    const weights = {MM:q,MR:10-q,RM:10-q,RR:q};
    const reef = Object.entries(weights).reduce((sum,[key,w])=>sum+(count(lab1(key)).winner==='R'?w:0),0);
    return {weights,reef,total:20};
  };
  const presets={first:count(first), second:count(second), third:count(third), even:count(lab1('-R')), both:count(lab1('RR')), allR:count(lab2('RRR')), allP:count(lab2('PPP'))};
  const list = (s,sep=' → ')=>[...s].map(x=>films[x]).join(sep);
  return {films,keys,draw,other,first,second,third,lab1,lab2,count,words,cases,probabilities,presets,list};
});
