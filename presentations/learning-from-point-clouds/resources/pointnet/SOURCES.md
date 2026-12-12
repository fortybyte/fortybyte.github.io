# From PointNet applications to PointNet++

All ten local images come from the image objects in the authors’ papers. The lecture uses viewports to crop and zoom them and retains the original colours. Labels, source lines, selected legend entries and the accuracy chart belong to the lecture. The original figures remain credited to their authors and respective rights holders. No separate figure reuse licence has been established.

## Car detection

Charles R. Qi, Wei Liu, Chenxia Wu, Hao Su and Leonidas J. Guibas. [Frustum PointNets for 3D Object Detection from RGB-D Data](https://arxiv.org/pdf/1711.08488), CVPR 2018. Figure 1 shows the camera proposal, projected depth and 3D frustum. The slide omits viewer toolbars and surrounding whitespace. Section B.1 and Figure 8 identify the PointNet implementation in v1 and PointNet++ implementation in v2. This example illustrates an application published after PointNet++.

- `car-rgb.png`, `car-depth.png`, `car-frustum.png`

## Indoor semantic labels

Charles R. Qi, Hao Su, Kaichun Mo and Leonidas J. Guibas. [PointNet](https://arxiv.org/pdf/1612.00593#page=6), CVPR 2017. Table 3 gives mean intersection over union across 13 Stanford indoor classes. Figure 4 on page 7 pairs a coloured point cloud with its predicted labels. The slide uses the third pair. Each block has a 1 m × 1 m footprint.

- `office-scan.jpg`, `office-labels.jpg`

## Locality and sampling

Charles R. Qi, Li Yi, Hao Su and Leonidas J. Guibas. [PointNet++](https://arxiv.org/pdf/1706.02413), NeurIPS 2017. Section 1 motivates growing receptive fields on irregular samples. Sections 3.2–3.4 describe local feature learning, grouping across scales and propagation to the input resolution.

- `sensor-rgb.jpg`, `sensor-xyz.png` show the [Figure 1](https://arxiv.org/pdf/1706.02413#page=2) Structure Sensor capture. The right viewport trims the surrounding margin.
- `room-reference.png`, `room-pointnet.png`, `room-hierarchy.png` show the upper scene in [Figure 6](https://arxiv.org/pdf/1706.02413#page=7). The same crop and zoom apply to both sides of the bed comparison. The final comparison brings back the same room with the authors’ prediction. The figure does not specify a PointNet++ variant.
- [Figure 5](https://arxiv.org/pdf/1706.02413#page=6) gives the geometry-only ScanNet evaluation. The slide replots three comparisons and computes the drop as the difference in percentage points. The last row changes both scale grouping and training.

| Model | Per-voxel accuracy | Uneven virtual scans | Drop in percentage points |
| --- | ---: | ---: | ---: |
| PointNet | 73.9% | 68.0% | 5.9 |
| PointNet++ single scale | 83.3% | 72.7% | 10.6 |
| PointNet++ multi-scale and input dropout | 84.5% | 80.4% | 4.1 |

## Computed teaching examples

The bed, partition, chair neighbourhoods and density grids use synthetic samples. The local height range is the sum of two pooled maxima, max(z) and max(−z). The toy encoder pools over either a whole room or a ball of radius 20 cm around the same XYZ position. This comparison isolates the effect of changing the pooling region. A trained PointNet learns its own channels.

The chair uses the deck’s 3,090 surface samples. The 32 and 8 centres and the 16 and 38 cm radii illustrate the hierarchy. The front-view density comparison samples the partition on 4 and 16 cm grids. Each count includes the centre and the boundary. The numbers come from the rendered points and carry no claim about the sampling rate of the paper’s camera.
