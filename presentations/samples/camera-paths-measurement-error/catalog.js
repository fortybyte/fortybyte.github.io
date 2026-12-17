'use strict';
const archiveRev='8c8ceec55c5c5094a6494208cfc5f54afe0bbc4d';
const repo='https://github.com/uzh-rpg/rpg_trajectory_evaluation/';
const studies='https://www.ifi.uzh.ch/dam/jcr%3A89d3db14-37b1-431d-94c3-8be9f37466d3/IROS18_Zhang.pdf';
const files=(run,key)=>repo+'tree/'+archiveRev+'/results/euroc_mono_stereo/laptop/vio_'+key+'/laptop_vio_'+key+'_MH_0'+run;
const refs={
 origin:['Burri et al., EuRoC datasets, ETH Zürich\nMachine hall instrumentation, reference positions and timing limits','https://projects.asl.ethz.ch/datasets/euroc-mav/'],
 rig:['UZH Robotics and Perception Group, MH_05\nMono and reference positions, half-second means for display',files(5,'mono')],
 math:['Zhang & Scaramuzza, IROS 2018, §III\nResolving translation and yaw with gravity fixed',studies+'#page=4'],
 score:['Zhang & Scaramuzza, IROS 2018, §IV\nAbsolute and relative position errors',studies+'#page=5'],
 rule:['UZH trajectory evaluation toolbox\nPose order, timestamp convention and alignment settings',repo+'blob/'+archiveRev+'/README.md#poses'],
 retrospective:['Zhang & Scaramuzza, IROS 2018, §VI.B\nWhich poses enter the fit? The published example uses MH_01.',studies+'#page=7'],
 radius:['Lee & Civera, ICCV Workshops 2025, §3\nThreshold curves in pose evaluation. Our counts are not TAS.','https://openaccess.thecvf.com/content/ICCV2025W/CALIPOSE/papers/Lee_Alignment_Scores_Robust_Metrics_for_Multiview_Pose_Accuracy_Evaluation_ICCVW_2025_paper.pdf#page=3'],
 stereo:['UZH Robotics and Perception Group, MH_05\nStereo estimates aligned to the shared reference',files(5,'stereo')],
 relative:['Sturm et al., IROS 2012, §VII.A\nRelative pose errors at fixed time horizons','https://www.cvg.cit.tum.de/_media/spezial/bib/sturm12iros.pdf#page=6'],
 next:['UZH Robotics and Perception Group, MH_03\nMono estimates and reference for the second recording',files(3,'mono')],
 nextStereo:['UZH Robotics and Perception Group, MH_03\nStereo estimates for the two-horizon comparison',files(3,'stereo')],
 terms:['ETH Research Collection, EuRoC\nNoncommercial use. Original poses and images not included.','https://www.research-collection.ethz.ch/entities/researchdata/bcaf173e-5dac-484b-bc37-faf97a594f1f'],
 local:['Computation record and rounding\nReanalysis, definitions and source checksums','computations.html'],
 mathCredit:['KaTeX 0.16.22\nLocal typesetting and embedded mathematical fonts','katex/LICENSE'],
 typeCredit:['Fira Sans\nBundled typeface and license','fonts/OFL.txt']
};
const slides=Array.from({length:53},(_,i)=>{
 const n=i+1;
 const cite=n<3?['origin','rig']:n<=5?['rig','math']:n<12?['rig','rule','score']:n<=21?['rig','retrospective','score']:n<=24?['rig','radius']:n<=29?['rig','stereo','retrospective']:n<=32?['score','relative']:n<=38?['rig','stereo','relative']:n<=50?['rig','next','math']:n<=52?['next','nextStereo','relative']:['rig','retrospective','terms','local','mathCredit','typeCredit'];
 return {sources:cite.map(k=>refs[k])}
});
const biblio=TalkSources.collect(slides);
for(let at=0;at<biblio.length;at+=4)slides.push({sources:[],start:at});
const activities={
 3:['Can a shift alone align these copies?','Yes','No','Unsure'],
 5:{name:'Extra yaw of the model copy',min:-90,max:90,step:1,value:0,unit:'°'},
 14:['Can later RMSE rise under an all-record fit?','Yes','No','It depends'],
 22:['Is a winner forced at 10 centimetres?','A','B','Neither forced'],
 24:{name:'Accepted radius',min:0,max:65,step:1,value:14,unit:' cm'},
 27:['Which later errors must improve?','Both','Mono only','Stereo only','Neither'],
 29:{name:'Calibration ends at',min:10,max:20,step:0.5,value:20,unit:' s'},
 31:{name:'Rotation of the coordinate sheet',min:-180,max:180,step:1,value:60,unit:'°'},
 34:['Which is lower at ten seconds?','Mono','Stereo','Unsure'],
 36:{name:'Time between paired poses',min:1,max:10,step:1,value:9,unit:' s'},
 40:['Which start is less informative about yaw?','05','03','Unsure'],
 42:['Whose first ten seconds are less sensitive?','05','03','Unsure'],
 44:{name:'Additional yaw about each centre',min:0,max:180,step:1,value:90,unit:'°'},
 46:['Which fitted yaw shifts more?','05','03','Unsure'],
 50:{name:'Last calibration time',min:10,max:20,step:0.5,value:16.5,unit:' s'},
 51:['Will the order reverse on this record?','Yes','No','Unsure']
};
