// Share only the standalone APK on the selected Wi-Fi interface for one hour.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(__dirname, '../../deliverables/Rizzvolt-2.0-arm64.apk');
const size = fs.statSync(file).size;
const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method) || req.url !== '/Rizzvolt.apk') {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'Content-Type': 'application/vnd.android.package-archive',
    'Content-Disposition': 'attachment; filename="Rizzvolt-2.0.apk"',
    'Content-Length': size,
    'Cache-Control': 'no-store',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
});
server.listen(8767, process.argv[2], () => console.log('Serving Rizzvolt.apk'));
setTimeout(() => server.close(), 3600000).unref();
