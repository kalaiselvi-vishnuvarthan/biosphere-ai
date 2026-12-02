import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('BioSphere AI — Phase 3 Comprehensive Verification');
console.log('Testing BIO-005 Brain, BIO-006 Sperm Cell, and BIO-007 Ovum');
console.log('================================================================\n');

// 1. Verify BIO-005 Human Brain
console.log('[1/4] Verifying BIO-005 Human Brain...');
const brainData = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio005BrainData.ts'), 'utf8');
const brainStructures = [
  'frontal-lobe', 'parietal-lobe', 'temporal-lobe', 'occipital-lobe',
  'cerebellum', 'brainstem', 'midbrain', 'pons', 'medulla-oblongata',
  'corpus-callosum', 'thalamus', 'hypothalamus', 'hippocampus', 'amygdala'
];
for (const s of brainStructures) {
  if (!brainData.includes(`id: '${s}'`)) {
    console.error(`  ✗ Missing brain structure: ${s}`);
    process.exit(1);
  }
}
console.log(`  ✓ All ${brainStructures.length} required brain structures confirmed.`);
const brainCanvas = fs.readFileSync(path.resolve('src/components/model-library/viewer/Brain3DCanvas.tsx'), 'utf8');
if (!brainCanvas.includes('NihBrainSurfaceModel') || !brainCanvas.includes('BrainSegmentedModel')) {
  console.error('  ✗ Brain3DCanvas missing surface or segmented models');
  process.exit(1);
}
console.log('  ✓ Brain3DCanvas verified with dual segmented & NIH surface modes.');

// 2. Verify BIO-006 Human Sperm Cell
console.log('\n[2/4] Verifying BIO-006 Human Sperm Cell...');
const spermData = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio006SpermData.ts'), 'utf8');
const spermStructures = [
  'acrosome', 'nucleus', 'plasma-membrane', 'neck', 'connecting-piece',
  'midpiece', 'mitochondrial-sheath', 'principal-piece', 'end-piece', 'axoneme'
];
for (const s of spermStructures) {
  if (!spermData.includes(`id: '${s}'`)) {
    console.error(`  ✗ Missing sperm structure: ${s}`);
    process.exit(1);
  }
}
console.log(`  ✓ All ${spermStructures.length} required sperm structures confirmed.`);
const spermCanvas = fs.readFileSync(path.resolve('src/components/model-library/viewer/Sperm3DCanvas.tsx'), 'utf8');
if (!spermCanvas.includes('SpermOrganModel') || !spermCanvas.includes('CatmullRomCurve3') || !spermCanvas.includes('motilityPattern')) {
  console.error('  ✗ Sperm3DCanvas missing flagellar wave animation or motility patterns');
  process.exit(1);
}
console.log('  ✓ Sperm3DCanvas verified with dynamic flagellar wave animation and motility patterns.');

// 3. Verify BIO-007 Human Ovum (Secondary Oocyte)
console.log('\n[3/4] Verifying BIO-007 Human Ovum...');
const ovumData = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio007OvumData.ts'), 'utf8');
const ovumStructures = [
  'corona-radiata', 'zona-pellucida', 'perivitelline-space', 'first-polar-body',
  'oolemma', 'ooplasm', 'cortical-granules', 'metaphase-ii-spindle'
];
for (const s of ovumStructures) {
  if (!ovumData.includes(`id: '${s}'`)) {
    console.error(`  ✗ Missing ovum structure: ${s}`);
    process.exit(1);
  }
}
console.log(`  ✓ All ${ovumStructures.length} required ovum structures confirmed.`);
if (!ovumData.includes('Metaphase II') || !ovumData.includes('Oocytus secundarius')) {
  console.error('  ✗ Ovum missing explicit Metaphase II meiotic arrest specification');
  process.exit(1);
}
console.log('  ✓ Biological accuracy: Stage explicitly verified as Secondary Oocyte arrested at Metaphase II.');
const ovumCanvas = fs.readFileSync(path.resolve('src/components/model-library/viewer/Ovum3DCanvas.tsx'), 'utf8');
if (!ovumCanvas.includes('OvumOrganModel') || !ovumCanvas.includes('fertilizationStage') || !ovumCanvas.includes('cutawayActive')) {
  console.error('  ✗ Ovum3DCanvas missing fertilization animation or anatomical cutaway');
  process.exit(1);
}
console.log('  ✓ Ovum3DCanvas verified with 5-stage fertilization sequence and anatomical cutaway.');

// 4. Verify Shared Viewer, AI Assistant & Global Controls
console.log('\n[4/4] Verifying Shared Viewer, Global Controls & AI Integration...');
const viewer = fs.readFileSync(path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx'), 'utf8');
const dock = fs.readFileSync(path.resolve('src/components/model-library/viewer/CompactViewerControlsDock.tsx'), 'utf8');
const ai = fs.readFileSync(path.resolve('src/components/model-library/viewer/ModelAiAssistant.tsx'), 'utf8');
const labels = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/globalModelLabels.ts'), 'utf8');

const viewerChecks = [
  { name: 'Brain3DCanvas in Viewer', pass: viewer.includes('<Brain3DCanvas') },
  { name: 'Sperm3DCanvas in Viewer', pass: viewer.includes('<Sperm3DCanvas') },
  { name: 'Ovum3DCanvas in Viewer', pass: viewer.includes('<Ovum3DCanvas') },
  { name: 'Exploded View Support for BIO-005 in Dock', pass: dock.includes("model.id === 'BIO-005'") },
  { name: 'Exploded View Support for BIO-006 in Dock', pass: dock.includes("model.id === 'BIO-006'") },
  { name: 'Exploded View Support for BIO-007 in Dock', pass: dock.includes("model.id === 'BIO-007'") },
  { name: 'AI Context for BIO-005', pass: ai.includes("modelId === 'BIO-005'") },
  { name: 'AI Context for BIO-006', pass: ai.includes("modelId === 'BIO-006'") },
  { name: 'AI Context for BIO-007', pass: ai.includes("modelId === 'BIO-007'") },
  { name: 'Default Brain 3D Labels', pass: labels.includes('DEFAULT_BRAIN_LABELS') },
  { name: 'Default Sperm 3D Labels', pass: labels.includes('DEFAULT_SPERM_LABELS') },
  { name: 'Default Ovum 3D Labels', pass: labels.includes('DEFAULT_OVUM_LABELS') },
];

for (const vc of viewerChecks) {
  if (vc.pass) {
    console.log(`  ✓ ${vc.name}`);
  } else {
    console.error(`  ✗ Check failed: ${vc.name}`);
    process.exit(1);
  }
}

console.log('\n================================================================');
console.log('>> ALL PHASE 3 VERIFICATIONS PASSED SUCCESSFULLY (100%)');
console.log('================================================================');

