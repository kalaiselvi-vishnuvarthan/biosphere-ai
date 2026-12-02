import fs from 'fs';
import path from 'path';
import * as THREE from 'three';

globalThis.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
};

import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

console.log('=== Building Complete Reconstructed Male Anatomy System ===');

// 1. Load original atlas.json
const rawAtlas = JSON.parse(fs.readFileSync('public/models/atlas.json', 'utf8'));
console.log(`Loaded original atlas parts: ${rawAtlas.parts.length}`);

// 2. Load all 15 binary chunks
console.log('Loading 15 chunk buffers...');
const chunkBuffers = [];
for (let i = 0; i < 15; i++) {
  chunkBuffers[i] = fs.readFileSync(`public/models/body-${i}.bin`).buffer;
}
console.log('Chunk buffers loaded into memory.');

function getFloat32Array(buffer, byteOffset, length) {
  const maxFloats = Math.floor(Math.max(0, buffer.byteLength - byteOffset) / 4);
  const count = Math.min(length, maxFloats);
  return byteOffset % 4 === 0
    ? new Float32Array(buffer, byteOffset, count)
    : new Float32Array(buffer.slice(byteOffset, byteOffset + count * 4));
}
function getUint32Array(buffer, byteOffset, length) {
  const maxInts = Math.floor(Math.max(0, buffer.byteLength - byteOffset) / 4);
  const count = Math.min(length, maxInts);
  return byteOffset % 4 === 0
    ? new Uint32Array(buffer, byteOffset, count)
    : new Uint32Array(buffer.slice(byteOffset, byteOffset + count * 4));
}

// 3. System categorization corrections
const systemCorrections = {
  // Brain ventricles wrongly marked as cardiac -> move to nervous
  'FJ1730': 'nervous', // Third ventricle
  'FJ1731': 'nervous', // Fourth ventricle
  'FJ1752': 'nervous', // Interventricular foramen
  'FJ1767': 'nervous', // Left lateral ventricle
  'FJ1814': 'nervous', // Right lateral ventricle

  // Penile erectile vasculature -> assign to reproductive
  'FJ2056': 'reproductive', // Deep dorsal vein of penis
  'FJ2208': 'reproductive', // Superficial dorsal vein of penis
  'FJ3426': 'reproductive', // Left superficial dorsal vein of penis
  'FJ3496': 'reproductive', // Left dorsal artery of penis
  'FJ3497': 'reproductive', // Left dorsal artery of penis
  'FJ3592': 'reproductive', // Right dorsal artery of penis
  'FJ3593': 'reproductive', // Right dorsal artery of penis
  'FJ3637': 'reproductive'  // Right superficial dorsal vein of penis
};

// 4. Descriptions generator
function getEducationalDescription(name, system) {
  const n = name.toLowerCase();
  if (n.includes('third ventricle')) return 'Fluid-filled cavity of the diencephalon producing cerebrospinal fluid (CSF) via its choroid plexus.';
  if (n.includes('fourth ventricle')) return 'Tent-shaped cavity dorsal to the pons and medulla oblongata, conveying CSF into the central canal and subarachnoid space.';
  if (n.includes('lateral ventricle')) return 'C-shaped cerebral ventricle located within each cerebral hemisphere supplying cerebrospinal fluid to the brain.';
  if (n.includes('interventricular foramen')) return 'Foramen of Monro connecting the lateral ventricles to the third ventricle for CSF circulation.';
  if (n.includes('heart') || n.includes('ventricle') || n.includes('atrium')) return 'Primary muscular pump of the cardiovascular system facilitating systemic and pulmonary circulation.';
  if (n.includes('aorta')) return 'Principal systemic arterial trunk distributing oxygenated blood from the left ventricle to the entire body.';
  if (n.includes('vena cava')) return 'Large systemic vein returning deoxygenated blood to the right atrium of the heart.';
  if (n.includes('kidney')) return 'Retroperitoneal excretory organ regulating electrolyte balance, blood pressure, acid-base homeostasis, and urinary excretion.';
  if (n.includes('ureter')) return 'Muscular duct propelling urine from the renal pelvis to the urinary bladder via peristalsis.';
  if (n.includes('urinary bladder')) return 'Distensible muscular reservoir storing urine prior to micturition.';
  if (n.includes('urethra')) return 'Terminal fibromuscular canal conducting urine and seminal fluid to the exterior.';
  if (n.includes('testis')) return 'Male primary reproductive and endocrine gonad producing spermatozoa and androgenic hormones (testosterone).';
  if (n.includes('epididymis')) return 'Convoluted duct system along the posterior testis serving as the site of sperm maturation and storage.';
  if (n.includes('deferent duct') || n.includes('vas deferens')) return 'Muscular duct transporting mature spermatozoa from the epididymis to the ejaculatory duct.';
  if (n.includes('prostate')) return 'Exocrine gland surrounding the male urethra secreting an alkaline fluid that constitutes ~30% of semen volume.';
  if (n.includes('seminal vesicle')) return 'Accessory gland producing fructose-rich alkaline seminal fluid nourishing spermatozoa.';
  if (n.includes('corpus cavernosum')) return 'Paired erectile column capable of engorgement with blood during sexual arousal.';
  if (n.includes('corpus spongiosum')) return 'Ventral erectile column traversing the length of the penis and expanding into the glans, enclosing the penile urethra.';
  if (n.includes('glans penis')) return 'Sensitive bulbous expansion at the distal terminus of the corpus spongiosum.';
  if (n.includes('liver')) return 'Largest internal visceral organ executing metabolic processing, glycogen storage, protein synthesis, and bile secretion.';
  if (n.includes('lung')) return 'Primary organ of the respiratory system executing pulmonary gas exchange across alveolar-capillary membranes.';
  if (n.includes('trachea')) return 'Cartilaginous windpipe conducting air from the larynx to the primary bronchi.';
  if (n.includes('stomach')) return 'Muscular digestive pouch executing chemical and mechanical breakdown of food via gastric acid and pepsin.';
  if (n.includes('pancreas')) return 'Dual exocrine and endocrine gland producing digestive enzymes and blood glucose regulatory hormones (insulin, glucagon).';
  if (n.includes('spleen')) return 'Largest lymphatic organ filtering blood, recycling iron from senescent erythrocytes, and orchestrating immune responses.';
  if (n.includes('thymus')) return 'Specialized primary lymphoid organ orchestrating the maturation and selection of immunocompetent T lymphocytes.';
  if (n.includes('skin')) return 'Adult male external integumentary surface providing physical protection, thermoregulation, and tactile sensory reception.';
  return `${name} — component of the human ${system} system contributing to bodily homeostasis.`;
}

// 5. Separate skin and internal parts
const skinPartRaw = rawAtlas.parts.find(p => p.id === 'FJ2810' || p.name.toLowerCase() === 'skin');
const internalPartsRaw = rawAtlas.parts.filter(p => p !== skinPartRaw);

// 6. Build male-body.glb (outer skin)
console.log('Building male-body.glb (sculpted athletic male contours)...');
const skinBuf = chunkBuffers[skinPartRaw.chunk];
const rawSkinPos = getFloat32Array(skinBuf, skinPartRaw.positions, skinPartRaw.vertexCount * 3);
const rawSkinIdx = getUint32Array(skinBuf, skinPartRaw.indices, skinPartRaw.indexCount);
const sculptedSkinPos = new Float32Array(rawSkinPos.length);

for (let i = 0; i < rawSkinPos.length; i += 3) {
  let x = rawSkinPos[i];
  let y = rawSkinPos[i+1];
  let z = rawSkinPos[i+2];

  // Height landmarks:
  // y in [1.32, 1.46]: Biacromial shoulders athletic taper
  if (y >= 1.32 && y <= 1.46 && Math.abs(x) > 0.10) {
    x = x * 1.035;
  }
  // y in [1.18, 1.30]: Pectorals anterior contour
  if (y >= 1.18 && y <= 1.30 && z > 0.04 && Math.abs(x) < 0.18) {
    const pecBlend = Math.sin((y - 1.18) / 0.12 * Math.PI);
    z += 0.006 * pecBlend;
  }
  // y in [0.98, 1.12]: Torso taper (athletic masculine silhouette)
  if (y >= 0.98 && y <= 1.12 && Math.abs(x) < 0.22) {
    const waistBlend = Math.sin((y - 0.98) / 0.14 * Math.PI);
    x = x * (1.0 - 0.02 * waistBlend);
  }

  sculptedSkinPos[i] = x;
  sculptedSkinPos[i+1] = y;
  sculptedSkinPos[i+2] = z;
}

const skinGeo = new THREE.BufferGeometry();
skinGeo.setAttribute('position', new THREE.BufferAttribute(sculptedSkinPos, 3));
skinGeo.setIndex(new THREE.BufferAttribute(rawSkinIdx, 1));
skinGeo.computeVertexNormals();
skinGeo.computeBoundingBox();

const skinMesh = new THREE.Mesh(skinGeo, new THREE.MeshStandardMaterial({ name: 'integumentary', roughness: 0.6, metalness: 0.04 }));
skinMesh.name = 'male_skin';

const skinScene = new THREE.Scene();
skinScene.add(skinMesh);

const exporter = new GLTFExporter();

await new Promise((resolve, reject) => {
  exporter.parse(
    skinScene,
    (glb) => {
      const glbBuf = Buffer.from(glb);
      fs.writeFileSync('public/models/male-body.glb', glbBuf);
      if (fs.existsSync('dist/models')) fs.writeFileSync('dist/models/male-body.glb', glbBuf);
      console.log(`Saved public/models/male-body.glb (${(glbBuf.length / 1024 / 1024).toFixed(2)} MB)`);
      resolve();
    },
    reject,
    { binary: true }
  );
});

// 7. Partition internal parts into Musculoskeletal and Visceral
const musculoskeletalSystems = new Set(['skeletal', 'muscular', 'connective', 'integumentary']);

const sceneMusculo = new THREE.Scene();
const sceneVisceral = new THREE.Scene();
const matCache = {};

const processedParts = [];
let totalTriangles = skinPartRaw.indexCount / 3;

// Add skin part as part 0
const skinPart = {
  id: 'FJ2810',
  name: 'Skin (Adult Male Reference Body)',
  conceptId: skinPartRaw.conceptId || 'FMA:7163',
  system: 'integumentary',
  vertexCount: skinPartRaw.vertexCount,
  indexCount: skinPartRaw.indexCount,
  bounds: [
    [skinGeo.boundingBox.min.x, skinGeo.boundingBox.min.y, skinGeo.boundingBox.min.z],
    [skinGeo.boundingBox.max.x, skinGeo.boundingBox.max.y, skinGeo.boundingBox.max.z]
  ],
  description: 'Adult male reference body surface with athletic masculine contours, broad biacromial breadth, defined pectorals, and natural proportions.'
};
processedParts.push(skinPart);

let musculoCount = 0;
let visceralCount = 0;

internalPartsRaw.forEach((p) => {
  const buf = chunkBuffers[p.chunk];
  const pos = getFloat32Array(buf, p.positions, p.vertexCount * 3);
  const rawIdx = getUint32Array(buf, p.indices, p.indexCount);

  // Use Uint16Array indices for compactness and 0 memory spikes
  const idx16 = new Uint16Array(rawIdx.length);
  for (let j = 0; j < rawIdx.length; j++) idx16[j] = rawIdx[j];

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3));
  g.setIndex(new THREE.BufferAttribute(idx16, 1));
  g.computeVertexNormals();
  g.computeBoundingBox();

  const correctedSystem = systemCorrections[p.id] || p.system;

  if (!matCache[correctedSystem]) {
    matCache[correctedSystem] = new THREE.MeshStandardMaterial({ name: correctedSystem });
  }

  const m = new THREE.Mesh(g, matCache[correctedSystem]);
  m.name = p.id;

  if (musculoskeletalSystems.has(correctedSystem)) {
    sceneMusculo.add(m);
    musculoCount++;
  } else {
    sceneVisceral.add(m);
    visceralCount++;
  }

  const partMeta = {
    id: p.id,
    name: p.name,
    conceptId: p.conceptId || ('FMA:' + p.id),
    system: correctedSystem,
    vertexCount: p.vertexCount,
    indexCount: p.indexCount,
    bounds: [
      [g.boundingBox.min.x, g.boundingBox.min.y, g.boundingBox.min.z],
      [g.boundingBox.max.x, g.boundingBox.max.y, g.boundingBox.max.z]
    ],
    description: getEducationalDescription(p.name, correctedSystem)
  };

  processedParts.push(partMeta);
  totalTriangles += p.indexCount / 3;
});

console.log(`Assembled ${musculoCount} musculoskeletal parts and ${visceralCount} visceral parts.`);

// 8. Export male-atlas-musculoskeletal.glb
await new Promise((resolve, reject) => {
  exporter.parse(
    sceneMusculo,
    (glb) => {
      const glbBuf = Buffer.from(glb);
      fs.writeFileSync('public/models/male-atlas-musculoskeletal.glb', glbBuf);
      if (fs.existsSync('dist/models')) fs.writeFileSync('dist/models/male-atlas-musculoskeletal.glb', glbBuf);
      console.log(`Saved public/models/male-atlas-musculoskeletal.glb (${(glbBuf.length / 1024 / 1024).toFixed(2)} MB)`);
      resolve();
    },
    reject,
    { binary: true }
  );
});

// 9. Export male-atlas-visceral.glb
await new Promise((resolve, reject) => {
  exporter.parse(
    sceneVisceral,
    (glb) => {
      const glbBuf = Buffer.from(glb);
      fs.writeFileSync('public/models/male-atlas-visceral.glb', glbBuf);
      if (fs.existsSync('dist/models')) fs.writeFileSync('dist/models/male-atlas-visceral.glb', glbBuf);
      console.log(`Saved public/models/male-atlas-visceral.glb (${(glbBuf.length / 1024 / 1024).toFixed(2)} MB)`);
      resolve();
    },
    reject,
    { binary: true }
  );
});

// 10. Write public/models/male-atlas.json
const maleAtlas = {
  sex: 'male',
  name: 'BioSphere Male Reference Anatomy Atlas',
  version: '2.0.0',
  license: 'CC BY-SA 2.1 JP / BodyParts3D & NIH 3D / Visible Human Project',
  source: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/',
  attribution: 'Database Center for Life Science (DBCLS) BodyParts3D & National Institutes of Health 3D',
  skinModelUrl: '/models/male-body.glb',
  modelUrls: [
    '/models/male-atlas-musculoskeletal.glb',
    '/models/male-atlas-visceral.glb'
  ],
  modelUrl: '/models/male-atlas-musculoskeletal.glb',
  triangles: Math.round(totalTriangles),
  parts: processedParts
};

const atlasJsonStr = JSON.stringify(maleAtlas, null, 2);
fs.writeFileSync('public/models/male-atlas.json', atlasJsonStr);
if (fs.existsSync('dist/models')) fs.writeFileSync('dist/models/male-atlas.json', atlasJsonStr);
console.log(`Saved public/models/male-atlas.json (${(Buffer.byteLength(atlasJsonStr) / 1024 / 1024).toFixed(2)} MB)`);

// 11. Systems Breakdown
const sysCounts = {};
processedParts.forEach(p => {
  sysCounts[p.system] = (sysCounts[p.system] || 0) + 1;
});
console.log('\nVerified Male Systems Breakdown:');
console.table(sysCounts);
console.log(`Total Parts: ${processedParts.length}`);
console.log(`Total Triangles: ${Math.round(totalTriangles).toLocaleString()}`);
console.log('=== Male Anatomy Reconstruction Complete & Synchronized! ===');
