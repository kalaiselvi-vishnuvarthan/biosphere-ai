import fs from 'fs';
import * as THREE from 'three';

function getFloat32Array(buffer, byteOffset, length) {
  return byteOffset % 4 === 0
    ? new Float32Array(buffer, byteOffset, length)
    : new Float32Array(buffer.slice(byteOffset, byteOffset + length * 4));
}

function getInt16Array(buffer, byteOffset, length) {
  return byteOffset % 2 === 0
    ? new Int16Array(buffer, byteOffset, length)
    : new Int16Array(buffer.slice(byteOffset, byteOffset + length * 2));
}

function getUint32Array(buffer, byteOffset, length) {
  return byteOffset % 4 === 0
    ? new Uint32Array(buffer, byteOffset, length)
    : new Uint32Array(buffer.slice(byteOffset, byteOffset + length * 4));
}

async function inspectBeniwal() {
  const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
  console.log('Beniwal chunks count:', atlas.chunks.length);
  console.log('Beniwal parts count:', atlas.parts.length);

  // Load chunk buffers
  const chunkBuffers = [];
  for (let i = 0; i < atlas.chunks.length; i++) {
    const fPath = `public/models/female-${i}.bin`;
    if (!fs.existsSync(fPath)) {
      console.error(`Missing chunk ${fPath}`);
      return;
    }
    chunkBuffers.push(fs.readFileSync(fPath).buffer);
  }
  console.log(`Loaded all ${chunkBuffers.length} binary chunks.`);

  // Find skin part
  const skinPart = atlas.parts.find(p => p.id === 'BP3D_FJ2810' || p.system === 'integumentary');
  console.log('Skin part:', skinPart);

  const buf = chunkBuffers[skinPart.chunk];
  const pos = getFloat32Array(buf, skinPart.positions, skinPart.vertexCount * 3);
  console.log('Skin vertex count:', skinPart.vertexCount);

  // Measure skin dimensions at height slices
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < skinPart.vertexCount; i++) {
    const y = pos[i*3 + 1];
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const H = maxY - minY;
  console.log(`Skin Height: ${H.toFixed(3)}m, MinY=${minY.toFixed(3)}, MaxY=${maxY.toFixed(3)}`);

  const slices = [
    { name: 'Head', relY: 0.93 },
    { name: 'Neck', relY: 0.83 },
    { name: 'Shoulders', relY: 0.79 },
    { name: 'Bust', relY: 0.72 },
    { name: 'Underbust', relY: 0.65 },
    { name: 'Natural Waist', relY: 0.58 },
    { name: 'Iliac crest', relY: 0.52 },
    { name: 'Greater Trochanters (Hips)', relY: 0.46 },
    { name: 'Thighs', relY: 0.35 },
    { name: 'Knees', relY: 0.25 },
    { name: 'Calves', relY: 0.15 },
    { name: 'Ankles', relY: 0.05 }
  ];

  for (const slice of slices) {
    const targetY = minY + slice.relY * H;
    const dy = 0.015 * H;

    let minX = Infinity, maxX = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    let count = 0;

    for (let i = 0; i < skinPart.vertexCount; i++) {
      const y = pos[i*3 + 1];
      if (Math.abs(y - targetY) < dy) {
        const x = pos[i*3];
        const z = pos[i*3 + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
        count++;
      }
    }
    console.log(`${slice.name.padEnd(25)} (Y=${targetY.toFixed(3)}): Width=${(maxX - minX).toFixed(3)}m, Depth=${(maxZ - minZ).toFixed(3)}m (X: [${minX.toFixed(3)}..${maxX.toFixed(3)}], Z: [${minZ.toFixed(3)}..${maxZ.toFixed(3)}])`);
  }

  // Check skeleton and muscles presence
  const skelMeshes = atlas.parts.filter(p => p.system === 'skeletal');
  const skullBones = skelMeshes.filter(p => p.name.toLowerCase().includes('cranium') || p.name.toLowerCase().includes('bone') || p.name.toLowerCase().includes('mandible') || p.name.toLowerCase().includes('maxilla'));
  const armBones = skelMeshes.filter(p => p.name.toLowerCase().includes('humerus') || p.name.toLowerCase().includes('radius') || p.name.toLowerCase().includes('ulna') || p.name.toLowerCase().includes('scapula') || p.name.toLowerCase().includes('clavicle'));
  const ribBones = skelMeshes.filter(p => p.name.toLowerCase().includes('rib') || p.name.toLowerCase().includes('costal') || p.name.toLowerCase().includes('sternum'));

  console.log('\n--- SKELETAL SYSTEM BREAKDOWN ---');
  console.log(`Total bones: ${skelMeshes.length}`);
  console.log(`Skull/Head bones: ${skullBones.length}`);
  console.log(`Arm/Shoulder bones: ${armBones.length}`);
  console.log(`Ribs/Thorax bones: ${ribBones.length}`);

  const muscMeshes = atlas.parts.filter(p => p.system === 'muscular');
  const armMuscles = muscMeshes.filter(p => p.name.toLowerCase().includes('biceps') || p.name.toLowerCase().includes('triceps') || p.name.toLowerCase().includes('deltoid') || p.name.toLowerCase().includes('brachii'));
  const chestMuscles = muscMeshes.filter(p => p.name.toLowerCase().includes('pectoralis'));
  const abdominalMuscles = muscMeshes.filter(p => p.name.toLowerCase().includes('rectus') || p.name.toLowerCase().includes('oblique') || p.name.toLowerCase().includes('abdominis'));

  console.log('\n--- MUSCULAR SYSTEM BREAKDOWN ---');
  console.log(`Total muscles: ${muscMeshes.length}`);
  console.log(`Arm/Shoulder muscles: ${armMuscles.length}`);
  console.log(`Chest muscles: ${chestMuscles.length}`);
  console.log(`Abdominal muscles: ${abdominalMuscles.length}`);
}

inspectBeniwal();
