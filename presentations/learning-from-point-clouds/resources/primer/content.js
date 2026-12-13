const sources = [
  [
    "CVPR 2017 tutorial",
    "An Introduction to 3D Deep Learning",
    "Hao Su and colleagues",
    "https://www.youtube.com/watch?v=8CenT_4HWyY"
  ],
  [
    "ACM Multimedia 2019 tutorial",
    "Learning from 3D (Point Cloud) Data",
    "Winston H. Hsu",
    "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
  ],
  [
    "CVPR 2017",
    "PointNet",
    "Charles R. Qi and colleagues",
    "https://web.stanford.edu/~rqi/pointnet/"
  ],
  [
    "NeurIPS 2017",
    "PointNet++",
    "Charles R. Qi and colleagues",
    "https://web.stanford.edu/~rqi/pointnet2/"
  ],
  [
    "ICLR 2022",
    "PointMLP",
    "Xu Ma and colleagues",
    "https://arxiv.org/abs/2202.07123"
  ],
  [
    "CVPR 2018",
    "VoxelNet",
    "Yin Zhou and Oncel Tuzel",
    "https://arxiv.org/abs/1711.06396"
  ]
];
const slides = [
  {
    "title": "Learning from 3D point clouds",
    "tag": "One chair, sampled in 3D",
    "body": "What can a network learn from a list of surface coordinates?",
    "mode": "cover",
    "formula": [],
    "refs": [
      0,
      1
    ]
  },
  {
    "title": "What a point cloud contains",
    "tag": "One row per sample",
    "body": "Each row records a position in meters. A sensor can also supply color or intensity. Shuffling the rows preserves the chair.",
    "mode": "rows",
    "formula": [],
    "refs": [
      0,
      1
    ]
  },
  {
    "title": "Preparing a scan",
    "tag": "Which points survive sampling?",
    "body": "Reduce the point budget and watch the legs. Thin parts may lose most of their samples.",
    "mode": "sample",
    "formula": [],
    "refs": [
      1
    ]
  },
  {
    "title": "How a point gets a voxel address",
    "tag": "A 10 cm grid",
    "body": "Measure each coordinate from the grid origin, divide by cell width, then round down along each axis.",
    "mode": "grid",
    "formula": [
      "v = ⌊(p − o) / s⌋"
    ],
    "refs": [
      0,
      5
    ]
  },
  {
    "title": "What voxel size costs",
    "tag": "Occupied cells",
    "body": "Widen the cells until the seat thickens. Each occupied cell here records only that a sample landed in it.",
    "mode": "voxel",
    "formula": [],
    "refs": [
      0,
      5
    ]
  },
  {
    "title": "What a shared MLP learns",
    "tag": "The same function at every point",
    "body": "A multilayer perceptron (MLP) combines input channels with learned weights and a nonlinear activation. Each point receives its own feature vector.",
    "mode": "mlp",
    "formula": [
      "hᵢ = W₂ ReLU(W₁pᵢ + b₁) + b₂"
    ],
    "refs": [
      2
    ]
  },
  {
    "title": "PointNet pools over points",
    "tag": "Which point wins each channel?",
    "body": "Read down each column. Which value survives, and which point supplies it?",
    "mode": "poolBefore",
    "formula": [],
    "refs": [
      2
    ]
  },
  {
    "title": "Why PointNet ignores row order",
    "tag": "PointNet’s pooled feature",
    "body": "Shuffle the rows. The channel maxima stay the same, so a classifier using this vector gets the same input.",
    "mode": "poolAfter",
    "formula": [
      "g = maxᵢ hᵢ"
    ],
    "refs": [
      2
    ]
  },
  {
    "title": "PointNet++ builds local neighborhoods",
    "tag": "PointNet++ groups nearby points",
    "body": "Start at the gold anchor. Group nearby points, express their positions relative to it, and run a small PointNet on the group.",
    "mode": "neighbors",
    "formula": [],
    "refs": [
      3
    ]
  },
  {
    "title": "What a residual MLP adds",
    "tag": "A residual MLP updates a feature",
    "body": "The skip connection carries the input forward. The MLP learns a correction of the same width.",
    "mode": "residual",
    "formula": [
      "y = h + F(h)"
    ],
    "refs": [
      4
    ]
  },
  {
    "title": "How PointMLP combines neighbors",
    "tag": "Inside a PointMLP stage",
    "body": "Shared residual MLPs transform neighbor features before a channelwise maximum. Another residual MLP refines the pooled feature.",
    "mode": "stage",
    "formula": [],
    "refs": [
      4
    ]
  },
  {
    "title": "One label per point",
    "tag": "Mapping labels back to the chair",
    "body": "Keep point IDs when sampling or voxelizing. They connect each prediction to its place on the original surface.",
    "mode": "parts",
    "formula": [],
    "refs": [
      1,
      2
    ]
  },
  {
    "title": "Checking that a model learned the part",
    "tag": "How well did the model find the legs?",
    "body": "Count correct leg predictions, points mislabeled as legs, and leg points it missed. The example scores are illustrative.",
    "mode": "metric",
    "formula": [
      "IoU = TP / (TP + FP + FN)"
    ],
    "refs": [
      1
    ]
  },
  {
    "title": "What each representation keeps",
    "tag": "Where do points first interact?",
    "body": "A voxel grid combines samples by cell. PointNet takes maxima across the cloud. PointNet++ and PointMLP first pool within local groups.",
    "mode": "recap",
    "formula": [],
    "refs": [
      2,
      3,
      4,
      5
    ]
  },
  {
    "title": "Tutorials and original papers",
    "tag": "Tutorials and original papers",
    "body": "The chair and worked numbers are original, synthetic teaching examples.",
    "mode": "refs",
    "formula": [],
    "refs": [
      0,
      1,
      2,
      3,
      4,
      5
    ]
  }
];
