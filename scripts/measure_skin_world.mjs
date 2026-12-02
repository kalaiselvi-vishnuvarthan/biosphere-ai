import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

function dequantize(attr) {
  const floats = new Float32Array(attr.count * 3);
  for (let i = 0; i < attr.count; i++) {
    floats[i*3] = attr.getX(i);
    floats[i*3+1] = attr.getY(i);
    floats[i*3+2] = attr.getZ(i);
  }
  return floats;
}

async function measureSkinWorld() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);
    let skinMesh = null;
    gltf.scene.traverse(o => {
      if (o.name === 'VH_F_skin') skinMesh = o;
    });

    const m = skinMesh.matrixWorld;
    const rawPos = dequantize(skinMesh.geometry.attributes.position);
    const count = rawPos.length / 3;
    const worldPos = new Float32Array(rawPos.length);

    const v = new THREE.Vector3();
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < count; i++) {
      v.set(rawPos[i*3], rawPos[i*3+1], rawPos[i*3+2]).applyMatrix4(m);
      worldPos[i*3] = v.x;
      worldPos[i*3+1] = v.y;
      worldPos[i*3+2] = v.z;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
    }

    const H = maxY - minY;
    console.log(`World Height: ${H.toFixed(3)}m, MinY=${minY.toFixed(3)}, MaxY=${maxY.toFixed(3)}`);

    // Slices in world space
    const slices = [
      { name: 'Head (chin-to-crown)', relY: 0.93 },
      { name: 'Neck', relY: 0.83 },
      { name: 'Shoulders (deltoid peak)', relY: 0.79 },
      { name: 'Bust / Mammary apex', relY: 0.72 },
      { name: 'Underbust (inframammary fold)', relY: 0.65 },
      { name: 'Natural Waist', relY: 0.58 },
      { name: 'Iliac crest / Hips', relY: 0.52 },
      { name: 'Greater Trochanters (widest hip/glute)', relY: 0.46 },
      { name: 'Crotch / Perineum', relY: 0.42 },
      { name: 'Upper Thigh', relY: 0.38 },
      { name: 'Mid Thigh', relY: 0.30 },
      { name: 'Knees (patella)', relY: 0.22 },
      { name: 'Calves (gastrocnemius belly)', relY: 0.15 },
      { name: 'Ankles (malleoli)', relY: 0.05 },
      { name: 'Feet / Sole', relY: 0.01 }
    ];

    for (const slice of slices) {
      const targetY = minY + slice.relY * H;
      const dY = 0.015 * H;
      let minX = Infinity, maxX = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;
      let torsoMinX = Infinity, torsoMaxX = -Infinity;
      let torsoMinZ = Infinity, torsoMaxZ = -Infinity;
      let ptsCount = 0;

      for (let i = 0; i < count; i++) {
        const y = worldPos[i*3+1];
        if (Math.abs(y - targetY) < dY) {
          const x = worldPos[i*3];
          const z = worldPos[i*3+2];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
          ptsCount++;
          // torso filter (exclude outstretched hands/forearms)
          if (Math.abs(x) < 0.28) {
            if (x < torsoMinX) torsoMinX = x;
            if (x > torsoMaxX) torsoMaxX = x;
            if (z < torsoMinZ) torsoMinZ = z;
            if (z > torsoMaxZ) torsoMaxZ = z;
          }
        }
      }

      const totalW = maxX - minX;
      const torsoW = torsoMaxX - torsoMinX;
      const torsoD = torsoMaxZ - torsoMinZ;
      console.log(`${slice.name.padEnd(35)} (Y=${targetY.toFixed(3)}): Torso Width=${torsoW.toFixed(3)}m, Torso Depth=${torsoD.toFixed(3)}m (Total Span=${totalW.toFixed(3)}m)`);
    }
  });
}
measureSkinWorld();
