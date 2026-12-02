async function printPage() {
  const res = await fetch("https://3d.nih.gov/entries/3DPX-020960");
  const text = await res.text();
  console.log("Status:", res.status, "Length:", text.length);
  const matches = text.match(/https?:\/\/[^"'\s]+\.(?:glb|gltf|zip)/gi) || [];
  console.log("Matches:", matches);
  // Look for build manifest or data
  const nextData = text.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (nextData) {
    console.log("Next data found!");
  }
}
printPage();
