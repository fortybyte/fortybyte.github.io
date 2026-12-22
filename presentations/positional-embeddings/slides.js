'use strict';
const ar=(id,p)=>'https://arxiv.org/pdf/'+id+'#page='+p;
const src={
 usa:['USA Artificial Intelligence Olympiad\nUSAAIO, official logo','https://www.usaaio.org/'],
 ioai:['International Olympiad in AI\nIOAI media kit, square logo','https://ioai-official.org/media-kit/'],
 task1:['2026 USAAIO Round 3, Ishihara\nPage 2, segmentation and classification','statement-digit.png'],
 task2:['2026 USAAIO Round 3, Ishihara\nPage 3, conditional generation','statement-generation.png'],
 digit:['USAAIO camp, Ishihara part 1\nSegmentation and recognition, input and mask','camp.html#digit'],
 generation:['USAAIO camp, Ishihara part 2\nConditional image and mask generation','camp.html#generation'],
 sample:['Ishihara diffusion U-Net\nOriginal notebook output for digit 5','five-generated.png'],
 pe:['Vaswani et al., Attention Is All You Need\nNeurIPS 2017, Google Brain, Google Research and University of Toronto, §3.5',ar('1706.03762',6)],
 code:['AIO PyTorch examples\nsinusoidal.py, runnable calculations for this lecture','sinusoidal.py'],
 conv:['Gehring et al., Convolutional Sequence to Sequence Learning\nICML 2017, Facebook AI Research, §3.1','https://proceedings.mlr.press/v70/gehring17a/gehring17a.pdf#page=2'],
 alibi:['Press et al., Train Short, Test Long\n2021 preprint, ICLR 2022, University of Washington, FAIR and Allen Institute for AI, §3',ar('2108.12409',5)],
 rope:['Su et al., RoFormer\n2021 preprint, Zhuiyi Technology, §3.2',ar('2104.09864',4)],
 journal:['Su et al., RoFormer\nNeurocomputing 568 (2024), article 127063','https://dblp.org/rec/journals/ijon/SuALPBL24.html'],
 unet:['Ronneberger et al., U-Net\nMICCAI 2015, University of Freiburg, Biomedical segmentation','https://lmb.informatik.uni-freiburg.de/people/ronneber/u-net/'],
 ddpm:['Ho et al., Denoising Diffusion Probabilistic Models\nNeurIPS 2020, UC Berkeley, Appendix B',ar('2006.11239',14)],
 flow:['Lipman et al., Flow Matching for Generative Modeling\n2022 preprint, ICLR 2023, Meta AI and Weizmann Institute of Science, §2','https://arxiv.org/pdf/2210.02747#page=2']
};
function scene(paint,name,n,keys,options={}){return {id:paint.name,name,n,paint,sources:keys.split(' ').filter(Boolean).map(k=>src[k]),...options}}
const slides=[
 scene(intro,'Quick Guide to Positional Encoding in USAAIO',6,'usa ioai',{time:{1:2700,2:3000,3:4200,4:1230,5:1420}}),
 scene(origins,'Three published position encodings',5,'pe rope journal alibi',{time:{1:1700,2:1500,3:1500,4:2600}}),
 scene(lineage,'U-Net, diffusion and flow matching',4,'unet ddpm flow',{time:{1:1300,2:4200,3:3600}}),
 scene(vision,'Ishihara digit and mask',4,'task1 digit unet',{time:{1:1520,2:1100,3:780}}),
 scene(diffusion,'Generate a digit and mask with a diffusion U-Net',3,'task2 generation sample unet ddpm',{time:{1:1520,2:1200}}),
 scene(strategy,'Simplicity and fast iteration',2,'',{time:{1:5400}}),
 scene(comparison,'Which PE would you try first?',1,'pe conv alibi rope journal'),
 scene(methods,'Where does position enter?',4,'conv alibi rope journal pe',{time:{1:1600,2:1900,3:1550}}),
 scene(bank,'Four frequencies in eight channels',4,'pe code',{time:{2:1750},dial:{at:3,min:0,max:12,end:6,x:283,y:765,w:1094,label:'Token position'}}),
 scene(waves,'From circles to waves',2,'pe code',{time:{1:1550}}),
 scene(relativeShift,'A fixed shift of sinusoidal PE is linear',5,'pe code',{time:{1:1700,2:1480,3:1820,4:2240}}),
 scene(distance,'Two clocks and the dot product',9,'pe code',{time:{1:4200,2:2000,3:1550,4:2100,5:2600,6:2400,7:2250}}),
 scene(implementation,'Building the PyTorch function',4,'pe code'),
 scene(sequence,'Batch-first sequences',4,'pe code',{time:{3:2300}}),
 scene(campTime,'The digit and the denoising step',3,'generation ddpm code',{time:{1:1600,2:1150}}),
 scene(timescale,'Rescaling continuous time',4,'flow code',{time:{1:1900,2:1500},dial:{at:3,min:1,max:1000,end:1000,x:290,y:754,w:1040,label:'Multiplier on continuous time'}}),
 scene(condition,'Time in a U-Net block',3,'ddpm flow code'),
 scene(challenge,'Why did the classifier fail?',4,'pe code',{time:{1:2300,2:1500}}),
 scene(reuse,'One function, three inputs',2,'pe generation ddpm flow code',{time:{1:3000}}),
 scene(limits,'Three failures and their fixes',2,'alibi flow code',{time:{1:3800}}),
 scene(finish,'Why I start with sinusoidal PE',2,'pe conv alibi rope journal code',{time:{1:2000}}),
 scene(closing,'Reading positions from the vectors',3,'pe code',{time:{1:2600,2:2600}})
];
