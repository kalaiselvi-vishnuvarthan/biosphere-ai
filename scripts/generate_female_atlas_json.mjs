import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { transformFemaleVertexRefined } from './verify_refined_female_anatomy.mjs';

function dequantizeAttribute(attr, itemSize) {
  if (attr.array instanceof Float32Array && !attr.normalized) return attr;
  const count = attr.count;
  const floats = new Float32Array(count * itemSize);
  for (let i = 0; i < count; i++) {
    floats[i * itemSize] = attr.getX(i);
    if (itemSize > 1) floats[i * itemSize + 1] = attr.getY(i);
    if (itemSize > 2) floats[i * itemSize + 2] = attr.getZ(i);
    if (itemSize > 3) floats[i * itemSize + 3] = attr.getW(i);
  }
  return new THREE.BufferAttribute(floats, itemSize);
}

async function generateFemaleAtlasJson() {
  console.log('Generating female-atlas.json from female-atlas.glb and MESH_CATALOG...');

  // 1. Load MESH_CATALOG
  const catalogContent = fs.readFileSync('./src/data/femaleMeshCatalog.ts', 'utf8');
  const jsonMatch = catalogContent.match(/export const MESH_CATALOG: AnatomyPart\[\] = (\[[\s\S]*?\]);?\s*$/);
  if (!jsonMatch) throw new Error('Could not parse MESH_CATALOG');
  const catalog = JSON.parse(jsonMatch[1]);
  const catalogMap = new Map();
  catalog.forEach(item => catalogMap.set(item.id, item));
  console.log('Loaded', catalog.length, 'catalog entries.');

  // 2. Load female-atlas.glb
  const buf = fs.readFileSync('./public/models/female-atlas.glb');
  const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  loader.parse(
    arrayBuffer,
    '',
    (gltf) => {
      gltf.scene.updateMatrixWorld(true);

      const meshes = [];
      gltf.scene.traverse((obj) => {
        if (obj.isMesh && obj.geometry) {
          meshes.push(obj);
        }
      });

      console.log('Found', meshes.length, 'meshes in female-atlas.glb');

      // System mapping from catalog system to application SystemId
      const systemMap = {
        integumentary: 'integumentary',
        reproductive: 'reproductive',
        nervous: 'nervous',
        muscular: 'muscular',
        digestive: 'digestive',
        circulatory: 'cardiac', // or arterial / venous
        urinary: 'urinary',
        respiratory: 'respiratory',
        skeletal: 'skeletal',
        lymphatic: 'lymphatic'
      };

      const Y_OFFSET = 0.80; // Align female model upright: feet at Y=0.00, head at Y=1.67, center at Y=0.84

      const parts = [];
      meshes.forEach((mesh, index) => {
        const id = mesh.name || `mesh_${index}`;
        const cat = catalogMap.get(id);

        // Dequantize positions to Float32 before applying world matrix
        const srcGeo = mesh.geometry;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', dequantizeAttribute(srcGeo.attributes.position, 3));
        if (srcGeo.index) {
          g.setIndex(srcGeo.index.clone());
        }
        g.applyMatrix4(mesh.matrixWorld);

        if (id === 'VH_F_skin') {
          const posAttr = g.attributes.position;
          for (let vIdx = 0; vIdx < posAttr.count; vIdx++) {
            const [nx, ny, nz] = transformFemaleVertexRefined(posAttr.getX(vIdx), posAttr.getY(vIdx), posAttr.getZ(vIdx));
            posAttr.setXYZ(vIdx, nx, ny, nz);
          }
          posAttr.needsUpdate = true;
        }

        g.computeBoundingBox();

        const box = g.boundingBox;
        const vertexCount = g.attributes.position.count;
        const indexCount = g.index ? g.index.count : vertexCount;

        const specialOverrides = {
          'VH_F_fat_L': { system: 'mammary', name: 'Left Breast Adipose Mound' },
          'VH_F_fat_R': { system: 'mammary', name: 'Right Breast Adipose Mound' },
          'VH_F_areolar_tubercles_L': { system: 'mammary', name: 'Left Areolar Tubercles (Montgomery Glands)' },
          'VH_F_areolar_tubercles_R': { system: 'mammary', name: 'Right Areolar Tubercles (Montgomery Glands)' },
          'VH_F_nipple_L': { system: 'mammary', name: 'Left Nipple' },
          'VH_F_nipple_R': { system: 'mammary', name: 'Right Nipple' },
          'VH_F_areola_L': { system: 'mammary', name: 'Left Areola' },
          'VH_F_areola_R': { system: 'mammary', name: 'Right Areola' },
          'VH_F_mammary_lobes_L': { system: 'mammary', name: 'Left Mammary Gland Lobes' },
          'VH_F_mammary_lobes_R': { system: 'mammary', name: 'Right Mammary Gland Lobes' },
          'VH_F_main_lactiferous_ducts_L': { system: 'mammary', name: 'Left Main Lactiferous Ducts' },
          'VH_F_main_lactiferous_ducts_R': { system: 'mammary', name: 'Right Main Lactiferous Ducts' },
          'VH_F_main_lactiferous_sinuses_L': { system: 'mammary', name: 'Left Lactiferous Sinuses (Ampullae)' },
          'VH_F_main_lactiferous_sinuses_R': { system: 'mammary', name: 'Right Lactiferous Sinuses (Ampullae)' },
          'VH_F_suspensory_ligaments_L': { system: 'mammary', name: "Left Cooper's Suspensory Ligaments" },
          'VH_F_suspensory_ligaments_R': { system: 'mammary', name: "Right Cooper's Suspensory Ligaments" },

          'VH_F_basal_plate': { system: 'pregnancy', name: 'Placental Basal Plate (Decidua Basalis)' },
          'VH_F_chorionic_plate': { system: 'pregnancy', name: 'Placental Chorionic Plate' },
          'VH_F_placenta_vessels': { system: 'pregnancy', name: 'Placental Vasculature' },
          'VH_F_amnion': { system: 'pregnancy', name: 'Amnion (Amniotic Sac Membrane)' },
          'VH_F_umbilical_cord': { system: 'pregnancy', name: "Umbilical Cord (Wharton's Jelly)" },
          'VH_F_umbilical_artery_1': { system: 'pregnancy', name: 'Umbilical Artery 1' },
          'VH_F_umbilical_artery_2': { system: 'pregnancy', name: 'Umbilical Artery 2' },
          'VH_F_umbilical_vein': { system: 'pregnancy', name: 'Umbilical Vein' },

          'VH_F_retina_R_1': { system: 'sensory', name: 'Right Retina' },
          'VH_F_retina_L_1': { system: 'sensory', name: 'Left Retina' },
          'VH_F_ciliary_body_R_1': { system: 'sensory', name: 'Right Ciliary Body' },
          'VH_F_ciliary_body_L_1': { system: 'sensory', name: 'Left Ciliary Body' },

          'VH_F_rectus_femoris_L_1': { system: 'muscular', name: 'Left Rectus Femoris Muscle' },
          'VH_F_rectus_femoris_R_1': { system: 'muscular', name: 'Right Rectus Femoris Muscle' },

          'VH_F_vagina_1': { system: 'reproductive', name: 'Vagina' },
          'VH_F_broad_ligament_1': { system: 'reproductive', name: 'Broad Ligament of Uterus' },
          'VH_F_cervix_1': { system: 'reproductive', name: 'Cervix Uteri' },

          'VH_F_duodenum_superior_1': { system: 'digestive', name: 'Duodenum (Superior Part)' },
          'VH_F_ileum_1': { system: 'digestive', name: 'Ileum' },
          'VH_F_left_inferomedial_segment_1': { system: 'digestive', name: 'Liver (Left Inferomedial Segment III)' },

          'VH_F_fundus_of_urinary_bladder_base_1': { system: 'urinary', name: 'Fundus of Urinary Bladder' },

          'VH_F_trachea_1': { system: 'respiratory', name: 'Trachea' },
          'VH_F_right_main_bronchus_1': { system: 'respiratory', name: 'Right Main Bronchus' },
          'VH_F_left_main_bronchus_1': { system: 'respiratory', name: 'Left Main Bronchus' },

          'VH_F_articular_cartilage_of_knee_R_1': { system: 'skeletal', name: 'Right Knee Articular Cartilage' },
          'VH_F_articular_cartilage_of_knee_L_1': { system: 'skeletal', name: 'Left Knee Articular Cartilage' },
          'VH_F_intercondylar_fossa_R_1': { system: 'skeletal', name: 'Right Femoral Intercondylar Fossa' },
          'VH_F_intercondylar_fossa_L_1': { system: 'skeletal', name: 'Left Femoral Intercondylar Fossa' },
          'VH_F_femur_R_1': { system: 'skeletal', name: 'Right Femur' },
          'VH_F_femur_L_1': { system: 'skeletal', name: 'Left Femur' }
        };

        // Determine system and clean name
        let sys = 'reproductive';
        let cleanName = '';

        if (specialOverrides[id]) {
          sys = specialOverrides[id].system;
          cleanName = specialOverrides[id].name;
        } else if (cat && cat.system) {
          sys = systemMap[cat.system] || cat.system;
          // Refine circulatory
          if (cat.system === 'circulatory') {
            const low = id.toLowerCase();
            if (low.includes('heart') || low.includes('atrium') || low.includes('ventricle') || low.includes('valve') || low.includes('myocardium')) {
              sys = 'cardiac';
            } else if (low.includes('arter') || low.includes('aorta')) {
              sys = 'arterial';
            } else if (low.includes('vein') || low.includes('cava')) {
              sys = 'venous';
            } else {
              sys = 'cardiac';
            }
          }
          cleanName = cat.name;
        } else {
          cleanName = id.replace(/^VH_F_/, '').replace(/_/g, ' ');
          cleanName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
        }

        parts.push({
          id,
          name: cleanName,
          conceptId: cat && cat.fmaId ? cat.fmaId : id,
          system: sys,
          meshIndex: index,
          vertexCount,
          indexCount,
          description: cat && cat.description ? cat.description : `Anatomical structure of the female body: ${cleanName}`,
          bounds: [
            [
              parseFloat(box.min.x.toFixed(4)),
              parseFloat((box.min.y + Y_OFFSET).toFixed(4)),
              parseFloat(box.min.z.toFixed(4))
            ],
            [
              parseFloat(box.max.x.toFixed(4)),
              parseFloat((box.max.y + Y_OFFSET).toFixed(4)),
              parseFloat(box.max.z.toFixed(4))
            ]
          ]
        });
      });

      console.log('Created', parts.length, 'parts.');

      // System counts
      const counts = {};
      parts.forEach(p => counts[p.system] = (counts[p.system] || 0) + 1);
      console.log('System counts:', counts);

      const atlasData = {
        version: '1.5.0',
        sex: 'female',
        modelFile: '/models/female-atlas.glb',
        source: 'HuBMAP 3D Reference Organ Set for Female v1.5 / NIH Visible Human Female',
        license: 'CC BY 4.0',
        attribution: 'Meshes derived from the HuBMAP 3D Reference Organ Set for Female v1.5 (National Institutes of Health / Visible Human Female, CC BY 4.0). Shipped via Femora Atlas.',
        yOffset: Y_OFFSET,
        parts
      };

      fs.writeFileSync('./public/models/female-atlas.json', JSON.stringify(atlasData, null, 2), 'utf8');
      console.log('Saved ./public/models/female-atlas.json with', parts.length, 'parts!');
    },
    (err) => console.error('Error parsing GLTF:', err)
  );
}

generateFemaleAtlasJson();
