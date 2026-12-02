import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 1. Load immutable female skin model as reference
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

export function transformVertex(x, y, z, p) {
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
    return [v.x, v.y, v.z + 0.055];
  }

  if (isRight && isArmPart) {
    const v = new THREE.Vector3(x, y, z).sub(armPivotR).applyQuaternion(armQuatR).add(armPivotR);
    return [v.x, v.y, v.z + 0.055];
  }

  // Clavicles & Scapulae (Shoulder Girdle):
  if (name.includes('clavicle') || name.includes('scapula')) {
    return [x * 0.98, y, z + 0.050];
  }

  // Height-based scaling for feminine posture and depth alignment:
  let zShift = 0.050;
  let scaleX = 0.98;
  let scaleZ = 0.96;

  if (y >= 1.45) {
    // Head & Face & Neck upper
    zShift = 0.052;
    scaleX = 0.96;
    scaleZ = 0.94;
  } else if (y >= 1.35) {
    // Neck
    zShift = 0.050;
    scaleX = 0.96;
    scaleZ = 0.95;
  } else if (y >= 1.10) {
    // Thorax & Chest Wall
    zShift = 0.045;
    scaleX = 0.96;
    scaleZ = 0.95;
  } else if (y >= 0.95) {
    // Abdomen & Waist
    zShift = 0.052;
    scaleX = 0.93;
    scaleZ = 0.93;
  } else if (y >= 0.72) {
    // Pelvis & Hips
    zShift = 0.062;
    scaleX = 0.98;
    scaleZ = 0.96;
  } else if (y >= 0.45) {
    // Thighs
    zShift = 0.038;
    scaleX = 0.96;
    scaleZ = 0.96;
  } else if (y >= 0.10) {
    // Calves
    zShift = 0.035;
    scaleX = 0.96;
    scaleZ = 0.96;
  } else {
    // Feet
    zShift = 0.045;
    scaleX = 0.94;
    scaleZ = 0.94;
  }

  const nx = x * scaleX;
  const ny = y;
  const nz = z * scaleZ + zShift;

  return [nx, ny, nz];
}

// Test with body atlas upper muscles
const bAtlas = JSON.parse(fs.readFileSync('./public/models/atlas.json'));
const chunkBuffers = [];
for (let i = 0; i < 15; i++) {
  chunkBuffers.push(fs.readFileSync('./public/models/body-' + i + '.bin').buffer);
}

const lowerRegex = /femur|femoris|tibia|fibula|gluteus|adductor|vastus|gracilis|sartorius|plantaris|popliteus|semitendinosus|semimembranosus|gastrocnemius|soleus|peroneus|hallucis|gemellus|obturator|piriformis|iliacus|psoas|pectineus|patell|tensor fasciae|foot/i;

const muscleGroups = {
  'Neck Muscles (Sternocleidomastoid, Trapezius, Scalene)': p => /trapezius|sternocleidomastoid|scalen|splenius/i.test(p.name),
  'Chest Muscles (Pectoralis, Serratus, Subclavius)': p => /pectoralis|serratus|subclavius|intercostal/i.test(p.name),
  'Back Muscles (Latissimus, Rhomboid, Erector)': p => /latissimus|rhomboid|erector|longissimus|iliocostalis|spinalis/i.test(p.name),
  'Abdominal Muscles (Rectus abdominis, Obliques)': p => /rectus abdominis|oblique|transversus abdominis|pyramidalis/i.test(p.name),
  'Left Arm Muscles (Deltoid, Biceps, Forearm)': p => /left/i.test(p.name) && /deltoid|biceps|brachialis|triceps|pronator|supinator|carpi|radialis|ulnaris|palmaris/i.test(p.name),
  'Right Arm Muscles (Deltoid, Biceps, Forearm)': p => /right/i.test(p.name) && /deltoid|biceps|brachialis|triceps|pronator|supinator|carpi|radialis|ulnaris|palmaris/i.test(p.name)
};

console.log('\n=== TESTING UPPER BODY MUSCLE GROUPS FIT INSIDE FEMALE SKIN ===');
let allPassed = true;
for (const [groupName, filterFn] of Object.entries(muscleGroups)) {
  const parts = bAtlas.parts.filter(p => p.system === 'muscular' && filterFn(p));
  const box = new THREE.Box3();
  parts.forEach(p => {
    const buf = chunkBuffers[p.chunk];
    const pos = new Float32Array(buf, p.positions, p.vertexCount * 3);
    for (let i = 0; i < p.vertexCount; i++) {
      const [tx, ty, tz] = transformVertex(pos[i*3], pos[i*3+1], pos[i*3+2], p);
      box.expandByPoint(new THREE.Vector3(tx, ty, tz));
    }
  });

  const fitsInsideSkin = (
    box.min.x >= skinBox.min.x - 0.02 && box.max.x <= skinBox.max.x + 0.02 &&
    box.min.y >= skinBox.min.y - 0.02 && box.max.y <= skinBox.max.y + 0.02 &&
    box.min.z >= skinBox.min.z - 0.02 && box.max.z <= skinBox.max.z + 0.02
  );
  if (!fitsInsideSkin) allPassed = false;
  console.log(
    groupName.padEnd(50),
    'Y: [' + box.min.y.toFixed(3) + '..' + box.max.y.toFixed(3) + ']',
    'X: [' + box.min.x.toFixed(3) + '..' + box.max.x.toFixed(3) + ']',
    'Z: [' + box.min.z.toFixed(3) + '..' + box.max.z.toFixed(3) + ']',
    fitsInsideSkin ? '✅ FITS INSIDE SKIN' : '❌ PROTRUDES'
  );
}

console.log('\nMuscles Fit Validation:', allPassed ? '🎉 ALL UPPER MUSCLE GROUPS FIT CLEANLY!' : '⚠️ Needs fine tuning');
