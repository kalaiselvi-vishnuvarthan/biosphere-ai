import fs from 'fs';
import path from 'path';

const targetDir = path.resolve('public/models/learning-lab');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const downloads = [
  {
    name: 'heart-nih3d.glb',
    url: 'https://3d.nih.gov/api/submissions/37664/runs/89c4cfd7-7780-4e93-82ca-4f5b092b07a1/output-files/1458485'
  },
  {
    name: 'neuron-nih3d.glb',
    url: 'https://3d.nih.gov/api/submissions/43888/runs/9a51386e-ed38-40e0-9edf-4d00ef83f7af/output-files/2143875'
  },
  {
    name: 'animal_cell-nih3d.glb',
    url: 'https://3d.nih.gov/api/submissions/43889/runs/caf98873-2340-4c50-8cb0-8ec9d0c11443/output-files/2144444'
  }
];

async function downloadModels() {
  console.log('Downloading official NIH 3D GLB assets into public/models/learning-lab/ ...');
  for (const item of downloads) {
    const dest = path.join(targetDir, item.name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000000) {
      console.log(`- ${item.name} already exists (${(fs.statSync(dest).size / 1024 / 1024).toFixed(2)} MB), skipping.`);
      continue;
    }
    console.log(`- Downloading ${item.name} from ${item.url}...`);
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
      console.log(`  ✓ Saved ${item.name} (${(buf.length / 1024 / 1024).toFixed(2)} MB, header: ${buf.slice(0, 4).toString()})`);
    } catch (e) {
      console.error(`  ✗ Failed downloading ${item.name}: ${e.message}`);
    }
  }
  console.log('Download complete.');
}

downloadModels();
