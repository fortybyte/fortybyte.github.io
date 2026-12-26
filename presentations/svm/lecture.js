const { steps, markup } = (() => {
  const linear = ['Fictional exam cohort\n17 records, margin and neighbor checks', 'optics/verify_linear.py'];
  const ng = ['Andrew Ng, Stanford CS229\nSupport Vector Machines, §§2–4', 'https://cs229.stanford.edu/notes_archive/cs229-notes-all/cs229-notes3.pdf#page=3'];
  const dual = ['Cornell CS4780, Lecture 14\nKernel SVM prediction and support vectors', 'https://www.cs.cornell.edu/courses/cs4780/2023fa/lectures/lecturenote14'];
  const fit = ['S. Gorthi, IIT Tirupati\nBumps and Boundaries, Circles preset', 'https://gorthi-iittp.github.io/teaching-demos/svm2/'];
  const svc = ['scikit-learn, Support Vector Machines\n§1.4.7.1, SVC objective and prediction', 'https://scikit-learn.org/stable/modules/svm.html#svc'];
  const rbf = ['scikit-learn, Kernel functions\n§1.4.6, Gaussian kernel and parameters', 'https://scikit-learn.org/stable/modules/svm.html#kernel-functions'];
  const weights = ['Andrew Ng, Stanford CS229\n§6, dual coefficients and the prediction rule', 'https://cs229.stanford.edu/notes_archive/cs229-notes-all/cs229-notes3.pdf#page=12'];
  const history92 = ['Guyon, Boser & Vapnik, 1992\nMaximum margins for handwritten digits','https://papers.nips.cc/paper/1992/file/eaae339c4d89fc102edd9dbdb6a28915-Paper.pdf#page=1'];
  const history95 = ['Cortes & Vapnik, 1995\nSupport-Vector Networks, sections 3 and 6.2.1','https://homepages.math.uic.edu/~lreyzin/papers/cortes95.pdf#page=1'];
  const eq = (tex, size=53) => `<div class="eq" style="font-size:${size}px">${katex.renderToString(tex,{displayMode:true,trust:false})}</div>`;
  const block = (s, x=95, y=433, w=615, align='left') => `<div class="block" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align}">${s}</div>`;
  const center = (s,y=427,w=1420) => block(s,800-w/2,y,w,'center');
  const head = s => `<h2>${s}</h2>`;
  const correct = '<div class="big">17 / 17 <span>correct</span></div>';
  const pick = (values,active) => `<div class="choices">${values.map(([v,label])=>`<button type="button" data-value="${v}" aria-pressed="${v===active}">${label}</button>`).join('')}</div>`;
  const rows = [];
  function add(id,name,description,view,content,sources=[],duration=850) {
    rows.push({id,name,description,view,content,sources,duration});
  }
  const ring = (v={})=>({kind:'ring',...v});
  const plane = {kind:'plane'};
  const fromLine = [linear,ng];
  const record = (v={})=>({kind:'cohort',...v});
  const marks = '<p class="a">● &nbsp;Passed</p><p class="b tight">◆ &nbsp;Failed</p>';
  add('title','Support Vector Machines','A scatterplot of study hours and practice quiz points for 17 fictional students. The gold line separates teal circles from pink diamonds.',record({cover:1}),
    block('<h1>Support<br>Vector<br>Machines</h1>',93,433,575),[linear]);
  add('exam','Will this student pass?','The white cross marks four study hours and six out of ten practice points. Passing the upcoming exam requires at least 70 out of 100. The outcome is unknown.',record({query:1}),
    block(head('Will this student pass the exam?')+'<p>4 hours of study<br>6/10 on the practice quiz</p>',93,425,596),[linear],1250);
  add('cohort','17 fictional students','The graph shows 17 fictional past students. The axes use equal numeric units. Teal circles passed the earlier exam. Pink diamonds failed.',record(),
    block(marks),[linear]);
  add('first','A first boundary','A line at a sum of 10.5 separates all 17 fictional students.',record({line:1,cutoff:10.5}),
    block(eq('h+p=10.5',61)+correct),fromLine,1100);
  add('second','Another perfect score','The line shifts to a sum of nine. Every training prediction stays the same.',record({line:1}),
    block(eq('h+p=9',61)+correct),fromLine);
  const choice = answer => center(head('4 study hours, 6 practice points'),88)
    + block(answer?'<h2 class="b">Predicts fail</h2>':eq('h+p=10.5',46),90,788,600,'center')
    + block(answer?'<h2 class="a">Predicts pass</h2>':eq('h+p=9',46),910,788,600,'center');
  add('query','One new student','The white cross represents four study hours and six quiz points. Both boundaries classify all earlier students correctly.',{kind:'pair'},
    choice(false),fromLine);
  add('disagree','Opposite forecasts','The first rule predicts fail. The second predicts pass. The actual result remains unknown.',{kind:'pair',predict:1},
    choice(true),fromLine);
  add('limits','The three support vectors','The largest sum among failures is 7. The smallest among passes is 11. Parallel lines at these sums touch three records.',record({line:1,band:1,sv:1}),
    block(head('Support vectors')+'<p class="b">Highest failing sum &nbsp; 7</p><p class="a tight">Lowest passing sum &nbsp; 11</p>'+eq('\\tfrac12(7+11)=9',55)),[linear,ng,history92]);
  const supports = extra=>record({line:1,band:1,sv:1,...extra});
  add('score','A score for each student','Positive scores predict pass and negative scores predict fail. The boundary has score zero. The two failing support vectors score minus one and the passing support vector scores plus one.',supports({levels:1}),
    block(eq('f(x)=w^\\top x+b',58)+eq('f(h,p)=\\frac{h+p-9}{2}',52)+
      '<p class="a">' + katex.renderToString('f(x)>0') + ' &nbsp; Pass</p><p class="b tight">' + katex.renderToString('f(x)<0') + ' &nbsp; Fail</p>'),fromLine);
  add('margin','Distance to the closest point','The margin is the shortest distance from the boundary to a training point. A perpendicular segment connects the line to the passing support vector. The margin is the square root of two in the original units.',supports({levels:1,measure:1}),
    block(head('Margin')+eq('w=(\\tfrac12,\\tfrac12)',52)+
      eq('\\frac{1}{\\lVert w\\rVert}=\\sqrt{2}',64)),fromLine,1050);
  add('hard','The maximum-margin rule','Minimize the squared length of w. Each pass must score at least one and each fail at most minus one.',supports({levels:1,measure:1}),
    block(head('Hard-margin SVM')+eq('\\min_{w,b}\\;\\tfrac12\\lVert w\\rVert^2',58)+
      eq('y_i f(x_i)\\ge 1\\quad\\forall i',48)+
      '<p class="a">Pass &nbsp; +1</p><p class="b tight">Fail &nbsp; −1</p>'),[ng,svc,history95]);
  add('dot','A weighted sum of dot products','Only the three ringed students have nonzero coefficients. A linear SVM compares each one with a new input v using a dot product.',supports({others:.14}),
    block(eq('w=\\sum_i c_i x_i',58)+eq('f(v)=w^\\top v+b',52)+
      eq('f(v)=\\sum_i c_i\\underbrace{x_i^\\top v}_{\\text{dot product}}+b',45)),[linear,weights,dual]);
  add('kernel','The kernel trick','A kernel gives the dot product of two transformed inputs. The same weighted sum now uses a kernel comparison.',supports({others:.14}),
    block(head('The kernel trick')+eq('K(u,v)=\\phi(u)^\\top\\phi(v)',47)+
      eq('f(v)=\\sum_i c_i\\color{#ffd54a}{K(x_i,v)}\\color{#f2f0e9}{+b}',43)),[dual,rbf]);
  const linearFormula='K(u,v)=u^\\top v';
  const liftFormula='K(u,v)=u^\\top v+\\textcolor{#ffd54a}{\\lVert u\\rVert^2\\lVert v\\rVert^2}';
  const gaussianFormula='K(u,v)=e^{-\\gamma\\lVert u-v\\rVert^2}';
  const right = content=>block(content,844,436,690);
  const correctCount = model=>Rings.train.filter(p=>p.t*model.score([p.x,p.y])>0).length;
  const accuracy = model=>'<div class="big">'+correctCount(model)+' / '+Rings.train.length+' <span>correct</span></div>';
  add('straight','Can a line separate the rings?','Blue circles form the outer ring. Amber squares form the inner ring. The linear SVM classifies 35 of 64 training points correctly.',ring({linear:1}),
    right(head('Linear kernel')+eq(linearFormula,56)+accuracy(Rings.linear)),[fit,svc],1000);
  const height='\\textcolor{#ffd54a}{z}', square='\\textcolor{#ffd54a}{x^2+y^2}';
  const input=eq('(x,y)',51), map=eq('\\phi(x,y)=(x,y,'+square+')',48);
  const planeEq=eq(height+'=ax+by+c',52), circleEq=eq(square+'=ax+by+c',49);
  const angles = [[0,'3D'],[1,'Side'],[2,'2D']];
  const liftText = [
    'On the left are the original rings. On the right the same points rise by their squared distance from the center. The outer blue circles rise above the amber squares.',
    'The fitted plane passes through the gap. Every blue circle is above it. Every amber square is below.',
    'The boundary on the left is the circle formed by substituting squared radius for height in the plane equation. The two plots show identical classifications.'
  ];
  const twin = (step,angle=0)=>{
    const reveal=step===2;
    const choices=pick(reveal?angles:angles.slice(0,2),angle);
    const direction=angle===1?' Viewed from the side.':angle===2?' Viewed from above.':' Drag to rotate or use the bracket keys.';
    return {
      view:ring({twin:1,rise:1,cut:+(step>0),trace:+reveal,side:+(angle===1),top:+(angle===2)}),
      content:block(reveal?circleEq:input,34,68,644,'center')+
        block(step===0?map:planeEq,720,68,828,'center')+
        (reveal?block(eq(liftFormula,39),36,809,662,'center'):'')+
        block(choices,770,809,724,'center'),
      description:liftText[step]+direction
    };
  };
  function paired(id,name,step,duration){
    const start=twin(step);
    add(id,name,start.description,start.view,start.content,[fit,dual],duration);
    rows.at(-1).choose=n=>twin(step,n);
  }
  paired('lift','A third coordinate',0,2350);
  paired('cut','The separating plane',1,1450);
  paired('project','The same boundary in two views',2,1760);
  const centerCount=Rings.gaussian.sv.length;
  const rbfView = all=>({
    view:ring({kernel:1-all,bumps:all}),
    content:right(head('Radial basis function (RBF)')+eq(gaussianFormula,53)+
      pick([[0,'1 center'],[1,centerCount+' centers']],all)),
    description:all?
      'Each of the '+centerCount+' support vectors contributes a Gaussian centered at its own location. Blue circles contribute positive weights and amber squares contribute negative weights.':
      'The Gaussian RBF has similarity one at the highlighted support vector. The concentric contours show similarity falling with distance.'
  });
  const single=rbfView(0);
  add('nearby','The Gaussian radial basis function',single.description,single.view,single.content,[fit,rbf],1350);
  rows.at(-1).choose=rbfView;
  const fits = [
    ['Linear','Linear kernel',linearFormula,Rings.linear,'The linear fit divides the original coordinates with a line.'],
    ['Lifted','Quadratic lift',liftFormula,Rings.lifted,'The plane in three dimensions gives a circular boundary.'],
    ['RBF','Gaussian RBF',gaussianFormula,Rings.gaussian,'The Gaussian SVM learns a closed boundary with a varying radius.']
  ];
  const comparison = i=>({
    view:ring({linear:+(i===0), lifted:+(i===1), field:+(i===2)}),
    content:right(head(fits[i][1])+eq(fits[i][2],46)+accuracy(fits[i][3])+pick(fits.map(([label],j)=>[j,label]),i)),
    description:fits[i][4]+' The three models use the same 64 training points.'
  });
  const initial = comparison(2);
  add('curve','Three fits to the same points',initial.description,initial.view,initial.content,[fit,rbf,dual],1050);
  rows.at(-1).choose=comparison;
  add('return','Back to the exam','The same student is still waiting to take the exam. The white cross is at four hours and six practice points.',record({query:1}),
    block(head('Will this student pass?')+'<p>4 hours of study<br>6/10 on the practice quiz</p>'),[linear]);
  add('vote','Three nearest neighbors','The closest three students are at (5,6), (2,5) and (4,3). Two failed. One passed.',record({query:1,sv:1,links:1}),
    block(head('Three nearest neighbors')+'<p><span class="b">2 failed</span> &nbsp; <span class="a">1 passed</span></p>'),[linear]);
  add('close','Same three students, different answers','The three nearest neighbors are exactly the support vectors. A sum of ten puts the student on the passing side of the line at nine. The exam result is unknown.',record({query:1,sv:1,band:1,line:1}),
    block(eq('4+6=10>9',54)+'<p class="b">3-NN predicts fail.</p><p class="a tight">SVM predicts pass.</p>'),[linear,ng]);
  add('refs','References and credits','Links to the mathematical sources, experiment, and local software licenses.',plane,
    block(head('References and credits'),84,102,1400)+block('<div id="refs"></div>',67,420,1465)+
    block('<div id="credits">Ring demo adapted from Subrahmanyam Gorthi, IIT Tirupati. <a href="GORTHI-LICENSE.txt" target="_blank">MIT license</a> &nbsp; <a href="rings.js" target="_blank">Model</a> &nbsp; <a href="lift.js" target="_blank">3D view</a><br><a href="cover.js" target="_blank">Title graph</a> and rendering adapted with Claude Opus 5.6. <a href="fonts/OFL.txt" target="_blank">Fira Sans</a> and <a href="katex/LICENSE" target="_blank">KaTeX</a>.</div>',92,765,1390));
  return {steps:rows,markup:TalkSources.collect(rows)};
})();
