const e=`## The problem

An MSc team design project at the University of Leeds (MECH5880M, December 2022). The client brief, from the University, asked for a connected and autonomous pod for the campus: up to 10 people or 1000 kg (five seats and five standing places), a maximum width of 2 m, 20 mph top speed, an 80-mile range on one charge, regenerative braking, and room for a wheelchair and luggage.

## What I did

I was one of six students. I owned the chassis design, the FEA and analysis work, and the integration of the subsystems.

- Designed a 3000 mm × 2000 mm ladder-frame chassis in SolidWorks, with a 75 mm ladder section, and contributed to the exterior body.
- Planned the chassis in aluminium alloy: steel was ruled out because it would interfere with the wireless charging mat under the floor.
- Set up frontal impact simulations at 40 km/h and 70 km/h in ANSYS Explicit Dynamics against a rigid concrete wall, with aluminium given bilinear isotropic hardening, on a coarse mesh of 10,331 nodes and 9,649 elements.
- Integrated the chassis with the powertrain, battery, steering and sensor subsystems.

The group shared the rest, and I contributed to it:

- a Bosch eAxle and a 39.4 kWh lithium-ion battery pack (108 cells in series, 394 V);
- a wireless charging concept based on electromagnetic coupling;
- a steer-by-wire system taking camera, radar and ultrasonic inputs (LIDAR was left out on cost);
- a weighted materials decision matrix (aluminium, 303 stainless steel, POM and carbon fibre; carbon fibre scored 51 against 38 for aluminium), backed by group tensile tests, and a component cost analysis.

## Limits

- A concept study: the impact work was simulation only, on a coarse mesh.
- The team's slides and report describe the battery chemistry and the chassis type differently in places, so the battery is given here only as lithium-ion.
`;export{e as default};
