async function checkLung() {
  const res = await fetch("https://3d.nih.gov/entries/3DPX-013408");
  const text = await res.text();
  console.log("Status:", res.status, "Length:", text.length);
  const glbs = text.match(/https?:\/\/[^"'\s]+\.glb/gi) || [];
  console.log("GLBs:", glbs);
}
checkLung().catch(console.error);

