'use strict';
const beats = [
  {
    "name": "k-Nearest Neighbors",
    "description": "A question mark at 4 study hours and 6 practice points sits among 17 previous students. A passing grade is at least 70 out of 100 on the upcoming exam. Circles passed the exam and squares failed it.",
    "t": 0,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Cornell CS4780, Lecture 2\nDistance and nearest-neighbor classification.",
        "https://www.cs.cornell.edu/courses/cs4780/2018fa/lectures/lecturenote02_kNN.html"
      ]
    ]
  },
  {
    "name": "Measure distance",
    "description": "The student at (4, 6) and a classmate at (2, 5) differ by 2 hours and 1 quiz point. Their straight-line distance is the square root of 5.",
    "t": 1,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Cornell CS4780, Lecture 2\nDistance and nearest-neighbor classification.",
        "https://www.cs.cornell.edu/courses/cs4780/2018fa/lectures/lecturenote02_kNN.html"
      ]
    ]
  },
  {
    "name": "Choose the nearest",
    "description": "The five closest classmates are ranked by distance. The first three are at (5, 6), (2, 5) and (4, 3), at distances 1, 2.24 and 3.",
    "t": 2,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Stanford CS231n, Lecture 2 (2017)\nSlides 27–30. Voting among the nearest examples.",
        "https://cs231n.stanford.edu/slides/2017/cs231n_2017_lecture2.pdf#page=27"
      ]
    ]
  },
  {
    "name": "Vote by majority",
    "description": "At k = 3 one student passed and two failed. The prediction is fail. The actual outcome remains unknown. Change k or move the question mark.",
    "t": 3,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Stanford CS231n, Lecture 2 (2017)\nSlides 27–30. Voting among the nearest examples.",
        "https://cs231n.stanford.edu/slides/2017/cs231n_2017_lecture2.pdf#page=27"
      ],
      [
        "scikit-learn, KNeighborsClassifier\nEqual weights and ties at the cutoff.",
        "https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html"
      ]
    ]
  },
  {
    "name": "The hyperparameter k",
    "description": "The number of voters k is a hyperparameter. For the same student, k values 1, 3, 5 and 15 predict pass, fail, pass and fail. Each button shows the corresponding neighborhood.",
    "t": 4,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Stanford CS231n, course notes\nHyperparameters, neighborhood size and validation.",
        "https://cs231n.github.io/classification/"
      ],
      [
        "Stanford CS231n, Lecture 2 (2017)\nSlides 27–30. Voting among the nearest examples.",
        "https://cs231n.stanford.edu/slides/2017/cs231n_2017_lecture2.pdf#page=27"
      ]
    ]
  },
  {
    "name": "Choosing k by validation",
    "description": "Each past student is predicted using only the other 16. For k = 1, 3 and 5 there are zero errors out of 17. For k = 15 there are eight errors, all past passes. Selecting a row marks its mistakes on the plot.",
    "t": 5,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Stanford CS231n, course notes\nHyperparameters, neighborhood size and validation.",
        "https://cs231n.github.io/classification/"
      ],
      [
        "scikit-learn, cross-validation\nLeave-one-out evaluation and its limitations.",
        "https://scikit-learn.org/stable/modules/cross_validation.html#leave-one-out-loo"
      ],
      [
        "scikit-learn, KNeighborsClassifier\nEqual weights and ties at the cutoff.",
        "https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html"
      ]
    ]
  },
  {
    "name": "Lazy learning",
    "description": "The classifier stores each pair of features with its label. It fits zero weights. Omit or restore the student at (2, 5) to see how the examples determine the vote.",
    "t": 6,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "Jesus A. Gonzalez, UT Arlington, CSE 6363\nInstance-based learning and storing examples.",
        "https://crystal.uta.edu/~gonzalez/ml/CSE-6363-06.html"
      ],
      [
        "scikit-learn, Nearest Neighbors\nSections 1.6.2 and 1.6.4. Classification, brute-force search and indexing.",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "Stanford CS231n, course notes\nHyperparameters, neighborhood size and validation.",
        "https://cs231n.github.io/classification/"
      ]
    ]
  },
  {
    "name": "Time per query",
    "description": "A brute-force query compares every feature of every stored row. This version then sorts the distances and counts k votes.",
    "t": 7,
    "sources": [
      [
        "Classroom example\n17 fictional students, votes and leave-one-out results.",
        "exam-data.js"
      ],
      [
        "scikit-learn, Nearest Neighbors\nSections 1.6.2 and 1.6.4. Classification, brute-force search and indexing.",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "B. Xiao and G. Biros, Parallel Algorithms for Nearest Neighbor Search Problems in High Dimensions\nPages 4–5. Full sorting and selecting only the first k neighbors.",
        "https://padas.oden.utexas.edu/static/papers/knn.pdf#page=5"
      ],
      [
        "Stanford CS231n, course notes\nHyperparameters, neighborhood size and validation.",
        "https://cs231n.github.io/classification/"
      ]
    ]
  }
];
