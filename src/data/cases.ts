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
};

export type Figure = { src: string; alt: string; caption: string };

// A photo is either the project's own (src under public/media) or a representative stock
// photo from Wikimedia Commons (urls + credit). Stock photos are always labelled as such.
export type Photo = {
  src?: string;
  urls?: { w800: string; w1600: string };
  alt: string;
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
      { src: "media/msc-suspension/bump-response-2026", alt: "Three stacked plots of weighted seat acceleration, suspension working space and actuator force over a half-sine bump", caption: "2026 rebuild: response to a half-sine bump for the passive baseline, a re-tuned passive suspension and the body-velocity controller. Peak weighted seat acceleration fell by 44.1% (simulated)." },
      { src: "media/msc-suspension/seat-psd-2026", alt: "Power spectral density of seat acceleration, unweighted and ISO 2631-1 weighted, for four suspension designs", caption: "2026 rebuild: power spectral density of seat acceleration on the ISO 8608 class C road, unweighted and ISO 2631-1 weighted. The shaded band marks 4–8 Hz." },
      { src: "media/msc-suspension/stiffness-sensitivity-2026", alt: "Tuning objective against spring-stiffness scale factor for the active and passive designs", caption: "2026 rebuild: tuning objective against spring stiffness. With the gains held fixed, ±15% stiffness moved the active design by 0.1%, against 3.4–5.3% for the passive designs (simulated)." },
      { src: "media/msc-suspension/simulink-model", alt: "Simulink block diagram of the quarter-car model with PID controller", caption: "2023 original: the three-mass quarter-car model in Simulink, with the PID controller driving the active actuator." },
      { src: "media/msc-suspension/seat-response", alt: "Plots of passenger-seat acceleration and displacement, active against passive", caption: "2023 original: passenger-seat acceleration (top) and displacement (bottom), active suspension in blue, passive in red." },
      { src: "media/msc-suspension/stiffness-table", alt: "Table of maximum and RMS acceleration and displacement at three spring stiffnesses", caption: "2023 original: results at three spring stiffnesses. At nominal stiffness, RMS seat acceleration falls from 0.5878 to 0.4658 and peak displacement from 0.0059 to 0.0037." },
    ],

    photo: commons("9/9f/20180630_Tesla_Model_S_70D_2015_midnight_blue_left_front.jpg", "20180630_Tesla_Model_S_70D_2015_midnight_blue_left_front.jpg", "A Tesla Model S, the car whose published data parameterised the model", "Granada", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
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
    photo: { src: "media/f1-aero/concept-side", alt: "Render of the 2022-regulation F1 concept car, side view" },
    gallery: [
      { src: "media/f1-aero/velocity-plane", alt: "Velocity contour on a horizontal plane through the car", caption: "Velocity on a horizontal plane, ANSYS CFX. The wake behind the rear wheels and rear wing shows as the slow blue region." },
      { src: "media/f1-aero/total-pressure", alt: "Total-pressure contour on a vertical plane along the car", caption: "Total pressure on the centre plane, ANSYS CFX, showing the pressure loss in the wake." },
      { src: "media/f1-aero/concept-top", alt: "Render of the concept car from above", caption: "The concept from above: revised front wing, sidepods and air-box." },
      { src: "media/f1-aero/concept-rear", alt: "Render of the concept car from behind, showing the diffuser", caption: "Rear view: redesigned diffuser channels and diffuser exit." },
      { src: "media/f1-aero/residuals", alt: "Plot of solver residuals falling over the run", caption: "Residuals of the CFX run for velocity, pressure, k and ω." },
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
    slug: "autonomous-pod",
    title: "Chassis for a ten-person autonomous pod",
    short: "Autonomous pod chassis",
    scope: "Academic",
    org: "University of Leeds, MSc group project",
    period: "2022 – 2023",
    sort: 202210,
    summary:
      "A 3000 mm × 2000 mm ladder-frame chassis, frontal impact simulations at 40 and 70 km/h, and the chassis integrated with the powertrain, battery, steering and sensor subsystems.",
    headline: { figure: "70 km/h", label: "Frontal impact case", evidence: "sim" },
    evidence: ["sim"],
    disciplines: ["fea", "vehicle"],
    cover: "LADDER",
    tools: ["CAD", "ANSYS Explicit Dynamics"],

    photo: commons("5/53/Velodyne_Lidar_Autonomous_Shuttle.jpg", "Velodyne_Lidar_Autonomous_Shuttle.jpg", "An autonomous passenger shuttle", "Velodyne Lidar Inc.", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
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
