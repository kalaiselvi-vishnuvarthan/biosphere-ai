import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function inspectBreastsAndSkin() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);

    let skin = null;
    let fatL = null;
    let fatR = null;
    let lobesL = null;
    let nippleL = null;

    gltf.scene.traverse(o => {
      if (o.name === 'VH_F_skin') skin = o;
      if (o.name === 'VH_F_fat_L') fatL = o;
      if (o.name === 'VH_F_fat_R') fatR = o;
      if (o.name === 'VH_F_mammary_lobes_L') lobesL = o;
      if (o.name === 'VH_F_nipple_L') nippleL = o;
    });

    const skinBox = new THREE.Box3().setFromObject(skin);
    const fatBox = new THREE.Box3().setFromObject(fatL);
    const lobesBox = new THREE.Box3().setFromObject(lobesL);
    const nippleBox = new THREE.Box3().setFromObject(nippleL);

    console.log('Skin Chest Y Range (approx): [0.35 .. 0.55]');
    console.log('Fat_L box:', fatBox.min.toArray().map(v=>v.toFixed(3)), 'to', fatBox.max.toArray().map(v=>v.toFixed(3)));
    console.log('Lobes_L box:', lobesBox.min.toArray().map(v=>v.toFixed(3)), 'to', lobesBox.max.toArray().map(v=>v.toFixed(3)));
    console.log('Nipple_L box:', nippleBox.min.toArray().map(v=>v.toFixed(3)), 'to', nippleBox.max.toArray().map(v=>v.toFixed(3)));

    // Let's check skin vertices in the left breast region:
    // Left breast center is approx: X=0.075, Y=0.437, Z=0.05
    const pos = skin.geometry.attributes.position;
    const m = skin.matrixWorld;
    let minZ_breast = Infinity, maxZ_breast = -Infinity;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m);
      if (v.x > 0.04 && v.x < 0.12 && v.y > 0.38 && v.y < 0.48) {
        if (v.z < minZ_breast) minZ_breast = v.z;
        if (v.z > maxZ_breast) maxZ_breast = v.z;
      }
    }
    console.log('Skin anterior Z in left breast area:', minZ_breast.toFixed(3), 'to', maxZ_breast.toFixed(3));
  });
}

inspectBreastsAndSkin();
