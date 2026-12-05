## The problem

My MSc dissertation at the University of Leeds (2022–2023) asked how far suspension design and active control could improve the ride and stability of an electric vehicle.

## What I did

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

## Results

Against a passive suspension:

| Result | Evidence |
| --- | --- |
| 15% improvement in the stability index | Simulation |
| 21% lower passenger-seat RMS acceleration, at nominal stiffness | Simulation |
| 37% lower peak seat displacement, at nominal stiffness | Simulation |

## Limits

Every figure is modelled, not measured on a vehicle. The quarter-car model captures vertical ride dynamics, and the controller was tuned one parameter at a time rather than by a formal optimiser. Validating against rig or vehicle data would be the next step.
