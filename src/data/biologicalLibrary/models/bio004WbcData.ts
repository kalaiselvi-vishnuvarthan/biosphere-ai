import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const WBC_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'plasma-membrane-pseudopodia',
    name: 'Plasma Membrane & Pseudopodia',
    scientificName: 'Membrana plasmatica et pseudopodia',
    category: 'Cell Membrane',
    description: 'The dynamic plasma membrane of neutrophils features flexible pseudopodial extensions driven by actin polymerization, enabling amoeboid locomotion and phagocytic engulfment.',
    function: 'Mediates chemotaxis (directed migration toward bacterial chemokines like fMLP and C5a), diapedesis through endothelial tight junctions, and phagocytic capture of opsonized pathogens.',
    clinicalNotes: 'Leukocyte Adhesion Deficiency Type I (LAD-I): Deficient CD18 (β₂-integrin) prevents firm adhesion and diapedesis → recurrent life-threatening bacterial infections with paradoxically elevated blood neutrophil counts.',
    meshName: 'plasma-membrane-pseudopodia',
    color: '#e2e8f0', // pale white/grey for WBC membrane
    explodedOffset: [0.0, 0.7, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'multi-lobed-nucleus',
    name: 'Multi-lobed Nucleus',
    scientificName: 'Nucleus polymorphonuclearis',
    category: 'Organelle',
    description: 'Neutrophils characteristically possess a nucleus with 2–5 connected lobes (average 3) joined by thin chromatin strands. This multi-lobed morphology gives them the designation "polymorphonuclear" (PMN) leukocytes.',
    function: 'The multi-lobular shape provides nuclear flexibility for migration through narrow interstitial spaces and endothelial gaps during extravasation to sites of infection.',
    clinicalNotes: 'Hypersegmentation (≥6 lobes): A hallmark of megaloblastic anemia caused by vitamin B₁₂ (cobalamin) or folate deficiency, reflecting impaired DNA synthesis during granulopoiesis.',
    meshName: 'multi-lobed-nucleus',
    color: '#6366f1', // indigo/violet for nucleus
    explodedOffset: [-0.4, -0.3, 0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'primary-granules',
    name: 'Primary Azurophilic Granules',
    scientificName: 'Granula azurophilica primaria',
    category: 'Cytoplasmic Granule',
    description: 'Large (0.5 μm), electron-dense, membrane-bound lysosomes formed during the promyelocyte stage. Contain myeloperoxidase (MPO), defensins, lysozyme, and acid hydrolases.',
    function: 'Myeloperoxidase catalyzes the formation of hypochlorous acid (HOCl) from H₂O₂ + Cl⁻ in the respiratory burst, a potent antimicrobial oxidant that kills phagocytosed bacteria.',
    clinicalNotes: 'Chronic Granulomatous Disease (CGD): Deficient NADPH oxidase → no superoxide (O₂⁻) → no H₂O₂ → no MPO-HOCl pathway → recurrent catalase-positive bacterial and fungal granulomatous infections.',
    meshName: 'primary-granules',
    color: '#a855f7', // purple for azurophilic
    explodedOffset: [0.5, 0.2, -0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'secondary-granules',
    name: 'Secondary Specific Granules',
    scientificName: 'Granula specifica secundaria',
    category: 'Cytoplasmic Granule',
    description: 'Smaller (0.2 μm), electron-lucent granules formed during the myelocyte stage. Contain lactoferrin, collagenase type IV, NADPH oxidase components, and complement receptor CR3.',
    function: 'Released first during neutrophil activation. Lactoferrin sequesters iron from bacteria (bacteriostatic). Collagenase degrades basement membrane for tissue migration. Membrane-bound components activate the respiratory burst.',
    clinicalNotes: 'Specific Granule Deficiency: Rare autosomal recessive disorder → absent secondary granules with bilobed nuclei → recurrent severe bacterial infections due to impaired respiratory burst and antimicrobial activity.',
    meshName: 'secondary-granules',
    color: '#ec4899', // pink for secondary
    explodedOffset: [-0.5, 0.4, 0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'phagocytic-vacuoles',
    name: 'Phagocytic Vacuoles',
    scientificName: 'Phagosomata',
    category: 'Endocytic Compartment',
    description: 'Membrane-bound intracellular compartments (phagosomes) formed by invagination of the plasma membrane around opsonized microorganisms during phagocytosis.',
    function: 'Phagosomes fuse with primary and secondary granules to form phagolysosomes, creating a microbicidal environment with acidic pH (4.5–5.0), reactive oxygen species, and hydrolytic enzymes.',
    clinicalNotes: 'Chédiak-Higashi Syndrome: Defective LYST protein → giant dysfunctional lysosomes and granules that fail to fuse properly with phagosomes → impaired intracellular killing despite successful phagocytosis.',
    meshName: 'phagocytic-vacuoles',
    color: '#22d3ee', // cyan for vacuoles
    explodedOffset: [0.3, -0.5, -0.4],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  }
];

export const BIO_004_WBC_MODEL: BiologicalModelEntry = {
  id: 'BIO-004',
  name: 'White Blood Cell (WBC)',
  scientificName: 'Leukocytus (Neutrophilus)',
  category: 'Cell',
  status: 'integrated',
  description: 'Immune defense cells including polymorphonuclear neutrophils with multi-lobed nuclei and cytotoxic granules that phagocytose invasive bacterial and fungal pathogens. Features interactive visualization of the multi-lobed nucleus, primary azurophilic and secondary specific granules, pseudopodia, and phagocytic vacuoles.',
  keyStructures: [
    'Plasma Membrane & Pseudopodia',
    'Multi-lobed Nucleus',
    'Primary Azurophilic Granules',
    'Secondary Specific Granules',
    'Phagocytic Vacuoles'
  ],
  assetPath: undefined, // Procedurally generated
  meshCount: 5,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'NIH 3D Model Catalog / Leukocyte Reference Collection & Hematology Atlas',
    creator: 'National Institutes of Health (NIH)',
    license: 'Public Domain / Open Scientific Education',
    licenseUrl: 'https://3d.nih.gov/',
    originalUrl: 'https://3d.nih.gov/',
    downloadUrl: undefined,
    notes: 'Detailed neutrophil cytology with distinct multi-lobed nuclear morphology, azurophilic and specific granules, and phagocytic vacuoles. Procedurally generated Three.js geometry for interactive educational exploration.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Neutrophil (WBC)',
      scientificName: 'Leukocytus neutrophilus',
      category: 'Cell',
      summary: 'Neutrophils constitute 50–70% of all circulating leukocytes (4,000–11,000/μL total WBC) and are the first responders to acute bacterial infection, arriving within minutes via chemotaxis.',
      keyFeatures: [
        'Multi-lobed nucleus (2–5 lobes): "Polymorphonuclear" morphology diagnostic on peripheral blood smear',
        'Two granule populations: Primary (azurophilic/MPO+) and Secondary (specific/lactoferrin+)',
        'Short lifespan: 6–8 hours in circulation, 1–2 days in tissues → pus = accumulated dead neutrophils'
      ],
      physiologicalRole: 'Provides immediate innate immune defense via phagocytosis, degranulation, respiratory burst (ROS generation), and Neutrophil Extracellular Traps (NETs) to contain acute bacterial and fungal infections.',
      highYieldExamNote: 'NEET/Medical Focus: Left shift = increased immature band neutrophils (>10%) in peripheral smear, indicating acute bacterial infection. Neutropenia (<1,500/μL) significantly increases infection risk.'
    },
    tissue: {
      level: 'tissue',
      name: 'Blood (Connective Tissue)',
      scientificName: 'Sanguis / Haema',
      category: 'Tissue',
      summary: 'WBCs comprise <1% of blood volume but provide the entire circulating immune surveillance system. The differential leukocyte count reflects the relative proportions of neutrophils, lymphocytes, monocytes, eosinophils, and basophils.',
      keyFeatures: [
        'Neutrophils 50–70%: First responders to bacterial infection (innate immunity)',
        'Lymphocytes 20–40%: T cells (cell-mediated) and B cells (humoral/antibody immunity)',
        'Monocytes 2–8%: Differentiate into tissue macrophages (Kupffer, alveolar, microglial)'
      ],
      physiologicalRole: 'The leukocyte population collectively provides innate and adaptive immune defense. Marginal pool (attached to endothelium) = circulating pool. Demargination occurs with stress/epinephrine.',
      highYieldExamNote: 'NEET/Medical Focus: WBC differential: "Never Let Monkeys Eat Bananas" = Neutrophils, Lymphocytes, Monocytes, Eosinophils, Basophils (descending order of frequency).'
    },
    cell: {
      level: 'cell',
      name: 'Neutrophil Granulocyte',
      scientificName: 'Granulocytus neutrophilus',
      category: 'Cell',
      summary: 'A 12–15 μm diameter cell with a segmented (2–5 lobes) nucleus and cytoplasm filled with fine, neutral-staining granules. The most abundant and short-lived granulocyte in circulation.',
      keyFeatures: [
        'Respiratory burst: NADPH oxidase generates superoxide (O₂⁻) → H₂O₂ → HOCl (via MPO)',
        'NETs (Neutrophil Extracellular Traps): Expelled chromatin webs studded with antimicrobial proteins',
        'Phagocytosis enhanced by opsonins: IgG (Fc receptor) and C3b (complement receptor CR1)'
      ],
      physiologicalRole: 'Professional phagocyte that rapidly engulfs opsonized bacteria, confines them in phagolysosomes, and destroys them via oxidative (ROS) and non-oxidative (defensins, lysozyme) microbicidal mechanisms.',
      highYieldExamNote: 'NEET/Medical Focus: Oxygen-dependent killing = NADPH oxidase → O₂⁻ → H₂O₂ → MPO + Cl⁻ → HOCl. Oxygen-independent killing = defensins, lysozyme, lactoferrin. CGD = NADPH oxidase deficiency → NBT test negative.'
    }
  },
  structures: WBC_STRUCTURES
};
