/**
 * Test proxy for app-update flows: listens on :3001, answers /api/apps itself (so a build can
 * be "published" for a test without touching production), and forwards everything else to the
 * real server on :3000. Usage:
 *
 *   node tools/webkit-test/apps-proxy.js [tvVersionCode] [androidVersionCode]
 *
 * The APK URLs it advertises are the real /CinewaveTV.apk and /Cinewave.apk.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PUBLIC = path.join(__dirname, '..', '..', 'public');
const tvCode = Number(process.argv[2]) || 99;
const androidCode = Number(process.argv[3]) || 99;
const size = (f) => { try { return fs.statSync(path.join(PUBLIC, f)).size; } catch { return 0; } };

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url.split('?')[0] === '/api/apps') {
    const body = JSON.stringify({
      android: { versionCode: androidCode, versionName: `9.${androidCode}`, notes: 'Test build.', url: '/Cinewave.apk', size: size('Cinewave.apk'), updatedAt: new Date().toISOString() },
      tv: { versionCode: tvCode, versionName: `9.${tvCode}`, notes: 'Test build from the update proxy.', url: '/CinewaveTV.apk', size: size('CinewaveTV.apk'), updatedAt: new Date().toISOString() },
    });
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' });
    res.end(body);
    return;
  }
  const upstream = http.request({ host: '127.0.0.1', port: 3000, method: req.method, path: req.url, headers: { ...req.headers, host: '127.0.0.1:3000' } }, (up) => {
    res.writeHead(up.statusCode, up.headers);
    up.pipe(res);
  });
  upstream.on('error', (e) => { res.writeHead(502); res.end(String(e.message)); });
  req.pipe(upstream);
}).listen(3001, '127.0.0.1', () => console.log(`apps proxy on :3001 (tv=${tvCode}, android=${androidCode})`));
