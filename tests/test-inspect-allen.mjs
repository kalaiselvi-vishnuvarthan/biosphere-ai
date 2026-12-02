import fs from 'fs';
import path from 'path';

const allenPath = path.resolve('public/models/learning-lab/brain-segmented-allen.glb');
const buf = fs.readFileSync(allenPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('--- Meshes in brain-segmented-allen.glb ---');
gltf.meshes.forEach((m, idx) => {
  const node = gltf.nodes.find(n => n.mesh === idx);
  console.log(`Mesh ${idx}: name="${m.name}" nodeName="${node ? node.name : 'none'}" primitives=${m.primitives.length}`);
  const posAccessorIdx = m.primitives[0].attributes.POSITION;
  const accessor = gltf.accessors[posAccessorIdx];
  console.log(`  min: [${accessor.min}], max: [${accessor.max}], count: ${accessor.count}`);
});

