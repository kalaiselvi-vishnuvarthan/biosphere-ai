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

async function mapBodySegments() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);
    let skin = null;
    gltf.scene.traverse(o => { if (o.name === 'VH_F_skin') skin = o; });

    const m = skin.matrixWorld;
    const rawPos = dequantize(skin.geometry.attributes.position);
    const count = rawPos.length / 3;
    const v = new THREE.Vector3();

    const Y_MIN = -0.795;
    const Y_MAX = 0.872;
    const H = Y_MAX - Y_MIN;

    console.log('=== EXACT BODY CROSS-SECTIONS (TORSO VS ARMS) ===\n');

    for (let t = 0.40; t <= 0.85; t += 0.05) {
      const yVal = Y_MIN + t * H;
      const dy = 0.015 * H;

      const slicePts = [];
      for (let i = 0; i < count; i++) {
        v.set(rawPos[i*3], rawPos[i*3+1], rawPos[i*3+2]).applyMatrix4(m);
        if (Math.abs(v.y - yVal) < dy) {
          slicePts.push({ x: v.x, y: v.y, z: v.z });
        }
      }

      // Check positive X points (right side)
      const posX = slicePts.filter(p => p.x > 0).sort((a,b) => a.x - b.x);
      if (posX.length === 0) continue;

      // Find gap between torso and arm
      let torsoMaxX = posX[0].x;
      let armMinX = Infinity;
      let armMaxX = -Infinity;
      let maxGap = 0;
      let gapIdx = -1;

      for (let i = 0; i < posX.length - 1; i++) {
        const gap = posX[i+1].x - posX[i].x;
        // Gaps > 0.04m between torso and arm
        if (gap > 0.04 && gap > maxGap) {
          maxGap = gap;
          gapIdx = i;
        }
      }

      if (gapIdx !== -1) {
        torsoMaxX = posX[gapIdx].x;
        armMinX = posX[gapIdx+1].x;
        armMaxX = posX[posX.length - 1].x;
      } else {
        // Connected (e.g. shoulders or crotch)
        torsoMaxX = posX[posX.length - 1].x;
      }

      const torsoPts = slicePts.filter(p => Math.abs(p.x) <= torsoMaxX + 0.005);
      let torsoMinZ = Infinity, torsoMaxZ = -Infinity;
      torsoPts.forEach(p => {
        if (p.z < torsoMinZ) torsoMinZ = p.z;
        if (p.z > torsoMaxZ) torsoMaxZ = p.z;
      });

      console.log(`t=${t.toFixed(2)} (Y=${yVal.toFixed(3)}): Torso X=[-${torsoMaxX.toFixed(3)}..+${torsoMaxX.toFixed(3)}] (W=${(torsoMaxX*2).toFixed(3)}m), Z=[${torsoMinZ.toFixed(3)}..${torsoMaxZ.toFixed(3)}] (D=${(torsoMaxZ - torsoMinZ).toFixed(3)}m)` +
        (armMinX < Infinity ? ` | Arm X=[${armMinX.toFixed(3)}..${armMaxX.toFixed(3)}] (W=${(armMaxX-armMinX).toFixed(3)}m, Gap=${maxGap.toFixed(3)}m)` : ' | Arm: joined')
      );
    }
  });
}

mapBodySegments();
