const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = __dirname;
const HOST = process.env.HOST;
const DEFAULT_PORT = 3005;
const EXPLICIT_PORT = process.env.PORT ? Number(process.env.PORT) : null;
const MAX_PORT_RETRIES = 10;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function resolveFilePath(urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }

  if (cleanPath === "/") {
    cleanPath = "/index.html";
  }

  const normalized = path.normalize(cleanPath).replace(/^([/\\])+/, "");
  const fullPath = path.resolve(ROOT_DIR, normalized);

  const indexFile = path.join(ROOT_DIR, "index.html");
  const logoFile = path.join(ROOT_DIR, "logo.jpg");
  const assetsDir = path.join(ROOT_DIR, "assets") + path.sep;
  if (fullPath !== indexFile && fullPath !== logoFile && !fullPath.startsWith(assetsDir)) {
    return null;
  }

  return fullPath;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const filePath = resolveFilePath(req.url || "/");
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": "no-cache",
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      }
      res.end("Internal Server Error");
    });
    stream.pipe(res);
  });
});

let currentPort = EXPLICIT_PORT || DEFAULT_PORT;
let attempts = 0;

function startListening(port) {
  if (HOST) {
    server.listen(port, HOST);
  } else {
    server.listen(port);
  }
}

server.on("listening", () => {
  const displayHost = HOST || "localhost";
  console.log(`Ramgold Fitness coming soon page running at http://${displayHost}:${currentPort}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE" && !EXPLICIT_PORT && attempts < MAX_PORT_RETRIES) {
    attempts += 1;
    console.warn(`Port ${currentPort} is in use, trying ${currentPort + 1}...`);
    currentPort += 1;
    startListening(currentPort);
    return;
  }

  if (err.code === "EADDRINUSE") {
    console.error(`Port ${currentPort} is already in use. Set PORT=<number> to use a different port.`);
  } else {
    console.error(`Failed to start server: ${err.message}`);
  }
  process.exit(1);
});

startListening(currentPort);
