async function getDownloadLinks() {
  const res = await fetch("https://3d.nih.gov/entries/3DPX-020960");
  const text = await res.text();
  // Find JSON data in text
  const jsonMatches = text.match(/\{"outputFiles":\[[\s\S]*?\]\}/g) || [];
  console.log("JSON matches:", jsonMatches.length);
  // Find any download endpoint
  const dlMatches = text.match(/\/api\/[a-zA-Z0-9_\-\/]+/g) || [];
  console.log("API endpoints:", [...new Set(dlMatches)]);
  // Find any occurrences of 2107733 or 2104502 or 3d-vh-m-allen-brain
  const lines = text.split('\n').filter(l => l.includes('3d-vh-m-allen-brain'));
  console.log("Lines with 3d-vh-m-allen-brain:", lines.length);
  lines.forEach(l => console.log("line:", l.slice(0, 300)));
}
getDownloadLinks().catch(console.error);

