const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

const CSV_PATH = path.join(ROOT, 'data', 'hr-inquiries.csv');
const CSV_HEADERS = ['Timestamp', 'Inquiry Type', 'Full Name', 'Phone Number', 'Age', 'Height', 'Weight (kg)', 'Preferred Plan', 'Attached Package', 'HR Status'];

function csvCell(val) {
  const s = String(val == null ? '' : val).replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/inquiries' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 65536) req.destroy();
    });
    req.on('end', () => {
      try {
        const d = JSON.parse(body || '{}');
        fs.mkdirSync(path.dirname(CSV_PATH), { recursive: true });
        if (!fs.existsSync(CSV_PATH)) {
          fs.writeFileSync(CSV_PATH, '\uFEFF' + CSV_HEADERS.map(csvCell).join(',') + '\r\n', 'utf8');
        }
        const row = [
          d.timestamp || new Date().toISOString(),
          d.modeLabel || 'Interested for Admission',
          d.name || '',
          d.phone || '',
          d.age || '',
          d.height || '',
          d.weight || '',
          d.plan || '',
          d.attachedPackage || '',
          'New'
        ];
        fs.appendFileSync(CSV_PATH, row.map(csvCell).join(',') + '\r\n', 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, csvPath: 'data/hr-inquiries.csv' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  if (urlPath === '/api/inquiries' && req.method === 'DELETE') {
    try {
      if (fs.existsSync(CSV_PATH)) {
        fs.writeFileSync(CSV_PATH, '\uFEFF' + CSV_HEADERS.map(csvCell).join(',') + '\r\n', 'utf8');
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, cleared: true }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
    return;
  }

  let relPath = decodeURIComponent(urlPath);
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const safePath = path.normalize(path.join(ROOT, relPath));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const filePath = stats.isDirectory() ? path.join(safePath, 'index.html') : safePath;
    fs.stat(filePath, (fErr, fStats) => {
      if (fErr || !fStats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME[ext] || 'application/octet-stream';
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fStats.size - 1;
        if (Number.isNaN(start) || start >= fStats.size || end >= fStats.size) {
          res.writeHead(416, { 'Content-Range': `bytes */${fStats.size}` });
          res.end();
          return;
        }
        const chunkSize = end - start + 1;
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${fStats.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize,
          'Content-Type': contentType
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': fStats.size,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache'
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`RAMGOLD Club dev server listening on http://127.0.0.1:${PORT}`);
});
