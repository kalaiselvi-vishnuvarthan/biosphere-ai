import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import fs from 'fs';

await MeshoptDecoder.ready;
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);

const buf = fs.readFileSync('public/models/female-atlas.glb');
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', (gltf) => {
  const thalamusMeshes = [];
  gltf.scene.traverse(obj => {
    if (!obj.isMesh) return;
    const n = obj.name.toLowerCase();
    if (!n.includes('allen') && !n.includes('thalam') && !n.includes('hippocamp') && !n.includes('cerebel') && !n.includes('pons') && !n.includes('medulla') && !n.includes('callosum') && !n.includes('cortex') && !n.includes('gyrus') && !n.includes('lobule') && !n.includes('olfactory') && !n.includes('putamen') && !n.includes('caudate')) return;
    if (n.includes('lymph') || n.includes('mammary')) return;

    if (n.includes('hypothalamus') || n.includes('hth_')) {
    } else if (n.includes('thalamus') || n.includes('subthalamic') || n.includes('geniculate') || n.includes('pulvinar') || n.includes('habenular') || n.includes('zona_incerta') || n.includes('pineal')) {
      thalamusMeshes.push({ name: obj.name, reason: 'explicit thalamus' });
    } else if (n.includes('callosum') || n.includes('hippocamp') || n.includes('amygdal') || n.includes('pons') || (n.includes('medulla') && !n.includes('lymph')) || n.includes('midbrain') || n.includes('cerebral_peduncle') || n.includes('cerebral_aqueduct') || n.includes('cerebel') || n.includes('frontal') || n.includes('precentral') || n.includes('rectus') || n.includes('orbital') || n.includes('olfactory') || n.includes('parietal') || n.includes('postcentral') || n.includes('supramarginal') || n.includes('angular') || n.includes('temporal') || n.includes('heschl') || n.includes('planum_temporale') || n.includes('occipital') || n.includes('cuneus') || n.includes('lingual')) {
    } else {
      thalamusMeshes.push({ name: obj.name, reason: 'FALLTHROUGH ELSE' });
    }
  });

  console.log('Thalamus meshes count:', thalamusMeshes.length);
  thalamusMeshes.forEach(m => console.log('  ', m.name, '-->', m.reason));
});

