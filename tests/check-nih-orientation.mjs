import fs from 'fs';
import path from 'path';

// Let's check the orientation of the mesh vertices in brain-nih3d.glb
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('Scenes in brain-nih3d:', gltf.scenes);
console.log('Default scene:', gltf.scene);
const rootNodeIdx = gltf.scenes[gltf.scene || 0].nodes[0];
console.log('Root node index:', rootNodeIdx);
console.log('Root node:', gltf.nodes[rootNodeIdx]);

