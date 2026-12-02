import fs from 'fs';
import path from 'path';

console.log('--- Testing BIO-008 Human Lungs Integration ---');

// 1. Verify GLB assets
const pubPath = path.resolve('public/models/learning-lab/lungs-biomedical.glb');
const distPath = path.resolve('dist/models/learning-lab/lungs-biomedical.glb');

if (!fs.existsSync(pubPath)) {
  console.error('FAIL: public/models/learning-lab/lungs-biomedical.glb missing');
  process.exit(1);
}
const pubStat = fs.statSync(pubPath);
console.log(`✓ public/models/learning-lab/lungs-biomedical.glb exists (${(pubStat.size / 1024).toFixed(1)} KB)`);

if (fs.existsSync(distPath)) {
  const distStat = fs.statSync(distPath);
  console.log(`✓ dist/models/learning-lab/lungs-biomedical.glb exists (${(distStat.size / 1024).toFixed(1)} KB)`);
}

// 2. Verify GLB structure & meshes
const buf = fs.readFileSync(pubPath);
const magic = buf.toString('utf8', 0, 4);
const version = buf.readUInt32LE(4);
if (magic !== 'glTF' || version !== 2) {
  console.error('FAIL: Invalid GLTF binary header');
  process.exit(1);
}
console.log(`✓ Valid glTF 2.0 binary asset verified`);

const jsonChunkLen = buf.readUInt32LE(12);
const jsonChunkType = buf.toString('utf8', 16, 20);
if (jsonChunkType !== 'JSON') {
  console.error('FAIL: Expected JSON chunk');
  process.exit(1);
}

const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonChunkLen));
console.log(`✓ Meshes count: ${gltf.meshes.length}`);
console.log(`✓ Nodes count: ${gltf.nodes.length}`);

const requiredMeshes = [
  'right-superior-lobe',
  'right-middle-lobe',
  'right-inferior-lobe',
  'left-superior-lobe',
  'left-inferior-lobe',
  'trachea',
  'carina',
  'right-main-bronchus',
  'left-main-bronchus',
  'right-pulmonary-artery',
  'left-pulmonary-artery',
  'terminal-bronchiole'
];

const nodeNames = new Set(gltf.nodes.map(n => n.name).filter(Boolean));
for (const req of requiredMeshes) {
  if (!nodeNames.has(req)) {
    console.error(`FAIL: Missing required mesh node: ${req}`);
    process.exit(1);
  }
}
console.log(`✓ All core anatomical meshes verified (${nodeNames.size} total nodes)`);

// 3. Verify registry and data exports
const registryFile = fs.readFileSync('src/data/biologicalLibrary/biologicalModelRegistry.ts', 'utf8');
if (!registryFile.includes('BIO-008') || !registryFile.includes('BIO_008_LUNGS_MODEL')) {
  console.error('FAIL: BIO_008_LUNGS_MODEL missing in registry');
  process.exit(1);
}
console.log('✓ BIO_008_LUNGS_MODEL wired in registry');

const labelsFile = fs.readFileSync('src/data/biologicalLibrary/models/globalModelLabels.ts', 'utf8');
if (!labelsFile.includes('DEFAULT_LUNGS_LABELS') || !labelsFile.includes('lbl-BIO-008-')) {
  console.error('FAIL: DEFAULT_LUNGS_LABELS missing in globalModelLabels.ts');
  process.exit(1);
}
console.log('✓ DEFAULT_LUNGS_LABELS wired in globalModelLabels.ts');

const viewerFile = fs.readFileSync('src/components/model-library/viewer/BiologicalModelViewer.tsx', 'utf8');
if (!viewerFile.includes('Lungs3DCanvas') || !viewerFile.includes("model.id === 'BIO-008'")) {
  console.error('FAIL: Lungs3DCanvas not wired in BiologicalModelViewer.tsx');
  process.exit(1);
}
console.log('✓ Lungs3DCanvas wired into BiologicalModelViewer.tsx');

console.log('--- ALL BIO-008 LUNGS CHECKS PASSED! ---');

