const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const ROOT = path.join(__dirname, 'demo-skills');

const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
};

function send(res, code, body, type) {
  if (type) res.setHeader('Content-Type', type);
  res.statusCode = code;
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, `http://localhost`).pathname);
    const safePath = path.normalize(path.join(ROOT, urlPath));
    if (!safePath.startsWith(ROOT)) {
      send(res, 403, 'Forbidden');
      return;
    }

    fs.stat(safePath, (err, stat) => {
      if (err) {
        send(res, 404, 'Not found');
        return;
      }
      if (stat.isDirectory()) {
        send(res, 404, 'Not found');
        return;
      }
      const ext = path.extname(safePath).toLowerCase();
      const type = MIME[ext] || 'application/octet-stream';
      fs.readFile(safePath, (err2, data) => {
        if (err2) {
          send(res, 500, 'Server error');
          return;
        }
        send(res, 200, data, type);
      });
    });
  } catch (e) {
    send(res, 500, 'Server error');
  }
});

server.listen(PORT, () => {
  console.log(`Demo server running at http://localhost:${PORT}/`);
});
