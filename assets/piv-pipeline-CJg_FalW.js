const e=`## The problem

Particle image velocimetry (PIV) turns pairs of particle images into velocity fields. Most of the error comes from the processing, not the camera, so I wanted a pipeline I could read line by line and test against an exact answer before trusting it on real images.

This is an independent project. The code is public: [piv-bluffbody-npr on GitHub](https://github.com/PrathipatiNischal/piv-bluffbody-npr).

## What I did

- Wrote the processing in Python (NumPy, SciPy): mean-subtracted FFT cross-correlation, a three-point Gaussian sub-pixel peak fit, and a peak-to-peak signal-to-noise ratio.
- Added multi-pass processing: each pass interpolates the previous field to a finer grid and offsets the second window by it, going from 64 px to 32 px to 16 px windows.
- Added normalised-median outlier validation (3 × 3 neighbourhood, threshold 2, ε = 0.1 px) and masking of windows that sit mostly inside a solid body.
- Generated synthetic particle-image pairs from known flows: a uniform shift, a Lamb–Oseen vortex and inviscid potential flow past a cylinder.
- Wrote 7 unit tests, run by GitHub Actions on every push, and cross-checked the cylinder case with OpenPIV.

## Results

All errors are measured against the exact displacement at every window centre (synthetic images).

| Flow | Windows (px) | RMS error (px) | Vectors replaced |
| --- | --- | ---: | ---: |
| Uniform shift (3.3, 1.7) px | 64 → 32 | 0.054 | 0.0% |
| Lamb–Oseen vortex | 64 | 0.333 | 1.3% |
| Lamb–Oseen vortex | 64 → 32 → 16 | 0.139 | 0.4% |
| Cylinder, potential flow | 64 | 0.461 | 2.5% |
| Cylinder, potential flow | 64 → 32 → 16 | 0.113 | 0.6% |

- Where the flow has gradients, smaller windows help: three passes cut the RMS error by 58% for the vortex and 75% around the cylinder.
- Where it has none, they do not: in uniform flow the random error rises from 0.04 px to 0.10 px, because each smaller window holds fewer particles.
- Peak locking shows clearly: with 1.0 px particle images the mean error reaches 0.17 px, with 2.6 px images it stays within ±0.04 px.
- Away from the body, OpenPIV (single pass, 32 px) gives 0.058 px RMS error and this code 0.043 px, so the two agree.

## Limits

- Synthetic images only. Real images add out-of-plane motion, uneven light and background noise, so these errors are a lower bound.
- Potential flow has no wake: the cylinder case tests processing near a body, not the physics of separation.
- Window offsetting, not window deformation, and no per-vector uncertainty estimate yet.
`;export{e as default};
