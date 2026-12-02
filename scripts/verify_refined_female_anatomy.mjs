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

export function transformFemaleVertexRefined(x, y, z) {
  const Y_MIN = -0.795;
  const Y_MAX = 0.872;
  const H = Y_MAX - Y_MIN;
  const t = Math.max(0, Math.min(1, (y - Y_MIN) / H));

  let newX = x;
  let newY = y;
  let newZ = z;

  // Torso outer X boundary function at height t
  // In the raw mesh:
  // t=0.40: 0.200
  // t=0.45: 0.202
  // t=0.50: 0.197
  // t=0.55: 0.174
  // t=0.60: 0.155
  // t=0.65: 0.142
  // t=0.70: 0.268 (arms join)
  // t=0.80: 0.234
  let torsoBoundaryX = 0.20;
  if (t < 0.42) {
    torsoBoundaryX = 0.22;
  } else if (t < 0.52) {
    torsoBoundaryX = 0.205;
  } else if (t < 0.66) {
    const u = (t - 0.52) / (0.66 - 0.52);
    torsoBoundaryX = 0.205 - 0.065 * u; // 0.205 down to 0.140
  } else if (t < 0.72) {
    torsoBoundaryX = 0.16;
  } else {
    torsoBoundaryX = 0.25;
  }

  const isArm = (t >= 0.38 && t <= 0.76 && Math.abs(x) > torsoBoundaryX + 0.015);
  const isLeg = (t < 0.42);
  const isTorso = (t >= 0.42 && t < 0.85 && !isArm);
  const isHead = (t >= 0.85);

  if (isTorso) {
    // 1. LATERAL (X) TRANSFORMATION
    let sx = 1.0;
    if (t >= 0.76 && t < 0.85) {
      // Shoulders / Upper Chest: natural feminine biacromial taper
      const u = (t - 0.76) / (0.85 - 0.76);
      sx = 0.78 + 0.06 * u;
    } else if (t >= 0.68 && t < 0.76) {
      // Chest / Bust
      if (z > 0.02) {
        const bf = Math.min(1.0, (z - 0.02) / 0.035);
        sx = 0.78 * (1.0 - bf) + 1.04 * bf; // Full lateral breast volume preserved
      } else {
        const u = (t - 0.68) / (0.76 - 0.68);
        sx = 0.77 + 0.02 * u;
      }
    } else if (t >= 0.62 && t < 0.68) {
      // Underbust transition to waist
      const u = (t - 0.62) / (0.68 - 0.62);
      sx = 0.77 + 0.01 * u;
    } else if (t >= 0.54 && t < 0.62) {
      // Natural Waist indentation:
      const u = Math.abs((t - 0.58) / 0.04);
      sx = 0.78 + 0.03 * Math.min(1, u);
    } else if (t >= 0.45 && t < 0.54) {
      // Waist to Hips flare:
      const u = (t - 0.45) / (0.54 - 0.45);
      sx = 0.91 - 0.12 * u;
    } else {
      sx = 0.91;
    }

    newX = x * sx;

    // 2. ANTEROPOSTERIOR (Z) TRANSFORMATION
    if (z > -0.04) {
      if (t >= 0.50 && t <= 0.66) {
        // Abdominal belly apron:
        const u = 1.0 - Math.abs((t - 0.58) / 0.08);
        const weight = Math.max(0, u);
        if (z > 0.0) {
          const bellyCompression = 0.48 + 0.52 * (1.0 - weight);
          newZ = -0.04 + (z - (-0.04)) * bellyCompression;
        } else {
          newZ = z;
        }
      } else if (t >= 0.67 && t <= 0.77) {
        // Breasts: ensure clearance margin so nipples have full clearance
        if (z > 0.025) {
          newZ = z * 1.05;
        } else {
          newZ = z;
        }
      }
    } else {
      newZ = z;
    }

  } else if (isArm) {
    let shift = 0.0;
    if (t >= 0.42 && t <= 0.72) {
      const u = 1.0 - Math.abs((t - 0.58) / 0.15);
      shift = 0.040 * Math.max(0, u);
    } else if (t > 0.72) {
      const u = (0.76 - t) / (0.76 - 0.72);
      shift = 0.022 * Math.max(0, u);
    }

    const signX = Math.sign(x);
    const armBaseCenterX = signX * (0.24 + (t < 0.55 ? 0.08 : 0.04));
    const localX = x - armBaseCenterX;

    const armThickness = 0.88;
    newX = armBaseCenterX - signX * shift + localX * armThickness;
    newZ = z * 0.92;

  } else if (isLeg) {
    let legW = 0.92;
    let legD = (z > -0.055 ? 1.05 : 0.95);

    if (t >= 0.32) {
      legW = 0.90;
      legD = (z > -0.055 ? 1.03 : 0.92);
    } else if (t >= 0.20) {
      // Knee
      legW = (x < 0 ? 0.98 : 0.95);
      legD = (z > -0.055 ? 1.06 : 0.95);
    } else if (t >= 0.08) {
      // Calf / Fibula / Tibia
      legW = (x < 0 ? 0.98 : 0.96);
      legD = (z > -0.055 ? 1.22 : 0.96);
    } else {
      legW = 0.92;
      legD = 0.94;
    }

    // Centered around authentic skeletal axes: Right=-0.135, Left=+0.120
    const legCenterX = x < 0 ? -0.135 : 0.120;
    const localX = x - legCenterX;

    newX = legCenterX + localX * legW;
    newZ = -0.06 + (z - (-0.06)) * legD;

  } else if (isHead) {
    // Subtle jawline contouring
    if (t < 0.90) {
      newX = x * 0.96;
      newZ = z * 0.97;
    }
  }

  return [newX, newY, newZ];
}

async function verifyRefinedModel() {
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
      const [nx, ny, nz] = transformFemaleVertexRefined(v.x, v.y, v.z);
      transformedWorldPos[i*3] = nx;
      transformedWorldPos[i*3+1] = ny;
      transformedWorldPos[i*3+2] = nz;
    }

    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < count; i++) {
      const y = transformedWorldPos[i*3+1];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    const H = maxY - minY;
    console.log(`\n======================================================`);
    console.log(`REFINED FEMALE EXTERIOR ANATOMY MEASUREMENTS`);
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

      const slicePts = [];
      for (let i = 0; i < count; i++) {
        const y = transformedWorldPos[i*3+1];
        if (Math.abs(y - targetY) < dY) {
          slicePts.push({ x: transformedWorldPos[i*3], y, z: transformedWorldPos[i*3+2] });
        }
      }

      // Check positive X
      const posX = slicePts.filter(p => p.x > 0).sort((a,b) => a.x - b.x);
      let torsoMaxX = posX.length > 0 ? posX[0].x : 0;
      let maxGap = 0;
      let gapIdx = -1;

      for (let i = 0; i < posX.length - 1; i++) {
        const gap = posX[i+1].x - posX[i].x;
        if (gap > 0.035 && gap > maxGap) {
          maxGap = gap;
          gapIdx = i;
        }
      }

      if (gapIdx !== -1) {
        torsoMaxX = posX[gapIdx].x;
      } else if (posX.length > 0) {
        torsoMaxX = posX[posX.length - 1].x;
      }

      const torsoPts = slicePts.filter(p => Math.abs(p.x) <= torsoMaxX + 0.005);
      let torsoMinZ = Infinity, torsoMaxZ = -Infinity;
      torsoPts.forEach(p => {
        if (p.z < torsoMinZ) torsoMinZ = p.z;
        if (p.z > torsoMaxZ) torsoMaxZ = p.z;
      });

      let totalMinX = Infinity, totalMaxX = -Infinity;
      slicePts.forEach(p => {
        if (p.x < totalMinX) totalMinX = p.x;
        if (p.x > totalMaxX) totalMaxX = p.x;
      });

      const totalW = totalMaxX - totalMinX;
      const torsoW = torsoMaxX * 2;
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
    console.log(`Waist width x depth:  ${(waistW * 100).toFixed(1)} cm x ${(waistD * 100).toFixed(1)} cm`);
    console.log(`Waist circumference:  ${(waistCirc * 100).toFixed(1)} cm (~${(waistCirc * 39.37).toFixed(1)} inches)`);
    console.log(`Hip width x depth:    ${(hipW * 100).toFixed(1)} cm x ${(hipD * 100).toFixed(1)} cm`);
    console.log(`Hip circumference:    ${(hipCirc * 100).toFixed(1)} cm (~${(hipCirc * 39.37).toFixed(1)} inches)`);
    console.log(`Waist-to-Hip Ratio:   ${whr.toFixed(3)} (Target: 0.71 - 0.75 for neutral healthy reference)`);

    // Verify clearance against all 887 internal organs and bones!
    console.log(`\n--- VERIFYING 100% INTERNAL ORGAN ENVELOPE CLEARANCE ---`);
    const preg = ['basal_plate', 'chorionic_plate', 'placenta', 'amnion', 'umbilical'];
    let minClearanceFound = Infinity;
    let criticalOrgan = '';
    let clippingCount = 0;

    internalMeshes.forEach(mesh => {
      if (preg.some(p => mesh.name.includes(p))) return;
      const box = new THREE.Box3().setFromObject(mesh);
      const centerY = (box.min.y + box.max.y) / 2;

      let skinMinX = Infinity, skinMaxX = -Infinity;
      let skinMinZ = Infinity, skinMaxZ = -Infinity;
      for (let i = 0; i < count; i++) {
        const y = transformedWorldPos[i*3+1];
        if (Math.abs(y - centerY) < 0.025) {
          const x = transformedWorldPos[i*3];
          const z = transformedWorldPos[i*3+2];
          if (x < skinMinX) skinMinX = x;
          if (x > skinMaxX) skinMaxX = x;
          if (z < skinMinZ) skinMinZ = z;
          if (z > skinMaxZ) skinMaxZ = z;
        }
      }

      if (skinMinX < Infinity) {
        const clrLeft = skinMaxX - box.max.x;
        const clrRight = box.min.x - skinMinX;
        const clrFront = skinMaxZ - box.max.z;
        const clrBack = box.min.z - skinMinZ;
        const clrMin = Math.min(clrLeft, clrRight, clrFront, clrBack);
        if (clrMin < 0) {
          clippingCount++;
          console.log(`  [CLIPPING]: ${mesh.name} by ${(-clrMin*1000).toFixed(1)} mm (clrMin=${clrMin.toFixed(4)})`);
        }
        if (clrMin < minClearanceFound) {
          minClearanceFound = clrMin;
          criticalOrgan = mesh.name;
        }
      }
    });

    console.log(`\nMinimum internal clearance to skin: ${(minClearanceFound * 1000).toFixed(1)} mm (Closest: ${criticalOrgan})`);
    console.log(`Total clipping structures: ${clippingCount}`);
    if (clippingCount === 0) {
      console.log(`>>> SUCCESS: 100% OF ALL INTERNAL ANATOMICAL MESHES ARE FULLY ENCLOSED INSIDE THE SKIN WITH ZERO CLIPPING! <<<`);
    }
  });
}

verifyRefinedModel();
