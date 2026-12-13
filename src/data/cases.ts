import type { Evidence, Scope } from "@/data/content";

export type Discipline = "cfd" | "fea" | "design" | "vehicle" | "motors";

export const disciplines: Record<Discipline, { label: string; short: string }> = {
  cfd: { label: "CFD and aerodynamics", short: "CFD" },
  fea: { label: "FEA and structures", short: "FEA" },
  design: { label: "Design and DFM", short: "Design" },
  vehicle: { label: "Vehicle dynamics and chassis", short: "Vehicle" },
  motors: { label: "EV motors and powertrain", short: "Powertrain" },
};

export type CaseStudy = {
  slug: string;
  title: string;
  short: string;
  scope: Scope;
  org: string;
  period: string;
  sort: number; // yyyymm of the start, for newest-first sorting
  summary: string;
  headline: { figure: string; label: string; evidence: Evidence };
  evidence: Evidence[];
  disciplines: Discipline[];
  cover: string;
  tools: string[];
  featured?: boolean;
  // Real images from the project, served from public/media as <name>-800.webp and <name>-1600.webp.
  photo?: Photo;
  gallery?: Figure[];
  // A second illustrative picture shown on the case page beside the results, outside the project gallery.
  illustration?: Photo;
  // An interactive 3D model (glTF under public), shown above the gallery.
  model?: { src: string; poster: string; view?: [number, number, number]; alt: string; size: string; caption: string };
};

export type Figure = { src: string; alt: string; caption: string };

// A photo is either the project's own (src under public/media) or a representative stock
// photo from Wikimedia Commons (urls + credit). Stock photos are always labelled as such.
export type Photo = {
  src?: string;
  urls?: { w800: string; w1600: string };
  alt: string;
  // A figure from the project itself (a plot, drawing or contour) is shown whole on white, not cropped.
  fit?: "contain";
  caption?: string;
  // A short tag shown on the image, e.g. "Illustration", for pictures that are not project data.
  tag?: string;
  credit?: { author: string; license: string; licenseUrl?: string; page: string };
};

const commons = (path: string, file: string, alt: string, author: string, license: string, licenseUrl: string, maxW = 1920): Photo => {
  const thumb = (w: number) => {
    const name = path.split("/").pop()!;
    const tif = name.endsWith(".tif");
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${tif ? "lossy-page1-" : ""}${w}px-${name}${tif ? ".jpg" : ""}`;
  };
  return {
    urls: {
      w800: thumb(960),
      // Wikimedia serves no thumbnail wider than the original, so small originals use the file itself.
      w1600: maxW >= 1920 ? thumb(1920) : maxW === 1280 ? thumb(1280) : `https://upload.wikimedia.org/wikipedia/commons/${path}`,
    },
    alt,
    credit: { author, license, licenseUrl: licenseUrl || undefined, page: `https://commons.wikimedia.org/wiki/File:${file}` },
  };
};

// Body text for each case lives in public/articles/<slug>/<slug>.md
export const cases: CaseStudy[] = [
  {
    slug: "detonation-cfd",
    title: "Validating a hydrogen–air detonation model in OpenFOAM",
    short: "Detonation CFD validation",
    scope: "Independent",
    org: "Independent project",
    period: "Feb 2026 – present",
    sort: 202602,
    summary:
      "A transient compressible reacting-flow solver run on a planar shock tube in 1D and 2D. Simulated Chapman–Jouguet velocity within 2.85% and pressure within 4.43% of NASA CEA and Caltech reference values.",
    headline: { figure: "2.85%", label: "CJ velocity deviation", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["cfd"],
    cover: "DETONATION",
    tools: ["OpenFOAM", "Ó Conaire H₂–O₂ mechanism", "NASA CEA"],
    featured: true,

    photo: commons("6/60/NASA_RDE.jpg", "NASA_RDE.jpg", "A rotating detonation rocket engine on a NASA test stand", "NASA", "Public domain", ""),
  },
  {
    slug: "ev-traction-motor",
    title: "Sealing, mass and noise on a liquid-cooled EV traction motor",
    short: "EV traction motor",
    scope: "Industry",
    org: "Pitti Engineering",
    period: "Oct 2023 – Jun 2024",
    sort: 202310,
    summary:
      "Coolant-jacket hold-test failures cut from 22% to 4% in pre-series testing, a calculated 9% gain in power density, a reported 15% cut in lamination stamping waste and 9 dB less NVH.",
    headline: { figure: "22% → 4%", label: "Hold-test failures", evidence: "test" },
    evidence: ["test", "calc", "work"],
    disciplines: ["motors", "design", "fea"],
    cover: "STATOR",
    tools: ["SolidWorks", "CATIA V5", "ANSYS thermal FEA", "GD&T", "DFA"],
    featured: true,

    photo: commons("f/f5/Motor_laminations_by_Zureks.jpg", "Motor_laminations_by_Zureks.jpg", "Stamped electric-motor stator and rotor laminations", "Zureks", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", 1508),
  },
  {
    slug: "vibration-mount",
    title: "Fatigue failures in a powertrain mount, and a model that matches the rig",
    short: "Powertrain mount correlation",
    scope: "Industry",
    org: "Caterpillar",
    period: "Oct 2024 – Sep 2025",
    sort: 202410,
    summary:
      "A reinforced isolation design reported to extend mount life by 25%, and a non-linear ANSYS model brought from about 19% under-prediction to within 6% of rig measurements.",
    headline: { figure: "Within 6%", label: "Model against rig", evidence: "test" },
    evidence: ["test", "work"],
    disciplines: ["fea", "motors"],
    cover: "MOUNT",
    tools: ["ANSYS Mechanical", "Mooney–Rivlin hyperelastic model", "Hydraulic rig data"],
    featured: true,

    photo: commons("2/2d/Caterpillar_engine_%282450810728%29.jpg", "Caterpillar_engine_(2450810728).jpg", "A Caterpillar diesel engine", "Ruth Hartnup", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"),
  },
  {
    slug: "msc-suspension",
    title: "MSc dissertation: active suspension for EV ride and stability",
    short: "MSc suspension dissertation",
    scope: "Academic",
    org: "University of Leeds",
    period: "2022 – 2023, rebuilt 2026",
    sort: 202209,
    summary:
      "A three-mass quarter-car model with a PID-controlled active actuator, built in MATLAB and Simulink in 2023 and rebuilt in Python in 2026 with new data. In the rebuild, on a class C road at 80 km/h, weighted seat acceleration was a simulated 59.6% lower than with a passive suspension. The original 2023 study is kept alongside.",
    headline: { figure: "−59.6%", label: "Weighted seat acceleration", evidence: "sim" },
    evidence: ["sim", "calc"],
    disciplines: ["vehicle"],
    cover: "QUARTER",
    tools: ["Python, NumPy and SciPy (2026 rebuild)", "MATLAB, Simulink and Simscape (2023)", "ANSYS and Fusion 360 (2023)", "LaTeX"],
    featured: true,
    gallery: [
      { src: "media/msc-suspension/seat-psd-2026", alt: "Power spectral density of seat acceleration, unweighted and ISO 2631-1 weighted, for four suspension designs", caption: "2026 rebuild: power spectral density of seat acceleration on the ISO 8608 class C road, unweighted and ISO 2631-1 weighted. The shaded band marks 4–8 Hz." },
      { src: "media/msc-suspension/stiffness-sensitivity-2026", alt: "Tuning objective against spring-stiffness scale factor for the active and passive designs", caption: "2026 rebuild: tuning objective against spring stiffness. With the gains held fixed, ±15% stiffness moved the active design by 0.1%, against 3.4–5.3% for the passive designs (simulated)." },
      { src: "media/msc-suspension/simulink-model", alt: "Simulink block diagram of the quarter-car model with PID controller", caption: "2023 original: the three-mass quarter-car model in Simulink, with the PID controller driving the active actuator." },
      { src: "media/msc-suspension/seat-response", alt: "Plots of passenger-seat acceleration and displacement, active against passive", caption: "2023 original: passenger-seat acceleration (top) and displacement (bottom), active suspension in blue, passive in red." },
      { src: "media/msc-suspension/stiffness-table", alt: "Table of maximum and RMS acceleration and displacement at three spring stiffnesses", caption: "2023 original: results at three spring stiffnesses. At nominal stiffness, RMS seat acceleration falls from 0.5878 to 0.4658 and peak displacement from 0.0059 to 0.0037." },
    ],

    photo: { src: "media/msc-suspension/bump-response-2026", fit: "contain", alt: "Three stacked plots of weighted seat acceleration, suspension working space and actuator force over a half-sine bump", caption: "2026 rebuild: response to a half-sine bump for the passive baseline, a re-tuned passive suspension and the body-velocity controller. Peak weighted seat acceleration fell by 44.1% (simulated)." },
  },
  {
    slug: "f1-aero",
    title: "Ground-effect aerodynamics of a 2022-regulation F1 concept",
    short: "F1 aerodynamics",
    scope: "Academic",
    org: "VIT, BTech course project",
    period: "Oct 2020 – Feb 2021",
    sort: 202010,
    summary:
      "Steady RANS CFD in ANSYS CFX and Fluent with an OpenFOAM cross-check, a three-mesh grid-convergence study (GCI 1.1% on downforce), and a simulated 12% downforce gain with 6% less drag.",
    headline: { figure: "+12%", label: "Downforce", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["cfd", "vehicle"],
    cover: "F1",
    tools: ["CATIA", "SolidWorks", "ANSYS CFX", "ANSYS Fluent", "OpenFOAM"],
    featured: true,
    photo: {
      src: "media/f1-aero/livery-front",
      alt: "The F1 concept in a navy and white livery in a pit lane, front three-quarter view",
      tag: "Illustration",
      caption: "Illustration: my concept's body with a stylised livery, rendered with an AI image tool. Sponsor names are decorative, not real partners. The project's own figures are in the gallery below.",
    },
    illustration: {
      src: "media/f1-aero/livery-rear",
      alt: "The F1 concept in a navy and white livery in a pit lane, rear three-quarter view",
      tag: "Illustration",
      caption: "Illustration: the same livery from the rear, showing the rear wing, beam wing and diffuser.",
    },
    gallery: [
      { src: "media/f1-aero/concept-side", alt: "Render of the concept's CAD model, side view", caption: "The concept's CAD model, from the project presentation." },
      { src: "media/f1-aero/concept-top", alt: "Render of the concept car from above", caption: "Plan view. The changes from the regulation car: 1.8° rake, the rear-wing angle of attack changed by 1.2° and the front wing's by 0.7°, and reworked bodywork." },
      { src: "media/f1-aero/concept-rear", alt: "Render of the concept car from behind, showing the diffuser", caption: "Rear view: the diffuser channelling and the redesigned diffuser exit channel." },
      { src: "media/f1-aero/front-wing", alt: "Render of the redesigned front wing seen from above the nose", caption: "Front-wing redesign: the overall geometry reworked within the 2022 regulations." },
      { src: "media/f1-aero/end-plates", alt: "Close render of a redesigned wing end-plate", caption: "End-plate redesign." },
      { src: "media/f1-aero/airbox-sidepods", alt: "Close render of the air-box and sidepod", caption: "Air-box and sidepod redesign: a larger air-box to house the radiator, and slimmer sidepods because the concept carries fewer cooling elements than usual." },
      { src: "media/f1-aero/test-parameters", alt: "Table of the CFD test parameters", caption: "Test parameters: free-stream velocity 50 m/s, air density 1.225 kg/m³, turbulence intensity 0.15%, turbulent length scale 3.475 m, Reynolds number 12 × 10⁶." },
      { src: "media/f1-aero/mesh-convergence", alt: "Table of the three-mesh grid-convergence study", caption: "Grid-convergence study on S·C_L over three meshes of 10.6, 13.8 and 18.1 million elements: GCI 1.1% on the fine mesh and 3.7% on the coarse, observed order of convergence 4.37." },
      { src: "media/f1-aero/total-pressure", alt: "Total-pressure contour on a vertical plane along the car", caption: "Total pressure on the centre plane in ANSYS CFX, showing the pressure loss in the wake." },
      { src: "media/f1-aero/velocity-plane", alt: "Velocity contour on a horizontal plane through the car", caption: "Velocity on a horizontal plane in ANSYS CFX. The wake behind the rear wheels and rear wing shows as the slow blue region." },
      { src: "media/f1-aero/residuals", alt: "Plot of solver residuals falling over the run", caption: "Residuals of the run for velocity, pressure, k and ω." },
    ],
  },
  {
    slug: "hydraulic-packaging",
    title: "Hydraulic and drivetrain packaging that clears the pilot build",
    short: "Hydraulic packaging",
    scope: "Industry",
    org: "JCB",
    period: "Nov 2025 – Jan 2026",
    sort: 202511,
    summary:
      "Digital Mock-Up reviews that avoided approximately US$15,000 of rework, 40+ drawings behind a reported 14% drop in supplier dimensional errors, and an 11% lighter bracket.",
    headline: { figure: "14%", label: "Fewer supplier errors", evidence: "work" },
    evidence: ["work", "calc", "sim"],
    disciplines: ["design", "fea"],
    cover: "HYDRAULIC",
    tools: ["Siemens NX", "BS 8888", "ASME Y14.5", "Digital Mock-Up", "FEA"],
    featured: true,

    photo: commons("0/05/JCB_3CX_backhoe_loader.jpg", "JCB_3CX_backhoe_loader.jpg", "A JCB 3CX backhoe loader at work", "Andrey Butko", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"),
  },
  {
    slug: "topology-bracket",
    title: "A topology-optimised bracket rebuilt as machinable CAD",
    short: "Topology-optimised bracket",
    scope: "Independent",
    org: "Independent project",
    period: "Feb 2026 – present",
    sort: 202602,
    summary:
      "29% lighter (1.45 kg per unit) at a 2.15 factor of safety, then rebuilt as parametric B-Rep geometry with a 16% higher first natural frequency. All simulated.",
    headline: { figure: "−29%", label: "Bracket mass", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["fea", "design"],
    cover: "BRACKET",
    tools: ["ANSYS Mechanical", "Fusion 360"],

    photo: commons("c/c9/Topology_Optimization_with_filtereing.tif", "Topology_Optimization_with_filtereing.tif", "A topology-optimised beam layout", "Meenakshsundaram", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", 1280),
  },
  {
    slug: "tolerance-stack",
    title: "Finding a binding risk in a seven-part tolerance stack",
    short: "Tolerance stack-up",
    scope: "Independent",
    org: "Independent project",
    period: "Feb 2026 – present",
    sort: 202602,
    summary:
      "A calculated 0.38 mm axial binding risk found with worst-case and RSS stack-up, then resolved to a calculated 0.15 mm minimum clearance at 85 °C.",
    headline: { figure: "0.38 mm", label: "Binding risk found", evidence: "calc" },
    evidence: ["calc"],
    disciplines: ["design"],
    cover: "STACK",
    tools: ["Creo Parametric", "Excel", "ASME Y14.5"],

    photo: commons("a/ac/GaugeBlockMetricSet.jpg", "GaugeBlockMetricSet.jpg", "A metric gauge-block set", "Glenn McKechnie", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"),
  },
  {
    slug: "moulded-housing",
    title: "A glass-filled nylon housing designed for a straight-pull mould",
    short: "Moulded housing DFM",
    scope: "Independent",
    org: "Independent project",
    period: "Feb 2026 – present",
    sort: 202602,
    summary:
      "Three undercut and thin-wall problems removed so a multi-slide tool became a straight-pull 2-plate mould, for an estimated 20% lower tooling cost.",
    headline: { figure: "~20%", label: "Lower tooling cost", evidence: "calc" },
    evidence: ["calc"],
    disciplines: ["design"],
    cover: "HOUSING",
    tools: ["SolidWorks", "SolidWorks Plastics"],

    photo: commons("8/87/Injection_Molding_Machine_with_a_robot_arm.jpg", "Injection_Molding_Machine_with_a_robot_arm.jpg", "An injection-moulding machine with a robot arm", "The robotic engineer1", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
  },
  {
    slug: "piv-pipeline",
    title: "A particle image velocimetry pipeline, tested where the answer is known",
    short: "PIV pipeline",
    scope: "Independent",
    org: "Independent project",
    period: "Apr – Dec 2026",
    sort: 202604,
    summary:
      "PIV written in Python to be read and checked: FFT cross-correlation, multi-pass window offsetting, Gaussian sub-pixel peaks and median validation, with 7 tests. On synthetic images around a cylinder, three passes cut the RMS error by 75%.",
    headline: { figure: "−75%", label: "RMS error, three passes", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["cfd"],
    cover: "PIV",
    tools: ["Python", "NumPy", "SciPy", "Matplotlib", "pytest", "GitHub Actions", "OpenPIV (cross-check)"],
    photo: { src: "media/piv-pipeline/cylinder-validation", fit: "contain", alt: "Synthetic particle image around a cylinder, the measured displacement field and the error map", caption: "Synthetic particle image of potential flow past a cylinder (left), the measured displacement field (centre) and the error against the exact field (right). The largest errors sit next to the body." },
    gallery: [
      { src: "media/piv-pipeline/error-by-passes", alt: "Bar chart of RMS error for one, two and three correlation passes", caption: "RMS error by number of correlation passes. For the cylinder it falls from 0.461 px to 0.113 px; for uniform flow, smaller windows only add random error." },
      { src: "media/piv-pipeline/peak-locking", alt: "Mean error against the sub-pixel part of the displacement for two particle sizes", caption: "Peak locking: with 1.0 px particle images the mean error swings to 0.17 px; with 2.6 px images it stays within ±0.04 px." },
      { src: "media/piv-pipeline/openpiv-vector-field", alt: "Vector field of the cylinder case processed with OpenPIV", caption: "The same cylinder image pair processed with OpenPIV, as a cross-check: 0.058 px RMS error away from the body, against 0.043 px for this code." },
    ],
  },
  {
    slug: "cylinder-cfd",
    title: "Turbulent flow past a cylinder: mesh, separation and wake",
    short: "Cylinder CFD",
    scope: "Academic",
    org: "University of Leeds, MSc coursework",
    period: "Aug 2023",
    sort: 202308,
    summary:
      "2D turbulent flow past a 30 mm cylinder at Re = 3,900 in ANSYS Fluent: inflation layers at the wall, a mesh-independence study, and the separated shear layers and recirculation behind the body.",
    headline: { figure: "Re 3,900", label: "Turbulent cylinder wake", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["cfd"],
    cover: "CYLINDER",
    tools: ["ANSYS Fluent", "ANSYS Meshing"],
    gallery: [
      { src: "media/cylinder-cfd/near-wall-mesh", alt: "Triangular mesh around the cylinder with layered cells at the wall", caption: "The mesh near the cylinder: inflation layers along the wall, triangles outside them." },
      { src: "media/cylinder-cfd/mesh-study", alt: "Four meshes of increasing refinement around the cylinder", caption: "Meshes of increasing refinement used for the mesh-independence study." },
      { src: "media/cylinder-cfd/mesh-independence-contours", alt: "Velocity contours from each mesh, side by side", caption: "Velocity contours from each mesh, compared before the final mesh was chosen." },
      { src: "media/cylinder-cfd/wake-recirculation", alt: "Close-up of the recirculating wake behind the cylinder", caption: "Close-up of the recirculation zone, where the streamwise velocity turns negative." },
    ],
    photo: { src: "media/cylinder-cfd/separation-pathlines", fit: "contain", alt: "Pathlines coloured by streamwise velocity, separating from the cylinder into a recirculation zone", caption: "Pathlines coloured by streamwise velocity: the flow accelerates over the top of the cylinder, separates, and rolls into a recirculation zone behind it." },
  },
  {
    slug: "progressive-die",
    title: "A progressive die for stator laminations",
    short: "Progressive die",
    scope: "Academic",
    org: "VIT, BTech capstone hosted by Pitti Laminations",
    period: "2022",
    sort: 202202,
    summary:
      "A five-station progressive die for a 24-slot stator lamination in 0.5 mm strip: route selection, a strip layout with a calculated 62% material utilisation, station loads, clearances and plate sizes, and static FEA of the die set.",
    headline: { figure: "62%", label: "Strip material utilisation", evidence: "calc" },
    evidence: ["calc", "sim"],
    disciplines: ["design", "motors", "fea"],
    cover: "STRIP",
    tools: ["AutoCAD", "ANSYS Workbench (static structural)", "D2 tool steel data"],
    photo: { src: "media/progressive-die/strip-layout", fit: "contain", alt: "Drawing of the strip with the lamination at five successive stages", caption: "My strip layout from the capstone poster: the lamination at its five stages, from pilot holes to the blanked disc." },
  },
  {
    slug: "autonomous-pod",
    title: "Chassis for a ten-person autonomous pod",
    short: "Autonomous pod chassis",
    scope: "Academic",
    org: "University of Leeds, MSc team design project",
    period: "Oct – Dec 2022",
    sort: 202210,
    summary:
      "A 3000 mm × 2000 mm aluminium ladder-frame chassis for a campus pod carrying 10 people, frontal impact simulations at 40 and 70 km/h, and the chassis integrated with the powertrain, battery, steering and sensor subsystems.",
    headline: { figure: "70 km/h", label: "Frontal impact case", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["fea", "vehicle"],
    cover: "LADDER",
    tools: ["SolidWorks", "ANSYS Explicit Dynamics"],
    photo: { src: "media/autonomous-pod/pod-render", alt: "Render of the team's autonomous pod concept with seats, wheelchair space and side door" },
    gallery: [
      { src: "media/autonomous-pod/chassis-plan", alt: "Plan view of the ladder-frame chassis with its 3000 mm by 2000 mm dimensions", caption: "My ladder-frame chassis in plan: 3000 mm long and 2000 mm wide, the client's maximum width." },
      { src: "media/autonomous-pod/chassis-ansys", alt: "The chassis model imported into ANSYS", caption: "The chassis geometry set up in ANSYS for the structural and impact work." },
      { src: "media/autonomous-pod/crash-70kmh", alt: "Chassis striking a rigid wall in ANSYS Explicit Dynamics, coloured by deformation", caption: "The 70 km/h frontal impact case in ANSYS Explicit Dynamics: a chassis striking a rigid concrete wall, coloured by deformation along the impact axis (about 20 mm at 0.95 ms on the legend). Group project figure." },
      { src: "media/autonomous-pod/interior-plan", alt: "Plan view of the pod interior with seats and standing space", caption: "Interior layout from the team's model: seats at both ends, standing and wheelchair space in the middle, for 10 people (1000 kg)." },
      { src: "media/autonomous-pod/airless-tyre", alt: "Render of a non-pneumatic tyre", caption: "The team's non-pneumatic tyre concept, chosen to remove the risk of punctures on a driverless vehicle." },
    ],
  },
  {
    slug: "student-teams",
    title: "Shell Eco-marathon student team: Team Eco Titans",
    short: "Team Eco Titans",
    scope: "Academic",
    org: "Team Eco Titans, VIT",
    period: "Oct 2019 – Feb 2022",
    sort: 201910,
    summary:
      "Low-drag bodywork with a reported 15% drag reduction, a chassis with a reported 10.5–12% weight saving, and powertrain brackets with a simulated 24% mass saving.",
    headline: { figure: "−15%", label: "Aerodynamic drag", evidence: "work" },
    evidence: ["work", "sim"],
    disciplines: ["cfd", "fea", "vehicle"],
    cover: "ECOCAR",
    tools: ["CATIA", "SolidWorks", "Fusion 360", "ANSYS", "MATLAB"],

    photo: commons("f/f6/Prototype_TIM_UPS_INSA_Shell_Eco_Marathon_2018.jpg", "Prototype_TIM_UPS_INSA_Shell_Eco_Marathon_2018.jpg", "A Shell Eco-marathon prototype from another team (TIM UPS INSA, 2018), not the Team Eco Titans car", "LucaZ21", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
  },
];

export const scopeNote: Record<Scope, string> = {
  Industry: "Work done at an employer.",
  Independent: "Self-directed projects since February 2026, on my own geometry.",
  Academic: "University coursework, dissertation and student-team work.",
};

export const caseBySlug = (slug: string) => cases.find((c) => c.slug === slug);
