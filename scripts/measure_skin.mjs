import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function measureSkin() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    let skinMesh = null;
    gltf.scene.traverse(o => {
      if (o.name === 'VH_F_skin') skinMesh = o;
    });

    if (!skinMesh) {
      console.log('Skin mesh not found!');
      return;
    }

    const geo = skinMesh.geometry;
    const pos = geo.attributes.position;
    console.log('Skin vertices:', pos.count);

    const box = new THREE.Box3().setFromBufferAttribute(pos);
    console.log('Skin Min:', box.min.toArray().map(v=>v.toFixed(3)));
    console.log('Skin Max:', box.max.toArray().map(v=>v.toFixed(3)));
    const size = box.getSize(new THREE.Vector3());
    console.log('Skin Dimensions (W, H, D):', size.toArray().map(v=>v.toFixed(3)));

    // Measure widths (X-span and Z-span) at various Y slices:
    // head, neck, shoulders, chest, underbust, waist, pelvis/hips, thighs, knees, calves, ankles
    const Y_min = box.min.y;
    const Y_max = box.max.y;
    const H = Y_max - Y_min;

    const slices = [
      { name: 'Head/Cranium', relY: 0.95 },
      { name: 'Neck', relY: 0.85 },
      { name: 'Shoulders', relY: 0.80 },
      { name: 'Chest/Bust', relY: 0.72 },
      { name: 'Underbust/Ribcage', relY: 0.65 },
      { name: 'Waist', relY: 0.58 },
      { name: 'Hips/Pelvis', relY: 0.50 },
      { name: 'Upper Thighs', relY: 0.42 },
      { name: 'Mid Thighs', relY: 0.32 },
      { name: 'Knees', relY: 0.25 },
      { name: 'Calves', relY: 0.16 },
      { name: 'Ankles', relY: 0.05 }
    ];

    for (const slice of slices) {
      const targetY = Y_min + slice.relY * H;
      const dY = 0.015 * H;
      let minX = Infinity, maxX = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;
      let count = 0;

      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        if (Math.abs(y - targetY) < dY) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          // Only take main torso/body points, not outstretched hands
          if (slice.name === 'Waist' || slice.name === 'Underbust/Ribcage' || slice.name === 'Hips/Pelvis') {
            if (Math.abs(x) < 0.28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (z < minZ) minZ = z;
              if (z > maxZ) maxZ = z;
              count++;
            }
          } else {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
            count++;
          }
        }
      }
      const widthX = maxX - minX;
      const depthZ = maxZ - minZ;
      console.log(`${slice.name.padEnd(20)} (relY=${slice.relY.toFixed(2)}, Y=${targetY.toFixed(3)}): Width=${widthX.toFixed(3)}m, Depth=${depthZ.toFixed(3)}m (${count} pts)`);
    }
  });
}

measureSkin();
