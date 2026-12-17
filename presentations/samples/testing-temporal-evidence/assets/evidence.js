'use strict';
window.evidence=(()=>{
 const ref={
   bird:['Karthik Easvur: Pigeon take off','Frames 46–77. Cropped and muted; played in both orders.','https://commons.wikimedia.org/wiki/File:Pigeon_take_off.webm'],
   bLicense:['CC BY-SA 3.0','The pigeon crops and their adaptations retain this license.','https://creativecommons.org/licenses/by-sa/3.0/'],
   methods:['Data credits and methods','Attribution, changes and calculation scope.','data-credits.html'],
   cs:['Stanford CS231n, Lecture 10','Slide 88. The temporal localization task.','https://cs231n.stanford.edu/slides/2024/lecture_10.pdf#page=88'],
   pd:['Pătrăucean et al.: Perception Test','NeurIPS 2023. Action localization and its official evaluation.','https://proceedings.neurips.cc/paper_files/paper/2023/hash/8540fba4abdc7f9f7a7b1cc6cd60e409-Abstract.html'],
   pt:['DeepMind Technologies: Perception Test','Validation action spans. No participant media.','https://github.com/google-deepmind/perception_test#download-the-data-and-annotations'],
   pLicense:['CC BY 4.0','© 2022 DeepMind Technologies Limited. Timestamps regrouped by source video.','https://creativecommons.org/licenses/by/4.0/'],
   prereg:['Timing example','Fixed rule and held-back scope.','data-credits.html#timing'],
   py:['Timing results','Scope of the threshold and averaging comparisons.','data-credits.html#timing-results'],
   y:['Yu et al.: Grounded video reasoning','TGVMME §4.2 and Appendix F, Tables 13 and 14.','https://arxiv.org/html/2612.04859v1'],
   yvenue:['Yu et al., NeurIPS 2026','UCLA record for the video-reasoning paper.','https://web.cs.ucla.edu/~kwchang/bibliography/yu2026videoreasoning/'],
   u:['Shvetsova et al.: Object bias','CVPR 2025. UTD construction and Tables 4 and 5.','https://openaccess.thecvf.com/content/CVPR2025/papers/Shvetsova_Unbiasing_through_Textual_Descriptions_Mitigating_Representation_Bias_in_Video_Benchmarks_CVPR_2025_paper.pdf'],
   v:['Varma et al.: TRoVe','NeurIPS 2025. Static features and classification errors.','https://proceedings.neurips.cc/paper_files/paper/2025/hash/0e5350bd0b367b340d706e475d2cffa7-Abstract-Conference.html'],
   val:['TRoVe: equations and subsets','§3.2 and §5.2. Figure 4 and Tables 2 and 6.','https://arxiv.org/html/2512.01048v1'],
   bob:['MikeRun: Blocked pendulum','Frames 180–211. Scaled, sampled and reordered.','https://commons.wikimedia.org/wiki/File:Blocked-pendulum-slow-motion.webm'],
   b0:['CC BY-SA 4.0','The pendulum images and their adaptations retain this license.','https://creativecommons.org/licenses/by-sa/4.0/'],
   results:['Frame measurement','Public media and scope of the image comparisons.','data-credits.html#frame-metrics'],
   balls:['Riccardo Ottanta: Pendolo di Newton','Frames 12–24. Cropped and muted. Audio levels plotted separately.','https://commons.wikimedia.org/wiki/File:Pendolo_di_Newton_a_3_sferette_rallentato.webm'],
   license:['CC0 1.0','Public domain dedication for the three-ball recording.','https://creativecommons.org/publicdomain/zero/1.0/'],
   clocks:['Matroska: specification notes','Block timestamps, track timescales and codec delay.','https://www.matroska.org/technical/notes.html'],
   ap:['Audio check','Public source and scope of the exploratory alignment test.','data-credits.html#audio']
 };
 const label=key=>[ref[key][0]+'\n'+ref[key][1],ref[key][2]];
 const descriptions=[
   'A pigeon spreads its wings over a wooden bar. Testing temporal evidence in video.',
   'An enlarged, unindexed still of the bird’s claws and the top edge of the perch.',
   'Two silent orders of the same crop. Watch the gap between the claws and the top of the perch.',
   'The same image in two strips. One marker moves left when the other moves right.',
   'The first frames of the two trimmed orders. One has raised wings, the other lowered wings.',
   'A magnified view of the feet and an unlabeled time strip.',
   'An eight-cell visual bracket and a prediction covering thirty-two cells.',
   'A prediction can share time with the bracket despite spanning everything.',
   'Temporal intersection over union divides the common duration by the combined duration.',
   'Adjust the padding on both sides of an eight-frame bracket.',
   'Six actual action spans from one Perception Test video on a normalized time axis.',
   'Calibration and held-back groups split by video ID. Each action annotation is a trial.',
   'Translate one fixed-width interval and count calibration matches.',
   'A triangular search over 210 start and end windows, shading the count of calibration spans with temporal IoU of at least one half.',
   'Compare a fixed window selected in calibration with the entire clip. Which wins on any positive overlap?',
   'Compare whole and fixed windows on positive temporal overlap.',
   'The same predictions and denominator use temporal IoU of at least one half. Bar scale: 0–8 percent.',
   'Regrade the held-back annotations at each displayed threshold.',
   'Compare weighting annotations equally with weighting source videos equally.',
   'Paired clip-resampling intervals for the difference between fixed and whole.',
   'Published answer accuracy for the two modes of Qwen3-VL-8B at one frame per second.',
   'Correct answers that also overlap a reference interval on the same questions.',
   'Correct answers whose time intervals achieve temporal IoU of at least one half.',
   'Reported uncertainty in the difference when enabling thinking, with two frame budgets.',
   'The same object vocabulary in both presentations of the pigeon.',
   'The UCF101 portion retained by an ensemble of object-list probes.',
   'Published UCF101 accuracy of two frozen encoders on different evaluation pools.',
   'For a fixed class, compare accuracy without and with a clustered feature.',
   'Repeat an image and measure confidence in the particular earlier error.',
   'Published VideoCLIP-XL top-five results in two nested Kinetics-400 subsets.',
   'A yellow bob swings past the center of a chalkboard.',
   'Locate the bob center relative to two fixed lines on the board.',
   'Six consecutive measurement cells at thirty displayed frames per second.',
   'Move the sampling clock at one exposure per six source frames.',
   'Move the sampling clock at one exposure per four source frames.',
   'How much phase remains for a second point inside a fixed interval?',
   'Compare the chances of one hit and of two hits under a uniformly shifted clock.',
   'A rule using only the first location competes with a signed difference.',
   'Another pair of positions, 168.67 and 173.97, each shown first and second.',
   'Both possible orders of every pair in the measured six-frame interval.',
   'Compare individual accuracy with a requirement to answer both orders correctly.',
   'Two views of a three-ball cradle, presented left to right in playback order.',
   'The observations are source frames 14 and 21. Choose one more frame to request.',
   'A silent replay lets you inspect thirteen nearby display cells.',
   'The observations are source frames 14 and 21. A held-back visual annotation, made using the full recording, covers 17 and 18. Prediction A covers 14 to 21 inclusive and B covers 16 to 19 inclusive.',
   'Compare union scores and check membership of the input frames separately.',
   'Compare peak amplitude over the same sequence of displayed frame intervals.',
   'The strongest sampled audio amplitude and the visible side change mark different cells.',
   'Design a test of the original footage that rejects a one-frame rule.',
   'A common image branches to a perched view and a higher view. Reverse both comparisons with the switch.'
 ];
 function keys(n){
   if(n<=5)return ['bird','bLicense','methods'];
   if(n<=10)return ['bird','cs','methods'];
   if(n<=20)return ['pd','pt','pLicense','prereg','py'];
   if(n<=24)return ['y','yvenue'];
   if(n===25)return ['bird','u'];
   if(n<=27)return ['u'];
   if(n<=30)return n===29?['v','val','bird']:['v','val'];
   if(n<=41)return ['bob','b0','methods','results'];
   if(n<=46)return ['balls','license','methods'];
   if(n<=48)return ['balls','clocks','ap','results'];
   return ['bird','methods'];
 }
 const beats=descriptions.map((desc,i)=>({desc,sources:keys(i+1).map(label)}));
 const sources=TalkSources.collect(beats);
 // Distribute entries across columns without a very short final page.
 const pageCount=Math.ceil(sources.length/6);
 const pageLength=Math.ceil(sources.length/pageCount);
 for(let i=0;i<sources.length;i+=pageLength)
  beats.push({desc:'References and credits, page '+(1+i/pageLength),sources:sources.slice(i,i+pageLength),first:i+1});
 return {beats,sources,pageCount};
})();
