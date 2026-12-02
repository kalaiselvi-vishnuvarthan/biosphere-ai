/**
 * BioSphere AI — Scientific Visualization Registry
 * 
 * Formal catalog of validated 3D models, cellular architectures, atomic orbitals,
 * and scientific process diagrams with strict scientific entity mappings.
 */

export const VISUALIZATION_REGISTRY = {
  // 1. Gross Human Anatomy (Level 1, 2, 3)
  heart_3d: {
    id: 'heart_3d',
    title: '3D Human Heart (Four Chambers & Great Vessels)',
    subject: 'anatomy',
    level: 3,
    type: '3d-canvas',
    organId: 'heart',
    organName: 'Heart',
    systemId: 'cardiac',
    viewingPreset: 'cardiac',
    structures: ['Right Atrium', 'Right Ventricle', 'Left Atrium', 'Left Ventricle', 'Aorta', 'Pulmonary Trunk'],
    supportedActions: ['isolate', 'rotate', 'zoom', 'highlight', 'transparency'],
    is3dSupported: true,
    technologyDescription: 'BodyParts3D / HuBMAP Verified 3D Anatomy Model',
    source: 'BodyParts3D (DBCLS) CC BY 4.0',
    validationStatus: 'verified',
  },
  lungs_3d: {
    id: 'lungs_3d',
    title: '3D Human Lungs & Bronchial Arborization',
    subject: 'anatomy',
    level: 3,
    type: '3d-canvas',
    organId: 'lungs',
    organName: 'Lungs',
    systemId: 'respiratory',
    viewingPreset: 'respiratory',
    structures: ['Right Lung (3 lobes)', 'Left Lung (2 lobes)', 'Trachea', 'Primary Bronchi', 'Cardiac Notch'],
    supportedActions: ['isolate', 'rotate', 'zoom', 'highlight', 'transparency'],
    is3dSupported: true,
    technologyDescription: 'BodyParts3D / HuBMAP Verified 3D Anatomy Model',
    source: 'BodyParts3D (DBCLS) CC BY 4.0',
    validationStatus: 'verified',
  },
  kidney_3d: {
    id: 'kidney_3d',
    title: '3D Human Kidneys & Urinary Tract',
    subject: 'anatomy',
    level: 3,
    type: '3d-canvas',
    organId: 'kidneys',
    organName: 'Kidneys',
    systemId: 'urinary',
    viewingPreset: 'urinary',
    structures: ['Left Kidney', 'Right Kidney', 'Renal Cortex', 'Renal Pelvis', 'Ureters', 'Bladder'],
    supportedActions: ['isolate', 'rotate', 'zoom', 'highlight'],
    is3dSupported: true,
    technologyDescription: 'BodyParts3D / HuBMAP Verified 3D Anatomy Model',
    source: 'BodyParts3D (DBCLS) CC BY 4.0',
    validationStatus: 'verified',
  },
  skeleton_3d: {
    id: 'skeleton_3d',
    title: '3D Human Skeletal System (206 Bones)',
    subject: 'anatomy',
    level: 2,
    type: '3d-canvas',
    systemId: 'skeletal',
    viewingPreset: 'skeletal',
    structures: ['Cranium', 'Vertebral Column', 'Thoracic Rib Cage', 'Pelvis', 'Appendicular Limbs'],
    supportedActions: ['isolate', 'rotate', 'zoom', 'explode'],
    is3dSupported: true,
    technologyDescription: 'BodyParts3D Verified Axial & Appendicular Skeleton',
    source: 'BodyParts3D (DBCLS) CC BY 4.0',
    validationStatus: 'verified',
  },
  pancreas_3d: {
    id: 'pancreas_3d',
    title: '3D Human Pancreas & Endocrine System',
    subject: 'anatomy',
    level: 3,
    type: '3d-canvas',
    organId: 'pancreas',
    organName: 'Pancreas',
    systemId: 'endocrine',
    viewingPreset: 'endocrine',
    structures: ['Head of Pancreas', 'Body of Pancreas', 'Tail of Pancreas', 'Islets of Langerhans'],
    supportedActions: ['isolate', 'rotate', 'zoom', 'highlight'],
    is3dSupported: true,
    technologyDescription: 'BodyParts3D Retroperitoneal Organ View',
    source: 'BodyParts3D (DBCLS) CC BY 4.0',
    validationStatus: 'verified',
  },

  // 2. Cellular & Microscopic (Level 4)
  cell_3d_model: {
    id: 'cell_3d_model',
    title: '3D Eukaryotic Cell Architecture & Organelles',
    subject: 'cell_biology',
    level: 4,
    type: '3d-canvas',
    structures: ['Plasma Membrane', 'Nucleus', 'Mitochondria', 'Endoplasmic Reticulum', 'Golgi Apparatus', 'Ribosomes'],
    supportedActions: ['rotate', 'zoom', 'inspect_organelle'],
    is3dSupported: true,
    technologyDescription: 'Interactive 3D Cellular Model with Organelle Callouts',
    source: 'OpenStax Biology (CC BY 4.0)',
    validationStatus: 'verified',
  },
  epithelial_tissue_diagram: {
    id: 'epithelial_tissue_diagram',
    title: 'Microscopic Histology: Epithelial Tissue Classification',
    subject: 'histology',
    level: 4,
    type: 'histology',
    specimenId: 'epithelial_tissue',
    diagramId: 'epithelial_tissue_diagram',
    structures: ['Simple Squamous', 'Simple Cuboidal', 'Simple Columnar', 'Stratified Squamous Keratinized', 'Basement Membrane'],
    supportedActions: ['toggle_layers', 'zoom_specimen', 'staining_info'],
    is3dSupported: false,
    technologyDescription: 'High-Resolution Vector Histology Specimen & Cellular Polarity Diagram',
    source: "Junqueira's Basic Histology & OpenStax (CC BY 4.0)",
    validationStatus: 'verified',
  },

  // 3. Molecular & Chemical (Level 4)
  dna_replication_fork: {
    id: 'dna_replication_fork',
    title: 'Molecular Replisome: DNA Replication Fork Machinery',
    subject: 'molecular_biology',
    level: 4,
    type: 'diagram',
    diagramId: 'dna_replication_fork',
    structures: ['DNA Helicase', 'Topoisomerase (Gyrase)', 'Single-Strand Binding Proteins', 'RNA Primase', 'DNA Polymerase III', 'Okazaki Fragments', 'DNA Ligase'],
    supportedActions: ['step_animation', 'inspect_enzyme', 'view_5_to_3_direction'],
    is3dSupported: false,
    technologyDescription: 'Multi-Step Interactive Vector Molecular Diagram',
    source: 'Alberts: Molecular Biology of the Cell & OpenStax',
    validationStatus: 'verified',
  },
  insulin_glut4_pathway: {
    id: 'insulin_glut4_pathway',
    title: 'Molecular Signaling: Insulin Receptor Kinase & GLUT4 Vesicle Translocation',
    subject: 'endocrinology',
    level: 4,
    type: 'diagram',
    diagramId: 'insulin_glut4_pathway',
    structures: ['Insulin Tetramer Receptor', 'IRS-1', 'PI3-Kinase', 'PIP3', 'Akt/PKB', 'AS160', 'GLUT4 Storage Vesicles'],
    supportedActions: ['step_animation', 'receptor_binding', 'vesicle_fusion'],
    is3dSupported: false,
    technologyDescription: 'Multi-Step Signal Transduction Cascade Vector Diagram',
    source: 'Lehninger Principles of Biochemistry & Guyton and Hall',
    validationStatus: 'verified',
  },
  action_potential_biophysics: {
    id: 'action_potential_biophysics',
    title: 'Electrophysiology: Neuronal Action Potential & Membrane Permeability',
    subject: 'neuroscience',
    level: 4,
    type: 'diagram',
    diagramId: 'action_potential_biophysics',
    structures: ['Voltage-Gated Na+ Channels', 'Voltage-Gated K+ Channels', 'Na+/K+ ATPase Pump', 'Threshold (-55mV)', 'Depolarization (+30mV)'],
    supportedActions: ['inspect_phase', 'toggle_permeability_curves'],
    is3dSupported: false,
    technologyDescription: 'Interactive Hodgkin-Huxley Membrane Potential Voltage Curve',
    source: 'Kandel Principles of Neural Science',
    validationStatus: 'verified',
  },
  atom_3d_model: {
    id: 'atom_3d_model',
    title: '3D Interactive Atomic Structure & Electron Shells',
    subject: 'chemistry',
    level: 4,
    type: 'diagram',
    diagramId: 'atom_orbital_model',
    structures: ['Protons', 'Neutrons', 'Nucleus', 'Electron Shells (n=1, n=2, n=3)', 'Bohr Orbitals'],
    supportedActions: ['rotate', 'quantum_transition', 'inspect_element'],
    is3dSupported: false,
    technologyDescription: 'Interactive Atomic Bohr-Sommerfeld Shell Representation',
    source: 'OpenStax Chemistry 2e (CC BY 4.0)',
    validationStatus: 'verified',
  },
  bonding_3d_model: {
    id: 'bonding_3d_model',
    title: '3D Chemical Bonding & Molecular Orbital Geometry',
    subject: 'chemistry',
    level: 4,
    type: 'diagram',
    diagramId: 'chemical_bonding_geometry',
    structures: ['Covalent Shared Electron Pairs', 'Ionic Cation-Anion Electrostatic Attraction', 'Polar Dipoles', 'Tetrahedral / Linear Geometries'],
    supportedActions: ['inspect_bond_type', 'measure_electronegativity'],
    is3dSupported: false,
    technologyDescription: 'Interactive Chemical Bonding & Orbital Overlap Representation',
    source: 'OpenStax Chemistry 2e (CC BY 4.0)',
    validationStatus: 'verified',
  },
};

/**
 * Resolve visualization plan for a scientific query or entity
 */
export function resolveRegistryVisualization(entityName, learningMode = 'basic') {
  if (!entityName) return null;

  const key = Object.keys(VISUALIZATION_REGISTRY).find(k => {
    const item = VISUALIZATION_REGISTRY[k];
    return (
      item.organName?.toLowerCase() === entityName.toLowerCase() ||
      item.title?.toLowerCase().includes(entityName.toLowerCase()) ||
      item.structures?.some(s => s.toLowerCase() === entityName.toLowerCase())
    );
  });

  if (!key) return null;
  const item = VISUALIZATION_REGISTRY[key];

  return {
    topic: item.title,
    learningMode,
    primaryLevel: item.level,
    panelCount: 1,
    targetStructure: item.organName || item.title,
    targetSystem: item.systemId,
    reasoning: `Selected verified ${item.technologyDescription} from Visualization Registry.`,
    panels: [
      {
        id: `panel-${item.id}`,
        title: item.title,
        level: item.level,
        type: item.type,
        systemId: item.systemId,
        organId: item.organId,
        organName: item.organName,
        viewingPreset: item.viewingPreset,
        diagramId: item.diagramId,
        specimenId: item.specimenId,
        reason: item.technologyDescription,
        is3dSupported: item.is3dSupported,
        technologyDescription: item.technologyDescription,
      },
    ],
    suggestedFollowUps: [
      `Explain the physiological mechanism of ${entityName}.`,
      `How does ${entityName} interact with surrounding biological systems?`,
      `Show exam-oriented NEET revision points for ${entityName}.`,
    ],
  };
}
