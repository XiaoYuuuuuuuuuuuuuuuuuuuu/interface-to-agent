import http from "node:http";
import { execute } from "./sandbox.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { data } from "./data.mjs";
import { fileURLToPath } from "node:url";
const host = "127.0.0.1:4317";
const paths = {
  "/": "index.html",
  "/app.js": "app.js",
  "/studio.js": "studio.js",
  "/labs.js": "labs.js",
  "/practice.js": "practice.js",
  "/studio.css": "studio.css",
  "/editor.js": "editor.js",
  "/editor.css": "editor.css",
  "/style.css": "style.css",
  "/sky.svg": "sky.svg",
  "/coast.png": "coast.png",
  "/atlas.png": "atlas.png",
  "/academy.png": "academy.png",
  "/midnight.png": "midnight.png",
  "/familiar.png": "familiar.png",
  "/realm.png": "realm.png",
  "/volumes.png": "volumes.png",
  "/quests.png": "quests.png",
  "/relics.png": "relics.png",
  "/world.js": "world.js",
  "/academy.css": "academy.css",
  "/trace.js": "trace.js",
};
const active = http.createServer(async (req, res) => {
  const send = (v, t = "text/plain", code = 200) => {
    res.writeHead(code, {
      "Content-Type": t === "image/png" ? t : t + "; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    });
    res.end(v);
  };
  try {
    if (req.headers.host !== host) return send("Host", undefined, 403);
    if (req.url === "/run") return await execute(req, res, send);
    if (
      req.method === "POST" &&
      req.url === "/backup" &&
      req.headers.origin === "http://" + host &&
      req.headers["content-type"] === "application/json"
    ) {
      let body = "";
      req.setEncoding("utf8");
      for await (const s of req) {
        body += s;
        if (body.length > 6000000) return send("Too large", undefined, 413);
      }
      if (JSON.parse(body).version !== 1)
        return send("version", undefined, 400);
      mkdirSync("backups", { recursive: true });
      const name = "backups/study-" + Date.now() + ".json";
      writeFileSync(name, body, { flag: "wx" });
      return send(fileURLToPath(new URL(name, import.meta.url)));
    }
    if (req.url === "/data")
      return send(JSON.stringify(data), "application/json");
    if (!Object.hasOwn(paths, req.url)) return send("404", undefined, 404);
    const file = paths[req.url];
    send(
      readFileSync("web/" + file),
      {
        js: "text/javascript",
        html: "text/html",
        css: "text/css",
        svg: "image/svg+xml",
        png: "image/png",
      }[file.split(".")[1]],
    );
  } catch (e) {
    send("无法读取或写入", undefined, 500);
  }
});
active.on("error", (e) => {
  if (e.code !== "EADDRINUSE") throw e;
  console.log("端口已使用。请检查是否已经启动 http://" + host);
});
active.listen(4317, "127.0.0.1", () => console.log("http://" + host));
