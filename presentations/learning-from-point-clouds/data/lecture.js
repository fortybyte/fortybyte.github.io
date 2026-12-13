window.LECTURE = {
 "title": "PointNet and Its Descendants",
 "slides": [
  {
   "title": "A point is a measurement with a frame",
   "minutes": 6,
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
