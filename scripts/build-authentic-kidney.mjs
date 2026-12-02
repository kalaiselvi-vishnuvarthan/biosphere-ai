import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

global.self = global;
global.window = global;

global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf;
      if (this.onloadend) this.onloadend();
    });
  }
};

function dequantizeGeometry(geom) {
  const pos = geom.attributes.position;
  if (pos && (pos.normalized || !(pos.array instanceof Float32Array))) {
    const floatArray = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      floatArray[i * 3] = pos.getX(i);
      floatArray[i * 3 + 1] = pos.getY(i);
      floatArray[i * 3 + 2] = pos.getZ(i);
    }
    geom.setAttribute('position', new THREE.Float32BufferAttribute(floatArray, 3));
  }
  const norm = geom.attributes.normal;
  if (norm && (norm.normalized || !(norm.array instanceof Float32Array))) {
    const normArray = new Float32Array(norm.count * 3);
    for (let i = 0; i < norm.count; i++) {
      normArray[i * 3] = norm.getX(i);
      normArray[i * 3 + 1] = norm.getY(i);
      normArray[i * 3 + 2] = norm.getZ(i);
    }
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normArray, 3));
  }
  return geom;
}

function cleanAndClone(mesh) {
  const geom = mesh.geometry.clone();
  dequantizeGeometry(geom);
  geom.applyMatrix4(mesh.matrixWorld);
  if (geom.attributes.color) geom.deleteAttribute('color');
  if (geom.attributes.uv) geom.deleteAttribute('uv');
  if (geom.attributes.uv2) geom.deleteAttribute('uv2');

  // Trim distal ureter to keep authentic proximal UPJ segment
  if (mesh.name === 'VH_F_left_ureter') {
    const pos = geom.attributes.position;
    const index = geom.index;
    if (index) {
      const newPos = [];
      const newNorm = [];
      const newIndices = [];
      const norm = geom.attributes.normal;
      let vertIdx = 0;
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
        if (pos.getY(a) >= 0.16 && pos.getY(b) >= 0.16 && pos.getY(c) >= 0.16) {
          for (const vi of [a, b, c]) {
            newPos.push(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
            if (norm) newNorm.push(norm.getX(vi), norm.getY(vi), norm.getZ(vi));
            newIndices.push(vertIdx++);
          }
        }
      }
      const trimmed = new THREE.BufferGeometry();
      trimmed.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(newPos), 3));
      if (newNorm.length) trimmed.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(newNorm), 3));
      trimmed.setIndex(newIndices);
      return trimmed;
    }
  }

  if (!geom.attributes.normal) geom.computeVertexNormals();
  return geom;
}

async function buildKidney() {
  console.log('Building authentic kidney...');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const buf = fs.readFileSync('public/models/female-atlas.glb');
  const gltf = await new Promise((res, rej) => loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej));
  gltf.scene.updateMatrixWorld(true);

  const map = new Map();
  gltf.scene.traverse(o => {
    if (o.isMesh && o.name.startsWith('VH_F_')) map.set(o.name, o);
  });
  console.log('Total atlas meshes:', map.size);

  function mergeMeshes(names, targetName) {
    const geoms = [];
    for (const n of names) {
      const m = map.get(n);
      if (m) geoms.push(cleanAndClone(m));
      else console.warn('Missing in Atlas:', n);
    }
    if (geoms.length === 0) {
      console.error('No geoms to merge for', targetName);
      return null;
    }
    const merged = BufferGeometryUtils.mergeGeometries(geoms, false);
    console.log(`Merged ${targetName}: ${geoms.length} sub-parts, ${merged.attributes.position.count} vertices`);
    return merged;
  }

  // 1. Renal Capsule
  const capsuleGeom = mergeMeshes(['VH_F_kidney_capsule_L'], 'renal-capsule');

  // 2. Renal Cortex
  const cortexGeom = mergeMeshes(['VH_F_outer_cortex_of_kidney_L'], 'renal-cortex');

  // 3. Renal Columns of Bertin
  const columnsGeom = mergeMeshes(['VH_F_renal_column_L'], 'renal-columns');

  // 4. Renal Medullary Pyramids (11 Pyramids)
  const pyramidNames = [
    'VH_F_renal_pyramid_L_a', 'VH_F_renal_pyramid_L_b', 'VH_F_renal_pyramid_L_c',
    'VH_F_renal_pyramid_L_d', 'VH_F_renal_pyramid_L_e', 'VH_F_renal_pyramid_L_f',
    'VH_F_renal_pyramid_L_g', 'VH_F_renal_pyramid_L_h', 'VH_F_renal_pyramid_L_i',
    'VH_F_renal_pyramid_L_j', 'VH_F_renal_pyramid_L_k'
  ];
  const medullaGeom = mergeMeshes(pyramidNames, 'renal-medulla');

  // 5. Renal Papillae (11 Papillae)
  const papillaNames = [
    'VH_F_renal_papilla_L_a', 'VH_F_renal_papilla_L_b', 'VH_F_renal_papilla_L_c',
    'VH_F_renal_papilla_L_d', 'VH_F_renal_papilla_L_e', 'VH_F_renal_papilla_L_f',
    'VH_F_renal_papilla_L_g', 'VH_F_renal_papilla_L_h', 'VH_F_renal_papilla_L_i',
    'VH_F_renal_papilla_L_j', 'VH_F_renal_papilla_L_k'
  ];
  const papillaeGeom = mergeMeshes(papillaNames, 'renal-papillae');

  // 6. Calyces (10 Minor + 4 Major Calyces)
  const calyxNames = [
    'VH_F_minor_calyx_L_a', 'VH_F_minor_calyx_L_b', 'VH_F_minor_calyx_L_c',
    'VH_F_minor_calyx_L_d', 'VH_F_minor_calyx_L_e', 'VH_F_minor_calyx_L_f',
    'VH_F_minor_calyx_L_g', 'VH_F_minor_calyx_L_h', 'VH_F_minor_calyx_L_i',
    'VH_F_minor_calyx_L_j',
    'VH_F_major_calyx_L_a', 'VH_F_major_calyx_L_b', 'VH_F_major_calyx_L_c',
    'VH_F_major_calyx_L_d'
  ];
  const calycesGeom = mergeMeshes(calyxNames, 'major-calyces');

  // 7. Renal Pelvis & Proximal Ureter
  const pelvisGeom = mergeMeshes([
    'VH_F_renal_pelvis_L',
    'VH_F_left_ureter'
  ], 'renal-pelvis');

  // 8. Renal Artery
  const arteryGeom = mergeMeshes(['VH_F_left_renal_artery'], 'renal-artery');

  // 9. Renal Vein
  const veinGeom = mergeMeshes(['VH_F_left_renal_vein'], 'renal-vein');

  // Calculate kidney body center (using capsule and cortex)
  const kidneyBodyBox = new THREE.Box3();
  cortexGeom.computeBoundingBox();
  kidneyBodyBox.union(cortexGeom.boundingBox);
  capsuleGeom.computeBoundingBox();
  kidneyBodyBox.union(capsuleGeom.boundingBox);

  const center = new THREE.Vector3();
  kidneyBodyBox.getCenter(center);
  const size = new THREE.Vector3();
  kidneyBodyBox.getSize(size);

  console.log('Kidney Body Bounding Box:');
  console.log('  Min:', kidneyBodyBox.min.x.toFixed(3), kidneyBodyBox.min.y.toFixed(3), kidneyBodyBox.min.z.toFixed(3));
  console.log('  Max:', kidneyBodyBox.max.x.toFixed(3), kidneyBodyBox.max.y.toFixed(3), kidneyBodyBox.max.z.toFixed(3));
  console.log('  Center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3));
  console.log('  Size:', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3));

  // Scale kidney to viewport: kidney height ~3.2 units
  const targetScale = 3.2 / size.y;

  // Let's rotate 180 degrees around Y so the lateral convex border and medial hilum face comfortably toward the viewer:
  // In the body, Left kidney hilum faces medially (-X direction towards aorta).
  // When viewed, having hilum medially and cutaway facing anterior (+Z) is standard.
  const transformMatrix = new THREE.Matrix4()
    .makeScale(targetScale, targetScale, targetScale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));

  const allGeoms = [
    capsuleGeom, cortexGeom, columnsGeom, medullaGeom,
    papillaeGeom, calycesGeom, pelvisGeom, arteryGeom, veinGeom
  ].filter(Boolean);

  allGeoms.forEach(g => {
    g.applyMatrix4(transformMatrix);
    g.computeBoundingBox();
    g.computeVertexNormals();
  });

  // Build Scene
  const kidneyScene = new THREE.Scene();
  kidneyScene.name = 'BioSphere_Authentic_Kidney';

  function addMesh(geom, name, hexColor, roughness = 0.35, metalness = 0.1) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hexColor),
      roughness,
      metalness,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    kidneyScene.add(mesh);
    return mesh;
  }

  addMesh(capsuleGeom, 'renal-capsule', '#f8fafc', 0.25, 0.05); // fibrous translucent pearl capsule
  addMesh(cortexGeom, 'renal-cortex', '#991b1b', 0.4, 0.1); // granular deep crimson cortex
  addMesh(columnsGeom, 'renal-columns', '#b91c1c', 0.4, 0.1); // columns of Bertin
  addMesh(medullaGeom, 'renal-medulla', '#581c87', 0.38, 0.12); // striated purple-red medullary pyramids
  addMesh(papillaeGeom, 'renal-papillae', '#f87171', 0.3, 0.1); // pink renal papillae
  addMesh(calycesGeom, 'major-calyces', '#fbbf24', 0.32, 0.1); // golden minor and major calyces
  addMesh(pelvisGeom, 'renal-pelvis', '#f59e0b', 0.32, 0.1); // amber renal pelvis & ureter
  addMesh(arteryGeom, 'renal-artery', '#dc2626', 0.3, 0.15); // crimson renal artery & segmental branches
  addMesh(veinGeom, 'renal-vein', '#2563eb', 0.3, 0.15); // blue renal vein

  // 10. Microscopic Nephron Functional Unit (for nephron hierarchy view)
  const nephronGroup = new THREE.Group();
  nephronGroup.name = 'nephron-unit';

  // Bowman's Capsule & Glomerular Capillary Tuft
  const bowmanMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.15 })
  );
  bowmanMesh.name = 'glomerulus-bowmans-capsule';
  bowmanMesh.position.set(-0.8, 1.2, 0);
  nephronGroup.add(bowmanMesh);

  // Proximal Convoluted Tubule (PCT - convoluted curve)
  const pctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.8, 1.0, 0),
    new THREE.Vector3(-0.5, 0.8, 0.3),
    new THREE.Vector3(-0.7, 0.5, -0.2),
    new THREE.Vector3(-0.4, 0.3, 0.1),
    new THREE.Vector3(-0.3, 0.0, 0)
  ]);
  const pctMesh = new THREE.Mesh(
    new THREE.TubeGeometry(pctCurve, 32, 0.07, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
  );
  pctMesh.name = 'proximal-convoluted-tubule';
  nephronGroup.add(pctMesh);

  // Hairpin Loop of Henle (Descending thin limb & Ascending thick limb into medulla)
  const henleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.0, 0),
    new THREE.Vector3(-0.25, -0.8, 0),
    new THREE.Vector3(-0.2, -1.6, 0),
    new THREE.Vector3(-0.05, -2.0, 0), // Hairpin turn at papilla
    new THREE.Vector3(0.1, -1.6, 0),
    new THREE.Vector3(0.15, -0.8, 0),
    new THREE.Vector3(0.2, 0.0, 0)
  ]);
  const henleMesh = new THREE.Mesh(
    new THREE.TubeGeometry(henleCurve, 40, 0.06, 12, false),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 })
  );
  henleMesh.name = 'loop-of-henle';
  nephronGroup.add(henleMesh);

  // Distal Convoluted Tubule (DCT)
  const dctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 0.0, 0),
    new THREE.Vector3(0.4, 0.4, 0.2),
    new THREE.Vector3(0.1, 0.7, -0.1),
    new THREE.Vector3(0.5, 0.9, 0)
  ]);
  const dctMesh = new THREE.Mesh(
    new THREE.TubeGeometry(dctCurve, 28, 0.07, 12, false),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 })
  );
  dctMesh.name = 'distal-convoluted-tubule';
  nephronGroup.add(dctMesh);

  // Cortical & Medullary Collecting Duct
  const cdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.5, 1.4, 0),
    new THREE.Vector3(0.5, 0.0, 0),
    new THREE.Vector3(0.5, -1.2, 0),
    new THREE.Vector3(0.5, -2.2, 0)
  ]);
  const cdMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cdCurve, 32, 0.09, 12, false),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.4 })
  );
  cdMesh.name = 'collecting-duct';
  nephronGroup.add(cdMesh);

  nephronGroup.position.set(0, -3.2, 0); // Positioned offset for hierarchy toggle
  kidneyScene.add(nephronGroup);

  console.log('Exporting authentic kidney GLB...');
  const exporter = new GLTFExporter();
  exporter.parse(
    kidneyScene,
    (glb) => {
      const outPath = 'public/models/learning-lab/kidney-biomedical.glb';
      const distPath = 'dist/models/learning-lab/kidney-biomedical.glb';
      fs.writeFileSync(outPath, Buffer.from(glb));
      if (fs.existsSync('dist/models/learning-lab')) {
        fs.writeFileSync(distPath, Buffer.from(glb));
      }
      console.log(`Successfully exported authentic kidney GLB to ${outPath} (${(glb.byteLength / 1024).toFixed(1)} KB)`);
    },
    (err) => console.error('Export error:', err),
    { binary: true }
  );
}

buildKidney().catch(console.error);
