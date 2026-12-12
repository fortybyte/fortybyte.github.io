// Presenter notes, timings, exercises, answers and sources for the 25 PointNet-arc slides,
// split from the original 36-slide lecture.json (release 1.1); measurements and voxels moved
// to the companion deck point-cloud-foundations.
window.LECTURE = {
 "title": "PointNet and Its Descendants",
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
   "module": "Opening"
  },
  {
   "title": "One shared MLP, applied to every row",
   "minutes": 6,
   "notes": "Use two minutes to name tensor axes, two to trace one point and two to count shared parameters. Assume input rows are xyz only and omit singleton convolution axes. A shared affine map from three to 64 channels has 3×64 weights and 64 biases, independent of how many points are present. Applying it to 1024 rows does not create 1024 separate networks. In a tensor library it can be implemented with a pointwise convolution after transposing axes, but the operation mixes channels rather than spatial neighbors. Before max pooling, every output row still corresponds to an input point. Pooling over points returns one value per feature channel; pooling over channels would solve a different problem. Ask learners to identify which dimension disappears at the fourth stage. Batch normalization and nonlinearities accompany the hidden transforms; the final classifier emits logits for cross-entropy. The global vector is a learned summary, not a reconstructed occupancy grid. The two transform networks also consume sets. Next we inspect what those transforms learn and what their regularizer does not guarantee.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet — §§4.2–4.3, Fig. 2, Table 5",
     "https://arxiv.org/pdf/1612.00593"
    ],
    [
     "PointNet official code — models/pointnet_cls.py, get_model/get_loss",
     "https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "T-Nets learn alignment, not exact invariance",
   "minutes": 7,
   "notes": "Allocate two minutes to the auxiliary network, two to the penalty, two to its limits and one to a numerical check. A classification T-Net uses shared widths 64,128,1024, max pooling and dense widths 512,256 before predicting the matrix entries. Identity-biased initialization starts close to preserving the input. The 3×3 matrix acts on coordinates; the 64×64 matrix acts on learned features whose channels need not represent physical axes. Orthogonality limits distortion but permits reflection, and a soft penalty permits nonorthogonality. It therefore does not guarantee rotation invariance or calibrated registration. For the two-dimensional example, squaring the nonzero diagonal difference gives nine. The paper writes a squared Frobenius penalty. The official classification code uses tf.nn.l2_loss, meaning half the sum of squared entries over the whole batch, multiplied by 0.001; it does not average that term over batch size. A port that averages must reconsider the coefficient. Ask what happens if A collapses all features to zero: the identity term makes the penalty nonzero. Next we prove the exact invariance that max pooling actually supplies.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet — §§4.2–4.3, Fig. 2, Table 5",
     "https://arxiv.org/pdf/1612.00593"
    ],
    [
     "PointNet official code — models/pointnet_cls.py, get_model/get_loss",
     "https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py"
    ],
    [
     "PointNet official code — models/transform_nets.py, input_transform_net and feature_transform_net",
     "https://github.com/charlesq34/pointnet/blob/master/models/transform_nets.py"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "Exercise: max pooling and critical points",
   "minutes": 8,
   "notes": "Use two minutes for the proof, three to solve, two in the PointNet lab and one to reveal. The lab has a separate five-point, four-channel example: delete and restore a winner, then create a tie. Let P be any row permutation and h a fixed shared point function. Then h(PX)=P h(X), and max over rows ignores the row order, so g(PX)=g(X). The classification head therefore receives the same vector. In this matrix, A supplies channel two and B supplies channels one and three. Removing C leaves the descriptor unchanged; removing B does not. Choosing one maximizing point per channel gives a critical set with at most the descriptor width in points, potentially fewer when one point wins multiple channels. This argument holds for the stated fixed point features. Recomputing a data-dependent T-Net or training-mode batch statistics after deleting points can change those features, so avoid extending the toy proof to every full-network deletion. Duplicates leave a fixed max unchanged, but an outlier with feature (9,0,0) changes it. Translation and rotation can also change learned features. Next we keep point identities while adding the global summary for segmentation.",
   "exercise": "8-minute activity: 2 min proof, 3 min solve, 2 min live lab, 1 min reveal. Compute max after ordering C,A,B; delete C; delete B; then add D=(9,0,0). Identify a minimal critical set.",
   "answer": "Permuting gives (3,4,5). Deleting C preserves it. Deleting B gives (2,4,1). Adding D to the full set gives (9,4,5). {A,B} is minimal for the original matrix.",
   "sources": [
    [
     "PointNet — §§4.2–4.3, Fig. 2, Table 5",
     "https://arxiv.org/pdf/1612.00593"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "Classification and segmentation need different heads",
   "minutes": 6,
   "notes": "Use two minutes to contrast outputs, two to reconstruct the concatenations and two to discuss equivariance. A classifier collapses point identity, while a segmenter must retain an output row for each input row. Broadcasting the global vector does not give every point the same prediction because each row also carries distinct local features. For the main-paper diagram, 64 plus 1024 is 1088. The released part-segmentation network is a different, larger configuration: local widths 64,128,128,512,2048 sum to 2880; adding a 2048-dimensional global descriptor and a 16-dimensional known object-category vector gives 4944. Its feature transform is 128×128, not the classifier's 64×64 transform. ShapeNet part output uses 50 part labels, with category-valid part choices handled by the protocol. Do not silently substitute the schematic dimensions when reproducing that code. With shared point operations and invariant global context, permuting input points permutes output labels in the same way: this is equivariance. Classification uses object cross-entropy; segmentation averages valid point cross-entropies under an explicit point/instance weighting policy. Next we trace how training gradients reach those shared weights.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet — §§4.2–4.3, Fig. 2, Table 5",
     "https://arxiv.org/pdf/1612.00593"
    ],
    [
     "PointNet official code — part_seg/pointnet_part_seg.py, get_model",
     "https://github.com/charlesq34/pointnet/blob/master/part_seg/pointnet_part_seg.py"
    ],
    [
     "PointNet official code — models/pointnet_cls.py, get_model/get_loss",
     "https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "Max routes gradients; shared weights accumulate",
   "minutes": 6,
   "notes": "Allocate two minutes to backpropagation, two to historical settings and two to training diagnostics. Use the previous matrix with upstream gradient (1,2,3). The direct max route sends (0,2,0) to A and (1,0,3) to B, while C gets zeros from that route. Earlier dependencies through normalization or transforms can create additional paths, and segmentation has a local path that bypasses global max. Ties are nondifferentiable. PyTorch amax, used by our trial, splits gradients equally; max(dim) routes them through the selected index. For [2,2,1], these give [0.5,0.5,0] and [1,0,0]. The official PointNet training script defaults to 1024 points, batch 32, Adam at 0.001 and 250 epochs. Its staircase multiplier is 0.7 every 200,000 processed examples, with a 0.00001 floor. The code value takes precedence over a stale help string. BN decay rises from 0.5 toward 0.99 on a related example-count schedule; the classifier uses dropout keep probability 0.7. These are historical settings, not our later proposed baseline. Diagnose a tiny-subset overfit before a long run. Next we examine whether alignment helped in the reported controlled study.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet official code — train.py, defaults and learning-rate/BN schedules",
     "https://github.com/charlesq34/pointnet/blob/master/train.py"
    ],
    [
     "PointNet official code — models/pointnet_cls.py, get_model/get_loss",
     "https://github.com/charlesq34/pointnet/blob/master/models/pointnet_cls.py"
    ],
    [
     "PyTorch amax — tie gradients versus max(dim)",
     "https://docs.pytorch.org/docs/2.9/generated/torch.amax.html"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "Reported comparison: alignment needs regularization",
   "minutes": 7,
   "notes": "Spend two minutes reading the plot, two calculating differences, two discussing validity and one linking to hierarchy. This is a reported evaluation, not a run performed for this lecture. The benchmark uses the official ModelNet40 object split, with xyz input rather than extra normals. No transform to input transform improves overall accuracy by 0.8 percentage points. The unregularized feature transform is 0.2 points below the no-transform baseline; adding its regularizer raises that variant by 0.5 points. Combining the transforms reaches 89.2, a 2.1-point increase over the baseline. These differences are not relative percentage gains. The table does not provide run-level uncertainty, so avoid claiming significance or predicting a precise gain on a new sensor dataset. Ask learners which row isolates the regularizer most directly: compare the two feature-only rows. Comparing no transform with both changes more than one component. This lesson will recur when we read PointNeXt's cumulative recipe changes. PointNet's shared point encoding is elegant, but it does not explicitly build metric neighborhoods. The next module introduces that local structure.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet — §5.2, Table 5; ModelNet40 transform ablation",
     "https://arxiv.org/pdf/1612.00593"
    ]
   ],
   "module": "1. PointNet: symmetry, features and gradients"
  },
  {
   "title": "Exercise: farthest from the selected set",
   "minutes": 8,
   "notes": "Use two minutes to define the recurrence, three for individual selection, two for discussion and one for correction. Maintain d_i as the minimum distance from candidate i to any selected centre. Each iteration selects argmax d_i, then updates every d_i using the new centre. With coordinates 0,1,4,5,10 and seed zero, the next centre is ten; after that, five has minimum distance five and must be selected next. The table shows the correct evolving distances after each selection. Contrast this with choosing the point farthest from only the most recent centre: after selecting ten, that mistaken rule would return toward zero rather than cover the gap. Squared distances produce the same ordering and avoid square roots. A naive implementation costs roughly N times the number of selected centres, with one running distance per point. Initialization and tie-breaking can depend on ordering, so FPS is not automatically permutation invariant in every implementation. Isolated noise can attract centres. Ask learners to identify the final tie before revealing the fourth centre. Next we define which neighboring points each centre gathers.",
   "exercise": "8-minute activity: 2 min setup, 3 min select centres, 2 min compare, 1 min reveal. Start at 0 in {0,1,4,5,10}. Recover the next two centres and the fourth under smallest-coordinate tie breaking.",
   "answer": "FPS chooses 0,10,5. After {0,10}, nearest-selected distances are [0,1,4,5,0], so 5 wins. After {0,10,5}, they are [0,1,1,0,0]. The fourth centre is 1 under the stated tie rule.",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "PointNet++ official code — utils/pointnet_util.py, grouping and propagation",
     "https://github.com/charlesq34/pointnet2/blob/master/utils/pointnet_util.py"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "Radius and kNN encode different assumptions",
   "minutes": 6,
   "notes": "Use two minutes on the table, two on implementation and two in the neighbors lab. Reduce right-side density and compare fixed radius with fixed k. The lab uses r=0.36 and k=12, distinct from this table. Here the query itself is excluded to expose empty neighborhoods. In PointNet++ the sampled centre belongs to the cloud, so including it normally guarantees at least one neighbor for a positive radius. Real kernels cap the number of neighbors and pad short groups, often by repeating a valid index. A max reducer ignores exact duplicate values, but averages and batch statistics can be altered by repetition. For a general implementation, track a valid mask and define empty-group behavior explicitly. kNN's second sparse neighbor is 0.60 metres away, much farther than the radius support. That may join opposite sides of an object or mix unrelated surfaces. A ball query keeps a comparable metric scale across densities, provided coordinates retain comparable scale. Ask how changing metres to millimetres without changing the radius affects this table: almost every intended neighbor disappears. Also specify whether the kernel returns nearest neighbors or simply the first qualifying indices when capped. Next we turn a neighborhood into a learned local descriptor.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "PointNet++ official code — utils/pointnet_util.py, grouping and propagation",
     "https://github.com/charlesq34/pointnet2/blob/master/utils/pointnet_util.py"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "Set abstraction keeps a local coordinate frame",
   "minutes": 7,
   "notes": "Allocate three minutes to the trace, two to coordinate frames and two to reconstructing a width. The coordinates are normalized object coordinates, so radius 0.2 is not 20 centimetres. At SA1, subtract each centre from its neighbors, then apply shared point transforms and pool over K. At SA2, each neighbor contributes three relative coordinates plus 128 features from the preceding abstraction, giving 131 input channels. The global grouping combines xyz with 256 features, giving 259. Coordinates and learned features travel together but remain separate conceptual arrays. Subtracting a centre cancels a common translation: (p+t)−(c+t)=p−c. It does not cancel rotation: R(p−c) is generally different from p−c. This is a translated local frame, not an estimated local orientation or a guaranteed rotation invariant descriptor. Neighborhoods can overlap, so a point can contribute to several regional descriptors. Ask learners why learned feature channels cannot replace coordinates for a metric radius query without redefining the metric. The next slide uses several radii at the same centre to address density variation.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ official code — models/pointnet2_cls_ssg.py, get_model",
     "https://github.com/charlesq34/pointnet2/blob/master/models/pointnet2_cls_ssg.py"
    ],
    [
     "PointNet++ official code — utils/pointnet_util.py, grouping and propagation",
     "https://github.com/charlesq34/pointnet2/blob/master/utils/pointnet_util.py"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "MSG trains across scales and missing points",
   "minutes": 7,
   "notes": "Use two minutes to sum channel widths, two on dropout, two on a controlled comparison and one on cost. Each radius has its own local MLP; the output widths sum to 64+128+128=320. Concatenation lets subsequent layers learn how to use evidence from different scales; it is not an explicit attention gate unless one is added. Random input dropout chooses one probability per cloud and then samples point retention. Keeping the probability below one reduces empty-set risk but does not mathematically rule out all points being dropped, so a robust implementation retains a fallback point or masks the case. SSG uses one radius per level; MSG spends more neighborhood computation to expose several supports. To study density robustness, compare SSG, SSG with dropout, MSG, and MSG with dropout under matched sampling and training budgets. Evaluate several fixed retained counts and structured occlusions separately. Randomly dropping independent points does not reproduce every sensor's range and visibility pattern. Ask which branch might retain useful context when the smallest ball contains very few distinct points. Next we recover predictions at the fine resolution.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ official code — models/pointnet2_cls_msg.py, get_model",
     "https://github.com/charlesq34/pointnet2/blob/master/models/pointnet2_cls_msg.py"
    ],
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "Interpolate features, then recover local detail",
   "minutes": 6,
   "notes": "Spend two minutes explaining interpolation, two calculating the example, one checking the kernel and one discussing boundaries. The inverse squared distances are 1, one quarter and one quarter; dividing by their sum 1.5 gives the displayed weights. Multiplying by features yields four. A fine-resolution skip feature carries detail unavailable in the coarse summary, so concatenation followed by a shared MLP can refine a boundary. It cannot guarantee recovery of a structure already absent from every input. Handle zero distances by copying the coincident feature or by a documented epsilon rule; if several coarse points coincide, define the tie policy. A porting trap is confusing distance with squared distance. The original three-neighbor kernel returns squared Euclidean distances, and the propagation utility takes their reciprocal, agreeing with the paper's p=2 formula. Squaring the returned value again would produce fourth-power weighting. These weights interpolate feature vectors, not integer labels. Ask learners to calculate the output before revealing it. We next compare published classification results while checking whether input features and point budgets match.",
   "exercise": "Within 6 minutes: 2 min explanation, 2 min calculate weights and f̂, 2 min debrief. Use d=(1,2,2), f=(2,8,8), and inverse-square weights.",
   "answer": "Unnormalized weights are (1,0.25,0.25); normalized weights are (2/3,1/6,1/6). The interpolated feature is 4. This is a toy calculation, not an experimental score.",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "PointNet++ official code — utils/pointnet_util.py, grouping and propagation",
     "https://github.com/charlesq34/pointnet2/blob/master/utils/pointnet_util.py"
    ],
    [
     "PointNet++ official kernel — tf_interpolate.cpp, threenn_cpu squared distances",
     "https://github.com/charlesq34/pointnet2/blob/master/tf_ops/3d_interpolation/tf_interpolate.cpp"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "Reported comparison: hierarchy and input budget",
   "minutes": 6,
   "notes": "Allocate two minutes to the protocol, two to the comparison and two to choosing a follow-up experiment. These are reported paper values, not measurements produced here. The matched xyz rows improve from 89.2 to 90.7, an increase of 1.5 percentage points. The final row reaches 91.9 but introduces normals and increases the point count to 5000; attributing the extra 1.2 points solely to normals is unsupported. Keep the source label Ours rather than silently assigning an unverified SSG or MSG identity to that table row. The vanilla baseline is 87.2 in this paper, whereas the prior PointNet transform table listed 87.1 for its own no-transform setting; do not silently merge independently reported baselines. Ask learners to propose the missing factorial experiment: use 1024 and 5000 points, each with and without normals, holding the architecture and recipe fixed. Inspect density shift separately from clean accuracy. The paper's dropout figure supports a robustness discussion, but we do not invent precise values by reading a curve. Next we examine whether local processing needs a complicated geometric operator.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ — §4.1, Table 2; point counts and normals protocol",
     "https://arxiv.org/pdf/1706.02413"
    ]
   ],
   "module": "2. PointNet++: neighborhoods and density"
  },
  {
   "title": "Exercise: derive the residual gradient",
   "minutes": 8,
   "notes": "Use two minutes for derivation, three for calculation, two in the residual lab and one to reveal. Set alpha to zero, then one; compare analytic Jv with finite differences. Its two-dimensional example differs from this scalar exercise. Assume equal input and output widths and no normalization in this teaching block. The forward values are a=6, h=6 and y=5, giving loss 12.5 and upstream gradient g=5. Reverse the branch: gradient into h is W2ᵀg=2.5, the positive ReLU passes it unchanged, and W1ᵀ returns 7.5 to x. The shortcut adds another five, giving 12.5. Parameter gradients are ∂L/∂W2=ghᵀ and ∂L/∂W1=(D W2ᵀg)xᵀ. A projected shortcut replaces the identity when widths differ. PointMLP's released block also has BN and an activation after addition: an output ReLU gate multiplies both routes, and BN has its own Jacobian. Thus the simplified identity argument is conditional, not a proof against vanishing or exploding gradients. Ask what happens if the branch Jacobian nearly equals minus identity. Next we study the normalization applied before those residual blocks.",
   "exercise": "8-minute activity: 2 min derivation, 3 min compute, 2 min live lab, 1 min reveal. Calculate all five requested quantities and identify the shortcut contribution.",
   "answer": "y=5; L=12.5; ∂L/∂x=12.5=5+7.5; ∂L/∂W1=5; ∂L/∂W2=30. Bias gradients are 2.5 and 5 if requested. These values assume active ReLU and no BN/output ReLU.",
   "sources": [
    [
     "PointMLP official code — LocalGrouper, residual blocks, pointMLP factory",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/models/pointmlp.py"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "Geometric affine: name every reduction axis",
   "minutes": 7,
   "notes": "Allocate two minutes to the axes, two to the equation/code difference, two to invariance limits and one to a comprehension check. B indexes clouds, S sampled centres, K neighbors and C learned channels. The base factory selects anchor normalization: subtract the sampled centre's feature vector from every grouped neighbor feature. This is feature space, not a claim that the operation always subtracts xyz. Its use_xyz flag is false after the initial coordinate embedding. The paper's displayed formula is a root mean square of offsets over all groups, neighbors and channels for one cloud. The released code calls torch.std on the flattened offsets, which subtracts their scalar mean and uses the default sample correction. These are generally different, especially when anchor offsets have nonzero mean. Do not normalize separately per neighborhood or per channel, and do not include the batch axis. The learned affine parameters remain channel-specific even though the denominator is shared. This operation does not make arbitrary data Gaussian or guarantee rotation invariance. Ask learners how many denominators exist for B=8: eight. Next we calculate both statistics on the same tiny input.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointMLP, arXiv v1 — §3.3 Eq. 5; §§4.2–4.3, Tables 4–5",
     "https://arxiv.org/pdf/2202.07123v1"
    ],
    [
     "PointMLP official code — LocalGrouper, residual blocks, pointMLP factory",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/models/pointmlp.py"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "A four-number normalization audit",
   "minutes": 6,
   "notes": "Spend two minutes constructing offsets, two calculating the statistics and two interpreting the result. The first neighbor equals the anchor, so it contributes two zero offsets. The second contributes two and four. Squared offsets sum to twenty, producing the paper RMS sqrt(5). For the released statistic, subtract mean 1.5 from all four numbers: squared deviations sum to 2.25+2.25+0.25+6.25=11, then divide by three and take a square root. The epsilon in the implementation changes the shown values only beyond the displayed precision. Crucially, the numerator remains the anchor offset; the code does not replace it with the scalar-centred offset even though std internally centres its calculation. The normalized offsets therefore need not have zero mean. Channelwise alpha and beta can adapt scales and shifts but do not erase a protocol difference automatically. Include both zero-offset and nonzero-mean cases in a reproduction audit. The centre feature is concatenated back after affine normalization, preserving an absolute feature reference. Next we locate this operation inside the complete released base architecture.",
   "exercise": "Within the 6-minute slide: 2 min setup, 2 min compute RMS and sample std, 2 min reveal. Why does the code denominator differ from sqrt(mean(Δ²))?",
   "answer": "RMS=sqrt(5)=2.23607. Sample std=sqrt(11/3)=1.91485 because std subtracts the scalar mean 1.5 and divides by M−1=3. The numerator still uses Δ, not Δ−1.5.",
   "sources": [
    [
     "PointMLP, arXiv v1 — §3.3 Eq. 5; §§4.2–4.3, Tables 4–5",
     "https://arxiv.org/pdf/2202.07123v1"
    ],
    [
     "PointMLP official code — LocalGrouper, residual blocks, pointMLP factory",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/models/pointmlp.py"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "Trace the official PointMLP base factory",
   "minutes": 7,
   "notes": "Use three minutes for the stage trace, two for pre/post semantics and two for implementation checks. Input coordinates arrive as B×3×1024 in the released model and are embedded to 64 channels. Each stage halves the centre count with FPS and doubles output width. Coordinate kNN gathers 24 neighbors, including the centre when selected by the distance query. The normalized neighbor features concatenate with repeated, unnormalized anchor features, giving 2C input channels. A transfer projection maps them to the stage width. Two residual blocks run independently on grouped point features before max over K; two more run pointwise on the resulting centre features after max. Post blocks do not introduce new edges between centres; the following grouping stage does that. The factory overrides constructor defaults to k=24, use_xyz=False, normalize=anchor and bias=False. XYZ still controls sampling and neighborhoods and was used by the embedding. Finally, global max over 64 centres gives 1024 channels and the classifier emits 40 logits. Ask which tensor could dominate memory: the B×S×K×2C grouping is a strong candidate. Next we separate similarly named residual MLP models.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointMLP official code — LocalGrouper, residual blocks, pointMLP factory",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/models/pointmlp.py"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "PointMLP is not image ResMLP",
   "minutes": 6,
   "notes": "Allocate two minutes to model identity, two to a geometry failure example and two to proposing a diagnostic. ResMLP: Feedforward Networks for Image Classification is the named image architecture by Touvron and colleagues. Its learned patch mixing assumes a fixed token arrangement; arbitrarily permuting patches without corresponding changes to that operation changes the computation. PointMLP instead queries neighbors using coordinates and reduces grouped features symmetrically, although ties and sampling details still deserve auditing. A shared residual MLP alone does not encode which points interact. Imagine a chair leg with only two retained samples and a kNN group requiring 24 neighbors. Many neighbors may lie on the seat or background; the model's operator remains defined but its intended local support has changed. This is a proposed failure mechanism, not a published error rate. Measure neighbor radii and boundary-crossing rates alongside classification accuracy under thinning. Another diagnostic removes residual shortcuts while preserving block widths, then monitors optimization and gradients. Parameter count or FLOPs alone cannot predict latency because neighborhood indexing and memory traffic matter. Next we inspect a published component ablation with its exact task and uncertainty.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "ResMLP: Feedforward Networks for Image Classification — §2, Fig. 1",
     "https://arxiv.org/pdf/2105.03404"
    ],
    [
     "PointMLP, arXiv v1 — §3.3 Eq. 5; §§4.2–4.3, Tables 4–5",
     "https://arxiv.org/pdf/2202.07123v1"
    ],
    [
     "PointMLP official code — LocalGrouper, residual blocks, pointMLP factory",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/models/pointmlp.py"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "Reported comparison: which PointMLP parts help?",
   "minutes": 6,
   "notes": "Spend two minutes reading variants, two comparing differences and two discussing reproduction. Table 5 reports overall accuracies 82.8±0.0 without pre-extraction, 84.7±0.2 without post-extraction, 81.5±1.4 without affine, and 85.4±0.3 for the full model. These are percentages with the displayed run variation, not confidence intervals; zero after rounding is not zero uncertainty. The surrounding ScanObjectNN protocol uses the hardest PB_T50_RS split, 1024 points, SGD, batch 32 and 200 epochs without voting; §4.2 explicitly reports four runs for its main comparison. The component table itself does not restate a separate run count, so we do not invent one. Removing affine costs 3.9 percentage points here. Ask whether this isolates pure normalization: the affine module includes centring, scaling and learned parameters, so further ablations are needed to separate them. The values belong to the verified arXiv v1 table; later summaries may carry different uncertainty. Use the released code's statistic when reproducing that implementation and label a paper-formula variant separately. Our final module turns these observations into a controlled experimental plan.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointMLP v1 — §§4.2–4.3, Table 5; ScanObjectNN component ablation",
     "https://arxiv.org/pdf/2202.07123v1"
    ]
   ],
   "module": "3. Residual point MLPs and geometric affine"
  },
  {
   "title": "Two protocols: reproduction and a learner baseline",
   "minutes": 6,
   "notes": "Spend two minutes defining reproduction, two reading L1 and two writing a run manifest. L1 is an instructor-proposed experiment, not a claimed reproduction of the 2017 scores. Use the SSG dimensions already specified. Define the validation manifest once by seed-zero shuffling within each class and reserving max(1,floor(0.1n_class)) objects; share it across all runs. Sample 1024 points without replacement from each stored training cloud each epoch. Validation and test use one saved seed-zero subset per object; no voting. Normalize each full stored cloud once before any subset selection: subtract its centroid and divide by maximum radius, rejecting degenerate clouds. Keep dropout and BN behavior fixed across variants, including dropping incomplete training batches and retaining all evaluation objects. Let lr(e)=1e−5+(0.001−1e−5)(1+cos(πe/100))/2 for e from zero to 100. A reproduction track pins source revision, data hashes, historical recipe and evaluation script; run its original trial count, report every seed and explain score gaps. For example, the verified PointMLP ModelNet40 code uses SGD momentum 0.9, weight decay 0.0002, batch 32, 300 epochs and cosine 0.1→0.005. Its test-based checkpoint selection must be disclosed, not silently relabeled validation. Next we specify the operational details that make L1 usable.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet++ official code — models/pointnet2_cls_ssg.py, get_model",
     "https://github.com/charlesq34/pointnet2/blob/master/models/pointnet2_cls_ssg.py"
    ],
    [
     "PointNet official code — train.py, defaults and learning-rate/BN schedules",
     "https://github.com/charlesq34/pointnet/blob/master/train.py"
    ],
    [
     "PointMLP official code — classification_ModelNet40/main.py, parse_args/main",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/main.py"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  },
  {
   "title": "Training habits are part of the method",
   "minutes": 7,
   "notes": "Use two minutes on augmentation consistency, two on training state, two on diagnostics and one on the handoff. L1 assumes normalized, y-up ModelNet objects and uses only the listed yaw and isotropic scale after centring; keep this assumption in the manifest. For column-vector normals, a rigid rotation uses Rn. Under a general invertible linear transform A, use normalize(A⁻ᵀn), and recompute normals if nonrigid point jitter invalidates them. Point labels follow selections and permutations; semantic IDs usually survive a valid geometric transform, while box positions, dimensions and headings must transform with detection data. L1 uses float32 and PyTorch-convention BN momentum 0.1, epsilon 1e−5. Seed data-loader workers as well as the model. Save optimizer, scheduler, BN buffers and random states when resuming. Deterministic flags do not guarantee every neighborhood kernel is deterministic, so record versions and observed variation. First overfit a tiny training subset, inspect per-class errors, and log loss, gradient norms and peak allocated memory. Gradient accumulation changes effective optimization batch but not BN's instantaneous statistics. Class mean accuracy averages class recalls; if weighting losses, estimate weights from training only and label the variant. Next we see published evidence that training choices can substantially change an architectural baseline.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNet official code — train.py, defaults and learning-rate/BN schedules",
     "https://github.com/charlesq34/pointnet/blob/master/train.py"
    ],
    [
     "PointMLP official code — classification_ModelNet40/main.py, parse_args/main",
     "https://github.com/ma-xu/pointMLP-pytorch/blob/main/classification_ModelNet40/main.py"
    ],
    [
     "PointNeXt — §§3.2, 4, 4.4.1; Tables 1, 2, 4, 5",
     "https://proceedings.neurips.cc/paper_files/paper/2022/file/9318763d049edf9a1f2779b2a59911d3-Paper-Conference.pdf"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  },
  {
   "title": "Reported comparison: the recipe changes the baseline",
   "minutes": 6,
   "notes": "Allocate two minutes to reading the cumulative sequence, two to arithmetic and two to interpreting control. These are reported evaluations from PointNeXt, not L1 results. The authors report three-run mean and standard deviation for their classification protocol. Moving from 77.9 to 86.1 is an 8.2-percentage-point improvement without the later architecture changes. The intervening recipe includes resampling, removing jitter, appending height, scaling and label smoothing before optimizer and schedule changes. The table's SGD row is an alternative optimizer trial; the cosine row follows the chosen AdamW path, so its +0.5 must not be subtracted from the rejected SGD value. The baseline uses xyz input while height is derived as an extra feature; disclose that representation detail. This is evidence that recipe matching matters, not proof that every sequential increment transfers independently to another model. The official PointNeXt-S configuration uses a 32-channel stem, radius 0.15, 32 neighbors and normalized relative positions. Larger PointNeXt variants add inverted residual MLP blocks; S is the small configuration without those extra blocks. Next we evaluate outputs at the observations the task actually asks us to label.",
   "exercise": "",
   "answer": "",
   "sources": [
    [
     "PointNeXt — §§4.2, 4.4.1, Tables 2 and 4; cumulative ScanObjectNN study",
     "https://proceedings.neurips.cc/paper_files/paper/2022/file/9318763d049edf9a1f2779b2a59911d3-Paper-Conference.pdf"
    ],
    [
     "PointNeXt official config — cfgs/scanobjectnn/pointnext-s.yaml",
     "https://github.com/guochengqian/PointNeXt/blob/master/cfgs/scanobjectnn/pointnext-s.yaml"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  },
  {
   "title": "Evaluate on original points, then compute mIoU",
   "minutes": 7,
   "notes": "Spend two minutes restoring predictions, three calculating metrics and two auditing edge cases. Preserve the inverse voxel map or source IDs from preprocessing. Gather voxel logits to all original points, or interpolate from sampled representatives using a declared rule. For overlapping crops, average logits or probabilities according to a fixed protocol before a single argmax; avoid counting the same original point multiple times. Never interpolate integer class IDs. If points were excluded as invalid, state the dataset's ignore mask and report prediction coverage. For class A, TP=80, FN=20 and FP=10, giving IoU=80/(80+20+10). For B, the denominator is 90+10+20. Mean the two class IoUs to obtain 73.8636%, while overall accuracy is 85%. Specify treatment of classes with zero union and aggregate confusion counts over the intended split before class averaging unless the benchmark prescribes another definition. Shape-part instance-average and class-average IoU are different metrics again. Historical PointNet++ ScanNet evaluation used voxel labeling, so do not relabel it original-point mIoU. Next we distinguish variation across seeds from variation across objects and scenes. Mapping check: voxel logits [[3,1],[0,2]] with inverse [1,0,1,0] give original-point labels [B,A,B,A]. Sorting points without restoring IDs corrupts this correspondence.",
   "exercise": "Within 7 minutes: 2 min mapping explanation, 3 min compute IoUs and OA, 2 min reveal. Use the two true-class rows; identify TP, FP and FN for each class.",
   "answer": "A: TP80, FP10, FN20, IoU=72.7273%. B: TP90, FP20, FN10, IoU=75%. mIoU=73.8636%; OA=85%. Counting only sampled representatives would be a different evaluation.",
   "sources": [
    [
     "PointNet++ — §§3.2–3.4, §4.1, Table 2 and Fig. 4",
     "https://arxiv.org/pdf/1706.02413"
    ],
    [
     "PointNet++ official code — utils/pointnet_util.py, grouping and propagation",
     "https://github.com/charlesq34/pointnet2/blob/master/utils/pointnet_util.py"
    ],
    [
     "PointNeXt — §§3.2, 4, 4.4.1; Tables 1, 2, 4, 5",
     "https://proceedings.neurips.cc/paper_files/paper/2022/file/9318763d049edf9a1f2779b2a59911d3-Paper-Conference.pdf"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  },
  {
   "title": "Measured trial: order symmetry is not pose robustness",
   "minutes": 6,
   "notes": "Allocate one minute to the dataset, two to the learning curves, two to endpoints, and one to interpretation. These are measured synthetic results, not numbers from ModelNet40 or ScanObjectNN. Each object has 96 area-weighted samples from a rod or plate surface, centered and normalized by maximum radius. Train, validation and test use separately seeded object generation. Initialization and batch order are paired across augmentation conditions. The only intervention is fresh Haar-uniform rotation during training; evaluation rotations remain fixed. The model has no T-Net, batch normalization, dropout or scheduler. Explain that validation accuracy may fluctuate even while training cross entropy declines: they measure different distributions and objectives. Open the training laboratory and scrub epochs; the test endpoint must stay fixed because evaluation uses epoch 24, not the selected slider epoch. Rotated test means: 66.15% without augmentation and 97.05% with SO(3); mean paired gain 30.90 percentage points, sample SD 2.57 pp across three seeds. Reversing point order changes no recorded logits, but without augmentation rotated accuracy falls sharply. This separates permutation symmetry from rotation robustness. Three seeds and two synthetic classes cannot establish broad benchmark performance. Hand off to the paired analysis and transfer exercise.",
   "exercise": "Before opening the lab, predict whether reversing point order and rotating coordinates should have the same effect.",
   "answer": "Reordering preserves a shared pointwise MLP followed by max. Rotating changes the pointwise features; max pooling alone gives no rotation guarantee. Recorded reversal logit deltas are zero in all six runs.",
   "sources": [
    [
     "Measured trial protocol and model",
     "lab/train.py"
    ],
    [
     "All six measured endpoints",
     "lab/results/results.json"
    ],
    [
     "144 epoch records",
     "lab/results/curves.csv"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  },
  {
   "title": "Exercise: paired gains and a point-count transfer",
   "minutes": 8,
   "notes": "Use two minutes for individual calculation, two for paired discussion, two for transfer prediction and two for the solution. Ask learners to subtract each unaugmented result from its matched augmented result before calculating the mean. Rotated test means: 66.15% without augmentation and 97.05% with SO(3); mean paired gain 30.90 percentage points, sample SD 2.57 pp across three seeds. The sample standard deviation describes variation across three paired training seeds on one fixed test set; it is not an object-level confidence interval. The object population is synthetic rods and plates, so avoid extrapolating to arbitrary real scans. Next ask whether point order invariance also guarantees invariance to point deletion. It does not: removing a maximizing point can change a pooled channel. The transfer evaluator loads all six saved checkpoints and retains a fixed 48-of-96 index subset generated with seed 1901, preserving the original centering and normalization. It uses the same 192 test objects and rotations, with no training or checkpoint selection. This is a post hoc configuration-transfer demonstration, not a new independent test population. Reveal the measured transfer means after predictions, then connect any decline to critical samples and sampling coverage. Finish by asking what new evidence would be needed for unseen shape families, scenes or sensors.",
   "exercise": "In eight minutes: compute three gains and their mean; distinguish seed variation from object uncertainty; predict point deletion effects; inspect the 48-point transfer and write one supported claim.",
   "answer": "Per-seed gains from exact counts: 13: 33.8542 pp, 29: 29.6875 pp, 41: 29.1667 pp. Rotated test means: 66.15% without augmentation and 97.05% with SO(3); mean paired gain 30.90 percentage points, sample SD 2.57 pp across three seeds. At 48 points, measured means are 65.80% and 95.14%. Point deletion can remove critical maxima. This probes point-count shift on the same objects; it does not establish transfer to new shape families.",
   "sources": [
    [
     "Measured paired endpoints",
     "lab/results/results.json"
    ],
    [
     "Measured 48-point checkpoint evaluation",
     "lab/results/transfer.json"
    ],
    [
     "Transfer evaluation code",
     "lab/transfer.py"
    ]
   ],
   "module": "4. Reproduction, controlled trials and evaluation"
  }
 ]
};
