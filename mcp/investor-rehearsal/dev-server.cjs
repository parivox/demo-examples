// Serves the rehearsal coach locally: POST /mcp (streamable HTTP, JSON
// responses only) and GET /report. Usage: node mcp/investor-rehearsal/dev-server.cjs
// The hosted Parivox agent cannot reach localhost; deploy with stack.cjs or put
// it behind your own HTTPS endpoint to use it from a room.
const http = require("node:http");
const { handler } = require("./coach.cjs");

const PORT = Number(process.env.PORT || 8789);
const HOST = process.env.HOST || "127.0.0.1";

http
  .createServer((req, res) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 70000) req.destroy();
      else chunks.push(chunk);
    });
    req.on("end", async () => {
      const path = new URL(req.url, "http://localhost").pathname;
      const routeKey = `${req.method} ${path}`;
      if (routeKey !== "POST /mcp" && routeKey !== "GET /report") {
        res.writeHead(404).end();
        return;
      }
      const result = await handler({ routeKey, body: Buffer.concat(chunks).toString("utf8") });
      res.writeHead(result.statusCode, result.headers || {}).end(result.body || "");
    });
  })
  .listen(PORT, HOST, () => {
    console.log(`Rehearsal coach on http://${HOST}:${PORT}/mcp (report viewer at /report)`);
  });
