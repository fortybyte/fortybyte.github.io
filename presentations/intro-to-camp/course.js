'use strict';
const $=id=>document.getElementById(id);
const logo=['X School logo\nOfficial dark-background wordmark','https://x-school.org/assets/logo-dark.svg'];
const basis=['BASIS Independent Fremont\nFremont campus wordmark','https://basisindependent.com/fremont'];
const usaco=['USA Computing Olympiad\nOfficial wordmark','https://usaco.org/current/images/usaco_logo.png'];
const neurips=['Neural Information Processing Systems\nConference wordmark','https://neurips.cc/'];
const codabench=['Codabench\nOfficial wordmark','https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png'];
const schoolLight=['X School logo\nOfficial light-background wordmark','https://x-school.org/assets/logo-light.svg'];
const detail=['Machine Learning\n2026-WC-AIO480, December 26–30','https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq'];
const route=['2027 USA–North America AI Olympiad\nKey dates and path to Team USA','https://www.usaaio.org/usa-na-aio/2027'];
const olympiad=['USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026','https://www.usaaio.org/'];
const lectureHall=['USAAIO Round 2 lecture hall\nApril 2026 photo highlights','https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf'];
const release=['USAAIO, Team USA at IOAI 2026\nAugust 11, page 1, eight competitors','https://www.usaaio.org/attachments/press-releases/2026/team-usa-at-ioai.pdf#page=1'];
const photo=['USAAIO, Team USA in Astana\nOriginal delegation photograph','https://www.usaaio.org/announcement-2026-ioai-team-usa.jpg'];
const mit=['MIT\nUniversity wordmark','https://www.mit.edu/'];
const cmu=['Carnegie Mellon University\nUniversity wordmark','https://www.cmu.edu/'];
const dm=['Google DeepMind\nLaboratory wordmark','https://deepmind.google/'];
const oa=['OpenAI\nMark from Artificial Analysis','https://artificialanalysis.ai/img/logos/openai.svg'];
const ant=['Anthropic\nLaboratory wordmark','https://www.anthropic.com/'];
const rsi=['Anthropic, When AI builds itself\nRecursive self-improvement','https://www.anthropic.com/institute/recursive-self-improvement'];
const rsio=['OpenAI, Preserving human understanding\nHuman oversight of AI research','https://openai.com/index/preserving-human-understanding/'];
const syllabus=['USAAIO syllabus\nMachine learning topics','https://www.usaaio.org/usa-na-aio/syllabus'];
const ioMark=['IOAI\nInternational Olympiad in Artificial Intelligence','https://ioai-official.org/'];
const iaMark=['IAIO\nInternational AI Olympiad','https://iaio-official.org/'];
const earth=['Esri World Imagery\nMap service and attribution','https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'];
const address=['CSTU campus and facilities\n1601 McCarthy Boulevard, Milpitas','https://www.cstu.edu/pages/about/about_us/about_04.html'];
const aa=['Artificial Analysis Intelligence Index\nFull default comparison, captured December 26, 2026','https://artificialanalysis.ai/'];
const social=['USAAIO camp, Harvard\nPhoto highlights, June 2026, pp. 3–4','https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-3.pdf#page=3'];
const guideK=['USAAIO Guide, k-Nearest Neighbours\nHow the decision boundary changes with k','https://www.usaaio.guide/module/?id=k-nearest-neighbours'];
const license=['Fusion photograph, cropped for presentation\nCreative Commons Attribution-ShareAlike 3.0','https://creativecommons.org/licenses/by-sa/3.0/'];
const study=['MIT CSAIL and collaborators, visual memorability\nLahner, Mohsenzadeh, Mullin and Oliva, Fig. 1','https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3002564'];
const brainLicense=['Brain maps by Lahner et al. (2024)\nCC BY 4.0, cropped with black side margins','https://creativecommons.org/licenses/by/4.0/'];
const fields=['robotics','memory','aerospace','cell-biology','fusion','astronomy'];
function fromArt(...ids){return ids.map(k=>[media[k].label,media[k].url])}
const day=86400000,first=Date.UTC(2026,11,26),round1=Date.UTC(2027,1,19),remaining=(round1-first)/day;
function seasonDate(s){
  const a=new Date(s.begin),b=new Date(s.end??s.begin),m=a.getUTCMonth(),n=b.getUTCMonth(),year=a.getUTCFullYear();
  if(s.previous)return monthNames[m]+(m!==n?' or '+monthNames[n]:'')+' '+year;
  return monthNames[m]+' '+a.getUTCDate()+(s.end?'–'+b.getUTCDate():'')+', '+year;
}
const journeyStart = 9;
const journeyEnd = 14;
const growthLabels = [
  "What you know",
  "What you can solve",
  "Who you’re becoming",
  "The problem you choose"
];
const reflection = [
  "what problem do you care enough about",
  "to keep working on?"
];
const growthStart = 22;
const growthEnd = 25;
const seasonStart = 26;
const seasonEnd = 30;
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
const campGroups = [
  [
    "Adam",
    "Alexander",
    "Meilin",
    "Rachel"
  ],
  [
    "Christina",
    "Irvin",
    "Jackson"
  ],
  [
    "Benjamin",
    "Caroline",
    "Olivia"
  ],
  [
    "Hannah",
    "Kyle",
    "Violette"
  ]
];
const activityTitle = "Six degrees of connection";
const challenge = [
  "Find something you’ve all done,",
  "an interest you share or someone you all know."
];
const winningRule = "The least obvious genuine connection wins.";
const activityStart = 39;
const firstCredit = 41;
const sourcesPerPage = 8;
const stops = [
  {
    "title": "X School",
    "place": "CSTU",
    "begin": 1798243200000,
    "lon": -121.917933533861,
    "lat": 37.405015689975,
    "z": 18.47,
    "key": "campus",
    "levels": [
      11.6,
      13,
      14.4,
      15.8,
      17,
      18.2,
      19.25
    ],
    "ms": 1650,
    "sources": [
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ],
      [
        "CSTU campus and facilities\n1601 McCarthy Boulevard, Milpitas",
        "https://www.cstu.edu/pages/about/about_us/about_04.html"
      ],
      [
        "X School logo\nOfficial dark-background wordmark",
        "https://x-school.org/assets/logo-dark.svg"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "title": "Round 1",
    "place": "San José State",
    "begin": 1802995200000,
    "lon": -121.88125,
    "lat": 37.33525,
    "z": 15.84,
    "key": "sj",
    "levels": [
      4.3,
      5.65,
      7,
      8.35,
      9.7,
      11.05,
      12.4,
      13.75,
      15.1
    ],
    "local": [
      "southBay",
      11.35,
      12.55
    ],
    "ms": 4650,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO proctor list\nSan Jose State University, San Jose, CA",
        "https://docs.google.com/spreadsheets/d/1_cthtN4Z3z37-WHIBa7e5kQR0ijlpbN0/edit?ouid=115049747060165668052&rtpof=true&sd=true&usp=drive_link"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "title": "Round 2",
    "place": "Cambridge",
    "previous": true,
    "begin": 1803859200000,
    "end": 1809043200000,
    "lon": -71.1066,
    "lat": 42.3669,
    "z": 14.31,
    "key": "cam",
    "levels": [
      4.3,
      5.65,
      7,
      8.35,
      9.7,
      11.05,
      12.4,
      13.75
    ],
    "radius": 1320,
    "ms": 8350,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO Round 2 lecture hall\nApril 2026 photo highlights",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "title": "Round 3",
    "place": "Harvard",
    "previous": true,
    "begin": 1811808000000,
    "end": 1814313600000,
    "lon": -71.11681,
    "lat": 42.37665,
    "z": 16.26,
    "key": "yard",
    "surrounding": 2,
    "levels": [
      14.2,
      15.55
    ],
    "local": [
      "charles",
      12.57,
      13.59
    ],
    "ms": 3450,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO camp, Harvard\nPhoto highlights, June 2026, pp. 3–4",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-3.pdf#page=3"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "title": "IOAI",
    "place": "Singapore",
    "begin": 1814659200000,
    "end": 1815177600000,
    "lon": 103.8335,
    "lat": 1.3496,
    "z": 10.43,
    "key": "sg",
    "levels": [
      4.3,
      5.65,
      7,
      8.35,
      9.7
    ],
    "radius": 315,
    "ms": 11500,
    "sources": [
      [
        "IOAI 2027 in Singapore\nJuly 4–10, 2027",
        "https://ioai-official.org/editions/singapore-2027/"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  }
];
const slides = [
  {
    "name": "Intro to Camp",
    "duration": 900,
    "sources": [
      [
        "X School logo\nOfficial dark-background wordmark",
        "https://x-school.org/assets/logo-dark.svg"
      ]
    ]
  },
  {
    "name": "In-person price of $1,950",
    "duration": 1150,
    "sources": [
      [
        "X School logo\nOfficial dark-background wordmark",
        "https://x-school.org/assets/logo-dark.svg"
      ],
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ]
    ]
  },
  {
    "name": "What are you training for?",
    "duration": 900,
    "sources": []
  },
  {
    "name": "USAAIO path to Team USA",
    "duration": 1500,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ]
    ]
  },
  {
    "name": "Round 1 to Round 2. Imagine 5,000 entrants and 200 qualifiers.",
    "duration": 1450,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "USAAIO Round 2 lecture hall\nApril 2026 photo highlights",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf"
      ]
    ]
  },
  {
    "name": "Round 2 to camp. Of those 200, imagine 30 advance.",
    "duration": 1640,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO Round 2 lecture hall\nApril 2026 photo highlights",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ]
    ]
  },
  {
    "name": "Camp to Team USA. Eight of 30 in this example.",
    "duration": 1640,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "USAAIO, Team USA in Astana\nOriginal delegation photograph",
        "https://www.usaaio.org/announcement-2026-ioai-team-usa.jpg"
      ]
    ]
  },
  {
    "name": "Eight example places split equally between IOAI and IAIO.",
    "duration": 1640,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "IOAI\nInternational Olympiad in Artificial Intelligence",
        "https://ioai-official.org/"
      ],
      [
        "IAIO\nInternational AI Olympiad",
        "https://iaio-official.org/"
      ],
      [
        "USAAIO, Team USA at IOAI 2026\nAugust 11, page 1, eight competitors",
        "https://www.usaaio.org/attachments/press-releases/2026/team-usa-at-ioai.pdf#page=1"
      ],
      [
        "USAAIO, Team USA in Astana\nOriginal delegation photograph",
        "https://www.usaaio.org/announcement-2026-ioai-team-usa.jpg"
      ]
    ]
  },
  {
    "name": "Team USA at IOAI 2026",
    "duration": 1500,
    "sources": [
      [
        "USAAIO, Team USA in Astana\nOriginal delegation photograph",
        "https://www.usaaio.org/announcement-2026-ioai-team-usa.jpg"
      ],
      [
        "USAAIO, Team USA at IOAI 2026\nAugust 11, page 1, eight competitors",
        "https://www.usaaio.org/attachments/press-releases/2026/team-usa-at-ioai.pdf#page=1"
      ]
    ]
  },
  {
    "name": "My journey to X School — BASIS Independent Fremont",
    "duration": 1120,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ]
    ]
  },
  {
    "name": "My journey to X School — USACO",
    "duration": 1070,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ]
    ]
  },
  {
    "name": "My journey to X School — NeurIPS and Codabench",
    "duration": 1070,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ],
      [
        "Neural Information Processing Systems\nConference wordmark",
        "https://neurips.cc/"
      ],
      [
        "Codabench\nOfficial wordmark",
        "https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png"
      ]
    ]
  },
  {
    "name": "My journey to X School — USAAIO",
    "duration": 1070,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ],
      [
        "Neural Information Processing Systems\nConference wordmark",
        "https://neurips.cc/"
      ],
      [
        "Codabench\nOfficial wordmark",
        "https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ]
    ]
  },
  {
    "name": "My journey to X School — IOAI",
    "duration": 1070,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ],
      [
        "Neural Information Processing Systems\nConference wordmark",
        "https://neurips.cc/"
      ],
      [
        "Codabench\nOfficial wordmark",
        "https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "IOAI\nInternational Olympiad in Artificial Intelligence",
        "https://ioai-official.org/"
      ]
    ]
  },
  {
    "name": "My journey to X School — X School",
    "duration": 1070,
    "sources": [
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ],
      [
        "Neural Information Processing Systems\nConference wordmark",
        "https://neurips.cc/"
      ],
      [
        "Codabench\nOfficial wordmark",
        "https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "IOAI\nInternational Olympiad in Artificial Intelligence",
        "https://ioai-official.org/"
      ],
      [
        "X School logo\nOfficial light-background wordmark",
        "https://x-school.org/assets/logo-light.svg"
      ]
    ]
  },
  {
    "name": "High school Olympiads",
    "duration": 2050,
    "sources": [
      [
        "IOAI\nInternational Olympiad in Artificial Intelligence",
        "https://ioai-official.org/"
      ],
      [
        "International Mathematical Olympiad",
        "https://www.imo-official.org/"
      ],
      [
        "International Physics Olympiad",
        "https://www.ipho-new.org/"
      ],
      [
        "International Chemistry Olympiad",
        "https://icho.sk/flag/"
      ],
      [
        "International Biology Olympiad",
        "https://www.ibo-info.org/en/"
      ],
      [
        "International Olympiad in Informatics",
        "https://ioinformatics.org/"
      ]
    ]
  },
  {
    "name": "College",
    "duration": 1050,
    "sources": [
      [
        "MIT\nUniversity wordmark",
        "https://www.mit.edu/"
      ],
      [
        "Carnegie Mellon University\nUniversity wordmark",
        "https://www.cmu.edu/"
      ],
      [
        "Stanford University",
        "https://identity.stanford.edu/visual-identity/stanford-logos/wordmarks/"
      ],
      [
        "UC Berkeley",
        "https://www.berkeley.edu/"
      ],
      [
        "California Institute of Technology",
        "https://www.caltech.edu/"
      ],
      [
        "Harvard University",
        "https://www.harvard.edu/"
      ]
    ]
  },
  {
    "name": "Quantitative trading, software and AI labs",
    "duration": 1180,
    "sources": [
      [
        "Jane Street",
        "https://www.janestreet.com/what-we-do/overview/"
      ],
      [
        "Two Sigma",
        "https://www.twosigma.com/"
      ],
      [
        "Optiver",
        "https://optiver.com/"
      ],
      [
        "Apple",
        "https://commons.wikimedia.org/wiki/File:Apple_logo_black.svg"
      ],
      [
        "Google",
        "https://commons.wikimedia.org/wiki/File:Google_2015_logo.svg"
      ],
      [
        "Amazon",
        "https://commons.wikimedia.org/wiki/File:Amazon_logo.svg"
      ],
      [
        "Meta",
        "https://commons.wikimedia.org/wiki/File:Meta-Logo.png"
      ],
      [
        "NVIDIA",
        "https://www.nvidia.com/en-us/data-center/"
      ],
      [
        "Anthropic\nLaboratory wordmark",
        "https://www.anthropic.com/"
      ],
      [
        "OpenAI\nMark from Artificial Analysis",
        "https://artificialanalysis.ai/img/logos/openai.svg"
      ],
      [
        "Google DeepMind\nLaboratory wordmark",
        "https://deepmind.google/"
      ]
    ]
  },
  {
    "name": "AI labs",
    "duration": 1450,
    "sources": [
      [
        "Anthropic\nLaboratory wordmark",
        "https://www.anthropic.com/"
      ],
      [
        "OpenAI\nMark from Artificial Analysis",
        "https://artificialanalysis.ai/img/logos/openai.svg"
      ],
      [
        "Google DeepMind\nLaboratory wordmark",
        "https://deepmind.google/"
      ]
    ]
  },
  {
    "name": "Artificial Analysis Intelligence Index",
    "duration": 1100,
    "sources": [
      [
        "Artificial Analysis Intelligence Index\nFull default comparison, captured December 26, 2026",
        "https://artificialanalysis.ai/"
      ]
    ]
  },
  {
    "name": "RSI",
    "duration": 2200,
    "sources": [
      [
        "Claude symbol",
        "https://claude.com/"
      ],
      [
        "Anthropic, When AI builds itself\nRecursive self-improvement",
        "https://www.anthropic.com/institute/recursive-self-improvement"
      ],
      [
        "OpenAI, Preserving human understanding\nHuman oversight of AI research",
        "https://openai.com/index/preserving-human-understanding/"
      ]
    ]
  },
  {
    "name": "Open problems across six fields",
    "duration": 1250,
    "sources": [
      [
        "Google DeepMind, Gemini Robotics 2.5\nGift-wrapping demonstration, opening frame",
        "https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/"
      ],
      [
        "Lahner et al., PLOS Biology (2024)\nS1 Movie, high memorability at 300 ms, cropped",
        "https://doi.org/10.1371/journal.pbio.3002564.s008"
      ],
      [
        "Artemis I liftoff\nIsaac Watson, NASA",
        "https://commons.wikimedia.org/wiki/File:Artemis_I_Liftoff.jpg"
      ],
      [
        "Fluorescence microscopy of mitochondria\nNICHD, National Institutes of Health",
        "https://commons.wikimedia.org/wiki/File:Fluorescent_Mitochondria.jpg"
      ],
      [
        "Inside the National Ignition Facility target chamber\nPhilip Saltonstall, Lawrence Livermore National Security",
        "https://commons.wikimedia.org/wiki/File:Worker_inside_the_target_chamber_of_the_National_Ignition_Facility.jpg"
      ],
      [
        "Webb’s near-infrared view of the Pillars of Creation\nNASA, ESA, CSA and STScI. Processing by Joseph DePasquale, Anton M. Koekemoer and Alyssa Pagan",
        "https://commons.wikimedia.org/wiki/File:Pillars_of_Creation_%28NIRCam_Image%29.jpg"
      ],
      [
        "Fusion photograph, cropped for presentation\nCreative Commons Attribution-ShareAlike 3.0",
        "https://creativecommons.org/licenses/by-sa/3.0/"
      ],
      [
        "MIT CSAIL and collaborators, visual memorability\nLahner, Mohsenzadeh, Mullin and Oliva, Fig. 1",
        "https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3002564"
      ],
      [
        "Brain maps by Lahner et al. (2024)\nCC BY 4.0, cropped with black side margins",
        "https://creativecommons.org/licenses/by/4.0/"
      ]
    ]
  },
  {
    "name": "Knowledge and problem solving",
    "description": "What you know. What you can solve.",
    "duration": 1780,
    "sources": []
  },
  {
    "name": "Who you’re becoming",
    "description": "What you know. What you can solve. Who you’re becoming.",
    "duration": 1140,
    "sources": []
  },
  {
    "name": "The problem you choose",
    "description": "What you know. What you can solve. Who you’re becoming. The problem you choose.",
    "duration": 1220,
    "sources": []
  },
  {
    "name": "what problem do you care enough about to keep working on?",
    "duration": 1420,
    "sources": [
      [
        "Anthropic, When AI builds itself\nRecursive self-improvement",
        "https://www.anthropic.com/institute/recursive-self-improvement"
      ],
      [
        "OpenAI, Preserving human understanding\nHuman oversight of AI research",
        "https://openai.com/index/preserving-human-understanding/"
      ]
    ]
  },
  {
    "name": "X School at CSTU — December 26, 2026",
    "description": "X School. December 26, 2026. CSTU.",
    "duration": 1650,
    "sources": [
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ],
      [
        "CSTU campus and facilities\n1601 McCarthy Boulevard, Milpitas",
        "https://www.cstu.edu/pages/about/about_us/about_04.html"
      ],
      [
        "X School logo\nOfficial dark-background wordmark",
        "https://x-school.org/assets/logo-dark.svg"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "name": "Round 1 at San José State — February 19, 2027",
    "description": "Round 1. February 19, 2027. San José State.",
    "duration": 4650,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO proctor list\nSan Jose State University, San Jose, CA",
        "https://docs.google.com/spreadsheets/d/1_cthtN4Z3z37-WHIBa7e5kQR0ijlpbN0/edit?ouid=115049747060165668052&rtpof=true&sd=true&usp=drive_link"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "name": "Round 2 at Cambridge (2026 venue) — March or April 2027",
    "description": "Round 2. March or April 2027. MIT and Harvard in Cambridge hosted in 2026. The 2027 venue has not been announced.",
    "duration": 8350,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO Round 2 lecture hall\nApril 2026 photo highlights",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "name": "Round 3 at Harvard (2026 venue) — June 2027",
    "description": "Round 3. June 2027. Harvard hosted in 2026. The 2027 venue has not been announced.",
    "duration": 3450,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO camp, Harvard\nPhoto highlights, June 2026, pp. 3–4",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-3.pdf#page=3"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "name": "IOAI at Singapore — July 4–10, 2027",
    "description": "IOAI. July 4–10, 2027. Singapore.",
    "duration": 11500,
    "sources": [
      [
        "IOAI 2027 in Singapore\nJuly 4–10, 2027",
        "https://ioai-official.org/editions/singapore-2027/"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ]
    ]
  },
  {
    "name": "From December 26 to Round 1 on February 19",
    "duration": 1150,
    "sources": [
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ],
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ]
    ]
  },
  {
    "name": "55 days until Round 1",
    "duration": 2850,
    "sources": [
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ]
    ]
  },
  {
    "name": "The official USA–North America AI Olympiad syllabus",
    "duration": 1300,
    "sources": [
      [
        "USAAIO syllabus\nMachine learning topics",
        "https://www.usaaio.org/usa-na-aio/syllabus"
      ],
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ]
    ]
  },
  {
    "name": "Machine learning in the official syllabus",
    "duration": 1650,
    "sources": [
      [
        "USAAIO syllabus\nMachine learning topics",
        "https://www.usaaio.org/usa-na-aio/syllabus"
      ],
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ]
    ]
  },
  {
    "name": "Today’s focus. Logistic regression, SVM and KNN.",
    "duration": 1350,
    "sources": [
      [
        "USAAIO syllabus\nMachine learning topics",
        "https://www.usaaio.org/usa-na-aio/syllabus"
      ],
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ]
    ]
  },
  {
    "name": "If GPT can teach you this, why come to camp?",
    "duration": 1200,
    "sources": [
      [
        "USAAIO Guide, k-Nearest Neighbours\nHow the decision boundary changes with k",
        "https://www.usaaio.guide/module/?id=k-nearest-neighbours"
      ]
    ]
  },
  {
    "name": "Why come to camp?",
    "duration": 1050,
    "sources": []
  },
  {
    "name": "Camp friendships",
    "duration": 1150,
    "sources": [
      [
        "USAAIO camp, Harvard\nPhoto highlights, June 2026, pp. 3–4",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-3.pdf#page=3"
      ]
    ]
  },
  {
    "name": "Six degrees of connection",
    "description": "Six degrees of connection. Find something you’ve all done, an interest you share or someone you all know. The least obvious genuine connection wins.",
    "duration": 1320,
    "sources": []
  },
  {
    "name": "Icebreaker groups",
    "description": "Six degrees of connection. Group 1, Adam, Alexander, Meilin, Rachel. Group 2, Christina, Irvin, Jackson. Group 3, Benjamin, Caroline, Olivia. Group 4, Hannah, Kyle, Violette. The least obvious genuine connection wins.",
    "duration": 1390,
    "sources": []
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "X School logo\nOfficial dark-background wordmark",
        "https://x-school.org/assets/logo-dark.svg"
      ],
      [
        "Machine Learning\n2026-WC-AIO480, December 26–30",
        "https://x-school.org/en/programs/usaaio/AIO480?class=bd2fcqcabao3zdqa8gacicmq"
      ],
      [
        "2027 USA–North America AI Olympiad\nKey dates and path to Team USA",
        "https://www.usaaio.org/usa-na-aio/2027"
      ],
      [
        "USAAIO logo and Harvard selection camp photo\nUSAAIO, June 2026",
        "https://www.usaaio.org/"
      ],
      [
        "USAAIO Round 2 lecture hall\nApril 2026 photo highlights",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-2.pdf"
      ],
      [
        "USAAIO, Team USA in Astana\nOriginal delegation photograph",
        "https://www.usaaio.org/announcement-2026-ioai-team-usa.jpg"
      ],
      [
        "IOAI\nInternational Olympiad in Artificial Intelligence",
        "https://ioai-official.org/"
      ],
      [
        "IAIO\nInternational AI Olympiad",
        "https://iaio-official.org/"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "USAAIO, Team USA at IOAI 2026\nAugust 11, page 1, eight competitors",
        "https://www.usaaio.org/attachments/press-releases/2026/team-usa-at-ioai.pdf#page=1"
      ],
      [
        "BASIS Independent Fremont\nFremont campus wordmark",
        "https://basisindependent.com/fremont"
      ],
      [
        "USA Computing Olympiad\nOfficial wordmark",
        "https://usaco.org/current/images/usaco_logo.png"
      ],
      [
        "Neural Information Processing Systems\nConference wordmark",
        "https://neurips.cc/"
      ],
      [
        "Codabench\nOfficial wordmark",
        "https://github.com/codalab/codabench/blob/develop/src/static/img/codabench_black.png"
      ],
      [
        "X School logo\nOfficial light-background wordmark",
        "https://x-school.org/assets/logo-light.svg"
      ],
      [
        "International Mathematical Olympiad",
        "https://www.imo-official.org/"
      ],
      [
        "International Physics Olympiad",
        "https://www.ipho-new.org/"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "International Chemistry Olympiad",
        "https://icho.sk/flag/"
      ],
      [
        "International Biology Olympiad",
        "https://www.ibo-info.org/en/"
      ],
      [
        "International Olympiad in Informatics",
        "https://ioinformatics.org/"
      ],
      [
        "MIT\nUniversity wordmark",
        "https://www.mit.edu/"
      ],
      [
        "Carnegie Mellon University\nUniversity wordmark",
        "https://www.cmu.edu/"
      ],
      [
        "Stanford University",
        "https://identity.stanford.edu/visual-identity/stanford-logos/wordmarks/"
      ],
      [
        "UC Berkeley",
        "https://www.berkeley.edu/"
      ],
      [
        "California Institute of Technology",
        "https://www.caltech.edu/"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "Harvard University",
        "https://www.harvard.edu/"
      ],
      [
        "Jane Street",
        "https://www.janestreet.com/what-we-do/overview/"
      ],
      [
        "Two Sigma",
        "https://www.twosigma.com/"
      ],
      [
        "Optiver",
        "https://optiver.com/"
      ],
      [
        "Apple",
        "https://commons.wikimedia.org/wiki/File:Apple_logo_black.svg"
      ],
      [
        "Google",
        "https://commons.wikimedia.org/wiki/File:Google_2015_logo.svg"
      ],
      [
        "Amazon",
        "https://commons.wikimedia.org/wiki/File:Amazon_logo.svg"
      ],
      [
        "Meta",
        "https://commons.wikimedia.org/wiki/File:Meta-Logo.png"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "NVIDIA",
        "https://www.nvidia.com/en-us/data-center/"
      ],
      [
        "Anthropic\nLaboratory wordmark",
        "https://www.anthropic.com/"
      ],
      [
        "OpenAI\nMark from Artificial Analysis",
        "https://artificialanalysis.ai/img/logos/openai.svg"
      ],
      [
        "Google DeepMind\nLaboratory wordmark",
        "https://deepmind.google/"
      ],
      [
        "Artificial Analysis Intelligence Index\nFull default comparison, captured December 26, 2026",
        "https://artificialanalysis.ai/"
      ],
      [
        "Claude symbol",
        "https://claude.com/"
      ],
      [
        "Anthropic, When AI builds itself\nRecursive self-improvement",
        "https://www.anthropic.com/institute/recursive-self-improvement"
      ],
      [
        "OpenAI, Preserving human understanding\nHuman oversight of AI research",
        "https://openai.com/index/preserving-human-understanding/"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "Google DeepMind, Gemini Robotics 2.5\nGift-wrapping demonstration, opening frame",
        "https://deepmind.google/blog/gemini-robotics-2-5-accelerates-real-world-physical-intelligence/"
      ],
      [
        "Lahner et al., PLOS Biology (2024)\nS1 Movie, high memorability at 300 ms, cropped",
        "https://doi.org/10.1371/journal.pbio.3002564.s008"
      ],
      [
        "Artemis I liftoff\nIsaac Watson, NASA",
        "https://commons.wikimedia.org/wiki/File:Artemis_I_Liftoff.jpg"
      ],
      [
        "Fluorescence microscopy of mitochondria\nNICHD, National Institutes of Health",
        "https://commons.wikimedia.org/wiki/File:Fluorescent_Mitochondria.jpg"
      ],
      [
        "Inside the National Ignition Facility target chamber\nPhilip Saltonstall, Lawrence Livermore National Security",
        "https://commons.wikimedia.org/wiki/File:Worker_inside_the_target_chamber_of_the_National_Ignition_Facility.jpg"
      ],
      [
        "Webb’s near-infrared view of the Pillars of Creation\nNASA, ESA, CSA and STScI. Processing by Joseph DePasquale, Anton M. Koekemoer and Alyssa Pagan",
        "https://commons.wikimedia.org/wiki/File:Pillars_of_Creation_%28NIRCam_Image%29.jpg"
      ],
      [
        "Fusion photograph, cropped for presentation\nCreative Commons Attribution-ShareAlike 3.0",
        "https://creativecommons.org/licenses/by-sa/3.0/"
      ],
      [
        "MIT CSAIL and collaborators, visual memorability\nLahner, Mohsenzadeh, Mullin and Oliva, Fig. 1",
        "https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3002564"
      ]
    ]
  },
  {
    "name": "References and credits",
    "duration": 620,
    "sources": [
      [
        "Brain maps by Lahner et al. (2024)\nCC BY 4.0, cropped with black side margins",
        "https://creativecommons.org/licenses/by/4.0/"
      ],
      [
        "CSTU campus and facilities\n1601 McCarthy Boulevard, Milpitas",
        "https://www.cstu.edu/pages/about/about_us/about_04.html"
      ],
      [
        "Esri World Imagery\nMap service and attribution",
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
      ],
      [
        "USAAIO proctor list\nSan Jose State University, San Jose, CA",
        "https://docs.google.com/spreadsheets/d/1_cthtN4Z3z37-WHIBa7e5kQR0ijlpbN0/edit?ouid=115049747060165668052&rtpof=true&sd=true&usp=drive_link"
      ],
      [
        "USAAIO camp, Harvard\nPhoto highlights, June 2026, pp. 3–4",
        "https://www.usaaio.org/attachments/press-releases/2026/usa-na-aio-round-3.pdf#page=3"
      ],
      [
        "IOAI 2027 in Singapore\nJuly 4–10, 2027",
        "https://ioai-official.org/editions/singapore-2027/"
      ],
      [
        "USAAIO syllabus\nMachine learning topics",
        "https://www.usaaio.org/usa-na-aio/syllabus"
      ],
      [
        "USAAIO Guide, k-Nearest Neighbours\nHow the decision boundary changes with k",
        "https://www.usaaio.guide/module/?id=k-nearest-neighbours"
      ]
    ]
  }
];
