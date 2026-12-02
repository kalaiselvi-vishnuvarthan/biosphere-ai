async function searchPage() {
  const res = await fetch("https://3d.nih.gov/entries/3DPX-013408");
  const text = await res.text();
  // Find script tags or state
  const lines = text.split('\n').filter(l => l.includes('vhm_respiratory_viewer'));
  console.log("Lines with viewer glb:", lines.length);
  lines.forEach(l => {
    // print around occurrence
    const idx = l.indexOf('vhm_respiratory_viewer');
    console.log(l.slice(Math.max(0, idx - 100), Math.min(l.length, idx + 200)));
  });
}
searchPage().catch(console.error);

