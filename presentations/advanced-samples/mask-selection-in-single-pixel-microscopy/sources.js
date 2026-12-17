window.SPISources = {
 archive:["Zapata-Valencia and Tobón-Maya (2026), measured Hadamard microscopy\nUSAF 1951 acquisitions and authors’ reconstruction notebook","https://doi.org/10.5281/zenodo.18412991"],
 license:["CC BY-SA 4.0\nOriginal measurements and modified images and metrics","https://creativecommons.org/licenses/by-sa/4.0/"],
 optics:["Tobón-Maya et al. (2025), Hadamard microscopy and adaptive optics\nNature Communications 16, 10933; optical correction without image reconstruction","https://www.nature.com/articles/s41467-025-65940-4"],
 optica:["Tobón-Maya et al. (2026), statistical compressive microscopy\nAdvanced Imaging A00002; Figs. 3 and 7","https://ir.cwi.nl/pub/35936/35936.pdf"],
 separable:["Su et al. (2025), separable Hadamard imaging\nOptics Letters 50, 7468–7471; embedded separable mask generation","https://doi.org/10.1364/OL.576371"],
};
window.SPIRefs=Array.from({length:32},(_,k)=>k===31?["archive","license","optics","optica","separable"]:k===28?["archive","optics","optica","separable"]:k<=1?["archive","license"]:["archive"]);
