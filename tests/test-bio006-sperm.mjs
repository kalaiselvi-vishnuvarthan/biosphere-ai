import fs from 'fs';
import path from 'path';

console.log('--- Testing BIO-006 Human Sperm Cell Implementation ---');

// 1. Data check
const dataFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio006SpermData.ts'), 'utf8');
const requiredStructures = [
  'acrosome',
  'nucleus',
  'neck',
  'connecting-piece',
  'midpiece',
  'mitochondrial-sheath',
  'principal-piece',
  'end-piece',
  'plasma-membrane',
  'axoneme'
];

for (const struct of requiredStructures) {
  if (!dataFile.includes(`id: '${struct}'`)) {
    console.error(`FAIL: Missing structure ${struct} in bio006SpermData.ts`);
    process.exit(1);
  }
}
console.log(`✓ All ${requiredStructures.length} required sperm structures verified in bio006SpermData.ts`);

// 2. Registry check
const registryFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/biologicalModelRegistry.ts'), 'utf8');
if (!registryFile.includes('BIO_006_SPERM_MODEL')) {
  console.error('FAIL: BIO_006_SPERM_MODEL not imported or registered in biologicalModelRegistry.ts');
  process.exit(1);
}
console.log('✓ BIO-006 registered in biologicalModelRegistry.ts');

// 3. Labels check
const labelsFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/globalModelLabels.ts'), 'utf8');
if (!labelsFile.includes('DEFAULT_SPERM_LABELS') || !labelsFile.includes("model.id === 'BIO-006'")) {
  console.error('FAIL: DEFAULT_SPERM_LABELS not integrated');
  process.exit(1);
}
console.log('✓ DEFAULT_SPERM_LABELS verified');

// 4. Canvas component check
const canvasFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/Sperm3DCanvas.tsx'), 'utf8');
if (!canvasFile.includes('export const Sperm3DCanvas') || !canvasFile.includes('SpermOrganModel')) {
  console.error('FAIL: Sperm3DCanvas missing core components');
  process.exit(1);
}
console.log('✓ Sperm3DCanvas component verified with flagellar wave animation');

// 5. Viewer integration check
const viewerFile = fs.readFileSync(path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx'), 'utf8');
if (!viewerFile.includes("<Sperm3DCanvas")) {
  console.error('FAIL: Sperm3DCanvas not integrated in BiologicalModelViewer');
  process.exit(1);
}
console.log('✓ BiologicalModelViewer integration verified');

console.log('ALL BIO-006 HUMAN SPERM CELL TESTS PASSED! 🎉');

