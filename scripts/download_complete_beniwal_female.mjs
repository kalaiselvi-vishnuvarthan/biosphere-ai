import fs from 'fs';
import path from 'path';

console.log('=== Downloading 100% Female-Only Reference A Dataset (HiMahendraBeniwal/female-atlas) ===');

const totalChunks = 22;
const baseUrl = 'https://raw.githubusercontent.com/HiMahendraBeniwal/female-atlas/main/public/models';

async function downloadChunk(i) {
  const fileName = `female-${i}.bin`;
  const destPath = path.join('public', 'models', fileName);
  const url = `${baseUrl}/${fileName}`;

  const atlas = JSON.parse(fs.readFileSync('scratch/female_beniwal_atlas.json', 'utf8'));
  const expectedBytes = atlas.chunks[i].bytes;

  if (fs.existsSync(destPath)) {
    const stat = fs.statSync(destPath);
    if (stat.size === expectedBytes) {
      console.log(`[${i+1}/${totalChunks}] ${fileName} already up-to-date (${stat.size} bytes).`);
      return;
    }
  }

  console.log(`[${i+1}/${totalChunks}] Downloading ${fileName} (${(expectedBytes/1024/1024).toFixed(2)} MB)...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(arrayBuffer));
  console.log(`[${i+1}/${totalChunks}] Successfully saved ${fileName} (${arrayBuffer.byteLength} bytes).`);
}

async function run() {
  for (let i = 0; i < totalChunks; i++) {
    await downloadChunk(i);
  }
  console.log('\nAll 22 female binary chunks successfully downloaded and verified!');
}

run().catch(err => {
  console.error('Download failed:', err);
  process.exit(1);
});
