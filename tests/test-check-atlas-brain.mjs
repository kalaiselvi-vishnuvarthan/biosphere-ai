import * as THREE from 'three';
import fs from 'fs';
import path from 'path';

// Let's inspect the female atlas brain or check if there is a brain in female-atlas.glb or any other source
const femaleAtlasPath = path.resolve('public/models/female-atlas.glb');
console.log('female-atlas exists:', fs.existsSync(femaleAtlasPath), 'size:', fs.statSync(femaleAtlasPath).size);

const buf = fs.readFileSync(femaleAtlasPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

console.log('--- Checking female-atlas.glb for brain meshes ---');
const brainNodes = gltf.nodes.filter(n => n.name && n.name.toLowerCase().includes('brain'));
console.log('Brain nodes in female-atlas:', brainNodes.map(n => n.name));

const organNodes = gltf.nodes.filter(n => n.name && (n.name.toLowerCase().includes('cerebr') || n.name.toLowerCase().includes('cerebell')));
console.log('Cerebrum/cerebellum nodes in female-atlas:', organNodes.map(n => n.name));

