'use strict';
const BOOK={
 D:['Dai, Chang et al. (2026), FAIR Universe','Public training simulation dataset, CC BY 4.0','https://doi.org/10.5281/zenodo.20056065'],
 F:['FAIR Universe, WIDE12H training maps','Phase 2 data guide, convergence and mask','https://github.com/FAIR-Universe/Cosmology_Challenge/blob/5ed6c02b86303704bff06d2b5b30940588548f7e/pages/Phase2/data.md'],
 U:['Dai et al., weak-lensing challenge report','§2: parameter grid, S₈ and realization counts','https://arxiv.org/pdf/2611.10228#page=2'],
 B:['Dai et al., power-spectrum baseline','Appendix B.1: Fourier bins, Eqs. (6)–(10)','https://arxiv.org/pdf/2611.10228#page=18'],
 S:['FAIR Universe, start kit','Noisy spectra, band edges and covariance normalization','https://github.com/FAIR-Universe/Cosmology_Challenge/blob/5ed6c02b86303704bff06d2b5b30940588548f7e/Phase_2_Startingkit_WL_PSAnalysis.ipynb'],
 O:['Organizer summaries and labels','meanlogPS, covlogPS and label_newrealization at 5ed6c02','https://github.com/FAIR-Universe/Cosmology_Challenge/tree/5ed6c02b86303704bff06d2b5b30940588548f7e/model_submission_baseline/submission_WL_PSAnalysis'],
 L:['Methods and reproduction','Processing, full precision comparisons and source checksums','methods.html'],
 R:['Stanford STATS 202, ridge regression','Lecture 14: penalized slopes and unpenalized intercept','https://web.stanford.edu/~lmackey/stats202/content/lec14-condensed.pdf#page=9'],
 T:['Angelopoulos & Bates, conformal prediction','Theorem 1: uniform rank under exchangeability','https://arxiv.org/pdf/2107.07511#page=50'],
 H:['Angelopoulos & Bates, coverage variability','Appendix: beta-binomial counts and validation experiments','https://arxiv.org/pdf/2107.07511#page=49'],
 A:['Falkiewicz et al., NeurIPS 2023','§2, Eq. (6): expected coverage in posterior inference','https://proceedings.neurips.cc/paper_files/paper/2023/file/03a9a9c1e15850439653bb971a4ad4b3-Paper-Conference.pdf#page=4'],
 P:['Lemos et al., ICML 2023','TARP: testing posterior estimators with reference points','https://proceedings.mlr.press/v202/lemos23a.html'],
 C:['Creative Commons license','Attribution 4.0 International for the named simulation dataset','https://creativecommons.org/licenses/by/4.0/']
};
const SOURCESEQS=['','DFUL','BDFL','SOFL','ORL','SOL','TOL','HTL','APLC'];
const readings=DATA.groups.map(g=>({sources:Array.from(SOURCESEQS[g],k=>[BOOK[k][0]+'\n'+BOOK[k][1],BOOK[k][2]])}));
const bibliography=TalkSources.collect(readings);
const creditsText=[
 'Derived from simulated convergence fields by Dai, Chang and collaborators. The display uses strip RMS and masked pseudo-power, not images of an observed sky.',
 'The regression, widths and group split are a separate teaching analysis of the organizers’ training summaries, not official challenge scores.',
 'All diagrams are drawn from measurements or explicit models. Fira Sans and KaTeX are bundled with their licenses.'
];
for(let k=0;k<3;k++)readings.push({sources:[]});
const refChunks=[bibliography.slice(0,4),bibliography.slice(4,9),bibliography.slice(9)];

