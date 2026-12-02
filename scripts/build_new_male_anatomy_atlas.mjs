import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

function readGLB(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('Not a .glb file');
  let off = 12, json = null, bin = null;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4);
    const chunk = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
    else if (type === 0x004e4942) bin = chunk;
    off += 8 + len;
  }
  return { json, bin };
}

const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

function readAccessor(json, bin, idx) {
  const a = json.accessors[idx];
  const bv = json.bufferViews[a.bufferView];
  const T = COMP[a.componentType];
  const n = NCOMP[a.type];
  const stride = bv.byteStride || T.BYTES_PER_ELEMENT * n;
  const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const out = new (a.componentType === 5126 ? Float32Array : Uint32Array)(a.count * n);
  const dv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
  for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) out[i * n + c] = dv[get](base + i * stride + c * T.BYTES_PER_ELEMENT, true);
  return out;
}

function decodeDraco(D, json, bin, ext) {
  const bv = json.bufferViews[ext.bufferView];
  const data = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
  const decoder = new D.Decoder();
  const buffer = new D.DecoderBuffer();
  buffer.Init(new Int8Array(data.buffer, data.byteOffset, data.byteLength), data.byteLength);
  const mesh = new D.Mesh();
  try {
    const st = decoder.DecodeBufferToMesh(buffer, mesh);
    if (!st.ok()) throw new Error('Draco: ' + st.error_msg());
    const att = decoder.GetAttributeByUniqueId(mesh, ext.attributes.POSITION);
    const pa = new D.DracoFloat32Array();
    decoder.GetAttributeFloatForAllPoints(mesh, att, pa);
    const positions = new Float32Array(pa.size());
    for (let i = 0; i < positions.length; i++) positions[i] = pa.GetValue(i);
    D.destroy(pa);
    const nf = mesh.num_faces();
    const indices = new Uint32Array(nf * 3);
    const fa = new D.DracoInt32Array();
    for (let f = 0; f < nf; f++) {
      decoder.GetFaceFromMesh(mesh, f, fa);
      indices[f * 3] = fa.GetValue(0); indices[f * 3 + 1] = fa.GetValue(1); indices[f * 3 + 2] = fa.GetValue(2);
    }
    D.destroy(fa);
    return { positions, indices };
  } finally {
    D.destroy(mesh); D.destroy(buffer); D.destroy(decoder);
  }
}

function trs(n) {
  if (n.matrix) return n.matrix.slice();
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale || [1, 1, 1];
  const [tx, ty, tz] = n.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, (2 * (x * y + z * w)) * sx, (2 * (x * z - y * w)) * sx, 0,
    (2 * (x * y - z * w)) * sy, (1 - 2 * (x * x + z * z)) * sy, (2 * (y * z + x * w)) * sy, 0,
    (2 * (x * z + y * w)) * sz, (2 * (y * z - x * w)) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

function mul4(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}

const det3 = (m) => m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);

function extractGLB(buf, system, D) {
  const { json, bin } = readGLB(buf);
  const parent = new Map();
  json.nodes.forEach((n, i) => (n.children || []).forEach(c => parent.set(c, i)));
  const world = new Map();
  const worldOf = (i) => {
    if (world.has(i)) return world.get(i);
    const m = parent.has(i) ? mul4(worldOf(parent.get(i)), trs(json.nodes[i])) : trs(json.nodes[i]);
    world.set(i, m);
    return m;
  };
  const cache = new Map();
  const meshData = (mi) => {
    if (cache.has(mi)) return cache.get(mi);
    const parts = [];
    for (const p of json.meshes[mi].primitives) {
      if ((p.mode ?? 4) !== 4) continue;
      const ext = p.extensions && p.extensions.KHR_draco_mesh_compression;
      if (ext) parts.push(decodeDraco(D, json, bin, ext));
      else parts.push({ positions: readAccessor(json, bin, p.attributes.POSITION), indices: p.indices !== undefined ? readAccessor(json, bin, p.indices) : null });
    }
    let V = 0, I = 0;
    for (const p of parts) { if (!p.indices) p.indices = Uint32Array.from({ length: p.positions.length / 3 }, (_, k) => k); V += p.positions.length; I += p.indices.length; }
    const positions = new Float32Array(V), indices = new Uint32Array(I);
    let vo = 0, io = 0;
    for (const p of parts) { positions.set(p.positions, vo); for (let k = 0; k < p.indices.length; k++) indices[io + k] = p.indices[k] + vo / 3; vo += p.positions.length; io += p.indices.length; }
    const r = { positions, indices };
    cache.set(mi, r);
    return r;
  };
  const nameOf = (i) => (json.nodes[i].extras && json.nodes[i].extras.za_name) || json.nodes[i].name || `node ${i}`;
  const out = [];
  json.nodes.forEach((n, i) => {
    if (n.mesh === undefined) return;
    const src = meshData(n.mesh);
    if (!src.indices.length) return;
    const m = worldOf(i);
    const p = new Float32Array(src.positions.length);
    for (let v = 0; v < p.length; v += 3) {
      const x = src.positions[v], y = src.positions[v + 1], z = src.positions[v + 2];
      p[v] = m[0] * x + m[4] * y + m[8] * z + m[12];
      p[v + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      p[v + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    }
    const idx = Uint32Array.from(src.indices);
    if (det3(m) < 0) for (let t = 0; t < idx.length; t += 3) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
    out.push({
      name: nameOf(i),
      sourceNodeName: json.nodes[i].name,
      system,
      parentName: parent.has(i) ? nameOf(parent.get(i)) : null,
      positions: p,
      indices: idx
    });
  });
  return out;
}

function prettyName(za) {
  const m = /^(.*)\.(l|r)$/.exec(za);
  const base = m ? m[1] : za;
  const lower = /^[A-Z][a-z]/.test(base) ? base.charAt(0).toLowerCase() + base.slice(1) : base;
  return m ? `${m[2] === 'l' ? 'Left' : 'Right'} ${lower}` : (base.charAt(0).toUpperCase() + base.slice(1));
}

function splitDefinition(text) {
  const m = /\s*(https?:\/\/\S+)\s*$/.exec(text || '');
  const clean = (t) => t.replace(/\s*={2,}[^=]+={2,}\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return m ? { text: clean(text.slice(0, m.index)), url: m[1] } : { text: clean(text || ''), url: null };
}

function classifySystem(name, sourceFile) {
  const n = name.toLowerCase();
  if (sourceFile === 'skeletal.glb') return 'skeletal';
  if (sourceFile === 'joints.glb') return 'connective';
  if (sourceFile === 'muscular.glb') return 'muscular';
  if (sourceFile === 'lymphatic.glb') return 'lymphatic';

  if (sourceFile === 'cardiovascular.glb') {
    if (/atrium|ventricle|valve|myocardi|pericardi|endocardi|heart|coronary/i.test(n)) return 'cardiac';
    if (/artery|arterial|aort|trunk|carotid|interventricular/i.test(n)) return 'arterial';
    if (/vein|venous|vena|cava|sinus|jugular/i.test(n)) return 'venous';
    return 'cardiac';
  }

  if (sourceFile === 'nervous.glb') {
    if (/cornea|lens|retina|eyeball|cochlea|vestibule|tympanic/i.test(n)) return 'sensory';
    return 'nervous';
  }

  if (sourceFile === 'visceral.glb') {
    if (/trachea|bronch|lung|pleura|epiglottis|larynx|nasal cavity/i.test(n)) return 'respiratory';
    if (/kidney|renal|ureter|bladder|urethra/i.test(n)) return 'urinary';
    if (/testis|epididymis|ductus deferens|prostate|seminal|ejaculatory|penis/i.test(n)) return 'reproductive';
    if (/hypophysis|thyroid|parathyroid|pineal|suprarenal/i.test(n)) return 'endocrine';
    return 'digestive';
  }

  return 'other';
}

async function main() {
  console.log('=== Building Complete Genuinely New Male Anatomy Atlas ===');
  const createDecoder = require(path.resolve('scratch/draco/draco_decoder.cjs'));
  const D = await createDecoder();

  const defsPath = 'public/models/male-anatomy/definitions.json';
  const lexPath = 'public/models/male-anatomy/lexicon.json';
  const defs = fs.existsSync(defsPath) ? JSON.parse(fs.readFileSync(defsPath, 'utf8')) : {};
  const lex = fs.existsSync(lexPath) ? JSON.parse(fs.readFileSync(lexPath, 'utf8')) : {};

  const systemFiles = [
    { file: 'skeletal.glb', sys: 'skeletal' },
    { file: 'joints.glb', sys: 'connective' },
    { file: 'muscular.glb', sys: 'muscular' },
    { file: 'cardiovascular.glb', sys: 'cardiac' },
    { file: 'nervous.glb', sys: 'nervous' },
    { file: 'visceral.glb', sys: 'visceral' },
    { file: 'lymphatic.glb', sys: 'lymphatic' }
  ];

  const parts = [];

  // 1. Add Integumentary Male Outer Skin
  parts.push({
    id: 'male_skin',
    name: 'Male External Body & Skin',
    conceptId: 'ZA:Integumentary:male_skin',
    system: 'integumentary',
    sourceFile: 'male-body.glb',
    vertexCount: 2591,
    indexCount: 15528,
    bounds: [
      [-0.33065, 0.00000, -0.11829],
      [0.33065, 1.71940, 0.10485]
    ],
    description: 'Adult human male external body surface with masculine athletic contours, biacromial breadth, defined pectoral shelf, athletic torso V-taper, and natural standing posture.'
  });

  // 2. Extract and process each Z-Anatomy system
  for (const sf of systemFiles) {
    const filePath = `public/models/male-anatomy/${sf.file}`;
    console.log(`Processing ${sf.file}...`);
    const buf = fs.readFileSync(filePath);
    const items = extractGLB(buf, sf.sys, D);

    for (const it of items) {
      const fineSystem = classifySystem(it.name, sf.file);
      const pretty = prettyName(it.name);

      // Metadata lookup
      const b = it.name.replace(/\.(l|r)$/, '');
      const cleanB = b.replace(/^\((.*)\)$/, '$1');
      const lx = lex[b] || lex[cleanB] || null;
      const df = defs[b] || defs[cleanB] || null;
      const defParsed = df ? splitDefinition(df) : null;

      // Compute exact bounds
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const p = it.positions;
      for (let v = 0; v < p.length; v += 3) {
        const x = p[v], y = p[v+1], z = p[v+2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }

      parts.push({
        id: 'ZA:' + it.name,
        name: pretty,
        conceptId: 'ZA:' + it.name,
        system: fineSystem,
        sourceFile: sf.file,
        nodeName: it.sourceNodeName || it.name,
        latinName: lx?.la || undefined,
        vertexCount: it.positions.length / 3,
        indexCount: it.indices.length,
        bounds: [
          [Math.round(minX * 100000) / 100000, Math.round(minY * 100000) / 100000, Math.round(minZ * 100000) / 100000],
          [Math.round(maxX * 100000) / 100000, Math.round(maxY * 100000) / 100000, Math.round(maxZ * 100000) / 100000]
        ],
        description: defParsed?.text || `${pretty} of the human male ${fineSystem} system.`,
        referenceUrl: defParsed?.url || 'https://z-anatomy-community.github.io/'
      });
    }
  }

  console.log(`Total constructed parts: ${parts.length}`);

  const atlas = {
    sex: 'male',
    name: 'Adult Male Complete Anatomical Atlas (Z-Anatomy CC BY-SA 4.0 & NIH 3D)',
    version: '3.0.0',
    license: 'CC BY-SA 4.0 (Z-Anatomy, NIH 3D Visible Human Male & Open Anatomy Atlas)',
    source: 'https://github.com/Z-Anatomy/Models-of-human-anatomy & https://3d.nih.gov/',
    modelUrls: [
      '/models/male-anatomy/skeletal.glb',
      '/models/male-anatomy/joints.glb',
      '/models/male-anatomy/muscular.glb',
      '/models/male-anatomy/cardiovascular.glb',
      '/models/male-anatomy/nervous.glb',
      '/models/male-anatomy/visceral.glb',
      '/models/male-anatomy/lymphatic.glb'
    ],
    skinModelUrl: '/models/male-anatomy/male-body.glb',
    yOffset: 0,
    parts
  };

  const jsonStr = JSON.stringify(atlas, null, 2);
  const outPath = 'public/models/male-anatomy/male-atlas.json';
  fs.writeFileSync(outPath, jsonStr);
  console.log(`Saved ${outPath} (${(jsonStr.length / 1024 / 1024).toFixed(2)} MB)`);

  // Ensure dist is synced
  fs.mkdirSync('dist/models/male-anatomy', { recursive: true });
  fs.writeFileSync('dist/models/male-anatomy/male-atlas.json', jsonStr);

  for (const sf of systemFiles) {
    fs.copyFileSync(`public/models/male-anatomy/${sf.file}`, `dist/models/male-anatomy/${sf.file}`);
  }
  if (fs.existsSync('public/models/male-anatomy/male-body.glb')) {
    fs.copyFileSync('public/models/male-anatomy/male-body.glb', 'dist/models/male-anatomy/male-body.glb');
  }

  console.log('Synchronized all assets to dist/models/male-anatomy/');
}

main().catch(console.error);
