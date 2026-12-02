import fs from 'fs';
import path from 'path';

console.log('--- Testing BIO-005 Human Brain Implementation ---');

// 1. Asset check
const assetPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
if (!fs.existsSync(assetPath)) {
  console.error('FAIL: brain-nih3d.glb not found');
  process.exit(1);
}
const stats = fs.statSync(assetPath);
console.log(`✓ brain-nih3d.glb verified: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);

// 2. Data check
const dataFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio005BrainData.ts'), 'utf8');
const requiredStructures = [
  'frontal-lobe',
  'parietal-lobe',
  'temporal-lobe',
  'occipital-lobe',
  'cerebellum',
  'brainstem',
  'midbrain',
  'pons',
  'medulla-oblongata',
  'corpus-callosum',
  'thalamus',
  'hypothalamus',
  'hippocampus',
  'amygdala'
];

for (const struct of requiredStructures) {
  if (!dataFile.includes(`id: '${struct}'`)) {
    console.error(`FAIL: Missing structure ${struct} in bio005BrainData.ts`);
    process.exit(1);
  }
}
console.log(`✓ All ${requiredStructures.length} required brain structures verified in bio005BrainData.ts`);

// 3. Registry check
const registryFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/biologicalModelRegistry.ts'), 'utf8');
if (!registryFile.includes('BIO_005_BRAIN_MODEL')) {
  console.error('FAIL: BIO_005_BRAIN_MODEL not imported or registered');
  process.exit(1);
}
console.log('✓ BIO-005 registered in biologicalModelRegistry.ts');

// 4. Labels check
const labelsFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/globalModelLabels.ts'), 'utf8');
if (!labelsFile.includes('DEFAULT_BRAIN_LABELS') || !labelsFile.includes("model.id === 'BIO-005'")) {
  console.error('FAIL: DEFAULT_BRAIN_LABELS not integrated');
  process.exit(1);
}
console.log('✓ DEFAULT_BRAIN_LABELS verified');

// 5. Canvas component check
const canvasFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/Brain3DCanvas.tsx'), 'utf8');
if (!canvasFile.includes('export const Brain3DCanvas') || !canvasFile.includes('NihBrainSurfaceModel') || !canvasFile.includes('BrainSegmentedModel')) {
  console.error('FAIL: Brain3DCanvas missing core components');
  process.exit(1);
}
console.log('✓ Brain3DCanvas component verified');

// 6. Viewer integration check
const viewerFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx'), 'utf8');
if (!viewerFile.includes("<Brain3DCanvas") || !viewerFile.includes("brainViewMode")) {
  console.error('FAIL: Brain3DCanvas not integrated in BiologicalModelViewer');
  process.exit(1);
}
console.log('✓ BiologicalModelViewer integration verified');

console.log('ALL BIO-005 HUMAN BRAIN TESTS PASSED! 🎉');

