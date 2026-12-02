import fs from 'fs';
import path from 'path';

console.log('--- Testing BIO-007 Human Ovum Implementation ---');

// 1. Data check
const dataFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio007OvumData.ts'), 'utf8');
const requiredStructures = [
  'corona-radiata',
  'zona-pellucida',
  'perivitelline-space',
  'first-polar-body',
  'oolemma',
  'ooplasm',
  'cortical-granules',
  'metaphase-ii-spindle'
];

for (const struct of requiredStructures) {
  if (!dataFile.includes(`id: '${struct}'`)) {
    console.error(`FAIL: Missing structure ${struct} in bio007OvumData.ts`);
    process.exit(1);
  }
}
console.log(`✓ All ${requiredStructures.length} required ovum structures verified in bio007OvumData.ts`);

// 2. Biological accuracy check (Metaphase II arrest)
if (!dataFile.includes('Metaphase II') || !dataFile.includes('Oocytus secundarius')) {
  console.error('FAIL: Missing explicit Metaphase II meiotic arrest biological specification');
  process.exit(1);
}
console.log('✓ Biological accuracy: Stage explicitly specified as Secondary Oocyte arrested at Metaphase II');

// 3. Registry check
const registryFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/biologicalModelRegistry.ts'), 'utf8');
if (!registryFile.includes('BIO_007_OVUM_MODEL')) {
  console.error('FAIL: BIO_007_OVUM_MODEL not imported or registered in biologicalModelRegistry.ts');
  process.exit(1);
}
console.log('✓ BIO-007 registered in biologicalModelRegistry.ts');

// 4. Labels check
const labelsFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/globalModelLabels.ts'), 'utf8');
if (!labelsFile.includes('DEFAULT_OVUM_LABELS') || !labelsFile.includes("model.id === 'BIO-007'")) {
  console.error('FAIL: DEFAULT_OVUM_LABELS not integrated');
  process.exit(1);
}
console.log('✓ DEFAULT_OVUM_LABELS verified');

// 5. Canvas component check
const canvasFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/Ovum3DCanvas.tsx'), 'utf8');
if (!canvasFile.includes('export const Ovum3DCanvas') || !canvasFile.includes('fertilizationStage') || !canvasFile.includes('cutawayActive')) {
  console.error('FAIL: Ovum3DCanvas missing core components');
  process.exit(1);
}
console.log('✓ Ovum3DCanvas component verified with fertilization sequence and cutaway view');

// 6. Viewer integration check
const viewerFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx'), 'utf8');
if (!viewerFile.includes("<Ovum3DCanvas")) {
  console.error('FAIL: Ovum3DCanvas not integrated in BiologicalModelViewer');
  process.exit(1);
}
console.log('✓ BiologicalModelViewer integration verified');

console.log('ALL BIO-007 HUMAN OVUM TESTS PASSED! 🎉');

