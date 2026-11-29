// Minimal local server for checking the built site: npm run preview
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
const root = resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff": "font/woff", ".xml": "application/xml", ".txt": "text/plain" };
createServer(async (req, res) => {
  try {
    let path = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (path !== root && !path.startsWith(root + sep)) throw new Error("outside");
    if (!extname(path)) {
      if (!req.url.split("?")[0].endsWith("/")) { const [p, q] = req.url.split("?"); res.writeHead(301, { Location: p + "/" + (q ? "?" + q : "") }); return res.end(); }
      path = join(path, "index.html");
    }
    const body = await readFile(path);
    res.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": types[".html"] });
    res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
  }
}).listen(4173, () => console.log("http://localhost:4173"));
