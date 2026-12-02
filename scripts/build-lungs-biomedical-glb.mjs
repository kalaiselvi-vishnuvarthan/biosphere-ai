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

console.log('[Lungs Builder] Starting generation of BIO-008 Human Lungs biomedical 3D model...');

// Colors matching medical standard pulmonary anatomy
const LUNG_PINK = '#f472b6';      // Healthy aerated pulmonary parenchyma
const LUNG_TISSUE = '#fb7185';    // Visceral pleura / lobar parenchyma
const TRACHEA_CART = '#e2e8f0';   // Hyaline cartilage rings (pearl white)
const AIRWAY_BLUE = '#06b6d4';    // Bronchial lumen / tree
const PULM_ARTERY = '#3b82f6';    // Deoxygenated pulmonary arteries (blue)
const PULM_VEIN = '#ef4444';      // Oxygenated pulmonary veins (red)

function createDeformedHemisphereLobe(options) {
  // Generate high-resolution parametric lobe geometry with anatomical fissures & contours
  const {
    radius = 1.0,
    widthSegments = 36,
    heightSegments = 36,
    scale = [1, 1, 1],
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    isLeft = false,
    lobeType = 'superior', // 'superior', 'middle', 'inferior'
    color = LUNG_PINK
  } = options;

  const geo = new THREE.SphereGeometry(radius, widthSegments, heightSegments);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Costal surface (lateral) is convex, mediastinal surface (medial) is flatter/concave
    const isMedial = isLeft ? (v.x < 0) : (v.x > 0);

    // Anatomical shaping based on lobe type
    if (lobeType === 'superior') {
      // Conical apex tapering superiorly
      if (v.y > 0) {
        const t = v.y / radius;
        v.x *= (1 - 0.45 * t);
        v.z *= (1 - 0.45 * t);
      }
      // Inferior fissure cut
      if (v.y < -0.1) {
        v.y = -0.1 + (v.y + 0.1) * 0.25;
      }
      // Left lung cardiac notch & lingula
      if (isLeft && v.y < 0.2 && v.y > -0.3 && v.z > 0 && v.x < 0.2) {
        // Deep anterior indentation for apex of heart
        v.x += 0.35 * Math.sin(Math.PI * (v.y + 0.3) / 0.5);
      }
    } else if (lobeType === 'middle') {
      // Right middle lobe is an anterior wedge bounded by horizontal & oblique fissures
      v.z = Math.max(-0.2 * radius, v.z);
      if (v.y > 0.1) v.y = 0.1;
      if (v.y < -0.2) v.y = -0.2;
      v.y *= 0.85;
    } else if (lobeType === 'inferior') {
      // Massive posterior-basal lobe with concave diaphragmatic base
      if (v.y < -0.4) {
        // Diaphragmatic concavity
        const distFromCenter = Math.sqrt(v.x * v.x + v.z * v.z);
        v.y += 0.35 * (1 - distFromCenter / radius);
      }
      // Oblique fissure sloping downward anteriorly
      if (v.y > 0.1 && v.z > 0) {
        v.y *= 0.6;
      }
    }

    // Medial cardiac/hilum impression
    if (isMedial) {
      v.x *= 0.72; // Flattened medial face
    }

    // Natural biological surface micro-contouring
    const bump = Math.sin(v.x * 6) * Math.cos(v.y * 6) * Math.sin(v.z * 6) * 0.035;
    v.addScaledVector(v.clone().normalize(), bump);

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(...scale);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return mesh;
}

function buildTracheobronchialTree() {
  const group = new THREE.Group();
  group.name = 'tracheobronchial-tree';

  // 1. Trachea with cartilaginous rings
  const tracheaLength = 1.1;
  const tracheaRadius = 0.14;
  const tracheaGeo = new THREE.CylinderGeometry(tracheaRadius, tracheaRadius, tracheaLength, 24, 24);
  const pos = tracheaGeo.attributes.position;
  // Corrugate rings
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const ring = Math.sin(y * 45) * 0.012;
    pos.setX(i, pos.getX(i) * (1 + ring));
    pos.setZ(i, pos.getZ(i) * (1 + ring));
  }
  tracheaGeo.computeVertexNormals();
  const tracheaMat = new THREE.MeshStandardMaterial({ color: TRACHEA_CART, roughness: 0.35, metalness: 0.15 });
  const trachea = new THREE.Mesh(tracheaGeo, tracheaMat);
  trachea.position.set(0, 1.25, 0.05);
  trachea.name = 'trachea';
  group.add(trachea);

  // 2. Carina (Tracheal bifurcation)
  const carinaGeo = new THREE.SphereGeometry(0.16, 16, 16);
  carinaGeo.scale(1.2, 0.8, 1.0);
  const carina = new THREE.Mesh(carinaGeo, tracheaMat);
  carina.position.set(0, 0.7, 0.05);
  carina.name = 'carina';
  group.add(carina);

  // 3. Right Main Bronchus (shorter 2.5cm, wider, steeper 25° angle)
  const rightBronchusCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.7, 0.05),
    new THREE.Vector3(0.22, 0.52, 0.02),
    new THREE.Vector3(0.48, 0.32, -0.05)
  ]);
  const rightBronchusGeo = new THREE.TubeGeometry(rightBronchusCurve, 16, 0.11, 14, false);
  const bronchusMat = new THREE.MeshStandardMaterial({ color: AIRWAY_BLUE, roughness: 0.4, metalness: 0.1 });
  const rightBronchus = new THREE.Mesh(rightBronchusGeo, bronchusMat);
  rightBronchus.name = 'right-main-bronchus';
  group.add(rightBronchus);

  // 4. Left Main Bronchus (longer 5cm, narrower, more horizontal 45° angle)
  const leftBronchusCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.7, 0.05),
    new THREE.Vector3(-0.30, 0.50, 0.02),
    new THREE.Vector3(-0.65, 0.30, -0.05)
  ]);
  const leftBronchusGeo = new THREE.TubeGeometry(leftBronchusCurve, 20, 0.09, 14, false);
  const leftBronchus = new THREE.Mesh(leftBronchusGeo, bronchusMat);
  leftBronchus.name = 'left-main-bronchus';
  group.add(leftBronchus);

  // 5. Lobar & Segmental Secondary/Tertiary Bronchi
  const lobarBranches = [
    // Right Superior Lobar Bronchus
    { name: 'right-superior-lobar-bronchus', points: [[0.48, 0.32, -0.05], [0.65, 0.60, 0.08], [0.82, 0.85, 0.15]], radius: 0.065 },
    // Right Middle Lobar Bronchus
    { name: 'right-middle-lobar-bronchus', points: [[0.48, 0.32, -0.05], [0.75, 0.22, 0.22], [0.95, 0.10, 0.35]], radius: 0.055 },
    // Right Inferior Lobar Bronchus
    { name: 'right-inferior-lobar-bronchus', points: [[0.48, 0.32, -0.05], [0.65, 0.05, -0.15], [0.82, -0.35, -0.25]], radius: 0.070 },
    // Left Superior Lobar Bronchus
    { name: 'left-superior-lobar-bronchus', points: [[-0.65, 0.30, -0.05], [-0.85, 0.58, 0.10], [-1.05, 0.82, 0.18]], radius: 0.065 },
    // Left Inferior Lobar Bronchus
    { name: 'left-inferior-lobar-bronchus', points: [[-0.65, 0.30, -0.05], [-0.85, 0.05, -0.18], [-1.02, -0.35, -0.28]], radius: 0.070 },
  ];

  lobarBranches.forEach(b => {
    const curve = new THREE.CatmullRomCurve3(b.points.map(p => new THREE.Vector3(...p)));
    const geo = new THREE.TubeGeometry(curve, 16, b.radius, 12, false);
    const m = new THREE.Mesh(geo, bronchusMat);
    m.name = b.name;
    group.add(m);
  });

  return group;
}

function buildPulmonaryVasculature() {
  const group = new THREE.Group();
  group.name = 'pulmonary-vasculature';

  const arteryMat = new THREE.MeshStandardMaterial({ color: PULM_ARTERY, roughness: 0.35, metalness: 0.15 });
  const veinMat = new THREE.MeshStandardMaterial({ color: PULM_VEIN, roughness: 0.35, metalness: 0.15 });

  // Main Pulmonary Trunk & Arteries (Deoxygenated blue blood to lungs)
  const rightArteryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.42, 0.22),
    new THREE.Vector3(0.35, 0.38, 0.12),
    new THREE.Vector3(0.68, 0.28, 0.02)
  ]);
  const rightArtery = new THREE.Mesh(new THREE.TubeGeometry(rightArteryCurve, 14, 0.08, 12, false), arteryMat);
  rightArtery.name = 'right-pulmonary-artery';
  group.add(rightArtery);

  const leftArteryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.42, 0.22),
    new THREE.Vector3(-0.35, 0.38, 0.12),
    new THREE.Vector3(-0.72, 0.28, 0.02)
  ]);
  const leftArtery = new THREE.Mesh(new THREE.TubeGeometry(leftArteryCurve, 14, 0.08, 12, false), arteryMat);
  leftArtery.name = 'left-pulmonary-artery';
  group.add(leftArtery);

  // Pulmonary Veins (Oxygenated red blood returning to heart)
  const veinBranches = [
    { name: 'right-superior-pulmonary-vein', pts: [[0.70, 0.15, 0.12], [0.38, 0.10, 0.18], [0.05, 0.08, 0.22]] },
    { name: 'right-inferior-pulmonary-vein', pts: [[0.72, -0.08, -0.05], [0.40, -0.05, 0.10], [0.08, 0.02, 0.18]] },
    { name: 'left-superior-pulmonary-vein', pts: [[-0.72, 0.15, 0.12], [-0.38, 0.10, 0.18], [-0.05, 0.08, 0.22]] },
    { name: 'left-inferior-pulmonary-vein', pts: [[-0.74, -0.08, -0.05], [-0.40, -0.05, 0.10], [-0.08, 0.02, 0.18]] }
  ];

  veinBranches.forEach(vb => {
    const curve = new THREE.CatmullRomCurve3(vb.pts.map(p => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.065, 12, false), veinMat);
    m.name = vb.name;
    group.add(m);
  });

  return group;
}

function buildAlveolarMicroscopicUnit() {
  const group = new THREE.Group();
  group.name = 'alveolar-sac-cluster';

  // High-magnification cluster of 18 spherical alveoli with capillary web
  const sacMat = new THREE.MeshStandardMaterial({
    color: '#fed7aa',
    roughness: 0.45,
    metalness: 0.05,
    transparent: true,
    opacity: 0.92
  });

  const capArteryMat = new THREE.MeshStandardMaterial({ color: PULM_ARTERY, roughness: 0.3 });
  const capVeinMat = new THREE.MeshStandardMaterial({ color: PULM_VEIN, roughness: 0.3 });

  // Terminal bronchiole tube feeding the acinus
  const terminalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.8, 0),
    new THREE.Vector3(0, 0.35, 0),
    new THREE.Vector3(0, 0, 0)
  ]);
  const terminal = new THREE.Mesh(new THREE.TubeGeometry(terminalCurve, 16, 0.14, 16, false), new THREE.MeshStandardMaterial({ color: AIRWAY_BLUE, roughness: 0.4 }));
  terminal.name = 'terminal-bronchiole';
  group.add(terminal);

  // Alveoli grape-like spherical cluster
  const alveoliPositions = [
    [0.22, -0.15, 0.18], [-0.22, -0.15, 0.18], [0.0, -0.22, -0.25],
    [0.32, -0.38, -0.05], [-0.32, -0.38, -0.05], [0.0, -0.42, 0.32],
    [0.25, -0.62, 0.22], [-0.25, -0.62, 0.22], [0.38, -0.58, -0.18],
    [-0.38, -0.58, -0.18], [0.0, -0.72, -0.28], [0.0, -0.80, 0.15],
    [0.20, -0.92, -0.10], [-0.20, -0.92, -0.10], [0.15, -1.05, 0.18],
    [-0.15, -1.05, 0.18], [0.0, -1.18, -0.05], [0.0, -1.25, 0.12]
  ];

  alveoliPositions.forEach((pos, idx) => {
    const geo = new THREE.SphereGeometry(0.16 + (idx % 3) * 0.02, 18, 18);
    const m = new THREE.Mesh(geo, sacMat);
    m.position.set(...pos);
    m.name = `alveolus-sac-${idx + 1}`;
    group.add(m);

    // Capillary rings wrapping alveolus
    const ringGeo = new THREE.TorusGeometry(0.17 + (idx % 3) * 0.02, 0.012, 8, 20);
    const ringMat = idx % 2 === 0 ? capArteryMat : capVeinMat;
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(...pos);
    ring.rotation.set((idx * 45) * Math.PI / 180, (idx * 30) * Math.PI / 180, 0);
    ring.name = `alveolar-capillary-${idx + 1}`;
    group.add(ring);
  });

  // Scale and offset alveolar unit so it can be isolated in Microscopic/Acinar View
  group.scale.set(0.65, 0.65, 0.65);
  group.position.set(0, -2.5, 0); // Positioned for hierarchy level switching
  return group;
}

async function exportLungsModel() {
  const scene = new THREE.Scene();

  // -------------------------------------------------------------------------
  // 1. RIGHT LUNG (3 Lobes: Superior, Middle, Inferior)
  // -------------------------------------------------------------------------
  const rightSuperiorLobe = createDeformedHemisphereLobe({
    radius: 0.62,
    scale: [0.95, 1.25, 0.90],
    position: [0.82, 0.52, 0.02],
    isLeft: false,
    lobeType: 'superior',
    color: '#f472b6' // pink
  });
  rightSuperiorLobe.name = 'right-superior-lobe';
  scene.add(rightSuperiorLobe);

  const rightMiddleLobe = createDeformedHemisphereLobe({
    radius: 0.55,
    scale: [0.98, 0.72, 1.05],
    position: [0.88, 0.05, 0.18],
    isLeft: false,
    lobeType: 'middle',
    color: '#fb7185' // rose
  });
  rightMiddleLobe.name = 'right-middle-lobe';
  scene.add(rightMiddleLobe);

  const rightInferiorLobe = createDeformedHemisphereLobe({
    radius: 0.72,
    scale: [1.02, 1.15, 1.10],
    position: [0.86, -0.45, -0.08],
    isLeft: false,
    lobeType: 'inferior',
    color: '#f43f5e' // deep rose
  });
  rightInferiorLobe.name = 'right-inferior-lobe';
  scene.add(rightInferiorLobe);

  // -------------------------------------------------------------------------
  // 2. LEFT LUNG (2 Lobes: Superior with Cardiac Notch + Inferior)
  // -------------------------------------------------------------------------
  const leftSuperiorLobe = createDeformedHemisphereLobe({
    radius: 0.66,
    scale: [0.92, 1.35, 0.94],
    position: [-0.85, 0.42, 0.05],
    isLeft: true,
    lobeType: 'superior',
    color: '#ec4899' // pink-magenta
  });
  leftSuperiorLobe.name = 'left-superior-lobe';
  scene.add(leftSuperiorLobe);

  const leftInferiorLobe = createDeformedHemisphereLobe({
    radius: 0.74,
    scale: [0.96, 1.18, 1.08],
    position: [-0.86, -0.42, -0.06],
    isLeft: true,
    lobeType: 'inferior',
    color: '#db2777' // magenta
  });
  leftInferiorLobe.name = 'left-inferior-lobe';
  scene.add(leftInferiorLobe);

  // -------------------------------------------------------------------------
  // 3. CENTRAL TRACHEOBRONCHIAL TREE
  // -------------------------------------------------------------------------
  const airwayTree = buildTracheobronchialTree();
  scene.add(airwayTree);

  // -------------------------------------------------------------------------
  // 4. PULMONARY VASCULATURE (Arteries & Veins)
  // -------------------------------------------------------------------------
  const vasculature = buildPulmonaryVasculature();
  scene.add(vasculature);

  // -------------------------------------------------------------------------
  // 5. MICROSCOPIC ALVEOLAR ACINAR UNIT
  // -------------------------------------------------------------------------
  const alveolarUnit = buildAlveolarMicroscopicUnit();
  scene.add(alveolarUnit);

  // Center entire scene to origin (0, 0, 0)
  const box = new THREE.Box3().setFromObject(scene);
  const center = new THREE.Vector3();
  box.getCenter(center);
  console.log('[Lungs Builder] Computed model center:', center);

  // Export to GLB
  const outputPath = path.resolve('public/models/learning-lab/lungs-biomedical.glb');
  console.log('[Lungs Builder] Exporting scene to GLB binary at:', outputPath);

  const exporter = new GLTFExporter();
  exporter.parse(
    scene,
    (glbBuffer) => {
      fs.writeFileSync(outputPath, Buffer.from(glbBuffer));
      const stats = fs.statSync(outputPath);
      console.log(`[Lungs Builder] SUCCESS! Generated lungs-biomedical.glb: ${(stats.size / 1024).toFixed(1)} KB`);
    },
    (err) => {
      console.error('[Lungs Builder] Export failed:', err);
    },
    { binary: true }
  );
}

exportLungsModel().catch(console.error);

