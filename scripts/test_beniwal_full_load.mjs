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

async function testBinaryLoad() {
  const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
  console.log(`Testing binary load of Beniwal Female Atlas (${atlas.parts.length} parts across ${atlas.chunks.length} chunks)...`);

  const chunkBuffers = [];
  for (let i = 0; i < atlas.chunks.length; i++) {
    const fPath = `public/models/female-${i}.bin`;
    const buf = fs.readFileSync(fPath).buffer;
    chunkBuffers.push(buf);
  }

  let totalVerts = 0;
  let geometriesCreated = 0;

  atlas.parts.forEach((p, i) => {
    const buffer = chunkBuffers[p.chunk];
    if (!buffer) return;

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(getFloat32Array(buffer, p.positions, p.vertexCount * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(getInt16Array(buffer, p.normals, p.vertexCount * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(getUint32Array(buffer, p.indices, p.indexCount), 1));
    g.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(p.vertexCount).fill(i), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();

    totalVerts += p.vertexCount;
    geometriesCreated++;
  });

  console.log(`SUCCESS! Created ${geometriesCreated} geometries with ${totalVerts} vertices.`);
}

testBinaryLoad();
