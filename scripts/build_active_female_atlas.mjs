import fs from 'fs';

console.log('=== Building Production public/models/female-atlas.json from Reference A (HiMahendraBeniwal/female-atlas) ===');

const beniwalRaw = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));

// Chunks: all 22 chunks from female-0.bin to female-21.bin
const chunks = [];
for (let i = 0; i < 22; i++) {
  const filePath = `public/models/female-${i}.bin`;
  const stat = fs.statSync(filePath);
  chunks.push({
    url: `/models/female-${i}.bin`,
    bytes: stat.size
  });
}

console.log(`Verified ${chunks.length} local binary chunks in public/models/.`);

// Preserved outer skin part
const skinPart = {
  id: 'female_skin',
  name: 'Skin (Adult Female Reference Body)',
  conceptId: 'FMA:7163',
  system: 'integumentary',
  chunk: 0,
  positions: 0,
  normals: 0,
  indices: 0,
  vertexCount: 2591,
  indexCount: 5178,
  bounds: [
    [-0.3308, 0.0000, -0.1184],
    [0.3308, 1.6528, 0.1184]
  ]
};

const activeParts = [skinPart];

const mammaryRegex = /mammary|nipple|areola|lactiferous|fat_l|fat_r|suspensory_ligament.*breast/i;

let excludedMaleCount = 0;
beniwalRaw.parts.forEach(p => {
  // Exclude duplicate/old skin part
  if (p.id === 'BP3D_FJ2810' || p.name.toLowerCase() === 'skin') return;

  // Exclude male-derived structures
  if (/testicular/i.test(p.name)) {
    excludedMaleCount++;
    return;
  }

  const pCopy = { ...p };

  // System normalization
  if (mammaryRegex.test(p.name) || mammaryRegex.test(p.id)) {
    pCopy.system = 'mammary';
  }

  activeParts.push(pCopy);
});

console.log(`Excluded ${excludedMaleCount} male vessels.`);
console.log(`Total assembled female anatomical parts: ${activeParts.length}`);

// Systems breakdown
const sysCount = {};
activeParts.forEach(p => {
  sysCount[p.system] = (sysCount[p.system] || 0) + 1;
});
console.log('Systems breakdown:', sysCount);

const femaleAtlas = {
  sex: 'female',
  name: 'BioSphere Female Reference Anatomy Atlas',
  version: '2.0.0',
  license: 'CC BY-SA 4.0 (HiMahendraBeniwal/female-atlas & HuBMAP VHF)',
  source: 'https://github.com/HiMahendraBeniwal/female-atlas',
  skinModelUrl: '/models/female-body.glb',
  chunks: chunks,
  parts: activeParts
};

fs.writeFileSync('public/models/female-atlas.json', JSON.stringify(femaleAtlas, null, 2));
console.log('Saved public/models/female-atlas.json (', (fs.statSync('public/models/female-atlas.json').size / 1024 / 1024).toFixed(2), 'MB )');
