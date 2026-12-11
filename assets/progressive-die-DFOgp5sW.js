const e=`## The problem

Electric motors are built from stacks of thin stamped laminations. My BTech capstone at VIT (MEE4099, final review 28 April 2022) was to design a progressive die that stamps a stator lamination from 0.5 mm strip.

The project was hosted by Pitti Laminations (now Pitti Engineering) in Hyderabad, under my VIT guide, Prof. Mohan Kumar K.V., and an external guide in the company's tool design team. The company supplied the lamination to be produced; the die design, calculations and analysis were my capstone work, assessed by VIT. Company drawings are not shown here.

## What I did

- Compared progressive, gang, notching and laser-cutting routes. For a small-diameter lamination in small batches, a progressive die was the practical choice.
- Laid out the strip (570 mm × 105 mm) across five stations: pilot and guide holes, the first 12 of the 24 slots, the remaining 12 (split to avoid tearing the strip), the bore, and finally blanking the outer diameter. The layout gives a calculated 62% material utilisation.
- Calculated the cutting load at each station from the cut length, strip thickness and shear strength, then the press load centre so the ram load sits over the stations.
- Set the punch and die clearances (0.02 mm per side), the die-plate thickness (20 mm), the punch holder, stripper and bolster plates, and the number of stripper springs (6).
- Specified D2 high-carbon high-chromium tool steel for the punches and die plate.
- Drew the die-set components with their tolerances and process sheets, and ran static structural FEA in ANSYS Workbench on six of them: die plate, back plate, punch holder, stripper plate, and top and bottom bolsters.

## Results

| Quantity | Value | Basis |
| --- | --- | --- |
| Stations | 5 | Design |
| Strip thickness | 0.5 mm | Specification |
| Material utilisation | 62% | Calculated |
| Cutting clearance | 0.02 mm per side | Calculated |
| Die-plate thickness | 20 mm | Calculated |
| Peak total deformation of the die-set plates | 0.057 mm (stripper plate) | Simulated |

The FEA found the stresses in all six components within their limits, so the die set was judged safe for the calculated loads.

## Limits

- A design study: the die was not built or tried out in this project.
- The capstone report has arithmetic slips in its load totals and press tonnage, so I quote only the figures above, which it states consistently.
- The FEA screenshots in the report are photographs of a screen and are not reproduced here.
`;export{e as default};
