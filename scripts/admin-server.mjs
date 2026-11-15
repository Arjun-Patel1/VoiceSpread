import http from 'http';

const ADMIN_PORT = process.env.ADMIN_PORT ? parseInt(process.env.ADMIN_PORT, 10) : 3001;
const TARGET_PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const server = http.createServer((req, res) => {
  // If accessing root http://localhost:3001/ -> automatically redirect to /admin
  if (req.url === '/' || req.url === '') {
    res.writeHead(302, { Location: '/admin' });
    res.end();
    return;
  }

  const options = {
    hostname: '127.0.0.1',
    port: TARGET_PORT,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `localhost:${ADMIN_PORT}`,
      'x-voicespread-admin-port': `${ADMIN_PORT}`,
    },
  };

  const proxy = http.request(options, (targetRes) => {
    res.writeHead(targetRes.statusCode || 200, targetRes.headers);
    targetRes.pipe(res, { end: true });
  });

  proxy.on('error', (err) => {
    res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>VoiceSpread Super-Admin Gateway</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F8FAFC; color: #0F172A; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: white; border: 1px solid #E2E8F0; border-radius: 16px; padding: 32px; max-width: 480px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); text-align: center; }
          .badge { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 700; color: #DC2626; background: #FEF2F2; border: 1px solid #FEE2E2; border-radius: 9999px; text-transform: uppercase; margin-bottom: 12px; }
          h2 { margin: 0 0 8px 0; font-size: 18px; }
          p { font-size: 13px; color: #64748B; line-height: 1.5; margin: 0 0 20px 0; }
          code { background: #F1F5F9; padding: 3px 6px; border-radius: 6px; font-family: monospace; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">Super-Admin Gateway • Port ${ADMIN_PORT}</span>
          <h2>Primary VoiceSpread Service Offline</h2>
          <p>The Super-Admin control plane on port <code>${ADMIN_PORT}</code> connects to the primary app on port <code>${TARGET_PORT}</code>. Please start the development server with <code>npm run dev</code>.</p>
        </div>
      </body>
      </html>
    `);
  });

  req.pipe(proxy, { end: true });
});

server.listen(ADMIN_PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🛡️  VOICESPREAD SUPER-ADMIN ISOLATED CONTROL PLANE`);
  console.log(`======================================================`);
  console.log(`✓ Admin Gateway running on: http://localhost:${ADMIN_PORT}`);
  console.log(`✓ Direct Dashboard URL:      http://localhost:${ADMIN_PORT}/admin`);
  console.log(`✓ Upstream Core Server:     http://localhost:${TARGET_PORT}`);
  console.log(`✓ User UI Button Status:    COMPLETELY REMOVED`);
  console.log(`======================================================\n`);
});

