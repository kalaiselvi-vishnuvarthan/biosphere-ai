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
  const geom = mesh.geometry.clone();
  dequantize(geom);
  geom.applyMatrix4(mesh.matrixWorld);
  if (geom.attributes.color) geom.deleteAttribute('color');
  if (geom.attributes.uv) geom.deleteAttribute('uv');
  if (geom.attributes.uv2) geom.deleteAttribute('uv2');
  if (!geom.attributes.normal) geom.computeVertexNormals();
  return geom;
}

async function buildRepairedKidney() {
  console.log('Building anatomically repaired kidney...');
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  // 1. Load NIH 3DPX-020967 uncompressed high-resolution kidney meshes
  const nihBuf = fs.readFileSync('scratch/nih_source_files/vh_f_kidney_l.glb');
  const nihGltf = await new Promise((res, rej) => loader.parse(nihBuf.buffer.slice(nihBuf.byteOffset, nihBuf.byteOffset + nihBuf.byteLength), '', res, rej));
  nihGltf.scene.updateMatrixWorld(true);

  const nihMap = new Map();
  nihGltf.scene.traverse(o => {
    if (o.isMesh) nihMap.set(o.name, o);
  });
  console.log('NIH high-res meshes:', nihMap.size);

  // 2. Load female atlas for papillae, calyces, pelvis, and UPJ
  const atlasBuf = fs.readFileSync('public/models/female-atlas.glb');
  const atlasGltf = await new Promise((res, rej) => loader.parse(atlasBuf.buffer.slice(atlasBuf.byteOffset, atlasBuf.byteOffset + atlasBuf.byteLength), '', res, rej));
  atlasGltf.scene.updateMatrixWorld(true);

  const atlasMap = new Map();
  atlasGltf.scene.traverse(o => {
    if (o.isMesh && o.name.startsWith('VH_F_')) atlasMap.set(o.name, o);
  });
  console.log('Atlas meshes:', atlasMap.size);

  // Capsule: from NIH (watertight, zero holes, 5427 vertices)
  const capsuleGeom = cleanAndClone(nihMap.get('VH_F_kidney_capsule_L'));
  
  // Cortex: from NIH (smooth, 6900 vertices)
  const cortexGeom = cleanAndClone(nihMap.get('VH_F_outer_cortex_of_kidney_L'));

  // Columns: from NIH (13107 vertices)
  const columnsGeom = cleanAndClone(nihMap.get('VH_F_renal_column_L'));

  // Pyramids: from NIH (11 pyramids, 8969 vertices)
  const pyramidNames = [
    'VH_F_renal_pyramid_L_a', 'VH_F_renal_pyramid_L_b', 'VH_F_renal_pyramid_L_c',
    'VH_F_renal_pyramid_L_d', 'VH_F_renal_pyramid_L_e', 'VH_F_renal_pyramid_L_f',
    'VH_F_renal_pyramid_L_g', 'VH_F_renal_pyramid_L_h', 'VH_F_renal_pyramid_L_i',
    'VH_F_renal_pyramid_L_j', 'VH_F_renal_pyramid_L_k'
  ];
  const pyramidGeoms = pyramidNames.map(n => cleanAndClone(nihMap.get(n)));
  const medullaGeom = BufferGeometryUtils.mergeGeometries(pyramidGeoms, false);

  // Papillae: from Atlas (11 papillae at pyramid apices)
  const papillaNames = [
    'VH_F_renal_papilla_L_a', 'VH_F_renal_papilla_L_b', 'VH_F_renal_papilla_L_c',
    'VH_F_renal_papilla_L_d', 'VH_F_renal_papilla_L_e', 'VH_F_renal_papilla_L_f',
    'VH_F_renal_papilla_L_g', 'VH_F_renal_papilla_L_h', 'VH_F_renal_papilla_L_i',
    'VH_F_renal_papilla_L_j', 'VH_F_renal_papilla_L_k'
  ];
  const papillaGeoms = papillaNames.map(n => cleanAndClone(atlasMap.get(n)));
  const papillaeGeom = BufferGeometryUtils.mergeGeometries(papillaGeoms, false);

  // Calyces: 10 minor + 4 major calyces
  const calyxNames = [
    'VH_F_minor_calyx_L_a', 'VH_F_minor_calyx_L_b', 'VH_F_minor_calyx_L_c',
    'VH_F_minor_calyx_L_d', 'VH_F_minor_calyx_L_e', 'VH_F_minor_calyx_L_f',
    'VH_F_minor_calyx_L_g', 'VH_F_minor_calyx_L_h', 'VH_F_minor_calyx_L_i',
    'VH_F_minor_calyx_L_j',
    'VH_F_major_calyx_L_a', 'VH_F_major_calyx_L_b', 'VH_F_major_calyx_L_c',
    'VH_F_major_calyx_L_d'
  ];
  const calyxGeoms = calyxNames.map(n => cleanAndClone(atlasMap.get(n)));
  const calycesGeom = BufferGeometryUtils.mergeGeometries(calyxGeoms, false);

  // Pelvis & Proximal Ureter
  const pelvisMesh = atlasMap.get('VH_F_renal_pelvis_L');
  const ureterMesh = atlasMap.get('VH_F_left_ureter');
  
  // Trim ureter to proximal 3.5 cm below UPJ (Y >= 0.165)
  const rawUreterGeom = cleanAndClone(ureterMesh);
  const posU = rawUreterGeom.attributes.position;
  const indexU = rawUreterGeom.index;
  const newPos = [];
  const newNorm = [];
  const newIdx = [];
  let vIdx = 0;
  for (let i = 0; i < indexU.count; i += 3) {
    const a = indexU.getX(i), b = indexU.getX(i + 1), c = indexU.getX(i + 2);
    if (posU.getY(a) >= 0.165 && posU.getY(b) >= 0.165 && posU.getY(c) >= 0.165) {
      for (const vi of [a, b, c]) {
        newPos.push(posU.getX(vi), posU.getY(vi), posU.getZ(vi));
        newNorm.push(rawUreterGeom.attributes.normal.getX(vi), rawUreterGeom.attributes.normal.getY(vi), rawUreterGeom.attributes.normal.getZ(vi));
        newIdx.push(vIdx++);
      }
    }
  }
  const trimmedUreter = new THREE.BufferGeometry();
  trimmedUreter.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(newPos), 3));
  trimmedUreter.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(newNorm), 3));
  trimmedUreter.setIndex(newIdx);

  const pelvisGeom = BufferGeometryUtils.mergeGeometries([cleanAndClone(pelvisMesh), trimmedUreter], false);

  // -------------------------------------------------------------------------
  // RENAL VASCULAR TREE: Correctly proportioned, anatomically coherent
  // -------------------------------------------------------------------------
  // In life:
  // Left Kidney Hilum center: X ~ 0.058, Y ~ 0.245, Z ~ -0.095
  // Renal Artery enters hilum in the middle coronal plane (Z ~ -0.092)
  // Renal Vein lies ANTERIOR to artery (Z ~ -0.075) with 1.25x diameter
  // Calyces/Pelvis lies POSTERIOR to artery (Z ~ -0.105) (V-A-P relationship!)

  // 1. Renal Artery: Smooth main trunk extending medially to X = 0.015,
  // then branching smoothly into 4 segmental branches that enter between pyramids
  const arterySegments = [];

  // Main Left Renal Artery trunk (curving gracefully into hilum)
  const mainArteryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0.238, -0.088),
    new THREE.Vector3(0.032, 0.242, -0.090),
    new THREE.Vector3(0.048, 0.246, -0.092),
    new THREE.Vector3(0.060, 0.248, -0.094)
  ]);
  arterySegments.push(new THREE.TubeGeometry(mainArteryCurve, 16, 0.0035, 12, false));

  // Superior/Apical segmental branch
  const arteryApicalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.052, 0.247, -0.093),
    new THREE.Vector3(0.065, 0.265, -0.098),
    new THREE.Vector3(0.074, 0.282, -0.102)
  ]);
  arterySegments.push(new THREE.TubeGeometry(arteryApicalCurve, 12, 0.0024, 10, false));

  // Anterior superior segmental branch
  const arteryAntSupCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.058, 0.248, -0.094),
    new THREE.Vector3(0.075, 0.255, -0.088),
    new THREE.Vector3(0.090, 0.258, -0.084)
  ]);
  arterySegments.push(new THREE.TubeGeometry(arteryAntSupCurve, 12, 0.0022, 10, false));

  // Anterior inferior segmental branch
  const arteryAntInfCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.056, 0.245, -0.093),
    new THREE.Vector3(0.072, 0.230, -0.088),
    new THREE.Vector3(0.088, 0.218, -0.082)
  ]);
  arterySegments.push(new THREE.TubeGeometry(arteryAntInfCurve, 12, 0.0022, 10, false));

  // Inferior segmental branch
  const arteryInfCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.052, 0.244, -0.092),
    new THREE.Vector3(0.062, 0.222, -0.094),
    new THREE.Vector3(0.072, 0.200, -0.090)
  ]);
  arterySegments.push(new THREE.TubeGeometry(arteryInfCurve, 12, 0.0022, 10, false));

  // Posterior segmental branch (curves behind pelvis)
  const arteryPostCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.054, 0.248, -0.096),
    new THREE.Vector3(0.068, 0.252, -0.112),
    new THREE.Vector3(0.082, 0.250, -0.118)
  ]);
  arterySegments.push(new THREE.TubeGeometry(arteryPostCurve, 12, 0.0020, 10, false));

  const arteryGeom = BufferGeometryUtils.mergeGeometries(arterySegments, false);

  // 2. Renal Vein: Anterior to artery, diameter ~0.0045 (proportional 1.28x artery),
  // with tributaries converging from upper and lower poles into main renal vein trunk
  const veinSegments = [];

  // Main Renal Vein trunk (from hilum to medial edge X = 0.015, anterior at Z = -0.076)
  const mainVeinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0.248, -0.072),
    new THREE.Vector3(0.032, 0.250, -0.074),
    new THREE.Vector3(0.048, 0.252, -0.076),
    new THREE.Vector3(0.060, 0.252, -0.078)
  ]);
  veinSegments.push(new THREE.TubeGeometry(mainVeinCurve, 16, 0.0045, 12, false));

  // Upper tributary trunk (emerging from upper interlobar veins)
  const veinUpperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.056, 0.252, -0.077),
    new THREE.Vector3(0.070, 0.268, -0.082),
    new THREE.Vector3(0.082, 0.280, -0.088)
  ]);
  veSegments(veinSegments, veinUpperCurve, 0.0032);

  // Lower tributary trunk (emerging from lower interlobar veins)
  const veinLowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.056, 0.251, -0.077),
    new THREE.Vector3(0.068, 0.232, -0.080),
    new THREE.Vector3(0.078, 0.210, -0.084)
  ]);
  veSegments(veinSegments, veinLowerCurve, 0.0030);

  // Middle tributary
  const veinMidCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.058, 0.252, -0.078),
    new THREE.Vector3(0.075, 0.250, -0.082),
    new THREE.Vector3(0.092, 0.245, -0.080)
  ]);
  veSegments(veinSegments, veinMidCurve, 0.0028);

  function veSegments(arr, curve, rad) {
    arr.push(new THREE.TubeGeometry(curve, 12, rad, 10, false));
  }

  const veinGeom = BufferGeometryUtils.mergeGeometries(veinSegments, false);

  // Calculate center using kidney body
  const bodyBox = new THREE.Box3();
  capsuleGeom.computeBoundingBox();
  bodyBox.union(capsuleGeom.boundingBox);
  cortexGeom.computeBoundingBox();
  bodyBox.union(cortexGeom.boundingBox);

  const center = new THREE.Vector3();
  bodyBox.getCenter(center);
  const size = new THREE.Vector3();
  bodyBox.getSize(size);

  console.log('Kidney Body Bounding Box:');
  console.log('  Min:', bodyBox.min.x.toFixed(3), bodyBox.min.y.toFixed(3), bodyBox.min.z.toFixed(3));
  console.log('  Max:', bodyBox.max.x.toFixed(3), bodyBox.max.y.toFixed(3), bodyBox.max.z.toFixed(3));
  console.log('  Center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3));
  console.log('  Size:', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3));

  // Target height: 3.2 units
  const targetScale = 3.2 / size.y;

  // Transform: center at origin, scale by targetScale
  const transform = new THREE.Matrix4()
    .makeScale(targetScale, targetScale, targetScale)
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));

  const allGeoms = [
    capsuleGeom, cortexGeom, columnsGeom, medullaGeom,
    papillaeGeom, calycesGeom, pelvisGeom, arteryGeom, veinGeom
  ];

  allGeoms.forEach(g => {
    g.applyMatrix4(transform);
    g.computeBoundingBox();
    g.computeVertexNormals();
  });

  // Scene assembly
  const kidneyScene = new THREE.Scene();
  kidneyScene.name = 'BioSphere_Repaired_Kidney';

  function addMesh(geom, name, color, roughness = 0.35, metalness = 0.08) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness,
      metalness,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geom, mat);
    m.name = name;
    kidneyScene.add(m);
    return m;
  }

  addMesh(capsuleGeom, 'renal-capsule', '#f8fafc', 0.25, 0.05);
  addMesh(cortexGeom, 'renal-cortex', '#991b1b', 0.42, 0.1);
  addMesh(columnsGeom, 'renal-columns', '#b91c1c', 0.42, 0.1);
  addMesh(medullaGeom, 'renal-medulla', '#581c87', 0.38, 0.12);
  addMesh(papillaeGeom, 'renal-papillae', '#f87171', 0.3, 0.1);
  addMesh(calycesGeom, 'major-calyces', '#fbbf24', 0.32, 0.1);
  addMesh(pelvisGeom, 'renal-pelvis', '#f59e0b', 0.32, 0.1);
  addMesh(arteryGeom, 'renal-artery', '#dc2626', 0.3, 0.15);
  addMesh(veinGeom, 'renal-vein', '#2563eb', 0.3, 0.15);

  // Nephron micro unit
  const nephronGroup = new THREE.Group();
  nephronGroup.name = 'nephron-unit';
  const bowmanMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.15 })
  );
  bowmanMesh.name = 'glomerulus-bowmans-capsule';
  bowmanMesh.position.set(-0.8, 1.2, 0);
  nephronGroup.add(bowmanMesh);

  const pctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.8, 1.0, 0),
    new THREE.Vector3(-0.5, 0.8, 0.3),
    new THREE.Vector3(-0.7, 0.5, -0.2),
    new THREE.Vector3(-0.4, 0.3, 0.1),
    new THREE.Vector3(-0.3, 0.0, 0)
  ]);
  const pctMesh = new THREE.Mesh(
    new THREE.TubeGeometry(pctCurve, 32, 0.08, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.1 })
  );
  pctMesh.name = 'proximal-convoluted-tubule';
  nephronGroup.add(pctMesh);

  const henleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.0, 0),
    new THREE.Vector3(-0.25, -0.8, 0.05),
    new THREE.Vector3(-0.2, -1.3, 0),
    new THREE.Vector3(-0.1, -1.3, 0),
    new THREE.Vector3(-0.05, -0.8, -0.05),
    new THREE.Vector3(0.0, 0.0, 0)
  ]);
  const henleMesh = new THREE.Mesh(
    new THREE.TubeGeometry(henleCurve, 40, 0.05, 12, false),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.35, metalness: 0.1 })
  );
  henleMesh.name = 'loop-of-henle';
  nephronGroup.add(henleMesh);

  const dctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0),
    new THREE.Vector3(0.1, 0.4, -0.2),
    new THREE.Vector3(-0.1, 0.7, 0.1),
    new THREE.Vector3(0.2, 0.9, 0),
    new THREE.Vector3(0.3, 1.1, 0)
  ]);
  const dctMesh = new THREE.Mesh(
    new THREE.TubeGeometry(dctCurve, 32, 0.07, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35, metalness: 0.1 })
  );
  dctMesh.name = 'distal-convoluted-tubule';
  nephronGroup.add(dctMesh);

  const cdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.3, 1.3, 0),
    new THREE.Vector3(0.3, 0.5, 0),
    new THREE.Vector3(0.3, -0.5, 0),
    new THREE.Vector3(0.3, -1.5, 0)
  ]);
  const cdMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cdCurve, 24, 0.12, 12, false),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.1 })
  );
  cdMesh.name = 'collecting-duct';
  nephronGroup.add(cdMesh);

  kidneyScene.add(nephronGroup);

  console.log('Exporting repaired kidney GLB...');
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise((res, rej) => {
    exporter.parse(
      kidneyScene,
      (gltf) => res(Buffer.from(gltf)),
      (err) => rej(err),
      { binary: true }
    );
  });

  const pubPath = 'public/models/learning-lab/kidney-biomedical.glb';
  const distPath = 'dist/models/learning-lab/kidney-biomedical.glb';

  fs.writeFileSync(pubPath, glbBuffer);
  fs.writeFileSync(distPath, glbBuffer);

  console.log(`Successfully exported repaired kidney GLB to ${pubPath} and ${distPath} (${(glbBuffer.length / 1024).toFixed(1)} KB)`);
}

buildRepairedKidney().catch(console.error);

