import * as THREE from 'three';
import fs from 'fs';
import path from 'path';

// Let's test segmenting brain-nih3d.glb into anatomical lobes
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

// Binary buffer
const binOffset = 20 + jsonChunkLen + 8;
const binBuf = buf.subarray(binOffset);

const prim = gltf.meshes[0].primitives[0];
const posAccessor = gltf.accessors[prim.attributes.POSITION];
const posView = gltf.bufferViews[posAccessor.bufferView];
const positions = new Float32Array(binBuf.buffer, binBuf.byteOffset + (posView.byteOffset || 0), posAccessor.count * 3);

const idxAccessor = gltf.accessors[prim.indices];
const idxView = gltf.bufferViews[idxAccessor.bufferView];
let indices;
if (idxAccessor.componentType === 5123) { // UNSIGNED_SHORT
  indices = new Uint16Array(binBuf.buffer, binBuf.byteOffset + (idxView.byteOffset || 0), idxAccessor.count);
} else if (idxAccessor.componentType === 5125) { // UNSIGNED_INT
  indices = new Uint32Array(binBuf.buffer, binBuf.byteOffset + (idxView.byteOffset || 0), idxAccessor.count);
}

console.log('Total vertices:', posAccessor.count, 'Total indices:', indices.length, 'Triangles:', indices.length / 3);

// For each triangle, compute its centroid in local mesh space
// min: [-37.85, -22.19, -43.85] max: [38.23, 63.27, 55.25]
function classify(cx, cy, cz) {
  // Cerebellum: inferoposterior
  if (cy < 10 && cz < -8 && Math.abs(cx) > 4) return 'cerebellum';
  // Brainstem: inferomedial central
  if (cy < 2 && Math.abs(cx) <= 10 && cz >= -15 && cz <= 10) return 'brainstem';
  // Occipital lobe: posterior cranial
  if (cz < -15 && cy >= 10) return 'occipital-lobe';
  // Frontal lobe: anterior cranial
  if (cz > 12) return 'frontal-lobe';
  // Temporal lobe: inferolateral
  if (Math.abs(cx) > 22 && cy < 26 && cz >= -15 && cz <= 12) return 'temporal-lobe';
  // Parietal lobe: superior-posterior crown
  return 'parietal-lobe';
}

const counts = {};
for (let t = 0; t < indices.length / 3; t++) {
  const i0 = indices[t*3];
  const i1 = indices[t*3+1];
  const i2 = indices[t*3+2];

  const cx = (positions[i0*3] + positions[i1*3] + positions[i2*3]) / 3;
  const cy = (positions[i0*3+1] + positions[i1*3+1] + positions[i2*3+1]) / 3;
  const cz = (positions[i0*3+2] + positions[i1*3+2] + positions[i2*3+2]) / 3;

  const lobe = classify(cx, cy, cz);
  counts[lobe] = (counts[lobe] || 0) + 1;
}

console.log('Lobe triangle distribution on authentic NIH brain:');
Object.entries(counts).forEach(([k, v]) => console.log(`  ${k}: ${v} triangles (${(v / (indices.length / 3) * 100).toFixed(1)}%)`));

