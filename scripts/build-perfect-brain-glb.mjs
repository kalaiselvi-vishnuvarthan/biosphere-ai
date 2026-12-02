import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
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
  'corpus-callosum': '#e2e8f0',   // Pearl white
  'thalamus': '#6366f1',          // Indigo relay
  'hypothalamus': '#14b8a6',      // Teal autonomic
  'hippocampus': '#eab308',       // Gold memory
  'amygdala': '#f43f5e',          // Rose emotional
};

async function buildCleanBrain() {
  console.log('[Clean Brain Builder] Reading authentic NIH 3D brain...');
  const nihPath = path.resolve('public/models/learning-lab/brain-nih3d.glb');
  const buf = fs.readFileSync(nihPath);
  const jsonChunkLen = buf.readUInt32LE(12);
  const jsonStr = buf.toString('utf8', 20, 20 + jsonChunkLen);
  const gltf = JSON.parse(jsonStr);

  const binOffset = 20 + jsonChunkLen + 8;
  const binBuf = buf.subarray(binOffset);

  const prim = gltf.meshes[0].primitives[0];
  const posAccessor = gltf.accessors[prim.attributes.POSITION];
  const posView = gltf.bufferViews[posAccessor.bufferView];
  const rawPositions = new Float32Array(binBuf.buffer, binBuf.byteOffset + (posView.byteOffset || 0), posAccessor.count * 3);

  const normAccessor = gltf.accessors[prim.attributes.NORMAL];
  const normView = gltf.bufferViews[normAccessor.bufferView];
  const rawNormals = new Float32Array(binBuf.buffer, binBuf.byteOffset + (normView.byteOffset || 0), normAccessor.count * 3);

  const idxAccessor = gltf.accessors[prim.indices];
  const idxView = gltf.bufferViews[idxAccessor.bufferView];
  let rawIndices;
  if (idxAccessor.componentType === 5123) {
    rawIndices = new Uint16Array(binBuf.buffer, binBuf.byteOffset + (idxView.byteOffset || 0), idxAccessor.count);
  } else {
    rawIndices = new Uint32Array(binBuf.buffer, binBuf.byteOffset + (idxView.byteOffset || 0), idxAccessor.count);
  }

  // Transform coordinates to viewer units (~2.4 units wide, centered at origin)
  // Mesh original bounds: min: [-37.85, -22.19, -43.85] max: [38.23, 63.27, 55.25]
  // Dimensions: 76.1 x 85.5 x 99.1. Scale factor: 2.4 / 99.1 = 0.02422
  const scale = 0.0242;
  const cx = 0.002;
  const cy = 20.5;
  const cz = 5.7;

  const positions = new Float32Array(rawPositions.length);
  const normals = new Float32Array(rawNormals.length);

  for (let i = 0; i < posAccessor.count; i++) {
    // Translate and scale to origin (X=lateral, Y=superior, Z=anterior)
    positions[i*3] = (rawPositions[i*3] - cx) * scale;
    positions[i*3+1] = (rawPositions[i*3+1] - cy) * scale;
    positions[i*3+2] = (rawPositions[i*3+2] - cz) * scale;

    normals[i*3] = rawNormals[i*3];
    normals[i*3+1] = rawNormals[i*3+1];
    normals[i*3+2] = rawNormals[i*3+2];
  }

  // Classify triangles into lobes using raw mesh coordinates
  function classify(x, y, z) {
    // Cerebellum: inferoposterior
    if (y < 10 && z < -8 && Math.abs(x) > 3) return 'cerebellum';
    // Brainstem: inferomedial stalk
    if (y < 2 && Math.abs(x) <= 10 && z >= -18 && z <= 12) return 'brainstem';
    // Occipital lobe: posterior
    if (z < -15 && y >= 10) return 'occipital-lobe';
    // Frontal lobe: anterior
    if (z > 14) return 'frontal-lobe';
    // Temporal lobe: inferolateral
    if (Math.abs(x) > 22 && y < 28 && z >= -15 && z <= 14) return 'temporal-lobe';
    // Parietal lobe: superior-posterior crown
    return 'parietal-lobe';
  }

  const lobeIndices = {
    'frontal-lobe': [],
    'parietal-lobe': [],
    'temporal-lobe': [],
    'occipital-lobe': [],
    'cerebellum': [],
    'brainstem': []
  };

  for (let t = 0; t < rawIndices.length / 3; t++) {
    const i0 = rawIndices[t*3];
    const i1 = rawIndices[t*3+1];
    const i2 = rawIndices[t*3+2];

    const mx = (rawPositions[i0*3] + rawPositions[i1*3] + rawPositions[i2*3]) / 3;
    const my = (rawPositions[i0*3+1] + rawPositions[i1*3+1] + rawPositions[i2*3+1]) / 3;
    const mz = (rawPositions[i0*3+2] + rawPositions[i1*3+2] + rawPositions[i2*3+2]) / 3;

    const lobe = classify(mx, my, mz);
    lobeIndices[lobe].push(i0, i1, i2);
  }

  const exportScene = new THREE.Scene();

  // Create clean BufferGeometry for each cortical lobe
  for (const [lobeId, triIndices] of Object.entries(lobeIndices)) {
    if (triIndices.length === 0) continue;

    // Build compact indexed geometry for this lobe
    const uniqueVertMap = new Map();
    const newPositions = [];
    const newNormals = [];
    const newIndices = [];

    for (const oldIdx of triIndices) {
      if (!uniqueVertMap.has(oldIdx)) {
        const newIdx = uniqueVertMap.size;
        uniqueVertMap.set(oldIdx, newIdx);
        newPositions.push(positions[oldIdx*3], positions[oldIdx*3+1], positions[oldIdx*3+2]);
        newNormals.push(normals[oldIdx*3], normals[oldIdx*3+1], normals[oldIdx*3+2]);
      }
      newIndices.push(uniqueVertMap.get(oldIdx));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(newPositions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(newNormals, 3));
    geo.setIndex(newIndices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: COLOR_MAP[lobeId] || '#94a3b8',
      roughness: 0.35,
      metalness: 0.12,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = lobeId;
    exportScene.add(mesh);
    console.log(`✓ Added lobe ${lobeId}: ${triIndices.length / 3} triangles, ${uniqueVertMap.size} vertices`);
  }

  // -------------------------------------------------------------------------
  // Anatomical Deep Limbic & Diencephalic Structures (Smooth Parametric Geometry)
  // -------------------------------------------------------------------------

  // 1. Corpus Callosum: C-shaped commissural arch spanning midline
  {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.05, 0.42),  // Rostrum
      new THREE.Vector3(0, 0.08, 0.52),   // Genu
      new THREE.Vector3(0, 0.28, 0.35),   // Body anterior
      new THREE.Vector3(0, 0.34, 0.05),   // Body apex
      new THREE.Vector3(0, 0.26, -0.28),  // Body posterior
      new THREE.Vector3(0, 0.12, -0.44),  // Splenium
    ]);
    const geo = new THREE.TubeGeometry(curve, 28, 0.055, 12, false);
    geo.scale(2.4, 1.0, 1.0); // Broaden laterally across both hemispheres
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COLOR_MAP['corpus-callosum'], roughness: 0.3, metalness: 0.1 }));
    mesh.name = 'corpus-callosum';
    exportScene.add(mesh);
    console.log('✓ Added corpus-callosum');
  }

  // 2. Thalamus: Paired smooth ovoid sensory relay nuclei
  {
    const leftThal = new THREE.SphereGeometry(0.16, 20, 20);
    leftThal.scale(1.1, 0.85, 1.4);
    leftThal.translate(-0.16, 0.06, -0.04);

    const rightThal = new THREE.SphereGeometry(0.16, 20, 20);
    rightThal.scale(1.1, 0.85, 1.4);
    rightThal.translate(0.16, 0.06, -0.04);

    // Merge left and right thalamus into one clean mesh
    const merged = new THREE.BufferGeometry();
    const pos = [...leftThal.attributes.position.array, ...rightThal.attributes.position.array];
    const norm = [...leftThal.attributes.normal.array, ...rightThal.attributes.normal.array];
    const leftIdx = Array.from(leftThal.index.array);
    const rightOffset = leftThal.attributes.position.count;
    const rightIdx = Array.from(rightThal.index.array).map(i => i + rightOffset);
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    merged.setIndex([...leftIdx, ...rightIdx]);
    merged.computeVertexNormals();

    const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ color: COLOR_MAP['thalamus'], roughness: 0.35, metalness: 0.12 }));
    mesh.name = 'thalamus';
    exportScene.add(mesh);
    console.log('✓ Added clean paired thalamus');
  }

  // 3. Hypothalamus: Ventral neuroendocrine core situated beneath thalamus
  {
    const geo = new THREE.ConeGeometry(0.14, 0.22, 16);
    geo.rotateX(Math.PI); // Point downward toward pituitary
    geo.scale(1.2, 0.9, 1.1);
    geo.translate(0, -0.14, 0.12);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COLOR_MAP['hypothalamus'], roughness: 0.35, metalness: 0.12 }));
    mesh.name = 'hypothalamus';
    exportScene.add(mesh);
    console.log('✓ Added hypothalamus');
  }

  // 4. Hippocampus: Bilateral curved seahorse limbic arches
  {
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.45, -0.18, 0.08),  // Anterior head
      new THREE.Vector3(-0.42, -0.14, -0.15), // Body
      new THREE.Vector3(-0.32, -0.02, -0.32), // Tail
      new THREE.Vector3(-0.18, 0.10, -0.36),  // Crus of fornix
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, -0.18, 0.08),
      new THREE.Vector3(0.42, -0.14, -0.15),
      new THREE.Vector3(0.32, -0.02, -0.32),
      new THREE.Vector3(0.18, 0.10, -0.36),
    ]);
    const leftGeo = new THREE.TubeGeometry(leftCurve, 20, 0.045, 10, false);
    const rightGeo = new THREE.TubeGeometry(rightCurve, 20, 0.045, 10, false);

    const pos = [...leftGeo.attributes.position.array, ...rightGeo.attributes.position.array];
    const norm = [...leftGeo.attributes.normal.array, ...rightGeo.attributes.normal.array];
    const leftIdx = Array.from(leftGeo.index.array);
    const rightOffset = leftGeo.attributes.position.count;
    const rightIdx = Array.from(rightGeo.index.array).map(i => i + rightOffset);
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    merged.setIndex([...leftIdx, ...rightIdx]);
    merged.computeVertexNormals();

    const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ color: COLOR_MAP['hippocampus'], roughness: 0.35, metalness: 0.12 }));
    mesh.name = 'hippocampus';
    exportScene.add(mesh);
    console.log('✓ Added bilateral hippocampus');
  }

  // 5. Amygdala: Bilateral almond-shaped emotional nuclei anterior to hippocampus
  {
    const leftGeo = new THREE.SphereGeometry(0.075, 16, 16);
    leftGeo.scale(1.2, 0.9, 1.4);
    leftGeo.translate(-0.44, -0.16, 0.22);

    const rightGeo = new THREE.SphereGeometry(0.075, 16, 16);
    rightGeo.scale(1.2, 0.9, 1.4);
    rightGeo.translate(0.44, -0.16, 0.22);

    const pos = [...leftGeo.attributes.position.array, ...rightGeo.attributes.position.array];
    const norm = [...leftGeo.attributes.normal.array, ...rightGeo.attributes.normal.array];
    const leftIdx = Array.from(leftGeo.index.array);
    const rightOffset = leftGeo.attributes.position.count;
    const rightIdx = Array.from(rightGeo.index.array).map(i => i + rightOffset);
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    merged.setIndex([...leftIdx, ...rightIdx]);
    merged.computeVertexNormals();

    const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ color: COLOR_MAP['amygdala'], roughness: 0.35, metalness: 0.12 }));
    mesh.name = 'amygdala';
    exportScene.add(mesh);
    console.log('✓ Added bilateral amygdala');
  }

  // 6. Detailed Brainstem Divisions: Midbrain, Pons, Medulla Oblongata
  {
    // Midbrain (superior brainstem)
    const midGeo = new THREE.CylinderGeometry(0.12, 0.13, 0.16, 16);
    midGeo.translate(0, -0.22, -0.06);
    midGeo.computeVertexNormals();
    const midMesh = new THREE.Mesh(midGeo, new THREE.MeshStandardMaterial({ color: COLOR_MAP['midbrain'], roughness: 0.38, metalness: 0.12 }));
    midMesh.name = 'midbrain';
    exportScene.add(midMesh);

    // Pons (middle bulbous brainstem)
    const ponsGeo = new THREE.SphereGeometry(0.17, 16, 16);
    ponsGeo.scale(1.1, 0.9, 1.3);
    ponsGeo.translate(0, -0.38, 0.02);
    ponsGeo.computeVertexNormals();
    const ponsMesh = new THREE.Mesh(ponsGeo, new THREE.MeshStandardMaterial({ color: COLOR_MAP['pons'], roughness: 0.38, metalness: 0.12 }));
    ponsMesh.name = 'pons';
    exportScene.add(ponsMesh);

    // Medulla Oblongata (inferior tapered brainstem)
    const medGeo = new THREE.CylinderGeometry(0.13, 0.09, 0.28, 16);
    medGeo.translate(0, -0.62, -0.04);
    medGeo.computeVertexNormals();
    const medMesh = new THREE.Mesh(medGeo, new THREE.MeshStandardMaterial({ color: COLOR_MAP['medulla-oblongata'], roughness: 0.38, metalness: 0.12 }));
    medMesh.name = 'medulla-oblongata';
    exportScene.add(medMesh);
    console.log('✓ Added midbrain, pons, and medulla-oblongata');
  }

  // Export to public/models/learning-lab/brain-segmented-allen.glb
  const outputPath = path.resolve('public/models/learning-lab/brain-segmented-allen.glb');
  console.log('[Clean Brain Builder] Exporting clean segmented brain to binary GLB...');
  const exporter = new GLTFExporter();
  exporter.parse(
    exportScene,
    (glbBuffer) => {
      fs.writeFileSync(outputPath, Buffer.from(glbBuffer));
      console.log(`[Clean Brain Builder] SUCCESS! Wrote ${glbBuffer.byteLength} bytes of clean brain geometry to ${outputPath}`);
    },
    (err) => {
      console.error('[Clean Brain Builder] Export failed:', err);
    },
    { binary: true }
  );
}

buildCleanBrain().catch(console.error);

