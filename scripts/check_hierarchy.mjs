import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function checkHierarchy() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);
    let skin = null;
    gltf.scene.traverse(o => {
      if (o.name === 'VH_F_skin') skin = o;
    });

    console.log('Skin node name:', skin.name);
    console.log('Skin parent:', skin.parent?.name, 'type:', skin.parent?.type);
    console.log('Skin position:', skin.position.toArray());
    console.log('Skin scale:', skin.scale.toArray());
    console.log('Skin world matrix:', skin.matrixWorld.elements);

    const worldBox = new THREE.Box3().setFromObject(skin);
    console.log('Skin World Box Min:', worldBox.min.toArray().map(v=>v.toFixed(3)));
    console.log('Skin World Box Max:', worldBox.max.toArray().map(v=>v.toFixed(3)));
    console.log('Skin World Box Size:', worldBox.getSize(new THREE.Vector3()).toArray().map(v=>v.toFixed(3)));

    // Let's check internal organs boxes in world coordinates
    const organs = ['VH_F_body_of_uterus', 'VH_F_left_ovary', 'VH_F_fat_L', 'VH_F_mammary_lobes_L', 'VH_F_outer_cortex_of_kidney_L'];
    organs.forEach(orgName => {
      let m = null;
      gltf.scene.traverse(o => { if (o.name === orgName) m = o; });
      if (m) {
        const b = new THREE.Box3().setFromObject(m);
        console.log(`Organ ${orgName}: Min=${b.min.toArray().map(v=>v.toFixed(3))}, Max=${b.max.toArray().map(v=>v.toFixed(3))}`);
      }
    });
  });
}
checkHierarchy();
