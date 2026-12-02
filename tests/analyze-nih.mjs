import fs from 'fs';
import path from 'path';

const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('--- NIH 3D Brain Analysis ---');
console.log('Meshes count:', gltf.meshes.length);
console.log('Mesh 0 primitives:', gltf.meshes[0].primitives.length);
const prim = gltf.meshes[0].primitives[0];
console.log('Indices count:', gltf.accessors[prim.indices].count);
console.log('Triangles count:', gltf.accessors[prim.indices].count / 3);
console.log('Position vertices count:', gltf.accessors[prim.attributes.POSITION].count);
console.log('Material 0:', gltf.materials[0].name);
console.log('Images:', gltf.images.map(img => img.name || img.uri || 'embedded mimeType=' + img.mimeType));

