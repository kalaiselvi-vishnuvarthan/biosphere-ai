async function checkAllReferences() {
  const refs = [
    { name: 'NIH 3DPX-020984 (Female Pelvis)', url: 'https://3d.nih.gov/entries/3DPX-020984' },
    { name: 'NIH 3DPX-020992 (Female Reference)', url: 'https://3d.nih.gov/entries/3DPX-020992' },
    { name: 'Beniwal female-atlas github', url: 'https://api.github.com/repos/HiMahendraBeniwal/female-atlas/contents' },
    { name: 'zer01dollars female-body-atlas github', url: 'https://api.github.com/repos/zer01dollars/female-body-atlas/contents' }
  ];

  for (const ref of refs) {
    try {
      console.log('Fetching', ref.name, '...');
      const r = await fetch(ref.url, { headers: { 'User-Agent': 'BioSphere-Inspector' } });
      console.log(ref.name, 'Status:', r.status);
      const text = await r.text();
      if (ref.url.includes('api.github.com')) {
        const json = JSON.parse(text);
        if (Array.isArray(json)) {
          console.log('Files:', json.map(f => f.name));
        } else {
          console.log('Response:', text.slice(0, 300));
        }
      } else {
        const glbs = text.match(/https?:\/\/[^\s"'<>]+\.glb/g);
        console.log('GLB links:', glbs);
      }
    } catch (err) {
      console.error('Error fetching', ref.name, err.message);
    }
  }
}

checkAllReferences();
