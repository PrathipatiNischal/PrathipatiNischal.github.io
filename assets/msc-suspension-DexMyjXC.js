const e=`## The problem

My MSc dissertation at the University of Leeds (2022–2023) asked how far suspension design and active control could improve the ride and stability of an electric vehicle.

## Two versions of the study

I submitted the dissertation in August 2023 with a model built in MATLAB, Simulink and Simscape. Those model files were not kept, so in 2026 I rebuilt the whole study in Python from first principles, checked every sub-model against an independent reference and regenerated every result. The rebuild drives the model over a standard random road and scores comfort with the ISO 2631-1 weighting, so its figures are new data. They are not directly comparable with the 2023 figures, which came from a sine-wave road input.

This page shows the 2026 rebuild first and then the original study, unchanged.

- [Read the rebuilt dissertation (PDF, 143 pages, with the full Python source)](/docs/Nischal_Prathipati_MSc_Dissertation_2026.pdf)
- [The 2023 version of this page, kept on GitHub](https://github.com/PrathipatiNischal/PrathipatiNischal.github.io/blob/msc-2023-original/src/articles/msc-suspension.md)

## 2026 rebuild: what I did

- Rebuilt the seat, body and wheel quarter-car of the front passenger corner of a Tesla Model S in Python (NumPy and SciPy), with a PID-controlled actuator limited to ±3,182 N.
- Drove it over an ISO 8608 class C road at 80 km/h and a half-sine bump, and scored comfort with ISO 2631-1 frequency-weighted seat acceleration.
- Compared two controllers, one feeding back body velocity and one feeding back seat displacement, and tuned each together with the spring and damper in a two-pass, one-at-a-time search.
- Checked handling with a Magic Formula tyre and a yaw, sideslip and roll model, and the lower arm, bolt and spring with closed-form stress checks.
- Repeated the tuned design at ±15% spring stiffness and with a 15 Hz actuator lag.

## 2026 rebuild: results

Against the passive baseline:

| Result | Evidence |
| --- | --- |
| 59.6% lower weighted seat acceleration on the class C road (0.453 to 0.183 m/s²), and 53.4% lower than a re-tuned passive suspension | Simulation |
| 44.1% lower peak weighted seat acceleration over the bump | Simulation |
| 0.1% change in the tuning objective for a ±15% change in spring stiffness, with the gains held fixed | Simulation |
| Linear understeer gradient held between −0.316 and −0.321 deg/g; actuator force at most 1,679 N, inside the 3,182 N limit | Simulation |
| 33.0% higher dynamic tyre load and 1.1% less lateral grip retention: the cost of the comfort gain | Simulation |

The body-velocity controller won: the seat-displacement controller scored 23.6% worse on the tuning objective. The actuator was putting energy into the suspension for 68.4% of the road record, so a semi-active damper could not reproduce the result. The representative coil spring failed under static load, with a calculated factor of safety of 0.82, which points to air springs.

## The original 2023 study

As submitted in August 2023:

- Built a three-mass quarter-car model (seat, sprung and unsprung masses) in MATLAB and Simulink with a PID-controlled active actuator, parameterised from published Tesla Model S data and hand calculations.
- Drove it with a sine-wave road input and modelled tyre forces with the Pacejka formula.
- Ran cornering, double-lane-change, loading and stability-index tests in MATLAB and Simscape, and checked components with FEA in ANSYS and Fusion 360.
- Tuned the spring rate, damping coefficient and PID gains one parameter at a time, over about 300 to 500 Simulink runs and about 1,000 iterations in a Python script.
- Tested the tuned system at three spring stiffnesses (nominal and ±15%) to see how sensitive the result was.

The controller works on the error between the target and the measured body motion:

| Term | What it does |
| --- | --- |
| Proportional | Reacts to the present error |
| Integral | Removes steady-state error |
| Derivative | Damps the response by reacting to the rate of change |

Against a passive suspension:

| Result | Evidence |
| --- | --- |
| 15% improvement in the stability index | Simulation |
| 21% lower passenger-seat RMS acceleration, at nominal stiffness | Simulation |
| 37% lower peak seat displacement, at nominal stiffness | Simulation |

## Limits

Every figure, in both versions, is modelled, not measured on a vehicle. The quarter-car model captures vertical ride at one corner. The 2026 rebuild adds a separate handling model, but it uses one road at one speed and tunes one parameter at a time rather than with a formal optimiser. Validating against rig or vehicle data would be the next step.
`;export{e as default};
