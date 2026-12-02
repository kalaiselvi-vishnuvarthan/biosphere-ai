async function check() {
  const res = await fetch("https://3d.nih.gov/api/submissions/26436");
  const data = await res.json();
  console.log("Title:", data.title);
  if (data.runs) {
    for (const run of data.runs) {
      if (run.outputFiles) {
        console.log("Run:", run.id);
        run.outputFiles.forEach(f => console.log("  ", f.filename, f.fileFormat, f.downloadUrl, f.size));
      }
    }
  }
}
check().catch(console.error);

