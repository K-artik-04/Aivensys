import { createServer } from "node:http";
import type { IncomingMessage } from "node:http";
import { readFileSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import handleSubmission from "../api/submissions";

function loadLocalEnv(): void {
  let text: string;
  try {
    text = readFileSync(".env.local", "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return;
    throw error;
  }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

async function requestBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

const root = resolve("dist");
const types: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

loadLocalEnv();
const port = process.env.PORT ? Number(process.env.PORT) : 4174;
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port");

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? `localhost:${port}`}`);
    if (url.pathname === "/api/submissions") {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (key === "host" || key === "content-length" || key === "connection") continue;
        if (typeof value === "string") headers.set(key, value);
        else if (Array.isArray(value)) headers.set(key, value.join(", "));
      }
      const bytes = await requestBody(req);
      const body = new Uint8Array(bytes.length);
      body.set(bytes);
      const request = new Request(url, {
        method: req.method ?? "GET",
        headers,
        ...(body.length ? { body } : {}),
      });
      const response = await handleSubmission(request);
      let delivery = "";
      if (response.status === 200) {
        const result = await response.clone().json() as {
          channels?: { email?: boolean; whatsapp?: boolean };
        };
        const channels = result.channels;
        if (channels) {
          delivery = ` | email: ${channels.email ? "sent" : "failed"}`;
          if (channels.whatsapp !== undefined) {
            delivery += `, WhatsApp: ${channels.whatsapp ? "sent" : "failed"}`;
          }
        }
      }
      console.log(`[${new Date().toISOString()}] POST /api/submissions ${response.status}${delivery}`);
      for (const [key, value] of response.headers) res.setHeader(key, value);
      res.writeHead(response.status);
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }

    let path = join(root, decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    if (!extname(path)) {
      if (!url.pathname.endsWith("/")) {
        res.writeHead(301, { Location: `${url.pathname}/${url.search}` });
        res.end();
        return;
      }
      path = join(path, "index.html");
    }
    const body = readFileSync(path);
    res.writeHead(200, { "Content-Type": types[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    console.error("Local dev request failed", error instanceof Error ? error.message : "Unknown error");
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Local server error");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Local server listening on http://localhost:${port}`);
  console.log("Form submission results will appear here (no form details are logged).");
});
