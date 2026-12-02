import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 1. Load female skin model as reference
const skinBuf = fs.readFileSync('./public/models/female-body.glb');
const loader = new GLTFLoader();
const skinGltf = await new Promise(r => loader.parse(skinBuf.buffer.slice(skinBuf.byteOffset, skinBuf.byteOffset + skinBuf.byteLength), '', r));
let skinMesh;
skinGltf.scene.traverse(o => { if (o.isMesh) skinMesh = o; });
const skinBox = new THREE.Box3().setFromObject(skinMesh);

console.log('=== IMMUTABLE FEMALE SKIN REFERENCE ===');
console.log('Skin Height:', (skinBox.max.y - skinBox.min.y).toFixed(3), 'm (Y: [0.000 .. 1.653])');
console.log('Skin Width:', (skinBox.max.x - skinBox.min.x).toFixed(3), 'm (X: [-0.331 .. 0.331])');
console.log('Skin Depth:', (skinBox.max.z - skinBox.min.z).toFixed(3), 'm (Z: [-0.118 .. 0.118])');

// 2. Load slorksmo atlas
const atlas = JSON.parse(fs.readFileSync('./public/models/slorksmo-female-raw.json'));
console.log('\nAtlas parts count:', atlas.parts.length);

const armPivotL = new THREE.Vector3(0.167, 1.350, -0.094);
const armPivotR = new THREE.Vector3(-0.167, 1.350, -0.094);
const armQuatL = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.24);
const armQuatR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.24);

export function transformVertex(x, y, z, p) {
  const name = p.name.toLowerCase();

  // 1. Left Arm Parts (exclude clavicle and scapula from arm rotation)
  const isLeftArm = (name.includes('left') || name.includes(' (l') || name.includes('_l')) &&
    (name.includes('humerus') || name.includes('radius') || name.includes('ulna') ||
     name.includes('carpal') || name.includes('metacarpal') || name.includes('phalanx') ||
     name.includes('finger') || name.includes('thumb') || name.includes('brachial') ||
     name.includes('radial') || name.includes('scaphoid') || name.includes('lunate') ||
     name.includes('trapezium') || name.includes('trapezoid') || name.includes('capitate') ||
     name.includes('hamate') || name.includes('pisiform') || name.includes('triquetral') ||
     name.includes('biceps') || name.includes('triceps') || name.includes('brachialis') ||
     name.includes('pronator') || name.includes('supinator') || name.includes('flexor carpi') ||
     name.includes('extensor carpi') || name.includes('flexor digitorum') || name.includes('extensor digitorum')) &&
     !name.includes('clavicle') && !name.includes('scapula');

  // 2. Right Arm Parts
  const isRightArm = (name.includes('right') || name.includes(' (r') || name.includes('_r')) &&
    (name.includes('humerus') || name.includes('radius') || name.includes('ulna') ||
     name.includes('carpal') || name.includes('metacarpal') || name.includes('phalanx') ||
     name.includes('finger') || name.includes('thumb') || name.includes('brachial') ||
     name.includes('radial') || name.includes('scaphoid') || name.includes('lunate') ||
     name.includes('trapezium') || name.includes('trapezoid') || name.includes('capitate') ||
     name.includes('hamate') || name.includes('pisiform') || name.includes('triquetral') ||
     name.includes('biceps') || name.includes('triceps') || name.includes('brachialis') ||
     name.includes('pronator') || name.includes('supinator') || name.includes('flexor carpi') ||
     name.includes('extensor carpi') || name.includes('flexor digitorum') || name.includes('extensor digitorum')) &&
     !name.includes('clavicle') && !name.includes('scapula');

  if (isLeftArm) {
    const v = new THREE.Vector3(x, y, z).sub(armPivotL).applyQuaternion(armQuatL).add(armPivotL);
    return [v.x, v.y, v.z + 0.055];
  }

  if (isRightArm) {
    const v = new THREE.Vector3(x, y, z).sub(armPivotR).applyQuaternion(armQuatR).add(armPivotR);
    return [v.x, v.y, v.z + 0.055];
  }

  // Clavicles & Scapulae (Shoulder Girdle):
  if (name.includes('clavicle') || name.includes('scapula')) {
    return [x * 0.98, y, z + 0.050];
  }

  // Continuous height-based depth (Z) and width (X) alignment:
  let zShift = 0.050;
  let scaleX = 0.98;
  let scaleZ = 0.96;

  if (y >= 1.45) {
    // Head & Cranium
    zShift = 0.052;
    scaleX = 0.96;
    scaleZ = 0.94;
  } else if (y >= 1.35) {
    // Neck & Throat
    zShift = 0.050;
    scaleX = 0.96;
    scaleZ = 0.95;
  } else if (y >= 1.10) {
    // Thorax / Chest / Breasts
    zShift = 0.045;
    scaleX = 0.98;
    scaleZ = 0.96;
  } else if (y >= 0.95) {
    // Waist & Abdomen
    zShift = 0.052;
    scaleX = 0.94;
    scaleZ = 0.94;
  } else if (y >= 0.72) {
    // Pelvis & Hips
    zShift = 0.062;
    scaleX = 0.98;
    scaleZ = 0.96;
  } else if (y >= 0.45) {
    // Thighs & Knees
    zShift = 0.038;
    scaleX = 0.96;
    scaleZ = 0.96;
  } else if (y >= 0.10) {
    // Calves & Shanks
    zShift = 0.035;
    scaleX = 0.96;
    scaleZ = 0.96;
  } else {
    // Ankles & Feet
    zShift = 0.045;
    scaleX = 0.94;
    scaleZ = 0.94;
  }

  const nx = x * scaleX;
  const ny = y;
  const nz = z * scaleZ + zShift;

  return [nx, ny, nz];
}

// Test transformation on landmark parts
const chunkBuffers = [];
for (let i = 0; i < 15; i++) {
  chunkBuffers.push(fs.readFileSync('./public/models/female-' + i + '.bin').buffer);
}

const testGroups = {
  'Skull (Frontal, Parietal, Mandible)': p => p.id === 'BM0004' || p.id === 'BM0012' || p.id === 'BM0013' || p.id === 'BM0009',
  'Cervical Spine (C1-C7)': p => p.name.includes('Cervical vertebra'),
  'Rib Cage & Sternum': p => p.name.includes('Sternum') || p.id === 'HRAF0823' || p.name.includes('Rib 5') || p.name.includes('Fifth rib'),
  'Female Pelvis (Sacrum & Ilium)': p => p.id === 'HRAF0825' || p.id === 'HRAF0827' || p.name.includes('Pubis'),
  'Left Arm (Humerus, Radius, Hand)': p => p.id === 'BM0078' || p.id === 'BM0081' || p.id === 'BM0087',
  'Right Arm (Humerus, Radius, Hand)': p => p.id === 'BM0115' || p.id === 'BM0106' || p.id === 'BM0123',
  'Legs (Femur & Tibia)': p => p.name.includes('Femur (left)') || p.name.includes('Tibia (left)'),
  'Feet (Tarsals & Metatarsals)': p => p.name.includes('First metatarsal') || p.name.includes('Calcaneus'),
  'Mammary Anatomy': p => p.name.includes('Mammary') || p.name.includes('Nipple') || p.name.includes('Areola'),
  'Female Reproductive (Uterus, Ovary)': p => p.name.includes('Uterus') || p.name.includes('Ovary') || p.name.includes('Vagina')
};

console.log('\n=== VALIDATION OF TRANSFORMED ANATOMICAL GROUPS INSIDE SKIN ENVELOPE ===');
let allPassed = true;
for (const [groupName, filterFn] of Object.entries(testGroups)) {
  const parts = atlas.parts.filter(filterFn);
  const box = new THREE.Box3();
  parts.forEach(p => {
    const buf = chunkBuffers[p.chunk];
    const pos = new Float32Array(buf, p.positions, p.vertexCount * 3);
    for (let i = 0; i < p.vertexCount; i++) {
      const [tx, ty, tz] = transformVertex(pos[i*3], pos[i*3+1], pos[i*3+2], p);
      box.expandByPoint(new THREE.Vector3(tx, ty, tz));
    }
  });
  // 15mm tolerance for outermost bone edge / subcutaneous tissues
  const fitsInsideSkin = (
    box.min.x >= skinBox.min.x - 0.015 && box.max.x <= skinBox.max.x + 0.015 &&
    box.min.y >= skinBox.min.y - 0.015 && box.max.y <= skinBox.max.y + 0.015 &&
    box.min.z >= skinBox.min.z - 0.015 && box.max.z <= skinBox.max.z + 0.015
  );
  if (!fitsInsideSkin) allPassed = false;
  console.log(
    groupName.padEnd(38),
    'Y: [' + box.min.y.toFixed(3) + '..' + box.max.y.toFixed(3) + ']',
    'X: [' + box.min.x.toFixed(3) + '..' + box.max.x.toFixed(3) + ']',
    'Z: [' + box.min.z.toFixed(3) + '..' + box.max.z.toFixed(3) + ']',
    fitsInsideSkin ? '✅ FITS INSIDE SKIN' : '❌ PROTRUDES'
  );
}
console.log('\nOverall status:', allPassed ? '🎉 ALL SYSTEMS PERFECTLY FIT THE IMMUTABLE FEMALE SKIN!' : '⚠️ Some parts need adjustment.');
