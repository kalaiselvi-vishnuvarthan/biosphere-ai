import fs from 'fs';
import * as THREE from 'three';

console.log('=== Building Verified Complete Female Anatomy Atlas JSON ===');

// 1. Load slorksmo-female-raw.json
const sAtlas = JSON.parse(fs.readFileSync('./public/models/slorksmo-female-raw.json', 'utf8'));
console.log('Loaded slorksmo female parts:', sAtlas.parts.length);

// 2. Load atlas.json (for upper body muscles)
const bAtlas = JSON.parse(fs.readFileSync('./public/models/atlas.json', 'utf8'));
console.log('Loaded body atlas parts:', bAtlas.parts.length);

// 3. Define Chunks: 0..14 from female-*.bin, 15..29 from body-*.bin
const chunks = [];
for (let i = 0; i < 15; i++) {
  const fStat = fs.statSync(`./public/models/female-${i}.bin`);
  chunks.push({
    url: `/models/female-${i}.bin`,
    bytes: fStat.size
  });
}
for (let i = 0; i < 15; i++) {
  const bStat = fs.statSync(`./public/models/body-${i}.bin`);
  chunks.push({
    url: `/models/body-${i}.bin`,
    bytes: bStat.size
  });
}
console.log('Total chunks defined:', chunks.length);

// 4. Normalize slorksmo female parts
const femaleParts = [];

// Track mammary keywords
const mammaryRegex = /nipple|areola|mammary|lactiferous|fat \(left\)|fat \(right\)/i;

sAtlas.parts.forEach(p => {
  const pCopy = { ...p };
  const nameLower = p.name.toLowerCase();

  // Normalize systems:
  if (p.system === 'borrowed') {
    pCopy.system = 'skeletal';
  } else if (p.system === 'donor-muscle') {
    pCopy.system = 'muscular';
  } else if (p.system === 'brain') {
    pCopy.system = 'nervous';
  } else if (p.system === 'pregnancy') {
    pCopy.system = 'reproductive';
  } else if (p.system === 'integumentary') {
    if (mammaryRegex.test(nameLower)) {
      pCopy.system = 'mammary';
    } else if (nameLower === 'skin') {
      pCopy.id = 'female_skin';
      pCopy.system = 'integumentary';
    }
  }

  femaleParts.push(pCopy);
});

console.log('Processed slorksmo parts. Current count:', femaleParts.length);

// 5. Select upper body muscles from bAtlas to complete the muscular system
// Exclude all lower extremity and duplicate leg/foot muscles (since slorksmo VHF has the true female ones)
const lowerMuscleRegex = /femur|femoris|tibia|fibula|gluteus|adductor|vastus|gracilis|sartorius|plantaris|popliteus|semitendinosus|semimembranosus|gastrocnemius|soleus|peroneus|hallucis|gemellus|obturator|piriformis|iliacus|psoas|pectineus|patell|tensor fasciae|foot|plantar|digitorum.*(foot|longus|brevis)|interosseous of.*foot|lumbrical of.*foot/i;

const existingNames = new Set(femaleParts.map(p => p.name.toLowerCase()));

let addedUpperMuscles = 0;
bAtlas.parts.forEach(p => {
  if (p.system !== 'muscular') return;
  const nameLower = p.name.toLowerCase();

  // Skip lower extremity muscles
  if (lowerMuscleRegex.test(nameLower)) return;

  // Skip if already in female atlas
  if (existingNames.has(nameLower)) return;

  const mPart = {
    id: 'MUSC_' + p.id,
    name: p.name,
    conceptId: p.conceptId || ('FMA:' + p.id),
    system: 'muscular',
    chunk: p.chunk + 15, // offset chunk to body-*.bin
    positions: p.positions,
    normals: p.normals,
    indices: p.indices,
    vertexCount: p.vertexCount,
    indexCount: p.indexCount,
    bounds: p.bounds
  };

  femaleParts.push(mPart);
  existingNames.add(nameLower);
  addedUpperMuscles++;
});

console.log(`Added ${addedUpperMuscles} upper body muscles (neck, chest, back, abdomen, arms, forearms, hands).`);
console.log('Total verified female anatomical parts:', femaleParts.length);

// 6. Systems breakdown
const sysCount = {};
femaleParts.forEach(p => {
  sysCount[p.system] = (sysCount[p.system] || 0) + 1;
});
console.log('Systems breakdown:', sysCount);

// 7. Write public/models/female-atlas.json
const verifiedAtlas = {
  sex: 'female',
  name: 'BioSphere Female Reference Anatomy Atlas',
  version: '2.0.0',
  license: 'CC BY 4.0 / HuBMAP VHF & BodyParts3D',
  source: 'https://lod.humanatlas.io/ref-organ/united-female/v1.10',
  skinModelUrl: '/models/female-body.glb',
  chunks: chunks,
  parts: femaleParts
};

fs.writeFileSync('./public/models/female-atlas.json', JSON.stringify(verifiedAtlas, null, 2));
console.log('Successfully written public/models/female-atlas.json (', (fs.statSync('./public/models/female-atlas.json').size / 1024 / 1024).toFixed(2), 'MB )');
