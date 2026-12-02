import fs from 'fs';

async function prepareAtlas() {
  console.log('Preparing complete female-atlas.json from Beniwal complete atlas...');
  const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));

  const mammaryKeywords = [
    'mammary', 'breast', 'nipple', 'areola', 'lactiferous'
  ];

  let mammaryCount = 0;
  atlas.parts.forEach(p => {
    const isMammary = mammaryKeywords.some(k => p.name.toLowerCase().includes(k) || p.id.toLowerCase().includes(k));
    if (isMammary) {
      p.system = 'mammary';
      mammaryCount++;
    }
  });

  console.log(`Categorized ${mammaryCount} mammary structures under dedicated 'mammary' system.`);

  // Verify all 22 binary chunks exist
  let missingChunks = 0;
  atlas.chunks.forEach((c, i) => {
    const p = 'public' + c.url;
    if (!fs.existsSync(p)) {
      console.error('Missing chunk:', p);
      missingChunks++;
    }
  });

  if (missingChunks > 0) {
    throw new Error(`Cannot proceed: ${missingChunks} missing binary chunks.`);
  }

  // System counts
  const sys = {};
  atlas.parts.forEach(p => { sys[p.system] = (sys[p.system]||0) + 1; });
  console.log('Complete systems inventory:', sys);

  fs.writeFileSync('public/models/female-atlas.json', JSON.stringify(atlas));
  console.log(`Saved public/models/female-atlas.json with ${atlas.parts.length} parts across ${atlas.chunks.length} chunks!`);
}

prepareAtlas();
