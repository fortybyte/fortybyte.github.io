'use strict';
const slides = [
  {
    "id": "opening",
    "title": "Will the student pass?",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLinear predictions for binary labels",
        "https://cs229.stanford.edu/main_notes.pdf#page=22"
      ]
    ],
    "parts": 1,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "expanded",
    "title": "A model written in full",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nSigmoid, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=23"
      ]
    ],
    "parts": 4,
    "control": null,
    "params": {},
    "speed": {
      "1": 730,
      "2": 620,
      "3": 700
    }
  },
  {
    "id": "predict",
    "title": "Score, probability and decision",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nSigmoid, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=23"
      ],
      [
        "Elkan, IJCAI 2001\nCost-sensitive decisions, Eqs. 1–2",
        "https://cseweb.ucsd.edu/~elkan/rescale.pdf#page=2"
      ],
      [
        "Ma & Ng, Stanford CS229\nLinear predictions for binary labels",
        "https://cs229.stanford.edu/main_notes.pdf#page=22"
      ]
    ],
    "parts": 6,
    "control": {
      "key": "t",
      "label": "Threshold",
      "min": 0.1,
      "max": 0.9,
      "step": 0.01,
      "digits": 2,
      "manual": true
    },
    "params": {
      "t": [
        0.5,
        0.5,
        0.5,
        0.5,
        0.5,
        0.5
      ]
    },
    "speed": {
      "3": 1100
    }
  },
  {
    "id": "loss",
    "title": "Binary cross-entropy",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ]
    ],
    "parts": 5,
    "control": {
      "key": "p",
      "label": "Pass probability",
      "min": 0.05,
      "max": 0.95,
      "step": 0.01,
      "digits": 2,
      "manual": true
    },
    "params": {
      "p": [
        0.8,
        0.8,
        0.8,
        0.8,
        0.8
      ]
    },
    "speed": {}
  },
  {
    "id": "likelihood",
    "title": "From one outcome to mean BCE",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ],
      [
        "Cornell CS4780, lecture 6\nConditional likelihood, ±1 coding",
        "https://www.cs.cornell.edu/courses/cs4780/2018fa/lectures/lecturenote06.html"
      ]
    ],
    "parts": 4,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "chain",
    "title": "Why the derivative is p − y",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ],
      [
        "Ma & Ng, Stanford CS229\nSigmoid, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=23"
      ]
    ],
    "parts": 5,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "gradient",
    "title": "Two gradients, one update",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ],
      [
        "Cornell CS4780, lecture 6\nConditional likelihood, ±1 coding",
        "https://www.cs.cornell.edu/courses/cs4780/2018fa/lectures/lecturenote06.html"
      ]
    ],
    "parts": 5,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "step",
    "title": "One training step",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ]
    ],
    "parts": 14,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "penalty",
    "title": "L2 regularization",
    "sources": [
      [
        "Soudry et al., JMLR 2018\nSeparable logistic regression, section 1",
        "https://www.jmlr.org/papers/volume19/18-188/18-188.pdf#page=2"
      ],
      [
        "Goodfellow, Bengio & Courville\nL2 regularization, section 7.1.1",
        "https://www.deeplearningbook.org/contents/regularization.html"
      ]
    ],
    "parts": 4,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "uses",
    "title": "Spam and churn",
    "sources": [
      [
        "Goodman & Yih, CEAS 2006\nSpam filtering with logistic regression",
        "https://www.microsoft.com/en-us/research/publication/online-discriminative-spam-filter-training/"
      ],
      [
        "UCI, Iranian Churn\nSubscription length and usage",
        "https://archive.ics.uci.edu/dataset/563/iranian%2Bchurn%2Bdataset"
      ],
      [
        "Elkan, IJCAI 2001\nCost-sensitive decisions, Eqs. 1–2",
        "https://cseweb.ucsd.edu/~elkan/rescale.pdf#page=2"
      ],
      [
        "Scikit-learn user guide\nChecking calibration, section 1.16",
        "https://scikit-learn.org/stable/modules/calibration.html"
      ]
    ],
    "parts": 6,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "compare",
    "title": "Mean score or chance of passing?",
    "sources": [
      [
        "Shalizi, Carnegie Mellon\nConditional means, ch. 8",
        "https://stat.cmu.edu/~cshalizi/uADA/15/lectures/08.pdf#page=1"
      ],
      [
        "Ma & Ng, Stanford CS229\nLeast squares, ch. 1",
        "https://cs229.stanford.edu/main_notes.pdf#page=11"
      ],
      [
        "Ma & Ng, Stanford CS229\nLinear predictions for binary labels",
        "https://cs229.stanford.edu/main_notes.pdf#page=22"
      ],
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ]
    ],
    "parts": 4,
    "control": null,
    "params": {},
    "speed": {}
  },
  {
    "id": "references",
    "title": "References and credits",
    "sources": [
      [
        "Ma & Ng, Stanford CS229\nSigmoid, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=23"
      ],
      [
        "Elkan, IJCAI 2001\nCost-sensitive decisions, Eqs. 1–2",
        "https://cseweb.ucsd.edu/~elkan/rescale.pdf#page=2"
      ],
      [
        "Ma & Ng, Stanford CS229\nLinear predictions for binary labels",
        "https://cs229.stanford.edu/main_notes.pdf#page=22"
      ],
      [
        "Ma & Ng, Stanford CS229\nLikelihood and gradient, section 2.1",
        "https://cs229.stanford.edu/main_notes.pdf#page=24"
      ],
      [
        "Cornell CS4780, lecture 6\nConditional likelihood, ±1 coding",
        "https://www.cs.cornell.edu/courses/cs4780/2018fa/lectures/lecturenote06.html"
      ],
      [
        "Soudry et al., JMLR 2018\nSeparable logistic regression, section 1",
        "https://www.jmlr.org/papers/volume19/18-188/18-188.pdf#page=2"
      ],
      [
        "Goodfellow, Bengio & Courville\nL2 regularization, section 7.1.1",
        "https://www.deeplearningbook.org/contents/regularization.html"
      ],
      [
        "Goodman & Yih, CEAS 2006\nSpam filtering with logistic regression",
        "https://www.microsoft.com/en-us/research/publication/online-discriminative-spam-filter-training/"
      ],
      [
        "UCI, Iranian Churn\nSubscription length and usage",
        "https://archive.ics.uci.edu/dataset/563/iranian%2Bchurn%2Bdataset"
      ],
      [
        "Scikit-learn user guide\nChecking calibration, section 1.16",
        "https://scikit-learn.org/stable/modules/calibration.html"
      ],
      [
        "Shalizi, Carnegie Mellon\nConditional means, ch. 8",
        "https://stat.cmu.edu/~cshalizi/uADA/15/lectures/08.pdf#page=1"
      ],
      [
        "Ma & Ng, Stanford CS229\nLeast squares, ch. 1",
        "https://cs229.stanford.edu/main_notes.pdf#page=11"
      ]
    ],
    "parts": 1,
    "control": null,
    "params": {},
    "speed": {}
  }
].map(slide => ({...slide,draw:(s,a)=>Compact[slide.id](s,a)}));
