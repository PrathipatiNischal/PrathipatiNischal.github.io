// Single source of site content. Every factual line traces to a claim in
// Nischal Prathipati's master CV fact file (v8). Keep qualifiers exactly:
// reported, simulated, calculated, estimated, approximately.
// Never add the MSc classification or mark, a phone number, or employer rig values.

export type Evidence = "test" | "work" | "sim" | "calc";
export type Scope = "Industry" | "Independent" | "Academic";

export const evidenceInfo: Record<Evidence, { label: string; short: string; explain: string }> = {
  test: {
    label: "Test data",
    short: "Test",
    explain: "From physical test results: hold tests or rig measurements.",
  },
  work: {
    label: "Reported at work",
    short: "Reported",
    explain: "An outcome recorded or reported at the employer or team, not measured by me.",
  },
  sim: {
    label: "Simulation",
    short: "Simulated",
    explain: "A modelled result from FEA, CFD or multi-body simulation, not a measurement.",
  },
  calc: {
    label: "Calculation or estimate",
    short: "Calculated",
    explain: "Worked out by hand, in a spreadsheet or from a cost estimate. Not a measured or quoted figure.",
  },
};

export const profile = {
  name: "Nischal Prathipati",
  initials: "NP",
  role: "Mechanical engineer",
  headline: "CFD, non-linear FEA and design for manufacture",
  location: "Hyderabad, India",
  email: "prathipati.nischal@proton.me",
  linkedin: "https://www.linkedin.com/in/nischalprathipati",
  github: "https://github.com/PrathipatiNischal",
  cvAcademic: "cv/Nischal_Prathipati_Academic_CV.pdf",
  cvIndustry: "cv/Nischal_Prathipati_CV.pdf",
  intro:
    "I design mechanical parts, simulate them, and check the model against the test. MSc in Automotive Engineering from the University of Leeds, with just under two years of industrial experience at JCB, Caterpillar and Pitti Engineering.",
  summary: [
    "My work sits where CAD, simulation and the shop floor meet. At Pitti Engineering I worked on liquid-cooled EV traction motors: coolant-jacket sealing, laminations, bearings and power density. At Caterpillar I investigated fatigue failures in powertrain vibration mounts and brought a non-linear ANSYS model within 6% of hydraulic test-rig data. At JCB I produced Siemens NX models and drawings to BS 8888 and ASME Y14.5 for hydraulic and drivetrain subsystems.",
    "Since February 2026 I have run independent projects in reacting-flow CFD, topology optimisation, tolerance stack-up and injection-moulding DFM. The thread through all of it is the same: a simulation is only useful once it has been checked against something real.",
  ],
};

export const status = {
  asOf: "December 2026",
  items: [
    { label: "Next role", text: "Joining Pitti Engineering, Hyderabad, as a Graduate Engineer Trainee in January 2027." },
    { label: "Research", text: "Open to doctoral research in high-fidelity CFD combined with data-driven methods." },
    { label: "In progress", text: "Hydrogen–air detonation model in OpenFOAM: a mesh-independence study is the next step." },
  ],
};

export type Result = {
  figure: string;
  unit?: string;
  what: string;
  where: string;
  scope: Scope;
  evidence: Evidence;
  slug?: string;
};

export const results: Result[] = [
  {
    figure: "22% → 4%",
    what: "Coolant-jacket hold-test failures on a liquid-cooled EV motor housing: 11 in 50 down to 2 in 50, an 18-percentage-point cut in pre-series testing.",
    where: "Pitti Engineering",
    scope: "Industry",
    evidence: "test",
    slug: "ev-traction-motor",
  },
  {
    figure: "Within 6%",
    what: "Simulated peak deflection of a powertrain vibration mount against hydraulic test-rig data, from an initial under-prediction of about 19%.",
    where: "Caterpillar",
    scope: "Industry",
    evidence: "test",
    slug: "vibration-mount",
  },
  {
    figure: "2.85%",
    what: "Deviation of the simulated Chapman–Jouguet detonation velocity (1912 m/s) from the reference (1968 m/s); pressure within 4.43%.",
    where: "Independent project",
    scope: "Independent",
    evidence: "sim",
    slug: "detonation-cfd",
  },
  {
    figure: "25%",
    what: "Reported life extension from a reinforced isolation design, after investigating high-frequency fatigue failures in vibration mounts.",
    where: "Caterpillar",
    scope: "Industry",
    evidence: "work",
    slug: "vibration-mount",
  },
  {
    figure: "59.6%",
    what: "Lower frequency-weighted seat acceleration than a passive suspension (0.453 to 0.183 m/s²), from the 2026 Python rebuild of a PID-controlled active quarter-car on an ISO 8608 class C road at 80 km/h.",
    where: "MSc dissertation, Leeds",
    scope: "Academic",
    evidence: "sim",
    slug: "msc-suspension",
  },
  {
    figure: "−75%",
    what: "RMS displacement error around a cylinder with three PIV correlation passes instead of one (0.461 to 0.113 px), measured on synthetic images with a known answer.",
    where: "Independent project",
    scope: "Independent",
    evidence: "sim",
    slug: "piv-pipeline",
  },
  {
    figure: "62%",
    what: "Calculated material utilisation of the strip layout for a five-station progressive die stamping a 24-slot stator lamination from 0.5 mm strip.",
    where: "BTech capstone, VIT",
    scope: "Academic",
    evidence: "calc",
    slug: "progressive-die",
  },
  {
    figure: "14%",
    what: "Reported reduction in supplier dimensional errors across 40+ manufacturing and assembly drawings to BS 8888 and ASME Y14.5.",
    where: "JCB",
    scope: "Industry",
    evidence: "work",
    slug: "hydraulic-packaging",
  },
  {
    figure: "1.1%",
    what: "Grid Convergence Index on downforce from a three-mesh study (10.6 to 18.1 million elements) on a 2022-regulation F1 concept.",
    where: "BTech course project",
    scope: "Academic",
    evidence: "sim",
    slug: "f1-aero",
  },
  {
    figure: "9 dB",
    what: "Lower operational NVH after tightening journal-bearing clearances from 0.05 mm to 0.03 mm during endurance testing.",
    where: "Pitti Engineering",
    scope: "Industry",
    evidence: "work",
    slug: "ev-traction-motor",
  },
  {
    figure: "29%",
    what: "Lighter structural steel bracket (1.45 kg per unit) from stress-constrained topology optimisation, at a 2.15 factor of safety.",
    where: "Independent project",
    scope: "Independent",
    evidence: "sim",
    slug: "topology-bracket",
  },
  {
    figure: "11%",
    what: "Lighter cast-iron mounting bracket, keeping a 2.5 factor of safety under a simulated 5 g shock load.",
    where: "JCB",
    scope: "Industry",
    evidence: "sim",
    slug: "hydraulic-packaging",
  },
  {
    figure: "15 µm",
    what: "Runout held on heavily loaded shafts after applying PFMEA to the machining risks; post-production rejections fell by 14%.",
    where: "Pitti Engineering",
    scope: "Industry",
    evidence: "work",
  },
  {
    figure: "9%",
    what: "Calculated gain in gravimetric power density for a motor subassembly about 8.3% lighter at unchanged rated torque and power.",
    where: "Pitti Engineering",
    scope: "Industry",
    evidence: "calc",
    slug: "ev-traction-motor",
  },
];

export const capabilities = [
  {
    kicker: "01",
    title: "Simulation checked against something real",
    body: "Non-linear FEA correlated with rig data at Caterpillar, a detonation model validated against Chapman–Jouguet reference values, and a grid-convergence study before trusting a CFD result.",
  },
  {
    kicker: "02",
    title: "Drawings a supplier can build",
    body: "Siemens NX, SolidWorks and CATIA V5 models with BS 8888 and ASME Y14.5 GD&T. Engineering change orders and tolerance reviews with casting and machining suppliers, and DFMEA and PFMEA before parts are cut.",
  },
  {
    kicker: "03",
    title: "EV motor and powertrain hardware",
    body: "Stator and rotor laminations, coolant-jacket sealing, bearing clearances and power density on liquid-cooled traction motors, plus hydraulic and drivetrain packaging on off-highway machines.",
  },
];

export type Bullet = string;
export type Role = {
  org: string;
  role: string;
  place: string;
  dates: string;
  context: string;
  tools: string[];
  bullets: Bullet[];
  slug?: string;
  upcoming?: boolean;
};

export const roles: Role[] = [
  {
    org: "Pitti Engineering Limited",
    role: "Graduate Engineer Trainee",
    place: "Hyderabad, India",
    dates: "From Jan 2027",
    context: "Offer accepted. A one-year training programme at the manufacturer of electrical steel laminations, motor cores and machined components where I began my career.",
    tools: [],
    bullets: [],
    upcoming: true,
  },
  {
    org: "JCB",
    role: "Junior Mechanical Design Engineer",
    place: "United Kingdom",
    dates: "Nov 2025 – Jan 2026",
    context: "Off-highway machinery: hydraulic and drivetrain subsystems.",
    tools: ["Siemens NX", "BS 8888", "ASME Y14.5", "DFMEA", "Digital Mock-Up", "FEA", "ECRs"],
    slug: "hydraulic-packaging",
    bullets: [
      "Produced and reviewed 40+ 3D CAD models and manufacturing and assembly drawings for hydraulic components, drivetrain subsystems and global valve assemblies in Siemens NX to BS 8888 and ASME Y14.5 GD&T, contributing to a reported 14% reduction in supplier dimensional errors.",
      "Ran packaging studies and Digital Mock-Up reviews to resolve spatial and kinematic clashes between hydraulic and drivetrain components; the design countermeasures avoided approximately US$15,000 of pilot-build rework.",
      "Cut the mass of a cast-iron mounting bracket by 11% by removing material from low-stress regions found with structural FEA, keeping a 2.5 factor of safety under a simulated 5 g shock load.",
      "Raised engineering change requests and ran DFMEA risk assessments to catch potential failure modes early.",
      "Coordinated CAD outputs and interface information with offshore design teams in India using top-down assembly practice, reducing design-iteration turnaround time by 15%.",
      "Reviewed physical machine-performance data against digital models with Test and Development engineers, informing design changes reported to improve durability and efficiency.",
    ],
  },
  {
    org: "Caterpillar",
    role: "Graduate Manufacturing Engineer",
    place: "United Kingdom",
    dates: "Oct 2024 – Sep 2025",
    context: "Powertrain components, at the interface between R&D and casting and machining suppliers.",
    tools: ["ANSYS Mechanical", "GD&T", "ECOs", "DFMEA", "PFMEA", "SPC", "PTC Windchill", "MATLAB", "Python"],
    slug: "vibration-mount",
    bullets: [
      "Investigated high-frequency fatigue failures in powertrain vibration mounts by reviewing failure modes and operating loads, and supported a reinforced isolation design reported to extend component life by 25%.",
      "Validated a non-linear ANSYS Mechanical model of the mount (hyperelastic Mooney–Rivlin elastomer, frictional contact, preload and torque reaction) against hydraulic test-rig data; refining the support-stiffness boundary condition took simulated peak deflection from about 19% under to within 6% of measurement.",
      "Coordinated engineering change orders and GD&T tolerance reviews between R&D and external casting and machining suppliers.",
      "Consolidated test-validation schedules and engineering data into a unified PDM workflow in PTC Windchill, saving approximately 15 hours a week of cross-departmental data retrieval.",
      "Took part in DFMEA workshops for powertrain couplings and contributed to PFMEA and SPC; investigated manufacturing deviations and revised drawings where needed.",
      "Processed drivetrain and hydraulic engineering data with MATLAB and Python (NumPy) workflows.",
    ],
  },
  {
    org: "Pitti Engineering Limited",
    role: "Component Engineer",
    place: "Hyderabad, India",
    dates: "Oct 2023 – Jun 2024",
    context: "EV traction motors and powertrain components: stators, rotors, housings and shafts.",
    tools: ["SolidWorks", "CATIA V5", "ANSYS thermal FEA", "GD&T", "DFMEA", "PFMEA", "DFA"],
    slug: "ev-traction-motor",
    bullets: [
      "Cut hydrostatic coolant-jacket test failures from 22% to 4% (11 to 2 per 50 units) on a liquid-cooled EV traction-motor stator housing by redesigning the O-ring gland (18–22% crush, Ra ≤ 1.6 µm) and tightening counterbore positional GD&T.",
      "Raised calculated gravimetric power density by 9% by cutting subassembly mass by about 8.3% at unchanged rated torque and power; steady-state and transient thermal FEA confirmed end-winding hot spots stayed below the Class H limit (180 °C).",
      "Redesigned stator and rotor lamination profiles and their nesting layout on the steel strip in SolidWorks, CATIA V5 and FEA, for a reported 15% reduction in stamping waste.",
      "Tightened journal-bearing clearances from 0.05 mm to 0.03 mm after assessing rotating-assembly vibration in endurance testing, reducing operational NVH by 9 dB.",
      "Applied PFMEA to precision machining of heavily loaded shafts, holding runout within 15 µm and reducing post-production rejections by 14%.",
      "Diagnosed a concentricity mismatch on the shop floor and delivered tooling countermeasures, preventing approximately US$8,500 of prototype scrap.",
    ],
  },
  {
    org: "Bharat Heavy Electricals Limited (BHEL)",
    role: "Project Engineer Intern",
    place: "Visakhapatnam, India",
    dates: "Apr 2019 – Jul 2019",
    context: "Production analysis and quality audits for welded assemblies.",
    tools: ["Production data analysis", "Quality audits", "Root-cause analysis"],
    bullets: [
      "Analysed production data to find machine-downtime causes, recommending changes associated with a reported 5% throughput improvement.",
      "Documented non-conformances and supported root-cause investigations into welded-assembly failures, and prepared inspection-audit reports.",
    ],
  },
];

export const independent = {
  title: "Independent engineering projects",
  place: "Hyderabad, India",
  dates: "Feb 2026 – Present",
  intro:
    "Self-directed CAD, FEA, DFM and CFD projects on my own geometry and catalogue parts. These are independent projects, not employment, and every result is calculated, estimated or simulated.",
};

export const teams: Role[] = [
  {
    org: "Team Eco Titans, VIT",
    role: "Design Engineer",
    place: "Vellore, India",
    dates: "Oct 2019 – Feb 2022",
    context: "Shell Eco-marathon student team.",
    tools: ["CATIA", "SolidWorks", "Fusion 360", "ANSYS CFD and FEA", "MATLAB", "Simulink"],
    slug: "student-teams",
    bullets: [
      "Led the aerodynamic bodywork design in CATIA, SolidWorks and ANSYS CFD and FEA, for a reported 15% reduction in aerodynamic drag.",
      "Optimised the chassis with CAD and ANSYS FEA for a reported 10.5–12% weight reduction.",
      "Designed powertrain-mounting brackets in Fusion 360 and ANSYS: a simulated 24% mass reduction with a minimum 2.0 factor of safety under peak cornering and braking loads.",
      "Contributed to the 2021 Shell Eco-marathon Virtual Technical Inspection, with first-pass approval reported for the chassis, steering and powertrain-mounting subsystems.",
    ],
  },
];

export const education = [
  {
    degree: "MSc Automotive Engineering",
    school: "University of Leeds, United Kingdom",
    dates: "2022 – 2023",
    detail: "Dissertation: Enhancing EV Performance through Suspension System Optimisation.",
    modules: [
      "Computational Fluid Dynamics Analysis",
      "Experimental Methods and Analysis",
      "Electric and Hybrid Drivetrain Engineering",
      "Connected and Autonomous Vehicles Systems",
      "Automotive Chassis Engineering",
    ],
  },
  {
    degree: "BTech Mechanical Engineering",
    school: "Vellore Institute of Technology (VIT), India",
    dates: "2018 – 2022",
    detail: "First Class, CGPA 7.93 out of 10.",
    modules: [
      "Computational Fluid Dynamics",
      "Fluid Mechanics",
      "Applied Numerical Methods",
      "Automotive Aerodynamics",
      "Heat Transfer",
      "Engineering Thermodynamics",
      "Fuels and Combustion",
      "Complex Variables and Partial Differential Equations",
    ],
  },
];

export const certifications = [
  "Gold certification, Electric Vehicles and Renewable Energy, NPTEL (IIT Madras)",
  "Battery Pack Design for Electric Vehicles, Udemy",
  "Two-Wheeler Design and Manufacturing, TVS Limited",
  "Product Lifecycle Management, Great Learning Academy",
  "CAD/CAM, Vellore Institute of Technology",
];

export const languages = [
  { name: "English", level: "C1–C2" },
  { name: "Telugu", level: "Native" },
  { name: "Hindi", level: "Professional" },
  { name: "German", level: "A1" },
];

export type SkillRow = { area: string; items: { name: string; where: string }[] };

export const skills: SkillRow[] = [
  {
    area: "CFD",
    items: [
      { name: "OpenFOAM (compressible reacting flow)", where: "Independent, BTech" },
      { name: "ANSYS Fluent", where: "BTech, Eco Titans" },
      { name: "ANSYS CFX", where: "BTech" },
    ],
  },
  {
    area: "Finite element analysis",
    items: [
      { name: "ANSYS Mechanical: non-linear, contact, transient thermal, modal, topology", where: "Caterpillar, Pitti, independent, MSc" },
      { name: "ANSYS Explicit Dynamics", where: "MSc group project" },
    ],
  },
  {
    area: "CAD",
    items: [
      { name: "Siemens NX", where: "JCB" },
      { name: "SolidWorks and SolidWorks Plastics", where: "Pitti, independent, Eco Titans" },
      { name: "CATIA V5", where: "Pitti, BTech, Eco Titans" },
      { name: "Creo Parametric", where: "Independent" },
      { name: "Fusion 360", where: "Independent, MSc, Eco Titans" },
    ],
  },
  {
    area: "Scientific computing",
    items: [
      { name: "Python (NumPy, SciPy, pandas, Matplotlib)", where: "Caterpillar, MSc" },
      { name: "MATLAB, Simulink, Simscape", where: "MSc, Eco Titans, Caterpillar" },
    ],
  },
  {
    area: "Methods and standards",
    items: [
      { name: "BS 8888 and ASME Y14.5 GD&T", where: "JCB, Caterpillar, Pitti" },
      { name: "DFMEA and PFMEA", where: "JCB, Caterpillar, Pitti, MSc" },
      { name: "DFM and DFA", where: "Pitti, independent, Eco Titans" },
      { name: "Worst-case and RSS tolerance stack-up", where: "Independent" },
      { name: "Engineering change orders and requests", where: "Caterpillar, JCB" },
      { name: "PTC Windchill (PDM)", where: "Caterpillar" },
    ],
  },
];

export const research = {
  intro:
    "I am interested in doctoral research where high-fidelity simulation meets careful verification: knowing how far a CFD or FEA result can be trusted before anyone builds on it.",
  interests: [
    "High-fidelity simulation of turbulent and separated flows, flow control and drag reduction",
    "Verification and validation of CFD against reference and experimental data",
    "Combining physics-based simulation with data-driven surrogate models",
  ],
  themes: [
    {
      title: "Reacting and compressible flows",
      body: "An independent OpenFOAM validation of hydrogen–air detonation against Chapman–Jouguet reference data, and external-aerodynamics CFD from the BTech F1 project and the Team Eco Titans car.",
      slug: "detonation-cfd",
    },
    {
      title: "Verification and validation",
      body: "A three-mesh grid-convergence study before trusting F1 downforce numbers, reference comparisons for the detonation model, and a non-linear FEA model correlated with rig data at Caterpillar.",
      slug: "f1-aero",
    },
    {
      title: "Vehicle dynamics and control",
      body: "The MSc dissertation: a three-mass quarter-car model with a PID-controlled active actuator, Pacejka tyre forces and virtual vehicle-dynamics tests, built in MATLAB, Simulink and Simscape in 2023 and rebuilt in Python in 2026 with ISO comfort metrics and new data.",
      slug: "msc-suspension",
    },
    {
      title: "Structural optimisation",
      body: "Stress-constrained topology optimisation rebuilt as machinable B-Rep CAD, industrial bracket FEA at JCB, and chassis and bracket lightweighting with Team Eco Titans.",
      slug: "topology-bracket",
    },
  ],
  proposed:
    "Extend the validated planar hydrogen–air detonation model to a 3D annular rotating detonation engine combustor. This is a proposal: the 3D work has not been started.",
  other: [
    { name: "Spur-gear pair design for an EV", detail: "Gear geometry, ratio selection and tolerances, with tooth bending and contact stress checks in ANSYS Mechanical. University of Leeds, 2023." },
    { name: "Waste plastic to 3D-printer filament machine", detail: "A seven-stage machine concept in SolidWorks, with a 10 HP motor and 1:30 reducer sized for a 150 kg batch, and a cost analysis. BTech project, VIT." },
    { name: "Regenerative braking system", detail: "A conceptual 450 W DC motor-generator layout with a 200 mm brake drum and linkage. BTech project, VIT." },
  ],
};
