import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const RBC_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'plasma-membrane',
    name: 'Biconcave Plasma Membrane',
    scientificName: 'Membrana plasmatica biconcava',
    category: 'Cell Membrane',
    description: 'The characteristic biconcave disc shape (7.5–8.0 μm diameter, ~2.5 μm thick at edges, ~1 μm at center) of the erythrocyte is maintained by the spectrin-actin cytoskeletal meshwork beneath the lipid bilayer.',
    function: 'Maximizes surface area-to-volume ratio (SA:V = ~1.4) for efficient O₂/CO₂ diffusion. The biconcavity allows extreme deformability for passage through 3 μm splenic sinusoidal fenestrations.',
    clinicalNotes: 'Hereditary Spherocytosis: spectrin/ankyrin deficiency → loss of biconcavity → spherical RBCs trapped and destroyed in splenic red pulp (extravascular hemolysis). Coombs test distinguishes autoimmune from hereditary.',
    meshName: 'plasma-membrane',
    color: '#dc2626', // vivid red
    explodedOffset: [0.0, 0.6, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'spectrin-mesh',
    name: 'Spectrin-Actin Cytoskeletal Mesh',
    scientificName: 'Rete spectrin-actinum',
    category: 'Cytoskeleton',
    description: 'A 2D hexagonal lattice of α/β-spectrin heterodimers cross-linked by short actin protofilaments and connected to the membrane by ankyrin and band 4.1 protein complexes.',
    function: 'Provides mechanical elasticity, deformability, and structural integrity while maintaining the biconcave morphology through reversible deformation during microcirculation.',
    clinicalNotes: 'Hereditary Elliptocytosis results from α-spectrin mutations disrupting lateral spectrin-spectrin interactions, producing elongated elliptical cells with reduced deformability and chronic hemolysis.',
    meshName: 'spectrin-mesh',
    color: '#f97316', // orange for cytoskeleton
    explodedOffset: [0.0, 0.3, 0.4],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'hemoglobin',
    name: 'Hemoglobin Tetramers',
    scientificName: 'Haemoglobinum (HbA: α₂β₂)',
    category: 'Respiratory Protein',
    description: 'Each mature erythrocyte contains approximately 270 million hemoglobin molecules. Each Hb tetramer (2α + 2β globin chains) reversibly binds 4 O₂ molecules via iron-containing heme prosthetic groups.',
    function: 'Cooperative O₂ binding follows a sigmoidal dissociation curve (P₅₀ ≈ 26.6 mmHg). Also transports 23% of CO₂ as carbaminohemoglobin and buffers H⁺ ions (Bohr effect).',
    clinicalNotes: 'Sickle Cell Disease: Glu→Val substitution at β-6 (HbS) causes Hb polymerization under deoxygenation → sickled cells → vaso-occlusive crises, splenic sequestration, and chronic hemolytic anemia.',
    meshName: 'hemoglobin',
    color: '#b91c1c', // deep red for hemoglobin
    explodedOffset: [0.5, -0.3, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'concentrated-cytosol',
    name: 'Concentrated Cytosol',
    scientificName: 'Cytosol concentratum',
    category: 'Cytoplasm',
    description: 'The anucleate erythrocyte cytosol is a highly concentrated (~33% w/v) hemoglobin solution with dissolved glycolytic enzymes, 2,3-bisphosphoglycerate (2,3-BPG), and carbonic anhydrase.',
    function: 'Supports anaerobic glycolysis (sole ATP source via Embden-Meyerhof pathway), hexose monophosphate shunt (NADPH for glutathione reduction), and carbonic anhydrase-mediated CO₂ ↔ HCO₃⁻ conversion.',
    clinicalNotes: 'Glucose-6-Phosphate Dehydrogenase (G6PD) Deficiency: Impaired NADPH generation → inadequate glutathione reduction → Heinz body formation and oxidative hemolysis upon exposure to fava beans, sulfonamides, or primaquine.',
    meshName: 'concentrated-cytosol',
    color: '#ef4444', // red for cytosol
    explodedOffset: [-0.5, -0.2, 0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'mixed',
    circulationLoop: 'general'
  }
];

export const BIO_003_RBC_MODEL: BiologicalModelEntry = {
  id: 'BIO-003',
  name: 'Red Blood Cell (RBC)',
  scientificName: 'Erythrocytus humanus',
  category: 'Cell',
  status: 'integrated',
  description: 'An anucleate, biconcave disc (7.5–8.0 μm diameter) packed with ~270 million hemoglobin molecules for efficient respiratory gas transport between lungs and systemic tissues. Features interactive visualization of the spectrin cytoskeletal mesh, concentrated hemoglobin cytosol, and characteristic biconcave morphology.',
  keyStructures: [
    'Biconcave Plasma Membrane',
    'Spectrin-Actin Cytoskeletal Mesh',
    'Concentrated Cytosol',
    'Hemoglobin Tetramers'
  ],
  assetPath: undefined, // Procedurally generated
  meshCount: 4,
  supportsExplodedView: false,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'NIH 3D Model Catalog / Erythrocyte References & Hematology Atlas',
    creator: 'National Institutes of Health (NIH)',
    license: 'Public Domain / CC BY Compatible',
    licenseUrl: 'https://3d.nih.gov/',
    originalUrl: 'https://3d.nih.gov/',
    downloadUrl: undefined,
    notes: 'Authentic biconcave morphology with spectrin-actin cytoskeletal visualization and hemoglobin tetramers. Procedurally generated Three.js geometry for interactive educational exploration.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Red Blood Cell',
      scientificName: 'Erythrocytus humanus',
      category: 'Cell',
      summary: 'The most abundant cell type in the human body (~25 trillion, ~70% of all cells). Produced via erythropoiesis in red bone marrow, circulating for ~120 days before removal by splenic macrophages.',
      keyFeatures: [
        'Anucleate: Mature RBCs lack a nucleus, all organelles, and mitochondria — exclusively anaerobic glycolysis',
        'Biconcave disc: Maximizes SA:V ratio for gas exchange; enables deformation through 3 μm capillaries',
        '~270 million Hb molecules per cell, each with 4 heme groups → up to 1.08 billion O₂ molecules per RBC'
      ],
      physiologicalRole: 'Transports O₂ from pulmonary alveoli to systemic tissues and returns CO₂ (as HCO₃⁻ and carbaminohemoglobin) to the lungs for expiration. Buffers blood pH via the chloride shift.',
      highYieldExamNote: 'NEET/Medical Focus: Normal RBC count: 4.5–5.5 million/μL (males), 4.0–5.0 million/μL (females). Reticulocyte count: 0.5–1.5%. Erythropoietin (EPO) from peritubular cells of kidney stimulates erythropoiesis in response to hypoxia.'
    },
    tissue: {
      level: 'tissue',
      name: 'Blood (Connective Tissue)',
      scientificName: 'Sanguis / Haema',
      category: 'Tissue',
      summary: 'A specialized fluid connective tissue (pH 7.35–7.45) comprising ~55% plasma and ~45% formed elements. RBCs constitute >99% of all formed elements by volume (hematocrit).',
      keyFeatures: [
        'Plasma: 91% water + 7% proteins (albumin, globulins, fibrinogen) + 2% solutes',
        'Formed elements: RBCs (oxygen transport), WBCs (immune defense), Platelets (hemostasis)',
        'Hematocrit: 42–52% (males), 36–48% (females); elevated in polycythemia, decreased in anemia'
      ],
      physiologicalRole: 'Circulates nutrients, respiratory gases, hormones, wastes, and immune factors throughout the body. Maintains osmotic pressure, temperature regulation, and acid-base balance.',
      highYieldExamNote: 'NEET/Medical Focus: Blood volume ~5L in adults. ABO blood group antigens on RBC surface: Type A (anti-B antibodies), Type B (anti-A), AB (universal recipient), O (universal donor). Rh factor: D antigen (Rh+ or Rh-).'
    },
    cell: {
      level: 'cell',
      name: 'Mature Erythrocyte',
      scientificName: 'Erythrocytus maturus',
      category: 'Cell',
      summary: 'The terminally differentiated erythrocyte has expelled its nucleus, mitochondria, ribosomes, and all organelles during reticulocyte maturation, becoming a purely oxygen-transporting cell.',
      keyFeatures: [
        'No nucleus, no mitochondria: Cannot perform oxidative phosphorylation or cell division',
        'Spectrin-actin cytoskeleton: Maintains biconcave shape and extreme deformability',
        'Band 3 protein: Major integral membrane protein; anion exchanger mediating Cl⁻/HCO₃⁻ exchange (chloride shift)'
      ],
      physiologicalRole: 'Serves as a specialized hemoglobin delivery vehicle with maximal surface area for gas exchange and extreme plasticity for microcirculatory passage.',
      highYieldExamNote: 'NEET/Medical Focus: RBC lifespan = 120 days. Aged RBCs removed by splenic macrophages → heme → biliverdin → bilirubin (conjugated in liver → bile). Iron recycled via transferrin → bone marrow.'
    }
  },
  structures: RBC_STRUCTURES
};
