async function findFiles() {
  const res = await fetch("https://3d.nih.gov/entries/3DPX-013408");
  const text = await res.text();
  const regex = /\/api\/submissions\/33561\/runs\/66ffe873-1708-4eb8-8aa6-c39617a08940\/output-files\/\d+/g;
  const matches = [...new Set(text.match(regex) || [])];
  console.log("Output file endpoints:", matches);

  // Let's print the JSON context around these
  for (const m of matches) {
    const idx = text.indexOf(m);
    console.log(text.slice(Math.max(0, idx - 120), Math.min(text.length, idx + 180)));
  }
}
findFiles().catch(console.error);

