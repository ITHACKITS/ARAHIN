// Lightweight Zero-Dependency Static Server for ARAHIN Standalone Prototype
// Supports both root URL (http://localhost:4173/) and /prototype/ prefix
// Ready for instant mobile HTTPS tunnel: npx cloudflared tunnel --url http://localhost:4173

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4173;
const PROTO_ROOT = path.resolve(__dirname);
const REPO_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8'
};

function resolveSafeFile(urlPath) {
  let clean = urlPath;
  if (clean === '/' || clean === '/prototype' || clean === '/prototype/') {
    return path.join(PROTO_ROOT, 'index.html');
  }
  if (clean.startsWith('/prototype/')) {
    const sub = clean.slice('/prototype/'.length);
    const candidate = path.normalize(path.join(PROTO_ROOT, sub || 'index.html'));
    if (candidate.startsWith(PROTO_ROOT)) return candidate;
  }
  // Serve standalone from prototype/ first
  const protoCandidate = path.normalize(path.join(PROTO_ROOT, clean));
  if (protoCandidate.startsWith(PROTO_ROOT) && fs.existsSync(protoCandidate) && fs.statSync(protoCandidate).isFile()) {
    return protoCandidate;
  }
  // Fallback to repo root if requested (e.g. /docs/...)
  const repoCandidate = path.normalize(path.join(REPO_ROOT, clean));
  if (repoCandidate.startsWith(REPO_ROOT) && fs.existsSync(repoCandidate) && fs.statSync(repoCandidate).isFile()) {
    return repoCandidate;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const targetFile = resolveSafeFile(urlPath);

  if (!targetFile) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  fs.readFile(targetFile, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal server error');
      return;
    }
    const ext = path.extname(targetFile).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Permissions-Policy': 'camera=(self), gyroscope=(self), accelerometer=(self), magnetometer=(self)',
      'Cache-Control': ext === '.html' || targetFile.endsWith('sw.js') ? 'no-cache' : 'public, max-age=3600'
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`ARAHIN Standalone Prototype running at http://localhost:${PORT}/ (and /prototype/)`);
});
