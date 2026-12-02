import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

async function testExtractAndMerge() {
  console.log('Testing extraction and system merging from female-atlas.glb...');
  const atlas = JSON.parse(fs.readFileSync('./public/models/female-atlas.json', 'utf8'));
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
      gltf.scene.updateMatrixWorld(true);

      const meshMap = new Map();
      gltf.scene.traverse((obj) => {
        if (obj.isMesh && obj.geometry) {
          meshMap.set(obj.name, obj);
        }
      });

      console.log('Total unique meshes mapped:', meshMap.size);

      const Y_OFFSET = atlas.yOffset || 0.80;
      const partGeometries = new Array(atlas.parts.length);
      const groups = new Map();

      atlas.parts.forEach((p, i) => {
        const mesh = meshMap.get(p.id);
        if (!mesh) return;

        // Clone and strip extraneous attributes so all geometries share exactly (position, normal, partIndex)
        const srcGeo = mesh.geometry;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', srcGeo.attributes.position.clone());
        if (srcGeo.attributes.normal) {
          g.setAttribute('normal', srcGeo.attributes.normal.clone());
        } else {
          g.computeVertexNormals();
        }
        if (srcGeo.index) {
          g.setIndex(srcGeo.index.clone());
        }

        // Apply world matrix and Y-offset
        g.applyMatrix4(mesh.matrixWorld);
        g.translate(0, Y_OFFSET, 0);

        const vertexCount = g.attributes.position.count;
        g.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(vertexCount).fill(i), 1));
        g.computeBoundingBox();
        g.computeBoundingSphere();

        partGeometries[i] = g;

        const sysKey = p.system.startsWith('reproductive') ? 'reproductive' : p.system;
        const list = groups.get(sysKey) || [];
        list.push(g);
        groups.set(sysKey, list);
      });

      console.log('Testing mergeGeometries across', groups.size, 'systems...');
      let totalMergedVerts = 0;
      groups.forEach((geos, sys) => {
        const merged = mergeGeometries(geos, false);
        if (!merged) {
          console.error('Failed to merge system:', sys);
        } else {
          totalMergedVerts += merged.attributes.position.count;
          console.log('System:', sys.padEnd(16), '| parts:', String(geos.length).padEnd(4), '| verts:', merged.attributes.position.count);
        }
      });
      console.log('All systems merged successfully! Total merged vertices:', totalMergedVerts);
    },
    (err) => console.error('Error:', err)
  );
}

testExtractAndMerge();
