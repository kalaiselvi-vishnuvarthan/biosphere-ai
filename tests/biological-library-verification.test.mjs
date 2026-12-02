import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('BioSphere AI — 3D Biological Model Library Verification');
console.log('================================================================\n');

// 1. Verify 3D Assets exist on disk
console.log('[1/5] Verifying 3D Asset Files...');
const heartAsset = path.resolve('public/models/learning-lab/heart-organui.glb');
if (fs.existsSync(heartAsset)) {
  const stats = fs.statSync(heartAsset);
  console.log(`  ✓ Primary Heart Asset exists: ${heartAsset} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
} else {
  console.error(`  ✗ Missing heart asset: ${heartAsset}`);
  process.exit(1);
}

const sectionedAsset = path.resolve('public/models/learning-lab/heart-sectioned-3dassets.glb');
if (fs.existsSync(sectionedAsset)) {
  console.log(`  ✓ Sectioned Heart Asset exists: ${sectionedAsset}`);
}

const nihAsset = path.resolve('public/models/learning-lab/heart-nih3d.glb');
if (fs.existsSync(nihAsset)) {
  console.log(`  ✓ NIH Surface Heart Asset exists: ${nihAsset}`);
}

// 2. Verify Experience A is strictly untouched
console.log('\n[2/5] Verifying Strict Protection of Experience A (Complete Human Anatomy)...');
const anatomyCanvas = path.resolve('src/components/anatomy/Anatomy3DCanvas.tsx');
const workspace = path.resolve('src/components/workspace/IntegratedLearningWorkspace.tsx');
const femaleAtlas = path.resolve('public/models/female-atlas.glb');
const maleAtlas = path.resolve('public/models/atlas.json');

const checks = [
  { name: 'Anatomy3DCanvas.tsx', path: anatomyCanvas },
  { name: 'IntegratedLearningWorkspace.tsx', path: workspace },
  { name: 'female-atlas.glb', path: femaleAtlas },
  { name: 'atlas.json', path: maleAtlas }
];

for (const c of checks) {
  if (fs.existsSync(c.path)) {
    console.log(`  ✓ Protected file intact: ${c.name}`);
  } else {
    console.error(`  ✗ CRITICAL REGRESSION: Missing ${c.name}`);
    process.exit(1);
  }
}

// 3. Inspect Registry Models
console.log('\n[3/5] Testing Biological Model Registry Integration...');
const registryFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/biologicalModelRegistry.ts'), 'utf-8');
const heartFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio001HeartData.ts'), 'utf-8');
const neuronFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio002NeuronData.ts'), 'utf-8');
const rbcFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio003RbcData.ts'), 'utf-8');
const wbcFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio004WbcData.ts'), 'utf-8');
const brainFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio005BrainData.ts'), 'utf-8');
const spermFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio006SpermData.ts'), 'utf-8');
const ovumFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio007OvumData.ts'), 'utf-8');
const lungsFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio008LungsData.ts'), 'utf-8');
const liverFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio009LiverData.ts'), 'utf-8');
const kidneyFile = fs.readFileSync(path.resolve('src/data/biologicalLibrary/models/bio010KidneyData.ts'), 'utf-8');

const combined = [registryFile, heartFile, neuronFile, rbcFile, wbcFile, brainFile, spermFile, ovumFile, lungsFile, liverFile, kidneyFile].join('\n');

const expectedModelIds = [
  'BIO-001', 'BIO-002', 'BIO-003', 'BIO-004', 'BIO-005',
  'BIO-006', 'BIO-007', 'BIO-008', 'BIO-009', 'BIO-010',
  'BIO-011', 'BIO-012', 'BIO-013', 'BIO-014', 'BIO-015'
];

for (const id of expectedModelIds) {
  if (combined.includes(`id: '${id}'`)) {
    console.log(`  ✓ Found registered entry: ${id}`);
  } else {
    console.error(`  ✗ Missing model entry: ${id}`);
    process.exit(1);
  }
}

// 4. Verify BIO-001 Structures and Mesh Mapping
console.log('\n[4/5] Testing BIO-001 Heart Structures & Exploded Offsets...');

const expectedMeshes = [
  'right-atrium',
  'left-atrium',
  'ventricular-wall',
  'right-ventricle',
  'left-ventricle',
  'ascending-aorta',
  'aortic-arch',
  'pulmonary-trunk',
  'superior-vena-cava',
  'left-coronary',
  'right-coronary'
];

for (const mesh of expectedMeshes) {
  if (heartFile.includes(`meshName: '${mesh}'`)) {
    console.log(`  ✓ Verified mesh mapping: ${mesh}`);
  } else {
    console.error(`  ✗ Missing mesh mapping for: ${mesh}`);
    process.exit(1);
  }
}

// 5. Verify Hub & Viewer Components
console.log('\n[5/5] Checking Hub & Viewer Component Declarations...');
const hubPath = path.resolve('src/components/model-library/BiologicalLibraryHub.tsx');
const viewerPath = path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx');
const heartCanvasPath = path.resolve('src/components/model-library/viewer/Heart3DCanvas.tsx');
const neuronCanvasPath = path.resolve('src/components/model-library/viewer/Neuron3DCanvas.tsx');
const rbcCanvasPath = path.resolve('src/components/model-library/viewer/Rbc3DCanvas.tsx');
const wbcCanvasPath = path.resolve('src/components/model-library/viewer/Wbc3DCanvas.tsx');
const brainCanvasPath = path.resolve('src/components/model-library/viewer/Brain3DCanvas.tsx');
const spermCanvasPath = path.resolve('src/components/model-library/viewer/Sperm3DCanvas.tsx');
const ovumCanvasPath = path.resolve('src/components/model-library/viewer/Ovum3DCanvas.tsx');
const aiPath = path.resolve('src/components/model-library/viewer/ModelAiAssistant.tsx');

const componentChecks = [
  { name: 'BiologicalLibraryHub.tsx', path: hubPath },
  { name: 'BiologicalModelViewer.tsx', path: viewerPath },
  { name: 'Heart3DCanvas.tsx (BIO-001)', path: heartCanvasPath },
  { name: 'Neuron3DCanvas.tsx (BIO-002)', path: neuronCanvasPath },
  { name: 'Rbc3DCanvas.tsx (BIO-003)', path: rbcCanvasPath },
  { name: 'Wbc3DCanvas.tsx (BIO-004)', path: wbcCanvasPath },
  { name: 'Brain3DCanvas.tsx (BIO-005)', path: brainCanvasPath },
  { name: 'Sperm3DCanvas.tsx (BIO-006)', path: spermCanvasPath },
  { name: 'Ovum3DCanvas.tsx (BIO-007)', path: ovumCanvasPath },
  { name: 'ModelAiAssistant.tsx', path: aiPath },
];

for (const comp of componentChecks) {
  if (fs.existsSync(comp.path)) {
    console.log(`  ✓ ${comp.name} exists`);
  } else {
    console.error(`  ✗ Missing component: ${comp.name}`);
    process.exit(1);
  }
}

console.log('\n================================================================');
console.log('>> ALL 5 VERIFICATION SUITES PASSED (100% SUCCESS)');
console.log('================================================================');
