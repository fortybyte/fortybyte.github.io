window.CellRefs={
 data:['Chen, Emadi and Kollmeyer (McMaster University, 2026)\nBorealis, Test #6 archived voltage and current readouts','https://doi.org/10.5683/SP3/RPCWBY'],
 identification:['Grandjean, McGordon and Jennings (2017), Energies 10, 90\nFig. 2 and §6: exchangeable RC branches; §6 separates structural and numerical identifiability','https://www.mdpi.com/1996-1073/10/1/90'],
 circuit:['Tian, Wang, Chen and Fang (2017), On Parameter Identification of an Equivalent Circuit Model for Lithium-Ion Batteries\nEqs. 5–6 and 10: exponential step responses and sensitivity','https://merl.com/publications/docs/TR2017-123.pdf#page=5'],
 license:['Creative Commons Attribution 4.0 International','https://creativecommons.org/licenses/by/4.0/'],
 tau:['Yadav et al. (2026), Impact of Temporal Observability…\n§3.1, Table 6; §3.2, Table 8','https://onlinelibrary.wiley.com/doi/10.1155/etep/7807141'],
 dnn:['Wang and Zhao (2026), Differentiable physics information neural network…\nJournal of Energy Storage 155, article 121685 (abstract)','https://doi.org/10.1016/j.est.2026.121685']
};
window.CellSourcesFor=beat=>beat===33?[CellRefs.license]:beat===28||beat===29?[CellRefs.tau,CellRefs.dnn]:['twoModes','twoModesAnswer','tauOnly','tauOnlyAnswer'].includes(beat)?[CellRefs.identification,CellRefs.circuit]:
  ['timeConstant','timeConstantAnswer',10,15,16].includes(beat)?[CellRefs.data,CellRefs.circuit]:[CellRefs.data];
