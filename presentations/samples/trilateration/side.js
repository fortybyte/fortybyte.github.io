/* Inference is always read beside the thing being compared. Rulers in each
   comparison use one common zero and one common unit. No random noise. */
window.Side=(()=>{
  "use strict";
  const {nice,trial,sites,probe,controls}=Jig;
  const formulas={
    9:[[300,39,'(x+4)^2+y^2=25','A'],[400,39,'(x-4)^2+y^2=25','B']],
    10:[[238,36,'(x+4)^2+y^2=25','A'],[320,36,'(x-4)^2+y^2=25','B'],[432,43,'16x=0'],[548,50,'x=0','C']],
    11:[[304,43,'4^2+y^2=5^2'],[407,46,'y^2=25-16=9','C']],
    12:[[282,48,'y=\\pm\\sqrt{9}'],[408,43,'P=(0,3)','C'],[499,43,'Q=(0,-3)','C']],
    18:[[245,45,'\\lvert r-s\\rvert < d < r+s','C']],
    24:[[225,36,'CP^2=u^2+(v-3)^2'],[313,36,'CQ^2=u^2+(v+3)^2'],[439,42,'CQ^2-CP^2=12v','C']],
    25:[[391,42,'4.5\\leq AP\\leq 5.5','A']],
    30:[[361,35,'r_{\\rm small}+e < r_{\\rm large}-e'],[474,40,'\\lvert r_P-r_Q\\rvert>2e','C']],
    44:[[323,41,'p^2+q^2=8'],[417,38,'\\max(\\lvert p\\rvert,\\lvert q\\rvert)\\geq 2','C']],
    45:[[271,35,'r_1^2=17-6t,\\quad r_2^2=17+6t'],[454,38,'r_2-r_1\\geq\\sqrt{29}-\\sqrt{5}'],[553,41,'3.149\\ldots > 3','C']]
  };
  function draw(g,p,f){
    const {txt,seg,circ,layer,poly,diamond,colors}=f;
    const {white,muted,cool,gold,rose,red,rule,ground}=colors;
    const {index:n,holdAlpha:ha,choice:v,sol,e,theta,atC,atE}=p;
    if(n===48)return;
    const left=837,right=1370,width=right-left,center=(left+right)/2;
    function line(s,y,col=white,size=32,w=400,x=left,align='left',limit=width) {txt(s,x,y,size,col,w,align,false,limit);}
    function head(a,b='',y=120) {line(a,y,white,47,600);if(b)line(b,y+55,white,47,600);}
    function paired(a,b,y,col=muted,c=white,size=31){line(a,y,col,size,400,left,'left',width*.65);line(b,y,c,size,600,right,'right',width*.48);}
    function small(s,y,col=muted,size=29){line(s,y,col,size);}
    function result(s,y,col=gold,size=43){line(s,y,col,size,600);}
    function range(alt=atC,{max=8,min=0,y=276,pitch=95,intervals=false,threshold=null,scale=true,label='cm'}={}) {
      const X=left+58,L=width-88,M=z=>X+L*(z-min)/(max-min);
      for(let j=0;j<2;j++) {
        const T=y+pitch*j,m=alt.lengths[j],r=alt.ranges[j],Y=M(m);
        seg([X,T],[X+L,T],rule,2);
        line(j?'Q':'P',T,gold,30,600,left,'left',55);
        if(intervals){
          const unfold=(n===28&&p.time<28)?Jig.phase(p.t,.53,.95):1; const x=M(Jig.mix(m,r[0],unfold)),z=M(Jig.mix(m,r[1],unfold));
          seg([x,T],[z,T],j?rose:cool,9);
          for(const t of [x,z])circ([t,T],6,j?rose:cool);
          if(r[1]-r[0]>.01) {
            line(nice(r[0],3)+' to '+nice(r[1],3),T-31,j?rose:cool,27,600,Math.max(X+70,Math.min(Y,X+L-74)),'center',187);
          } else line(nice(m,3),T-31,white,27,600,Y,'center',100);
        } else {
          seg([X,T],[Y,T],j?rose:cool,5,j?[9,6]:[]);
          line(nice(m,3),T-32,white,29,600,Math.max(X+13,Math.min(Y,X+L-18)),'center',112);
        }
        if(j)diamond([Y,T],gold,8);else {circ([Y,T],9,ground);circ([Y,T],8,gold,3);}
      }
      if (threshold!==null) {
        const x=M(threshold);seg([x,y-10],[x,y+pitch-49],white,1.8,[3,6]);seg([x,y+pitch-10],[x,y+pitch+14],white,1.8,[3,6]);
      }
      if(scale) {
        const z=y+pitch+26;seg([X,z],[X+L,z],muted,1.5);
        for(let j=min;j<=max;j+=max-min>6?2:1){
          seg([M(j),z],[M(j),z+8],muted,1.5);
          line(nice(j),z+29,muted,23,400,M(j),'center',47);
        }
        line(label,z+29,muted,23,400,left,'left',56);
      }
    }
    function gaps(a,b,labels=['D','E'],Y=276) {
      const X=left+63,L=width-100,scale=L/6;
      for(const [j,o] of [a,b].entries()) {
        const y=Y+j*84;
        line(labels[j],y,j?white:gold,30,600,left,'left',64);
        seg([X,y],[X+L,y],rule,2);
        if(o.gap>.0001)seg([X,y],[X+o.gap*scale,y],o.distinguishes?cool:red,7,j?[12,8]:[]);
        circ([X+o.gap*scale,y],5,o.distinguishes?cool:red);
        line(nice(o.gap,3),y-27,white,25,600,Math.min(X+L-8,Math.max(X+13,X+o.gap*scale)),'center',96);
      }
      const limit=2*e*scale+X;
      seg([limit,Y-8],[limit,Y+37],white,2,[3,5]);seg([limit,Y+73],[limit,Y+105],white,2,[3,5]);
      line('Need more than '+nice(2*e,3)+' cm',Y+133,muted,28,400,center,'center');
    }
    function ruleline(y){seg([left,y],[right,y],rule,2);}
    const status = o => o.distinguishes?'Separate':o.overlap&&Math.abs(o.overlap[0]-o.overlap[1])<1e-9?'Touching':'Overlapping';
    const stateColor= q=>q?cool:red;
    layer(ha,()=>{
      switch(n){
        case 1:
          txt('Trilateration',1366,591,107,white,600,'right',false,732);
          break;
        case 2:
          head('Where can the', 'eyelet go?',179);
          line('One taut thread',413,white,36,600);
          line('5 cm from A on a flat board',469,cool,33);
          break;
        case 3:
          head('Always 5 cm from A','',220);
          line('On the circle',375,cool,41,600);
          line('Inside it, the thread goes slack.',453,muted,31);
          break;
        case 4:
          head('What does the', 'thread measure?');
          paired('Length','5 cm',320,muted,cool,40);
          paired('Positions','A whole circle',401,muted,white,36);
          ruleline(483);small('Only the length is given.',531,white,31);
          break;
        case 5:
          head('How many places', 'fit both threads?',153);
          paired('From A','5 cm',347,cool,cool,39);
          paired('From B','5 cm',424,rose,rose,39);
          small('Both ends must meet at one eyelet.',560,white,31);
          break;
        case 6:
          head('Two places fit','',170);
          paired('From A','5 cm',330,cool,cool,39);
          paired('From B','5 cm',410,rose,rose,39);
          small('Could a measurement tell',548);
          small('those two places apart?',590);
          break;
        case 7:case 8:
          head(n===7?'Try P first':'Now try Q','',193);
          paired(n===7?'AP':'AQ','5 cm',339,cool,cool,39);
          paired(n===7?'BP':'BQ','5 cm',409,rose,rose,39);
          line(n===7?'What if we fold along AB?':'Reflection preserves both lengths.',543,white,31);
          break;
        case 9:
          head('Put zero halfway','between the pegs',94);
          small('All coordinates in centimeters.',546);
          small('Which terms cancel?',613,white,33);
          break;
        case 10:
          head('Subtract B from A','',115);ruleline(376);
          break;
        case 11:
          head('How high above','or below the rail?',112);
          small('Which values of y fit?',584,white,33);
          break;
        case 12:
          head('Keep both signs','',125);
          small('Same readings, 6 cm apart.',637,white,32);
          break;
        case 13:
          head('Pull the pegs apart','',180);
          paired('Each thread','5 cm',320,muted,white,35);
          line('How many points at 10 cm?',473,white,36,600);
          line('And at 11 cm?',537,white,36,600);
          break;
        case 14:
          head('Just touching','',178);
          line('5 cm + 5 cm = 10 cm',349,white,41);
          result('One shared point',457);
          break;
        case 15:case 17:{
          const equal=n===15;
          head(equal?'Two 5 cm threads':'5 cm and 2 cm','',119);
          const why={outside:'Too far apart',pair:'Two crossings',inside:'One circle inside the other',internal:'The smaller touches inside',external:'The circles touch outside',coincident:'The circles coincide',concentric:'Same center, different radii'};
          result(sol.count===Infinity?'A full circle':sol.count===1?'One point':sol.count===0?'No points':'Two points',252,sol.count?gold:red,46);
          small(why[sol.why],312,white,31);
          const end=equal?12:8,X=left+16,L=width-32,m=z=>X+L*z/end,y=446;
          seg([X,y],[X+L,y],rule,5);seg([m(equal?0:3),y],[m(equal?10:7),y],cool,6);
          for(const j of (equal?[0,10,12]:[0,3,7,8])) {seg([m(j),y-10],[m(j),y+10],white,2);line(j,y+37,muted,26,400,m(j),'center');}
          poly([[m(p.d)-10,y-32],[m(p.d)+10,y-32],[m(p.d),y-14]],gold);
          small(equal?'Two crossings between 0 and 10 cm.':'Two crossings between 3 and 7 cm.',542);
          break;
        }
        case 16:
          head('The lengths add','to more than 2 cm',114);
          paired('From A','5 cm',315,cool,cool,36);
          paired('From B','2 cm',390,rose,rose,36);
          line('Is that enough to meet?',554,white,38,600);
          break;
        case 18:
          head('Two crossings when','',114);
          small('r and s are positive lengths.',343);
          small('d is the peg spacing.',389);
          line('At either boundary: one point.',496,white,32);
          line('Outside: none.',542,white,32);
          small('Exception: same peg, same length.',636,gold,28);
          small('Then the entire circle fits.',678,gold,28);
          break;
        case 19:
          head('Would a third','thread settle it?',136);
          line('C can slide anywhere on AB.',342,white,32);
          line('Both original threads stay at 5 cm.',405,muted,31);
          result('Would CP differ from CQ?',553,gold,36);
          break;
        case 20:
          head('Read from C','',105);
          range(atC,{max:5,y:238,pitch:82});
          result('Same at P and Q',482,gold,41);
          small('A fold along the rail leaves C in place.',546);
          break;
        case 21:
          head('Lift C off the rail','',124);
          paired('Height of C','4 cm',266,muted,gold,36);
          paired('Height of P','3 cm',335);
          paired('Height of Q','−3 cm',399);
          line('Predict both thread lengths.',552,white,37,600);
          break;
        case 22:
          head('Read from C','',138);
          range(atC,{y:290,pitch:105});
          result('A 6 cm difference',575,gold,43);
          break;
        case 23:{
          head('All lengths exact','',114);
          range(atC,{y:246,pitch:90,threshold:p.read});
          result(p.read===1?'Only P fits':p.read===7?'Only Q fits':'Neither fits',490,p.read===3?red:gold);
          small(p.read===3?'Check the readings or the model.':'Try the other two readings.',550);
          break;
        }
        case 24:
          head('Put C at (u, v)','',108);
          ruleline(378);
          line('Only the height matters for a tie.',567,white,32);
          small('Same distance exactly when v = 0.',623,gold);
          break;
        case 25:
          head('A now reads','5 cm, give or take 0.5',115);
          small('Let P be any possible position.',287);
          line('Both edges count.',518,white,37,600);
          small('The band says what is possible,',602);
          small('not what is most likely.',640);
          break;
        case 26:
          head('A and B both read','5 cm',99);
          paired('Allowed from each',e===0?'Exactly 5 cm':nice(5-e)+' to '+nice(5+e)+' cm',262,muted,white,31);
          line(e===0?'Two exact points':'Where the bands overlap',390,gold,39,600);
          small(e===0?'Can the two regions join?':e===1?'Even the midpoint now fits.':'When will the midpoint fit?',466);
          break;
        case 27:
          head('A and B exact again','',98);
          paired('Height of C','0.5 cm',208);
          paired('Error limit at C','0.5 cm',266);
          paired('True length to P','2.5 cm',357,muted,cool,32);
          paired('True length to Q','3.5 cm',410,muted,rose,32);
          line('Can one reading fit both?',564,white,37,600);
          break;
        case 28:
          head('What C can report','',124);
          range(atC,{min:1,max:5,y:284,pitch:105,intervals:true,threshold:3});
          result('3 cm fits both',535);
          small('Each error is exactly 0.5 cm.',612);
          break;
        case 29:
          head('What C can report','',87);
          small('At most 0.5 cm of error',147);
          range(atC,{min:0,max:6,y:250,pitch:92,intervals:true});
          result(status(atC),476,stateColor(atC.distinguishes),39);
          paired('Gap between true lengths',nice(atC.gap)+' cm',538,muted,white,28);
          break;
        case 30:
          head('When is the answer','guaranteed?',93);
          small('Error at C is at most e.',245,white,32);
          line('Equality leaves a shared endpoint.',606,white,31);
          break;
        case 31:
          head('C reports 3 cm','',100);
          small('C is 0.75 cm above the rail.',175);
          range(atC,{min:1,max:5,y:284,pitch:92,intervals:true,threshold:3});
          result('Neither point fits',520,red);
          small('A and B exact. C within 0.5 cm.',604,white,30);
          break;
        case 32:
          head('Now let all three','err by up to 0.5 cm',113);
          paired('A and B report','5 cm',320);
          paired('C reports','3 cm',383);
          line('Could a point fit now?',521,white,39,600);
          small('Try the center line on either side.',608);
          break;
        case 33:
          head('Two points that fit','',109);
          paired('Height','Lengths to A and B',219,muted,muted,27);
          for (const [j,y] of [3.75,-2.25].entries()) {
            const Y=290+j*76;line(j+1,Y,gold,32,600,left);
            line(nice(y)+' cm',Y,white,33,400,left+56);
            line('≈ '+nice(probe(y).lengths[0],3)+' cm',Y,cool,33,600,right,'right');
          }
          ruleline(428);line('Both are exactly 3 cm from C.',509,white,32);
          small('The first two lengths lie between',592);
          small('4.5 and 5.5 cm.',634);
          break;
        case 34:{
          const test=probe(v[34]);head('Along the center line','',96);
          small('Largest allowed error: 0.5 cm',160);
          for(const [i,j] of [0,2].entries())paired(j?'Miss at C':'Miss at A and B',nice(test.errors[j],3)+' cm',267+i*74,muted,stateColor(test.errors[j]<=.5),35);
          result(test.ok?'All three fit':'Outside a band',455,test.ok?gold:red);
          small('This checks one line, not the board.',529);
          break;
        }
        case 35:
          head('Which socket works','in both settings?',83);
          line('AB can be level or upright.',231,white,32);
          small('The socket stays fixed.',282);
          small('A and B are exact. Each reads 5 cm.',353);
          small('Socket error: at most 1.5 cm.',400);
          line('U  (0, 5)        R  (5, 0)        D  (2, 2)',495,gold,29,600);
          line('The rail stays 8 cm long.',602,white,31);
          small('Coordinates in cm from its center.',649);
          break;
        case 36:
          head('One socket at U','',94);
          range(atC,{max:10,y:229,pitch:96,intervals:true});
          result(atC.distinguishes?'U works here':'A perfect tie',467,stateColor(atC.distinguishes),40);
          small('Error up to 1.5 cm at U',534);
          break;
        case 37:{
          const [a,b]=[0,90].map(t=>trial(Jig.joint(5,5,8,t).points,sites[p.site],1.5));
          head('Distance gaps in cm','',94);
          gaps(a,b,['0°','90°'],229);
          const works=a.distinguishes&&b.distinguishes;
          result(works?'D works at both angles':p.site+' fails at '+(a.distinguishes?'90°':'0°'),462,stateColor(works),38);
          small(works?'2.236 and 5.385 cm, approximately':'The rail passes through that socket.',534);
          break;
        }
        case 38:
          head('How much error','can D tolerate?',90);
          paired('Gap at 0° and 90°','3.149096… cm',259,muted,white,33);
          paired('Twice the limit',nice(e*2,3)+' cm',327,muted,white,33);
          result(atC.distinguishes?'Guaranteed':'No guarantee',446,stateColor(atC.distinguishes));
          small('Use the exact gap before rounding.',532);
          break;
        case 39:
          head('Between 0° and 90°','',121);
          paired('Fixed socket','D (2, 2)',259,muted,gold,36);
          paired('Error limit','1.5 cm',333);
          line('Will D work at every angle?',477,white,37,600);
          small('Sketch the hardest orientation.',567);
          break;
        case 40:
          head('At 45°','',96);
          range(atC,{max:6,y:248,pitch:91,intervals:true});
          result('The tie returns',491,gold);
          small('The rail now passes through D.',574,white,31);
          break;
        case 41:
          head('Turn the rail','',85);small('D stays fixed. Error up to 1.5 cm.',148);
          range(atC,{max:6+2,y:249,pitch:89,intervals:true});
          result(status(atC),470,stateColor(atC.distinguishes),39);
          paired('Difference',nice(atC.gap,3)+' cm',535);
          break;
        case 42:
          head('Every possible line','through the center',92);
          small('A half-turn covers all of them.',250);
          line('Can one fixed socket ever',371,white,35,600);
          line('avoid the rail every time?',421,white,35,600);
          small(theta===45?'D lies on this line. The readings tie.':'Try the line from the center to D.',528,gold);
          break;
        case 43:
          head('Add E at (2, −2)','',94);
          small('Now compare both gaps in cm.',158);
          gaps(atC,atE,['D','E'],275);
          line('E works when D ties.',507,white,40,600);
          small('Could both gaps be too small?',591);
          break;
        case 44:
          head('Look across the rail','',86);
          small('p and q are the signed heights',193);
          small('of D and E along the unit normal n.',232);
          line('The two arms meet at 90°.',547,white,30);
          small('Each is √8 cm long.',599);
          break;
        case 45:
          head('Use the larger height','',89);
          small('Call its magnitude t. Then t ≥ 2 cm.',174);
          small('As t grows, one length shrinks',355);
          small('and the other grows.',393);
          line('At least one socket always works.',649,white,32,600);
          break;
        case 46:{
          head('Try to break the pair','',90);
          small('Both readings within 1.5 cm',148);
          gaps(atC,atE,['D','E'],245);
          result(atC.distinguishes&&atE.distinguishes?'Either works':atC.distinguishes?'Use D':'Use E',474,gold);
          small('The proof covers angles between ticks.',543);
          break;
        }
        case 47:{
          head('One last turn: 135°','',99);
          small('Choose the socket before testing.',177);
          if(!v[47]){
            line('Which reading separates',315,white,37,600);
            line('P from Q?',365,white,37,600);
            small('D and E each allow 1.5 cm of error.',514);
          } else {
            const T=v[47]===1?atC:atE;
            range(T,{y:278,max:8,pitch:93,intervals:true});
            result(T.distinguishes?'D separates the pair':'E cannot tell them apart',508,stateColor(T.distinguishes),38);
          }
          break;
        }
      }
    });
  }
  return {draw,formulas};
})();
