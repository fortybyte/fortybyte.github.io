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
    "notes": "Explore the chair before advancing. Give the audience time to name it. All views are computed from our synthetic chair, built from sampled box surfaces. No sensor recorded these points. After this sequence, a listener can use a voxel index, a pooled feature or a neighborhood to identify where a model combines information. Assume familiarity with arrays and basic neural networks.",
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
    "notes": "A depth camera measures the first visible surface along each viewing ray. A single view can miss the back of a chair. Our synthetic cloud samples every part, so we can follow the same points as we change representations. The three rows shown are a subset. The vertical axis is z.",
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
    "notes": "Check units, axis directions and coordinate frames first. Remove nonfinite coordinates and apply the same selection to features and labels. The slider takes a prefix of a seeded random ordering. Keep absolute scale for metric tasks. For isolated shape classification, centering and unit-radius scaling may be appropriate. Save the transform to map results back. Pad and mask variable-length batches or pack clouds with batch IDs.",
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
    "notes": "Switch to two made-up coordinates so the arithmetic fits on screen. The workshop example uses origin (0,0,0) m. The gold sample at (0.12, 0.07, 0.43) m indexes (1,0,4). A point at (0.19,0.02,0.49) m shares the address. Occupancy records a hit, a count records how many, and a mean or learned feature can retain more information. The diagram shows the x–y slice for z index 4.",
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
    "notes": "For a fixed 1 m cube, reducing width from 10 cm to 5 cm increases a dense grid from 1,000 to 8,000 cells. Sparse formats store active indices and features. Empty cells need no feature storage, but indices and neighborhood searches have a cost. A voxel CNN combines neighboring cell features. VoxelNet learns a feature from points within an occupied voxel before processing across the grid.",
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
    "notes": "A linear layer mixes x, y and z or incoming feature channels. ReLU sets negative values to zero. A second layer combines the resulting channels. Sharing the weights means reordering the input rows simply reorders the output rows. The two example channels are illustrative values, not predictions from a trained network.",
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
    "notes": "These are toy outputs of a shared point MLP for three points. Give the audience four seconds to predict both maxima before advancing. Shuffling the rows changes where a winner is listed. A channelwise maximum only depends on the set of values in that column.",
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
    "notes": "The pooled vector is [0.9,0.8]. Classification maps the global vector to one set of class scores. In part segmentation, PointNet appends that vector to each point’s own feature to produce one prediction per point. Order invariance does not imply rotation invariance. PointNet’s optional learned transforms encourage alignment.",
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
    "notes": "PointNet++ samples centers, for example by farthest-point sampling, and groups neighbors by radius. Pool the learned features into one vector per center. Repeat over fewer centers and larger regions to describe larger parts. The radius slider shows Euclidean distance in meters. A small radius in a sparsely sampled cloud can leave few neighbors.",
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
    "notes": "Our two-feature example is illustrative. Adding [0.1,−0.2] to [0.4,0.7] gives [0.5,0.5]. When the update is zero, this block returns its input. Gradients have a direct path through the addition. A projection can match dimensions when widths change. Processing separate rows with a residual block still requires grouping or pooling to exchange information across points.",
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
    "notes": "PointMLP selects anchors by farthest-point sampling and gathers k nearest neighbors. Its geometric affine module normalizes and rescales local features. Pre-extraction learns within each grouped row, max pooling combines the neighbors, and post-extraction refines the resulting anchor feature. Repeating this stage builds a hierarchy. With fixed k, the physical radius can grow where samples are sparse.",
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
    "notes": "The colors are known part labels generated with the chair. They illustrate the desired output. They are not inferred by a trained model. For voxel predictions, keep each source point’s cell ID and gather the corresponding cell prediction. If several parts share a cell, one cell label cannot assign them different parts. After point sampling, nearest-neighbor interpolation is one baseline for points that were dropped.",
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
    "notes": "For leg intersection over union, the denominator is the union of predicted and reference leg points. Here 8/(8+2+1) ≈ 0.73. Report per-part IoU and state how missing classes are treated when averaging. Split by object or scene before taking crops, so related views stay in one split. Inspect thin parts separately and evaluate after mapping predictions back to the original points.",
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
    "notes": "Return to the thin leg in the opening. Coarse occupancy can merge it into neighboring structure. A pure global maximum can miss changes that leave winning activations intact. Local grouping lets the model describe an edge before pooling a larger region. A residual shortcut helps train feature transformations. The grouping rule determines which points contribute to them.",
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
    "notes": "The tutorials frame the representation choices and acquisition examples. The original papers supply the architecture details. All diagrams are computed or drawn specifically for this talk. No pretrained model was run. The HTML presentation includes links to both tutorials and all four papers.",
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
