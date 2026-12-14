const e=`## The problem

A BTech course project at VIT, October 2020 to February 2021: how do 2021 and 2022 generation F1 cars interact aerodynamically, and could a car built to the 2022 ground-effect regulations perform better in turbulent air?

It was a two-person project. I did the CAD and the CFD; my teammate prepared the presentation.

## What I did

- Modelled a conceptual car to the 2022 FIA regulations in CATIA and SolidWorks.
- Ran steady-state RANS simulations with a k–ω turbulence model at 50 m/s (Reynolds number about 12 × 10⁶).
- Used ANSYS CFX for the underbody Venturi tunnels and ANSYS Fluent for the wings and sidepods, with OpenFOAM as a cross-check.
- Before trusting the numbers, ran a three-mesh grid-convergence study from 10.6 to 18.1 million elements.
- Proposed a 1.8° rake angle, revised wing angles of attack, and modified sidepods, diffuser and endplates, refining the design from each set of results.

| Setting | Value |
| --- | --- |
| Model | Steady-state RANS, k–ω turbulence model |
| Free-stream speed | 50 m/s, Re ≈ 12 × 10⁶ |
| Solvers | ANSYS CFX (underbody), ANSYS Fluent (wings, sidepods), OpenFOAM (cross-check) |
| Meshes | Three levels: 10.6, 13.8 and 18.1 million elements |

## Results

| Result | Evidence |
| --- | --- |
| Grid Convergence Index of 1.1% on downforce | Simulation (verification) |
| The underbody produced 63.6% of total downforce | Simulation |
| A 12% increase in downforce and a 6% reduction in drag across the design iterations | Simulation |

## Limits

These are simulated results; nothing was tested physically. Steady RANS cannot resolve the unsteady wake of a leading car in detail, and the convergence study covers downforce, not drag.
`;export{e as default};
