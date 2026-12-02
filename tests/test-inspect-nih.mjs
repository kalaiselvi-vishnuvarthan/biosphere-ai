import fs from 'fs';
import path from 'path';

const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('Meshes:', JSON.stringify(gltf.meshes, null, 2));
console.log('Nodes:', JSON.stringify(gltf.nodes, null, 2));
console.log('Materials:', JSON.stringify(gltf.materials, null, 2));
console.log('Images:', gltf.images ? gltf.images.length : 0);
console.log('Textures:', gltf.textures ? gltf.textures.length : 0);

