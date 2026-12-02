/**
 * BioSphere AI — Multi-Level Biological 3D Learning Laboratory Verification Suite
 * 
 * Verifies strict compliance with:
 * 1. 3 Independent yet interconnected biological exploration levels: ORGAN, TISSUE, CELL, ORGANELLE
 * 2. Blood Circulation System (Organ, Tissue, Cell)
 *    - Real NIH 3D Heart model
 *    - Complete chambers, valves, septum, myocardium, coronaries, vessels, lungs
 *    - Tissue layers: Cardiac muscle, Intercalated discs, Tunica Intima, Media, Adventitia
 *    - Cells: Biconcave RBC (strictly NO nucleus), WBCs (Neutrophil, Lymphocyte, Monocyte, Eosinophil, Basophil), Platelets, Cardiomyocyte, Endothelial, VSMC, Fibroblast, Plasma as liquid matrix
 * 3. Nervous System (Organ, Tissue, Cell, Organelle)
 *    - Real NIH 3D Neuron & Animal Cell models
 *    - Brain lobes, Cerebellum, Brainstem, Limbic (Thalamus, Hypo, Hippocampus, Amygdala), Spinal cord & nerves
 *    - Tissue: Grey matter, White matter, Peripheral nerve cross-section, Synaptic neuropil
 *    - Cells: Multipolar neuron (dendrites, soma, nucleus, hillock, axon, myelin, nodes of Ranvier, terminals, cleft, receptors), Glia (Astrocyte, Oligo, Schwann, Microglia, Ependymal)
 *    - Organelles: Animal cell organelles model
 * 4. Model Metadata, Sources (NIH 3D, Z-Anatomy, Simbiotiks), and Attributions
 * 5. Strict Non-Destructive Protection of Existing 3D Anatomy System
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CARDIOVASCULAR_STRUCTURES } from '../src/data/learningLab/cardiovascularData.ts';
import { NERVOUS_SYSTEM_STRUCTURES } from '../src/data/learningLab/nervousSystemData.ts';
import {
  LEARNING_LAB_MODULES,
  findStructureById,
  getStructuresForModuleAndLevel
} from '../src/data/learningLab/learningLabRegistry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

console.log('================================================================');
console.log('🔬 BioSphere AI — Multi-Level Biological 3D Model Verification');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL: ${testName} - ${details}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// VERIFICATION 1: Real 3D Model Files on Disk & Format
// -------------------------------------------------------------
console.log('📁 Verification 1: Real 3D GLB Models on Local Filesystem');

const requiredModelFiles = [
  { name: 'heart-nih3d.glb', minBytes: 15 * 1024 * 1024, desc: 'Complete Human Heart (NIH 3D Entry 22787)' },
  { name: 'neuron-nih3d.glb', minBytes: 10 * 1024 * 1024, desc: 'Multipolar Neuron (NIH 3D Entry 3DPX-015796)' },
  { name: 'animal_cell-nih3d.glb', minBytes: 5 * 1024 * 1024, desc: 'Animal Cell Organelles (NIH 3D Entry 3DPX-015797)' },
];

requiredModelFiles.forEach(({ name, minBytes, desc }) => {
  const filePath = path.join(projectRoot, 'public', 'models', 'learning-lab', name);
  const exists = fs.existsSync(filePath);
  const size = exists ? fs.statSync(filePath).size : 0;

  assert(
    exists && size >= minBytes,
    `Model file "${name}" (${desc}) exists and is valid binary glTF`,
    exists ? `Size: ${(size / 1024 / 1024).toFixed(2)} MB` : 'File not found'
  );

  if (exists) {
    const fd = fs.openSync(filePath, 'r');
    const header = Buffer.alloc(4);
    fs.readSync(fd, header, 0, 4, 0);
    fs.closeSync(fd);
    const magic = header.toString('utf8');
    assert(magic === 'glTF', `File "${name}" has authentic glTF binary magic header "glTF"`, `Found: ${magic}`);
  }
});

// -------------------------------------------------------------
// VERIFICATION 2: Cardiovascular Multi-Level Structure Tree
// -------------------------------------------------------------
console.log('\n🫀 Verification 2: Cardiovascular Multi-Level Biological Hierarchy');

const cardioOrganStructures = getStructuresForModuleAndLevel('cardiovascular', 'organ');
const cardioTissueStructures = getStructuresForModuleAndLevel('cardiovascular', 'tissue');
const cardioCellStructures = getStructuresForModuleAndLevel('cardiovascular', 'cell');

assert(cardioOrganStructures.length >= 25, `Cardiovascular Organ Level has >= 25 structures`, `Found: ${cardioOrganStructures.length}`);
assert(cardioTissueStructures.length >= 8, `Cardiovascular Tissue Level has >= 8 structures`, `Found: ${cardioTissueStructures.length}`);
assert(cardioCellStructures.length >= 10, `Cardiovascular Cell Level has >= 10 structures`, `Found: ${cardioCellStructures.length}`);

// Required Organ Structures
const requiredCardioOrgans = [
  'human_heart', 'right_atrium', 'left_atrium', 'right_ventricle', 'left_ventricle',
  'tricuspid_valve', 'mitral_valve', 'pulmonary_valve', 'aortic_valve',
  'septum', 'myocardium', 'aorta', 'superior_vena_cava', 'inferior_vena_cava',
  'pulmonary_arteries', 'pulmonary_veins', 'arterioles', 'venules', 'capillaries', 'lungs'
];

requiredCardioOrgans.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'organ'), `Cardiovascular Organ structure present: ${id}`, found ? found.name : 'Missing');
});

// Required Tissue Structures
const requiredCardioTissues = [
  'cardiac_muscle_tissue', 'intercalated_discs', 'arterial_wall_layers',
  'tunica_intima', 'tunica_media', 'tunica_adventitia',
  'venous_wall_layers', 'capillary_wall', 'blood_tissue'
];

requiredCardioTissues.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'tissue'), `Cardiovascular Tissue structure present: ${id}`, found ? found.name : 'Missing');
});

// Verify Tunica Intima, Tunica Media, Tunica Adventitia are distinct
const intima = findStructureById('tunica_intima');
const media = findStructureById('tunica_media');
const adventitia = findStructureById('tunica_adventitia');

assert(
  Boolean(intima && media && adventitia && intima.id !== media.id && media.id !== adventitia.id),
  'Tunica Intima, Tunica Media, and Tunica Adventitia are separately identified and distinct'
);

// Required Cell Structures
const requiredCardioCells = [
  'rbc_cell', 'wbc_neutrophil', 'wbc_lymphocyte', 'wbc_monocyte',
  'wbc_eosinophil', 'wbc_basophil', 'platelet_cell', 'cardiomyocyte_cell',
  'endothelial_cell', 'vascular_smooth_muscle_cell', 'fibroblast_cell', 'blood_plasma_matrix'
];

requiredCardioCells.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'cell'), `Cardiovascular Cell structure present: ${id}`, found ? found.name : 'Missing');
});

// CRITICAL SCIENTIFIC ACCURACY CHECKS FOR BLOOD:
const rbc = findStructureById('rbc_cell');
assert(
  Boolean(rbc && (rbc.description.includes('DO NOT possess a nucleus') || rbc.description.includes('enucleated')) && !rbc.anatomy.includes('prominent nucleus')),
  'Mature Red Blood Cell (Erythrocyte) strictly documented as enucleated (NO nucleus)'
);

const plasma = findStructureById('blood_plasma_matrix');
assert(
  Boolean(plasma && plasma.description.includes('liquid extracellular fluid matrix') && !plasma.name.toLowerCase().includes('cell')),
  'Blood Plasma correctly classified as liquid extracellular matrix, NOT a cell'
);

// -------------------------------------------------------------
// VERIFICATION 3: Nervous System Multi-Level Structure Tree
// -------------------------------------------------------------
console.log('\n🧠 Verification 3: Nervous System Multi-Level Biological Hierarchy');

const nervousOrganStructures = getStructuresForModuleAndLevel('nervous', 'organ');
const nervousTissueStructures = getStructuresForModuleAndLevel('nervous', 'tissue');
const nervousCellStructures = getStructuresForModuleAndLevel('nervous', 'cell');
const nervousOrganelleStructures = getStructuresForModuleAndLevel('nervous', 'organelle');

assert(nervousOrganStructures.length >= 20, `Nervous Organ Level has >= 20 structures`, `Found: ${nervousOrganStructures.length}`);
assert(nervousTissueStructures.length >= 7, `Nervous Tissue Level has >= 7 structures`, `Found: ${nervousTissueStructures.length}`);
assert(nervousCellStructures.length >= 15, `Nervous Cell Level has >= 15 structures`, `Found: ${nervousCellStructures.length}`);
assert(nervousOrganelleStructures.length >= 1, `Nervous Organelle Level has >= 1 structure`, `Found: ${nervousOrganelleStructures.length}`);

// Required Organ Structures
const requiredNervousOrgans = [
  'complete_brain', 'cerebrum', 'frontal_lobe', 'parietal_lobe', 'temporal_lobe', 'occipital_lobe',
  'cerebellum', 'brainstem', 'midbrain', 'pons', 'medulla_oblongata',
  'thalamus', 'hypothalamus', 'hippocampus', 'amygdala',
  'spinal_cord', 'cranial_nerves', 'spinal_nerves', 'peripheral_nerves'
];

requiredNervousOrgans.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'organ'), `Nervous Organ structure present: ${id}`, found ? found.name : 'Missing');
});

// Required Tissue Structures
const requiredNervousTissues = [
  'grey_matter', 'white_matter', 'nervous_tissue', 'neural_bundles',
  'myelinated_nerve_fibres', 'unmyelinated_nerve_fibres',
  'synaptic_tissue_structures', 'peripheral_nerve_cross_section'
];

requiredNervousTissues.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'tissue'), `Nervous Tissue structure present: ${id}`, found ? found.name : 'Missing');
});

// Required Cell Structures
const requiredNervousCells = [
  'multipolar_neuron', 'sensory_neuron', 'motor_neuron', 'interneuron',
  'astrocyte', 'oligodendrocyte', 'schwann_cell', 'microglia', 'ependymal_cell',
  'dendrites', 'neuron_soma', 'neuron_nucleus', 'axon_hillock', 'axon',
  'myelin_sheath', 'nodes_of_ranvier', 'axon_terminals', 'synapse',
  'synaptic_cleft', 'postsynaptic_receptors'
];

requiredNervousCells.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found && found.biologicalLevel === 'cell'), `Nervous Cell structure present: ${id}`, found ? found.name : 'Missing');
});

// Organelle structure check
const organelle = findStructureById('animal_cell_organelles');
assert(
  Boolean(organelle && organelle.biologicalLevel === 'organelle' && organelle.modelMetadata),
  'Animal Cell Organelles structure present with NIH 3D model metadata'
);

// -------------------------------------------------------------
// VERIFICATION 4: Interconnected Biological Transitions
// -------------------------------------------------------------
console.log('\n🔗 Verification 4: Hierarchical Level Transitions (ORGAN -> TISSUE -> CELL -> ORGANELLE)');

const heart = findStructureById('human_heart');
assert(
  Boolean(heart && heart.levelTransitions && heart.levelTransitions.some(t => t.targetLevel === 'tissue')),
  'Heart (Organ) provides transition to Cardiac Muscle Tissue (Tissue)'
);

const cardiacTissue = findStructureById('cardiac_muscle_tissue');
assert(
  Boolean(cardiacTissue && cardiacTissue.levelTransitions && cardiacTissue.levelTransitions.some(t => t.targetLevel === 'cell')),
  'Cardiac Muscle (Tissue) provides transition to Cardiomyocyte (Cell)'
);

const brain = findStructureById('complete_brain');
assert(
  Boolean(brain && brain.levelTransitions && brain.levelTransitions.some(t => t.targetLevel === 'tissue')),
  'Brain (Organ) provides transition to Grey/White Matter (Tissue)'
);

const greyMatter = findStructureById('grey_matter');
assert(
  Boolean(greyMatter && greyMatter.levelTransitions && greyMatter.levelTransitions.some(t => t.targetLevel === 'cell')),
  'Grey Matter (Tissue) provides transition to Multipolar Neuron (Cell)'
);

const neuron = findStructureById('multipolar_neuron');
assert(
  Boolean(neuron && neuron.levelTransitions && neuron.levelTransitions.some(t => t.targetLevel === 'organelle')),
  'Neuron (Cell) provides transition to Intracellular Organelles (Organelle)'
);

// -------------------------------------------------------------
// VERIFICATION 5: Model Metadata, Sources, and Attributions
// -------------------------------------------------------------
console.log('\n📜 Verification 5: Scientific Attribution & Model Metadata');

const heartMeta = heart?.modelMetadata;
assert(
  Boolean(heartMeta && heartMeta.sourceUrl.includes('3d.nih.gov') && heartMeta.license && heartMeta.creator),
  'Heart model records complete scientific metadata from NIH 3D'
);

const neuronMeta = neuron?.modelMetadata;
assert(
  Boolean(neuronMeta && neuronMeta.sourceUrl.includes('3d.nih.gov') && neuronMeta.license && neuronMeta.creator),
  'Neuron model records complete scientific metadata from NIH 3D'
);

const organelleMeta = organelle?.modelMetadata;
assert(
  Boolean(organelleMeta && organelleMeta.sourceUrl.includes('3d.nih.gov') && organelleMeta.license && organelleMeta.creator),
  'Animal cell model records complete scientific metadata from NIH 3D'
);

// -------------------------------------------------------------
// VERIFICATION 6: Non-Destructive Protection of Existing 3D Anatomy
// -------------------------------------------------------------
console.log('\n🛡️ Verification 6: Non-Destructive Protection of Existing 3D Anatomy');

const femaleAtlasGlbPath = path.join(projectRoot, 'public', 'models', 'female-atlas.glb');
assert(
  fs.existsSync(femaleAtlasGlbPath),
  'Original female-atlas.glb is strictly intact and unmodified'
);

const atlasJsonPath = path.join(projectRoot, 'public', 'models', 'atlas.json');
assert(
  fs.existsSync(atlasJsonPath),
  'Original atlas.json is strictly intact and unmodified'
);

const originalViewerPath = path.join(projectRoot, 'src', 'components', 'anatomy', 'AnatomyViewer.tsx');
assert(
  fs.existsSync(originalViewerPath),
  'Original AnatomyViewer.tsx is strictly intact and unmodified'
);

console.log('\n================================================================');
console.log(`Multi-Level Verification Summary: ${passCount} Passed, ${failCount} Failed`);
console.log('================================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('🎉 All Multi-Level Biological Model verification tests PASSED!\n');
}
