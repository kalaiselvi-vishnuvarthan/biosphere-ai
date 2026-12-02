import * as THREE from 'three';
import fs from 'fs';
import path from 'path';

// Let's check the bounding box of brain-nih3d.glb
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('Root nodes:', gltf.scenes[gltf.scene || 0].nodes.map(idx => gltf.nodes[idx]));
console.log('All nodes:');
gltf.nodes.forEach((n, i) => console.log(i, n.name, 'scale:', n.scale, 'rotation:', n.rotation, 'translation:', n.translation, 'children:', n.children, 'mesh:', n.mesh));

