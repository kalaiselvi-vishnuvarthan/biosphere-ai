import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

global.FileReader = class FileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(buf => {
      this.result = buf;
      if (this.onloadend) this.onloadend({ target: this });
    });
  }
};

function buildRealisticOvumGLB() {
  const scene = new THREE.Scene();

  // Radii in standardized scene units:
  // Ooplasm: 0.0 to 0.92
  // Cortical granules: 0.92
  // Oolemma: 0.96
  // Perivitelline space: 0.96 to 1.10
  // First Polar Body: 0.16 radius at r = 1.03 (inside perivitelline space)
  // Zona Pellucida: 1.10 to 1.32 (thickness ~ 0.22 units)
  // Corona Radiata: 1.32 to 1.58 (follicular cells adhering directly to zona surface)

  // -------------------------------------------------------------------------
  // 1. CORONA RADIATA (Organized Follicular Layer Hugging Zona Pellucida)
  // -------------------------------------------------------------------------
  // To avoid "randomly scattered beads", we generate a dense, tightly packed
  // cobblestone layer of polyhedral follicular cells directly anchored to the
  // zona pellucida outer boundary (r = 1.32), radially elongated.
  const cellCount = 180;
  const cellGeoms = [];
  const cellBaseRadius = 1.32;
  const cellHeight = 0.22;

  for (let i = 0; i < cellCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / cellCount);
    const theta = Math.sqrt(cellCount * Math.PI) * phi;

    // Unit direction vector
    const dir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.sin(phi) * Math.sin(theta),
      Math.cos(phi)
    );

    // Create a tapered columnar/polyhedral cell body
    // Base at zona outer surface, apex extending outward radially
    const cGeo = new THREE.ConeGeometry(0.11, cellHeight, 6);
    cGeo.rotateX(Math.PI / 2); // align with Z axis

    // Position cell along radial ray
    const cellCenterDist = cellBaseRadius + cellHeight * 0.45;
    const pos = dir.clone().multiplyScalar(cellCenterDist);

    // Orientation: point apex radially outward
    const rotMatrix = new THREE.Matrix4();
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    rotMatrix.makeRotationFromQuaternion(quat);
    rotMatrix.setPosition(pos);

    cGeo.applyMatrix4(rotMatrix);
    cellGeoms.push(cGeo);
  }

  // Also include a continuous intercellular hyaluronic matrix layer enclosing the cells
  const matrixShellGeo = new THREE.SphereGeometry(1.48, 48, 36);
  cellGeoms.push(matrixShellGeo);

  const mergedCoronaGeo = mergeGeometries(cellGeoms, false);
  mergedCoronaGeo.computeVertexNormals();

  const coronaMat = new THREE.MeshStandardMaterial({
    color: '#fed7aa', // Warm biological amber/ivory follicular cellular tone
    roughness: 0.42,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    name: 'Mat_CoronaRadiata'
  });
  const coronaMesh = new THREE.Mesh(mergedCoronaGeo, coronaMat);
  coronaMesh.name = 'corona-radiata';
  scene.add(coronaMesh);

  // -------------------------------------------------------------------------
  // 2. ZONA PELLUCIDA (Thick, Refringent Glycoprotein Coat ZP1–4)
  // -------------------------------------------------------------------------
  // A thick, continuous spherical coat surrounding the secondary oocyte
  const zpOuterGeo = new THREE.SphereGeometry(1.30, 64, 48);
  const zpMat = new THREE.MeshStandardMaterial({
    color: '#f472b6', // Translucent refringent pink/rose
    roughness: 0.22,
    metalness: 0.08,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    name: 'Mat_ZonaPellucida'
  });
  const zpMesh = new THREE.Mesh(zpOuterGeo, zpMat);
  zpMesh.name = 'zona-pellucida';
  scene.add(zpMesh);

  // -------------------------------------------------------------------------
  // 3. PERIVITELLINE SPACE (Fluid-Filled Space Between Oolemma and Zona)
  // -------------------------------------------------------------------------
  const pvsGeo = new THREE.SphereGeometry(1.10, 48, 36);
  const pvsMat = new THREE.MeshStandardMaterial({
    color: '#fce7f3',
    roughness: 0.15,
    metalness: 0.02,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    name: 'Mat_PerivitellineSpace'
  });
  const pvsMesh = new THREE.Mesh(pvsGeo, pvsMat);
  pvsMesh.name = 'perivitelline-space';
  scene.add(pvsMesh);

  // -------------------------------------------------------------------------
  // 4. FIRST POLAR BODY (Lodged Within Perivitelline Space)
  // -------------------------------------------------------------------------
  // Small spherical cell extruded during Meiosis I, containing condensed chromatin
  const pbGeo = new THREE.SphereGeometry(0.16, 28, 24);
  const pbMat = new THREE.MeshStandardMaterial({
    color: '#e11d48', // Ruby/crimson distinct cell body
    roughness: 0.35,
    metalness: 0.1,
    name: 'Mat_FirstPolarBody'
  });
  const pbMesh = new THREE.Mesh(pbGeo, pbMat);
  pbMesh.name = 'first-polar-body';
  // Positioned in the perivitelline space at r = 1.03
  pbMesh.position.set(0.72, 0.65, 0.28);
  scene.add(pbMesh);

  // -------------------------------------------------------------------------
  // 5. OOLEMMA (Oocyte Lipid Bilayer Plasma Membrane with Microvilli)
  // -------------------------------------------------------------------------
  const oolemmaGeo = new THREE.SphereGeometry(0.96, 64, 48);
  const oolemmaMat = new THREE.MeshStandardMaterial({
    color: '#9333ea', // Deep violet plasma membrane
    roughness: 0.35,
    metalness: 0.12,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    name: 'Mat_Oolemma'
  });
  const oolemmaMesh = new THREE.Mesh(oolemmaGeo, oolemmaMat);
  oolemmaMesh.name = 'oolemma';
  scene.add(oolemmaMesh);

  // -------------------------------------------------------------------------
  // 6. CORTICAL GRANULES (Monolayer Stationed Subcortically for Polyspermy Block)
  // -------------------------------------------------------------------------
  const granCount = 130;
  const granGeoms = [];
  const granRadius = 0.91;
  for (let i = 0; i < granCount; i++) {
    const phi = Math.acos(-1 + (2 * i) / granCount);
    const theta = Math.sqrt(granCount * Math.PI) * phi;
    const gGeo = new THREE.SphereGeometry(0.032, 10, 8);
    const pos = new THREE.Vector3(
      granRadius * Math.sin(phi) * Math.cos(theta),
      granRadius * Math.sin(phi) * Math.sin(theta),
      granRadius * Math.cos(phi)
    );
    gGeo.translate(pos.x, pos.y, pos.z);
    granGeoms.push(gGeo);
  }
  const mergedGranGeo = mergeGeometries(granGeoms, false);
  mergedGranGeo.computeVertexNormals();

  const granMat = new THREE.MeshStandardMaterial({
    color: '#10b981', // Emerald secretory granules containing ovoperoxidase
    roughness: 0.3,
    metalness: 0.15,
    name: 'Mat_CorticalGranules'
  });
  const granMesh = new THREE.Mesh(mergedGranGeo, granMat);
  granMesh.name = 'cortical-granules';
  scene.add(granMesh);

  // -------------------------------------------------------------------------
  // 7. OOPLASM (Maternal Vitellus Cytoplasm)
  // -------------------------------------------------------------------------
  const ooplasmGeo = new THREE.SphereGeometry(0.88, 48, 36);
  const ooplasmMat = new THREE.MeshStandardMaterial({
    color: '#7c3aed', // Purple maternal cytoplasmic nutrient pool
    roughness: 0.45,
    metalness: 0.05,
    transparent: true,
    opacity: 0.90,
    name: 'Mat_Ooplasm'
  });
  const ooplasmMesh = new THREE.Mesh(ooplasmGeo, ooplasmMat);
  ooplasmMesh.name = 'ooplasm';
  scene.add(ooplasmMesh);

  // -------------------------------------------------------------------------
  // 8. METAPHASE II MEIOTIC SPINDLE (Arrested Anastral Spindle & Chromosomes)
  // -------------------------------------------------------------------------
  // Anastral barrel-shaped spindle with equatorial chromosome plate, NO nuclear envelope
  const spindleGroup = new THREE.Group();
  spindleGroup.name = 'metaphase-ii-spindle';

  // Spindle fiber microtubules
  const spindleFibersGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.38, 16);
  const spindleMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8', // Cyan microtubule spindle
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.75,
    name: 'Mat_SpindleFibers'
  });
  const fibersMesh = new THREE.Mesh(spindleFibersGeo, spindleMat);
  spindleGroup.add(fibersMesh);

  // Equatorial chromosome plate (Duplicated sister chromatid pairs)
  const chromGeo = new THREE.TorusGeometry(0.11, 0.038, 12, 24);
  chromGeo.rotateX(Math.PI / 2);
  const chromMat = new THREE.MeshStandardMaterial({
    color: '#facc15', // Gold condensed metaphase chromosomes
    roughness: 0.28,
    metalness: 0.2,
    name: 'Mat_Chromosomes'
  });
  const chromMesh = new THREE.Mesh(chromGeo, chromMat);
  spindleGroup.add(chromMesh);

  // Position spindle eccentrically in the cortex near the first polar body
  spindleGroup.position.set(0.60, 0.52, 0.22);
  spindleGroup.lookAt(0, 0, 0);
  scene.add(spindleGroup);

  return scene;
}

async function exportOvumGLB() {
  const scene = buildRealisticOvumGLB();
  const exporter = new GLTFExporter();

  await new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (buf) => {
        fs.writeFileSync('public/models/learning-lab/ovum-cell-biomedical.glb', Buffer.from(buf));
        fs.writeFileSync('public/models/learning-lab/ovum-cell.glb', Buffer.from(buf));
        console.log(`[Ovum Builder] Successfully exported ovum-cell-biomedical.glb (${buf.byteLength} bytes)`);
        resolve();
      },
      reject,
      { binary: true }
    );
  });
}

exportOvumGLB();

