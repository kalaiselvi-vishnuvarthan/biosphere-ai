import fs from 'fs';

function getFloat32Array(buffer, byteOffset, length) {
  return byteOffset % 4 === 0
    ? new Float32Array(buffer, byteOffset, length)
    : new Float32Array(buffer.slice(byteOffset, byteOffset + length * 4));
}

async function measureBeniwalTorso() {
  const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
  const skinPart = atlas.parts.find(p => p.id === 'BP3D_FJ2810' || p.system === 'integumentary');
  const buf = fs.readFileSync(`public/models/female-${skinPart.chunk}.bin`).buffer;
  const pos = getFloat32Array(buf, skinPart.positions, skinPart.vertexCount * 3);

  console.log('=== BENIWAL FEMALE SKIN TORSO CROSS-SECTIONS ===\n');

  for (let y = 0.60; y <= 1.40; y += 0.08) {
    const slicePts = [];
    for (let i = 0; i < skinPart.vertexCount; i++) {
      const py = pos[i*3 + 1];
      if (Math.abs(py - y) < 0.02) {
        slicePts.push({ x: pos[i*3], y: py, z: pos[i*3 + 2] });
      }
    }

    // Sort posX
    const posX = slicePts.filter(p => p.x > 0).sort((a,b) => a.x - b.x);
    let torsoMaxX = 0;
    let maxGap = 0;
    let gapIdx = -1;

    for (let i = 0; i < posX.length - 1; i++) {
      const gap = posX[i+1].x - posX[i].x;
      if (gap > 0.025 && gap > maxGap) {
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
    let minZ = Infinity, maxZ = -Infinity;
    torsoPts.forEach(p => {
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    });

    console.log(`Y=${y.toFixed(2)}m: Torso Width=${(torsoMaxX * 2).toFixed(3)}m, Torso Depth=${(maxZ - minZ).toFixed(3)}m (X: [${(-torsoMaxX).toFixed(3)}..${torsoMaxX.toFixed(3)}], Z: [${minZ.toFixed(3)}..${maxZ.toFixed(3)}])` +
      (gapIdx !== -1 ? ` | Arm Gap=${maxGap.toFixed(3)}m` : ' | Joined')
    );
  }
}

measureBeniwalTorso();
