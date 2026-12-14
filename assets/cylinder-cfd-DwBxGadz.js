const e=`## The problem

Flow past a circular cylinder is the standard test for a bluff-body CFD set-up: it separates, forms a recirculating wake and sheds vortices. This MSc coursework asked for a turbulent 2D simulation at a Reynolds number of 3,900, with the mesh shown to be good enough.

## What I did

- Set up a 2D domain around a 30 mm cylinder in ANSYS, with air at 25 °C. For Re = 3,900 this gives an inflow velocity of about 23.5 m/s.
- Meshed it with triangles and inflation layers at the wall (5 layers, growth rate 1.2), with a bias towards the cylinder so the cells shrink where the boundary layer forms.
- Ran a mesh-independence study over meshes of increasing refinement and chose the final mesh (7,235 cells) once the key flow quantities stopped changing.
- Solved in ANSYS Fluent with a RANS turbulence model, pressure–velocity coupling and second-order discretisation.
- Compared the pressure coefficient around the cylinder with experimental data and the inviscid theory, and used pathlines and velocity contours to study the wake.

## Results

- The pathlines show the flow accelerating over the cylinder (to about 35 m/s), separating, and rolling into a recirculation zone where the streamwise velocity turns negative.
- The mesh study set the final resolution; the coarser meshes blurred the near-wall region and the wake.

## Limits

- 2D steady RANS cannot resolve the unsteady vortex shedding that a real cylinder wake shows at this Reynolds number; it gives the time-averaged picture.
- The report names two different turbulence models (k-epsilon in the abstract, SST k-omega in the settings table), so I do not state which one the final run used.
- Coursework, not a validated design tool.
`;export{e as default};
