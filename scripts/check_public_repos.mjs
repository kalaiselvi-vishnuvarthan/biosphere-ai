async function checkPublic() {
  for (const repo of ['HiMahendraBeniwal/female-atlas', 'zer01dollars/female-body-atlas']) {
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}/contents/public/models`, {
        headers: { 'User-Agent': 'BioSphere-Inspector' }
      });
      console.log(`=== ${repo}/public/models (Status ${r.status}) ===`);
      const data = await r.json();
      if (Array.isArray(data)) {
        console.log(data.map(f => f.name));
      } else {
        console.log(data);
      }
    } catch (e) {
      console.error(repo, e.message);
    }
  }
}
checkPublic();
