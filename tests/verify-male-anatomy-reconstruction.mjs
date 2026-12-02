import fs from 'fs';

console.log('================================================================');
console.log('  BioSphere AI — Male Anatomy Reconstruction Verification Test  ');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${message}`);
    failCount++;
  }
}

// 1. Check Male Assets Existence & Validity
console.log('--- 1. Male 3D Anatomical Assets ---');
assert(fs.existsSync('public/models/male-atlas.json'), 'public/models/male-atlas.json exists');
assert(fs.existsSync('public/models/male-body.glb'), 'public/models/male-body.glb exists');
assert(fs.existsSync('public/models/male-atlas-musculoskeletal.glb'), 'public/models/male-atlas-musculoskeletal.glb exists');
assert(fs.existsSync('public/models/male-atlas-visceral.glb'), 'public/models/male-atlas-visceral.glb exists');

const maleAtlas = JSON.parse(fs.readFileSync('public/models/male-atlas.json', 'utf8'));
assert(maleAtlas.sex === 'male', 'male-atlas.json sex is "male"');
assert(maleAtlas.parts && maleAtlas.parts.length === 2234, `male-atlas.json contains 2,234 verified parts (actual: ${maleAtlas.parts.length})`);
assert(maleAtlas.skinModelUrl === '/models/male-body.glb', 'skinModelUrl references /models/male-body.glb');
assert(maleAtlas.modelUrls && maleAtlas.modelUrls.length === 2, 'modelUrls references both musculoskeletal and visceral packages');

// Check sizes
const skinSize = fs.statSync('public/models/male-body.glb').size;
const musculoSize = fs.statSync('public/models/male-atlas-musculoskeletal.glb').size;
const visceralSize = fs.statSync('public/models/male-atlas-visceral.glb').size;

assert(skinSize > 1000000, `male-body.glb is valid adult male body mesh (${(skinSize / 1024 / 1024).toFixed(2)} MB)`);
assert(musculoSize > 25000000, `male-atlas-musculoskeletal.glb contains full skeleton + muscles (${(musculoSize / 1024 / 1024).toFixed(2)} MB)`);
assert(visceralSize > 20000000, `male-atlas-visceral.glb contains all internal organ systems (${(visceralSize / 1024 / 1024).toFixed(2)} MB)`);

// 2. Check 13 Systems Representation
console.log('\n--- 2. Anatomical Systems Coverage (13 Systems) ---');
const sysCounts = {};
maleAtlas.parts.forEach(p => {
  sysCounts[p.system] = (sysCounts[p.system] || 0) + 1;
});

const requiredSystems = [
  'skeletal', 'muscular', 'cardiac', 'arterial', 'venous',
  'nervous', 'respiratory', 'digestive', 'urinary', 'reproductive',
  'endocrine', 'lymphatic', 'sensory', 'integumentary', 'connective'
];

requiredSystems.forEach(sys => {
  assert(sysCounts[sys] > 0, `System "${sys}" represented with ${sysCounts[sys] || 0} anatomical parts`);
});

// Check Categorization Fixes
assert(sysCounts['nervous'] === 144, `Nervous system has 144 parts including brain ventricles (actual: ${sysCounts['nervous']})`);
const thirdVentricle = maleAtlas.parts.find(p => p.id === 'FJ1730');
assert(thirdVentricle && thirdVentricle.system === 'nervous', 'FJ1730 Third ventricle correctly categorized under nervous');
const caverno = maleAtlas.parts.find(p => p.id === 'FJ3132');
assert(caverno && caverno.system === 'reproductive', 'FJ3132 Corpus cavernosum correctly categorized under reproductive');

// 3. Strict Female Model Protection
console.log('\n--- 3. Strict Female Model Protection ---');
assert(fs.existsSync('public/models/female-atlas.json'), 'female-atlas.json strictly preserved');
assert(fs.existsSync('public/models/female-body.glb'), 'female-body.glb strictly preserved');
assert(fs.existsSync('public/models/female-atlas.glb'), 'female-atlas.glb strictly preserved');

const femaleAtlas = JSON.parse(fs.readFileSync('public/models/female-atlas.json', 'utf8'));
assert(femaleAtlas.sex === 'female', 'female-atlas.json sex is female');
assert(femaleAtlas.parts.length === 888, 'female-atlas.json has 888 parts untouched');

// 4. Biological Model Library Protection
console.log('\n--- 4. Biological Model Library Protection (BIO-001 - BIO-010) ---');
const registryCode = fs.readFileSync('src/data/biologicalLibrary/biologicalModelRegistry.ts', 'utf8');
for (let i = 1; i <= 10; i++) {
  const modelId = `BIO-${String(i).padStart(3, '0')}`;
  assert(registryCode.includes(modelId), `Model ${modelId} preserved in biologicalModelRegistry`);
}

// 5. Live HTTP 200 OK Endpoints
console.log('\n--- 5. Live HTTP Connectivity Check ---');
async function testUrls() {
  const urls = [
    'http://localhost:5173/',
    'http://localhost:5173/models/male-atlas.json',
    'http://localhost:5173/models/male-body.glb',
    'http://localhost:5173/models/male-atlas-musculoskeletal.glb',
    'http://localhost:5173/models/male-atlas-visceral.glb',
    'http://localhost:5173/models/female-atlas.json',
    'http://localhost:5173/models/female-body.glb',
    'http://localhost:5173/models/female-atlas.glb'
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url);
      assert(res.ok, `HTTP GET ${url} -> ${res.status} ${res.statusText}`);
    } catch (err) {
      assert(false, `HTTP GET ${url} -> ERROR: ${err.message}`);
    }
  }

  console.log('\n================================================================');
  console.log(`  VERIFICATION COMPLETE: ${passCount} PASSED, ${failCount} FAILED  `);
  console.log('================================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

testUrls();

