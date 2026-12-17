'use strict';
const sources={
 releaseA:['GWOSC, GW150914 strain\n4,096 Hz corrected V2, 32 seconds','https://gwosc.org/events/GW150914/'],
 releaseB:['GWOSC, GW151226 strain\n4,096 Hz V2, 32 seconds','https://gwosc.org/s/events/GW151226/GW151226.html'],
 method:['Calculation and data table\nBand definitions, scores, exact sample grid','method.html'],
 tutorial:['GWOSC, signal processing tutorial\nGW150914 data, whitening and detector alignment','https://gwosc.org/s/events/GW150914/GW150914_tutorial.html'],
 first:['LIGO–Virgo, Phys. Rev. Lett. 116, 061102\nFigure 1 and Sec. II, GW150914','https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.116.061102'],
 second:['LIGO–Virgo, Phys. Rev. Lett. 116, 241103\nSec. II, GW151226 time inference','https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.116.241103'],
 notes:['GWOSC, event portal usage notes\nData versions and release formats','https://gwosc.org/eventportaldocs/'],
 license:['GWOSC acknowledgments\nData attribution and use','https://gwosc.org/acknowledgement/']
};
const slides=Array.from({length:50},(_,i)=>{
 const n=i+1,keys=[];
 if(n<=29){keys.push('releaseA');if(n>=3)keys.push('method');if(n>=4)keys.push('tutorial');if(n===15)keys.push('first')}
 else if(n<=47){keys.push('releaseB','method');if(n>=36)keys.push('releaseA');if(n>=42)keys.push('first','second')}
 if(n===48)keys.push('releaseA','notes','license');
 return {sources:keys.map(k=>sources[k])};
});

