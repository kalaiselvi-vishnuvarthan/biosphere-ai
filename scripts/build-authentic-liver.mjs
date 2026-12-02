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
  if (!geom.attributes.normal) geom.computeVertexNormals();
  return geom;
}

async function buildLiver() {
  console.log('Building authentic liver...');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  // 1. Load NIH Male Liver
  const nihBuf = fs.readFileSync('scratch/nih-liver-raw.glb');
  const nihGltf = await new Promise((res, rej) => loader.parse(nihBuf.buffer.slice(nihBuf.byteOffset, nihBuf.byteOffset + nihBuf.byteLength), '', res, rej));
  nihGltf.scene.updateMatrixWorld(true);

  const nihMap = new Map();
  nihGltf.scene.traverse(o => {
    if (o.isMesh) nihMap.set(o.name, o);
  });
  console.log('NIH liver meshes loaded:', nihMap.size);

  // 2. Load Atlas for Gallbladder, Biliary, Vasculature, and IVC
  const atlasBuf = fs.readFileSync('public/models/female-atlas.glb');
  const atlasGltf = await new Promise((res, rej) => loader.parse(atlasBuf.buffer.slice(atlasBuf.byteOffset, atlasBuf.byteOffset + atlasBuf.byteLength), '', res, rej));
  atlasGltf.scene.updateMatrixWorld(true);

  const atlasMap = new Map();
  atlasGltf.scene.traverse(o => {
    if (o.isMesh && o.name.startsWith('VH_F_')) atlasMap.set(o.name, o);
  });
  console.log('Atlas meshes loaded:', atlasMap.size);

  function mergeFromMaps(nihNames, atlasNames, targetName) {
    const geoms = [];
    for (const n of nihNames) {
      const m = nihMap.get(n);
      if (m) geoms.push(cleanAndClone(m));
      else console.warn('Missing in NIH:', n);
    }
    for (const n of atlasNames) {
      const m = atlasMap.get(n);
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

  // 1. Right Hepatic Lobe
  const rightLobeGeom = mergeFromMaps([
    'VH_M_right_anteroinferior_segment',
    'VH_M_right_anterosuperior_segment',
    'VH_M_right_posteroinferior_segment',
    'VH_M_right_posterosuperior_segment',
    'VH_M_colic_impression_of_liver',
    'VH_M_renal_impression_of_liver',
    'VH_M_suprarenal_impression_of_liver',
    'VH_M_duodenal_impression_of_liver'
  ], [], 'right-lobe');

  // 2. Left Hepatic Lobe
  const leftLobeGeom = mergeFromMaps([
    'VH_M_left_anterolateral_segment',
    'VH_M_left_posterolateral_segment',
    'VH_M_left_superiomedial_segment',
    'VH_M_gastric_impression_of_liver',
    'VH_M_esophageal_impression_of_liver'
  ], [], 'left-lobe');

  // 3. Caudate Lobe (Couinaud I)
  const caudateLobeGeom = mergeFromMaps([
    'VH_M_caudate_lobe_of_liver'
  ], [], 'caudate-lobe');

  // 4. Quadrate Lobe (Couinaud IVb)
  const quadrateLobeGeom = mergeFromMaps([
    'VH_M_quadrate_lobe_of_liver',
    'VH_M_left_inferomedial_segment'
  ], [], 'quadrate-lobe');

  // 5. Bare Area of Liver
  const bareAreaGeom = mergeFromMaps([
    'VH_M_bare_area_of_liver'
  ], [], 'bare-area');

  // 6. Falciform & Peritoneal Ligaments
  const falciformLigamentGeom = mergeFromMaps([
    'VH_M_falciform_ligament',
    'VH_M_round_ligament_of_liver',
    'VH_M_coronary_ligament_of_liver',
    'VH_M_triangular_ligament_of_liver',
    'VH_M_ligamentum_venosum',
    'VH_M_hepataduodenal_ligament'
  ], [], 'falciform-ligament');

  // 7. Gallbladder
  const gallbladderGeom = mergeFromMaps([], [
    'VH_F_gallbladder'
  ], 'gallbladder');

  // 8. Biliary Ductal Tree & Common Bile Duct
  const bileDuctGeom = mergeFromMaps([], [
    'VH_F_common_bile_duct',
    'VH_F_common_hepatic_duct',
    'VH_F_right_hepatic_duct',
    'VH_F_left_hepatic_duct'
  ], 'common-bile-duct');

  // 9. Hepatic Portal Vein
  const portalVeinGeom = mergeFromMaps([], [
    'VH_F_hepatic_portal_vein',
    'VH_F_right_branch_of_portal_vein',
    'VH_F_left_branch_of_portal_vein'
  ], 'hepatic-portal-vein');

  // 10. Hepatic Artery
  const hepaticArteryGeom = mergeFromMaps([], [
    'VH_F_proper_hepatic_artery',
    'VH_F_right_hepatic_artery',
    'VH_F_left_hepatic_artery',
    'VH_F_common_hepatic_artery'
  ], 'hepatic-artery');

  // 11. Inferior Vena Cava (Retrohepatic)
  const ivcGeom = mergeFromMaps([], [
    'VH_F_inferior_vena_cava_a'
  ], 'inferior-vena-cava');

  // 12. Hepatic Veins (Draining into IVC)
  const hepaticVeinsGeom = mergeFromMaps([], [
    'VH_F_right_hepatic_vein',
    'VH_F_middle_hepatic_vein',
    'VH_F_left_hepatic_vein'
  ], 'hepatic-veins');

  // Combine to calculate global bounding box and center
  const allGeoms = [
    rightLobeGeom, leftLobeGeom, caudateLobeGeom, quadrateLobeGeom,
    bareAreaGeom, falciformLigamentGeom, gallbladderGeom,
    bileDuctGeom, portalVeinGeom, hepaticArteryGeom,
    ivcGeom, hepaticVeinsGeom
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

  console.log('Original Liver Bounding Box:');
  console.log('  Min:', globalBox.min.x.toFixed(3), globalBox.min.y.toFixed(3), globalBox.min.z.toFixed(3));
  console.log('  Max:', globalBox.max.x.toFixed(3), globalBox.max.y.toFixed(3), globalBox.max.z.toFixed(3));
  console.log('  Center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3));
  console.log('  Size:', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3));

  // Scale liver to viewport: max dimension ~3.4 units
  const maxDim = Math.max(size.x, size.y, size.z);
  const targetScale = 3.4 / maxDim;

  const transformMatrix = new THREE.Matrix4()
    .makeScale(targetScale, targetScale, targetScale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));

  allGeoms.forEach(g => {
    g.applyMatrix4(transformMatrix);
    g.computeBoundingBox();
    g.computeVertexNormals();
  });

  // Build Scene
  const liverScene = new THREE.Scene();
  liverScene.name = 'BioSphere_Authentic_Liver';

  function addMesh(geom, name, hexColor, roughness = 0.38, metalness = 0.1) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hexColor),
      roughness,
      metalness,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = name;
    liverScene.add(mesh);
    return mesh;
  }

  addMesh(rightLobeGeom, 'right-lobe', '#9a3412'); // deep reddish brown
  addMesh(leftLobeGeom, 'left-lobe', '#b45309'); // reddish brown
  addMesh(caudateLobeGeom, 'caudate-lobe', '#c2410c');
  addMesh(quadrateLobeGeom, 'quadrate-lobe', '#ea580c');
  addMesh(bareAreaGeom, 'bare-area', '#d97706', 0.5, 0.05); // rough peritoneal attachment
  addMesh(falciformLigamentGeom, 'falciform-ligament', '#f1f5f9', 0.25, 0.05); // pearlescent ligament
  addMesh(gallbladderGeom, 'gallbladder', '#15803d', 0.3, 0.15); // rich bile green
  addMesh(bileDuctGeom, 'common-bile-duct', '#22c55e', 0.3, 0.1); // emerald biliary conduit
  addMesh(portalVeinGeom, 'hepatic-portal-vein', '#7c3aed', 0.3, 0.15); // purple-blue portal venous trunk
  addMesh(hepaticArteryGeom, 'hepatic-artery', '#dc2626', 0.3, 0.15); // red hepatic artery
  addMesh(ivcGeom, 'inferior-vena-cava', '#2563eb', 0.3, 0.15); // blue IVC
  addMesh(hepaticVeinsGeom, 'hepatic-veins', '#3b82f6', 0.3, 0.15); // lighter blue hepatic veins

  // 13. Microscopic Classical Hepatic Lobule (Hexagonal Unit) for Lobule Mode
  const lobuleGroup = new THREE.Group();
  lobuleGroup.name = 'hepatic-lobule';

  // Hexagonal prism representing classic hepatic lobule
  const hexRadius = 0.9;
  const hexHeight = 0.8;
  const hexGeom = new THREE.CylinderGeometry(hexRadius, hexRadius, hexHeight, 6);
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.45,
    metalness: 0.1,
    side: THREE.DoubleSide
  });
  const hexMesh = new THREE.Mesh(hexGeom, hexMat);
  hexMesh.name = 'hepatic-lobule-parenchyma';
  lobuleGroup.add(hexMesh);

  // Central vein running through axis
  const cvGeom = new THREE.CylinderGeometry(0.1, 0.1, hexHeight * 1.1, 16);
  const cvMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 });
  const cvMesh = new THREE.Mesh(cvGeom, cvMat);
  cvMesh.name = 'central-vein';
  lobuleGroup.add(cvMesh);

  // 6 Portal triads at the vertices of the hexagon
  for (let h = 0; h < 6; h++) {
    const angle = (h * Math.PI) / 3;
    const px = hexRadius * Math.cos(angle);
    const pz = hexRadius * Math.sin(angle);

    const triadGroup = new THREE.Group();
    triadGroup.position.set(px, 0, pz);

    // Portal venule (purple)
    const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
    pv.position.set(-0.04, 0, 0);
    triadGroup.add(pv);

    // Hepatic arteriole (red)
    const ha = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    ha.position.set(0.04, 0, 0.03);
    triadGroup.add(ha);

    // Bile ductule (green)
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    bd.position.set(0.02, 0, -0.04);
    triadGroup.add(bd);

    lobuleGroup.add(triadGroup);
  }

  lobuleGroup.position.set(0, -3.2, 0); // Positioned offset for hierarchy toggle
  liverScene.add(lobuleGroup);

  console.log('Exporting authentic liver GLB...');
  const exporter = new GLTFExporter();
  exporter.parse(
    liverScene,
    (glb) => {
      const outPath = 'public/models/learning-lab/liver-biomedical.glb';
      const distPath = 'dist/models/learning-lab/liver-biomedical.glb';
      fs.writeFileSync(outPath, Buffer.from(glb));
      if (fs.existsSync('dist/models/learning-lab')) {
        fs.writeFileSync(distPath, Buffer.from(glb));
      }
      console.log(`Successfully exported authentic liver GLB to ${outPath} (${(glb.byteLength / 1024).toFixed(1)} KB)`);
    },
    (err) => console.error('Export error:', err),
    { binary: true }
  );
}

buildLiver().catch(console.error);

