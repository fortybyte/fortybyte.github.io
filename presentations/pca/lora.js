'use strict';
(() => {
  const {h} = TALK;
  const {ink, muted, teal, pink, gold, paint, stroke, dot, write, ramp, mix} = TALK.shared.art;

  const ranks = [1, 2, 4, 8, 64];
  const query = [68.8, 69.6, 70.5, 70.4, 70.0];
  const both = [73.4, 73.3, 73.7, 73.8, 73.5];
  const spread = 0.5;
  const X = r => 246 + 164 * Math.log2(r);
  const Y = value => 692 - (value - 68) * 74;
  const latex = String.raw;
  function math(id,x,y,w,tex,size='lg'){
    return h.at(x-w/2,y,h.tex(tex,{cls:size}),{id:'lora-'+id,w,align:'center',style:'transform:translateY(-50%)'});
  }
  function matrix(g,x,y,w,height,color){
    g.fillStyle = color;
    paint(g,.095,()=>g.fillRect(x,y,w,height));
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.strokeRect(x,y,w,height);

    for(const edge of [x,x+w]){
      const inset = edge===x ? 16 : -16;
      for(const end of [y,y+height])stroke(g,edge,end,edge+inset,end,color,5);
    }
  }
  function chart(g,show,compare){
    paint(g,show,()=>{
      write(g,'GPT-3 validation accuracy on WikiSQL',158,80,39,ink,'left',600);
      write(g,'Typical spread across seeds',1094,66,26,muted,'left');
      write(g,'±0.5 percentage points',1094,102,27,ink,'left');
      for(const n of [68,70,72,74]){
        stroke(g,163,Y(n),1282,Y(n),'#3b413f',1.5);
        write(g,n+'%',142,Y(n),27,muted,'right');
      }
      for(const r of ranks){
        stroke(g,X(r),692,X(r),704,muted,2);
        write(g,r,X(r),734,29,ink);
      }
      write(g,'LoRA rank per matrix',738,800,32,ink);
    });
    function row(scores,progress,color,label,round){
      for(const [i,v] of scores.entries()){
        const x=X(ranks[i]),y=Y(v);
        const t=ramp(progress,.08+i*.115,.49+i*.115);
        paint(g,t,()=>{
          const dy=Y(v-spread)-y;
          stroke(g,x,y-dy,x,y+dy,color,2.5);
          for(const end of [y-dy,y+dy])stroke(g,x-9,end,x+9,end,color,2.5);
          if(round)dot(g,x,y,10,color);
          else {g.fillStyle=color;g.fillRect(x-9,y-9,18,18);}
          write(g,v.toFixed(1),x+21,y,29,color,'left',600);
        });
      }
      paint(g,ramp(progress,.05,.36),()=>write(g,label,1334,Y(scores[4]),30,color,'left'));
    }
    row(query,show,pink,'Query only',false);
    row(both,show*compare,teal,'Query + value',true);
  }

  TALK.add({
    title:'Low-rank adaptation (LoRA)', canvas:true,
    base:{factor:0,results:0,compare:0},
    beats:[
      {},
      {factor:1,dur:1450},
      {results:1,dur:1560},
      {compare:1,dur:1260}
    ],
    sources:[
      ['Hu et al., LoRA, §4.1, Eq. 3, trainable factors and frozen weights','https://arxiv.org/pdf/2106.09685#page=4'],
      ['Hu et al., LoRA, §5.5, WikiSQL metric and variability across seeds','https://arxiv.org/pdf/2106.09685#page=8'],
      ['Hu et al., LoRA, Table 6, GPT-3 validation accuracy by rank','https://arxiv.org/pdf/2106.09685#page=10']
    ],
    html:()=>[
      math('frozen',483,385,206,'W_0'),
      math('plus',795,385,105,'+'),
      math('delta',1107,385,210,latex`\color{#86d8ca}{\Delta W}`),
      math('B',919,385,70,latex`\color{#86d8ca}{B}`,''),
      math('A',1186,385,180,latex`\color{#86d8ca}{A}`,''),
      math('weights',483,607,270,latex`d\times k`,'sm'),
      math('full',1107,607,270,latex`d\times k`,'sm'),
      math('tall',919,607,174,latex`d\times \color{#ffd54a}{r}`,'sm'),
      math('wide',1186,607,200,latex`\color{#ffd54a}{r}\color{#f2f0e9}{\times k}`,'sm'),
      math('start',800,745,870,latex`h=W_0x+\color{#86d8ca}{\Delta W}x`),
      math('finish',499,745,665,latex`h=W_0x+\color{#86d8ca}{B(Ax)}`),
      math('rank',1111,745,570,latex`\operatorname{rank}(\Delta W)\leq\color{#ffd54a}{r}`),
      h.at(0,0,'LoRA learns a correction from the task loss. PCA maximizes retained variance.',{cls:'sr',e:2}),
      h.at(0,0,'GPT-3 WikiSQL validation accuracy in percent at ranks '+ranks.join(', ')+'. Query only, '+query.join(', ')+'. Typical spread across seeds is ±0.5 percentage points.',{cls:'sr',b:2}),
      h.at(0,0,'Query and value, '+both.join(', ')+'.',{cls:'sr',b:3})
    ].join(''),
    draw({g,p,q}){
      const diagram=1-ramp(p.results,0,.32);
      const opening=1-ramp(p.factor,0,.23),end=ramp(p.factor,.69,.99);
      function reveal(ids,a){
        for(const id of ids){
          const el=q('#lora-'+id);
          el.style.opacity=a;
          el.setAttribute('aria-hidden',String(a===0));
        }
      }
      reveal(['frozen','weights','plus'],diagram);
      reveal(['delta','full','start'],diagram*opening);
      reveal(['A','B','tall','wide','finish','rank'],diagram*end);
      paint(g,diagram,()=>{
        write(g,'Frozen weights',483,129,39,ink);
        write(g,'LoRA update',1107,129,39,teal);
        matrix(g,294,225,378,320,muted);
        const t=ramp(p.factor,.17,.79);
        paint(g,opening,()=>matrix(g,918,225,378,320,teal));
        paint(g,1-opening,()=>{
          matrix(g,mix(918,880,t),225,mix(378,78,t),320,teal);
          matrix(g,mix(918,997,t),mix(225,346,t),378,mix(320,78,t),teal);
        });
      });
      chart(g,ramp(p.results,.34,1),p.compare);
    }
  });
})();
