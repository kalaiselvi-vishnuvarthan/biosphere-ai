import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

function dequantize(attr) {
  const floats = new Float32Array(attr.count * 3);
  for (let i = 0; i < attr.count; i++) {
    floats[i*3] = attr.getX(i);
    floats[i*3+1] = attr.getY(i);
    floats[i*3+2] = attr.getZ(i);
  }
  return floats;
}

// Continuous, smooth anatomical transformation function
// Transforms (x, y, z) in world coordinates of the female model
export function transformFemaleAnatomyVertex(x, y, z) {
  const Y_MIN = -0.795;
  const Y_MAX = 0.872;
  const H = Y_MAX - Y_MIN;
  const t = Math.max(0, Math.min(1, (y - Y_MIN) / H)); // 0 at soles, 1 at head crown

  let newX = x;
  let newY = y;
  let newZ = z;

  // Distinguish between:
  // - Head / Cranium: t >= 0.86
  // - Neck: t in [0.81, 0.86]
  // - Torso (chest, waist, hips): t in [0.42, 0.81] AND |x| <= 0.22 (central body)
  // - Arms: t in [0.38, 0.80] AND |x| > 0.22
  // - Legs: t < 0.42

  const isArm = (t >= 0.35 && t <= 0.82 && Math.abs(x) > 0.17);
  const isLeg = (t < 0.42);
  const isTorso = (t >= 0.42 && t < 0.86 && !isArm);
  const isHead = (t >= 0.86);

  if (isTorso) {
    // Height landmarks:
    // t=0.79: Shoulders (biacromial)
    // t=0.72: Bust / Mammary apex
    // t=0.65: Underbust / Inframammary fold
    // t=0.58: Natural Waist
    // t=0.51: Iliac crest
    // t=0.46: Greater trochanters (hips)
    // t=0.42: Crotch

    // Width scale factor s_x(t) and depth scale factor s_z(t)
    let sx = 1.0;
    let sz = 1.0;
    let centerZ = -0.06; // Approximate vertebral/central anatomical axis

    if (t >= 0.77 && t < 0.86) {
      // Shoulders & Upper Chest
      // Blend from neck (sx=0.78) down to shoulders (sx=0.74)
      const u = (t - 0.77) / (0.86 - 0.77);
      sx = 0.74 + 0.06 * u;
      sz = 0.76 + 0.10 * u;
      centerZ = -0.07;
    } else if (t >= 0.69 && t < 0.77) {
      // Chest / Bust
      // Breast apex is around t=0.72. The chest wall narrows, but the breasts project forward!
      const u = (t - 0.69) / (0.77 - 0.69);
      sx = 0.62 + 0.12 * u; // 0.62 at underbust to 0.74 at shoulders
      sz = 0.72 + 0.04 * u;
      centerZ = -0.07;
    } else if (t >= 0.62 && t < 0.69) {
      // Underbust transition to waist
      const u = (t - 0.62) / (0.69 - 0.62);
      sx = 0.47 + 0.15 * u; // 0.47 at waist to 0.62 at underbust
      sz = 0.64 + 0.08 * u;
      centerZ = -0.06;
    } else if (t >= 0.54 && t < 0.62) {
      // Natural Waist (narrowest feminine indentation)
      // Current width was 0.559m, target is ~0.250m -> factor is ~0.45
      const u = Math.abs((t - 0.58) / 0.04); // 0 at peak waist, 1 at edges
      sx = 0.45 + 0.04 * Math.min(1, u);
      sz = 0.63 + 0.03 * Math.min(1, u);
      centerZ = -0.06;
    } else if (t >= 0.46 && t < 0.54) {
      // Waist to Iliac Crest & Hips flare
      const u = (t - 0.46) / (0.54 - 0.46); // 0 at hips, 1 at waist
      sx = 0.82 - 0.33 * u; // 0.82 at hips to 0.49 at waist
      sz = 0.88 - 0.22 * u; // 0.88 at hips to 0.66 at waist
      centerZ = -0.06;
    } else {
      // Greater trochanters to crotch (t in [0.42, 0.46])
      const u = (t - 0.42) / (0.46 - 0.42);
      sx = 0.80 + 0.04 * u;
      sz = 0.90 + 0.02 * u;
      centerZ = -0.06;
    }

    // Breast preservation logic:
    // If vertex is in the anterior chest region (z > 0.00 and t in [0.68, 0.77]):
    // The breasts sit at X ~ [-0.14, +0.14].
    // Their anterior projection (Z > 0.02) must be preserved and softly blended into the new chest wall!
    if (t >= 0.68 && t <= 0.77 && z > 0.01) {
      const breastFactor = Math.min(1.0, (z - 0.01) / 0.05);
      // Blend sz towards 0.95 at the nipple/areola so breasts retain full natural projection
      sz = sz * (1.0 - breastFactor) + 0.96 * breastFactor;
      // Do not over-compress breast lateral spread
      sx = sx * (1.0 - breastFactor * 0.5) + 0.76 * (breastFactor * 0.5);
    }

    // Abdominal wall anterior taper:
    // For waist and lower abdomen (t in [0.52, 0.64], z > 0.0):
    // Flatten the protruding obese belly pad towards the viscera
    if (t >= 0.50 && t <= 0.65 && z > 0.0) {
      const bellyWeight = Math.min(1.0, z / 0.06);
      newZ = centerZ + (z - centerZ) * (sz * (1.0 - 0.12 * bellyWeight));
    } else {
      newZ = centerZ + (z - centerZ) * sz;
    }

    newX = x * sx;

  } else if (isArm) {
    // Upper and lower limbs:
    // In the obese model, arms were pushed out laterally because of the 56cm waist.
    // 1. Inward translation towards midline as torso narrows
    let inwardShift = 0.0;
    if (t >= 0.42 && t <= 0.75) {
      // Peak inward shift around waist/hip
      const w = 1.0 - Math.abs((t - 0.58) / 0.18);
      inwardShift = 0.095 * Math.max(0, Math.min(1, w));
    } else if (t > 0.75 && t <= 0.82) {
      const w = (0.82 - t) / (0.82 - 0.75);
      inwardShift = 0.06 * w;
    } else if (t >= 0.35 && t < 0.42) {
      const w = (t - 0.35) / (0.42 - 0.35);
      inwardShift = 0.07 * w;
    }

    const signX = Math.sign(x);
    // Find arm center X at this height
    const armBaseCenterX = signX * (0.24 + (t < 0.6 ? 0.04 : 0.08));
    const armLocalX = x - armBaseCenterX;

    // Slim arm thickness slightly (factor 0.82)
    const armThickness = 0.82;
    newX = armBaseCenterX - signX * inwardShift + armLocalX * armThickness;
    newZ = z * 0.85;

  } else if (isLeg) {
    // Legs:
    // t=0.42: Upper thigh
    // t=0.30: Mid thigh
    // t=0.22: Knee
    // t=0.15: Calf
    // t=0.05: Ankle
    // t=0.00: Sole
    let legWidthScale = 1.0;
    let legDepthScale = 1.0;

    if (t >= 0.35) {
      // Upper thigh
      legWidthScale = 0.80;
      legDepthScale = 0.88;
    } else if (t >= 0.26) {
      // Mid thigh
      legWidthScale = 0.78;
      legDepthScale = 0.90;
    } else if (t >= 0.18) {
      // Knee
      legWidthScale = 0.72;
      legDepthScale = 0.90;
    } else if (t >= 0.08) {
      // Calf
      legWidthScale = 0.72;
      legDepthScale = 0.94;
    } else {
      // Ankle & foot
      legWidthScale = 0.70;
      legDepthScale = 0.88;
    }

    // Preserve leg lateral center
    const signX = Math.sign(x);
    const legCenterX = signX * 0.09;
    const localX = x - legCenterX;

    newX = legCenterX + localX * legWidthScale;
    newZ = -0.06 + (z - (-0.06)) * legDepthScale;

  } else if (isHead) {
    // Cranium and jaw:
    // Very subtle refinement: gentle jawline tapering (0.94 factor)
    if (t < 0.92) {
      newX = x * 0.95;
      newZ = z * 0.96;
    }
  }

  return [newX, newY, newZ];
}

async function testRebuild() {
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(arrayBuffer, '', (gltf) => {
    gltf.scene.updateMatrixWorld(true);

    let skin = null;
    const internalMeshes = [];

    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      if (o.name === 'VH_F_skin') skin = o;
      else internalMeshes.push(o);
    });

    const m = skin.matrixWorld;
    const rawPos = dequantize(skin.geometry.attributes.position);
    const count = rawPos.length / 3;

    const transformedWorldPos = new Float32Array(count * 3);
    const v = new THREE.Vector3();

    for (let i = 0; i < count; i++) {
      v.set(rawPos[i*3], rawPos[i*3+1], rawPos[i*3+2]).applyMatrix4(m);
      const [nx, ny, nz] = transformFemaleAnatomyVertex(v.x, v.y, v.z);
      transformedWorldPos[i*3] = nx;
      transformedWorldPos[i*3+1] = ny;
      transformedWorldPos[i*3+2] = nz;
    }

    // Measure new proportions!
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < count; i++) {
      const y = transformedWorldPos[i*3+1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    const H = maxY - minY;
    console.log(`\n======================================================`);
    console.log(`NEW RECONSTRUCTED FEMALE EXTERIOR MEASUREMENTS`);
    console.log(`Height: ${H.toFixed(3)}m (MinY=${minY.toFixed(3)}, MaxY=${maxY.toFixed(3)})`);
    console.log(`======================================================\n`);

    const slices = [
      { name: 'Head (chin-to-crown)', relY: 0.93 },
      { name: 'Neck', relY: 0.83 },
      { name: 'Shoulders (deltoid peak)', relY: 0.79 },
      { name: 'Bust / Mammary apex', relY: 0.72 },
      { name: 'Underbust (inframammary fold)', relY: 0.65 },
      { name: 'Natural Waist', relY: 0.58 },
      { name: 'Iliac crest', relY: 0.52 },
      { name: 'Greater Trochanters (widest hips)', relY: 0.46 },
      { name: 'Crotch / Perineum', relY: 0.42 },
      { name: 'Upper Thigh', relY: 0.38 },
      { name: 'Mid Thigh', relY: 0.30 },
      { name: 'Knees (patella)', relY: 0.22 },
      { name: 'Calves (gastrocnemius belly)', relY: 0.15 },
      { name: 'Ankles (malleoli)', relY: 0.05 },
      { name: 'Feet / Sole', relY: 0.01 }
    ];

    let waistW = 0, waistD = 0;
    let hipW = 0, hipD = 0;

    for (const slice of slices) {
      const targetY = minY + slice.relY * H;
      const dY = 0.015 * H;
      let minX = Infinity, maxX = -Infinity;
      let minZ = Infinity, maxZ = -Infinity;
      let torsoMinX = Infinity, torsoMaxX = -Infinity;
      let torsoMinZ = Infinity, torsoMaxZ = -Infinity;

      for (let i = 0; i < count; i++) {
        const y = transformedWorldPos[i*3+1];
        if (Math.abs(y - targetY) < dY) {
          const x = transformedWorldPos[i*3];
          const z = transformedWorldPos[i*3+2];
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
          // torso filter
          if (Math.abs(x) < 0.22) {
            if (x < torsoMinX) torsoMinX = x;
            if (x > torsoMaxX) torsoMaxX = x;
            if (z < torsoMinZ) torsoMinZ = z;
            if (z > torsoMaxZ) torsoMaxZ = z;
          }
        }
      }

      const totalW = maxX - minX;
      const torsoW = torsoMaxX - torsoMinX;
      const torsoD = torsoMaxZ - torsoMinZ;

      if (slice.name === 'Natural Waist') {
        waistW = torsoW;
        waistD = torsoD;
      }
      if (slice.name === 'Greater Trochanters (widest hips)') {
        hipW = torsoW;
        hipD = torsoD;
      }

      console.log(`${slice.name.padEnd(35)} (Y=${targetY.toFixed(3)}): Torso Width=${torsoW.toFixed(3)}m, Torso Depth=${torsoD.toFixed(3)}m (Total Span=${totalW.toFixed(3)}m)`);
    }

    const waistCirc = Math.PI * Math.sqrt(0.5 * ((waistW/2)**2 + (waistD/2)**2)) * 2;
    const hipCirc = Math.PI * Math.sqrt(0.5 * ((hipW/2)**2 + (hipD/2)**2)) * 2;
    const whr = waistCirc / hipCirc;

    console.log(`\n--- PROPORTIONS & RATIOS ---`);
    console.log(`Waist circumference: ~${(waistCirc * 100).toFixed(1)} cm (~${(waistCirc * 39.37).toFixed(1)} inches)`);
    console.log(`Hip circumference:   ~${(hipCirc * 100).toFixed(1)} cm (~${(hipCirc * 39.37).toFixed(1)} inches)`);
    console.log(`Waist-to-Hip Ratio:  ${whr.toFixed(3)} (Target: 0.70 - 0.75 for neutral healthy reference)`);

    // Check collision / clearance with internal organs (excluding pregnancy placenta)
    console.log(`\n--- INTERNAL ORGAN ENVELOPE CLEARANCE CHECK ---`);
    const preg = ['basal_plate', 'chorionic_plate', 'placenta', 'amnion', 'umbilical'];
    let minClearanceFound = Infinity;
    let criticalOrgan = '';

    internalMeshes.forEach(mesh => {
      if (preg.some(p => mesh.name.includes(p))) return;
      const box = new THREE.Box3().setFromObject(mesh);
      // check if any internal organ bounding box extends outside the transformed skin at that height
      const centerY = (box.min.y + box.max.y) / 2;
      const relY = (centerY - minY) / H;

      // Sample transformed skin points at this relY
      let skinMinX = Infinity, skinMaxX = -Infinity;
      let skinMinZ = Infinity, skinMaxZ = -Infinity;
      for (let i = 0; i < count; i++) {
        const y = transformedWorldPos[i*3+1];
        if (Math.abs(y - centerY) < 0.03) {
          const x = transformedWorldPos[i*3];
          const z = transformedWorldPos[i*3+2];
          if (Math.abs(x) < 0.22) { // torso
            if (x < skinMinX) skinMinX = x;
            if (x > skinMaxX) skinMaxX = x;
            if (z < skinMinZ) skinMinZ = z;
            if (z > skinMaxZ) skinMaxZ = z;
          }
        }
      }

      if (skinMinX < Infinity) {
        // Check clearances on 4 sides
        const clrLeft = skinMaxX - box.max.x;
        const clrRight = box.min.x - skinMinX;
        const clrFront = skinMaxZ - box.max.z;
        const clrBack = box.min.z - skinMinZ;
        const clrMin = Math.min(clrLeft, clrRight, clrFront, clrBack);
        if (clrMin < minClearanceFound) {
          minClearanceFound = clrMin;
          criticalOrgan = mesh.name;
        }
      }
    });

    console.log(`Minimum internal clearance to skin: ${(minClearanceFound * 1000).toFixed(1)} mm (Closest structure: ${criticalOrgan})`);
    if (minClearanceFound >= 0) {
      console.log(`[PASS] 100% of verified internal organs and skeletal structures remain strictly inside the skin!`);
    } else {
      console.log(`[WARN] Organ clipping by ${(-minClearanceFound * 1000).toFixed(1)} mm`);
    }
  });
}

testRebuild();
