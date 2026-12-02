async function checkFiles() {
  const url1 = 'https://nih3d-v2-data-cln-media-prod.s3.amazonaws.com/2107733/3d-vh-m-allen-brain-nih3d.glb';
  const url2 = 'https://nih3d-v2-data-cln-media-prod.s3.amazonaws.com/2104502/3d-vh-m-allen-brain.glb';

  for (const url of [url1, url2]) {
    const head = await fetch(url, { method: 'HEAD' });
    console.log(url);
    console.log('  Status:', head.status, 'Content-Length:', head.headers.get('content-length'));
  }
}
checkFiles().catch(console.error);

