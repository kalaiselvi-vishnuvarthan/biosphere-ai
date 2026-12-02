import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';
import path from 'path';

global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
};

const COLOR_MAP = {
  'frontal-lobe': '#06b6d4',      // Cyan
  'parietal-lobe': '#3b82f6',     // Blue
  'temporal-lobe': '#8b5cf6',     // Violet
  'occipital-lobe': '#ec4899',    // Pink
  'cerebellum': '#10b981',        // Emerald
  'brainstem': '#f59e0b',         // Amber
  'midbrain': '#f59e0b',          // Amber
  'pons': '#f97316',              // Orange
  'medulla-oblongata': '#ef4444', // Red
  'corpus-callosum': '#e2e8f0',   // Pearl white / commissural
  'thalamus': '#6366f1',          // Indigo relay
  'hypothalamus': '#14b8a6',      // Teal autonomic
  'hippocampus': '#eab308',       // Gold memory
  'amygdala': '#f43f5e',          // Rose emotional
};

async function buildBrainSegmentedGLB() {
  console.log('[Brain Builder] Initializing Meshopt and GLTFLoader...');
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const inputPath = 'public/models/female-atlas.glb';
  const outputPath = 'public/models/learning-lab/brain-segmented-allen.glb';
  const distPath = 'dist/models/learning-lab/brain-segmented-allen.glb';

  const buf = fs.readFileSync(inputPath);
  console.log('[Brain Builder] Parsing input GLB:', inputPath);

  loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', async (gltf) => {
    gltf.scene.updateMatrixWorld(true);

    const categories = {
      'frontal-lobe': [],
      'parietal-lobe': [],
      'temporal-lobe': [],
      'occipital-lobe': [],
      'cerebellum': [],
      'corpus-callosum': [],
      'thalamus': [],
      'hypothalamus': [],
      'hippocampus': [],
      'amygdala': [],
      'midbrain': [],
      'pons': [],
      'medulla-oblongata': [],
    };

    gltf.scene.traverse(obj => {
      if (!obj.isMesh) return;
      const n = obj.name.toLowerCase();

      // Skip non-brain anatomical structures
      if (!n.includes('allen') && !n.includes('thalam') && !n.includes('hippocamp') && !n.includes('cerebel') && !n.includes('pons') && !n.includes('medulla') && !n.includes('callosum') && !n.includes('cortex') && !n.includes('gyrus') && !n.includes('lobule') && !n.includes('olfactory') && !n.includes('putamen') && !n.includes('caudate')) return;
      
      // Explicitly reject non-brain structures and coordinate frame bounding slabs
      if (n.includes('lymph') || n.includes('mammary') || n.includes('kidney') || n.includes('renal') || n.includes('adrenal') || n.includes('paracortex') || n.includes('caudate_lobe') || n.includes('bone') || n.includes('skull')) return;
      if (n.includes('white_matter')) return; // Exclude histological bounding slabs

      if (n.includes('hypothalamus') || n.includes('hth_')) {
        categories['hypothalamus'].push(obj);
      } else if (n.includes('callosum')) {
        categories['corpus-callosum'].push(obj);
      } else if (n.includes('hippocamp')) {
        categories['hippocampus'].push(obj);
      } else if (n.includes('amygdal')) {
        categories['amygdala'].push(obj);
      } else if (n.includes('pons')) {
        categories['pons'].push(obj);
      } else if (n.includes('medulla')) {
        categories['medulla-oblongata'].push(obj);
      } else if (n.includes('midbrain') || n.includes('cerebral_peduncle') || n.includes('cerebral_aqueduct') || n.includes('colliculus') || n.includes('substantia_nigra') || n.includes('red_nucleus')) {
        categories['midbrain'].push(obj);
      } else if (n.includes('cerebel')) {
        categories['cerebellum'].push(obj);
      } else if (n.includes('frontal') || n.includes('precentral') || n.includes('rectus') || n.includes('orbital') || n.includes('olfactory') || n.includes('frontomarginal')) {
        categories['frontal-lobe'].push(obj);
      } else if (n.includes('parietal') || n.includes('postcentral') || n.includes('supramarginal') || n.includes('angular') || n.includes('precuneus')) {
        categories['parietal-lobe'].push(obj);
      } else if (n.includes('temporal') || n.includes('heschl') || n.includes('planum_temporale') || n.includes('planum_polare') || n.includes('temporal_pole')) {
        categories['temporal-lobe'].push(obj);
      } else if (n.includes('occipital') || n.includes('cuneus') || n.includes('lingual')) {
        categories['occipital-lobe'].push(obj);
      } else if (n.includes('thalamus') || n.includes('subthalamic') || n.includes('geniculate') || n.includes('pulvinar') || n.includes('habenular') || n.includes('zona_incerta') || n.includes('pineal')) {
        categories['thalamus'].push(obj);
      } else {
        // Deep basal ganglia / internal nuclei
        categories['thalamus'].push(obj);
      }
    });

    // Compute global bounding box across all brain meshes
    const globalBox = new THREE.Box3();
    for (const [catName, meshList] of Object.entries(categories)) {
      for (const m of meshList) {
        globalBox.expandByObject(m);
      }
    }

    const brainCenter = new THREE.Vector3();
    globalBox.getCenter(brainCenter);
    console.log('[Brain Builder] Calculated brain bounds:', globalBox.min, 'to', globalBox.max);
    console.log('[Brain Builder] Calculated brain center for centering:', brainCenter);

    const targetScale = 15.0; // Scale from meters to viewer scene dimensions (~2.4 units wide)
    const exportScene = new THREE.Scene();

    for (const [catId, meshList] of Object.entries(categories)) {
      if (meshList.length === 0) {
        console.warn(`[Brain Builder] Warning: No meshes for category: ${catId}`);
        continue;
      }

      const geoms = [];
      for (const m of meshList) {
        const srcGeo = m.geometry;
        const count = srcGeo.attributes.position.count;
        const floatPositions = new Float32Array(count * 3);
        const srcPos = srcGeo.attributes.position;

        // Dequantize positions to float32
        for (let i = 0; i < count; i++) {
          floatPositions[i * 3] = srcPos.getX(i);
          floatPositions[i * 3 + 1] = srcPos.getY(i);
          floatPositions[i * 3 + 2] = srcPos.getZ(i);
        }

        const cloned = new THREE.BufferGeometry();
        cloned.setAttribute('position', new THREE.BufferAttribute(floatPositions, 3));
        if (srcGeo.index) cloned.setIndex(srcGeo.index.clone());

        if (srcGeo.attributes.normal) {
          const srcNorm = srcGeo.attributes.normal;
          const floatNormals = new Float32Array(count * 3);
          for (let i = 0; i < count; i++) {
            floatNormals[i * 3] = srcNorm.getX(i);
            floatNormals[i * 3 + 1] = srcNorm.getY(i);
            floatNormals[i * 3 + 2] = srcNorm.getZ(i);
          }
          cloned.setAttribute('normal', new THREE.BufferAttribute(floatNormals, 3));
        }
        
        // Transform geometry to world coordinates
        cloned.applyMatrix4(m.matrixWorld);
        
        // Center around (0,0,0) and scale to viewer dimensions
        cloned.translate(-brainCenter.x, -brainCenter.y, -brainCenter.z);
        cloned.scale(targetScale, targetScale, targetScale);
        
        // Ensure clean normals
        cloned.computeVertexNormals();
        geoms.push(cloned);
      }

      const merged = mergeGeometries(geoms, false);
      if (!merged) {
        console.error(`[Brain Builder] Failed to merge geometries for ${catId}`);
        continue;
      }

      merged.computeVertexNormals();
      merged.computeBoundingBox();
      merged.computeBoundingSphere();

      const mat = new THREE.MeshStandardMaterial({
        color: COLOR_MAP[catId] || '#94a3b8',
        roughness: 0.38,
        metalness: 0.12,
        side: THREE.DoubleSide
      });

      const structureMesh = new THREE.Mesh(merged, mat);
      structureMesh.name = catId;
      exportScene.add(structureMesh);

      console.log(`[Brain Builder] Added structure ${catId}: ${meshList.length} sub-meshes, ${merged.attributes.position.count} vertices`);
    }

    // Export scene to GLB
    console.log('[Brain Builder] Exporting scene to binary GLB...');
    const exporter = new GLTFExporter();
    exporter.parse(
      exportScene,
      (glbBuffer) => {
        const outBuf = Buffer.from(glbBuffer);
        fs.writeFileSync(outputPath, outBuf);
        if (fs.existsSync('dist/models/learning-lab')) {
          fs.writeFileSync(distPath, outBuf);
        }
        console.log(`[Brain Builder] SUCCESS! Wrote ${glbBuffer.byteLength} bytes to ${outputPath} and ${distPath}`);
      },
      (err) => {
        console.error('[Brain Builder] Export failed:', err);
      },
      { binary: true }
    );
  }, (err) => {
    console.error('[Brain Builder] Parse failed:', err);
  });
}

buildBrainSegmentedGLB();
