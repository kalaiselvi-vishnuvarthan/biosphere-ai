import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function measureInternalStructures() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);

    const categories = {
      ribs: [],
      pelvis: [],
      spine: [],
      femur: [],
      mammary: [],
      uterus: [],
      viscera: []
    };

    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      const n = o.name.toLowerCase();
      if (n.includes('rib') || n.includes('costal') || n.includes('sternum')) categories.ribs.push(o);
      else if (n.includes('coxa') || n.includes('pelvi') || n.includes('sacrum') || n.includes('ilium') || n.includes('ischium') || n.includes('pubis')) categories.pelvis.push(o);
      else if (n.includes('vertebra')) categories.spine.push(o);
      else if (n.includes('femur')) categories.femur.push(o);
      else if (n.includes('mammary') || n.includes('fat_') || n.includes('nipple') || n.includes('areola') || n.includes('lactiferous')) categories.mammary.push(o);
      else if (n.includes('uter') || n.includes('ovary') || n.includes('vagina')) categories.uterus.push(o);
      else if (n.includes('kidney') || n.includes('liver') || n.includes('stomach') || n.includes('intestine') || n.includes('lung') || n.includes('heart')) categories.viscera.push(o);
    });

    console.log('=== INTERNAL ANATOMICAL MEASUREMENTS (WORLD COORDINATES) ===\n');

    for (const [catName, meshes] of Object.entries(categories)) {
      if (meshes.length === 0) continue;
      const combinedBox = new THREE.Box3();
      meshes.forEach(m => {
        const b = new THREE.Box3().setFromObject(m);
        combinedBox.union(b);
      });
      const size = combinedBox.getSize(new THREE.Vector3());
      console.log(`[${catName.toUpperCase()}] (${meshes.length} meshes):`);
      console.log(`  Min: [${combinedBox.min.toArray().map(v=>v.toFixed(3)).join(', ')}]`);
      console.log(`  Max: [${combinedBox.max.toArray().map(v=>v.toFixed(3)).join(', ')}]`);
      console.log(`  Size (W x H x D): ${size.x.toFixed(3)}m x ${size.y.toFixed(3)}m x ${size.z.toFixed(3)}m\n`);
    }
  });
}

measureInternalStructures();
