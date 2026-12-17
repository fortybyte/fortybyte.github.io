const F1='https://papers.neurips.cc/paper_files/paper/2022/file/67d57c32e20fd0a7a302cb81d36e40d5-Paper-Conference.pdf';
const F2='https://proceedings.iclr.cc/paper_files/paper/2024/file/98ed250b203d1ac6b24bbcf263e3d4a7-Paper-Conference.pdf';
const F3='https://proceedings.nips.cc/paper_files/paper/2024/file/7ede97c3e082c6df10a8d6103a2eebd2-Paper-Conference.pdf';
const F4='https://proceedings.mlsys.org/paper_files/paper/2026/file/ae8b0b5838ba510daff1198474e7b984-Paper-Conference.pdf';
const TR='https://github.com/triton-lang/triton/blob/v3.4.0/python/tutorials/06-fused-attention.py';
const BERT='https://huggingface.co/google/bert_uncased_L-2_H-128_A-2/tree/30b0a37';
const C={
 soft:['Milakov & Gimelshein, Online Softmax\n§§2–3.1: safe exponential, running normalization, parallel merge','https://arxiv.org/pdf/1805.02867#page=2'],
 dec:['Dao et al., Flash-Decoding\nParallel K/V splits and log-sum-exp merge; implementation and benchmark','https://princeton-nlp.github.io/flash-decoding/#component-level-micro-benchmarks'],
 dec2:['Dao et al., Stanford CRFM\nWhy one query and many keys changes where the parallelism lives','https://crfm.stanford.edu/2023/10/12/flashdecoding.html'],
 b:['Google’s pretrained Tiny BERT checkpoint\nRevision 30b0a37; Apache 2.0',BERT],
 p:['Dao et al., FlashAttention\nNeurIPS 2022, Fig. 2 (left and middle)',F1+'#page=6'],
 m:['Dao et al., FlashAttention\nNeurIPS 2022, Algorithm 1 and Theorems 1–2',F1+'#page=5'],
 l:['Dao, FlashAttention-2\nICLR 2024, §3.1 and Algorithm 1',F2+'#page=5'],
 k:['Triton fused-attention tutorial v3.4.0\nForward tile update, lines 60–89',TR+'#L60-L89'],
 k2:['Triton fused-attention tutorial v3.4.0\nSoftmax scale and epilogue, lines 176–213',TR+'#L176-L213'],
 k3:['Triton fused-attention tutorial v3.4.0\nBackward recomputation, lines 309–325',TR+'#L309-L325'],
 mk:['Dao-AILab FlashAttention documentation\nRectangular causal mask and empty rows','#dummy'],
 f3:['Shah et al., FlashAttention-3\nNeurIPS 2024, §4.3 and Table 3',F3+'#page=10'],
 f4:['Zadouri et al., FlashAttention-4\nMLSys 2026, Table 1 and §3.1.4',F4+'#page=4'],
 f4p:['Zadouri et al., FlashAttention-4\nMLSys 2026, Appendix B, Table 6',F4+'#page=14']
};
C.f4q=['Zadouri et al., FlashAttention-4\nMLSys 2026, §3.1.4, conditional rescale',F4+'#page=6'];
C.f4r=['Zadouri et al., FlashAttention-4\nMLSys 2026, Appendix B, Table 12',F4+'#page=15'];
C.mk[1]='https://github.com/Dao-AILab/flash-attention#21-change-behavior-of-causal-flag';
globalThis.FlashSections=[
 ['One attention row','bert',4,3,C.b],
 ['Scores, values and votes','vote',5,4,C.b,C.soft],
 ['Two blocks, one answer','local',5,6,C.m,C.l],
 ['The rebase','rebase',5,6,C.soft,C.m,C.l],
 ['The invariant','proof',5,6,C.m,C.l],
 ['Replay on a checkpoint','lab',3,5,C.b,C.l],
 ['FLOPs, traffic, time','measure',4,3,C.p],
 ['Triton’s update','kernel',4,4,C.k,C.k2],
 ['Where the bytes go','io',5,5,C.m,C.p],
 ['Merge a single query across K/V shards','decode',4,4,C.b,C.dec,C.dec2],
 ['Reconstruct probabilities backward','back',3,3,C.m,C.k3,C.b],
 ['A row with no valid keys','mask',4,4,C.mk,C.l],
 ['Exactness and rounding','fp',4,4,C.f3,C.k],
 ['FlashAttention-4: delay the rebase','latest',5,5,C.f4,C.f4q,C.f4p,C.f4r],
 ['A new row, in shards','transfer',3,3,C.l,C.f4],
 ['References and credits','refs',1,0]
].map(([name,draw,count,mins,...sources])=>({name,draw,count,mins,sources}));

