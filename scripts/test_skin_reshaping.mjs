import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Load GLB
async function loadGlb() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  return new Promise((resolve, reject) => {
    loader.parse(arrayBuffer, '', resolve, reject);
  });
}

function dequantize(attr) {
  const floats = new Float32Array(attr.count * 3);
  for (let i = 0; i < attr.count; i++) {
    floats[i*3] = attr.getX(i);
    floats[i*3+1] = attr.getY(i);
    floats[i*3+2] = attr.getZ(i);
  }
  return floats;
}

async function analyzeDeformation() {
  const gltf = await loadGlb();
  gltf.scene.updateMatrixWorld(true);

  let skin = null;
  const internalMeshes = [];

  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    if (o.name === 'VH_F_skin') {
      skin = o;
    } else {
      internalMeshes.push(o);
    }
  });

  console.log(`Found skin (${skin.geometry.attributes.position.count} verts) and ${internalMeshes.length} internal meshes.`);

  // Collect all internal bounding boxes
  const internalBoxes = internalMeshes.map(m => {
    const box = new THREE.Box3().setFromObject(m);
    return { name: m.name, box };
  });

  // Check the maximum extent of internal organs at different height slices Y
  const Y_min = -0.795;
  const Y_max = 0.872;
  const H = Y_max - Y_min;

  console.log('\n=== INTERNAL ORGAN / SKELETON BOUNDS PER HEIGHT SLICE ===');
  for (let t = 0; t <= 1.0; t += 0.05) {
    const yVal = Y_min + t * H;
    const dy = 0.025 * H;

    let minX = Infinity, maxX = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    let count = 0;

    internalMeshes.forEach(m => {
      const b = new THREE.Box3().setFromObject(m);
      if (b.min.y <= yVal + dy && b.max.y >= yVal - dy) {
        if (b.min.x < minX) minX = b.min.x;
        if (b.max.x > maxX) maxX = b.max.x;
        if (b.min.z < minZ) minZ = b.min.z;
        if (b.max.z > maxZ) maxZ = b.max.z;
        count++;
      }
    });

    if (count > 0) {
      console.log(`t=${t.toFixed(2)} (Y=${yVal.toFixed(3)}): Internal X=[${minX.toFixed(3)}..${maxX.toFixed(3)}] (W=${(maxX-minX).toFixed(3)}m), Z=[${minZ.toFixed(3)}..${maxZ.toFixed(3)}] (D=${(maxZ-minZ).toFixed(3)}m) (${count} meshes)`);
    }
  }
}

analyzeDeformation();
