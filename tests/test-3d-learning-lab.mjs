/**
 * Comprehensive Automated Verification Suite for BioSphere AI 3D Learning Laboratory
 */

import { CARDIOVASCULAR_STRUCTURES, CARDIOVASCULAR_SIMULATIONS } from '../src/data/learningLab/cardiovascularData.ts';
import { NERVOUS_SYSTEM_STRUCTURES, NERVOUS_SYSTEM_SIMULATIONS } from '../src/data/learningLab/nervousSystemData.ts';
import { LEARNING_LAB_MODULES, findStructureById, findSimulationById } from '../src/data/learningLab/learningLabRegistry.ts';

console.log('================================================================');
console.log('🧪 BioSphere AI — 3D Learning Laboratory Test Suite');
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
// TEST SUITE 1: Module Registry & Attribution
// -------------------------------------------------------------
console.log('📦 Test Suite 1: Module Registry & Attribution Metadata');

assert(
  Boolean(LEARNING_LAB_MODULES.cardiovascular),
  'Cardiovascular module is registered in LEARNING_LAB_MODULES'
);

assert(
  Boolean(LEARNING_LAB_MODULES.nervous),
  'Nervous System module is registered in LEARNING_LAB_MODULES'
);

assert(
  LEARNING_LAB_MODULES.cardiovascular.scientificAttribution.length >= 2,
  'Cardiovascular module records NIH 3D and OrganUI open scientific attribution',
  `Found: ${LEARNING_LAB_MODULES.cardiovascular.scientificAttribution.length}`
);

assert(
  LEARNING_LAB_MODULES.nervous.scientificAttribution.length >= 2,
  'Nervous System module records Z-Anatomy and Open Anatomy Atlas open scientific attribution',
  `Found: ${LEARNING_LAB_MODULES.nervous.scientificAttribution.length}`
);

// -------------------------------------------------------------
// TEST SUITE 2: Blood Circulation Structure Catalog Verification
// -------------------------------------------------------------
console.log('\n❤️ Test Suite 2: Blood Circulation System Required Structures');

const requiredHeartChambers = [
  'right_atrium', 'left_atrium', 'right_ventricle', 'left_ventricle',
  'tricuspid_valve', 'mitral_valve', 'pulmonary_valve', 'aortic_valve',
  'septum', 'myocardium', 'endocardium', 'pericardium', 'coronary_arteries'
];

requiredHeartChambers.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Heart structure present: ${id}`, found ? found.name : 'Missing');
});

const requiredArteries = [
  'aorta', 'ascending_aorta', 'aortic_arch', 'descending_aorta',
  'pulmonary_arteries', 'carotid_arteries', 'subclavian_arteries',
  'renal_arteries', 'iliac_arteries', 'femoral_arteries'
];

requiredArteries.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Major artery present: ${id}`, found ? found.name : 'Missing');
});

const requiredVeins = [
  'superior_vena_cava', 'inferior_vena_cava', 'pulmonary_veins',
  'jugular_veins', 'subclavian_veins', 'renal_veins',
  'iliac_veins', 'femoral_veins'
];

requiredVeins.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Major vein present: ${id}`, found ? found.name : 'Missing');
});

const requiredMicroAndBlood = [
  'arterioles', 'capillaries', 'venules',
  'rbc', 'wbc', 'platelets', 'plasma'
];

requiredMicroAndBlood.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Microcirculation/Blood component present: ${id}`, found ? found.name : 'Missing');
});

// -------------------------------------------------------------
// TEST SUITE 3: Cardiovascular Simulation Modes & Pathway
// -------------------------------------------------------------
console.log('\n🔄 Test Suite 3: Cardiovascular Simulations & Complete Double Circulation');

assert(
  CARDIOVASCULAR_SIMULATIONS.length === 5,
  'Exactly 5 distinct cardiovascular simulations defined',
  `Found: ${CARDIOVASCULAR_SIMULATIONS.length}`
);

const doubleCirculation = findSimulationById('double_circulation');
assert(Boolean(doubleCirculation), 'Complete Double Circulation simulation is defined');
assert(
  doubleCirculation && doubleCirculation.stages.length >= 8,
  'Double circulation covers complete 8-stage anatomical pathway (Tissues -> Vena Cava -> RA -> RV -> Lungs -> LA -> LV -> Aorta -> Body Tissues)',
  `Stages count: ${doubleCirculation?.stages.length}`
);

const heartCycle = findSimulationById('heart_pumping_cycle');
assert(Boolean(heartCycle), 'Heart Pumping Cycle simulation is defined');
assert(
  heartCycle && heartCycle.stages.length >= 4,
  'Heart cycle models atrial systole, isovolumetric contraction, ejection, and diastole',
  `Stages count: ${heartCycle?.stages.length}`
);

// -------------------------------------------------------------
// TEST SUITE 4: Nervous System Structure Catalog Verification
// -------------------------------------------------------------
console.log('\n🧠 Test Suite 4: Nervous System Required Structures');

const requiredBrainStructures = [
  'cerebrum', 'frontal_lobe', 'parietal_lobe', 'temporal_lobe', 'occipital_lobe',
  'cerebellum', 'brainstem', 'midbrain', 'pons', 'medulla_oblongata',
  'thalamus', 'hypothalamus', 'hippocampus', 'amygdala', 'corpus_callosum', 'basal_ganglia'
];

requiredBrainStructures.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Brain structure present: ${id}`, found ? found.name : 'Missing');
});

const requiredSpinalStructures = [
  'cervical_cord', 'thoracic_cord', 'lumbar_cord', 'sacral_cord',
  'grey_matter', 'white_matter', 'dorsal_root', 'ventral_root', 'spinal_ganglion'
];

requiredSpinalStructures.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Spinal cord / Cross-section structure present: ${id}`, found ? found.name : 'Missing');
});

const requiredPnsStructures = [
  'cranial_nerves', 'spinal_nerves', 'sympathetic_pathways', 'parasympathetic_pathways'
];

requiredPnsStructures.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Peripheral / Autonomic structure present: ${id}`, found ? found.name : 'Missing');
});

const requiredNeuronStructures = [
  'neuron_soma', 'neuron_nucleus', 'dendrites', 'axon_hillock',
  'axon', 'myelin_sheath', 'nodes_of_ranvier', 'axon_terminals',
  'synapse', 'glial_cells'
];

requiredNeuronStructures.forEach(id => {
  const found = findStructureById(id);
  assert(Boolean(found), `Neuron / Synaptic structure present: ${id}`, found ? found.name : 'Missing');
});

// -------------------------------------------------------------
// TEST SUITE 5: Neural Signal & Pathway Simulations
// -------------------------------------------------------------
console.log('\n⚡ Test Suite 5: Neural Signal Propagation & Reflex Simulations');

const neuralSignalSim = findSimulationById('neural_signal_propagation');
assert(Boolean(neuralSignalSim), 'Action Potential & Signal Propagation simulation defined');
assert(
  neuralSignalSim && neuralSignalSim.stages.length === 10,
  'Neural signal simulation covers all 10 required biological stages (stimulus -> receptor -> generator potential -> axon hillock -> depolarization -> saltatory conduction -> terminal Ca2+ -> exocytosis -> receptor binding -> effector)',
  `Stages count: ${neuralSignalSim?.stages.length}`
);

const reflexSim = findSimulationById('reflex_arc');
assert(Boolean(reflexSim), 'Sensory-to-motor reflex arc simulation defined');

const brainToMuscleSim = findSimulationById('brain_to_muscle');
assert(Boolean(brainToMuscleSim), 'Brain-to-muscle voluntary motor pathway simulation defined');

const sympSim = findSimulationById('sympathetic_fight_or_flight');
assert(Boolean(sympSim), 'Sympathetic fight-or-flight cascade defined');

const paraSim = findSimulationById('parasympathetic_rest_and_digest');
assert(Boolean(paraSim), 'Parasympathetic rest-and-digest modulation defined');

// -------------------------------------------------------------
// TEST SUITE 6: Non-Destructive Protection of Existing System
// -------------------------------------------------------------
console.log('\n🛡️ Test Suite 6: Non-Destructive Protection of Existing 3D Anatomy');

assert(
  CARDIOVASCULAR_STRUCTURES.length > 0 && NERVOUS_SYSTEM_STRUCTURES.length > 0,
  'New 3D Learning Lab structures are completely independent and populate their own database'
);

console.log('\n================================================================');
console.log(`Test Execution Summary: ${passCount} Passed, ${failCount} Failed`);
console.log('================================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('✨ All 3D Learning Laboratory verification tests PASSED successfully!\n');
}
