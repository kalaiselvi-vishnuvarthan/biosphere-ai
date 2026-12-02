import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';
import path from 'path';

global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
};

console.log('[Kidney Builder] Initializing Three.js scene for BIO-010 Human Kidney...');

const exportScene = new THREE.Scene();
exportScene.name = 'BioSphere_BIO010_HumanKidney';

// ---------------------------------------------------------------------------
// 1. EXTERNAL GROSS ANATOMY & FIBROUS CAPSULE
// ---------------------------------------------------------------------------

// A. Renal Fibrous Capsule (Tunica fibrosa) - Classic bean-shaped organ (Ren)
// Right hemisphere / anterior half
{
  const shape = new THREE.Shape();
  // Classic reniform outline
  shape.moveTo(0, 1.25);
  shape.bezierCurveTo(0.95, 1.15, 1.15, 0.45, 1.05, 0.0);
  shape.bezierCurveTo(0.95, -0.65, 0.75, -1.15, 0.0, -1.25);
  shape.bezierCurveTo(-0.25, -1.15, -0.45, -0.75, -0.35, -0.35); // Medial Hilum concavity
  shape.bezierCurveTo(-0.25, 0.0, -0.35, 0.45, -0.45, 0.75);
  shape.bezierCurveTo(-0.35, 1.15, -0.15, 1.25, 0.0, 1.25);

  const extrudeSettings = {
    depth: 0.38,
    bevelEnabled: true,
    bevelSegments: 16,
    steps: 2,
    bevelSize: 0.28,
    bevelThickness: 0.28,
  };
  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.center();
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#991b1b', // Deep reddish-brown renal parenchyma
    roughness: 0.38,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'renal-cortex';
  exportScene.add(mesh);
  console.log('✓ Added renal-cortex');
}

// B. Fibrous Capsule (Translucent outer sheath)
{
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.28);
  shape.bezierCurveTo(0.98, 1.18, 1.18, 0.48, 1.08, 0.0);
  shape.bezierCurveTo(0.98, -0.68, 0.78, -1.18, 0.0, -1.28);
  shape.bezierCurveTo(-0.28, -1.18, -0.48, -0.78, -0.38, -0.35);
  shape.bezierCurveTo(-0.28, 0.0, -0.38, 0.48, -0.48, 0.78);
  shape.bezierCurveTo(-0.38, 1.18, -0.18, 1.28, 0.0, 1.28);

  const extrudeSettings = {
    depth: 0.42,
    bevelEnabled: true,
    bevelSegments: 16,
    bevelSize: 0.30,
    bevelThickness: 0.30,
  };
  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.center();
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    transparent: true,
    opacity: 0.45,
    roughness: 0.2,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'renal-capsule';
  exportScene.add(mesh);
  console.log('✓ Added renal-capsule');
}

// ---------------------------------------------------------------------------
// 2. INTERNAL CORONAL ANATOMY: Medullary Pyramids, Columns & Papillae
// ---------------------------------------------------------------------------

// A. 8 Striated Medullary Pyramids (Malpighian Pyramids)
{
  const pyramidsGroup = new THREE.Group();
  const pyramidMat = new THREE.MeshStandardMaterial({
    color: '#581c87', // Distinct deep purple-red medullary pyramids
    roughness: 0.45,
    metalness: 0.1,
  });

  // Array of pyramid centers radiating around renal sinus
  const pyramidConfigs = [
    { pos: [0.35, 0.75, 0.05], rot: -0.65, scale: [0.32, 0.45, 0.28] },
    { pos: [0.65, 0.45, 0.05], rot: -1.15, scale: [0.34, 0.48, 0.28] },
    { pos: [0.72, 0.05, 0.05], rot: -1.57, scale: [0.36, 0.50, 0.28] },
    { pos: [0.65, -0.35, 0.05], rot: -2.05, scale: [0.34, 0.48, 0.28] },
    { pos: [0.42, -0.72, 0.05], rot: -2.55, scale: [0.32, 0.45, 0.28] },
    { pos: [0.12, -0.85, 0.05], rot: -2.95, scale: [0.30, 0.42, 0.28] },
    { pos: [-0.05, 0.78, 0.05], rot: -0.25, scale: [0.28, 0.40, 0.28] },
  ];

  pyramidConfigs.forEach((cfg, i) => {
    const geo = new THREE.ConeGeometry(0.35, 0.65, 16);
    geo.rotateZ(cfg.rot);
    geo.scale(...cfg.scale);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, pyramidMat);
    mesh.position.set(...cfg.pos);
    mesh.name = `renal-pyramid-${i + 1}`;
    pyramidsGroup.add(mesh);
  });

  pyramidsGroup.name = 'renal-medulla';
  exportScene.add(pyramidsGroup);
  console.log('✓ Added renal-medulla (Malpighian Pyramids)');
}

// B. Renal Columns of Bertin (Cortical tissue arching between pyramids)
{
  const columnsGroup = new THREE.Group();
  const colMat = new THREE.MeshStandardMaterial({
    color: '#b91c1c',
    roughness: 0.4,
    metalness: 0.08,
  });

  const colPositions = [
    [0.52, 0.62, 0.05],
    [0.70, 0.26, 0.05],
    [0.70, -0.16, 0.05],
    [0.55, -0.55, 0.05],
    [0.28, -0.80, 0.05],
  ];

  colPositions.forEach((pos, i) => {
    const geo = new THREE.BoxGeometry(0.22, 0.38, 0.26);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, colMat);
    mesh.position.set(...pos);
    mesh.name = `renal-column-${i + 1}`;
    columnsGroup.add(mesh);
  });

  columnsGroup.name = 'renal-columns';
  exportScene.add(columnsGroup);
  console.log('✓ Added renal-columns of Bertin');
}

// C. Renal Papillae (Apices of pyramids dripping urine into minor calyces)
{
  const papillaeGroup = new THREE.Group();
  const papMat = new THREE.MeshStandardMaterial({
    color: '#f87171',
    roughness: 0.35,
    metalness: 0.1,
  });

  const papPositions = [
    [0.18, 0.52, 0.05],
    [0.35, 0.32, 0.05],
    [0.38, 0.05, 0.05],
    [0.35, -0.25, 0.05],
    [0.22, -0.52, 0.05],
    [0.05, -0.62, 0.05],
    [-0.02, 0.55, 0.05],
  ];

  papPositions.forEach((pos, i) => {
    const geo = new THREE.SphereGeometry(0.08, 12, 12);
    const mesh = new THREE.Mesh(geo, papMat);
    mesh.position.set(...pos);
    mesh.name = `renal-papilla-${i + 1}`;
    papillaeGroup.add(mesh);
  });

  papillaeGroup.name = 'renal-papillae';
  exportScene.add(papillaeGroup);
  console.log('✓ Added renal-papillae');
}

// ---------------------------------------------------------------------------
// 3. URINARY COLLECTING SYSTEM: Calyces, Renal Pelvis & Ureter
// ---------------------------------------------------------------------------

// A. Minor & Major Calyces
{
  const calycesGroup = new THREE.Group();
  const calyxMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24', // Urine collecting calyces gold/amber
    roughness: 0.32,
    metalness: 0.12,
  });

  // Minor calyces (cups cupping the papillae)
  const cupPositions = [
    [0.16, 0.50, 0.05],
    [0.32, 0.30, 0.05],
    [0.35, 0.05, 0.05],
    [0.32, -0.22, 0.05],
    [0.20, -0.48, 0.05],
    [0.04, -0.58, 0.05],
  ];

  cupPositions.forEach((pos) => {
    const geo = new THREE.CylinderGeometry(0.075, 0.045, 0.16, 12, 1, true);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, calyxMat);
    mesh.position.set(...pos);
    calycesGroup.add(mesh);
  });

  // Major calyces (Superior and Inferior trunks converging toward pelvis)
  const supCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.38, 0.05),
    new THREE.Vector3(0.12, 0.22, 0.04),
    new THREE.Vector3(-0.02, 0.08, 0.03),
  ]);
  const infCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, -0.35, 0.05),
    new THREE.Vector3(0.08, -0.18, 0.04),
    new THREE.Vector3(-0.02, -0.05, 0.03),
  ]);

  calycesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(supCurve, 14, 0.085, 12, false), calyxMat));
  calycesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(infCurve, 14, 0.085, 12, false), calyxMat));

  calycesGroup.name = 'major-calyces';
  exportScene.add(calycesGroup);
  console.log('✓ Added major-calyces');
}

// B. Renal Pelvis (Pelvis renalis) & Ureter
{
  const pelvisGroup = new THREE.Group();

  // Funnel-shaped pelvis
  const pelvisCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.05, 0.03),
    new THREE.Vector3(-0.16, -0.05, 0.02),
    new THREE.Vector3(-0.35, -0.22, 0.0), // Ureteropelvic junction (UPJ)
  ]);
  const pelvisGeo = new THREE.TubeGeometry(pelvisCurve, 16, 0.14, 16, false);
  const pelvisMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    roughness: 0.35,
    metalness: 0.1,
  });
  const pelvisMesh = new THREE.Mesh(pelvisGeo, pelvisMat);
  pelvisMesh.name = 'renal-pelvis';
  pelvisGroup.add(pelvisMesh);

  // Ureter descending toward bladder
  const ureterCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, -0.22, 0.0), // UPJ
    new THREE.Vector3(-0.42, -0.65, -0.02),
    new THREE.Vector3(-0.45, -1.25, -0.05),
    new THREE.Vector3(-0.48, -1.85, -0.08), // Retroperitoneal descent
  ]);
  const ureterGeo = new THREE.TubeGeometry(ureterCurve, 24, 0.065, 14, false);
  const ureterMat = new THREE.MeshStandardMaterial({
    color: '#ca8a04',
    roughness: 0.35,
    metalness: 0.1,
  });
  const ureterMesh = new THREE.Mesh(ureterGeo, ureterMat);
  ureterMesh.name = 'ureter';
  pelvisGroup.add(ureterMesh);

  pelvisGroup.name = 'renal-pelvis';
  exportScene.add(pelvisGroup);
  console.log('✓ Added renal-pelvis and ureter');
}

// ---------------------------------------------------------------------------
// 4. RENAL HILUM VASCULATURE: Renal Artery & Renal Vein
// ---------------------------------------------------------------------------

// A. Renal Artery (Arteria renalis) - 20-25% of cardiac output
{
  const arteryGroup = new THREE.Group();
  const artMat = new THREE.MeshStandardMaterial({
    color: '#ef4444', // High-pressure oxygenated arterial blood
    roughness: 0.32,
    metalness: 0.12,
  });

  const mainTrunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.15, 0.12, -0.08), // From abdominal aorta
    new THREE.Vector3(-0.65, 0.08, -0.05),
    new THREE.Vector3(-0.25, 0.05, -0.02), // Hilum entry
  ]);
  const antBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.25, 0.05, -0.02),
    new THREE.Vector3(0.08, 0.18, 0.04),
    new THREE.Vector3(0.38, 0.35, 0.06), // Interlobar arteries
  ]);
  const postBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.25, 0.05, -0.02),
    new THREE.Vector3(0.05, -0.12, 0.02),
    new THREE.Vector3(0.35, -0.28, 0.05),
  ]);

  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mainTrunk, 18, 0.075, 12, false), artMat));
  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antBranch, 16, 0.052, 10, false), artMat));
  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(postBranch, 16, 0.052, 10, false), artMat));

  arteryGroup.name = 'renal-artery';
  exportScene.add(arteryGroup);
  console.log('✓ Added renal-artery');
}

// B. Renal Vein (Vena renalis) - Venous outflow into IVC
{
  const veinGroup = new THREE.Group();
  const veinMat = new THREE.MeshStandardMaterial({
    color: '#3b82f6', // Filtered deoxygenated blood to IVC
    roughness: 0.35,
    metalness: 0.12,
  });

  const mainTrunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 0.18, 0.12),  // Emerging anterior to artery at hilum
    new THREE.Vector3(-0.65, 0.22, 0.15),
    new THREE.Vector3(-1.15, 0.25, 0.18), // Draining into IVC
  ]);
  const supTributary = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, 0.45, 0.10),
    new THREE.Vector3(0.05, 0.28, 0.11),
    new THREE.Vector3(-0.20, 0.18, 0.12),
  ]);
  const infTributary = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.30, -0.22, 0.08),
    new THREE.Vector3(0.02, -0.05, 0.10),
    new THREE.Vector3(-0.20, 0.18, 0.12),
  ]);

  veinGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mainTrunk, 18, 0.095, 14, false), veinMat));
  veinGroup.add(new THREE.Mesh(new THREE.TubeGeometry(supTributary, 16, 0.065, 10, false), veinMat));
  veinGroup.add(new THREE.Mesh(new THREE.TubeGeometry(infTributary, 16, 0.065, 10, false), veinMat));

  veinGroup.name = 'renal-vein';
  exportScene.add(veinGroup);
  console.log('✓ Added renal-vein');
}

// ---------------------------------------------------------------------------
// 5. MICROSCOPIC FUNCTIONAL NEPHRON UNIT (Glomerulus, Tubules & Henle's Loop)
// ---------------------------------------------------------------------------
{
  const nephronGroup = new THREE.Group();
  nephronGroup.position.set(1.75, 0.35, 0.15); // Lateral magnified educational display
  nephronGroup.scale.set(0.75, 0.75, 0.75);

  // 1. Bowman's Capsule & Glomerulus Capillary Tuft
  const bowmanGeo = new THREE.SphereGeometry(0.18, 16, 16, 0, Math.PI * 1.6);
  const bowmanMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const bowmanMesh = new THREE.Mesh(bowmanGeo, bowmanMat);
  nephronGroup.add(bowmanMesh);

  const glomTuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
  nephronGroup.add(glomTuft);

  // Afferent and Efferent arterioles
  const affArt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 8), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
  affArt.position.set(-0.12, 0.15, 0);
  affArt.rotateZ(0.4);
  nephronGroup.add(affArt);

  const effArt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 8), new THREE.MeshStandardMaterial({ color: '#b91c1c' }));
  effArt.position.set(-0.06, 0.18, 0);
  effArt.rotateZ(-0.3);
  nephronGroup.add(effArt);

  // 2. Proximal Convoluted Tubule (PCT) - Reabsorbs 65% water, NaCl, 100% glucose
  const pctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, -0.05, 0),
    new THREE.Vector3(0.28, 0.12, 0.08),
    new THREE.Vector3(0.42, 0.02, -0.05),
    new THREE.Vector3(0.35, -0.18, 0.05),
    new THREE.Vector3(0.24, -0.32, 0),
  ]);
  const pctMat = new THREE.MeshStandardMaterial({ color: '#fb923c', roughness: 0.35 });
  nephronGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pctCurve, 20, 0.038, 10, false), pctMat));

  // 3. Hairpin Loop of Henle (Descending thin limb & ascending thick limb)
  const henleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, -0.32, 0),      // Outer medulla boundary
    new THREE.Vector3(0.22, -0.75, 0),      // Descending thin limb (water reabsorption)
    new THREE.Vector3(0.18, -1.15, 0),      // Hairpin hairpin apex (1200 mOsm/L)
    new THREE.Vector3(0.12, -1.15, 0),
    new THREE.Vector3(0.08, -0.75, 0),      // Ascending thick limb (active Na-K-2Cl cotransport)
    new THREE.Vector3(0.05, -0.32, 0),
  ]);
  const henleMat = new THREE.MeshStandardMaterial({ color: '#a855f7', roughness: 0.35 });
  nephronGroup.add(new THREE.Mesh(new THREE.TubeGeometry(henleCurve, 28, 0.032, 10, false), henleMat));

  // 4. Distal Convoluted Tubule (DCT) - Aldosterone / PTH regulated
  const dctCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, -0.32, 0),
    new THREE.Vector3(-0.04, -0.15, 0.06),
    new THREE.Vector3(-0.12, 0.02, -0.04),
    new THREE.Vector3(-0.25, -0.12, 0.02),
  ]);
  const dctMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35 });
  nephronGroup.add(new THREE.Mesh(new THREE.TubeGeometry(dctCurve, 18, 0.034, 10, false), dctMat));

  // 5. Collecting Duct - ADH-regulated water reabsorption via aquaporins
  const cdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.25, -0.12, 0.02),
    new THREE.Vector3(-0.28, -0.45, 0.01),
    new THREE.Vector3(-0.30, -0.85, 0.0),
    new THREE.Vector3(-0.32, -1.35, 0.0), // Emptying at renal papilla
  ]);
  const cdMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 });
  nephronGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cdCurve, 20, 0.046, 12, false), cdMat));

  nephronGroup.name = 'nephron-unit';
  exportScene.add(nephronGroup);
  console.log('✓ Added nephron-unit (Glomerulus, PCT, Loop of Henle, DCT, Collecting Duct)');
}

// ---------------------------------------------------------------------------
// 6. EXPORT TO BINARY GLB
// ---------------------------------------------------------------------------

const outPub = path.resolve('public/models/learning-lab/kidney-biomedical.glb');
const outDist = path.resolve('dist/models/learning-lab/kidney-biomedical.glb');

console.log('[Kidney Builder] Exporting scene to binary GLB...');
const exporter = new GLTFExporter();
exporter.parse(
  exportScene,
  (glb) => {
    const buf = Buffer.from(glb);
    fs.writeFileSync(outPub, buf);
    console.log(`✓ Wrote ${(buf.length / 1024).toFixed(1)} KB to ${outPub}`);
    if (fs.existsSync('dist/models/learning-lab')) {
      fs.writeFileSync(outDist, buf);
      console.log(`✓ Wrote ${(buf.length / 1024).toFixed(1)} KB to ${outDist}`);
    }
    console.log('[Kidney Builder] ALL KIDNEY MESHES GENERATED SUCCESSFULLY!');
  },
  (err) => {
    console.error('[Kidney Builder] Export error:', err);
    process.exit(1);
  },
  { binary: true }
);

