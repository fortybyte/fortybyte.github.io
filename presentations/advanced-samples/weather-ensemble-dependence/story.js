(() => {
 const mr=['NOAA NSSL Multi-Sensor QPE','https://vlab.noaa.gov/web/wdtd/-/multi-sensor-qpe'];
 const mrgr=['NOAA MRMS operational tables\n6-hour Pass 2: 209 / 6 / 39, mm','https://www.nssl.noaa.gov/projects/mrms/operational/tables.php'];
 const ge=['NOAA NCEP GEFS product roster\n0.25° pgrb2sp25: c00 and p01–p30','https://www.nco.ncep.noaa.gov/pmb/products/gens/'];
 const archive=['NOAA GEFS public data archive\n2024-02-04 and 2024-06-19 12 UTC','https://registry.opendata.aws/noaa-gefs/'];
 const obs=['NOAA MRMS public data archive\n2024-02-05 and 2024-06-20 12 UTC','https://registry.opendata.aws/noaa-mrms-pds/'];
 const cal=['NWS event report\nCalifornia atmospheric river, 3–5 February 2024','https://www.weather.gov/mtr/AtmosphericRiver-February_3-5_2024'];
 const tex=['NHC tropical cyclone report\nAlberto, 19–20 June 2024','https://www.nhc.noaa.gov/data/tcr/AL012024_Alberto.pdf#page=1'];
 const crps=['Gneiting & Raftery, JASA (2007)\n§4.2 and Eq. 21: CRPS','https://doi.org/10.1198/016214506000001437'];
 const vg=['Scheuerer & Hamill, Monthly Weather Review (2015)\n§3, Eq. 7: variogram score','https://repository.library.noaa.gov/view/noaa/22327'];
 const ecc=['Schefzik, Thorarinsdottir & Gneiting, Statistical Science (2013)\nEnsemble copula coupling, §3: reusing dependence ranks','https://arxiv.org/abs/1302.7149'],
 nxt=['S. Rasp et al., WeatherNext 3 (v2, December 2026)\n§4.6 and Fig. 7: pooled skill and artifacts','https://arxiv.org/html/2609.03582v2#S4.SS6'];
 const nxtdocs=['WeatherNext research and benchmarks','https://developers.google.com/weathernext/guides/research'];
 function b(id,title,sources=[],opts={}){return {id,title,sources,...opts}}
 window.WEATHER_STORY=[
 b('cover','Spatial Dependence in Weather Forecasts',[mr,mrgr,obs]),
 b('opening','Where does the rain band sit?',[mr,cal]),
 b('boxes','Two footprints',[mr,cal]),
 b('time','One six-hour window',[ge,archive,mrgr]),
 b('member','One member is one complete map',[ge,archive]),
 b('cell','Keep one tile fixed',[ge,archive]),
 b('shuffle','Reassign members separately at each tile',[ge,archive]),
 b('lists','Two lists at the same tile',[ge,archive]),
 b('sorted','Sort the values, not the labels',[ge,archive]),
 b('actual','Bring in the analysis',[mr,mrgr]),
 b('distance','First: distance to the analysis',[crps]),
 b('dispersion','Second: distance among members',[crps]),
 b('point','The point score cannot tell them apart',[crps,ge,mr]),
 b('common','One shared relabel changes neither score',[ge]),
 b('aggregate','Average each member before scoring',[ge,crps]),
 b('variance','The covariance enters after pooling',[crps,ge]),
 b('spread','Same pooled mean, narrower spread',[ge,archive]),
 b('pooled','Reveal the regional mean',[mr,crps]),
 b('block','Now move only the right footprint',[ge,archive]),
 b('paired','Match the two footprints by member',[ge,archive]),
 b('both','Rain above both cutoffs',[ge,archive]),
 b('events','Same tile scores, different joint events',[ge,archive]),
 b('extremes','The two marginals do not fix the overlap',[ge,archive]),
 b('brier','One event score favors the shuffle',[ge,mr,crps]),
 b('edge','Look at differences across adjacent tiles',[ge,archive,vg]),
 b('variogram','Predict the size of the contrast',[vg]),
 b('varioreveal','Compare contrasts to the analysis',[vg,mr]),
 b('ecc-hold','Keep ranks while the millimeters change',[ge,archive,ecc]),
 b('ecc-result','Recalibration is not independent shuffling',[ge,archive,ecc]),
 b('frontier1','WeatherNext 3 tests multiple pooling scales',[nxt,nxtdocs]),
 b('frontier2','The member fields can still have artifacts',[nxt]),
 b('transfermap','Two new footprints in south Texas',[ge,archive,tex]),
 b('transfermask','Before opening the analysis',[ge,archive]),
 b('transferdo','Which forecast verifies better?',[ge,archive]),
 b('transferresult','The pooled ranking reverses',[ge,archive,mr,crps]),
 b('transferevent','The joint-event estimate still changes',[ge,archive,mr]),
 b('compare','What stays true across both cases?',[ge,mr,crps,vg]),
 b('close','Score regional rain from complete member maps.',[ge,archive,mr,nxt]),
 b('credits','References and credits')];
})();
