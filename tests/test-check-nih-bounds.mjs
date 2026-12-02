import fs from 'fs';
import path from 'path';

const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('--- Accessors in brain-nih3d.glb ---');
const posAccessorIdx = gltf.meshes[0].primitives[0].attributes.POSITION;
const acc = gltf.accessors[posAccessorIdx];
console.log('Position min:', acc.min, 'max:', acc.max, 'count:', acc.count);

console.log('Nodes:');
gltf.nodes.forEach((n, i) => {
  console.log(`Node ${i} (${n.name}): mesh=${n.mesh} scale=${JSON.stringify(n.scale)} rot=${JSON.stringify(n.rotation)} trans=${JSON.stringify(n.translation)}`);
});

