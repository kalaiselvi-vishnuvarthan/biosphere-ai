import fs from 'fs';
import path from 'path';

const allenPath = path.resolve('public/models/learning-lab/brain-segmented-allen.glb');
const buf = fs.readFileSync(allenPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

// Binary buffer
const binOffset = 20 + jsonChunkLen + 8; // header(12) + jsonChunk(8+jsonChunkLen) -> binHeader(8)
const binBuf = buf.subarray(binOffset);

console.log('Inspecting Mesh 1 (thalamus):');
const mesh1 = gltf.meshes[1];
const prim = mesh1.primitives[0];
const posAccessor = gltf.accessors[prim.attributes.POSITION];
const bufferView = gltf.bufferViews[posAccessor.bufferView];

console.log('Accessor type:', posAccessor.type, 'componentType:', posAccessor.componentType, 'count:', posAccessor.count);
console.log('BufferView byteOffset:', bufferView.byteOffset, 'byteLength:', bufferView.byteLength);

// Let's sample first 20 vertices
const floatArr = new Float32Array(binBuf.buffer, binBuf.byteOffset + (bufferView.byteOffset || 0), Math.min(posAccessor.count * 3, 60));
console.log('First 10 vertices (x,y,z):');
for (let i = 0; i < 10; i++) {
  console.log(`  v${i}: [${floatArr[i*3]}, ${floatArr[i*3+1]}, ${floatArr[i*3+2]}]`);
}

// Find how many vertices have coordinate > 30000 or < -30000
const allFloats = new Float32Array(binBuf.buffer, binBuf.byteOffset + (bufferView.byteOffset || 0), posAccessor.count * 3);
let boundaryCount = 0;
let innerCount = 0;
for (let i = 0; i < posAccessor.count; i++) {
  const x = allFloats[i*3];
  const y = allFloats[i*3+1];
  const z = allFloats[i*3+2];
  if (Math.abs(x) > 30000 || Math.abs(y) > 30000 || Math.abs(z) > 30000) {
    boundaryCount++;
  } else {
    innerCount++;
  }
}
console.log(`Mesh 1: boundary box vertices: ${boundaryCount}, inner vertices: ${innerCount}`);

