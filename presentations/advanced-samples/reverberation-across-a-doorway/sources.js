window.RIRSources=[
 ["McKenzie, Schlecht & Pulkki, Room Transition Dataset v1.2\nOriginal WAVs, location plans, CC BY 4.0","https://doi.org/10.5281/zenodo.4636068"],
 ["McKenzie, Schlecht & Pulkki, ICASSP 2021\nFig. 1; §§ 2.1–2.2: geometry, measurement and deconvolution","https://acris.aalto.fi/ws/portalfiles/portal/74623082/Acoustic_Analysis_and_Dataset_of_Transitions_between_Coupled_Rooms.pdf#page=2"],
 ["Schroeder, JASA 1965\nBackward integration of squared impulse response","https://doi.org/10.1121/1.1909343"],
 ["Götz, Schlecht & Pulkki, TASLP 2023\nCommon slopes; change the amplitudes by position","https://doi.org/10.1109/TASLP.2023.3317572"],
 ["Bai & Schlecht, DAFx 2025\nShared rates, local amplitudes; compare amplitude estimators","https://dafx.de/paper-archive/details/wXKjQv7DoSwxJZ6YA8_Bgw"],
 ["Das et al., TASLP 2026\nDifferentiable grouped delay networks; EDR versus EDC","https://doi.org/10.1109/TASLPRO.2026.3663925"],
 ["Das et al., December 2026 preprint\nFrom diffuse energy exchange to coupled delay lines","https://arxiv.org/abs/2612.13808"],
 ["Data treatment and limits\nReplot, frequency filters, fixed partitions and scoring","method.html"]
];
window.RIRCites=[ [0],[0],[0,1],[2],[2],[2],[0,1],[0,3],[3],[3],[3],[3,4],[3,4],[0,3],[0,3],[0,3],[3],[0],[0],[3],[3],[3,6],[3,6],[3,6],[0],[0,3],[0],[0,3],[0,3],[5,6],[0,3,7],[0,1,2,3,4,5,6,7] ].map(sl=>({sources:sl.map(x=>RIRSources[x])}));

RIRSources.push(['Chu (1978), JASA 63, 1444–1450\nSignal-to-noise sensitivity of Schroeder integration','https://doi.org/10.1121/1.381889']);
