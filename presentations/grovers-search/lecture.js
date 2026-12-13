const slides=[
 {
  "view": "title",
  "title": "Finding 101"
 },
 {
  "view": "ion",
  "title": "Seven points of light",
  "tex": ""
 },
 {
  "view": "read",
  "title": "Reading a bit",
  "tex": ""
 },
 {
  "view": "bits",
  "title": "A detector makes a word",
  "tex": ""
 },
 {
  "view": "game",
  "title": "A volunteer searches",
  "tex": ""
 },
 {
  "view": "odds",
  "title": "A fair baseline",
  "tex": "P(\\text{one check hits})=\\frac18=12.5\\%\\qquad P(\\text{check or guess})=\\frac28=25\\%"
 },
 {
  "view": "pulse",
  "title": "Controlling the atom",
  "tex": ""
 },
 {
  "view": "shots",
  "title": "What a shadow means",
  "tex": "P(0)=a^2\\qquad P(1)=b^2\\qquad a^2+b^2=1"
 },
 {
  "view": "same",
  "title": "Two preparations",
  "tex": ""
 },
 {
  "view": "mix",
  "title": "A gate that mixes two amounts",
  "tex": "(a,b)\\ \\xrightarrow{\\ H\\ }\\ \\left(\\frac{a+b}{\\sqrt2},\\ \\frac{a-b}{\\sqrt2}\\right)"
 },
 {
  "view": "paths",
  "title": "Two routes to one outcome",
  "tex": "\\frac1{\\sqrt2}\\cdot\\frac1{\\sqrt2}=\\frac12"
 },
 {
  "view": "cancel",
  "title": "Interference",
  "tex": "P(0)=\\left(\\tfrac12+\\tfrac12\\right)^2=1\\qquad P(1)=\\left(\\tfrac12-\\tfrac12\\right)^2=0"
 },
 {
  "view": "between",
  "title": "Did anyone look?",
  "tex": ""
 },
 {
  "view": "phase",
  "title": "Change just one sign",
  "tex": ""
 },
 {
  "view": "pair",
  "title": "Two qubits share an address",
  "tex": ""
 },
 {
  "view": "bell",
  "title": "A conditional flip",
  "tex": ""
 },
 {
  "view": "four",
  "title": "Two independent mixers",
  "tex": "4a^2=1\\qquad a=\\frac12"
 },
 {
  "view": "check",
  "title": "What can the checker know?",
  "tex": ""
 },
 {
  "view": "g4a",
  "title": "Read the four bars",
  "tex": ""
 },
 {
  "view": "g4b",
  "title": "The phase oracle",
  "tex": "\\left(-\\tfrac12\\right)^2=\\tfrac14"
 },
 {
  "view": "g4c",
  "title": "Find the balance line",
  "tex": "m=\\frac{0.5+0.5+0.5-0.5}{4}=0.25"
 },
 {
  "view": "g4d",
  "title": "Reflect one height",
  "tex": "\\frac{x+x'}{2}=m\\quad\\Longrightarrow\\quad x'=2m-x\\qquad 2(0.25)-0.5=0"
 },
 {
  "view": "g4e",
  "title": "Reflect the marked height",
  "tex": "2(0.25)-(-0.5)=1"
 },
 {
  "view": "g4f",
  "title": "One call, four candidates",
  "tex": ""
 },
 {
  "view": "implement",
  "title": "How gates make the mean reflection",
  "tex": ""
 },
 {
  "view": "keep",
  "title": "Keep the common part",
  "tex": ""
 },
 {
  "view": "undo",
  "title": "Undo the mixers",
  "tex": "x=m+(x-m)\\quad\\longmapsto\\quad m-(x-m)=2m-x"
 },
 {
  "view": "g8a",
  "title": "Bring back 101",
  "tex": "8h^2=1\\qquad h=1/\\sqrt8\\approx0.354"
 },
 {
  "view": "g8b",
  "title": "One marked word",
  "tex": "m=\\frac{7h-h}{8}=\\tfrac34h"
 },
 {
  "view": "g8c",
  "title": "A laboratory prediction",
  "tex": "\\color{#ffd54a}{2m-(-h)=2.5h}\\qquad P(101)=\\frac{2.5^2}{8}=\\frac{25}{32}\\approx78.1\\%"
 },
 {
  "view": "hardware",
  "title": "Turn the algorithm into gates",
  "tex": ""
 },
 {
  "view": "trace",
  "title": "Inside the diffusion circuit"
 },
 {
  "view": "lab",
  "title": "From gates to photons",
  "tex": ""
 },
 {
  "view": "data",
  "title": "Read an experimental matrix",
  "tex": ""
 },
 {
  "view": "compare",
  "title": "Prediction meets hardware",
  "tex": "\\text{Classical}\\ 25\\%\\qquad \\text{Ideal}\\ 78.1\\%\\qquad \\text{Measured}\\ (55.1\\pm0.7)\\%"
 },
 {
  "view": "g16a",
  "title": "Four digits",
  "tex": "P(0101)=1/16\\qquad h=1/4"
 },
 {
  "view": "r1",
  "title": "Round 1",
  "tex": ""
 },
 {
  "view": "r2",
  "title": "Round 2",
  "tex": ""
 },
 {
  "view": "r3",
  "title": "Round 3",
  "tex": ""
 },
 {
  "view": "r4",
  "title": "Round 4",
  "tex": ""
 },
 {
  "view": "geometry",
  "title": "Fold fifteen bars together",
  "tex": "x=\\sqrt{15}\\,b\\qquad y=a\\qquad x^2+y^2=15b^2+a^2=1"
 },
 {
  "view": "mirror",
  "title": "Trace the first turn",
  "tex": "\\theta\\ \\longrightarrow\\ -\\theta\\ \\longrightarrow\\ 3\\theta\\qquad \\theta\\approx14.48^\\circ"
 },
 {
  "view": "turn",
  "title": "The stopping point",
  "tex": "P_k=\\sin^2\\big((2k+1)\\theta\\big)\\qquad \\sin\\theta=1/\\sqrt N"
 },
 {
  "view": "law",
  "title": "Scaling the search",
  "tex": "k\\approx\\frac{\\pi}{4}\\sqrt N\\qquad \\text{one winner, large }N"
 },
 {
  "view": "minimum",
  "title": "Find a cheaper route",
  "tex": ""
 },
 {
  "view": "many",
  "title": "Two winners change the timing",
  "tex": "\\sin^2\\theta=M/N\\qquad M=\\text{number of winners}"
 },
 {
  "view": "estimate",
  "title": "Estimate a fraction",
  "tex": ""
 },
 {
  "view": "period",
  "title": "A different use of interference",
  "tex": ""
 },
 {
  "view": "memory",
  "title": "Can more hardware protect a bit of quantum information?",
  "tex": ""
 },
 {
  "view": "return",
  "title": "A detector record revisited",
  "tex": ""
 },
 {
  "view": "refs1",
  "title": "Explore the mathematics",
  "tex": ""
 },
 {
  "view": "refs2",
  "title": "Check the evidence",
  "tex": ""
 }
]
