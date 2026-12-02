import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';
import http from 'http';

global.self = global;
global.window = global;

console.log('====================================================');
console.log('   BioSphere AI — Verification of BIO-008, 009, 010');
console.log('====================================================\n');

let allPassed = true;

function assert(condition, message) {
  if (condition) {
    console.log('  [PASS]', message);
  } else {
    console.error('  [FAIL]', message);
    allPassed = false;
  }
}

async function checkUrl(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      resolve({ status: res.statusCode, length: parseInt(res.headers['content-length'] || '0', 10) });
    }).on('error', (err) => {
      resolve({ status: 0, error: err.message });
    });
  });
}

async function verifyOrgan(name, file, expectedMeshes) {
  console.log(`\n--- Verifying ${name} (${file}) ---`);
  const pubPath = `public/models/learning-lab/${file}`;
  const distPath = `dist/models/learning-lab/${file}`;

  assert(fs.existsSync(pubPath), `File exists in public: ${pubPath}`);
  const stat = fs.statSync(pubPath);
  assert(stat.size > 200000, `File size is substantial medical asset: ${(stat.size / 1024).toFixed(1)} KB`);
  assert(fs.existsSync(distPath), `File exists in dist: ${distPath}`);

  const buf = fs.readFileSync(pubPath);
  const loader = new GLTFLoader();
  const gltf = await new Promise((res, rej) => loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej));
  gltf.scene.updateMatrixWorld(true);

  const foundMeshes = new Set();
  let totalVerts = 0;
  gltf.scene.traverse(o => {
    if (o.isMesh) {
      foundMeshes.add(o.name);
      totalVerts += o.geometry.attributes.position.count;
    }
  });

  console.log(`  Total vertices: ${totalVerts.toLocaleString()}`);
  assert(totalVerts > 10000, `Rich polygon density (>10,000 vertices): ${totalVerts}`);

  expectedMeshes.forEach(meshName => {
    assert(foundMeshes.has(meshName), `Mesh present: ${meshName}`);
  });

  // Verify HTTP serve
  const httpRes = await checkUrl(`http://localhost:5173/models/learning-lab/${file}`);
  assert(httpRes.status === 200, `HTTP GET http://localhost:5173/models/learning-lab/${file} returned 200 OK (${httpRes.length} bytes)`);
}

async function run() {
  await verifyOrgan('BIO-008 Human Lungs', 'lungs-biomedical.glb', [
    'right-superior-lobe', 'right-middle-lobe', 'right-inferior-lobe',
    'left-superior-lobe', 'left-inferior-lobe',
    'trachea', 'carina', 'right-main-bronchus', 'left-main-bronchus',
    'right-bronchial-tree', 'left-bronchial-tree',
    'right-pulmonary-artery', 'left-pulmonary-artery',
    'right-superior-pulmonary-vein', 'left-superior-pulmonary-vein'
  ]);

  await verifyOrgan('BIO-009 Human Liver', 'liver-biomedical.glb', [
    'right-lobe', 'left-lobe', 'caudate-lobe', 'quadrate-lobe',
    'bare-area', 'falciform-ligament', 'gallbladder', 'common-bile-duct',
    'hepatic-portal-vein', 'hepatic-artery', 'inferior-vena-cava', 'hepatic-veins',
    'hepatic-lobule-parenchyma', 'central-vein'
  ]);

  await verifyOrgan('BIO-010 Human Kidney', 'kidney-biomedical.glb', [
    'renal-capsule', 'renal-cortex', 'renal-columns', 'renal-medulla',
    'renal-papillae', 'major-calyces', 'renal-pelvis', 'renal-artery', 'renal-vein',
    'glomerulus-bowmans-capsule', 'proximal-convoluted-tubule', 'loop-of-henle',
    'distal-convoluted-tubule', 'collecting-duct'
  ]);

  console.log('\n====================================================');
  if (allPassed) {
    console.log('  ALL VERIFICATIONS PASSED WITH 100% SUCCESS!');
  } else {
    console.error('  SOME CHECKS FAILED!');
    process.exit(1);
  }
  console.log('====================================================\n');
}

run().catch(console.error);

