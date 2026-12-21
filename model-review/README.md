# Coconut Grove: 3D menu cleanup

All four optimized scans were selected for the menu on 22 December 2026. They total **6,280,824 bytes instead of 22,247,656** (71.8% smaller), with 194,862 triangles instead of 522,183 (62.7% fewer). The menu requests one model at a time.

## Visual record

Each comparison shows the original on top and the selected mesh below. Columns: opening angle, overhead, side, underside, and 2× detail. The paired renders use the same lighting, field of view and camera distance per dish, aimed at the serving piece rather than the discarded tabletop. The 390 × 844 Chromium viewport is emulated. Shadows were disabled for inspection. These are not physical serving measurements.

| Comparison | Original → selected (bytes) | Reduction | Triangles | Reduction |
|---|---:|---:|---:|---:|
| [Chicken Jalapeno Burger](./chicken-jalapeno-burger.jpg) | 5,143,004 → 1,520,428 | 70.4% | 125,200 → 50,060 | 60.0% |
| [Fries](./fries.jpg) | 7,410,764 → 1,830,920 | 75.3% | 185,612 → 60,122 | 67.6% |
| [Penne Arrabbiata](./penne-arrabbiata.jpg) | 4,740,924 → 1,421,644 | 70.0% | 99,805 → 39,850 | 60.1% |
| [Vegetable Fried Rice](./vegetable-fried-rice.jpg) | 4,952,964 → 1,507,832 | 69.6% | 111,566 → 44,830 | 59.8% |

[Original GLBs and posters at c48ddb1](https://github.com/decryptedsoul/AR_onthetable/tree/c48ddb173030ae1c54342f6bfa5683fa5657e17d/coconut-grove/frontend/public/models) · [Before renders](./before/) · [Full-detail cleanup checkpoints](./cleaned/) · [Selected GLBs and renders](./after/) · [Menu assets](../coconut-grove/frontend/public/models/) · [Exact metrics](./metrics.json)

## What changed

- Leveled each mesh independently, cut along its serving base, discarded disconnected table and mat fragments, and triangulated the cut boundaries. The plain, flat undersides are reconstructed, not photographed.
- **Burger:** adjusted the cut until the last wedge of green mat disappeared. The rim, dip, skewer and wire handle remain.
- **Fries:** kept the basket and both sauce cups as separate parts on a shared plane. The long handle remains intact.
- **Penne:** the first cut broke through low pasta geometry. Protected the center by lifting low points just above the new base and removed the remaining mat at the perimeter. Preserved the bread and wide bowl rim.
- **Rice:** followed the oval serving plate and removed the hanging table fragments. Dark green reflections remain baked into the lower sides of some dishes.
- Simplified with meshoptimizer, locking borders, then quantized positions and UVs to 16 bits. Retained the original 2048 px textures. No retraining, rescanning, runtime decoder or AR calibration. Regenerated the four WebP posters and adjusted the initial camera distance for fries, penne and rice.

All twelve GLBs (original, cleaned and selected) passed glTF validation with zero errors and warnings. Each selected mesh had zero open edges when matching coincident positions across material and UV seams. Checked switching, dragging, full rotation, zoom and reset on desktop and phone layouts. The fallback uses a still image of the same dish.

## Cold loads

Milliseconds from navigation until Reset view became available, median of three fresh Chromium contexts per version at 390 × 844. Tests used a local production build and software WebGL, not a physical phone. The [transfer test](./transfer-test.json) alternated versions and paced only the GLB at 10 Mbit/s. Other resources were local. Unthrottled samples are in the per-dish JSON files under before and after.

| Dish | 10 Mbit/s before → after | Unthrottled local before → after |
|---|---:|---:|
| Burger | 9,213 → 6,422 | 4,353 → 5,073 |
| Fries | 9,471 → 5,945 | 4,457 → 5,171 |
| Penne | 8,392 → 5,533 | 4,475 → 4,986 |
| Rice | 10,952 → 7,870 | 4,371 → 5,504 |

The smaller downloads improved the transfer-limited runs. The unthrottled local runs were slower after cleanup; these measurements do not establish faster rendering or a universal device speedup. The local runs were collected in separate batches and include app startup.
