async function checkNih() {
  const urls = [
    'https://3d.nih.gov/entries/3DPX-020986',
    'https://3d.nih.gov/entries/3DPX-020992'
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u);
      console.log(u, r.status);
      const text = await r.text();
      const titleMatch = text.match(/<title>(.*?)<\/title>/);
      console.log('Title:', titleMatch ? titleMatch[1] : 'none');
      const glbMatches = text.match(/https?:\/\/[^\s"'<>]+\.glb/g);
      console.log('GLB links:', glbMatches);
    } catch (e) {
      console.error(u, e.message);
    }
  }
}
checkNih();
