const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
};

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, model");
}

function sendStatic(reqPath, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath.split("?")[0];
  const filePath = path.join(ROOT, path.normalize(cleanPath));

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Accès refusé");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Fichier introuvable");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

async function handleTtsProxy(req, res) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks);

  try {
    const upstream = await fetch("https://api.fish.audio/v1/tts", {
      method: "POST",
      headers: {
        Authorization: req.headers["authorization"] || "",
        "Content-Type": "application/json",
        model: req.headers["model"] || "s2.1-pro-free",
      },
      body,
      signal: AbortSignal.timeout(180_000),
    });

    const data = Buffer.from(await upstream.arrayBuffer());
    const contentType = upstream.ok
      ? upstream.headers.get("content-type") || "application/octet-stream"
      : "text/plain; charset=utf-8";

    res.writeHead(upstream.status, {
      "Content-Type": contentType,
      "Content-Length": data.length,
    });
    res.end(data);
  } catch (err) {
    const msg = Buffer.from(`Erreur réseau vers Fish Audio: ${err.message}`, "utf-8");
    res.writeHead(502, {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Length": msg.length,
    });
    res.end(msg);
  }
}

const server = http.createServer((req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    const payload = Buffer.from('{"status":"ok"}', "utf-8");
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Content-Length": payload.length,
    });
    res.end(payload);
    return;
  }

  if (req.method === "POST" && req.url === "/api/tts") {
    handleTtsProxy(req, res);
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    sendStatic(req.url || "/", res);
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Méthode non autorisée");
});

server.listen(PORT, HOST, () => {
  console.log(`Fish Audio Studio Web actif sur http://${HOST}:${PORT}/index.html`);
});
