import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';

global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
};

// ============================================================================
// 1. GENERATE BIO-006: SCIENTIFICALLY ACCURATE HUMAN SPERM CELL GLB
// ============================================================================

function createSpermCellGLB() {
  const scene = new THREE.Scene();

  // Helper to create spatulate human sperm head geometry
  function createSpatulateHeadGeometry(isAnteriorCap, scale = 1.0) {
    const widthSegments = 48;
    const heightSegments = 36;
    const geom = new THREE.SphereGeometry(1.0, widthSegments, heightSegments);
    const pos = geom.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Spatulate transformation:
      // Anterior (z > 0): flattened in Y (thickness), flared in X (width), tapered at apex
      // Posterior (z < 0): rounded oval meeting neck
      const zNorm = z; // -1 to 1
      const thicknessFactor = z > 0 ? (1.0 - z * 0.45) * 0.28 : 0.32;
      const widthFactor = z > 0 ? (1.0 + z * 0.2) * 0.42 : 0.38;
      const lengthFactor = 0.65;

      // Filter for anterior acrosome vs posterior nucleus
      if (isAnteriorCap && z < -0.05) {
        // Flatten posterior for cap
        z = -0.05;
      } else if (!isAnteriorCap && z > 0.08) {
        // Flatten anterior for nucleus core
        z = 0.08;
      }

      pos.setXYZ(
        i,
        x * widthFactor * scale,
        y * thicknessFactor * scale,
        (z * lengthFactor + 0.35) * scale
      );
    }

    geom.computeVertexNormals();
    return geom;
  }

  // 1. Acrosome Cap
  const acrosomeGeo = createSpatulateHeadGeometry(true, 1.0);
  const acrosomeMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
    name: 'Mat_Acrosome'
  });
  const acrosomeMesh = new THREE.Mesh(acrosomeGeo, acrosomeMat);
  acrosomeMesh.name = 'acrosome';
  scene.add(acrosomeMesh);

  // 2. Condensed Haploid Nucleus
  const nucleusGeo = createSpatulateHeadGeometry(false, 0.92);
  const nucleusMat = new THREE.MeshStandardMaterial({
    color: '#6366f1',
    roughness: 0.35,
    metalness: 0.2,
    name: 'Mat_Nucleus'
  });
  const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
  nucleusMesh.name = 'nucleus';
  scene.add(nucleusMesh);

  // 3. Plasma Membrane (Translucent outer bilayer envelope)
  const membraneGeo = createSpatulateHeadGeometry(false, 1.05);
  const membraneMat = new THREE.MeshStandardMaterial({
    color: '#e0f2fe',
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
    name: 'Mat_Membrane'
  });
  const membraneMesh = new THREE.Mesh(membraneGeo, membraneMat);
  membraneMesh.name = 'plasma-membrane';
  scene.add(membraneMesh);

  // 4. Connecting Piece / Neck
  const neckGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.22, 24);
  neckGeo.rotateX(Math.PI / 2);
  neckGeo.translate(0, 0, -0.12);
  neckGeo.computeVertexNormals();
  const neckMat = new THREE.MeshStandardMaterial({
    color: '#0284c7',
    roughness: 0.3,
    metalness: 0.15,
    name: 'Mat_Neck'
  });
  const neckMesh = new THREE.Mesh(neckGeo, neckMat);
  neckMesh.name = 'connecting-piece';
  scene.add(neckMesh);

  // 5. Mitochondrial Sheath (Midpiece)
  // Continuous helical coil wrapped around the axonemal core
  const midpieceLength = 1.1;
  const coilTurns = 24;
  const coilPointsCount = 280;
  const coilCurvePoints = [];
  for (let i = 0; i <= coilPointsCount; i++) {
    const t = i / coilPointsCount;
    const angle = t * Math.PI * 2 * coilTurns;
    const r = 0.11;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    const z = -0.24 - t * midpieceLength;
    coilCurvePoints.push(new THREE.Vector3(x, y, z));
  }
  const coilCurve = new THREE.CatmullRomCurve3(coilCurvePoints);
  const coilGeo = new THREE.TubeGeometry(coilCurve, 200, 0.026, 12, false);
  const coilMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    roughness: 0.28,
    metalness: 0.35,
    name: 'Mat_Mitochondria'
  });
  const coilMesh = new THREE.Mesh(coilGeo, coilMat);
  coilMesh.name = 'mitochondrial-sheath';
  scene.add(coilMesh);

  // 6. Midpiece inner core
  const midpieceCoreGeo = new THREE.CylinderGeometry(0.085, 0.08, midpieceLength, 24);
  midpieceCoreGeo.rotateX(Math.PI / 2);
  midpieceCoreGeo.translate(0, 0, -0.24 - midpieceLength / 2);
  midpieceCoreGeo.computeVertexNormals();
  const midpieceMat = new THREE.MeshStandardMaterial({
    color: '#d97706',
    roughness: 0.4,
    metalness: 0.2,
    name: 'Mat_MidpieceCore'
  });
  const midpieceCoreMesh = new THREE.Mesh(midpieceCoreGeo, midpieceMat);
  midpieceCoreMesh.name = 'midpiece';
  scene.add(midpieceCoreMesh);

  // 7. Axoneme (9+2 Microtubule Central Core running through flagellum)
  const flagellumTotalLength = 5.2;
  const axonemeGeo = new THREE.CylinderGeometry(0.04, 0.02, flagellumTotalLength, 20);
  axonemeGeo.rotateX(Math.PI / 2);
  axonemeGeo.translate(0, 0, -0.24 - flagellumTotalLength / 2);
  axonemeGeo.computeVertexNormals();
  const axonemeMat = new THREE.MeshStandardMaterial({
    color: '#10b981',
    roughness: 0.35,
    metalness: 0.2,
    name: 'Mat_Axoneme'
  });
  const axonemeMesh = new THREE.Mesh(axonemeGeo, axonemeMat);
  axonemeMesh.name = 'axoneme';
  scene.add(axonemeMesh);

  // 8. Principal Piece of Flagellum (Enclosed by fibrous sheath)
  const principalLength = 3.6;
  const principalGeo = new THREE.CylinderGeometry(0.075, 0.045, principalLength, 28);
  principalGeo.rotateX(Math.PI / 2);
  principalGeo.translate(0, 0, -1.35 - principalLength / 2);
  principalGeo.computeVertexNormals();
  const principalMat = new THREE.MeshStandardMaterial({
    color: '#06b6d4',
    roughness: 0.32,
    metalness: 0.1,
    name: 'Mat_PrincipalPiece'
  });
  const principalMesh = new THREE.Mesh(principalGeo, principalMat);
  principalMesh.name = 'principal-piece';
  scene.add(principalMesh);

  // 9. End Piece of Flagellum (Terminal bare axonemal segment)
  const endLength = 1.0;
  const endGeo = new THREE.CylinderGeometry(0.04, 0.015, endLength, 20);
  endGeo.rotateX(Math.PI / 2);
  endGeo.translate(0, 0, -1.35 - principalLength - endLength / 2);
  endGeo.computeVertexNormals();
  const endMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.4,
    metalness: 0.08,
    name: 'Mat_EndPiece'
  });
  const endMesh = new THREE.Mesh(endGeo, endMat);
  endMesh.name = 'end-piece';
  scene.add(endMesh);

  return scene;
}

// ============================================================================
// 2. GENERATE BIO-007: SCIENTIFICALLY ACCURATE HUMAN OVUM / SECONDARY OOCYTE GLB
// ============================================================================

function createOvumCellGLB() {
  const scene = new THREE.Scene();

  // 1. Corona Radiata (Dense 3D halo of 140 individual cumulus granulosa cells)
  const coronaGroup = new THREE.Group();
  coronaGroup.name = 'corona-radiata';
  const cellGeo = new THREE.DodecahedronGeometry(0.12, 1);
  const cellMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    roughness: 0.45,
    metalness: 0.05,
    name: 'Mat_CumulusCell'
  });

  const cumulusCount = 140;
  const coronaRadiusMin = 1.45;
  const coronaRadiusMax = 1.95;
  for (let i = 0; i < cumulusCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / cumulusCount);
    const theta = Math.sqrt(cumulusCount * Math.PI) * phi;
    const r = coronaRadiusMin + (i % 7) * ((coronaRadiusMax - coronaRadiusMin) / 7);
    const x = r * Math.cos(theta) * Math.sin(phi);
    const y = r * Math.sin(theta) * Math.sin(phi);
    const z = r * Math.cos(phi);

    const m = new THREE.Mesh(cellGeo, cellMat);
    m.position.set(x, y, z);
    const s = 0.85 + (i % 5) * 0.15;
    m.scale.set(s, s * 1.2, s);
    m.lookAt(0, 0, 0);
    coronaGroup.add(m);
  }
  scene.add(coronaGroup);

  // 2. Zona Pellucida (Thick translucent glycoprotein matrix ZP1-4)
  const zpGeo = new THREE.SphereGeometry(1.42, 48, 36);
  const zpMat = new THREE.MeshStandardMaterial({
    color: '#ec4899',
    roughness: 0.22,
    metalness: 0.1,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    name: 'Mat_ZonaPellucida'
  });
  const zpMesh = new THREE.Mesh(zpGeo, zpMat);
  zpMesh.name = 'zona-pellucida';
  scene.add(zpMesh);

  // 3. Perivitelline Space (Sub-zonal fluid compartment)
  const pvsGeo = new THREE.SphereGeometry(1.28, 40, 30);
  const pvsMat = new THREE.MeshStandardMaterial({
    color: '#fbcfe8',
    roughness: 0.3,
    metalness: 0.05,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    name: 'Mat_PerivitellineSpace'
  });
  const pvsMesh = new THREE.Mesh(pvsGeo, pvsMat);
  pvsMesh.name = 'perivitelline-space';
  scene.add(pvsMesh);

  // 4. First Polar Body (Extruded haploid body lodged within perivitelline space)
  const pbGeo = new THREE.SphereGeometry(0.24, 24, 20);
  const pbMat = new THREE.MeshStandardMaterial({
    color: '#f43f5e',
    roughness: 0.4,
    metalness: 0.1,
    name: 'Mat_PolarBody'
  });
  const pbMesh = new THREE.Mesh(pbGeo, pbMat);
  pbMesh.name = 'first-polar-body';
  // Positioned at polar quadrant between oolemma (r=1.05) and zona (r=1.38)
  pbMesh.position.set(0.85, 0.72, 0.35);
  scene.add(pbMesh);

  // 5. Oolemma (Egg cell lipid bilayer plasma membrane)
  const oolemmaGeo = new THREE.SphereGeometry(1.08, 48, 36);
  const oolemmaMat = new THREE.MeshStandardMaterial({
    color: '#a855f7',
    roughness: 0.32,
    metalness: 0.15,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    name: 'Mat_Oolemma'
  });
  const oolemmaMesh = new THREE.Mesh(oolemmaGeo, oolemmaMat);
  oolemmaMesh.name = 'oolemma';
  scene.add(oolemmaMesh);

  // 6. Cortical Granules Layer (Monolayer of 90 secretory vesicles beneath oolemma)
  const granulesGroup = new THREE.Group();
  granulesGroup.name = 'cortical-granules';
  const granGeo = new THREE.SphereGeometry(0.045, 12, 10);
  const granMat = new THREE.MeshStandardMaterial({
    color: '#10b981',
    roughness: 0.35,
    metalness: 0.2,
    name: 'Mat_CorticalGranules'
  });
  const granCount = 95;
  const granRadius = 1.02;
  for (let i = 0; i < granCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / granCount);
    const theta = Math.sqrt(granCount * Math.PI) * phi;
    const x = granRadius * Math.cos(theta) * Math.sin(phi);
    const y = granRadius * Math.sin(theta) * Math.sin(phi);
    const z = granRadius * Math.cos(phi);

    const m = new THREE.Mesh(granGeo, granMat);
    m.position.set(x, y, z);
    granulesGroup.add(m);
  }
  scene.add(granulesGroup);

  // 7. Ooplasm (Nutrient-rich vitellus cytoplasm)
  const ooplasmGeo = new THREE.SphereGeometry(0.98, 40, 32);
  const ooplasmMat = new THREE.MeshStandardMaterial({
    color: '#8b5cf6',
    roughness: 0.42,
    metalness: 0.08,
    transparent: true,
    opacity: 0.88,
    name: 'Mat_Ooplasm'
  });
  const ooplasmMesh = new THREE.Mesh(ooplasmGeo, ooplasmMat);
  ooplasmMesh.name = 'ooplasm';
  scene.add(ooplasmMesh);

  // 8. Metaphase II Spindle (Eccentric meiotic spindle with chromosomes)
  const spindleGroup = new THREE.Group();
  spindleGroup.name = 'metaphase-ii-spindle';
  
  // Barrel-shaped spindle fibers
  const spindleFibersGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.42, 16);
  const spindleMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.7,
    name: 'Mat_SpindleFibers'
  });
  const fibersMesh = new THREE.Mesh(spindleFibersGeo, spindleMat);
  spindleGroup.add(fibersMesh);

  // Equatorial chromosome plate (Condensation of homologous chromosomes)
  const chromGeo = new THREE.TorusGeometry(0.14, 0.045, 12, 24);
  chromGeo.rotateX(Math.PI / 2);
  const chromMat = new THREE.MeshStandardMaterial({
    color: '#facc15',
    roughness: 0.3,
    metalness: 0.2,
    name: 'Mat_Chromosomes'
  });
  const chromMesh = new THREE.Mesh(chromGeo, chromMat);
  spindleGroup.add(chromMesh);

  // Subcortical eccentric placement near polar body
  spindleGroup.position.set(0.68, 0.58, 0.28);
  spindleGroup.lookAt(0, 0, 0);
  scene.add(spindleGroup);

  return scene;
}

// ============================================================================
// EXPORT BOTH GLBs
// ============================================================================

async function runExport() {
  const exporter = new GLTFExporter();

  // Export Sperm GLB
  const spermScene = createSpermCellGLB();
  await new Promise((resolve, reject) => {
    exporter.parse(
      spermScene,
      (buf) => {
        fs.writeFileSync('public/models/learning-lab/sperm-cell-biomedical.glb', Buffer.from(buf));
        console.log(`[Export] Wrote sperm-cell-biomedical.glb (${buf.byteLength} bytes)`);
        resolve();
      },
      reject,
      { binary: true }
    );
  });

  // Export Ovum GLB
  const ovumScene = createOvumCellGLB();
  await new Promise((resolve, reject) => {
    exporter.parse(
      ovumScene,
      (buf) => {
        fs.writeFileSync('public/models/learning-lab/ovum-cell-biomedical.glb', Buffer.from(buf));
        console.log(`[Export] Wrote ovum-cell-biomedical.glb (${buf.byteLength} bytes)`);
        resolve();
      },
      reject,
      { binary: true }
    );
  });
}

runExport().then(() => console.log('[Export] All cellular models generated successfully!'));

