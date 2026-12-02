import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function inspectDetails() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
      gltf.scene.updateMatrixWorld(true);

      const reproMeshes = [];
      const breastMeshes = [];
      const muscleMeshes = [];
      const skelMeshes = [];

      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          const n = obj.name;
          const box = new THREE.Box3().setFromObject(obj);
          const info = {
            name: n,
            verts: obj.geometry.attributes.position.count,
            min: box.min.toArray().map(v => v.toFixed(3)),
            max: box.max.toArray().map(v => v.toFixed(3)),
            translatedY: [(box.min.y + 0.80).toFixed(3), (box.max.y + 0.80).toFixed(3)]
          };

          if (n.includes('fat_') || n.includes('nipple') || n.includes('areola') || n.includes('mammary') || n.includes('lactiferous') || n.includes('suspensory_ligaments')) {
            breastMeshes.push(info);
          } else if (n.includes('uter') || n.includes('ovary') || n.includes('tube') || n.includes('vagina') || n.includes('placenta') || n.includes('mesovarium') || n.includes('mesosalpinx')) {
            reproMeshes.push(info);
          } else if (n.startsWith('VH_F_M_') || n.includes('muscle')) {
            muscleMeshes.push(info);
          } else if (n.includes('bone') || n.includes('cartilage') || n.includes('vertebra') || n.includes('rib') || n.includes('skull') || n.includes('femur') || n.includes('tibia')) {
            skelMeshes.push(info);
          }
        }
      });

      console.log('=== BREAST / MAMMARY MESHES (' + breastMeshes.length + ') ===');
      breastMeshes.forEach(b => console.log(b.name.padEnd(36), '| verts:', String(b.verts).padEnd(6), '| translated Y:', b.translatedY.join('..'), '| Z:', b.min[2] + '..' + b.max[2]));

      console.log('\n=== FEMALE REPRODUCTIVE MESHES (' + reproMeshes.length + ') ===');
      reproMeshes.forEach(r => console.log(r.name.padEnd(36), '| verts:', String(r.verts).padEnd(6), '| translated Y:', r.translatedY.join('..'), '| Z:', r.min[2] + '..' + r.max[2]));

      console.log('\n=== MUSCLE MESHES COUNT ===', muscleMeshes.length);
      console.log('=== SKELETAL MESHES COUNT ===', skelMeshes.length);
    }
  );
}

inspectDetails();
