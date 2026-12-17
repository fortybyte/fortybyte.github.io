'use strict';
(function(scope){
 const M=scope.Ridge,{C,clamp}=scope.ChartArt;
 const letter=id=>id.split('').join('   ');
 const rankSteps=[12,11,10,8,7,6,5,4];
 function heading(n,z){
   const r=M.route(M.edges(),z.user.endsWith('T')?z.user:'SDET'), trial=M.search(M.edges(),z.limit);
   const k=rankSteps[z.rank], s=M.sweep(M.edges(),k);
   const output=M.best(M.edges({AB:z.upper})), liquid=M.divide(z.inflow);
   const answer=M.flood(M.board(),z.shade,z.adj===1);
   const fixed=M.gridBest(M.board(z.fix<0?13:z.fix));
   const o={n,title:'',hint:'',foot:'',question:'',math:[],controls:[],sr:''};
   function top(title,hint=''){o.title=title;o.hint=hint;}
   function equation(tex,x=800,y=766,size=45,w=1340){o.math.push({tex,x,y,size,w});}
   function choices(field,labels,y=775,width=252,center=800){
     const gap=22,left=center-(labels.length*(width+gap)-gap)/2;
     for(const [i,text] of labels.entries())o.controls.push({kind:'choice',field,index:i,key:String(i+1),text,selected:z[field]===i,x:left+i*(width+gap),y:y-31,w:width,h:62});
   }
   function dial(field,text,min,max,step=1,x=270,y=775,w=1060,units=''){
      o.controls.push({kind:'dial',field,text,min,max,step,x,y:y-32,w,h:64,value:z[field],units});
   }
   switch(n){
    case 1:o.sr='Widest paths. A striped lighthouse and another across the model bay.';break;
    case 2:top('Which crossing lasts through the highest tide?');break;
    case 3:top('Which route takes the fewest minutes?', 'Travel time on each walkway in minutes');choices('first',['S C T','S A B T','S D E T']);break;
    case 4:top('The shortcut takes six minutes','Every crossing uses at least two walkways. Each takes at least three minutes.');equation('3+3=6\\ \\mathrm{min}');break;
    case 5:top('How much water can this crossing tolerate?','Every board must stay at least 1 m above the water.');o.foot='The lowest boards are 5 m above the common zero.';break;
    case 6:top('Does a 4 m tide still leave enough room?');equation('5\\ \\mathrm{m}-4\\ \\mathrm{m}=1\\ \\mathrm{m}');break;
    case 7:top('Find the highest tide the shortcut allows','The rule requires at least 1 m of clearance.');dial('water','Water level',0,7,.5,300,777,1000,'m');break;
    case 8:top('How high is each walkway at its lowest point?','Every number now measures elevation in metres.');o.foot='The two dips on the shortcut now appear as two 5 m readings.';break;
    case 9:top('After taking the 11 m link, can you stay above 6 m?','Continue from A without revisiting S.');choices('greedy',['Yes','No'],775,195);break;
    case 10:top('The two onward links dip to 4 m and 6 m','The highest first step can lead to a lower minimum.');o.foot='Can starting lower give a better crossing?';break;
    case 11:top('Build a route with the highest possible floor','Tap an adjacent junction or type its letter. Choose a visited point to go back.');o.foot=letter(z.user);o.sr='Current route '+z.user.split('').join(', ');break;
    case 12:top(z.user.endsWith('T')?'How high a tide does your route allow?':'Worked crossing: S D E T','The lowest point on the route sets its floor.');equation('b(P)=\\min\\{'+r.es.map(e=>e.h).join(',')+'\\}='+r.floor+'\\ \\mathrm{m}',800,735,41);
      o.bottom='With 1 m of clearance, the tide can reach '+(r.floor-1)+' m.';break;
    case 13:top('Choose the route with the highest floor');equation('b(P)=\\min_{e\\in P} h_e',1205,350,50,620);equation('B=\\max_{P:S\\to T} b(P)',1205,577,50,640);
      o.foot='Here “widest” means the highest minimum elevation.';break;
    case 14:top('Can you keep every link at 7 m or higher?','For a 6 m tide, keep at least 1 m of clearance.');o.foot='Trace the whole crossing from S to T.';break;
    case 15:top('One route proves a floor of at least 7 m','Dashed walkways fall below the requirement.');equation('B\\geq\\min\\{8,7,7\\}=7\\ \\mathrm{m}');break;
    case 16:top('Can any route keep a floor of 8 m?','Mark every junction you can reach from S without dropping below 8 m.');choices('atEight',['Yes','No'],775,195);break;
    case 17:top('At 8 m, S can reach only A and D','The 10 m link touches T, but it lies on the far side.');o.foot='Which walkways leave the group containing S?';break;
    case 18:top('Every route to T must cross this cut','Compare the five links that cross the pink line.');equation('B\\leq\\max\\{4,6,5,6,7\\}=7\\ \\mathrm{m}');break;
    case 19:top('The path and the cut agree');equation('7\\leq B\\leq 7',1220,414,53,565);equation('H_{\\max}=7-1=6\\ \\mathrm{m}',1220,584,43,620);o.foot='The path shows what works. The cut rules out anything higher.';break;
    case 20:top('Can you predict when the lights disconnect?','Keep links at or above the selected floor.');o.status=trial.path?'Connected':'Disconnected';dial('limit','Required floor',4,12,1,240,778,1120,'m');break;
    case 21:top('Let the highest links open first','Begin with seven separate junctions. The walkways work in both directions.');break;
    case 22:top('Two links join two pairs','The search can use the far side before a walker could get there.');break;
    case 23:top('At 8 m, D joins the group around S');break;
    case 24:top('Which groups join when the second 7 m link opens?','Choose which link opens first. Predict what the second will do.');choices('start7',['D E first','E T first'],782,238);break;
    case 25:top('For the first time, S and T belong to one group');o.foot='Either order gives the same first connecting height.';break;
    case 26:top('Rebuild the crossing one height at a time','A dotted pink link closes a cycle. Its ends already connect.');o.status=s;dial('rank','Groups of links added',0,7,1,215,782,1170);break;
    case 27:top('Why can the search skip a cycle?');equation('B=\\max\\{h:S\\longleftrightarrow T\\text{ using links at least }h\\}',800,759,38,1430);break;
    case 28:top('Which single repair raises the best floor more?','Rebuild one of the two marked walkways to 9 m.');choices('grant',['Raise A B','Raise D E'],775,280);break;
    case 29:top('Why does raising D E leave the best floor unchanged?');break;
    case 30:top('Move just the upper walkway','Only the floor of A B changes. Watch the best route switch.');
      dial('upper','A B elevation',4,11,1,245,790,1110,'m');o.status=output;break;
    case 31:top('Two routes reach a 7 m floor. Which is faster?','A B is set to 7 m. Solid link labels are travel times in minutes.');choices('tie',['S A B T','S D E T'],775,235);break;
    case 32:top('The upper crossing saves four minutes','The floor is still 7 m on both routes.');equation('4+4+4=12\\qquad 5+6+5=16');break;
    case 33:top('Can a cycle edge make the trip shorter?','D E and E T enter before A B. Link labels are travel times in minutes.');
      o.status=M.timingCase(z.timing===1);o.result='Shortest time: '+o.status.route.time+' min';
      if(z.timing===1)o.foot='The forest can preserve the best floor and miss the fastest route.';
      choices('timing',['Forest only','All qualifying links'],798,291);break;
    case 34:top('A stream must use one pipe. How much can it carry?','The pipes run independently between the same two tanks.');choices('stream',['5 L/s','7 L/s','12 L/s'],776,215);break;
    case 35:top('The best single pipe carries 7 litres per second');equation('\\max\\{5,7\\}=7\\ \\mathrm{L/s}');break;
    case 36:top('Now the flow can split','The two channels share no other capacity limit.');o.status=liquid;dial('inflow','Demand',0,15,1,260,787,1080,'L/s');break;
    case 37:top('Can you follow a bright thread across this image?');o.foot='Simulated from brightness scores';break;
    case 38:top('Can you cross from left to right at 7 or brighter?','Start anywhere on the left. Step only through a shared side.');choices('cross',['Yes','No'],779,180);break;
    case 39:top('The bright regions touch at a corner','Outlines show all pixels reachable from the left at level 7.');o.foot='Side steps cannot bridge that gap.';break;
    case 40:top('What is the highest floor for a side-only crossing?','The weakest pixel on the path counts, including both ends.');choices('level',['5','6','7','8'],777,137);break;
    case 41:top('A path reaches 6. No path reaches 7.','Every pixel score is an integer.');equation('w(u,v)=\\min\\{I(u),I(v)\\}',800,775,42,1110);break;
    case 42:top('If corner steps count, what is the new best floor?','The pixel scores stay exactly the same.');choices('diagonal',['6','7','8','9'],777,137);break;
    case 43:top('The second column caps every crossing at 8','A single step cannot skip a column.');o.foot='One path reaches the bound.';break;
    case 44:top('Change the neighborhood or the threshold');o.status=answer;choices('adj',['Sides only','Sides and corners'],791,264,360);dial('shade','Floor',1,9,1,715,791,715);break;
    case 45:top('Raise one pixel to 9. Can a side-only path reach 8?','Cross left to right using sides only. Tap a pixel or move with I J K L.');o.foot=z.fix<0?'Find a working pixel. Is it unique?':'Selected: row '+(Math.floor(z.fix/9)+1)+', column '+(z.fix%9+1)+'. Find a working pixel. Is it unique?';break;
    case 46:top(fixed.k>=8?'This repair gives a path at level 8':'This repair still leaves a gap at 8',
      (z.fix<0?'A worked repair. ':'')+'Try another pixel. Only the selected score is set to 9.');o.foot='Best side-only floor: '+fixed.k+'. Could any single change get it to 9?';break;
    case 47:top('Both A B and D E now reach 9 m. How high can the tide rise?','Keep 1 m of clearance. Give a path and a cut that prove your answer.');choices('last',['6 m','7 m','8 m','9 m'],773,168);break;
    case 48:top('The lights stay connected through an 8 m tide');equation('\\underbrace{9}_{\\text{path}}\\leq B\\leq\\underbrace{9}_{\\text{cut}}\\qquad H_{\\max}=8\\ \\mathrm{m}',800,755,44,1370);break;
    case 49:break;
   }
   return o;
 }
 scope.BayViews={heading,rankSteps};
})(globalThis);
