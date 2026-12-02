import fs from 'fs';
import path from 'path';

const allenPath = path.resolve('public/models/learning-lab/brain-segmented-allen.glb');
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');

console.log('Allen exists:', fs.existsSync(allenPath), 'Size:', fs.statSync(allenPath).size);
console.log('NIH exists:', fs.existsSync(nihPath), 'Size:', fs.statSync(nihPath).size);

function checkGLB(p) {
  const buf = fs.readFileSync(p);
  const magic = buf.toString('utf8', 0, 4);
  const version = buf.readUInt32LE(4);
  const length = buf.readUInt32LE(8);
  console.log(p, 'Magic:', magic, 'Version:', version, 'Length:', length);

  // Parse JSON chunk header
  const jsonChunkLen = buf.readUInt32LE(12);
  const jsonChunkType = buf.toString('utf8', 16, 20);
  console.log('  JSON chunk len:', jsonChunkLen, 'type:', jsonChunkType);
  if (jsonChunkType === 'JSON') {
    const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
    const gltf = JSON.parse(jsonStr);
    console.log('  Meshes count:', gltf.meshes ? gltf.meshes.length : 0);
    console.log('  Nodes count:', gltf.nodes ? gltf.nodes.length : 0);
    if (gltf.nodes) {
      console.log('  Node names:', gltf.nodes.map(n => n.name).filter(Boolean).slice(0, 15));
    }
  }
}

checkGLB(allenPath);
checkGLB(nihPath);

