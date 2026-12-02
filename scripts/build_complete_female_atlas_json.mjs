import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

function dequantize(attr) {
  if (attr.array instanceof Float32Array && !attr.normalized) return attr;
  const count = attr.count;
  const floats = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    floats[i * 3] = attr.getX(i);
    floats[i * 3 + 1] = attr.getY(i);
    floats[i * 3 + 2] = attr.getZ(i);
  }
  return new THREE.BufferAttribute(floats, 3);
}

const specialOverrides = {
  VH_F_fat_L: { system: 'mammary', name: 'Left Breast Adipose Mound', description: 'Subcutaneous and interlobar adipose tissue of the left breast providing structural contour and cushioning for glandular lobes.' },
  VH_F_fat_R: { system: 'mammary', name: 'Right Breast Adipose Mound', description: 'Subcutaneous and interlobar adipose tissue of the right breast providing structural contour and cushioning for glandular lobes.' },
  VH_F_areolar_tubercles_L: { system: 'mammary', name: 'Left Areolar Tubercles (Montgomery Glands)', description: 'Sebaceous glands located on the left areola that secrete a protective lipid fluid lubricating the nipple during lactation.' },
  VH_F_areolar_tubercles_R: { system: 'mammary', name: 'Right Areolar Tubercles (Montgomery Glands)', description: 'Sebaceous glands located on the right areola that secrete a protective lipid fluid lubricating the nipple during lactation.' },
  VH_F_nipple_L: { system: 'mammary', name: 'Left Nipple (Papilla Mammaria)', description: 'Elevated cylindrical structure on the left breast containing smooth muscle fibers and 15–20 lactiferous duct orifices.' },
  VH_F_nipple_R: { system: 'mammary', name: 'Right Nipple (Papilla Mammaria)', description: 'Elevated cylindrical structure on the right breast containing smooth muscle fibers and 15–20 lactiferous duct orifices.' },
  VH_F_areola_L: { system: 'mammary', name: 'Left Areola', description: 'Circular pigmented skin zone surrounding the left nipple containing smooth muscle fibers that contract upon tactile or thermal stimulation.' },
  VH_F_areola_R: { system: 'mammary', name: 'Right Areola', description: 'Circular pigmented skin zone surrounding the right nipple containing smooth muscle fibers that contract upon tactile or thermal stimulation.' },
  VH_F_mammary_lobes_L: { system: 'mammary', name: 'Left Mammary Gland Lobes', description: 'Authentic female glandular parenchyma consisting of tubuloalveolar units organized into 15–20 distinct lobes separated by connective tissue septa.' },
  VH_F_mammary_lobes_R: { system: 'mammary', name: 'Right Mammary Gland Lobes', description: 'Authentic female glandular parenchyma consisting of tubuloalveolar units organized into 15–20 distinct lobes separated by connective tissue septa.' },
  VH_F_main_lactiferous_ducts_L: { system: 'mammary', name: 'Left Main Lactiferous Ducts', description: 'Excretory ducts carrying milk from individual mammary lobes forward towards the nipple ampullae.' },
  VH_F_main_lactiferous_ducts_R: { system: 'mammary', name: 'Right Main Lactiferous Ducts', description: 'Excretory ducts carrying milk from individual mammary lobes forward towards the nipple ampullae.' },
  VH_F_main_lactiferous_sinuses_L: { system: 'mammary', name: 'Left Lactiferous Sinuses (Ampullae)', description: 'Dilated ductal reservoirs situated beneath the areola where milk accumulates prior to nipple release.' },
  VH_F_main_lactiferous_sinuses_R: { system: 'mammary', name: 'Right Lactiferous Sinuses (Ampullae)', description: 'Dilated ductal reservoirs situated beneath the areola where milk accumulates prior to nipple release.' },
  VH_F_suspensory_ligaments_L: { system: 'mammary', name: 'Left Suspensory Ligaments of Cooper', description: 'Fibrous connective bands extending from the pectoral fascia to the dermis, supporting breast architectural elevation.' },
  VH_F_suspensory_ligaments_R: { system: 'mammary', name: 'Right Suspensory Ligaments of Cooper', description: 'Fibrous connective bands extending from the pectoral fascia to the dermis, supporting breast architectural elevation.' },

  VH_F_retina_R_1: { system: 'sensory', name: 'Right Retina', conceptId: 'FMA58301', description: 'Sensory neuroepithelial layer of the right eye containing photoreceptor cells (rods and cones) for phototransduction.' },
  VH_F_ciliary_body_R_1: { system: 'sensory', name: 'Right Ciliary Body', conceptId: 'FMA58300', description: 'Vascular and muscular ring producing aqueous humor and controlling lens accommodation via zonular fibers.' },
  VH_F_retina_L_1: { system: 'sensory', name: 'Left Retina', conceptId: 'FMA58301', description: 'Sensory neuroepithelial layer of the left eye containing photoreceptors and retinal ganglion cells.' },
  VH_F_ciliary_body_L_1: { system: 'sensory', name: 'Left Ciliary Body', conceptId: 'FMA58300', description: 'Vascular and muscular ring producing aqueous humor and controlling lens accommodation via zonular fibers.' },
  VH_F_rectus_femoris_L_1: { system: 'muscular', name: 'Left Rectus Femoris Muscle', conceptId: 'FMA22428', description: 'Anterior thigh muscle originating from the anterior inferior iliac spine and extending the knee while flexing the hip.' },
  VH_F_rectus_femoris_R_1: { system: 'muscular', name: 'Right Rectus Femoris Muscle', conceptId: 'FMA22428', description: 'Anterior thigh muscle originating from the anterior inferior iliac spine and extending the knee while flexing the hip.' },
  VH_F_vagina_1: { system: 'reproductive', name: 'Vagina', conceptId: 'FMA19949', description: 'Fibromuscular copulatory and birth canal extending from the vestibule to the uterine cervix.' },
  VH_F_broad_ligament_1: { system: 'reproductive', name: 'Broad Ligament of Uterus', conceptId: 'FMA16450', description: 'Double-layer fold of peritoneum (mesometrium, mesosalpinx, mesovarium) suspending the uterus and uterine tubes in the female pelvis.' },
  VH_F_cervix_1: { system: 'reproductive', name: 'Uterine Cervix', conceptId: 'FMA17740', description: 'Inferior cylindrical portion of the uterus protruding into the vagina, featuring the internal and external os.' },
  VH_F_duodenum_superior_1: { system: 'digestive', name: 'Superior Part of Duodenum', conceptId: 'FMA14936', description: 'First segment of the small intestine receiving acidic chyme from the stomach pylorus.' },
  VH_F_ileum_1: { system: 'digestive', name: 'Ileum', conceptId: 'FMA14941', description: 'Final segment of the small intestine terminating at the ileocecal valve; major site for vitamin B12 and bile salt reabsorption.' },
  VH_F_left_inferomedial_segment_1: { system: 'digestive', name: 'Left Inferomedial Segment of Liver (Segment III)', conceptId: 'FMA14497', description: 'Functional hepatic segment III in Couinaud classification located in the left liver lobe.' },
  VH_F_fundus_of_urinary_bladder_base_1: { system: 'urinary', name: 'Base and Fundus of Urinary Bladder', conceptId: 'FMA15900', description: 'Posterior-inferior triangular base of the bladder adjacent to the anterior vaginal wall and uterine cervix.' },
  VH_F_trachea_1: { system: 'respiratory', name: 'Trachea', conceptId: 'FMA7394', description: 'Cartilaginous windpipe conveying respiratory air from the larynx into the primary bronchi.' },
  VH_F_right_main_bronchus_1: { system: 'respiratory', name: 'Right Main Bronchus', conceptId: 'FMA7405', description: 'Wider, shorter, and more vertical primary bronchus entering the right lung hilum.' },
  VH_F_left_main_bronchus_1: { system: 'respiratory', name: 'Left Main Bronchus', conceptId: 'FMA7406', description: 'Primary airway entering the left lung hilum inferior to the aortic arch.' },
  VH_F_articular_cartilage_of_knee_R_1: { system: 'skeletal', name: 'Right Knee Articular Cartilage', conceptId: 'FMA35176', description: 'Smooth hyaline cartilage covering the femoral and tibial articulating surfaces of the right knee joint.' },
  VH_F_intercondylar_fossa_R_1: { system: 'skeletal', name: 'Right Intercondylar Fossa of Femur', conceptId: 'FMA32853', description: 'Deep notch between the medial and lateral condyles of the right femur transmitting the cruciate ligaments.' },
  VH_F_femur_R_1: { system: 'skeletal', name: 'Right Femur (Diaphysis & Shaft)', conceptId: 'FMA32837', description: 'Primary weight-bearing bone of the right thigh transmitting body weight from the pelvic girdle to the tibia.' },
  VH_F_intercondylar_fossa_L_1: { system: 'skeletal', name: 'Left Intercondylar Fossa of Femur', conceptId: 'FMA32853', description: 'Deep notch between the medial and lateral condyles of the left femur transmitting the cruciate ligaments.' },
  VH_F_articular_cartilage_of_knee_L_1: { system: 'skeletal', name: 'Left Knee Articular Cartilage', conceptId: 'FMA35176', description: 'Smooth hyaline cartilage covering the femoral and tibial articulating surfaces of the left knee joint.' },
  VH_F_femur_L_1: { system: 'skeletal', name: 'Left Femur (Diaphysis & Shaft)', conceptId: 'FMA32837', description: 'Primary weight-bearing bone of the left thigh transmitting body weight from the pelvic girdle to the tibia.' }
};

const pregnancyKeywords = ['placenta', 'umbilical', 'amnion', 'chorionic', 'basal_plate'];

export function transformInternalFemaleVertex(x, y, z, name) {
  const isMammary = name.includes('fat_') || name.includes('nipple') || name.includes('areola') || 
                    name.includes('mammary') || name.includes('lactiferous') || name.includes('suspensory_ligaments');

  if (isMammary) {
    const signX = x >= 0 ? 1 : -1;
    const rawCenterX = signX * (signX > 0 ? 0.103 : 0.115);
    const targetCenterX = signX * 0.062;
    const nx = targetCenterX + (x - rawCenterX) * 0.70;
    const ny = y + 0.843;
    const nz = z + 0.025;
    return [nx, ny, nz];
  }

  const isBrain = name.startsWith('Allen_') || name.includes('cerebr') || name.includes('ventricle') || name.includes('thalamus');
  if (isBrain) {
    const brainCenterY = 0.76;
    const targetCenterY = 1.54;
    const scaleY = 0.88;
    const scaleXZ = 0.90;
    const nx = x * scaleXZ;
    const ny = targetCenterY + (y - brainCenterY) * scaleY;
    const nz = z * scaleXZ + 0.040;
    return [nx, ny, nz];
  }

  const Y_OFF = 0.843;
  const centerZ = -0.055;
  const sz = 0.86;
  const zOff = 0.042;
  const sx = 0.98;

  const nx = x * sx;
  const ny = y + Y_OFF;
  const nz = (z - centerZ) * sz + centerZ + zOff;
  return [nx, ny, nz];
}

async function buildFemaleAtlas() {
  console.log('Building complete female-atlas.json...');
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  // 1. Load MESH_CATALOG
  const catalogContent = fs.readFileSync('./src/data/femaleMeshCatalog.ts', 'utf8');
  const catalog = JSON.parse(catalogContent.match(/export const MESH_CATALOG: AnatomyPart\[\] = (\[[\s\S]*?\]);?\s*$/)[1]);
  const catMap = new Map();
  catalog.forEach(item => catMap.set(item.id, item));

  // 2. Load skin from female-body.glb
  const skinBuf = fs.readFileSync('./public/models/female-body.glb');
  const skinGltf = await new Promise(res => loader.parse(skinBuf.buffer.slice(skinBuf.byteOffset, skinBuf.byteOffset + skinBuf.byteLength), '', res));
  let skinMesh;
  skinGltf.scene.traverse(o => { if (o.isMesh) skinMesh = o; });

  const skinGeo = skinMesh.geometry;
  const skinBox = new THREE.Box3().setFromObject(skinMesh);

  const parts = [];

  // Add Part 0: female_skin
  parts.push({
    id: 'female_skin',
    name: 'Female External Body & Skin',
    conceptId: 'FMA7163',
    system: 'integumentary',
    vertexCount: skinGeo.attributes.position.count,
    indexCount: skinGeo.index ? skinGeo.index.count : skinGeo.attributes.position.count,
    bounds: [
      [Number(skinBox.min.x.toFixed(5)), Number(skinBox.min.y.toFixed(5)), Number(skinBox.min.z.toFixed(5))],
      [Number(skinBox.max.x.toFixed(5)), Number(skinBox.max.y.toFixed(5)), Number(skinBox.max.z.toFixed(5))]
    ],
    description: 'Complete adult female external body surface preserving original aesthetic contours, slender biacromial breadth, natural breast projection, tapered waist, feminine hip flare, and graceful limbs.'
  });

  // 3. Load female-atlas.glb for 887 internal anatomical meshes
  const femaleBuf = fs.readFileSync('./public/models/female-atlas.glb');
  const fGltf = await new Promise(res => loader.parse(femaleBuf.buffer.slice(femaleBuf.byteOffset, femaleBuf.byteOffset + femaleBuf.byteLength), '', res));
  fGltf.scene.updateMatrixWorld(true);

  const internalMeshes = [];
  fGltf.scene.traverse(o => {
    if (o.isMesh && o.name !== 'VH_F_skin') {
      internalMeshes.push(o);
    }
  });

  console.log(`Processing ${internalMeshes.length} internal female meshes...`);

  internalMeshes.forEach((mesh, index) => {
    const id = mesh.name;
    const cat = catMap.get(id) || catMap.get(id.replace(/_1$/, ''));
    const override = specialOverrides[id];

    // Determine system
    let system = 'unmapped';
    if (override && override.system) {
      system = override.system;
    } else if (pregnancyKeywords.some(k => id.toLowerCase().includes(k))) {
      system = 'pregnancy';
    } else if (id.includes('fat_') || id.includes('nipple') || id.includes('areola') || id.includes('mammary') || id.includes('lactiferous') || id.includes('suspensory_ligaments')) {
      system = 'mammary';
    } else if (cat) {
      if (cat.system === 'circulatory') {
        const lower = id.toLowerCase();
        if (lower.includes('arter') || lower.includes('aorta')) system = 'arterial';
        else if (lower.includes('vein') || lower.includes('cava') || lower.includes('venous')) system = 'venous';
        else system = 'cardiac';
      } else {
        system = cat.system;
      }
    }

    // Determine clean name
    let name = id.replace(/^VH_F_/, '').replace(/^Allen_/, '').replace(/_/g, ' ');
    if (override && override.name) {
      name = override.name;
    } else if (cat && cat.name) {
      name = cat.name;
    }
    // Capitalize first letter of words
    name = name.replace(/\b\w/g, l => l.toUpperCase());

    // Determine conceptId
    let conceptId = override?.conceptId || cat?.fmaId || `HuBMAP:${id}`;

    // Determine description
    let description = override?.description || cat?.description || `Authentic female anatomical structure from the Human Reference Atlas (HuBMAP v1.5 / NIH 3D Visible Human Female 3DPX-020992). System: ${system}.`;

    // Compute bounding box after world matrix + fit transform
    const srcGeo = mesh.geometry;
    const posAttr = dequantize(srcGeo.attributes.position);
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    const v = new THREE.Vector3();
    const m = mesh.matrixWorld;

    for (let i = 0; i < posAttr.count; i++) {
      v.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(m);
      const [nx, ny, nz] = transformInternalFemaleVertex(v.x, v.y, v.z, id);
      if (nx < minX) minX = nx;
      if (nx > maxX) maxX = nx;
      if (ny < minY) minY = ny;
      if (ny > maxY) maxY = ny;
      if (nz < minZ) minZ = nz;
      if (nz > maxZ) maxZ = nz;
    }

    const vertexCount = posAttr.count;
    const indexCount = srcGeo.index ? srcGeo.index.count : vertexCount;

    parts.push({
      id,
      name,
      conceptId,
      system,
      vertexCount,
      indexCount,
      bounds: [
        [Number(minX.toFixed(5)), Number(minY.toFixed(5)), Number(minZ.toFixed(5))],
        [Number(maxX.toFixed(5)), Number(maxY.toFixed(5)), Number(maxZ.toFixed(5))]
      ],
      description
    });
  });

  const sysCounts = {};
  parts.forEach(p => { sysCounts[p.system] = (sysCounts[p.system] || 0) + 1; });
  console.log('Complete systems inventory for female atlas:', sysCounts);

  const femaleAtlas = {
    sex: 'female',
    name: 'Adult Female Complete Anatomical Atlas (HuBMAP Reference & Preserved Skin)',
    version: '2.0.0',
    license: 'CC BY 4.0 (HuBMAP Consortium / NIH 3D Visible Human Female & EbiosDesigner Skin)',
    source: 'https://doi.org/10.48539/HBM352.BTSQ.586 (Human Reference Atlas v1.5 / NIH 3DPX-020992)',
    modelUrl: '/models/female-atlas.glb',
    skinModelUrl: '/models/female-body.glb',
    yOffset: 0.0,
    parts
  };

  fs.writeFileSync('./public/models/female-atlas.json', JSON.stringify(femaleAtlas, null, 2));
  console.log(`Saved public/models/female-atlas.json with ${parts.length} parts!`);
}

buildFemaleAtlas();
