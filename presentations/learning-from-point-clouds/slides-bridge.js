'use strict';
// PointNet applications and the motivation for PointNet++.
// All paper panels are local PDF image objects. The live experiments below use synthetic data.
(() => {
const { h, svg: S } = TALK;
const C = CHAIR;
const src = {
  vehicle: ['Qi et al., Frustum PointNets, CVPR 2018 · Fig. 1 and §B.1', 'https://arxiv.org/pdf/1711.08488'],
  office: ['Qi et al., PointNet, CVPR 2017 · Table 3 and Fig. 4', 'https://arxiv.org/pdf/1612.00593#page=7'],
  scan: ['Qi et al., PointNet++, NeurIPS 2017 · Figs. 5–6, ScanNet', 'https://arxiv.org/pdf/1706.02413#page=7'],
  density: ['Qi et al., PointNet++ · Fig. 1, Structure Sensor', 'https://arxiv.org/pdf/1706.02413#page=2'],
  method: ['Qi et al., PointNet++ · §§1, 3.2–3.4, Figs. 2–3', 'https://arxiv.org/pdf/1706.02413']
};
const panel = (id, file, nativeWidth, alt, bg='transparent') =>
  `<div class="abs" id="${id}" style="overflow:hidden;background:${bg}"><img data-w="${nativeWidth}" class="abs" alt="${h.esc(alt)}" src="resources/pointnet/${file}" style="display:block;max-width:none"></div>`;
// Keep source colours and aspect ratios. The view rectangle is in native figure pixels.
function frame(c,id,x,y,w,[u,v,sw,sh],alpha=1) {
  const el=c.q('#'+id), pic=el.firstChild, k=w/sw;
  Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:sh*k+'px',opacity:alpha});
  Object.assign(pic.style,{left:-u*k+'px',top:-v*k+'px',width:pic.dataset.w*k+'px'});
}
const overlay=() => S.open()+'<g id="exhibit"></g>'+S.close;
const put=(c,s)=>{c.q('#exhibit').innerHTML=s;};
const label=(x,y,t,size=27,cls='ink',weight=400)=>S.text(x,y,t,{size,cls,weight,anchor:'middle'});
const fade=(s,a)=>a<=0?'':S.g(s,{attr:` opacity="${a}"`});
const credit=t=>label(800,837,t,20,'q');
const clip=a=>Math.max(0,Math.min(1,a));
const mix=(a,b,t)=>a+(b-a)*t;

// Keep the camera and depth strips registered. Exclude the image viewer toolbars.
TALK.add({
  title:'Which returns belong to the car?', minutes:1.5,
  base:{depth:0,box:0},
  beats:[
    {cue:'A camera detector found a car. How much road, wall and empty space might also lie inside that red rectangle? We need a box in metres. This is a later use of PointNet from 2018.'},
    {cue:'The laser returns are sparse. The order in which we list them has no geometric meaning. Follow the car across the two views. The camera box narrows the search to a frustum, but several surfaces can share it.',depth:1,dur:850},
    {cue:'Frustum PointNet v1 labels each candidate point as car or background. It pools the foreground to estimate the 3D box. With a fixed set of foreground points, reordering them leaves the pooled feature unchanged. A proposal that misses the car gives the network no chance to recover it.',box:1,dur:1000},
  ],
  notes:'The original PointNet treats the input as a set. Its symmetric maximum handles arbitrary row order, and learned alignment can reduce pose sensitivity. It does not guarantee invariance under every rotation. This later detector shows why that combination matters in a pipeline. Frustum PointNets v1 uses PointNet for point masks and bounding boxes. Its T-Net predicts a centre translation. The v2 variant uses PointNet++ for hierarchical features. The figure illustrates the pipeline and does not identify a particular checkpoint. This 2018 example is an application, separate from the 2017 motivation for PointNet++. Next, take away the camera proposal and label an entire room.',
  sources:[src.vehicle],
  html:()=>panel('carRGB','car-rgb.png',1242,'Camera view of a car with a red 2D proposal')+
    panel('carDepth','car-depth.png',1242,'Depth returns from the same street scene')+
    panel('carBox','car-frustum.png',1025,'Red viewing frustum and green 3D box in the LiDAR scan','white')+overlay(),
  draw(c){
    const {depth:d,box:b}=c.p;
    const w=1260-270*d-264*b, x=800-w/2-370*b, y=253-144*d+50*b;
    frame(c,'carRGB',x,y,w,[0,29,1242,374]);
    frame(c,'carDepth',x,482,w,[0,29,1242,374],clip(4*d-3));
    frame(c,'carBox',828,194,706,[82,83,896,602],clip(4*b-3));
    const cx=x+w/2;
    put(c,label(cx,y-24,'Camera proposal',27)+fade(label(cx,460,'LiDAR returns',27),clip(4*d-3))+
      fade(label(1181,165,'Frustum PointNet v1  ·  3D box',27)+label(1181,727,'Reorder the returns and each point keeps its label.',25,'q'),clip(4*b-3))+
      credit('Qi et al.  ·  Frustum PointNets  ·  CVPR 2018, Fig. 1'));
  }
});

// PointNet Fig. 4, third input/output pair, in the original S3DIS palette.
TALK.add({
  title:'Labelling an entire room with PointNet', minutes:1.5,
  base:{result:0,metric:0},
  beats:[
    {cue:'Find a chair behind the long table. Which of its points belong together even with the table hiding part of the seat? This is a coloured point cloud from the original PointNet paper.'},
    {cue:'The network assigns a category to each point. Look at the chairs in red and the table in purple. If you reorder the rows, the labels travel with their points. The room was processed in one-metre blocks.',result:1,dur:920},
    {cue:'Across 13 categories, mean intersection over union rose from 20.12% for the authors’ hand-crafted baseline to 47.71% for PointNet. Now take colour away. Can geometry alone tell furniture from a wall?',metric:1,dur:650}
  ],
  notes:'The Stanford indoor study used 271 rooms across six areas. Training sampled 4,096 points per 1 m × 1 m block, with XYZ, RGB and normalised room position. A local per-point feature and the block summary support segmentation. The baseline used an MLP with additional hand-crafted density, curvature and normal features. The two mIoUs come from Table 3 over the evaluation, never this single room. A block crop gives context, but there is no learned hierarchy of nested neighbourhoods inside that block. Next we change dataset and protocol to the geometry-only ScanNet study. The colours change too.',
  sources:[src.office],
  html:()=>panel('officeIn','office-scan.jpg',672,'S3DIS coloured point cloud of a meeting room')+
    panel('officeOut','office-labels.jpg',689,'PointNet class labels showing red chairs and a purple table')+overlay(),
  draw(c){
    const {result:t,metric:m}=c.p, w=682-78*t-50*m, y=154-12*t-36*m;
    const x=800-w/2-347*t;
    frame(c,'officeIn',x,y,w,[0,0,672,617]);
    frame(c,'officeOut',1147-w/2,y,w,[0,0,689,619],clip(4*t-3));
    put(c,label(x+w/2,y-26,'S3DIS  ·  XYZ + colour',28)+fade(label(1147,y-26,'PointNet labels',28),clip(4*t-3))+
      fade(label(800,691,'Mean IoU across 13 classes',25,'q')+label(500,754,'Hand-crafted features   20.12%',31)+
        S.arrow(766,742,842,742)+label(1087,754,'PointNet   47.71%',32,'acc',600),m)+
      credit('Qi et al.  ·  PointNet  ·  CVPR 2017, Fig. 4 and Table 3'));
  }
});

// Read the upper ScanNet example before revealing the hierarchical model.
const roomPanel=(id,name,alt)=>panel(id,'room-'+name+'.png',560,alt,'white');
const full=[102,56,380,285];
const bed=[269,101,190,142.5];
function roomLegend(y) {
  return [['Wall','#ff3030'],['Floor','#ffdb00'],['Desk','#3838ff'],['Bed','#ff00ff'],['Chair','#00f400']]
    .map(([n,col],i)=>S.circle(417+172*i,y-8,8,col)+S.text(438+172*i,y,n,{size:24,cls:'q'})).join('');
}
const roomCredit=credit('Qi et al.  ·  PointNet++  ·  NeurIPS 2017, Fig. 6  ·  ScanNet, geometry only');
TALK.add({
  title:'PointNet finds the room but misses the bed', minutes:1.5,
  base:{pred:0,focus:0},
  beats:[
    {cue:'Here is a different room from ScanNet. These colours are reference labels. Find the magenta bed against the red wall. Both networks in this experiment receive geometry alone.'},
    {cue:'Each point gets its own features plus the same pooled description of its input block. The floor and walls are easy to recognise in the PointNet output. Compare the bed and desk with the reference. Where did the furniture go?',pred:1,dur:850},
    {cue:'Look at the bed. Many of its points receive the wall label. Shuffling the input or aligning the whole room gives us no rule for which points to group together. What could the points beside it tell us?',focus:1,dur:1150}
  ],
  notes:'The top row of Figure 6 in the 2017 PointNet++ paper supplies all three registered views of this room. Keep the authors’ colours. The key shows a subset of classes. The paired images illustrate a failure on one example. They do not establish its cause or imply that PointNet always misses furniture. The authors motivate their design by the lack of explicit local metric structure and by uneven point density. We will return to these exact points after deriving their solution.',
  sources:[src.scan],
  html:()=>roomPanel('truth','reference','Reference labels with a magenta bed and blue desk')+
    roomPanel('flat','pointnet','PointNet labels much of the bed as wall')+overlay(),
  draw(c){
    const {pred:p,focus:f}=c.p, w=720-66*p, cx=800-355*p, crop=full.map((v,i)=>mix(v,bed[i],f));
    frame(c,'truth',cx-w/2,157,w,crop);
    frame(c,'flat',828,157,654,crop,clip(5*p-4));
    put(c,label(cx,123,'ScanNet reference',30)+fade(label(1155,123,'PointNet',30),clip(5*p-4))+
      roomLegend(768-41*p)+fade(label(800,782,'The bed blends into the wall.',29),f)+roomCredit);
  }
});

// A controlled geometry test. Each cloud includes the same room extrema and
// the same query sample. Only the surface through that sample changes.
const q=[1.5,1.5,.6], radius=.2;
function heightRange(samples) {
  const z=samples.map(p=>p[2]);
  return Math.max(...z)-Math.min(...z);
}
function surface(vertical) {
  const pts=[];
  const push=(x,y,z,room=false)=>pts.push({p:[x,y,z],room,dist:C.dist([x,y,z],q)});
  for(let i=0;i<=50;i++) for(let j=0;j<=40;j++){
    push(i*.06,3,j*.06,true);
    push(0,i*.06,j*.06,true);
    push(i*.06,j*.075,0,true);
  }
  if(vertical) {
    for(let i=-25;i<=25;i++) for(let j=-15;j<=30;j++)push(q[0]+i*.04,q[1],q[2]+j*.04);
  } else {
    for(let i=-25;i<=25;i++) for(let j=-15;j<=15;j++){
      const x=q[0]+i*.04, y=q[1]+j*.04;
      push(x,y,q[2]);
      if(Math.abs(i)===25||Math.abs(j)===15)for(let k=1;k<=6;k++)push(x,y,q[2]-k*.04);
      if(Math.abs(i)===23&&Math.abs(j)===13)for(let k=0;k<10;k++)push(x,y,k*.04);
    }
  }
  const local=pts.filter(p=>p.dist<=radius+1e-8);
  const roomRange=heightRange(pts.map(row=>row.p));
  const rise=heightRange(local.map(row=>row.p));
  return {pts,roomRange,rise};
}
const surfaces=[surface(false),surface(true)];
const marker=(x,y)=>S.circle(x,y,10,'var(--ground)',{stroke:'var(--ink)',sw:2.6})+S.circle(x,y,4.5,'var(--ink)');
const pair=i=>420+760*i;
const tuple=values=>'('+values.map(v=>v.toFixed(2)).join(',  ')+')';
TALK.add({
  title:'What does the point next door tell us?', minutes:2,canvas:true,
  base:{shared:0,local:0,answer:0},
  beats:[
    {cue:'Put the same sample at the same coordinates in two small rooms. On the left it sits on a bed. On the right it sits on a partition. What can we infer from the marked point alone?'},
    {cue:'Give our toy encoder two channels, z and minus z. Max pool each channel across the room and add them to get the height range. We get 240 cm twice. A classifier given just that range and the marked coordinates would have to give the same answer.',shared:1,dur:600},
    {cue:'Keep the physical radius fixed at twenty centimetres. Shift the origin to the marked point and measure the same height range over just its neighbours. Which patch changes height?',local:1,dur:1250},
    {cue:'Compare the highest and lowest neighbours in each ball. Zero height range on the bed. Twenty centimetres up plus twenty down gives forty on the partition. The same symmetric operation now picks up the surface orientation. What changed was which points pooled together.',answer:1,dur:600}
  ],
  notes:'A listener can point to the nearby samples that distinguish two equal-height queries. This constructed test fixes h(p) = (z, −z), uses no alignment, and shares identical room extrema. It exhibits a collision for these two channels only. A learned PointNet can choose different features. The architectural limitation is that every point receives the same pooled context within its input set. The model has no explicit sequence of distance-based neighbourhoods. Coordinates and the camera are fixed across the pair. Near the query we sample each surface on a 4 cm grid. The highlighted samples satisfy Euclidean distance at most 20 cm. The displayed local function is one illustrative feature computed as max(z) + max(−z). The real network learns many such functions.',
  sources:[src.method],
  html:()=>overlay(),
  draw(c){
    const {shared,local:t,answer}=c.p;
    let s=label(800,85,'Synthetic rooms  ·  coordinates in metres',23,'q');
    surfaces.forEach(({pts,roomRange,rise},i)=>{
      const x=pair(i), y=466-69*t, scale=114+462*t;
      const v=C.view({ox:x,oy:y,scale,yaw:.52,pitch:.43,c:q});
      C.drawPoints(c.g,v,row=>{
        const close=row.dist<=radius+1e-8;
        // Keep the visible patch continuous as the camera moves in.
        const a=row.room ? clip(1-t*12) : clip(1-clip((row.dist*scale-155)/65)*clip(t*7));
        if(!a)return null;
        if(row.room)return {c:'#658482',r:1.45,a:a*.54};
        return {c:close&&t>.45?'#ffc581':'#79ddd2',r:1.9+2.7*t,a:a*(close?1:1-.58*t)};
      },pts);
      s+=label(x,145,i?'Partition':'Bed surface',30,'ink',600);
      s+=fade(S.circle(x,y,radius*scale,'none',{stroke:'var(--accent)',sw:2.1,dash:'6 6'}),t)+marker(x,y);
      s+=fade(label(x,661,'Point   '+tuple(q),26)+fade(label(x,721,'Room height range   '+Math.round(roomRange*100)+' cm',29,'teal',600),shared),clip(1-2*t));
      s+=fade(label(x,661,'3D radius   20 cm',25,'q'),clip(2*t-1));
      s+=fade(label(x,721,'Height range   '+Math.round(rise*100)+' cm',29,'acc',600),answer);
    });
    put(c,s+fade(S.arrow(800,457,800,337)+label(800,315,'z',28),t)+
      fade(label(800,808,'Toy encoder  ·  max(z) + max(−z)',30),shared*(1-t))+
      fade(label(800,808,'Local pooling distinguishes the two surfaces.',30),answer));
  }
});

// The next module keeps the shared local PointNet and changes its support.
TALK.module(window.LECTURE.slides[7].module);
const centres=C.fps(32), coarse=centres.slice(0,8);
const anchor=centres.find(i=>C.pts[i].part==='Seat');
const near=C.ball(anchor,.16), members=new Set(near);
const coarseSeed=coarse.reduce((a,b)=>C.dist(C.pts[a].p,C.pts[anchor].p)<C.dist(C.pts[b].p,C.pts[anchor].p)?a:b);
const nearCentres=centres.filter(i=>C.dist(C.pts[i].p,C.pts[coarseSeed].p)<=.38);
const groupFeature=i=>heightRange(C.ball(i,.16).map(j=>C.pts[j].p));
const pooled=centres.map(groupFeature);
TALK.add({
  title:'PointNet++ builds a hierarchy of neighbourhoods',minutes:2,canvas:true,
  base:{sample:0,group:0,repeat:0},
  beats:[
    {cue:'Qi and colleagues wanted the progression from small patterns to larger ones that makes CNNs useful. Where should a filter go if there is no pixel grid? Start with the same unordered chair.'},
    {cue:'Choose actual samples as centres. Farthest-point sampling spreads them across the occupied shape. The next centre fills the largest remaining gap. The example uses 32 centres.',sample:1,dur:850},
    {cue:'Gather the points inside a ball around each centre. A radius fixes the physical extent. Subtract the centre, apply a shared MLP, then max pool within the group. The result is one feature vector per centre. In our example one channel measures the height range from the bed experiment. A trained network learns its own features.',group:1,dur:1000},
    {cue:'Now each centre has both a location and a feature. Sample again and group nearby centres over a wider region. A larger feature can combine evidence from the seat, the back and the joints. The network uses the same recipe with new weights at each level. What if a patch barely contains any samples?',repeat:1,dur:1050}
  ],
  notes:'This is the authors’ stated design rationale in the introduction and Section 3.2. The hierarchy borrows the growth of receptive fields from convolutional networks. Sampling and Euclidean balls replace a fixed grid. Relative XYZ features describe the local shape and can be concatenated with features from the previous layer. Each neighbourhood uses the same weights within a level. The 32 and 8 centres, 16 and 38 cm radii and the height feature are teaching choices. All points and memberships are computed in 3D. Disk outlines are the projected bounds of the balls. A point can project inside the outline yet lie outside the sphere. At the last level each dot represents one first-level centre. Its size encodes the height range within its first ball. The rings show the centres chosen again. For dense outputs PointNet++ later interpolates features and uses skip connections.',
  sources:[src.method],
  html:()=>overlay(),
  draw(c){
    const {sample:s,group:g,repeat:r}=c.p;
    const a=clip(4*g-3), b=clip(3*r-2);
    const first=800-287*g-209*r, second=1087-287*r;
    const scale=505-36*g-38*r;
    const view=x=>C.view({ox:x,oy:436,scale,yaw:.58,pitch:.3});
    const v=view(first);
    C.drawPoints(c.g,v,p=>({c:'#79ddd2',r:2.2,a:.93-.62*s}));
    let out=label(800,91,'PointNet++',39,'ink',600);
    for(const i of centres){
      const [u,w]=C.proj(C.pts[i].p,v);
      out+=fade(S.circle(u,w,6.7,'var(--accent)',{stroke:'var(--ground)',sw:1.3}),s);
    }
    out+=label(first,742,s>.5?'32 centres':'3,090 points',30,'ink',600)+fade(label(first,786,'Farthest-point sampling',24,'q'),s);
    if(g>0){
      const v2=view(second),[x,y]=C.proj(C.pts[anchor].p,v2);
      C.drawPoints(c.g,v2,p=>members.has(p.i)?{c:'#ffc581',r:3.8,a}:{c:'#79ddd2',r:2,a:.39*a});
      out+=fade(S.arrow(first+196,440,second-208,440)+S.circle(x,y,.16*scale,'none',{stroke:'var(--accent)',sw:2.2,dash:'6 5'})+marker(x,y)+
        label(second,742,'Run PointNet on each group',29,'ink',600)+label(second,786,'16 cm radius  ·  '+near.length+' points here',24,'q'),a);
    }
    if(r>0){
      const v3=view(1296),[x,y]=C.proj(C.pts[coarseSeed].p,v3);
      let top='';
      centres.forEach((i,j)=>{
        const [u,w]=C.proj(C.pts[i].p,v3);
        top+=S.circle(u,w,5+15*pooled[j],nearCentres.includes(i)?'var(--accent)':'var(--teal)');
        if(coarse.includes(i))top+=S.circle(u,w,12,'none',{stroke:'var(--ink)',sw:1.7});
      });
      out+=fade(S.arrow(second+188,440,1058,440)+top+S.circle(x,y,.38*scale,'none',{stroke:'var(--accent)',sw:2.2,dash:'6 5'})+marker(x,y)+
        label(1296,742,'Group centres again',29,'ink',600)+label(1296,786,'38 cm radius  ·  '+nearCentres.length+' centres here',24,'q'),b);
    }
    put(c,out);
  }
});

// Sample the same synthetic partition twice, first at 4 cm, then at 16 cm.
const wall=surfaces[1].pts.filter(row=>!row.room && row.dist<.49);
const downsample=wall.filter(({p})=>[0,2].every(j=>Math.round((p[j]-q[j])/.04)%4===0));
const patches=[wall,downsample];
const countAt=(rows,r)=>rows.filter(row=>row.dist<=r+1e-8).length;
TALK.add({
  title:'One radius can leave a patch almost empty',minutes:2,canvas:true,
  base:{test:0,wide:0},
  beats:[
    {cue:'Look at the chairs near the sensor and the surfaces farther away. Which have gaps? Range, viewing angle and occlusion change how many samples land on a patch. This is a real Structure Sensor capture from the opening of the PointNet++ paper.'},
    {cue:'Return to our partition and face it head on. Keep one sample in four along both axes on the right. Each ball has the same radius. The sparse one has only five samples including the centre. What would we gain and lose by widening it?',test:1,dur:800},
    {cue:'A wider ball gathers more evidence, but can mix the bed and the wall near an edge. Multi-scale grouping keeps both radii. A small PointNet encodes each scale and the network concatenates the vectors. During training, random point dropout exposes the network to sparse inputs so it can learn how much to rely on each scale.',wide:1,dur:1050}
  ],
  notes:'The difficulty arises from grouping itself. A flat global PointNet can be relatively stable when points disappear. Requiring detailed local measurements introduces a dependence on density. A fixed neighbour count also changes the physical extent when sampling varies. These invented grids keep a centre and use the same partition as the previous calculation. The centre is included in each count. No sensor density was inferred from the images. In the paper, multi-scale grouping (MSG) spends more computation at several radii per centre. A cheaper alternative, multi-resolution grouping (MRG), combines the previous level with a feature computed directly from the underlying points. Input dropout randomly discards points during training, distinct from dropping hidden units.',
  sources:[src.density,src.method],
  html:()=>panel('sensorRGB','sensor-rgb.jpg',1296,'Photograph of the indoor scene seen by the Structure Sensor')+
    panel('sensorCloud','sensor-xyz.png',905,'Depth scan of the same scene, with large gaps in the distance','white')+overlay(),
  draw(c) {
    const {test:t,wide:w}=c.p, photo=clip(1-2*t), demo=clip(2*t-1);
    frame(c,'sensorRGB',78,156,684,[0,0,1296,968],photo);
    frame(c,'sensorCloud',838,156,684,[12,143,874,652.8],photo);
    let s=fade(label(420,124,'Camera view',30)+label(1180,124,'Depth samples',30)+
      label(800,745,'Distant surfaces have fewer samples.',32)+
      credit('Qi et al.  ·  PointNet++  ·  Fig. 1  ·  Structure Sensor'),photo);
    if(demo>0){
      let plot=label(800,78,'Synthetic partition  ·  front view',23,'q');
      const y=391,scale=466,r=.20+.20*w;
      patches.forEach((rows,i)=>{
        const x=pair(i);
        plot+=label(x,141,i?'16 cm spacing':'4 cm spacing',30,'ink',600);
        for(const {p,dist} of rows){
          const inside=dist<=.20000001, outer=dist<=r+1e-8;
          c.g.globalAlpha=demo*(inside?1:outer ? .92 : .28);
          c.g.fillStyle=inside?'#ffc581':outer?'#a7b9ff':'#79ddd2';
          c.g.beginPath();
          c.g.arc(x+(p[0]-q[0])*scale,y-(p[2]-q[2])*scale,i?6:4,0,Math.PI*2);
          c.g.fill();
        }
        c.g.globalAlpha=1;
        plot+=S.circle(x,y,.2*scale,'none',{stroke:'var(--accent)',sw:2,dash:'6 6'})+marker(x,y);
        plot+=fade(S.circle(x,y,r*scale,'none',{stroke:'var(--blue)',sw:2.5}),w);
        plot+=label(x,668,'20 cm radius   ·   '+countAt(rows,.2)+' points',29,'acc',600);
        plot+=fade(label(x,717,'40 cm radius   ·   '+countAt(rows,.4)+' points',29,'blue',600),clip(3*w-2));
      });
      s+=fade(plot+fade(label(800,813,'Multi-scale grouping combines features from both radii.',30),clip(3*w-2)),demo);
    }
    put(c,s);
  }
});

// Figure 6 is a qualitative example. Figure 5 aggregates all scenes in each test.
const scores=[
  ['PointNet','',73.9,68.0],
  ['PointNet++','Single scale',83.3,72.7],
  ['PointNet++','Multi-scale + point dropout',84.5,80.4]
];
function comparison(t) {
  const X=p=>516+38*(p-65), reveal=clip(3*t-2);
  let s=label(800,94,'ScanNet  ·  Per-voxel label accuracy',38,'ink',600);
  s+=S.circle(675-170*t,162,8,'var(--teal)')+S.text(698-170*t,171,'Standard test',{size:27});
  s+=fade(S.circle(825,162,8,'var(--ground)',{stroke:'var(--accent)',sw:3})+
    S.text(848,171,'Uneven virtual scans',{size:27})+label(1444,251,'Drop',25,'q'),t);
  for(let p=65;p<=85;p+=5) {
    s+=S.line(X(p),276,X(p),686,'var(--rule)',1.3)+label(X(p),251,p+'%',24,'q');
  }
  scores.forEach(([name,kind,std,thin],i)=>{
    const y=336+145*i, x=X(std), x2=X(mix(std,thin,t));
    s+=S.text(104,y+(kind?-3:10),name,{size:31,weight:600,cls:'ink'});
    if(kind)s+=S.text(104,y+34,kind,{size:25,cls:'q'});
    s+=fade(S.line(x2,y,x,y,'var(--quiet)',4)+S.circle(x2,y,10,'var(--ground)',{stroke:'var(--accent)',sw:4}),t);
    s+=S.circle(x,y,11,'var(--teal)')+label(x,y-27,std.toFixed(1)+'%',27,'teal',600);
    s+=fade(label(x2,y+49,thin.toFixed(1)+'%',27,'acc',600)+label(1444,y+10,(std-thin).toFixed(1)+' pts',28,'ink',600),reveal);
  });
  return s+fade(label(800,768,'Single-scale grouping loses the most accuracy on uneven scans.',29),reveal)+
    credit('Qi et al.  ·  PointNet++  ·  NeurIPS 2017, Fig. 5  ·  ScanNet, geometry only');
}
TALK.add({
  title:'Does PointNet++ recover the bed?',minutes:2,
  base:{chart:0,uneven:0},
  beats:[
    {cue:'Return to the same room. Find the magenta bed and blue desk. PointNet++ recovers much of both, although some labels still differ from the reference. How typical is that improvement?'},
    {cue:'Now look across the ScanNet evaluation. The metric here is the fraction of correctly labelled voxels. Even one radius per layer improves on PointNet. If sampling becomes uneven, which result would you trust least?',chart:1,dur:800},
    {cue:'The authors simulated non-uniform scans of the same kind of scenes. The single-scale model loses 10.6 percentage points. Multi-scale grouping trained with point dropout loses 4.1. To build one of these models we first need centres that cover the cloud. Where should the next centre go?',uneven:1,dur:1100}
  ],
  notes:'In this geometry-only evaluation the benefit of the hierarchy and the cost of relying on local samples can both be seen. PointNet starts lower and loses 5.9 points, less than single scale. The comparison changes grouping and training together. It cannot isolate the effect of each. Fig. 5 also reports MRG with dropout at 83.4% and 76.2%. The plotted values are a subset transcribed from the figure. Figure 6 labels its middle column as the authors’ method without naming a variant. Avoid assigning an aggregate score to this individual room. The 13-class Stanford mean IoU belongs to a different dataset and metric.',
  sources:[src.scan],
  html:()=>roomPanel('roomRef','reference','ScanNet reference labels')+
    roomPanel('roomPN','pointnet','PointNet prediction with bed points coloured red')+
    roomPanel('roomPP','hierarchy','PointNet++ prediction with the recovered magenta bed')+overlay(),
  draw(c){
    const {chart:t,uneven}=c.p, rooms=clip(1-2*t);
    let s='';
    ['roomRef','roomPN','roomPP'].forEach((id,i)=>{
      const x=292+508*i;
      frame(c,id,x-242,209,484,full,rooms);
      s+=label(x,175,['Reference','PointNet','PointNet++'][i],31,'ink',600);
    });
    put(c,fade(s+roomLegend(650)+label(800,750,'PointNet++ recovers much of the bed and desk.',30)+roomCredit,rooms)+
      fade(comparison(uneven),clip(t*2-1)));
  }
});
})();
