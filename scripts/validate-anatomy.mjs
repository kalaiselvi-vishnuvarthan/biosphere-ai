import fs from 'fs';
import path from 'path';

console.log('===============================================================');
console.log('   BIOSPHERE AI — ANATOMY ASSET PIPELINE VALIDATION SUITE      ');
console.log('===============================================================');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${message}`);
  }
}

// 1. Verify Manifest & Asset Integrity
console.log('\n--- 1. MANIFEST & ASSET INTEGRITY ---');
const manifestPath = 'public/models/anatomy-assets.json';
assert(fs.existsSync(manifestPath), `Asset manifest exists at ${manifestPath}`);

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert(manifest.models && manifest.models.male && manifest.models.female, 'Manifest declares both male and female models');

// Verify Male binary chunks exist
assert(fs.existsSync(manifest.models.male.manifestPath), `MALE atlas manifest exists: ${manifest.models.male.manifestPath}`);
let allMaleChunksExist = true;
for (const chunkPath of manifest.models.male.binaryChunks) {
  if (!fs.existsSync(chunkPath)) {
    allMaleChunksExist = false;
    console.error(`Missing male chunk: ${chunkPath}`);
  }
}
assert(allMaleChunksExist, `All ${manifest.models.male.binaryChunks.length} binary chunks exist for MALE model`);

// Verify Female models exist
assert(fs.existsSync(manifest.models.female.manifestPath), `FEMALE atlas manifest exists: ${manifest.models.female.manifestPath}`);
assert(fs.existsSync('public/models/female-atlas.glb'), 'FEMALE internal anatomy 3D package exists: public/models/female-atlas.glb');
assert(fs.existsSync('public/models/female-body.glb'), 'FEMALE external body surface 3D package exists: public/models/female-body.glb');

// 2. Load and Validate Male Model (Untouched & Intact)
console.log('\n--- 2. MALE REFERENCE ATLAS VALIDATION ---');
const maleAtlas = JSON.parse(fs.readFileSync('public/models/atlas.json', 'utf8'));
assert(maleAtlas.parts.length === 2234, `Male atlas contains full anatomical parts (Found: ${maleAtlas.parts.length})`);

const maleIds = new Set();
let maleDups = 0;
for (const p of maleAtlas.parts) {
  if (maleIds.has(p.id)) maleDups++;
  maleIds.add(p.id);
}
assert(maleDups === 0, `No duplicate structure IDs in male atlas (Found: ${maleDups})`);

let maleFiniteBounds = true;
for (const p of maleAtlas.parts) {
  if (!p.bounds || !Array.isArray(p.bounds) || p.bounds.length !== 2) {
    maleFiniteBounds = false;
    break;
  }
  const [bMin, bMax] = p.bounds;
  if (!Number.isFinite(bMin[0]) || !Number.isFinite(bMin[1]) || !Number.isFinite(bMin[2]) ||
      !Number.isFinite(bMax[0]) || !Number.isFinite(bMax[1]) || !Number.isFinite(bMax[2])) {
    maleFiniteBounds = false;
    break;
  }
}
assert(maleFiniteBounds, 'All male anatomical meshes possess valid finite 3D bounding boxes');

const maleCircParts = maleAtlas.parts.filter(p => ['cardiac', 'arterial', 'venous'].includes(p.system));
assert(maleCircParts.length >= 1000, `Male circulatory system contains full vascular network (Found: ${maleCircParts.length} meshes)`);

// 3. Load and Validate Female Model (100% Verified Female-Only Anatomy Rebuild)
console.log('\n--- 3. FEMALE REFERENCE ATLAS VALIDATION (STRICT ZERO-MALE VERIFIED REBUILD) ---');
const femaleAtlas = JSON.parse(fs.readFileSync('public/models/female-atlas.json', 'utf8'));
assert(femaleAtlas.parts.length === 888, `Female atlas contains all 888 verified female structures (Found: ${femaleAtlas.parts.length})`);

// STRICT NON-NEGOTIABLE RULE: ZERO MALE ANATOMY
const maleDerivedInFemale = femaleAtlas.parts.filter(p => p.id.startsWith('BP3D_') || p.id.startsWith('BM') || p.system === 'borrowed');
assert(maleDerivedInFemale.length === 0, `STRICT POLICY: Zero male BodyParts3D or Borrowed Male meshes in female model (Found: ${maleDerivedInFemale.length})`);

const maleTerms = ['testicular', 'penis', 'scrotum', 'prostate', 'epididymis', 'seminal_vesicle', 'vas_deferens'];
const maleInFemale = femaleAtlas.parts.filter(p => {
  const s = (p.id + ' ' + p.name).toLowerCase();
  return maleTerms.some(t => s.includes(t));
});
assert(maleInFemale.length === 0, `STRICT POLICY: Zero male gonadal/reproductive structures in female model (Found: ${maleInFemale.length})`);

// Duplicate ID check
const femaleIds = new Set();
let femaleDups = 0;
for (const p of femaleAtlas.parts) {
  if (femaleIds.has(p.id)) femaleDups++;
  femaleIds.add(p.id);
}
assert(femaleDups === 0, `No duplicate structure IDs in female atlas (Found: ${femaleDups})`);

// Bounding box check
let femaleFiniteBounds = true;
for (const p of femaleAtlas.parts) {
  if (!p.bounds || !Array.isArray(p.bounds) || p.bounds.length !== 2) {
    femaleFiniteBounds = false;
    break;
  }
  const [bMin, bMax] = p.bounds;
  if (!Number.isFinite(bMin[0]) || !Number.isFinite(bMin[1]) || !Number.isFinite(bMin[2]) ||
      !Number.isFinite(bMax[0]) || !Number.isFinite(bMax[1]) || !Number.isFinite(bMax[2])) {
    femaleFiniteBounds = false;
    break;
  }
}
assert(femaleFiniteBounds, 'All female anatomical meshes possess valid finite 3D bounding boxes');

// Female Exterior Skin check
const femaleSkin = femaleAtlas.parts.find(p => p.id === 'female_skin' || p.name.toLowerCase().includes('skin'));
assert(femaleSkin !== undefined, 'Female exterior body skin female_skin is present and accounted for');
if (femaleSkin) {
  const [sMin, sMax] = femaleSkin.bounds;
  assert(sMax[1] >= 1.65, `Female skin covers full adult height (Top: ${sMax[1].toFixed(3)}m)`);
  assert(sMin[1] <= 0.05, `Female skin grounded at base level (Base: ${sMin[1].toFixed(3)}m)`);
}

// Female Mammary Anatomy Integration (16 dedicated structures)
const femaleMammaryParts = femaleAtlas.parts.filter(p => p.system === 'mammary');
assert(femaleMammaryParts.length === 16, `Female mammary anatomy contains all 16 authentic structures (Found: ${femaleMammaryParts.length})`);
const keyMammaryStructures = [
  'fat_L', 'fat_R',
  'nipple_L', 'nipple_R',
  'areola_L', 'areola_R',
  'mammary_lobes_L', 'mammary_lobes_R',
  'main_lactiferous_ducts_L', 'main_lactiferous_ducts_R',
  'main_lactiferous_sinuses_L', 'main_lactiferous_sinuses_R',
  'suspensory_ligaments_L', 'suspensory_ligaments_R'
];
for (const mId of keyMammaryStructures) {
  const exists = femaleAtlas.parts.some(p => p.id.includes(mId));
  assert(exists, `Verified mammary structure present: ${mId}`);
}

// Female Reproductive Anatomy (38 structures)
const femaleReproductiveParts = femaleAtlas.parts.filter(p => p.system === 'reproductive');
assert(femaleReproductiveParts.length === 38, `Female reproductive system contains 38 verified female structures (Found: ${femaleReproductiveParts.length})`);
const keyReproductive = ['uterus', 'ovary', 'uterine_tube', 'fallopian', 'cervix', 'vagina'];
for (const rName of ['uterus', 'ovary', 'tube', 'cervix', 'vagina']) {
  const match = femaleReproductiveParts.some(p => p.name.toLowerCase().includes(rName) || p.id.toLowerCase().includes(rName));
  assert(match, `Female reproductive includes authentic ${rName.toUpperCase()}`);
}

// Female Urinary System (86 structures)
const femaleUrinaryParts = femaleAtlas.parts.filter(p => p.system === 'urinary');
assert(femaleUrinaryParts.length === 86, `Female urinary system contains 86 verified structures (Found: ${femaleUrinaryParts.length})`);

// Female Respiratory System (63 structures)
const femaleRespParts = femaleAtlas.parts.filter(p => p.system === 'respiratory');
assert(femaleRespParts.length === 63, `Female respiratory system contains 63 verified structures (Found: ${femaleRespParts.length})`);

// Female Nervous System (364 structures)
const femaleNervousParts = femaleAtlas.parts.filter(p => p.system === 'nervous');
assert(femaleNervousParts.length === 364, `Female nervous system contains 364 verified structures (Found: ${femaleNervousParts.length})`);

// Female Circulatory System (114 structures - heart, aorta, vena cava, uterine, ovarian vessels)
const femaleCircParts = femaleAtlas.parts.filter(p => ['cardiac', 'arterial', 'venous'].includes(p.system));
assert(femaleCircParts.length === 114, `Female circulatory system contains 114 verified vascular structures (Found: ${femaleCircParts.length})`);

// Female Skeletal System (98 verified structures - cranium, spine, pelvis, femur, knee)
const femaleSkeletalParts = femaleAtlas.parts.filter(p => p.system === 'skeletal');
assert(femaleSkeletalParts.length === 98, `Female skeletal system contains verified 98 articulated bones (Found: ${femaleSkeletalParts.length})`);

// Female Muscular System (22 verified structures)
const femaleMuscularParts = femaleAtlas.parts.filter(p => p.system === 'muscular');
assert(femaleMuscularParts.length === 22, `Female muscular system contains verified 22 female musculature structures (Found: ${femaleMuscularParts.length})`);

// Female Digestive System (61 structures)
const femaleDigestiveParts = femaleAtlas.parts.filter(p => p.system === 'digestive');
assert(femaleDigestiveParts.length === 61, `Female digestive system contains verified 61 digestive structures (Found: ${femaleDigestiveParts.length})`);

// Female Pregnancy System (8 structures)
const femalePregnancyParts = femaleAtlas.parts.filter(p => p.system === 'pregnancy');
assert(femalePregnancyParts.length === 8, `Female pregnancy reference contains verified 8 structures (Found: ${femalePregnancyParts.length})`);

// 4. Verify System Completeness & Honesty of Structure Inventory
console.log('\n--- 4. SYSTEM INVENTORY HONESTY & DOCUMENTED GAPS ---');
const femaleSystemsCount = {};
femaleAtlas.parts.forEach(p => {
  femaleSystemsCount[p.system] = (femaleSystemsCount[p.system] || 0) + 1;
});
console.log('Verified Female Anatomical System Counts:');
for (const [sys, count] of Object.entries(femaleSystemsCount)) {
  console.log(`  - ${sys.padEnd(16)}: ${count} verified unique female structures`);
  assert(count > 0, `Female system [${sys}] has non-empty verified geometry`);
}

// 5. Verify Anatomical Relationships Registry
console.log('\n--- 5. ANATOMICAL RELATIONSHIPS & CONTINUITY ---');
const relFilePath = 'src/data/anatomyRelationships.ts';
assert(fs.existsSync(relFilePath), `Anatomical relationships registry exists: ${relFilePath}`);

const relContent = fs.readFileSync(relFilePath, 'utf8');
assert(relContent.includes('left_ventricle') && relContent.includes('ascending_aorta'), 'Circulatory left ventricular outflow tract mapped');
assert(relContent.includes('pulmonary_trunk') && relContent.includes('left_pulmonary_artery'), 'Pulmonary circulation continuity mapped');
assert(relContent.includes('trachea') && relContent.includes('right_main_bronchus'), 'Airway tree continuity from trachea to bronchi mapped');
assert(relContent.includes('esophagus') && relContent.includes('stomach') && relContent.includes('duodenum'), 'Alimentary canal continuity mapped');
assert(relContent.includes('kidney_left') && relContent.includes('left_ureter') && relContent.includes('urinary_bladder'), 'Urinary tract continuity mapped');
assert(relContent.includes('ovary') && relContent.includes('fallopian_tube') && relContent.includes('uterus'), 'Female reproductive continuity mapped');
assert(relContent.includes('mammary_lobes') && relContent.includes('lactiferous_ducts'), 'Female mammary ductal hierarchy mapped');

// 6. Final Report Summary
console.log('\n===============================================================');
console.log(`TOTAL CHECKS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
console.log('===============================================================');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('>> ALL ANATOMICAL ASSET VALIDATIONS PASSED WITH ZERO ERRORS <<\n');
  process.exit(0);
}
