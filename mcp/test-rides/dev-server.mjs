/**
 * Run the test-ride MCP server locally with an in-memory store:
 *
 *   node mcp/test-rides/dev-server.mjs        # http://localhost:8787/api/test-rides/mcp
 *
 * Point an MCP client at it, or set NEXT_PUBLIC_TEST_RIDES_API_URL to
 * http://localhost:8787/api/test-rides to see the activity feed on the page.
 */
import { createServer } from "node:http";
import { route } from "./http.mjs";
import { createMemoryStore } from "./store.mjs";

const PORT = Number(process.env.PORT ?? 8787);
const store = createMemoryStore();

createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const out = await route({ method: req.method ?? "GET", path: new URL(req.url ?? "/", "http://x").pathname, body }, store);
  res.writeHead(out.status, out.headers).end(out.body);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Test-ride MCP server on http://localhost:${PORT}/api/test-rides/mcp`);
});
