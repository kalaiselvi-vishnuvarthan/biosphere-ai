import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

async function testLoad() {
  console.log('Testing female-atlas.glb load with Three.js GLTFLoader + MeshoptDecoder...');
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
      console.log('GLTF loaded successfully!');
      let meshCount = 0;
      let totalVerts = 0;
      const nodeNames = [];

      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          meshCount++;
          totalVerts += obj.geometry.attributes.position.count;
          nodeNames.push(obj.name);
        }
      });

      console.log('Total meshes found in scene:', meshCount);
      console.log('Total vertices:', totalVerts);
      console.log('Sample mesh names (first 15):', nodeNames.slice(0, 15));
      
      const box = new THREE.Box3().setFromObject(gltf.scene);
      console.log('Scene bounding box min:', box.min.toArray().map(v => v.toFixed(3)));
      console.log('Scene bounding box max:', box.max.toArray().map(v => v.toFixed(3)));
      console.log('Scene size:', box.getSize(new THREE.Vector3()).toArray().map(v => v.toFixed(3)));
    },
    (err) => {
      console.error('Error parsing GLTF:', err);
    }
  );
}

testLoad();
