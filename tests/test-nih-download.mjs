async function testDownload() {
  const url = 'https://nih3d-v2-data-cln-media-prod.s3.amazonaws.com/1040029/vhm_respiratory_viewer_0_0-nih3d.glb';
  const res = await fetch(url);
  console.log("Status:", res.status);
  console.log("Headers:", Object.fromEntries(res.headers.entries()));
}
testDownload().catch(console.error);

