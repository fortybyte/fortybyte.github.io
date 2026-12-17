window.SPISources = {
 archive:["Zapata-Valencia and Tobón-Maya (2026), measured Hadamard microscopy\nUSAF 1951 acquisitions and authors’ reconstruction notebook","https://doi.org/10.5281/zenodo.18412991"],
 hardware:["Zhang et al., dual-band single-pixel telescope, Optics Express (2020)\nFig. 1: DMD and detector layout; Eq. 1 and §3: inverse and complementary reads","https://eprints.gla.ac.uk/216264/1/216264.pdf#page=3"],
 order:["López-García et al., efficient ordering of the Hadamard basis, Optics Express (2022)\n§2–§3: generalized two-dimensional masks and zigzag ordering; distinct from our calibration rule","https://doi.org/10.1364/OE.451656"],
 license:["CC BY-SA 4.0\nOriginal measurements and modified images and metrics","https://creativecommons.org/licenses/by-sa/4.0/"],
 optics:["Tobón-Maya et al. (2025), Hadamard microscopy and adaptive optics\nNature Communications 16, 10933; optical correction without image reconstruction","https://www.nature.com/articles/s41467-025-65940-4"],
 optica:["Tobón-Maya et al. (2026), statistical compressive microscopy\nAdvanced Imaging A00002; Figs. 3 and 7","https://ir.cwi.nl/pub/35936/35936.pdf"],
 separable:["Su et al. (2025), separable Hadamard imaging\nOptics Letters 50, 7468–7471; embedded separable mask generation","https://doi.org/10.1364/OL.576371"],
};
window.SPIRefsFor = beat => {
 const names=beat===31?Object.keys(SPISources):beat===28?['archive','optics','optica','separable']:beat<=1?['archive','license']:
  [2,3,4,'offset','offsetAnswer',5,'coordinate','coordinateAnswer',6,'synthesis','synthesisAnswer',7,8,9,'physicalCost','physicalCostAnswer'].includes(beat)?['archive','hardware']:
  [10,11,12,13,14,25,26,27,29,30].includes(beat)?['archive','order']:['archive'];
 return names.map(n=>SPISources[n]);
};
