// Presenter notes, timings, exercises, answers and sources for the 12 foundation slides
// (measurements and voxels), split from the original 36-slide lecture.json (release 1.1).
window.LECTURE = {
 "title": "Point Clouds: Measurements, Voxels and Surfaces",
 "slides": [
  {
   "title": "A point is a measurement with a frame",
   "minutes": 6,
   "notes": "Our running convention is a right-handed camera frame with x right, y down and z forward; later world coordinates will be explicitly named. A tensor row might contain xyz, intensity and an integer source ID, but the ID is bookkeeping rather than a model feature. Ask what lies behind the front surface of a chair. The correct answer is unknown from this view, not empty space. A synthetic surface sampler can see the back because it has access to a mesh; this is a different observation distribution. Use the opening two minutes to inspect the preserved chair primer and change its sample count; return here for four minutes on measurement frames and missing surfaces. The ACM tutorial provides the acquisition-to-representation framing. The supplied CVPR video is retained as contextual reading; its transcript and timestamps could not be verified, so no exact technical claim is attributed to a video moment. Next we turn a depth pixel into a metric coordinate.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "CVPR 2017 tutorial — supplied video; timestamp unverified",
     "https://www.youtube.com/watch?v=8CenT_4HWyY"
    ],
    [
     "ACM Multimedia 2019 tutorial — scope and acquisition overview",
     "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
    ],
    [
     "Preserved interactive chair primer",
     "primer/index.html"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Deproject a calibrated depth pixel",
   "minutes": 6,
   "notes": "Use two minutes for equations, two for substitution and two in the camera lab: change depth, pixel and pose. The lab uses f=520 pixels, so its off-axis numbers differ from this f=500 exercise. Assume zero skew, corrected lens distortion, fx=fy=500 pixels, and a depth image reporting axial distance. Subtracting the principal point gives offsets of 100 and 50 pixels; division by focal length gives slopes 0.2 and 0.1. Multiplying by two metres gives X=0.4 and Y=0.2. If raw depth is 2000 millimetres, divide by 1000 before this calculation. If a sensor instead supplies Euclidean ray range r, form q=((u−cx)/fx,(v−cy)/fy,1) and use p=rq/||q||. Treating r as Z incorrectly stretches oblique rays. Registration between colour and depth cameras also needs their relative extrinsics; identical pixel indices do not guarantee identical rays. Ask learners to predict the sign of X for a pixel left of the principal point. It is negative, which is legitimate geometry. Check calibration using a known plane or distance. We now have a point in the camera frame, ready for a rigid transform.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "Open3D PointCloud — create_from_depth_image equations",
     "https://www.open3d.org/docs/release/python_api/open3d.geometry.PointCloud.html"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Exercise: move a point between frames",
   "minutes": 8,
   "notes": "Use two minutes to demonstrate frame notation, three for individual calculation, two for pair checking and one for the reveal. Points are column vectors; an implementation storing N by 3 rows computes P_W=P_C Rᵀ+t. Write the first row multiplication explicitly: X_W=0·0.4−1·0.2+1=0.8. The second coordinate is 0.4 and the third stays 2. Rotating the normal gives (0,1,0), with no translation. The inverse subtracts t before multiplying by Rᵀ; reversing those operations gives the wrong answer. In homogeneous coordinates T has R in the upper-left block, t in the last column and bottom row (0,0,0,1). Composition requires matching frame names at the inner boundary. Ask whether this transform turns camera y-down coordinates into a conventional z-up world automatically. It does not: our example rotation is deliberately simple, and a real calibration must encode the actual axes. R must satisfy RᵀR=I and det(R)=+1. The next step checks that transformations and filtering preserve label correspondence.",
   "exercise": "8-minute activity: 2 min setup, 3 min compute, 2 min partner check, 1 min reveal. Find pW and nW, then recover pC from pW.",
   "answer": "pW=(0.8,0.4,2.0) m; nW=(0,1,0). Subtract t to obtain (−0.2,0.4,2), then Rᵀ gives (0.4,0.2,2).",
   "sources": [
    [
     "Open3D PointCloud — create_from_depth_image equations",
     "https://www.open3d.org/docs/release/python_api/open3d.geometry.PointCloud.html"
    ],
    [
     "ACM Multimedia 2019 tutorial — scope and acquisition overview",
     "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Keep coordinates, labels and IDs aligned",
   "minutes": 6,
   "notes": "Spend two minutes on the indexing contract, two finding a planted error, and two discussing audit logs. Assume each point has one semantic label and a stable source identifier. The deliberately bad implementation filters NaN coordinates but keeps the old label vector, then silently truncates it to the new length. Shapes now match, yet supervision is wrong. Have learners explain why a length assertion alone cannot catch this. Apply one index selection to every aligned field and inspect a few IDs before and after filtering. Duplicate positions require a declared policy: repeated observations can carry distinct timestamps or conflicting labels, so coordinate deduplication is not automatically label deduplication. Check units, handedness, implausible extents, RGB ranges and label vocabulary before training. An outlier filter can erase valid thin legs; record how many points each class loses. For object classification, centring and unit-radius scaling may be useful, but save the inverse transform. For metric detection, preserve dimensions needed by the target. Next we examine how sampling itself changes the evidence available to a learner.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "ACM Multimedia 2019 tutorial — scope and acquisition overview",
     "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
    ],
    [
     "Open3D PointCloud — create_from_depth_image equations",
     "https://www.open3d.org/docs/release/python_api/open3d.geometry.PointCloud.html"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Sampling changes which structures survive",
   "minutes": 7,
   "notes": "Allocate two minutes to the binomial model, three to reasoning about alternatives, and two to failure prediction. Here q is sampling probability mass, not necessarily physical area. Under independent sampling with replacement, the chance of missing the thin part is 0.99 raised to N. For 64 points this is about 0.526, despite a nonzero expected count. Expectations do not guarantee coverage. Without replacement from a finite cloud, use the corresponding hypergeometric probability instead. Farthest-point sampling encourages spatial coverage but can spend budget on an isolated outlier; random sampling reflects the input density and can undersample small structures. Neither reconstructs surfaces the sensor never saw. For a roughly front-facing surface and fixed angular beam spacing, area per sample grows approximately with range squared, although incidence angle and occlusion also matter. Ask whether doubling points by duplication adds geometric information. It does not, but it can change mean pooling or training batch statistics. Evaluate accuracy against retained count, distance and thin-part recall. The next slide prevents correlated observations from leaking across dataset splits.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "ACM Multimedia 2019 tutorial — scope and acquisition overview",
     "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Split by the unit that must generalize",
   "minutes": 7,
   "notes": "Use two minutes to distinguish points from independent examples, three to audit the table and two to specify a manifest. A million points from one room are not a million independently sampled rooms. Randomly splitting those points lets nearly identical geometry appear on both sides. For the standard ModelNet40 protocol, retain the official 9,843 training shapes and 2,468 test shapes; derive any validation subset only from training objects. For a custom deployment claim about new buildings, room-level separation may still be insufficient if rooms share a building, scanner and furniture. Choose the grouping unit before looking at scores. Store source IDs, split membership, preprocessing version and file hashes. Fit population normalization, class weights and thresholds using training data only. Per-object centring is a declared input transform rather than fitting a population statistic, but its suitability depends on the task. Ask learners to identify leakage when crops are cached before a random file split. The cache should inherit parent split membership. We now have trustworthy arrays and can choose how to represent them computationally.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "ACM Multimedia 2019 tutorial — scope and acquisition overview",
     "https://winstonhsu.info/pubs/learning-from-3d-point-cloud-data/"
    ]
   ],
   "module": "1. From measurements to trustworthy point sets"
  },
  {
   "title": "Exercise: floor is not integer truncation",
   "minutes": 8,
   "notes": "Use two minutes for floor indexing, three to solve, two in the voxel lab and one to reveal. Sweep cells/metre from 5 to 40; compare occupied and dense counts while the chair remains fixed. In three dimensions use v=floor((p−o)/s) componentwise, allowing different positive widths per axis. Do not cast a floating quotient directly to an integer if the language truncates toward zero. The point at −0.01 belongs to [−0.1,0), not [0,0.1). Negative world coordinates are perfectly valid; a finite array usually shifts its origin to the lower bound so valid array indices become nonnegative. With lower bound o and extent L, keep o≤p<o+L before indexing. A point exactly at the upper bound is outside under this half-open convention. Floating representation near a cell boundary requires a documented policy; indiscriminately adding epsilon moves genuine negative points across boundaries. Include the batch index in the coordinate key so equal spatial addresses from different clouds never merge. Have learners calculate one full address and then change the origin. Next we implement the many-to-one mapping and preserve its inverse for prediction recovery.",
   "exercise": "8-minute activity: 2 min setup, 3 min solve, 2 min live lab, 1 min reveal. For p=(−0.12,0.07,0.43) m and s=(0.1,0.1,0.1), find v at o=(0,0,0), then at o=(−0.2,0,0).",
   "answer": "At zero origin, v=(−2,0,4). At o=(−0.2,0,0), v=(0,0,4). Casting −1.2 to −1 is wrong; floor gives −2.",
   "sources": [
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  },
  {
   "title": "Scatter, reduce, then gather",
   "minutes": 6,
   "notes": "Use two minutes to execute the pipeline, two for gradients and two for mapping checks. Assume the voxelizer has returned unique integer coordinates and an inverse array indexing those coordinates. Scatter is a placement or indexed accumulation operation; the reduction rule determines whether we retain a sum, mean, maximum or learned descriptor. The two points in voxel zero have features 2 and 4, so their mean is 3. Gathering duplicates that mean back to both source rows. This is not an inverse of averaging: the original 2 and 4 cannot be recovered from 3 alone. If a loss on the two voxel means supplies gradients (6,2), the mean reduction sends (3,3,1,1) to the four input features. In contrast, if losses are computed after gather, repeated point contributions first accumulate at each voxel. Preserve original IDs through any sorting used to implement unique. Never average categorical class IDs; train with a declared voxel-label policy or compute losses on gathered point logits. We next quantify what spatial information and memory this representation trades away.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  },
  {
   "title": "Quantization bounds and the memory bill",
   "minutes": 6,
   "notes": "Spend two minutes deriving the error bound, two checking memory arithmetic and two discussing what the bound does not guarantee. If a point is replaced by its cell centre, each coordinate changes by at most half the cell width. Therefore its Euclidean displacement is at most one half of sqrt(sx²+sy²+sz²), or sqrt(3)s/2 for cubes. A lower-corner representative has a different, larger bound. Two arbitrarily close points can fall on opposite sides of a boundary, and two semantically different surfaces can share a voxel. A geometric displacement bound is not a classification-error bound. The dense tensor stores cell count times channels times four bytes; halving width creates eight times as many cells. Twenty thousand active cells use 2,560,000 feature bytes, plus coordinates, hash structures and kernel maps. Four int32 coordinates including batch add 320,000 bytes before other overhead. Training retains activations and gradients, so feature storage alone is not peak memory. Learned within-voxel offsets can preserve subvoxel information. Next we distinguish sparse storage from the actual convolution rule.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ],
    [
     "Submanifold Sparse Convolutional Networks — §§2–3, SC/VSC definitions",
     "https://arxiv.org/pdf/1706.01307"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  },
  {
   "title": "Sparse kernels need an activity rule",
   "minutes": 6,
   "notes": "Allocate two minutes to the stencil, two to output-set construction and two to a design discussion. The example is one-dimensional so the audience can enumerate every output site; the same rule applies to 3D offsets. A conventional sparse convolution emits an active output wherever the stencil meets an active input. Output site one receives contributions from both zero and two. A submanifold layer only evaluates outputs at existing input locations, so neither active point sees the other with this kernel. Repeating this specific operation cannot bridge their empty gap. Strided sparse layers or other changes of resolution can connect components and expand the receptive field. Sparsity refers to stored coordinates and rulebooks, not necessarily to numerical zeros after an activation. Runtime includes building coordinate maps and gathering irregular feature pairs, so fewer arithmetic operations need not imply lower latency. The historical paper calls the activity-preserving operation valid sparse convolution. Ask which rule a library's layer name actually implements. Original VoxelNet predates today's common sparse backbones; its learned sparse voxel list is subsequently densified.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "Submanifold Sparse Convolutional Networks — §§2–3, SC/VSC definitions",
     "https://arxiv.org/pdf/1706.01307"
    ],
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  },
  {
   "title": "VoxelNet: trace one occupied voxel",
   "minutes": 8,
   "notes": "Use three minutes to trace feature widths, two for padding semantics, two for a learner reconstruction and one for the answer. The seven input numbers consist of absolute xyz, reflectance and three offsets from the voxel's point centroid. They are not the now-common ten-channel encoding that also includes voxel-centre offsets. VFE-1 uses a 16-channel pointwise FC/BN/ReLU path. Its maximum over valid points is repeated for each point, then concatenated with that point's own vector, yielding 32 channels. VFE-2 repeats the pattern to yield 128. A final 128-channel point transform and max produce one vector per occupied voxel. Randomly cap each cell at 35 points for the car configuration. Mask padded slots so they do not supply fake observations; the paper resets their concatenated features to zero. For arbitrary signed features, a masked maximum needs negative infinity or an equivalent valid-point rule. Ask why concatenation doubles a VFE layer's internal width. Spatial interactions beyond the cell happen later. The next slide follows the dense volume into the detection head.",
   "exercise": "Within the 8-minute slide: after 5 min explanation, spend 2 min reconstructing VFE-1 widths and 1 min revealing the answer. With five valid points, what is pooled and what is concatenated?",
   "answer": "Five 7D records become five 16D vectors. Channelwise max gives one 16D vector, repeated five times; concatenation produces five 32D vectors. Padding to 35 does not change the valid-point maximum.",
   "sources": [
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  },
  {
   "title": "VoxelNet: height becomes BEV channels",
   "minutes": 6,
   "notes": "Spend two minutes deriving height sizes, two on the prediction target and two on memory and scope. The three middle convolutions have kernel size three, height strides two, one and two, and height padding one, zero and one. The output-length formula floor((D+2p−k)/stride)+1 gives 5, 3 and 2. Folding two height positions of 64 channels yields 128 BEV channels; it is a reshape, not another learned projection. The RPN combines three spatial scales and emits two anchor objectness scores plus seven offsets per anchor. These are detection outputs, not one semantic label per original point. This car network's dense input alone requires 128×10×400×352×4=720,896,000 bytes, or 687.5 MiB in float32. Peak training memory is larger. The original system is therefore a useful counterexample to treating every voxel network as a fully sparse CNN. We verified the architecture from the primary paper; no author-maintained original VoxelNet repository was verified, so no third-party port is presented as official. We next remove the grid and ask how a network can consume an unordered point array directly.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "VoxelNet arXiv v1 — §§2.1–2.3, §3.1, Figs. 2–4; car configuration",
     "https://arxiv.org/html/1711.06396v1"
    ]
   ],
   "module": "2. Voxel computation and the VoxelNet path"
  }
 ]
};
