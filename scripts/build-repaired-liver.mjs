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

function dequantize(geom) {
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
  if (!mesh) return null;
  const geom = mesh.geometry.clone();
  dequantize(geom);
  geom.applyMatrix4(mesh.matrixWorld);
  if (geom.attributes.color) geom.deleteAttribute('color');
  if (geom.attributes.uv) geom.deleteAttribute('uv');
  if (geom.attributes.uv2) geom.deleteAttribute('uv2');
  if (!geom.attributes.normal) geom.computeVertexNormals();
  return geom;
}

async function buildRepairedLiver() {
  console.log('Building anatomically repaired liver...');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  // 1. Load NIH Female Liver (3DPX-020973) - 48,116 vertices
  const nihBuf = fs.readFileSync('scratch/nih_source_files/nih_liver_female.glb');
  const nihGltf = await new Promise((res, rej) => loader.parse(nihBuf.buffer.slice(nihBuf.byteOffset, nihBuf.byteOffset + nihBuf.byteLength), '', res, rej));
  nihGltf.scene.updateMatrixWorld(true);

  const nihMap = new Map();
  nihGltf.scene.traverse(o => {
    if (o.isMesh) nihMap.set(o.name, o);
  });
  console.log('NIH female liver meshes:', nihMap.size);

  // 2. Load Female Atlas for gallbladder, portal triad, and IVC
  const atlasBuf = fs.readFileSync('public/models/female-atlas.glb');
  const atlasGltf = await new Promise((res, rej) => loader.parse(atlasBuf.buffer.slice(atlasBuf.byteOffset, atlasBuf.byteOffset + atlasBuf.byteLength), '', res, rej));
  atlasGltf.scene.updateMatrixWorld(true);

  const atlasMap = new Map();
  atlasGltf.scene.traverse(o => {
    if (o.isMesh && o.name.startsWith('VH_F_')) atlasMap.set(o.name, o);
  });
  console.log('Atlas meshes:', atlasMap.size);

  function merge(nihNames, atlasNames, label) {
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
    if (geoms.length === 0) return null;
    const res = BufferGeometryUtils.mergeGeometries(geoms, false);
    console.log(`Merged ${label}: ${res.attributes.position.count} vertices`);
    return res;
  }

  // 1. Right Hepatic Lobe: Couinaud V, VI, VII, VIII + visceral impressions
  const rightLobeGeom = merge([
    'VH_F_right_anteroinferior_segment',
    'VH_F_right_anterosuperior_segment',
    'VH_F_right_posteroinferior_segment',
    'VH_F_right_posterosuperior_segment',
    'VH_F_colic_impression_of_liver',
    'VH_F_renal_impression_of_liver',
    'VH_F_suprarenal_impression_of_liver',
    'VH_F_duodenal_impression_of_liver'
  ], [], 'right-lobe');

  // Split the smooth diaphragmatic surface into Right and Left at X = -0.015 (falciform groove plane)
  const diaGeom = cleanAndClone(nihMap.get('VH_F_diaphragmatic_surface_of_liver'));
  const diaPos = diaGeom.attributes.position;
  const diaIdx = diaGeom.index;

  const rightDiaPos = [], rightDiaNorm = [], rightDiaIdx = [];
  const leftDiaPos = [], leftDiaNorm = [], leftDiaIdx = [];
  let rCount = 0, lCount = 0;

  for (let i = 0; i < diaIdx.count; i += 3) {
    const a = diaIdx.getX(i), b = diaIdx.getX(i + 1), c = diaIdx.getX(i + 2);
    const avgX = (diaPos.getX(a) + diaPos.getX(b) + diaPos.getX(c)) / 3;

    if (avgX < -0.015) {
      for (const vi of [a, b, c]) {
        rightDiaPos.push(diaPos.getX(vi), diaPos.getY(vi), diaPos.getZ(vi));
        rightDiaNorm.push(diaGeom.attributes.normal.getX(vi), diaGeom.attributes.normal.getY(vi), diaGeom.attributes.normal.getZ(vi));
        rightDiaIdx.push(rCount++);
      }
    } else {
      for (const vi of [a, b, c]) {
        leftDiaPos.push(diaPos.getX(vi), diaPos.getY(vi), diaPos.getZ(vi));
        leftDiaNorm.push(diaGeom.attributes.normal.getX(vi), diaGeom.attributes.normal.getY(vi), diaGeom.attributes.normal.getZ(vi));
        leftDiaIdx.push(lCount++);
      }
    }
  }

  const rightDia = new THREE.BufferGeometry();
  rightDia.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rightDiaPos), 3));
  rightDia.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(rightDiaNorm), 3));
  rightDia.setIndex(rightDiaIdx);

  const leftDia = new THREE.BufferGeometry();
  leftDia.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(leftDiaPos), 3));
  leftDia.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(leftDiaNorm), 3));
  leftDia.setIndex(leftDiaIdx);

  const finalRightLobe = BufferGeometryUtils.mergeGeometries([rightLobeGeom, rightDia], false);

  // 2. Left Hepatic Lobe: Couinaud II, III, IVa + gastric & esophageal impressions + left diaphragmatic cap
  const leftLobeBase = merge([
    'VH_F_left_anterolateral_segment',
    'VH_F_left_superomedial_segment',
    'VH_F_left_inferomedial_segment',
    'VH_F_left_superomedial_segment1',
    'VH_F_gastric_impression_of_liver',
    'VH_F_esophageal_impression_of_liver'
  ], [], 'left-lobe-base');
  const finalLeftLobe = BufferGeometryUtils.mergeGeometries([leftLobeBase, leftDia], false);

  // 3. Caudate Lobe (Couinaud I)
  const caudateLobeGeom = merge(['VH_F_caudate_lobe'], [], 'caudate-lobe');

  // 4. Quadrate Lobe (Couinaud IVb)
  const quadrateLobeGeom = merge(['VH_F_quadrate_lobe'], [], 'quadrate-lobe');

  // 5. Bare Area of Liver
  const bareAreaGeom = merge(['VH_F_bare_area_of_liver'], [], 'bare-area');

  // 6. Falciform Ligament (Delicate anatomical peritoneal fold)
  const falciformLigamentGeom = merge([
    'VH_F_falciform_ligament',
    'VH_F_round_ligament_of_liver'
  ], [], 'falciform-ligament');

  // 7. Gallbladder
  const gallbladderGeom = merge([], ['VH_F_gallbladder'], 'gallbladder');

  // 8. Common Bile Duct & Ductal Tree
  const bileDuctGeom = merge([], [
    'VH_F_common_bile_duct',
    'VH_F_common_hepatic_duct',
    'VH_F_right_hepatic_duct',
    'VH_F_left_hepatic_duct'
  ], 'common-bile-duct');

  // 9. Hepatic Portal Vein
  const portalVeinGeom = merge([], [
    'VH_F_hepatic_portal_vein',
    'VH_F_right_branch_of_portal_vein',
    'VH_F_left_branch_of_portal_vein'
  ], 'hepatic-portal-vein');

  // 10. Hepatic Artery
  const hepaticArteryGeom = merge([], [
    'VH_F_proper_hepatic_artery',
    'VH_F_right_hepatic_artery',
    'VH_F_left_hepatic_artery',
    'VH_F_common_hepatic_artery'
  ], 'hepatic-artery');

  // 11. Inferior Vena Cava (Retrohepatic groove)
  const ivcGeom = merge([], ['VH_F_inferior_vena_cava_a'], 'inferior-vena-cava');

  // 12. Hepatic Veins (Draining into IVC)
  const hepaticVeinsGeom = merge([], [
    'VH_F_middle_hepatic_vein',
    'VH_F_left_hepatic_vein',
    'VH_F_right_hepatic_vein'
  ], 'hepatic-veins');

  // Bounding box calculation
  const allGeoms = [
    finalRightLobe, finalLeftLobe, caudateLobeGeom, quadrateLobeGeom,
    bareAreaGeom, falciformLigamentGeom, gallbladderGeom,
    bileDuctGeom, portalVeinGeom, hepaticArteryGeom,
    ivcGeom, hepaticVeinsGeom
  ];

  const liverBox = new THREE.Box3();
  allGeoms.forEach(g => {
    g.computeBoundingBox();
    liverBox.union(g.boundingBox);
  });

  const center = new THREE.Vector3();
  liverBox.getCenter(center);
  const size = new THREE.Vector3();
  liverBox.getSize(size);

  console.log('Liver Bounding Box:');
  console.log('  Min:', liverBox.min.x.toFixed(3), liverBox.min.y.toFixed(3), liverBox.min.z.toFixed(3));
  console.log('  Max:', liverBox.max.x.toFixed(3), liverBox.max.y.toFixed(3), liverBox.max.z.toFixed(3));
  console.log('  Center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3));
  console.log('  Size:', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3));

  // Scale liver to viewport: max dimension ~3.0 units
  const maxDim = Math.max(size.x, size.y, size.z);
  const targetScale = 3.0 / maxDim;

  const transform = new THREE.Matrix4()
    .makeScale(targetScale, targetScale, targetScale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));

  allGeoms.forEach(g => {
    g.applyMatrix4(transform);
    g.computeBoundingBox();
    g.computeVertexNormals();
  });

  // Scene Assembly
  const liverScene = new THREE.Scene();
  liverScene.name = 'BioSphere_Repaired_Liver';

  function addMesh(geom, name, color, roughness = 0.38, metalness = 0.08) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness,
      metalness,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geom, mat);
    m.name = name;
    liverScene.add(m);
    return m;
  }

  addMesh(finalRightLobe, 'right-lobe', '#9a3412', 0.38, 0.08);
  addMesh(finalLeftLobe, 'left-lobe', '#b45309', 0.38, 0.08);
  addMesh(caudateLobeGeom, 'caudate-lobe', '#c2410c', 0.38, 0.08);
  addMesh(quadrateLobeGeom, 'quadrate-lobe', '#ea580c', 0.38, 0.08);
  addMesh(bareAreaGeom, 'bare-area', '#7c2d12', 0.45, 0.05);
  addMesh(falciformLigamentGeom, 'falciform-ligament', '#f8fafc', 0.25, 0.02);
  addMesh(gallbladderGeom, 'gallbladder', '#15803d', 0.30, 0.12);
  addMesh(bileDuctGeom, 'common-bile-duct', '#22c55e', 0.32, 0.10);
  addMesh(portalVeinGeom, 'hepatic-portal-vein', '#2563eb', 0.30, 0.15);
  addMesh(hepaticArteryGeom, 'hepatic-artery', '#ef4444', 0.30, 0.15);
  addMesh(ivcGeom, 'inferior-vena-cava', '#1d4ed8', 0.30, 0.15);
  addMesh(hepaticVeinsGeom, 'hepatic-veins', '#60a5fa', 0.30, 0.15);

  // Microscopic Hepatic Lobule (for lobule hierarchy view)
  const lobuleGroup = new THREE.Group();
  lobuleGroup.name = 'hepatic-lobule';

  const hexRadius = 0.7;
  const hexHeight = 0.8;
  const hexGeom = new THREE.CylinderGeometry(hexRadius, hexRadius, hexHeight, 6);
  const hexMesh = new THREE.Mesh(
    hexGeom,
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.45, metalness: 0.05 })
  );
  hexMesh.name = 'hepatic-lobule-parenchyma';
  lobuleGroup.add(hexMesh);

  const cvGeom = new THREE.CylinderGeometry(0.08, 0.08, hexHeight * 1.1, 16);
  const cvMesh = new THREE.Mesh(
    cvGeom,
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.15 })
  );
  cvMesh.name = 'central-vein';
  lobuleGroup.add(cvMesh);

  for (let h = 0; h < 6; h++) {
    const angle = (h * Math.PI) / 3;
    const px = hexRadius * Math.cos(angle);
    const pz = hexRadius * Math.sin(angle);

    const triadGroup = new THREE.Group();
    triadGroup.position.set(px, 0, pz);

    const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
    pv.position.set(-0.03, 0, 0);
    triadGroup.add(pv);

    const ha = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    ha.position.set(0.03, 0, 0.02);
    triadGroup.add(ha);

    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, hexHeight, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    bd.position.set(0.01, 0, -0.03);
    triadGroup.add(bd);

    lobuleGroup.add(triadGroup);
  }

  // Positioned so it doesn't intersect gross anatomy when loaded
  lobuleGroup.position.set(0, -10.0, 0); // Positioned far below origin by default; shown only in lobule view mode
  liverScene.add(lobuleGroup);

  console.log('Exporting repaired liver GLB...');
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise((res, rej) => {
    exporter.parse(
      liverScene,
      (gltf) => res(Buffer.from(gltf)),
      (err) => rej(err),
      { binary: true }
    );
  });

  const pubPath = 'public/models/learning-lab/liver-biomedical.glb';
  const distPath = 'dist/models/learning-lab/liver-biomedical.glb';

  fs.writeFileSync(pubPath, glbBuffer);
  fs.writeFileSync(distPath, glbBuffer);

  console.log(`Successfully exported repaired liver GLB to ${pubPath} and ${distPath} (${(glbBuffer.length / 1024).toFixed(1)} KB)`);
}

buildRepairedLiver().catch(console.error);

