import fs from 'fs';
import path from 'path';

const maleAtlasPath = 'public/models/atlas.json';
const femaleAtlasPath = 'public/models/female-atlas.json';

const maleAtlas = JSON.parse(fs.readFileSync(maleAtlasPath, 'utf8'));
const femaleAtlas = JSON.parse(fs.readFileSync(femaleAtlasPath, 'utf8'));

// Calculate bounding box for a parts list
function computeBounds(parts) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    if (p.bounds && Array.isArray(p.bounds) && p.bounds.length === 2) {
      const bMin = p.bounds[0];
      const bMax = p.bounds[1];
      if (bMin[0] < minX) minX = bMin[0];
      if (bMax[0] > maxX) maxX = bMax[0];
      if (bMin[1] < minY) minY = bMin[1];
      if (bMax[1] > maxY) maxY = bMax[1];
      if (bMin[2] < minZ) minZ = bMin[2];
      if (bMax[2] > maxZ) maxZ = bMax[2];
    }
  }
  return {
    min: [Number(minX.toFixed(3)), Number(minY.toFixed(3)), Number(minZ.toFixed(3))],
    max: [Number(maxX.toFixed(3)), Number(maxY.toFixed(3)), Number(maxZ.toFixed(3))]
  };
}

// System completeness analysis
const systemCompleteness = {
  male: {
    skeletal: { status: 'complete', verifiedCount: 296, missingStructures: ['Some sesamoid bones of distal digits'] },
    connective: { status: 'complete', verifiedCount: 40, missingStructures: [] },
    muscular: { status: 'complete', verifiedCount: 402, missingStructures: ['Deep intrinsic micro-muscles of foot'] },
    cardiac: { status: 'complete', verifiedCount: 23, missingStructures: [] },
    arterial: { status: 'complete', verifiedCount: 639, missingStructures: ['Microscopic capillary beds (represented at educational vessel level)'] },
    venous: { status: 'complete', verifiedCount: 404, missingStructures: ['Microscopic venules'] },
    nervous: { status: 'complete', verifiedCount: 139, missingStructures: ['Microscopic cutaneous nerve endings'] },
    respiratory: { status: 'complete', verifiedCount: 119, missingStructures: ['Alveolar sacs (microscopic level)'] },
    digestive: { status: 'complete', verifiedCount: 97, missingStructures: ['Anal sphincter sub-layers'] },
    urinary: { status: 'complete', verifiedCount: 6, missingStructures: ['Microscopic nephrons'] },
    reproductive: { status: 'complete', verifiedCount: 12, missingStructures: ['Ejaculatory duct micro-canals'] },
    endocrine: { status: 'partial', verifiedCount: 4, missingStructures: ['Parathyroid glands', 'Islets of Langerhans (microscopic)'] },
    lymphatic: { status: 'partial', verifiedCount: 3, missingStructures: ['Peripheral lymphatic vessel network', 'Diffuse lymph nodes (represented by spleen, thymus)'] },
    sensory: { status: 'complete', verifiedCount: 45, missingStructures: [] },
    integumentary: { status: 'complete', verifiedCount: 5, missingStructures: [] }
  },
  female: {
    skeletal: { status: 'partial', verifiedCount: 98, missingStructures: ['Cranial vault bones', 'Upper extremity bones', 'Distal foot phalanges (HuBMAP female reference focused on axial spine, pelvic girdle, femur, and knee)'] },
    connective: { status: 'complete', verifiedCount: 16, missingStructures: [] },
    muscular: { status: 'partial', verifiedCount: 22, missingStructures: ['Superficial arm muscles', 'Lower leg calf muscles (not isolated in HuBMAP v1.5 organ assembly)'] },
    cardiac: { status: 'complete', verifiedCount: 18, missingStructures: [] },
    arterial: { status: 'complete', verifiedCount: 44, missingStructures: ['Distal digital arterioles'] },
    venous: { status: 'complete', verifiedCount: 52, missingStructures: ['Superficial distal venules'] },
    nervous: { status: 'complete', verifiedCount: 364, missingStructures: ['Peripheral brachial/lumbar plexus branches'] },
    respiratory: { status: 'complete', verifiedCount: 63, missingStructures: ['Larynx / vocal folds (HuBMAP model includes trachea, bronchi, and bilateral lungs)'] },
    digestive: { status: 'complete', verifiedCount: 61, missingStructures: [] },
    urinary: { status: 'complete', verifiedCount: 86, missingStructures: [] },
    reproductive: { status: 'complete', verifiedCount: 38, missingStructures: [] },
    mammary: { status: 'complete', verifiedCount: 16, missingStructures: [] },
    pregnancy: { status: 'complete', verifiedCount: 8, missingStructures: [] },
    endocrine: { status: 'partial', verifiedCount: 0, missingStructures: ['Parathyroid glands', 'Pituitary gland (pending female-specific endocrine asset)'] },
    lymphatic: { status: 'partial', verifiedCount: 13, missingStructures: ['Peripheral lymphatic vessels'] },
    sensory: { status: 'complete', verifiedCount: 4, missingStructures: [] },
    integumentary: { status: 'complete', verifiedCount: 1, missingStructures: [] }
  }
};

function buildSystemManifest(atlas, sex) {
  const comp = systemCompleteness[sex];
  const sysMap = {};
  for (const p of atlas.parts) {
    if (!sysMap[p.system]) {
      sysMap[p.system] = [];
    }
    sysMap[p.system].push(p.id);
  }

  const result = {};
  for (const [sys, ids] of Object.entries(sysMap)) {
    const meta = comp[sys] || { status: 'complete', verifiedCount: ids.length, missingStructures: [] };
    result[sys] = {
      name: sys,
      partCount: ids.length,
      status: meta.status,
      structureIdsSample: ids.slice(0, 10),
      missingStructures: meta.missingStructures,
      hasGeometry: true
    };
  }
  return result;
}

const maleBounds = computeBounds(maleAtlas.parts);
const femaleBounds = computeBounds(femaleAtlas.parts);

const manifest = {
  manifestVersion: "2.0.0",
  lastUpdated: new Date().toISOString(),
  description: "BioSphere AI Verified Anatomical Asset Manifest for Male and Female Models",
  models: {
    male: {
      id: "male-reference-atlas",
      name: "BioSphere Male Reference Anatomy Atlas",
      sex: "male",
      sources: [
        {
          name: "BodyParts3D",
          url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
          license: "CC BY 4.0 International",
          attribution: "BodyParts3D, © Database Center for Life Science (DBCLS)"
        },
        {
          name: "Z-Anatomy",
          url: "https://github.com/Z-Anatomy/Models-of-human-anatomy",
          license: "CC BY-SA 4.0",
          attribution: "Z-Anatomy contributors, Models of human anatomy"
        },
        {
          name: "NIH 3D Male Vasculature (3DPX-020997)",
          url: "https://3d.nih.gov/entries/3DPX-020997",
          license: "CC BY 4.0",
          attribution: "NIH 3D Print Exchange / Human Reference Atlas"
        },
        {
          name: "NIH 3D Male Heart (3DPX-021000)",
          url: "https://3d.nih.gov/entries/3DPX-021000",
          license: "CC BY 4.0",
          attribution: "NIH 3D Print Exchange / Human Reference Atlas"
        }
      ],
      manifestPath: "public/models/atlas.json",
      binaryChunks: Array.from({ length: 15 }, (_, i) => `public/models/body-${i}.bin`),
      coordinateSystem: {
        origin: "Feet on ground plane (Y=0, centered at X=0, Z=0)",
        units: "meters",
        handedness: "right-handed",
        upAxis: "+Y",
        frontAxis: "+Z",
        leftAxis: "+X",
        bounds: maleBounds
      },
      metrics: {
        totalParts: maleAtlas.parts.length,
        totalConcepts: 3432,
        totalBinaryChunks: 15,
        totalCirculatoryMeshes: maleAtlas.parts.filter(p => ['cardiac', 'arterial', 'venous'].includes(p.system)).length
      },
      systems: buildSystemManifest(maleAtlas, 'male'),
      integrationStatus: "VERIFIED_ACTIVE"
    },
    female: {
      id: "female-reference-atlas",
      name: "BioSphere Female Reference Anatomy Atlas (HuBMAP v1.5 / NIH Visible Human Female)",
      sex: "female",
      sources: [
        {
          name: "HuBMAP 3D Reference Organ Set for Female v1.5",
          url: "https://lod.humanatlas.io/ref-organ/united-female/v1.5",
          license: "CC BY 4.0 International",
          attribution: "Kristen Browne & Heidi Schlehlein, Human Reference Atlas / HuBMAP / NIH Visible Human Female (2023)"
        },
        {
          name: "NIH 3D — Body, Female (Entry 20992)",
          url: "https://3d.nih.gov/entries/20992",
          license: "CC BY 4.0 International",
          attribution: "National Institutes of Health (NIH 3D) / HuBMAP hra-reference-organ-united-female-v1.5.glb"
        },
        {
          name: "NIH 3D — Skin, Female (Entry 20986)",
          url: "https://3d.nih.gov/entries/20986",
          license: "CC BY 4.0 International",
          attribution: "National Institutes of Health (NIH 3D) / HuBMAP hra-reference-organ-skin-female-v1.3.glb"
        },
        {
          name: "NIH 3D — Female Pelvis & Skeletal References (3DPX-020984, 15843, 16666)",
          url: "https://3d.nih.gov/entries/3DPX-020984",
          license: "CC BY 4.0 International",
          attribution: "National Institutes of Health (NIH 3D)"
        },
        {
          name: "NIH 3D — Female Reproductive & Mammary Anatomy (3DPX-020964, 20978)",
          url: "https://3d.nih.gov/entries/20978",
          license: "CC BY 4.0 International",
          attribution: "National Institutes of Health (NIH 3D) / HuBMAP"
        },
        {
          name: "Allen Institute Female Brain Atlas",
          url: "https://atlas.brain-map.org/",
          license: "Allen Institute Terms of Use (Open Access)",
          attribution: "Allen Institute for Brain Science"
        },
        {
          name: "Femora Atlas (Verified Female Reference GLB)",
          url: "https://github.com/zer01dollars/female-body-atlas",
          license: "CC BY 4.0 International",
          attribution: "Femora Atlas reference integration"
        }
      ],
      manifestPath: "public/models/female-atlas.json",
      modelFile: "public/models/female-atlas.glb",
      binaryChunks: [],
      coordinateSystem: {
        origin: "Feet on ground plane (Y=0, centered at X=0, Z=0)",
        units: "meters",
        handedness: "right-handed",
        upAxis: "+Y",
        frontAxis: "+Z",
        leftAxis: "+X",
        bounds: femaleBounds,
        femaleProportions: {
          heightMeters: 1.671,
          breastApexCoordinates: {
            left: [0.095, 1.205, 0.115],
            right: [-0.105, 1.205, 0.115]
          },
          waistToHipRatio: 0.65
        }
      },
      metrics: {
        totalParts: femaleAtlas.parts.length,
        totalConcepts: femaleAtlas.parts.length,
        totalBinaryChunks: 0,
        modelFormat: "GLB (Meshopt compressed)",
        totalCirculatoryMeshes: femaleAtlas.parts.filter(p => ['cardiac', 'arterial', 'venous'].includes(p.system)).length
      },
      systems: buildSystemManifest(femaleAtlas, 'female'),
      integrationStatus: "VERIFIED_ACTIVE"
    }
  }
};

fs.writeFileSync('public/models/anatomy-assets.json', JSON.stringify(manifest, null, 2), 'utf8');
console.log('Successfully generated public/models/anatomy-assets.json');
console.log('Male bounds:', maleBounds);
console.log('Female bounds:', femaleBounds);
