import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function measureLimbs() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);

    const bones = [];
    gltf.scene.traverse(o => {
      if (o.isMesh && (o.name.includes('humerus') || o.name.includes('radius') || o.name.includes('ulna') || o.name.includes('tibia') || o.name.includes('fibula') || o.name.includes('femur') || o.name.includes('patella'))) {
        bones.push(o);
      }
    });

    console.log(`Found ${bones.length} limb bone meshes:`);
    bones.forEach(b => {
      const box = new THREE.Box3().setFromObject(b);
      const s = box.getSize(new THREE.Vector3());
      console.log(`  ${b.name.padEnd(30)}: Y=[${box.min.y.toFixed(3)}..${box.max.y.toFixed(3)}], W=${s.x.toFixed(3)}, D=${s.z.toFixed(3)}`);
    });
  });
}
measureLimbs();
