import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 1. Load immutable female skin reference
const skinBuf = fs.readFileSync('./public/models/female-body.glb');
const loader = new GLTFLoader();
const skinGltf = await new Promise(r => loader.parse(skinBuf.buffer.slice(skinBuf.byteOffset, skinBuf.byteOffset + skinBuf.byteLength), '', r));
let skinMesh;
skinGltf.scene.traverse(o => { if (o.isMesh) skinMesh = o; });
const skinBox = new THREE.Box3().setFromObject(skinMesh);

console.log('=== IMMUTABLE FEMALE SKIN REFERENCE ===');
console.log('Skin Y: [', skinBox.min.y.toFixed(3), '..', skinBox.max.y.toFixed(3), ']');
console.log('Skin X: [', skinBox.min.x.toFixed(3), '..', skinBox.max.x.toFixed(3), ']');
console.log('Skin Z: [', skinBox.min.z.toFixed(3), '..', skinBox.max.z.toFixed(3), ']');

const armPivotL = new THREE.Vector3(0.167, 1.350, -0.094);
const armPivotR = new THREE.Vector3(-0.167, 1.350, -0.094);
const armQuatL = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.24);
const armQuatR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.24);

export function transformBeniwalVertex(x, y, z, p) {
  const name = p.name.toLowerCase();

  const isLeft = name.includes('left') || name.includes(' (l') || name.includes('_l');
  const isRight = name.includes('right') || name.includes(' (r') || name.includes('_r');

  const armKeywords = [
    'humerus', 'radius', 'ulna', 'carpal', 'metacarpal', 'phalanx', 'finger', 'thumb',
    'brachial', 'radial', 'scaphoid', 'lunate', 'trapezium', 'trapezoid', 'capitate',
    'hamate', 'pisiform', 'triquetral', 'biceps', 'triceps', 'brachialis', 'pronator',
    'supinator', 'flexor carpi', 'extensor carpi', 'flexor digitorum', 'extensor digitorum',
    'deltoid', 'coracobrachialis', 'anconeus', 'brachioradialis', 'extensor indicis',
    'abductor pollicis', 'extensor pollicis', 'flexor pollicis', 'opponens', 'palmaris',
    'lumbrical of left hand', 'lumbrical of right hand', 'dorsal interosseous of left hand',
    'dorsal interosseous of right hand', 'palmar interosseous'
  ];

  const isArmPart = armKeywords.some(kw => name.includes(kw)) &&
    !name.includes('clavicle') && !name.includes('scapula');

  if (isLeft && isArmPart) {
    const v = new THREE.Vector3(x, y, z).sub(armPivotL).applyQuaternion(armQuatL).add(armPivotL);
    if (v.y < 0.95) {
      v.x = armPivotL.x + (v.x - armPivotL.x) * 0.74;
    }
    return [v.x, v.y, v.z + 0.020];
  }

  if (isRight && isArmPart) {
    const v = new THREE.Vector3(x, y, z).sub(armPivotR).applyQuaternion(armQuatR).add(armPivotR);
    if (v.y < 0.95) {
      v.x = armPivotR.x + (v.x - armPivotR.x) * 0.74;
    }
    return [v.x, v.y, v.z + 0.020];
  }

  // Clavicles & Scapulae (Shoulder Girdle):
  if (name.includes('clavicle') || name.includes('scapula')) {
    return [x * 0.98, y, z + 0.050];
  }

  // Pectoralis chest muscles: form the bed of the breast on the anterior rib cage
  if (name.includes('pectoralis')) {
    const nx = x * 0.94;
    const ny = y;
    const nz = z * 0.55 + 0.015;
    return [nx, ny, nz];
  }

  // Thorax muscles (intercostal, transversus thoracis, diaphragm):
  if (name.includes('intercostal') || name.includes('transversus thoracis') || name.includes('diaphragm')) {
    const nx = x * 0.94;
    const ny = y;
    const nz = z * 0.65 + 0.010;
    return [nx, ny, nz];
  }

  // Abdominal wall muscles (rectus abdominis, obliques, transversus abdominis):
  if (name.includes('oblique') || name.includes('rectus abdominis') || name.includes('transversus abdominis')) {
    const nx = x * 0.92;
    const ny = y;
    const nz = z * 0.65 + 0.010;
    return [nx, ny, nz];
  }

  // Pregnancy structures: fit inside gravid uterus in pelvic cavity
  if (/placenta|umbilical|chorionic|amnion|basal[_\s]plate/i.test(name)) {
    const nx = x * 0.25;
    const ny = 0.77 + (y - 0.95) * 0.25;
    const nz = (z - 0.20) * 0.20 - 0.01;
    return [nx, ny, nz];
  }

  // Mammary anatomy (lobes, ducts, sinuses, nipple, areola)
  if (p.system === 'mammary' || name.includes('mammary') || name.includes('lactiferous') || name.includes('nipple') || name.includes('areola') || name.includes('fat_l') || name.includes('fat_r')) {
    const nx = x * 0.98;
    const ny = y;
    const nz = z + 0.025;
    return [nx, ny, nz];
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
    // Thorax / Chest
    zShift = 0.045;
    scaleX = 0.96;
    scaleZ = 0.95;
  } else if (y >= 0.95) {
    // Waist & Abdomen
    zShift = 0.048;
    scaleX = 0.92;
    scaleZ = 0.92;
  } else if (y >= 0.72) {
    // Pelvis & Hips
    zShift = 0.060;
    scaleX = 0.96;
    scaleZ = 0.95;
  } else if (y >= 0.45) {
    // Thighs & Knees
    zShift = 0.038;
    scaleX = 0.96;
    scaleZ = 0.96;
  } else if (y >= 0.10) {
    // Calves & Shanks
    zShift = 0.010;
    scaleX = 0.96;
    scaleZ = 0.82;
  } else {
    // Ankles & Feet
    zShift = -0.005;
    scaleX = 0.94;
    scaleZ = 0.78;
  }

  const nx = x * scaleX;
  const ny = y;
  const nz = z * scaleZ + zShift;

  return [nx, ny, nz];
}

// Load Beniwal atlas and all 22 chunks
const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
const chunkBuffers = [];
for (let i = 0; i < atlas.chunks.length; i++) {
  chunkBuffers.push(fs.readFileSync(`public/models/female-${i}.bin`).buffer);
}

function getFloat32Array(buffer, byteOffset, length) {
  return byteOffset % 4 === 0
    ? new Float32Array(buffer, byteOffset, length)
    : new Float32Array(buffer.slice(byteOffset, byteOffset + length * 4));
}

// Filter out skin (which is replaced by female-body.glb) and male vessels
const cleanParts = atlas.parts.filter(p => {
  if (p.id === 'BP3D_FJ2810' || p.name.toLowerCase() === 'skin') return false;
  if (/testicular/i.test(p.name)) return false;
  return true;
});

console.log('Clean verified female parts count:', cleanParts.length);

const validationCategories = {
  'Skeletal: Skull (Cranium & Mandible)': p => p.system === 'skeletal' && /frontal|parietal|occipital|temporal|sphenoid|ethmoid|mandible|maxilla|zygomatic|nasal/i.test(p.name),
  'Skeletal: Cervical Spine (C1-C7)': p => p.system === 'skeletal' && /cervical vertebra/i.test(p.name),
  'Skeletal: Thoracic Spine & Ribs': p => p.system === 'skeletal' && /rib|sternum|manubrium|thoracic vertebra/i.test(p.name),
  'Skeletal: Female Pelvic Girdle': p => p.system === 'skeletal' && /sacrum|coccyx|ilium|ischium|pubis/i.test(p.name),
  'Skeletal: Upper Extremities (Arms & Hands)': p => p.system === 'skeletal' && /humerus|radius|ulna|carpal|metacarpal|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|phalanx.*(finger|thumb)/i.test(p.name),
  'Skeletal: Lower Extremities (Legs & Feet)': p => p.system === 'skeletal' && /femur|patella|tibia|fibula|calcaneus|talus|navicular|cuboid|cuneiform|metatarsal|toe/i.test(p.name),
  'Muscular: Neck & Shoulder Muscles': p => p.system === 'muscular' && /trapezius|sternocleidomastoid|scalen|splenius|deltoid/i.test(p.name),
  'Muscular: Chest & Pectoral Muscles': p => p.system === 'muscular' && /pectoralis|subclavius|serratus/i.test(p.name),
  'Muscular: Back & Torso Deep Muscles': p => p.system === 'muscular' && /latissimus|rhomboid|erector|iliocostalis|longissimus|spinalis/i.test(p.name),
  'Muscular: Abdominal Wall Muscles': p => p.system === 'muscular' && /rectus abdominis|external oblique|internal oblique|transversus abdominis/i.test(p.name),
  'Muscular: Arm & Forearm Muscles': p => p.system === 'muscular' && /biceps|triceps|brachialis|brachioradialis|pronator|supinator|carpi/i.test(p.name),
  'Muscular: Pelvic Floor & Gluteal Muscles': p => p.system === 'muscular' && /gluteus|piriformis|obturator|gemellus|quadratus femoris|iliacus|psoas/i.test(p.name),
  'Muscular: Thigh & Knee Muscles': p => p.system === 'muscular' && /rectus femoris|vastus|biceps femoris|semitendinosus|semimembranosus|gracilis|sartorius|adductor/i.test(p.name),
  'Muscular: Lower Leg & Foot Muscles': p => p.system === 'muscular' && /gastrocnemius|soleus|tibialis|plantaris|popliteus|peroneus|flexor digitorum|extensor digitorum/i.test(p.name),
  'Visceral: Cardiovascular System (Heart & Vessels)': p => p.system === 'cardiac' || p.system === 'arterial' || p.system === 'venous',
  'Visceral: Respiratory System (Lungs & Airway)': p => p.system === 'respiratory',
  'Visceral: Digestive System (GI Tract & Liver)': p => p.system === 'digestive',
  'Visceral: Urinary System (Kidneys & Bladder)': p => p.system === 'urinary',
  'Visceral: Nervous System (Brain & Spinal Cord)': p => p.system === 'nervous',
  'Specific: Mammary Anatomy (Lobes, Ducts, Nipples)': p => /mammary|nipple|areola|lactiferous|fat_l|fat_r/i.test(p.name) || /fat_l|fat_r/i.test(p.id),
  'Specific: Female Reproductive System (Uterus, Ovaries)': p => p.system === 'reproductive' && !/mammary|nipple|areola|lactiferous|fat_l|fat_r/i.test(p.name) && !/fat_l|fat_r/i.test(p.id)
};

console.log('\n=== VALIDATION OF 100% FEMALE BENIWAL ANATOMY INSIDE FEMALE SKIN ===');
let overallPassed = true;

for (const [catName, filterFn] of Object.entries(validationCategories)) {
  const parts = cleanParts.filter(filterFn);
  if (parts.length === 0) {
    console.log(catName.padEnd(52), '⚠️ NO PARTS MATCHED');
    overallPassed = false;
    continue;
  }

  const box = new THREE.Box3();
  parts.forEach(p => {
    const buf = chunkBuffers[p.chunk];
    if (!buf) return;
    const pos = getFloat32Array(buf, p.positions, p.vertexCount * 3);
    for (let i = 0; i < p.vertexCount; i++) {
      const [tx, ty, tz] = transformBeniwalVertex(pos[i*3], pos[i*3+1], pos[i*3+2], p);
      box.expandByPoint(new THREE.Vector3(tx, ty, tz));
    }
  });

  const fits = (
    box.min.x >= skinBox.min.x - 0.02 && box.max.x <= skinBox.max.x + 0.02 &&
    box.min.y >= skinBox.min.y - 0.02 && box.max.y <= skinBox.max.y + 0.02 &&
    box.min.z >= skinBox.min.z - 0.02 && box.max.z <= skinBox.max.z + 0.02
  );

  if (!fits) overallPassed = false;
  console.log(
    catName.padEnd(52),
    `(${parts.length} parts)`.padEnd(12),
    'Y: [' + box.min.y.toFixed(3) + '..' + box.max.y.toFixed(3) + ']',
    'X: [' + box.min.x.toFixed(3) + '..' + box.max.x.toFixed(3) + ']',
    'Z: [' + box.min.z.toFixed(3) + '..' + box.max.z.toFixed(3) + ']',
    fits ? '✅ FITS CLEANLY' : '❌ PROTRUDES'
  );
}

console.log('\nFINAL VALIDATION RESULT:', overallPassed ? '🎉 100% FEMALE ANATOMY FITS IMMUTABLE SKIN!' : '❌ Some categories need refinement');
