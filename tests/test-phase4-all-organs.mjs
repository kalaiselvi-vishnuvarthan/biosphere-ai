import fs from 'fs';
import path from 'path';

console.log('=====================================================');
console.log('   BioSphere AI — Full 10-Model Library Verification  ');
console.log('=====================================================');

const registryPath = path.resolve('src/data/biologicalLibrary/biologicalModelRegistry.ts');
const registryCode = fs.readFileSync(registryPath, 'utf8');

const labelsPath = path.resolve('src/data/biologicalLibrary/models/globalModelLabels.ts');
const labelsCode = fs.readFileSync(labelsPath, 'utf8');

const viewerPath = path.resolve('src/components/model-library/viewer/BiologicalModelViewer.tsx');
const viewerCode = fs.readFileSync(viewerPath, 'utf8');

const models = [
  { id: 'BIO-001', name: 'Human Heart', asset: 'public/models/learning-lab/heart-organui.glb', canvas: 'Heart3DCanvas' },
  { id: 'BIO-002', name: 'Neuron', asset: 'public/models/learning-lab/neuron-nih3d.glb', canvas: 'Neuron3DCanvas' },
  { id: 'BIO-003', name: 'Red Blood Cell', asset: null, canvas: 'Rbc3DCanvas' },
  { id: 'BIO-004', name: 'White Blood Cell', asset: null, canvas: 'Wbc3DCanvas' },
  { id: 'BIO-005', name: 'Human Brain', asset: 'public/models/learning-lab/brain-segmented-allen.glb', canvas: 'Brain3DCanvas' },
  { id: 'BIO-006', name: 'Sperm Cell', asset: 'public/models/learning-lab/sperm-cell-biomedical.glb', canvas: 'Sperm3DCanvas' },
  { id: 'BIO-007', name: 'Human Ovum', asset: 'public/models/learning-lab/ovum-cell-biomedical.glb', canvas: 'Ovum3DCanvas' },
  { id: 'BIO-008', name: 'Human Lungs', asset: 'public/models/learning-lab/lungs-biomedical.glb', canvas: 'Lungs3DCanvas' },
  { id: 'BIO-009', name: 'Human Liver', asset: 'public/models/learning-lab/liver-biomedical.glb', canvas: 'Liver3DCanvas' },
  { id: 'BIO-010', name: 'Human Kidney', asset: 'public/models/learning-lab/kidney-biomedical.glb', canvas: 'Kidney3DCanvas' },
];

let allPassed = true;

for (const m of models) {
  process.stdout.write(`Checking ${m.id} (${m.name})... `);
  
  // 1. Check registry
  if (!registryCode.includes(m.id)) {
    console.error(`FAIL: ${m.id} not found in registry`);
    allPassed = false;
    continue;
  }

  // 2. Check 3D asset if GLB
  if (m.asset) {
    const fullAsset = path.resolve(m.asset);
    if (!fs.existsSync(fullAsset)) {
      console.error(`FAIL: Asset ${m.asset} missing on disk`);
      allPassed = false;
      continue;
    }
  }

  // 3. Check labels wiring
  const hasLabels = labelsCode.includes(`lbl-${m.id}-`) || (m.id === 'BIO-002' && labelsCode.includes('DEFAULT_NEURON_LABELS'));
  if (!hasLabels) {
    console.error(`FAIL: ${m.id} labels not found in globalModelLabels.ts`);
    allPassed = false;
    continue;
  }

  // 4. Check canvas wiring in viewer
  if (!viewerCode.includes(m.canvas) || !viewerCode.includes(`model.id === '${m.id}'`)) {
    console.error(`FAIL: ${m.canvas} not wired for ${m.id} in BiologicalModelViewer.tsx`);
    allPassed = false;
    continue;
  }

  console.log('✓ OK');
}

if (!allPassed) {
  console.error('\nVerification failed for one or more models.');
  process.exit(1);
}

console.log('\n=====================================================');
console.log('   ALL 10 MODELS VERIFIED & OPERATIONAL!            ');
console.log('=====================================================');
