import fs from 'fs';
import path from 'path';

const p = path.resolve('public/models/learning-lab/lungs-biomedical.glb');
const buf = fs.readFileSync(p);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('Meshes count:', gltf.meshes.length);
console.log('Nodes count:', gltf.nodes.length);
console.log('Named nodes:');
gltf.nodes.forEach((n, i) => {
  if (n.name) console.log(`  ${i}: ${n.name} (mesh=${n.mesh})`);
});

