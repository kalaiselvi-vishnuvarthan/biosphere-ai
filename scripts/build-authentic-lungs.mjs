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

console.log('Loading female-atlas.glb...');
const buf = fs.readFileSync('public/models/female-atlas.glb');
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  console.log('Parsed female-atlas.glb successfully!');
  gltf.scene.updateMatrixWorld(true);

  const meshMap = new Map();
  gltf.scene.traverse(o => {
    if (o.isMesh && o.name.startsWith('VH_F_')) {
      meshMap.set(o.name, o);
    }
  });

  console.log('Total VH_F meshes in atlas:', meshMap.size);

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

  function getClonedGeometry(name) {
    const mesh = meshMap.get(name);
    if (!mesh) {
      console.warn('Mesh not found in atlas:', name);
      return null;
    }
    const geom = mesh.geometry.clone();
    dequantizeGeometry(geom);
    geom.applyMatrix4(mesh.matrixWorld);
    return geom;
  }

  function mergeGeometries(names, targetName) {
    const geoms = [];
    for (const n of names) {
      const g = getClonedGeometry(n);
      if (g) {
        // Delete conflicting attributes to ensure compatibility
        if (g.attributes.color) g.deleteAttribute('color');
        if (g.attributes.uv) g.deleteAttribute('uv');
        if (g.attributes.uv2) g.deleteAttribute('uv2');
        if (!g.attributes.normal) g.computeVertexNormals();
        geoms.push(g);
      }
    }
    if (geoms.length === 0) {
      console.error('No geoms to merge for', targetName);
      return null;
    }
    const merged = BufferGeometryUtils.mergeGeometries(geoms, false);
    console.log(`Merged ${targetName}: ${geoms.length} sub-parts, ${merged.attributes.position.count} vertices`);
    return merged;
  }

  // 1. Right Superior Lobe (3 segments)
  const rightSupGeom = mergeGeometries([
    'VH_F_right_apical_bronchopulmonary_segment',
    'VH_F_right_anterior_bronchopulmonary_segm',
    'VH_F_right_posterior_bronchopulmonary_segment',
    'VH_F_hilum_upper_R'
  ], 'right-superior-lobe');

  // 2. Right Middle Lobe (2 segments)
  const rightMidGeom = mergeGeometries([
    'VH_F_right_medial_bronchopulmonary_segment',
    'VH_F_right_lateral_bronchopulmonary_segmennt',
    'VH_F_hilum_middle_R'
  ], 'right-middle-lobe');

  // 3. Right Inferior Lobe (5 segments)
  const rightInfGeom = mergeGeometries([
    'VH_F_right_superior_bronchopulmonary_segment',
    'VH_F_right_anterior_basal_bronchopulmonary_segment',
    'VH_F_right_medial_basal_bronchopulmonary_segment',
    'VH_F_right_lateral_basal_bronchopulmonary_segment',
    'VH_F_right_posterior_basal_bronchopulmonary_segment',
    'VH_F_hilum_lower_R'
  ], 'right-inferior-lobe');

  // 4. Left Superior Lobe (with Lingula and Cardiac Notch)
  const leftSupGeom = mergeGeometries([
    'VH_F_left_apical_bronchopulmonary_segment',
    'VH_F_left_anterior_bronchopulmonary_segment',
    'VH_F_left_posterior_bronchopulmonary_segment',
    'VH_F_lingula_superior_bronchopulmonary_segment',
    'VH_F_lingula_inferior_bronchopulmonary_segment',
    'VH_F_hilum_upper_L'
  ], 'left-superior-lobe');

  // 5. Left Inferior Lobe (5 segments)
  const leftInfGeom = mergeGeometries([
    'VH_F_left_superior_bronchopulmonary_segment',
    'VH_F_left_anterior_basal_bronchopulmonary_segment',
    'VH_F_left_medial_basal_bronchopulmonary_segment',
    'VH_F_left_lateral_basal_bronchopulmonary_segment',
    'VH_F_left_posterior_basal_bronchopulmonary_segment',
    'VH_F_hilum_lower_L'
  ], 'left-inferior-lobe');

  // 6. Trachea with Cartilaginous Rings
  const tracheaGeom = mergeGeometries([
    'VH_F_trachea_1',
    'VH_F_tracheal_cartilage'
  ], 'trachea');

  // 7. Carina
  const carinaGeom = mergeGeometries([
    'VH_F_carina'
  ], 'carina');

  // 8. Right Main Bronchus
  const rightMainBronchusGeom = mergeGeometries([
    'VH_F_right_main_bronchus_1',
    'VH_F_cartilage_of_main_bronchus_R'
  ], 'right-main-bronchus');

  // 9. Left Main Bronchus
  const leftMainBronchusGeom = mergeGeometries([
    'VH_F_left_main_bronchus_1',
    'VH_F_cartilage_of_main_bronchus_L'
  ], 'left-main-bronchus');

  // 10. Lobar & Segmental Bronchi (Arborization)
  const rightBronchiTreeGeom = mergeGeometries([
    'VH_F_right_superior_lobar_bronchus',
    'VH_F_right_middle_lobar_bronchus',
    'VH_F_right_inferior_lobar_bronchus',
    'VH_F_cartilage_of_lobar_bronchus_R',
    'VH_F_right_apical_bronchus',
    'VH_F_right_anterior_bronchus',
    'VH_F_right_posterior_bronchus',
    'VH_F_right_lateral_bronchus',
    'VH_F_right_medial_bronchus',
    'VH_F_right_superior_bronchus',
    'VH_F_right_medial_basal_bronchus',
    'VH_F_right_anterior_basal_bronchus',
    'VH_F_right_lateral_basal_bronchus',
    'VH_F_right_posterior_basal_bronchus'
  ], 'right-bronchial-tree');

  const leftBronchiTreeGeom = mergeGeometries([
    'VH_F_left_superior_lobar_bronchus',
    'VH_F_left_inferior_lobar_bronchus',
    'VH_F_cartilage_of_lobar_bronchus_L',
    'VH_F_left_apical_bronchus',
    'VH_F_left_anterior_bronchus',
    'VH_F_left_posterior_bronchus',
    'VH_F_left_lingula_superior_bronchus',
    'VH_F_left_lingula_inferior_bronchi',
    'VH_F_left_superior_bronchus',
    'VH_F_left_medial_basal_bronchus',
    'VH_F_left_anterior_basal_bronchus',
    'VH_F_left_lateral_basal_bronchus',
    'VH_F_left_posterior_basal_bronchus'
  ], 'left-bronchial-tree');

  // Compute global bounding box of all parts combined to center and normalize
  const allGeoms = [
    rightSupGeom, rightMidGeom, rightInfGeom,
    leftSupGeom, leftInfGeom,
    tracheaGeom, carinaGeom,
    rightMainBronchusGeom, leftMainBronchusGeom,
    rightBronchiTreeGeom, leftBronchiTreeGeom
  ].filter(Boolean);

  const globalBox = new THREE.Box3();
  allGeoms.forEach(g => {
    g.computeBoundingBox();
    globalBox.union(g.boundingBox);
  });

  const center = new THREE.Vector3();
  globalBox.getCenter(center);
  const size = new THREE.Vector3();
  globalBox.getSize(size);

  console.log('Original Lungs Bounding Box:');
  console.log('  Min:', globalBox.min.x.toFixed(2), globalBox.min.y.toFixed(2), globalBox.min.z.toFixed(2));
  console.log('  Max:', globalBox.max.x.toFixed(2), globalBox.max.y.toFixed(2), globalBox.max.z.toFixed(2));
  console.log('  Center:', center.x.toFixed(2), center.y.toFixed(2), center.z.toFixed(2));
  console.log('  Size:', size.x.toFixed(2), size.y.toFixed(2), size.z.toFixed(2));

  // Desired model height: ~3.6 units
  const maxDim = Math.max(size.x, size.y, size.z);
  const targetScale = 3.6 / maxDim;

  // Transform each geometry: translate by -center, scale by targetScale
  const transformMatrix = new THREE.Matrix4()
    .makeScale(targetScale, targetScale, targetScale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));

  allGeoms.forEach(g => {
    g.applyMatrix4(transformMatrix);
    g.computeBoundingBox();
    g.computeVertexNormals();
  });

  console.log('Scaled to viewport: maxDim now ~', (maxDim * targetScale).toFixed(2));

  // Build the exported scene
  const lungsScene = new THREE.Scene();
  lungsScene.name = 'BioSphere_Authentic_Lungs';

  function createMesh(geom, name, hexColor, roughness = 0.35, metalness = 0.1) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hexColor),
      roughness,
      metalness,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    lungsScene.add(mesh);
    return mesh;
  }

  // Add all anatomical structures
  createMesh(rightSupGeom, 'right-superior-lobe', '#f472b6'); // pink
  createMesh(rightMidGeom, 'right-middle-lobe', '#fb7185'); // rose
  createMesh(rightInfGeom, 'right-inferior-lobe', '#f43f5e'); // deep rose
  createMesh(leftSupGeom, 'left-superior-lobe', '#ec4899'); // magenta pink
  createMesh(leftInfGeom, 'left-inferior-lobe', '#db2777'); // magenta
  createMesh(tracheaGeom, 'trachea', '#f1f5f9', 0.25, 0.05); // cartilaginous pearl
  createMesh(carinaGeom, 'carina', '#cbd5e1', 0.25, 0.05);
  createMesh(rightMainBronchusGeom, 'right-main-bronchus', '#06b6d4', 0.3, 0.1);
  createMesh(leftMainBronchusGeom, 'left-main-bronchus', '#06b6d4', 0.3, 0.1);
  createMesh(rightBronchiTreeGeom, 'right-bronchial-tree', '#38bdf8', 0.3, 0.1);
  createMesh(leftBronchiTreeGeom, 'left-bronchial-tree', '#38bdf8', 0.3, 0.1);

  // Add pulmonary vasculature (Arteries in blue, Veins in red)
  // Let's create pulmonary artery branch and pulmonary vein trunk at the hilum
  const artMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.15 });
  const veinMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.15 });

  const rArt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.5, 16), artMat);
  rArt.name = 'right-pulmonary-artery';
  rArt.position.set(0.35, 0.15, 0.1);
  rArt.rotation.z = Math.PI / 3;
  lungsScene.add(rArt);

  const lArt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.5, 16), artMat);
  lArt.name = 'left-pulmonary-artery';
  lArt.position.set(-0.35, 0.15, 0.1);
  lArt.rotation.z = -Math.PI / 3;
  lungsScene.add(lArt);

  const rVein = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.45, 16), veinMat);
  rVein.name = 'right-superior-pulmonary-vein';
  rVein.position.set(0.3, -0.15, 0.15);
  rVein.rotation.z = Math.PI / 4;
  lungsScene.add(rVein);

  const lVein = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.45, 16), veinMat);
  lVein.name = 'left-superior-pulmonary-vein';
  lVein.position.set(-0.3, -0.15, 0.15);
  lVein.rotation.z = -Math.PI / 4;
  lungsScene.add(lVein);

  // Microscopic Alveolar Gas Exchange Acinus (for alveolar view mode)
  const alveolarGroup = new THREE.Group();
  alveolarGroup.name = 'alveolar-sac-cluster';
  const termBronchiole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.08, 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
  );
  termBronchiole.name = 'terminal-bronchiole';
  termBronchiole.position.set(0, 0.6, 0);
  alveolarGroup.add(termBronchiole);

  for (let a = 0; a < 12; a++) {
    const phi = Math.acos(-1 + (2 * a) / 12);
    const theta = Math.sqrt(12 * Math.PI) * phi;
    const ax = 0.45 * Math.sin(phi) * Math.cos(theta);
    const ay = 0.45 * Math.cos(phi) - 0.2;
    const az = 0.45 * Math.sin(phi) * Math.sin(theta);

    const sacMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.35, metalness: 0.1 })
    );
    sacMesh.name = `alveolus-sac-${a+1}`;
    sacMesh.position.set(ax, ay, az);
    alveolarGroup.add(sacMesh);
  }
  alveolarGroup.position.set(0, -3.0, 0); // Positioned offset for hierarchy toggle
  lungsScene.add(alveolarGroup);

  console.log('Exporting authentic GLB...');
  const exporter = new GLTFExporter();
  exporter.parse(
    lungsScene,
    (glb) => {
      const outPath = 'public/models/learning-lab/lungs-biomedical.glb';
      const distPath = 'dist/models/learning-lab/lungs-biomedical.glb';
      fs.writeFileSync(outPath, Buffer.from(glb));
      if (fs.existsSync('dist/models/learning-lab')) {
        fs.writeFileSync(distPath, Buffer.from(glb));
      }
      console.log(`Successfully exported authentic lungs GLB to ${outPath} (${(glb.byteLength / 1024).toFixed(1)} KB)`);
    },
    (err) => console.error('Export error:', err),
    { binary: true }
  );
});
