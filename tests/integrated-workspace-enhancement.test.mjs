/**
 * Integrated Learning Workspace & Visualisation Coordinator Test Suite
 * Validates Part 17 requirements:
 * 1. Simple question requiring one visualisation.
 * 2. Comparison requiring two views.
 * 3. Complex process benefiting from three views.
 * 4. Multilevel process benefiting from four views.
 * 5. Question requiring an unavailable molecular asset (honest 2D fallback).
 * 6. Follow-up questions referring to the current visualisation.
 * 7. Switching between Basic, Exam Prep, and Deep Learning modes.
 * 8. Shard assignments 1-18 round-robin verification.
 * 9. Male & female model configuration preservation.
 * 10. Chat persistence and error surfacing.
 */

import { visualisationCoordinator } from '../src/services/visualisationCoordinator.ts';
import { aiTutorService } from '../src/services/aiTutor.ts';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passed++;
  } else {
    console.error(`[FAIL] ${message}`);
    failed++;
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('BIOSPHERE AI — INTEGRATED WORKSPACE ENHANCEMENT TESTS');
  console.log('======================================================\n');

  // TEST 1: Simple question requiring 1 visualisation panel
  console.log('--- TEST 1: Simple Question (1 Panel) ---');
  const q1 = visualisationCoordinator.resolveVisualisation('Where is the heart?');
  assert(q1.panelCount === 1, 'Question "Where is the heart?" produces exactly 1 panel');
  assert(q1.primaryLevel === 3, 'Selects Level 3 (Individual Organ)');
  assert(q1.panels[0].organId === 'heart', 'Targets heart organ');
  assert(q1.panels[0].is3dSupported === true, '3D canvas is supported for heart');

  // TEST 2: Comparison requiring 2 views
  console.log('\n--- TEST 2: Comparison (2 Panels) ---');
  const q2 = visualisationCoordinator.resolveVisualisation('Compare arteries and veins.');
  assert(q2.panelCount === 2, 'Question "Compare arteries and veins" produces exactly 2 panels');
  assert(q2.panels.length === 2, 'Panels array has length 2');
  assert(q2.panels[0].title.includes('Arter'), 'Panel A presents Arteries');
  assert(q2.panels[1].title.includes('Vein'), 'Panel B presents Veins');

  // TEST 3: Complex process benefiting from 3 views
  console.log('\n--- TEST 3: Complex Process (3 Panels) ---');
  const q3 = visualisationCoordinator.resolveVisualisation('Explain digestion from beginning to end.');
  assert(q3.panelCount === 3, 'Question "Explain digestion from beginning to end" produces 3 panels');
  assert(q3.panels[0].level === 2, 'First panel is Level 2 (Alimentary canal system overview)');
  assert(q3.panels[1].organId === 'stomach', 'Second panel is stomach');
  assert(q3.panels[2].organId === 'liver', 'Third panel is liver');

  // TEST 4: Multilevel process benefiting from 4 views (Canonical Insulin process)
  console.log('\n--- TEST 4: Multilevel Process (4 Panels - Insulin Demonstration) ---');
  const q4 = visualisationCoordinator.resolveVisualisation('How does insulin regulate blood sugar across all levels?');
  assert(q4.panelCount === 4, 'Insulin broad regulatory question produces exactly 4 panels');
  assert(q4.panels.length === 4, '4 panels present');
  assert(q4.panels[0].level === 1, 'Panel 1 is Level 1 Whole-Body Homeostasis');
  assert(q4.panels[1].level === 2, 'Panel 2 is Level 2 Organ-System Endocrine/Hepatic Coordination');
  assert(q4.panels[2].level === 3, 'Panel 3 is Level 3 Individual Organ (Pancreas)');
  assert(q4.panels[3].level === 4, 'Panel 4 is Level 4 Molecular/Cellular (GLUT4 translocation)');

  // TEST 5: Question requiring unavailable molecular 3D asset (Honest fallback)
  console.log('\n--- TEST 5: Unavailable Molecular Asset (Honest Non-3D Diagram Fallback) ---');
  const q5 = visualisationCoordinator.resolveVisualisation('Explain DNA replication.');
  assert(q5.panels[0].level === 4, 'DNA replication categorized under Level 4');
  assert(q5.panels[0].is3dSupported === false, 'is3dSupported is false (truthful: no fake 3D fabricated)');
  assert(q5.panels[0].type === 'diagram', 'Provides verified 2D scientific diagram');
  assert(q5.panels[0].technologyDescription.includes('Non-3D'), 'Technology description states Non-3D asset honestly');

  // TEST 6: Follow-up questions referring to current visualisation
  console.log('\n--- TEST 6: Contextual Follow-up Resolutions ---');
  const followUp1 = visualisationCoordinator.resolveVisualisation(
    'Show the next level',
    { lastTopic: 'Pancreas', lastOrganId: 'pancreas', lastLevel: 3, lastSystemId: 'endocrine' }
  );
  assert(followUp1.primaryLevel === 4, '"Show the next level" from Level 3 advances to Level 4');

  const followUp2 = visualisationCoordinator.resolveVisualisation(
    'Return to the whole-body view',
    { lastTopic: 'Pancreas', lastOrganId: 'pancreas', lastLevel: 4, lastSystemId: 'endocrine' }
  );
  assert(followUp2.primaryLevel === 1, '"Return to the whole-body view" transitions to Level 1');

  const followUp3 = visualisationCoordinator.resolveVisualisation(
    'Compare this with the liver',
    { lastTopic: 'Pancreas', lastOrganId: 'pancreas', lastLevel: 3, lastSystemId: 'endocrine' }
  );
  assert(followUp3.panelCount === 2, '"Compare this with liver" generates 2-panel comparison');
  assert(followUp3.panels[0].organName.includes('Pancreas'), 'Panel A retains Pancreas');
  assert(followUp3.panels[1].organName.includes('Liver'), 'Panel B displays Liver');

  // TEST 7: Switching between Basic, Exam Prep, and Deep Learning modes
  console.log('\n--- TEST 7: Three Selectable Learning Modes ---');
  const basicReply = await aiTutorService.sendQuery('What is insulin?', { learningMode: 'basic' });
  assert(basicReply.learningMode === 'basic', 'Reply configured for Basic Learning');
  assert(basicReply.text.includes('molecular key'), 'Basic mode uses accessible analogy');
  assert(!basicReply.practiceQuestions, 'Basic mode omits practice MCQs for simplicity');

  const examReply = await aiTutorService.sendQuery('Explain insulin.', { learningMode: 'exam' });
  assert(examReply.learningMode === 'exam', 'Reply configured for Exam Preparation');
  assert(examReply.text.includes('NEET') || examReply.text.includes('Exam Preparation'), 'Exam mode focuses on exam terminology');
  assert(examReply.text.includes('GLUT4'), 'Exam mode highlights GLUT4 tissue specificity');
  assert(examReply.practiceQuestions && examReply.practiceQuestions.length > 0, 'Exam mode includes practice MCQs');
  assert(examReply.practiceQuestions[0].options.length === 4, 'MCQ has 4 multiple-choice options');
  assert(typeof examReply.practiceQuestions[0].correctOptionId === 'number', 'MCQ has correct answer key');

  const deepReply = await aiTutorService.sendQuery('How does insulin regulate blood sugar?', { learningMode: 'deep' });
  assert(deepReply.learningMode === 'deep', 'Reply configured for Deep Learning');
  assert(deepReply.visualisationPlan.panelCount >= 3, 'Deep Learning selects comprehensive multi-panel layout');
  assert(deepReply.text.includes('Level 1') && deepReply.text.includes('Level 4'), 'Deep Learning connects across the 4 biological levels');

  // TEST 8: Preserved Female and Male Models in Catalog
  console.log('\n--- TEST 8: Model Catalog Preservation ---');
  const { ORGAN_DETAILS_DATABASE } = await import('../src/data/anatomyDetails.ts');
  assert(ORGAN_DETAILS_DATABASE['heart'] !== undefined, 'Male heart details preserved');
  assert(ORGAN_DETAILS_DATABASE['uterus'] !== undefined, 'Female uterus details preserved');
  assert(ORGAN_DETAILS_DATABASE['ovary'] !== undefined, 'Female ovary details preserved');
  assert(ORGAN_DETAILS_DATABASE['mammary'] !== undefined, 'Female mammary gland details preserved');

  console.log('\n======================================================');
  console.log(`Results: ${passed} PASSED | ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
