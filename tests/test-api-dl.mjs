async function testFile() {
  const url = 'https://3d.nih.gov/api/submissions/33561/runs/66ffe873-1708-4eb8-8aa6-c39617a08940/output-files/1040029';
  const res = await fetch(url, { redirect: 'manual' });
  console.log("Status:", res.status);
  console.log("Location header:", res.headers.get('location'));
}
testFile().catch(console.error);

