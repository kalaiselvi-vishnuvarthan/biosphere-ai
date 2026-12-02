import http from 'http';

/**
 * Creates a dual-stack reverse proxy / forwarder that listens on both IPv4 (127.0.0.1) and IPv6 (::1).
 * Forwards standard web traffic directly to Vite (port 5173) or Backend (port 3001).
 * Supports HTTP requests, static assets, and WebSocket connections (Vite HMR).
 */
export function createProxyServer(port, name) {
  const server = http.createServer((req, res) => {
    const isApi = req.url.startsWith('/api');
    const targetPort = isApi ? 3001 : 5173;

    const proxyReq = http.request(
      {
        hostname: '127.0.0.1',
        port: targetPort,
        path: req.url,
        method: req.method,
        headers: {
          ...req.headers,
          host: `localhost:${targetPort}`,
          'x-forwarded-host': req.headers.host || `localhost:${port}`,
          'x-forwarded-for': req.socket.remoteAddress || '127.0.0.1',
          'x-forwarded-proto': 'http',
        },
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('error', (err) => {
      // If target server is not yet ready or connection dropped, serve a graceful auto-redirect HTML page
      const targetUrl = `http://localhost:5173${req.url}`;
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      });
      res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="1;url=${targetUrl}">
  <title>BioSphere AI — Starting Up</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0b0f19;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      text-align: center;
      padding: 20px;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 32px 48px;
      max-width: 500px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
    }
    h1 { color: #38bdf8; margin: 0 0 12px 0; font-size: 24px; font-weight: 700; }
    p { color: #94a3b8; font-size: 15px; line-height: 1.5; margin: 8px 0; }
    a.btn {
      display: inline-block;
      margin-top: 16px;
      background: #0284c7;
      color: #ffffff;
      text-decoration: none;
      padding: 10px 24px;
      border-radius: 8px;
      font-weight: 600;
      transition: background 0.2s;
    }
    a.btn:hover { background: #0369a1; }
  </style>
</head>
<body>
  <div class="card">
    <h1>BioSphere AI</h1>
    <p>Connecting to 3D Anatomy platform on port 5173...</p>
    <p>Click below if you are not redirected automatically:</p>
    <a class="btn" href="${targetUrl}">Open BioSphere AI (:5173)</a>
  </div>
</body>
</html>`);
    });

    req.pipe(proxyReq);
  });

  // Support WebSocket upgrade (critical for Vite HMR)
  server.on('upgrade', (req, clientSocket, head) => {
    const isApi = req.url.startsWith('/api');
    const targetPort = isApi ? 3001 : 5173;

    const proxyReq = http.request({
      hostname: '127.0.0.1',
      port: targetPort,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        host: `localhost:${targetPort}`,
      },
    });

    proxyReq.on('upgrade', (proxyRes, proxySocket, proxyHead) => {
      clientSocket.write(
        `HTTP/1.1 101 Switching Protocols\r\n` +
          Object.entries(proxyRes.headers)
            .map(([k, v]) => `${k}: ${v}`)
            .join('\r\n') +
          '\r\n\r\n'
      );
      if (proxyHead && proxyHead.length) clientSocket.write(proxyHead);
      proxySocket.pipe(clientSocket);
      clientSocket.pipe(proxySocket);
    });

    proxyReq.on('error', () => {
      try { clientSocket.destroy(); } catch (e) {}
    });

    proxyReq.end();
  });

  server.on('error', (err) => {
    console.warn(`[PortProxy] Warning: Port ${port} (${name}) unavailable: ${err.message}`);
  });

  // Listen WITHOUT specifying host argument so Node binds dual-stack (both IPv4 127.0.0.1 and IPv6 ::1)
  server.listen(port, () => {
    console.log(`[PortProxy] Successfully listening on Port ${port} (${name}) [IPv4 + IPv6 Dual-Stack]`);
  });

  return server;
}

export function startPortForwarders() {
  const servers = [];
  const portsToProxy = [
    { port: 80, name: 'Standard HTTP Port 80' },
    { port: 3000, name: 'Dev Port 3000' },
    { port: 8080, name: 'Alternative Port 8080' },
  ];

  for (const { port, name } of portsToProxy) {
    try {
      servers.push(createProxyServer(port, name));
    } catch (e) {
      console.warn(`[PortProxy] Failed to initialize port ${port}:`, e.message);
    }
  }

  return servers;
}
