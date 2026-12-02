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

console.log('[Liver Builder] Initializing Three.js scene for BIO-009 Human Liver...');

const exportScene = new THREE.Scene();
exportScene.name = 'BioSphere_BIO009_HumanLiver';

// ---------------------------------------------------------------------------
// 1. GROSS ANATOMY: Hepatic Lobes (Anterior & Diaphragmatic Surfaces)
// ---------------------------------------------------------------------------

// A. Right Lobe (Lobus hepatis dexter) - Massive convex dome
{
  const geo = new THREE.SphereGeometry(1.0, 32, 24);
  geo.scale(1.35, 0.95, 1.1);
  geo.translate(0.55, 0.1, 0.0);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#9a3412', // Deep hepatic reddish-brown
    roughness: 0.42,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'right-lobe';
  exportScene.add(mesh);
  console.log('✓ Added right-lobe');
}

// B. Left Lobe (Lobus hepatis sinister) - Flattened wedge tapering to the left
{
  const geo = new THREE.ConeGeometry(0.75, 1.25, 28);
  geo.rotateZ(Math.PI / 2.3);
  geo.scale(1.15, 0.55, 0.9);
  geo.translate(-0.85, 0.05, 0.12);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#b45309', // Warm hepatic parenchymal amber-brown
    roughness: 0.42,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'left-lobe';
  exportScene.add(mesh);
  console.log('✓ Added left-lobe');
}

// C. Caudate Lobe (Lobus caudatus / Spigelian lobe) - Posterosuperior between IVC and fissure for ligamentum venosum
{
  const geo = new THREE.CylinderGeometry(0.22, 0.28, 0.5, 20);
  geo.scale(1.2, 0.9, 0.9);
  geo.translate(0.18, 0.38, -0.65);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#c2410c',
    roughness: 0.45,
    metalness: 0.06,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'caudate-lobe';
  exportScene.add(mesh);
  console.log('✓ Added caudate-lobe');
}

// D. Quadrate Lobe (Lobus quadratus) - Posteroinferior between gallbladder fossa and fissure for ligamentum teres
{
  const geo = new THREE.BoxGeometry(0.42, 0.38, 0.52);
  geo.translate(0.12, -0.42, -0.25);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#ea580c',
    roughness: 0.45,
    metalness: 0.06,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'quadrate-lobe';
  exportScene.add(mesh);
  console.log('✓ Added quadrate-lobe');
}

// ---------------------------------------------------------------------------
// 2. PERITONEAL LIGAMENTS & BARE AREA (Area Nuda)
// ---------------------------------------------------------------------------

// A. Falciform Ligament (Ligamentum falciforme) - Sickle-shaped sagittal peritoneal reflection
{
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.85);
  shape.quadraticCurveTo(0.1, 0.4, 0.05, -0.55);
  shape.lineTo(-0.05, -0.55);
  shape.quadraticCurveTo(0.0, 0.4, -0.05, 0.85);
  shape.closePath();

  const extrudeSettings = { depth: 0.45, bevelEnabled: false };
  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.rotateY(-Math.PI / 2);
  geo.translate(-0.04, 0.05, 0.55);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    transparent: true,
    opacity: 0.82,
    roughness: 0.25,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'falciform-ligament';
  exportScene.add(mesh);
  console.log('✓ Added falciform-ligament');
}

// B. Ligamentum Teres Hepatis (Round Ligament / Obliterated Left Umbilical Vein)
{
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.55, 0.65),
    new THREE.Vector3(0.04, -0.48, 0.25),
    new THREE.Vector3(0.08, -0.32, -0.15),
  ]);
  const geo = new THREE.TubeGeometry(curve, 20, 0.042, 12, false);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    roughness: 0.35,
    metalness: 0.1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ligamentum-teres';
  exportScene.add(mesh);
  console.log('✓ Added ligamentum-teres');
}

// C. Bare Area of Liver (Area nuda hepatis) - Non-peritoneal diaphragmatic surface
{
  const geo = new THREE.CylinderGeometry(0.55, 0.68, 0.22, 24, 1, false, 0, Math.PI);
  geo.rotateX(Math.PI / 2);
  geo.translate(0.58, 0.62, -0.68);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#7c2d12', // Rough non-peritoneal diaphragmatic connective tissue
    roughness: 0.75,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'bare-area';
  exportScene.add(mesh);
  console.log('✓ Added bare-area');
}

// ---------------------------------------------------------------------------
// 3. VISCERAL SURFACE & PORTA HEPATIS (The Hepatic Portal Triad & Gallbladder)
// ---------------------------------------------------------------------------

// A. Gallbladder (Vesica biliaris) - Fundus, Body, Infundibulum & Neck
{
  // Pear-shaped reservoir
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, -0.72, 0.18),  // Fundus (projects beyond inferior liver margin)
    new THREE.Vector3(0.34, -0.54, 0.02),  // Body
    new THREE.Vector3(0.28, -0.36, -0.12), // Infundibulum (Hartmann's pouch)
    new THREE.Vector3(0.22, -0.24, -0.22), // Neck
  ]);
  const geo = new THREE.TubeGeometry(curve, 24, 0.14, 16, false);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: '#15803d', // Characteristic emerald/olive bile pigment green
    roughness: 0.32,
    metalness: 0.15,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'gallbladder';
  exportScene.add(mesh);
  console.log('✓ Added gallbladder');
}

// B. Biliary Ductal System: Cystic Duct, Common Hepatic Duct, and Common Bile Duct (Ductus choledochus)
{
  const cysticCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, -0.24, -0.22), // From gallbladder neck
    new THREE.Vector3(0.18, -0.18, -0.28),
    new THREE.Vector3(0.12, -0.22, -0.32), // Junction with Common Hepatic Duct
  ]);
  const cysticGeo = new THREE.TubeGeometry(cysticCurve, 16, 0.038, 10, false);

  const cbdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, -0.22, -0.32), // Confluence
    new THREE.Vector3(0.10, -0.55, -0.36),
    new THREE.Vector3(0.08, -0.88, -0.40), // Descending to ampulla of Vater / duodenum
  ]);
  const cbdGeo = new THREE.TubeGeometry(cbdCurve, 20, 0.048, 12, false);

  const biliaryGroup = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.35, metalness: 0.1 });

  const cMesh = new THREE.Mesh(cysticGeo, mat);
  const dMesh = new THREE.Mesh(cbdGeo, mat);
  biliaryGroup.add(cMesh);
  biliaryGroup.add(dMesh);

  // Hepatic ducts entering porta hepatis
  const lhdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, -0.12, -0.34),
    new THREE.Vector3(0.12, -0.22, -0.32),
  ]);
  const rhdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.15, -0.32),
    new THREE.Vector3(0.12, -0.22, -0.32),
  ]);
  biliaryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lhdCurve, 12, 0.034, 8, false), mat));
  biliaryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rhdCurve, 12, 0.034, 8, false), mat));

  biliaryGroup.name = 'common-bile-duct';
  exportScene.add(biliaryGroup);
  console.log('✓ Added common-bile-duct');
}

// C. Hepatic Portal Vein (Vena portae hepatis) - 75% of liver blood supply (nutrient-rich, deoxygenated)
{
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, -0.85, -0.45),
    new THREE.Vector3(0.08, -0.52, -0.40),
    new THREE.Vector3(0.12, -0.26, -0.36), // Porta hepatis bifurcation
  ]);
  const leftBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, -0.26, -0.36),
    new THREE.Vector3(-0.18, -0.16, -0.38),
    new THREE.Vector3(-0.45, -0.12, -0.32),
  ]);
  const rightBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, -0.26, -0.36),
    new THREE.Vector3(0.38, -0.20, -0.35),
    new THREE.Vector3(0.68, -0.16, -0.28),
  ]);

  const mat = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.38, metalness: 0.12 });
  const portalGroup = new THREE.Group();
  portalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 20, 0.085, 14, false), mat));
  portalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(leftBranch, 16, 0.065, 12, false), mat));
  portalGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rightBranch, 16, 0.068, 12, false), mat));

  portalGroup.name = 'hepatic-portal-vein';
  exportScene.add(portalGroup);
  console.log('✓ Added hepatic-portal-vein');
}

// D. Proper Hepatic Artery (Arteria hepatica propria) - 25% of liver blood supply (oxygenated)
{
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -0.82, -0.38),
    new THREE.Vector3(0.06, -0.48, -0.32),
    new THREE.Vector3(0.10, -0.24, -0.30),
  ]);
  const leftBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.10, -0.24, -0.30),
    new THREE.Vector3(-0.15, -0.14, -0.32),
    new THREE.Vector3(-0.42, -0.10, -0.26),
  ]);
  const rightBranch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.10, -0.24, -0.30),
    new THREE.Vector3(0.35, -0.18, -0.29),
    new THREE.Vector3(0.65, -0.14, -0.22),
  ]);

  const mat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35, metalness: 0.12 });
  const arteryGroup = new THREE.Group();
  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 18, 0.045, 12, false), mat));
  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(leftBranch, 14, 0.035, 10, false), mat));
  arteryGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rightBranch, 14, 0.038, 10, false), mat));

  arteryGroup.name = 'hepatic-artery';
  exportScene.add(arteryGroup);
  console.log('✓ Added hepatic-artery');
}

// E. Inferior Vena Cava (Vena cava inferior) & Hepatic Veins (Venous drainage)
{
  // Large vertical retrohepatic IVC
  const ivcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.85, -0.72),
    new THREE.Vector3(0.30, 0.0, -0.74),
    new THREE.Vector3(0.28, 0.85, -0.72), // Passing through diaphragm to right atrium
  ]);
  const ivcGeo = new THREE.TubeGeometry(ivcCurve, 24, 0.13, 16, false);
  const ivcMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.38, metalness: 0.12 });
  const ivcMesh = new THREE.Mesh(ivcGeo, ivcMat);
  ivcMesh.name = 'inferior-vena-cava';
  exportScene.add(ivcMesh);

  // Left, Middle & Right Hepatic Veins draining into IVC
  const rhvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.65, 0.32, -0.42),
    new THREE.Vector3(0.38, 0.52, -0.65),
    new THREE.Vector3(0.28, 0.58, -0.72),
  ]);
  const mhvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.38, -0.32),
    new THREE.Vector3(0.25, 0.56, -0.62),
    new THREE.Vector3(0.28, 0.62, -0.72),
  ]);
  const lhvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.28, -0.38),
    new THREE.Vector3(0.12, 0.54, -0.66),
    new THREE.Vector3(0.28, 0.65, -0.72),
  ]);

  const hvGroup = new THREE.Group();
  const hvMat = new THREE.MeshStandardMaterial({ color: '#60a5fa', roughness: 0.35, metalness: 0.1 });
  hvGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rhvCurve, 16, 0.055, 12, false), hvMat));
  hvGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mhvCurve, 16, 0.052, 12, false), hvMat));
  hvGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lhvCurve, 16, 0.048, 12, false), hvMat));

  hvGroup.name = 'hepatic-veins';
  exportScene.add(hvGroup);
  console.log('✓ Added inferior-vena-cava and hepatic-veins');
}

// ---------------------------------------------------------------------------
// 4. MICROSCOPIC FUNCTIONAL UNIT: Classical Hepatic Lobule (Hexagonal Prism)
// ---------------------------------------------------------------------------
{
  const lobuleGroup = new THREE.Group();
  lobuleGroup.position.set(-1.85, -0.85, 0.35); // Anchored as microscopic detail model
  lobuleGroup.scale.set(0.65, 0.65, 0.65);

  // Hexagonal prism base of hepatocytes
  const hexShape = new THREE.Shape();
  const hexRadius = 0.55;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x = hexRadius * Math.cos(angle);
    const y = hexRadius * Math.sin(angle);
    if (i === 0) hexShape.moveTo(x, y);
    else hexShape.lineTo(x, y);
  }
  hexShape.closePath();

  const hexExtrude = { depth: 0.55, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 };
  const hexGeo = new THREE.ExtrudeGeometry(hexShape, hexExtrude);
  hexGeo.rotateX(Math.PI / 2);
  hexGeo.translate(0, 0.275, 0);
  hexGeo.computeVertexNormals();

  const hexMat = new THREE.MeshStandardMaterial({
    color: '#ca8a04', // Hepatocyte cord plates
    roughness: 0.45,
    metalness: 0.05,
  });
  const hexMesh = new THREE.Mesh(hexGeo, hexMat);
  lobuleGroup.add(hexMesh);

  // Central Vein in axis of lobule
  const cvGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.62, 16);
  const cvMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.3 });
  const cvMesh = new THREE.Mesh(cvGeo, cvMat);
  cvMesh.name = 'central-vein';
  lobuleGroup.add(cvMesh);

  // 6 Peripheral Portal Triads (Portal Venule, Hepatic Arteriole, Bile Ductule)
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = hexRadius * Math.cos(angle);
    const pz = hexRadius * Math.sin(angle);

    const triadGroup = new THREE.Group();
    triadGroup.position.set(px, 0, pz);

    // Portal venule (blue)
    const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.6, 10), new THREE.MeshStandardMaterial({ color: '#2563eb' }));
    pv.position.set(-0.03, 0, 0);
    triadGroup.add(pv);

    // Hepatic arteriole (red)
    const ha = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.6, 10), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    ha.position.set(0.03, 0, -0.02);
    triadGroup.add(ha);

    // Bile ductule (green)
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.6, 10), new THREE.MeshStandardMaterial({ color: '#22c55e' }));
    bd.position.set(0.01, 0, 0.04);
    triadGroup.add(bd);

    lobuleGroup.add(triadGroup);
  }

  lobuleGroup.name = 'hepatic-lobule';
  exportScene.add(lobuleGroup);
  console.log('✓ Added hepatic-lobule');
}

// ---------------------------------------------------------------------------
// 5. EXPORT TO BINARY GLB
// ---------------------------------------------------------------------------

const outPub = path.resolve('public/models/learning-lab/liver-biomedical.glb');
const outDist = path.resolve('dist/models/learning-lab/liver-biomedical.glb');

console.log('[Liver Builder] Exporting scene to binary GLB...');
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
    console.log('[Liver Builder] ALL LIVER MESHES GENERATED SUCCESSFULLY!');
  },
  (err) => {
    console.error('[Liver Builder] Export error:', err);
    process.exit(1);
  },
  { binary: true }
);

