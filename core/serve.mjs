import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve } from "node:path";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
};

const ENCODINGS = [
  ["br", ".br"],
  ["gzip", ".gz"],
];

const BASE_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "cross-origin-opener-policy": "same-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

function cacheControlOf(urlPath) {
  if (urlPath.startsWith("/_/")) return "public, max-age=31536000, immutable";
  if (urlPath.endsWith(".html")) return "no-cache";
  return "public, max-age=86400";
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

// the whole site is small enough to keep in memory, which avoids per-request fs access and path traversal
async function loadFiles(publicDir) {
  const files = new Map();
  const variantSuffixes = new Set(ENCODINGS.map(([, suffix]) => suffix));
  for await (const path of walk(publicDir)) {
    if (variantSuffixes.has(extname(path))) continue;
    const urlPath = "/" + relative(publicDir, path).split("\\").join("/");
    const body = await readFile(path);
    const variants = { identity: body };
    for (const [encoding, suffix] of ENCODINGS) {
      variants[encoding] = await readFile(path + suffix).catch(() => undefined);
    }
    files.set(urlPath, {
      variants,
      compressible: ENCODINGS.some(([encoding]) => variants[encoding]),
      etag: `"${createHash("sha1").update(body).digest("base64url").slice(0, 16)}"`,
      headers: {
        "content-type": MIME[extname(path)] ?? "application/octet-stream",
        "cache-control": cacheControlOf(urlPath),
      },
    });
  }
  return files;
}

function pickEncoding(file, acceptEncoding = "") {
  const accepted = new Set(acceptEncoding.split(",").map((part) => part.split(";")[0].trim()));
  return ENCODINGS.map(([encoding]) => encoding).find((encoding) => accepted.has(encoding) && file.variants[encoding]) ?? "identity";
}

export async function serve(root, port) {
  const config = JSON.parse(await readFile(join(root, "server.json"), "utf8"));
  const files = await loadFiles(join(root, "public"));
  const securityHeaders = { ...BASE_HEADERS, ...config.headers };

  function send(req, res, status, file) {
    if (status === 200 && req.headers["if-none-match"] === file.etag) {
      res.writeHead(304, { etag: file.etag, "cache-control": file.headers["cache-control"] });
      return res.end();
    }
    const encoding = pickEncoding(file, req.headers["accept-encoding"]);
    const body = file.variants[encoding];
    const headers = { ...securityHeaders, ...file.headers, etag: file.etag, "content-length": body.length };
    if (encoding !== "identity") headers["content-encoding"] = encoding;
    if (file.compressible) headers.vary = "accept-encoding";
    res.writeHead(status, headers);
    res.end(req.method === "HEAD" ? undefined : body);
  }

  function resolveRequest(pathname) {
    if (pathname.endsWith("/")) return { file: files.get(pathname + "index.html") };
    if (files.has(pathname)) return { file: files.get(pathname) };
    return { isDirectory: files.has(pathname + "/index.html") };
  }

  const server = createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { ...securityHeaders, allow: "GET, HEAD" });
      return res.end();
    }
    const url = new URL(req.url, "http://localhost");
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return send(req, res, 404, files.get("/404.html"));
    }
    const { file, isDirectory } = resolveRequest(pathname);
    if (isDirectory) {
      res.writeHead(301, { ...securityHeaders, location: url.pathname + "/" + url.search, "cache-control": "public, max-age=3600" });
      return res.end();
    }
    send(req, res, file ? 200 : 404, file ?? files.get("/404.html"));
  });

  await new Promise((done) => server.listen(port, done));
  console.log(`serving ${root} on :${port} (${files.size} files)`);
  return server;
}

if (import.meta.main) {
  await serve(resolve(process.argv[2] ?? "dist"), Number(process.env.PORT || 3000));
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(0));
}
