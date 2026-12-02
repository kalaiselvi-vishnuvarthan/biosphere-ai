import * as THREE from 'three';
import fs from 'fs';
import path from 'path';

// Let's compute exact bounds for brain-nih3d.glb
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const buf = fs.readFileSync(nihPath);
const jsonChunkLen = buf.readUInt32LE(12);
const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
const gltf = JSON.parse(jsonStr);

// Node 0 mesh 0
const posAcc = gltf.accessors[gltf.meshes[0].primitives[0].attributes.POSITION];
console.log('Original mesh min:', posAcc.min);
console.log('Original mesh max:', posAcc.max);

// Node 2 has scale [0.01, 0.01, 0.01]
// Node 3 and Node 5 have opposite rotations around X that cancel out
const minW = posAcc.min.map(v => v * 0.01);
const maxW = posAcc.max.map(v => v * 0.01);
console.log('World min (m):', minW);
console.log('World max (m):', maxW);

const sizeX = maxW[0] - minW[0];
const sizeY = maxW[1] - minW[1];
const sizeZ = maxW[2] - minW[2];
console.log(`Dimensions in meters: ${sizeX.toFixed(3)}m wide x ${sizeY.toFixed(3)}m high x ${sizeZ.toFixed(3)}m deep`);

const centerX = (minW[0] + maxW[0]) / 2;
const centerY = (minW[1] + maxW[1]) / 2;
const centerZ = (minW[2] + maxW[2]) / 2;
console.log(`Center in meters: [${centerX.toFixed(3)}, ${centerY.toFixed(3)}, ${centerZ.toFixed(3)}]`);

// In Three.js viewer:
// We want max dimension to be ~2.2 units for a comfortable camera view at distance 3.8:
const maxDim = Math.max(sizeX, sizeY, sizeZ);
const optimalScale = 2.4 / maxDim;
console.log(`Optimal scale factor to make it 2.4 units: ${optimalScale.toFixed(2)}`);
console.log(`Optimal translation to center at origin: [${(-centerX * optimalScale).toFixed(3)}, ${(-centerY * optimalScale).toFixed(3)}, ${(-centerZ * optimalScale).toFixed(3)}]`);

