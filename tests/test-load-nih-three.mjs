import * as THREE from 'three';
import fs from 'fs';
import path from 'path';

// Let's test loading brain-nih3d.glb with Three.js GLTFLoader
const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
const fileBuffer = fs.readFileSync(nihPath);
const arrayBuffer = fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength);

// Using dynamic import of GLTFLoader
const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');

const loader = new GLTFLoader();
loader.parse(
  arrayBuffer,
  '',
  (gltf) => {
    console.log('Successfully parsed brain-nih3d.glb!');
    const scene = gltf.scene;
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    console.log('Bounding Box Size:', size);
    console.log('Bounding Box Center:', center);
    console.log('Object count in scene:', scene.children.length);
    scene.traverse((o) => {
      if (o.isMesh) {
        console.log('Mesh found:', o.name, 'Geometry vertices:', o.geometry.attributes.position.count);
        console.log('Material:', o.material ? o.material.name : 'no material');
      }
    });
  },
  (err) => {
    console.error('Error parsing GLTF:', err);
  }
);

