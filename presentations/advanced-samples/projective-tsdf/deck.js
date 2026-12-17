'use strict';
(function(){
const C=window.CASE,K=C.k,m0=65, canvas=document.getElementById('screen'),cs=canvas.getContext('2d'), formulas=document.getElementById('formula'), refs=document.getElementById('sources'), bar=document.getElementById('inputs'), slider=document.getElementById('band'), reading=document.getElementById('band-reading'), stage=document.getElementById('stage'), live=document.getElementById('live');
const W=1600,H=900, BG='#111317', INK='#f4f0e8', DIM='#a6b3b8', GRID='#566166', TEAL='#8be1cb', Y='#ffd66b', RED='#ff927e', PINK='#e3a4c3', BLUE='#9ac9f4';
const media=matchMedia('(prefers-reduced-motion:reduce)');
const paper='https://arxiv.org/html/2603.09673v1';
const sources={
 tum:['J. Sturm et al., TUM RGB-D Benchmark\nSource data and CC BY 4.0', 'https://cvg.cit.tum.de/data/datasets/rgbd-dataset'],
 intr:['TUM RGB-D: data and calibration\nCamera coordinates, depth and Freiburg 3 intrinsics','https://cvg.cit.tum.de/data/datasets/rgbd-dataset/file_formats'],
 seq:['TUM Freiburg 3\nstructure_texture_near sequence','https://cvg.cit.tum.de/data/datasets/rgbd-dataset/download#freiburg3_structure_texture_near'],
 cl:['B. Curless and M. Levoy, SIGGRAPH 1996\nFigure 4: signed distance and weights in separate channels','https://graphics.stanford.edu/papers/volrange/paper_1_level/paper.html'],
 cl6:['B. Curless and M. Levoy, SIGGRAPH 1996\nFigure 6: empty, near surface, and never observed','https://graphics.stanford.edu/papers/volrange/paper_1_level/paper.html#SECTION00040000000000000000'],
 vox:['H. Oleynikova et al., Voxblox, IROS 2017\n§§III–V: TSDF integration and Euclidean distance propagation','https://helenol.github.io/publications/iros_2017_voxblox.pdf#page=2'],
 kf:['R. Newcombe et al., KinectFusion, ISMAR 2011\n§4, global volumetric model','https://www.microsoft.com/en-us/research/publication/kinectfusion-real-time-dense-surface-mapping-tracking/'],
 vs:['A. T. Tran and J. Košecká, VarSplat, CVPR 2026\n§§3.1–3.3, Eqs. (4)–(9)',paper+'#S3.SS1'],
 vt:['A. T. Tran and J. Košecká, VarSplat\nTable 3: TUM absolute trajectory error',paper+'#S4.T3'],
 vp:['A. T. Tran and J. Košecká, VarSplat\n§3.3, Eqs. (16)–(19), and merging submaps',paper+'#S3.SS3'],
 vc:['VarSplat author implementation\nRGB-D tracking and mapping pipeline','https://github.com/anhthuan1999/varsplat']
};
const make=(name,key,p,t,ss,desc,eq)=>({name,key,p,t,sources:ss.map(x=>sources[x]),desc,eq});
const S=[
make('Projective TSDF Fusion','focus',0,0,['tum','seq'],'Actual TUM depth-derived point geometry along a foreground panel edge. The overview turns into the registered original RGB frame.'),
make('First view','focus',1,1,['tum'],'Camera A image. The sensor cannot directly see everything behind its foreground panel.'),
make('A depth image','focus',2,1,['intr'],'False color encodes optical-axis depth; no return is shown as a checkerboard.'),
make('Decode one pixel','focus',3,2,['intr'],'At (74,314) in A, the integer value 3970 decodes to 0.794 meters. Zero means missing.',[['D_A(74,314)=\\frac{3970}{5000}\\,\\mathrm{m}=0.794\\,\\mathrm{m}',98,759,43]]),
make('The same world point','views',0,1,['intr','seq'],'Two aligned camera frames. Both yellow rings are projections of the same world point Q.'),
make('Swap to depths','views',1,1,['intr'],'Both camera projections overlaid on measured depth. Camera A returns a nearer surface, B sees the point.'),
make('Move the coordinate frame','map',0,2,['intr'],'Top-down projection in A coordinates. Camera B is 0.265 m away and views the point past A’s foreground.',[['p_j=R_j^\\top(Q-t_j)',100,703,47]]),
make('Which pixel does a voxel ask?','map',1,2,['intr'],'The registered depth image supplies an integer pixel for the projected camera-coordinate point.',[['(u,v)=\\operatorname{round}\\!\\left(f_x\\,x_j/z_j+c_x,\\ f_y\\,y_j/z_j+c_y\\right)',106,705,39]]),
make('How far behind the first return?','ray',0,2,['cl','kf'],'Numerical comparison along A’s optical axis, positive toward the scene. Predict signed residual before seeing it.'),
make('The sign comes from subtraction','ray',1,2,['kf'],'Camera A’s signed axial residual is 0.794 minus 1.055304 metres, or minus 261.304 mm.',[['s_j=D_j(u,v)-z_j',109,240,56]]),
make('Free, local band, unknown','ray',2,3,['cl6','kf'],'A valid first return supports modelled free space in front. Near the surface, the negative band is a numerical approximation. Far behind remains unsupported.'),
make('Clip after deciding eligibility','point',0,2,['cl','kf'],'Both policy branches are computed for the same voxel and two real observations.',[['s_j< -\\mu\\quad\\Longrightarrow\\quad w_j=0',102,685,46]]),
make('Evidence counts are not signs','point',1,2,['cl','kf'],'A is skipped; B contributes a measured surface at s=0. The mean is zero with weight one, distinct from an empty estimate.',[['F(Q)=\\frac{\\sum_jw_j f_j}{\\sum_jw_j},\\qquad f_j=\\mathrm{clip}(s_j/\\mu,-1,1)',104,686,43]]),
make('What if every clipped return counts?','point',2,1,['cl','kf'],'If A is incorrectly admitted as −1 and B as 0, the average is −0.5 at the true B return.',[['(-1+0)/2=-0.5',104,693,56]]),
make('Trace two neighboring samples','jump',0,2,['tum','intr'],'At 1.0275 and 1.0300 m along the same B ray, B still returns 1.115 m. Projection into A moves one pixel. Predict whether either voxel gets a valid A vote.'),
make('One lookup jumps from missing to foreground','jump',1,2,['tum','intr','cl'],'At (61,315), there is no A data. At (62,315), A sees foreground at 0.802 m, about 169.5 mm in front of the second voxel.'),
make('Which policy makes a ghost crossing?','jump',2,2,['cl','kf'],'Clipping an ineligible A lookup to minus one cancels B’s positive one at 1.0300 m. Gating the A lookup keeps both samples positive. This zero is cancellation, not a newly observed wall.'),
make('The fused field along one real ray','trace',0,1,['cl','kf'],'The occlusion-gated baseline on positions along B’s selected ray. The horizontal coordinate is B’s optical-axis depth.'),
make('Where is the first positive-to-negative crossing?','trace',1,3,['cl','kf'],'The gate-respecting curve crosses at 1.115 m. The curve that clips and accepts hidden observations crosses at 1.030 m.'),
make('A controlled pose error','pose',0,2,['intr'],'The deliberately moved B pose changes both projected z and the pixel queried; no changes to the recorded depth map.'),
make('A good sign can come from a bad pose','pose',1,1,['intr'],'A known forward 60 mm pose perturbation moves the lookup, producing a positive 35 mm residual despite fixed world geometry.'),
make('One gate does not prove a surface','hold',0,2,['tum','intr'],'Frame C was held until after A/B treatment and beam choice. Predict the comparison without seeing the measurement.'),
make('Compare the held-out return','hold',1,2,['tum','intr'],'The C projection is 1.135 meters, but C measured 1.189, about 54 mm farther. C did not participate in the fit.'),
make('How often did they agree?','hold',2,3,['tum','intr'],'25 of 36 eligible points with valid C depth agree within 30 mm; two of the 38 projected samples lacked valid C depth.'),
make('What would count as clearance?','oblique',0,1,['cl','kf','vox'],'On an intentionally constructed central-ray slice, compare the yellow optical-axis residual to the true shortest path to the plane. Predict the direction of the shortest segment.'),
make('The surface sets the direction','oblique',1,2,['vox'],'The normal is at 60 degrees to the camera axis. A 100 mm axial distance is only 50 mm of normal clearance.',[['d_\\perp=100\\cos(60^\\circ)\\,\\mathrm{mm}=50\\,\\mathrm{mm}',103,739,43]]),
make('One surface, two map products','oblique',2,1,['vox'],'Voxblox integrates measured range data into a TSDF first, then propagates distances to give an ESDF. A bounded TSDF residual is not planning clearance.'),
make('A complete map can still have bad poses','handoff',0,2,['intr','vp'],'The recorded B depth image stays fixed while the pose changes the pixel queried. VarSplat’s following photometric comparison is about estimating the alignment, not defining a new sign for the voxel.'),
make('What is uncertain in a modern map?','var',0,2,['vs','vc'],'VarSplat learns appearance variance for its splats. This is a different object than a voxel’s signed geometric residual.'),
make('One color mean, two uncertainty sources','var',1,2,['vs'],'One-channel, two-splat mathematical example. Equal weights combine within-splat variance and between-splat variation.',[['V=\\underbrace{\\sum_iw_i\\sigma_i^2}_{\\text{within}}+\\underbrace{\\sum_iw_i(c_i-\\bar c)^2}_{\\text{between}}',88,700,40]]),
make('Same mean, different uncertainty','var',2,2,['vs'],'Both model mixtures have mean 0.50 and within variance 0.010, but different means between splats raise total variance to 0.100 in one.'),
make('What a high-variance pixel can change','weights',0,2,['vp'],'At τ=1, the variance ratio 0.010 to 0.100 produces a tenfold ratio of photometric weights; tracking freezes these weights.',[['\\frac{\\widetilde w(0.010)}{\\widetilde w(0.100)}=\\exp[-(\\log 0.010-\\log 0.100)/\\tau]=10\\quad(\\tau=1)',93,715,36]]),
make('Where the TSDF reappears','merge',0,2,['vp'],'VarSplat uses signed-distance fusion to merge keyframe submap geometry before initializing the global Gaussian map, alongside appearance confidence for pose.',
 []),
make('What the modern paper actually measured','result',0,3,['vt','vc'],'Published mean ATE RMSE across five TUM RGB-D sequences is 3.20 cm for VarSplat and 3.33 cm for LoopSplat; fr3 office is 3.36 vs 3.22. Not the local fixed-pose experiment.'),
make('A second voxel, a closer occluder','xfer',0,2,['tum','cl','kf'],'A second point sampled from the same real frames. A returns at 0.749 m; the point projects at 0.837 m. Predict if 65 mm versus 110 mm bands admit the return.'),
make('Test the truncation band','xfer',1,3,['cl','kf'],'The 65 mm band rejects the A return at the point; a 110 mm band admits it. Use the slider to see how the actual measured ray’s crossings change.'),
make('The width can change the answer','xfer',2,2,['cl','kf','intr'],'At 45 mm the gated curve has one crossing near 0.873 m; at 65 mm two; at 110 mm only the earlier one near 0.835 m. Independent C residual at B’s original point is about 10 mm.'),
make('What you can now decide','close',0,1,['cl','vs'],'A clamped distance is not evidence that a hidden voxel was measured. Check geometry, eligibility and an independent view.'),
make('References and credits','refs',0,0,['tum','intr','seq','cl','kf','vs','vt','vc'],'References and data credits.')
];
window.scienceSlides=S;
const imgs={}; for(const l of 'ABC')for(const b of ['rgb','depth']){const p=new Image();p.src='art/'+l+'-'+b+'.png';imgs[l+b]=p}
let page=0,oldPage=0, anim=0,stateStart=-1, muMM=m0, lastT=1, interruption=null;
const avg=(a,b,t)=>(1-t)*a+t*b, clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)), smooth=x=>x*x*(3-2*x), f=(x,n=3)=>x.toFixed(n), mm=(x,n=0)=>((Math.abs(x)<1e-10)?0:x*1000).toFixed(n), text=(s,x,y,sz=32,col=INK,a='left',weight=400)=>{cs.fillStyle=col;cs.font=weight+' '+sz+'px "Fira Sans",sans-serif';cs.textAlign=a;cs.textBaseline='alphabetic';cs.fillText(s,x,y)};
function path(p,col,w=2,dash=[]){cs.save();cs.setLineDash(dash);cs.beginPath();cs.moveTo(...p[0]);for(const e of p.slice(1))cs.lineTo(...e);cs.strokeStyle=col;cs.lineWidth=w;cs.lineJoin='round';cs.lineCap='round';cs.stroke();cs.restore()}
function dot(x,y,r,col){cs.beginPath();cs.arc(x,y,r,0,2*Math.PI);cs.fillStyle=col;cs.fill()}
function outline(x,y,r,col,w=3){cs.beginPath();cs.arc(x,y,r,0,2*Math.PI);cs.strokeStyle=col;cs.lineWidth=w;cs.stroke()}
function rect(x,y,w,h,c){cs.fillStyle=c;cs.fillRect(x,y,w,h)}
function ring(x,y,c=Y){outline(x,y,14,'#080a0a',9);outline(x,y,14,c,4)}
function pic(frame,x,y,w,h,{depth=0,i=0,marker=false,alpha=1}={}){
 cs.save();cs.globalAlpha*=alpha; rect(x,y,w,h,'#303b3c');
 if(imgs[frame+'rgb'].complete&&imgs[frame+'rgb'].naturalWidth){cs.drawImage(imgs[frame+'rgb'],x,y,w,h);}
 if(depth&&imgs[frame+'depth'].complete&&imgs[frame+'depth'].naturalWidth){cs.save();cs.globalAlpha*=depth;cs.drawImage(imgs[frame+'depth'],x,y,w,h);cs.restore()}
 if(marker){const p=C.project[frame][i];ring(x+(p[0]+.5)/640*w,y+(p[1]+.5)/480*h)}
 cs.restore()
}
function fade(a,fn){if(a<=0)return;cs.save();cs.globalAlpha*=clamp(a,0,1);fn();cs.restore()}
function arrow(p,q,c=TEAL,w=3){path([p,q],c,w);const a=Math.atan2(q[1]-p[1],q[0]-p[0]),l=12;path([[q[0]-l*Math.cos(a-.55),q[1]-l*Math.sin(a-.55)],q,[q[0]-l*Math.cos(a+.55),q[1]-l*Math.sin(a+.55)]],c,w)}
function pointCover(x,y,w,h,move,appear){
 const pp=C.title_points, kx=K[0],ky=K[1],cx=K[2],cy=K[3];
 const yaw=-.56*(1-move), pitch=.08*(1-move), co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const colors=['#436863','#52847a','#65a69a','#7fc8b6','#a4e3ce','#c8efdb','#f8df9c'];
 const buckets=colors.map(()=>[]);
 cs.save();cs.beginPath();cs.rect(x+2,y,w-4,h);cs.clip();
 // The neutral boxed background exists only while this is a code-rendered measured point view.
 rect(x,y,w,h,'#172022');
 for(const [u,v,raw,e] of pp){
  const z=raw/5000, X=(u-cx)*z/kx, Y0=(v-cy)*z/ky;
  const rX=co*X+si*(z-.84), dZ=co*(z-.84)-si*X;
  const rY=cp*Y0-sp*dZ,rZ=sp*Y0+cp*dZ+.84;
  if(rZ<.1)continue;
  const px=(kx*rX/rZ+cx+.5)*w/640+x, py=(ky*rY/rZ+cy+.5)*h/480+y;
  const j=e&&z<2.1?6:Math.round(5*clamp(1.1-(z-.48)*.55,0,1));
  const r=(e?2.65:1.75)*w/976;
  buckets[j].push([px-r,py-r,2*r,2*r]);
 }
 fade(1-appear,()=>{for(let j=0;j<colors.length;j++){
   cs.beginPath();for(const point of buckets[j])cs.rect(...point);cs.fillStyle=colors[j];cs.fill();
 }});
 fade(appear,()=>pic('A',x,y,w,h));
 cs.restore();
}
function mainFocus(p,q,t){
 const split=p===0||q===0;
 if(split){
   const travel=p===q?(p===0?0:1):(q===0?t:1-t);
   const move=smooth(clamp((travel-.27)/.73,0,1)), letter=1-smooth(clamp(travel/.26,0,1));
   const bx=avg(624,368,move),yy=avg(103,65,move),ww=avg(976,864,move);
   if(travel>=.99999)pic('A',bx,yy,ww,ww*.75);
   else pointCover(bx,yy,ww,ww*.75,smooth(clamp((travel-.17)/.67,0,1)),smooth(clamp((travel-.68)/.32,0,1)));
   fade(letter,()=>{text('Projective',88,408,93,INK,'left',600);text('TSDF Fusion',88,513,93,INK,'left',600)});
   return
 }
 const pos=Math.round(avg(q,p,t)), dep=avg(q>=2?1:0,p>=2?1:0,t);
 pic('A',368,65,864,648,{depth:dep,marker:pos>=3});
 if(pos===2){text('No return',106,636,33,DIM); for(let i=0;i<7;i++)rect(106+i*11,654,11,21,i%2?'#2b2b2b':'#565656');text('Optical-axis depth',552,790,35,INK);for(let i=0;i<100;i++){const m=i/99;rect(550+i*4.8,808,5,12,'rgb('+Math.round(211*(1-m)+18*m)+','+Math.round(242*(1-m)+102*m)+','+Math.round(207*(1-m)+96*m)+')')}text('0.55 m',550,855,27,DIM);text('2.85 m',1030,855,27,DIM,'right')}
 if(pos===3){text('0: missing',101,642,35,DIM)}
}
function views(p,q,t){const dep=avg(q?1:0,p?1:0,t);
 pic('A',80,167,696,522,{depth:dep,marker:true});pic('B',824,167,696,522,{depth:dep,marker:true});
 text('A',80,138,39,INK,'left',600);text('B',824,138,39,INK,'left',600)
 fade(dep,()=>{text('0.794 m',80,755,48,TEAL);text('1.115 m',824,755,48,TEAL)})
}
function worldMath(f,p){return p.map((_,i)=>f.camera_to_world_R[0][i]*(p[0]-f.camera_in_world_m[0])+f.camera_to_world_R[1][i]*(p[1]-f.camera_in_world_m[1])+f.camera_to_world_R[2][i]*(p[2]-f.camera_in_world_m[2]))}
function diagram(p,q,t){
 const mid=avg(q,p,t), a=C.frames[0], b=C.frames[1], [x,,z]=worldMath(a,C.world[0]), [xb,,zb]=worldMath(a,b.camera_in_world_m);
 const a0=[552,640], iz=495, map=(e,s)=>[a0[0]+e*iz,a0[1]-s*iz], Ap=map(x*(C.project.A[0][3]/z),C.project.A[0][3]), Q=map(x,z), B=map(xb,zb);
 path([[225,641],[224,95]],GRID,2);arrow([225,641],[225,91],DIM,2);text('z of A',155,94,29,DIM);
 path([a0,Ap],TEAL,7);path([Ap,Q],RED,3,[8,11]);path([B,Q],BLUE,4);
 dot(...a0,10,INK);dot(...B,10,BLUE);dot(...Ap,9,TEAL);ring(...Q,Y);
 text('A',a0[0]+18,a0[1]+17,34,INK);text('B',B[0]+21,B[1]-3,34,BLUE);
 text('Q',Q[0]+14,Q[1]-12,36,Y);text('A return',Ap[0]+25,Ap[1]+9,30,TEAL);
 fade(mid,()=>{pic('A',985,145,460,345,{depth:1,marker:true});text('(74, 314) in A',990,546,37,INK);text('0.794 m',990,596,43,TEAL)});
 fade(1-mid,()=>{text('Camera baseline',973,315,35,DIM);text(f(C.base,3)+' m',973,383,69,INK,'left',600)});
}
function ray(p,q,t){
 const mid=avg(q,p,t), z0=.49,z1=1.23, xD=x=>147+(x-z0)*1310/(z1-z0), dp=C.project.A[0];
 const s=xD(dp[3]), v=xD(dp[2]), mu=C.mu;
 if(mid<1.999){text('Where is Q relative to the return?',108,154,58,INK,'left',600)}
 const yy=518;
 fade((mid-1)*2,()=>{
  rect(xD(z0),yy-14,xD(dp[3]-mu)-xD(z0),28,'#183e39');
  rect(xD(dp[3]-mu),yy-14,xD(dp[3]+mu)-xD(dp[3]-mu),28,'#3c3930');
  rect(xD(dp[3]+mu),yy-14,xD(z1)-xD(dp[3]+mu),28,'#252c2e');
  path([[xD(dp[3]-mu),yy-42],[xD(dp[3]-mu),yy+38]],TEAL,2,[4,8]);
  path([[xD(dp[3]+mu),yy-42],[xD(dp[3]+mu),yy+38]],RED,2,[4,8]);
  text('Free-space evidence',xD(.575),402,31,TEAL,'center');
  text('Local band',s,402,31,Y,'center');
  text('Unobserved by A',xD(1.02),402,31,DIM,'center');
 });
 arrow([xD(z0),yy],[xD(z1),yy],GRID,3);
 path([[s,yy-49],[s,yy+38]],TEAL,4); dot(s,yy,11,TEAL);ring(v,yy);
 text('A return',s,yy-75,38,TEAL,'center');text('Q',v,yy-75,38,Y,'center');
 text('0.794 m',s,yy+100,38,TEAL,'center');text('1.055 m',v,yy+100,38,Y,'center');
 fade(Math.min(mid,2-mid)*1.5,()=>{text('−261 mm',771,740,65,RED,'center',600)});
 if(mid>1.75){text('Negative does not mean observed solid.',798,770,48,INK,'center',600)}
}
function val(s,d,mu,gate){if(!d||gate&&s < -mu)return null;return clamp(s/mu,-1,1)}
function aggregate(a,b){return a===null?b:b===null?a:(a+b)/2}
function total(i,mu,gate){return C.traces[i].map(([z,a,b])=>[z,aggregate(val(a[4],a[3],mu,gate),val(b[4],b[3],mu,gate))])}
function roots(v){const a=[];for(let i=0;i<v.length-1;i++){const [x,y]=v[i],[xx,yy]=v[i+1];if(y!==null&&yy!==null&&y>0&&yy<=0)a.push(x+(xx-x)*y/(y-yy))}return a}
function point(p,q,t){
 const mid=avg(q,p,t), a=C.project.A[0], b=C.project.B[0];
 text('At the same world point',97,151,56,INK,'left',600);
 const heads=['view','return','projected z','residual','used?'];
 const xs=[119,350,600,886,1189];
 heads.forEach((h,k)=>text(h,xs[k],283,32,DIM));path([[90,310],[1490,310]],GRID);
 const rows=[['A',f(a[3])+' m',f(a[2])+' m','−261 mm',mid>=.82?'skipped':''],['B',f(b[3])+' m',f(b[2])+' m','0 mm',mid>=.82?'one reading':'']];
 rows.forEach((r,k)=>r.forEach((v,j)=>text(v,xs[j],397+112*k,43,j===4?(k===0?RED:TEAL):INK,'left',j===0?600:400)));
 path([[90,452],[1490,452]],'#4a5152');path([[90,559],[1490,559]],GRID);
 if(mid>1.68){rect(1123,336,337,87,'#3c2827');text('wrongly kept as −1',1158,392,36,RED);}
}
function chart(arrs,index,{x=115,y=197,w=1350,h=464,labels=true,markRoots=false,large=true}={}){
 const src=C.traces[index], low=src[0][0],high=src[src.length-1][0];
 const X=v=>x+(v-low)/(high-low)*w,Y0=v=>y+(1-v)/2*h;
 const size=large?30:23;
 for(const yy of [-1,0,1]){path([[x,Y0(yy)],[x+w,Y0(yy)]],yy===0?DIM:GRID,2,yy===0?[4,4]:[]);if(labels)text(yy===-1?'−1':String(yy),x-15,Y0(yy)+10,size,DIM,'right')}
 for(let i=0;i<5;i++)if(labels){const d=avg(low,high,i/4);path([[X(d),y],[X(d),y+h]],GRID,1,[3,14]);text(f(d,2),X(d),y+h+50,size,DIM,i===0?'left':i===4?'right':'center')}
 for(const [arr,col,alpha] of arrs){fade(alpha,()=>{let p=[];for(const [z,s] of arr){if(s===null){if(p.length>1)path(p,col,5);p=[]}else p.push([X(z),Y0(s)])}if(p.length>1)path(p,col,5);if(markRoots){for(const d of roots(arr)){outline(X(d),Y0(0),10,col,4);path([[X(d),Y0(0)-33],[X(d),Y0(0)+37]],col,2)}}})}
 if(labels){text('Field value',x,y-34,size,DIM);text('B-axis depth (m)',x+w,y+h+93,size,DIM,'right')}
}
function trace(p,q,t){
 const mid=avg(q,p,t), A=total(0,.065,true), N=total(0,.065,false);
 chart([[A,TEAL,1],[N,RED,clamp((mid-.38)/.62,0,1)]],0,{markRoots:mid>.7});
 text('Occlusion gated',125,102,37,TEAL,'left',600);
 fade(clamp((mid-.38)/.62,0,1),()=>text('Clipped, but everyone votes',810,102,37,RED,'left',600));
 fade(mid,()=>{text(f(roots(A)[0])+' m',961,153,45,TEAL,'center',600);text(f(roots(N)[0])+' m',687,153,45,RED,'center',600);text('First zero crossing',251,152,30,DIM)});
}
function held(p,q,t){
 const mid=avg(q,p,t), cc=C.project.C[0], h=C.held;
 if(mid<1.5){
  pic('C',173,159,792,594,{depth:0,marker:true});
  text('C',174,135,40,INK,'left',600);text('Held out',246,137,34,DIM);
  text('Prediction in C',1012,352,37,DIM);
  text(f(cc[2])+' m',1012,418,66,Y,'left',600);
  fade(clamp(mid,0,1),()=>{text('Measured in C',1012,511,37,DIM);text(f(cc[3])+' m',1012,577,66,TEAL,'left',600);text('+'+mm(cc[4])+' mm',1012,689,52,RED,'left',600)});
 }else{
  text('Held-out disagreement',124,186,63,INK,'left',600);
  const cols=[];for(let i=0;i<h.eligible;i++){const x=125+(i%19)*70,y=290+Math.floor(i/19)*77;cols.push([x,y,i<h.within30mm?TEAL:i<h.valid?RED:DIM])}
  for(const [x,y,c] of cols)rect(x,y,53,53,c);
  text(h.within30mm+' of '+h.valid+' valid',126,510,71,INK,'left',600);
  text('within 30 mm',126,568,39,TEAL);text((h.eligible-h.valid)+' with no return',1066,567,35,DIM);
  text('Valid includes inconsistent depth.',126,705,42,INK);
 }
}
function pose(p,q,t){
 const m=avg(q,p,t);pic('B',101,137,811,608,{depth:1,marker:true});
 text('B-camera pose',976,226,46,INK,'left',600);text('Recorded depth',976,295,34,TEAL);
 text('Shift forward',976,421,37,DIM);text('60 mm',976,487,76,Y,'left',600);
 fade(m,()=>{text('New residual',976,626,37,DIM);text('+'+mm(C.shift.s[0])+' mm',976,697,68,RED,'left',600)});
}
function jump(p,q,t){
 const m=avg(q,p,t), share=clamp((m-.22)*1.33,0,1), answer=clamp((m-1.12)*1.27,0,1);
 const pair=[1.0275,1.03].map(z=>C.traces[0].find(r=>Math.abs(r[0]-z)<1e-7));
 const xpos=[595,1075];
 text('Follow the same ray in B',99,143,60,INK,'left',600);
 text('2.5 mm detail',1450,145,31,DIM,'right');
 path([[195,264],[1393,264]],GRID,3);arrow([1250,264],[1393,264],DIM,3);
 for(let i=0;i<2;i++){
  const [z,a,b]=pair[i],x=xpos[i];
  ring(x,264,i?PINK:Y);text(f(z,4)+' m',x,233,35,i?PINK:Y,'center');
  text('B: ('+b[0]+', '+b[1]+')',x,377,35,TEAL,'center');
  text('Return: '+f(b[3],3)+' m',x,421,38,TEAL,'center',600);
  fade(share,()=>{
   text('A: ('+a[0]+', '+a[1]+')',x,528,35,DIM,'center');
   text(a[3]?'Return: '+f(a[3],3)+' m':'No return',x,568,38,a[3]?PINK:DIM,'center',600);
   text('Projected depth: '+f(a[2],3)+' m',x,615,33,i?PINK:DIM,'center')
  });
 }
 fade(answer,()=>{
  path([[162,634],[1440,634]],GRID,2);
  text('Clip and average both valid returns',190,703,37,RED);
  text('1 → 0',xpos[1],703,53,RED,'center',600);
  text('Discard hidden returns',190,784,37,TEAL);
  text('1 → 1',xpos[1],784,53,TEAL,'center',600);
 });
}
function oblique(p,q,t){
 const m=avg(q,p,t), reveal=clamp((m-.21)*1.28,0,1), map=clamp((m-1.2)*1.36,0,1);
 if(map>.98){
  text('A surface is not a clearance map.',101,176,63,INK,'left',600);
  const c=[['Depth returns',TEAL],['Surface (TSDF)',Y],['Clearance (ESDF)',PINK]];
  for(let i=0;i<3;i++){
   const x=106+i*513,y=369,col=c[i][1];
   cs.strokeStyle=col;cs.lineWidth=3;cs.strokeRect(x,y,371,127);
   text(c[i][0],x+185,y+75,35,col,'center',600);
   if(i<2)arrow([x+390,y+62],[x+489,y+62],DIM,4);
  }
  text('Voxblox propagates Euclidean distances from the recovered surface.',101,705,38,INK);
  return;
 }
 fade(1-map,()=>{
  text('Where does the shortest ruler hit?',112,155,60,INK,'left',600);
  const P=[538,448],Q=[978,448],n=[.5,-Math.sqrt(3)/2],T=[Math.sqrt(3)/2,.5];
  const foot=[Q[0]-220*n[0],Q[1]-220*n[1]];
  arrow([142,448],[1350,448],DIM,3);text('Camera axis',1360,460,32,DIM);
  path([[P[0]-T[0]*253,P[1]-T[1]*253],[P[0]+T[0]*545,P[1]+T[1]*545]],TEAL,7);
  path([P,Q],Y,6);ring(...Q,Y);text('Q',Q[0]+36,Q[1]-24,43,Y);
  text('100 mm along the camera axis',723,547,35,Y,'center');
  fade(reveal,()=>{
   const sx=avg(P[0],foot[0],reveal),sy=avg(P[1],foot[1],reveal);
   path([Q,[sx,sy]],PINK,5);
   const edge=18,corner=[foot[0]+n[0]*edge,foot[1]+n[1]*edge];
   const turn=[corner[0]+T[0]*edge,corner[1]+T[1]*edge];
   fade(clamp((reveal-.7)/.3,0,1),()=>path([corner,turn,[foot[0]+T[0]*edge,foot[1]+T[1]*edge]],PINK,3));
   text('50 mm perpendicular',1087,642,35,PINK,'center');
   outline(foot[0],foot[1],8,TEAL,3)
  });
 });
}
function alignmentBridge(){
 pic('B',100,117,820,615,{depth:1,marker:true});
 const u=C.project.B[0],s=C.shift.s[0];
 text('Same depth frame',988,256,44,TEAL,'left',600);
 text('Aligned projection',988,386,35,DIM);
 text(mm(u[4])+' mm',988,450,58,TEAL,'left',600);
 text('Perturbed projection',988,548,35,DIM);
 text('+'+mm(s)+' mm',988,615,58,PINK,'left',600);
 text('Which pose should the map trust?',988,734,31,INK,'left');
}
function vari(p,q,t){
 const m=avg(q,p,t);
 if(m<.5){
  pic('A',102,144,763,572,{marker:true});text('VarSplat',965,336,82,INK,'left',600);
  text('Appearance variance',965,432,38,TEAL);text('Not a depth interval',965,500,38,PINK);return
 }
 text('Controlled one-pixel mixture',91,154,61,INK,'left',600);
 const y=389,x0=90,x1=1510, xx=x=>avg(x0,x1,x);
 path([[x0,y],[x1,y]],GRID,3);
 for(const v of [0,.2,.5,.8,1]){
  path([[xx(v),y-12],[xx(v),y+14]],v===.5?Y:DIM,3);
  text(f(v,1),xx(v),y+55,36,v===.5?Y:DIM,'center')
 }
 const spread=.3*clamp(m-1,0,1);
 dot(xx(.5-spread),y-18,13,TEAL);dot(xx(.5+spread),y+18,13,PINK);
 text('Mean: 0.50',xx(.5),y-97,43,Y,'center',600);
 text('Normalized appearance intensity',xx(1),y+110,29,DIM,'right');
 text('Equal weights; σ² = 0.010 each',91,y+163,40,INK);
 fade(m-1,()=>{text('Mixture: V = 0.100',850,y+157,43,TEAL,'left',600)});
}
function result(){
 text('VarSplat: reported TUM tracking',108,145,62,INK,'left',600);text('Absolute trajectory RMSE (cm)',111,222,36,DIM);
 const series=[['Five-sequence mean',3.33,3.20],['fr3 office',3.22,3.36]];
 for(let i=0;i<2;i++) {const y=347+238*i, [l,a,b]=series[i];text(l,109,y,40,INK,'left',600);
   rect(544,y-52,180*a,31,PINK);rect(544,y-14,180*b,31,TEAL);
   text(f(a,2),562+180*a,y-24,33,PINK,'left',600);text(f(b,2),562+180*b,y+12,33,TEAL,'left',600)
 }
 text('LoopSplat',110,760,34,PINK,'left',600);text('VarSplat',385,760,34,TEAL,'left',600)
}
function transfer(p,q,t){
 const m=avg(q,p,t), d=C.project.A[1];
 if(m<.55){pic('A',75,175,685,514,{depth:.75,marker:true,i:1});pic('B',840,175,685,514,{depth:.75,marker:true,i:1});
   text('A: 0.749 m return',75,142,39,TEAL);text('B: 0.873 m return',840,142,39,TEAL);
   text('Q′ projects to 0.837 m in A',75,752,41,Y,'left',600);
   text('Is A usable at 65 mm? At 110 mm?',840,752,40,INK,'left',600);
   return
 }
 if(m<1.55){
  const mu=muMM/1000, field=total(1,mu,true), rr=roots(field), use=val(d[4],d[3],mu,true)!==null;
  text('A residual: −88.2 mm',117,115,45,INK,'left',600);
  text(use?'A enters the mean':'A stays out of the mean',1470,115,45,use?RED:TEAL,'right',600);
  chart([[field,TEAL,1]],1,{x:127,y:205,w:1325,h:423,markRoots:true});
  text('Crossings',146,767,30,DIM);
  text(rr.map(x=>f(x)+' m').join('     ')||'None in range',363,767,42,Y,'left',600)
 }else{
  text('A wider band can erase a crossing.',102,157,58,INK,'left',600);
  for(const [j, mu] of [.045,.065,.11].entries()){
   text(mm(mu)+' mm',111,306+j*115,44,INK,'left',600);
   const x=474;const rr=roots(total(1,mu,true));
   rr.forEach((d,k)=>{const c=d<.86?RED:TEAL;dot(x+415*k-24,289+j*115,10,c);text(f(d)+' m',x+415*k,306+j*115,53,c)});
  }
  text('Independent C depth at Q′: +10 mm',111,727,40,DIM)
 }
}
function last(){pic('A',113,126,645,484,{depth:1,marker:true});pic('B',842,126,645,484,{depth:1,marker:true});text('A clamped value is not an observation.',798,741,55,INK,'center',600)}
function weightScene(){
 text('Which pixel should move the camera?',94,129,57,INK,'left',600);
 const q=[['V = 0.010',102,TEAL],['V = 0.100',744,PINK]];
 for(const [label,x,c] of q){text(label,x,286,53,c,'left',600);}
 text('Same color residual',614,368,37,DIM,'center');
 const floor=590;path([[102,floor],[1478,floor]],GRID,3);
 arrow([246,530],[453,530],TEAL,10);arrow([888,530],[908.7,530],PINK,8);
 text('Photometric weights',102,452,36,INK);
}
function mergeScene(){
 text('The TSDF returns when submaps merge.',95,140,55,INK,'left',600);
 const y=390, h=176, w=391, xx=[88,604,1121], data=[
 ['Local Gaussian','submaps',PINK],['TSDF fusion','global geometry',Y],['Global Gaussian','map',TEAL]];
 for(let i=0;i<3;i++){
  const x=xx[i], [a,b,col]=data[i];path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],col,3);
  text(a,x+w/2,y+73,39,col,'center',600);text(b,x+w/2,y+126,37,INK,'center');
  if(i<2)arrow([x+w+13,y+h/2],[xx[i+1]-16,y+h/2],DIM,4);
 }

}
function coverBridge(cur,prev,t){
 const tau=cur.key==='views'?t:1-t, u=smooth(tau);
 pic('A',avg(368,80,u),avg(65,167,u),avg(864,696,u),avg(648,522,u),{depth:1-u,marker:true});
 fade((tau-.42)*1.8,()=>{pic('B',824,167,696,522,{marker:true});text('A',80,138,39,INK,'left',600);text('B',824,138,39,INK,'left',600);});
}
const modes={weights:weightScene,merge:mergeScene,focus:mainFocus,views,map:diagram,ray,point,jump,trace,hold:held,pose,oblique,handoff:alignmentBridge,var:vari,result,xfer:transfer,close:last,refs:()=>{}};
function visual(cur,prev,t){
 rect(0,0,W,H,BG);
 if(cur.key===prev.key){modes[cur.key](cur.p,prev.p,t)}
 else if((cur.key==='views'&&cur.p===0&&prev.key==='focus'&&prev.p===3)||(prev.key==='views'&&prev.p===0&&cur.key==='focus'&&cur.p===3)){coverBridge(cur,prev,t)}
 else{
  if(t<.51)fade(1-2*t,()=>modes[prev.key](prev.p,prev.p,1));
  if(t>.49)fade(2*t-1,()=>modes[cur.key](cur.p,cur.p,1));
 }
 lastT=t;
}
function typeEq(index,accept){
 const items=S[index].eq||[];
 formulas.replaceChildren();if(!accept)return;
 for(const [s,x,y,sz] of items){
  const el=document.createElement('div');el.className='eq';el.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+sz+'px';
  try{window.katex.render(s,el,{throwOnError:false,output:'htmlAndMathml'});}catch(_){el.textContent=s}
  formulas.append(el);
 }
}
function render(ts){
 if(stateStart<0)stateStart=ts;
 const now=media.matches?1:clamp((ts-stateStart)/(S[page].key===S[oldPage].key?470:275),0,1);
 if(interruption&&now<1){
  cs.drawImage(interruption,0,0); fade(smooth(now),()=>{rect(0,0,W,H,BG);modes[S[page].key](S[page].p,S[page].p,1)});lastT=now;
 }else{interruption=null;visual(S[page],S[oldPage],smooth(now));}
 if(now<1){anim=requestAnimationFrame(render)}else{anim=0;typeEq(page,true)}
}
function resize(){
 const s=Math.min(innerWidth/1600,(innerHeight-58)/900);
 stage.style.setProperty('--zoom',String(Math.max(s,.10)));
}
function go(target,{updateHash=true,zero=false}={}){
 const n=clamp(Math.trunc(target),0,S.length-1);
 if(page===n&&!zero)return;
 if(anim){cancelAnimationFrame(anim);anim=0;const shot=document.createElement('canvas');shot.width=W;shot.height=H;shot.getContext('2d').drawImage(canvas,0,0);interruption=shot}else interruption=null;
 oldPage=lastT>.55?page:oldPage;page=n;
 refs.hidden=S[n].key!=='refs';canvas.hidden=!refs.hidden;
 bar.hidden=!(S[n].key==='xfer'&&S[n].p===1);
 typeEq(n,zero||media.matches);
 canvas.setAttribute('aria-label',S[n].desc);
 live.textContent=(n+1)+' of '+S.length+'. '+S[n].name;
 nav.update(n);stateStart=-1;
 if(zero||media.matches){oldPage=page;visual(S[n],S[n],1)}else anim=requestAnimationFrame(render);
 if(updateHash&&location.hash!=='#'+(n+1)){history.replaceState(null,'','#'+(n+1));}
 document.dispatchEvent(new CustomEvent('science-slide',{detail:{index:n,name:S[n].name}}))
}
const nav=ProjectionControls.mount({count:S.length,goTo:go,replayAtEnd:true});
window.scienceDeck={go:idx=>go(idx,{zero:true}),state:()=>({page,muMM,seconds:S.reduce((x,b)=>x+b.t*60,0)}),roots:(i,b,g)=>roots(total(i,b/1000,g)),next:()=>go(page+1),prev:()=>go(page-1)};
TalkSources.render(document.getElementById('links'),TalkSources.collect(S),{columns:2});
slider.addEventListener('input',()=>{
 muMM=Number(slider.value);slider.setAttribute('aria-valuetext',muMM+' millimeters');reading.value=muMM+' mm';reading.textContent=muMM+' mm';
 if(!anim)visual(S[page],S[page],1)
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,button,a,textarea,select')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();go(page+1);}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(page-1);}
 if(e.key==='Home'){e.preventDefault();go(0);}
 if(e.key==='End'){e.preventDefault();go(S.length-1);}
});
window.addEventListener('resize',resize);
window.addEventListener('hashchange',()=>go((Number(location.hash.slice(1))||1)-1,{updateHash:false,zero:true}));
media.addEventListener('change',()=>go(page,{zero:true}));
Promise.all([...Object.values(imgs).map(im=>im.decode()),document.fonts.ready]).catch(()=>{}).then(()=>{resize();go((Number(location.hash.slice(1))||1)-1,{zero:true})});
})();

