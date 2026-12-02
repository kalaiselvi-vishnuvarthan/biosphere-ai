import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 1. Load female skin reference
const skinBuf = fs.readFileSync('./public/models/female-body.glb');
const loader = new GLTFLoader();
const skinGltf = await new Promise(r => loader.parse(skinBuf.buffer.slice(skinBuf.byteOffset, skinBuf.byteOffset + skinBuf.byteLength), '', r));
let skinMesh;
skinGltf.scene.traverse(o => { if (o.isMesh) skinMesh = o; });
const skinBox = new THREE.Box3().setFromObject(skinMesh);

console.log('=== IMMUTABLE FEMALE SKIN REFERENCE ===');
console.log('Skin Y: [', skinBox.min.y.toFixed(3), '..', skinBox.max.y.toFixed(3), '], Height =', (skinBox.max.y - skinBox.min.y).toFixed(3));
console.log('Skin X: [', skinBox.min.x.toFixed(3), '..', skinBox.max.x.toFixed(3), '], Width  =', (skinBox.max.x - skinBox.min.x).toFixed(3));
console.log('Skin Z: [', skinBox.min.z.toFixed(3), '..', skinBox.max.z.toFixed(3), '], Depth  =', (skinBox.max.z - skinBox.min.z).toFixed(3));

// 2. Load Beniwal Atlas
const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
const chunkBuffers = [];
for (let i = 0; i < atlas.chunks.length; i++) {
  chunkBuffers.push(fs.readFileSync(`public/models/female-${i}.bin`).buffer);
}

function getFloat32Array(buffer, byteOffset, length) {
  return byteOffset % 4 === 0
    ? new Float32Array(buffer, byteOffset, length)
    : new Float32Array(buffer.slice(byteOffset, byteOffset + length * 4));
}

// Compute raw bounds per system
const systemBoxes = {};
atlas.parts.forEach(p => {
  const buf = chunkBuffers[p.chunk];
  if (!buf) return;
  const pos = getFloat32Array(buf, p.positions, p.vertexCount * 3);
  const sys = p.system;
  if (!systemBoxes[sys]) systemBoxes[sys] = new THREE.Box3();
  for (let i = 0; i < p.vertexCount; i++) {
    systemBoxes[sys].expandByPoint(new THREE.Vector3(pos[i*3], pos[i*3+1], pos[i*3+2]));
  }
});

console.log('\n=== RAW BENIWAL FEMALE SYSTEMS BOUNDS ===');
for (const [sys, box] of Object.entries(systemBoxes)) {
  console.log(
    sys.padEnd(16),
    'Y: [' + box.min.y.toFixed(3) + '..' + box.max.y.toFixed(3) + ']',
    'X: [' + box.min.x.toFixed(3) + '..' + box.max.x.toFixed(3) + ']',
    'Z: [' + box.min.z.toFixed(3) + '..' + box.max.z.toFixed(3) + ']'
  );
}
